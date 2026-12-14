import { createHmac } from "node:crypto"
import { commerceEvent, type Basket, type CommerceEvent } from "./events"

export type Attribution = {
  consent: true
  client_id: string
  session_id: number
}
export type Purchase = Basket & { shipping: number; tax: number }

type Options = {
  measurementId: string
  apiSecret: string
  debug: boolean
  automatic?: boolean
}

export function purchaseEvent(order: Purchase, sessionId?: number) {
  if (
    !order.id ||
    !order.items.length ||
    order.items.length > 200 ||
    !/^[a-z]{3}$/i.test(order.currency_code) ||
    !Number.isFinite(order.shipping) ||
    !Number.isFinite(order.tax)
  )
    throw Error("Invalid purchase")
  const event = commerceEvent("purchase", order, order.items, {
    ...(sessionId && { session_id: sessionId }),
    transaction_id: order.id,
    shipping: order.shipping,
    tax: order.tax,
  })
  if (
    event.params.items.some(
      (i) =>
        !i.item_id ||
        !i.item_name ||
        !Number.isSafeInteger(i.quantity) ||
        i.quantity <= 0 ||
        !Number.isFinite(i.price) ||
        i.price < 0
    )
  )
    throw Error("Invalid purchase item")
  return event
}

export class GoogleAnalytics {
  constructor(
    _: unknown,
    private readonly options: Options
  ) {}

  get automatic() {
    return this.options.automatic !== false
  }

  async send(cartId: string, events: CommerceEvent[]) {
    if (!this.automatic || !events.length) return
    const clientId = createHmac("sha256", this.options.apiSecret)
      .update(cartId)
      .digest("hex")
      .slice(0, 32)
    await this.post(clientId, events)
  }

  // The host owns the capture check, consent record, and durable receipt.
  async sendPurchase(order: Purchase, identity: Attribution) {
    if (this.automatic)
      throw Error("Explicit purchases require automatic: false")
    if (
      identity.consent !== true ||
      !/^\d{1,20}\.\d{1,20}$/.test(identity.client_id) ||
      !Number.isSafeInteger(identity.session_id) ||
      identity.session_id <= 0
    )
      throw Error("Consented browser attribution required")
    await this.post(identity.client_id, [purchaseEvent(order, identity.session_id)])
  }

  private async post(clientId: string, events: CommerceEvent[]) {
    const { measurementId, apiSecret, debug } = this.options
    const url = new URL(
      debug ? "/debug/mp/collect" : "/mp/collect",
      "https://www.google-analytics.com"
    )
    url.searchParams.set("measurement_id", measurementId)
    url.searchParams.set("api_secret", apiSecret)
    let response: Response
    try {
      response = await fetch(url, {
        method: "POST",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          client_id: clientId,
          events,
          ...(!this.automatic && {
            consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
          }),
          ...(debug ? { validation_behavior: "ENFORCE_RECOMMENDATIONS" } : {}),
        }),
      })
    } catch {
      throw new Error("GA4 delivery failed")
    }
    if (!response.ok) throw new Error(`GA4 returned HTTP ${response.status}`)
    if (debug) {
      const { validationMessages } = await response.json()
      if (!Array.isArray(validationMessages) || validationMessages.length)
        throw new Error("GA4 rejected the event during validation")
    }
  }
}
