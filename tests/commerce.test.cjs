const assert = require("node:assert/strict")
const test = require("node:test")
const { ga4Plugins } = require("..")
const { GoogleAnalytics } = require("../.medusa/server/src/transport")
const commerce = require("../.medusa/server/src/subscribers/commerce").default

const env = { GA4_MEASUREMENT_ID: " G-TEST ", GA4_API_SECRET: " fixture " }

test("requires both credentials and validates the debug flag", () => {
  for (const key of Object.keys(env))
    assert.deepEqual(ga4Plugins({ ...env, [key]: " " }), [])
  for (const [flag, expected] of [
    [undefined, false],
    ["TRUE", true],
    ["1", true],
    ["0", false],
    ["false", false],
  ]) {
    assert.deepEqual(ga4Plugins({ ...env, GA4_DEBUG: flag })[0].options, {
      measurementId: "G-TEST",
      apiSecret: "fixture",
      debug: expected,
    })
  }
  assert.throws(() => ga4Plugins({ ...env, GA4_DEBUG: "invalid" }), /GA4_DEBUG/)
})

test("delivers the checkout sequence and ignores unchanged snapshots", async (t) => {
  const http = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 })
  )
  const item = {
    id: "line",
    quantity: 2,
    unit_price: 12,
    total: 20,
    tax_total: 2,
  }
  const cart = {
    id: "cart",
    currency_code: "inr",
    items: [item],
    shipping_methods: [],
  }
  const rows = {
    cart,
    order: {
      ...cart,
      cart: { id: "cart" },
      tax_total: 2,
      shipping_total: 5,
      shipping_tax_total: 1,
    },
    payment_session: { provider_id: "manual", payment_collection_id: "pay" },
    payment_collection: { cart },
  }
  let saved
  const services = {
    query: { graph: ({ entity }) => ({ data: [rows[entity]] }) },
    locking: { execute: (_, fn) => fn() },
    cache: {
      get: () => saved,
      set: (_, data) => {
        saved = data
      },
    },
    googleAnalytics: new GoogleAnalytics({}, ga4Plugins(env)[0].options),
  }
  const container = {
    hasRegistration: () => false,
    resolve: (key) => services[key],
  }
  const fire = (name) =>
    commerce({
      container,
      event: { name, data: { id: name.startsWith("cart.") ? "cart" : "id" } },
    })
  await fire("cart.created")
  await fire("cart.updated")
  Object.assign(item, { quantity: 1, total: 10, tax_total: 1 })
  await fire("cart.updated")
  cart.shipping_methods.push({ shipping_option_id: "standard" })
  await fire("cart.updated")
  await fire("payment.payment-session.created")
  await fire("order.placed")
  const payloads = http.mock.calls.map(({ arguments: [url, options] }) => {
    assert.equal(url.pathname, "/mp/collect")
    assert.equal(url.searchParams.get("api_secret"), "fixture")
    return JSON.parse(options.body)
  })
  assert.equal(new Set(payloads.map((p) => p.client_id)).size, 1)
  assert.deepEqual(
    payloads.map((p) => [p.events[0].name, p.events[0].params.value]),
    [
      ["add_to_cart", 18],
      ["remove_from_cart", 9],
      ["add_shipping_info", 9],
      ["add_payment_info", 9],
      ["purchase", 9],
    ]
  )
  assert.equal(payloads[4].events[0].params.transaction_id, "id")
})

test("debug only uses validation and surfaces rejected events", async (t) => {
  const http = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ validationMessages: [{}] })
  )
  const ga = new GoogleAnalytics(
    {},
    ga4Plugins({ ...env, GA4_DEBUG: "true" })[0].options
  )
  await assert.rejects(
    ga.send("cart", [{ name: "purchase", params: {} }]),
    /validation/
  )
  assert.equal(http.mock.calls[0].arguments[0].pathname, "/debug/mp/collect")
})

test("explicit mode suppresses automatic events and sends only a consented purchase", async (t) => {
  const http = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ validationMessages: [] })
  )
  const config = ga4Plugins(
    { ...env, GA4_DEBUG: "true" },
    { automatic: false }
  )[0]
  const ga = new GoogleAnalytics({}, config.options)
  for (const name of [
    "cart.created",
    "cart.updated",
    "payment.payment-session.created",
    "order.placed",
  ]) {
    await commerce({
      event: { name, data: { id: "fixture" } },
      container: { resolve: () => ga },
    })
  }
  await ga.send("cart", [{ name: "purchase", params: {} }])
  const order = {
    id: "order_1",
    currency_code: "inr",
    shipping: 15,
    tax: 18,
    items: [
      {
        id: "line",
        variant_id: "variant_1",
        item_name: "Fixture",
        item_brand: "Test",
        item_variant: "Pair",
        quantity: 2,
        subtotal: 120,
        unit_price: 60,
        total: 118,
        tax_total: 18,
      },
    ],
  }
  const identity = { consent: true, client_id: "123.456", session_id: 12345 }
  for (const invalid of [
    { consent: false },
    { client_id: "missing" },
    { session_id: 0 },
  ])
    await assert.rejects(
      ga.sendPurchase(order, { ...identity, ...invalid }),
      /attribution/
    )
  await assert.rejects(
    ga.sendPurchase({ ...order, items: [] }, identity),
    /Invalid purchase/
  )
  await assert.rejects(
    ga.sendPurchase({ ...order, items: [{}] }, identity),
    /Invalid purchase item/
  )
  await assert.rejects(
    new GoogleAnalytics({}, ga4Plugins(env)[0].options).sendPurchase(
      order,
      identity
    ),
    /automatic/
  )
  assert.equal(http.mock.calls.length, 0)
  await ga.sendPurchase(order, identity)
  assert.equal(http.mock.calls.length, 1)
  const [url, init] = http.mock.calls[0].arguments
  assert.equal(url.pathname, "/debug/mp/collect")
  assert.deepEqual(JSON.parse(init.body), {
    validation_behavior: "ENFORCE_RECOMMENDATIONS",
    client_id: "123.456",
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [
      {
        name: "purchase",
        params: {
          currency: "INR",
          value: 100,
          transaction_id: "order_1",
          session_id: 12345,
          tax: 18,
          shipping: 15,
          items: [
            {
              item_id: "variant_1",
              item_name: "Fixture",
              item_variant: "Pair",
              item_brand: "Test",
              quantity: 2,
              price: 50,
              discount: 10,
            },
          ],
        },
      },
    ],
  })
})
