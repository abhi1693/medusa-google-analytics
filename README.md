# Google Analytics 4 for Medusa

A backend plugin for Medusa 2.25.4 or newer in the 2.x line that sends ecommerce events using the GA4 Measurement Protocol.

## Installation

Install the compiled plugin with `npm install @abhi1693/medusa-google-analytics@0.1.0`. This release was tested with Medusa 2.25.5. Applications on Medusa versions earlier than 2.25.4 should stay on 0.0.4.

Register the package in `medusa-config.ts` after loading your environment.

```ts
import { ga4Plugins } from "@abhi1693/medusa-google-analytics"

export default defineConfig({
  plugins: [...ga4Plugins(process.env)],
})
```

Set both `GA4_MEASUREMENT_ID` and `GA4_API_SECRET` on the backend and its workers. Blank values disable registration. Set `GA4_DEBUG=true` for validation-only delivery, or leave it unset for collection. Validation failures surface in subscriber logs. The API secret stays on the server. Hosts can also register the package directly with options `{ measurementId, apiSecret, debug }`.

Cart creation and update notifications carry only an ID. The subscriber reads the current cart under a per-cart lock and compares line quantities and shipping options with its last observed snapshot. One delivery can contain adds, removals and a shipping selection. Rapid changes between reads can coalesce. A first update for a pre-existing cart, or after cache eviction, establishes a baseline. Snapshots expire after 14 days. Production uses the configured shared caching service. Payment session creation records the selected provider. Order placement records a purchase with the native order ID as its transaction ID.

Client identity is a pseudonym derived from the cart ID and secret. It connects the backend checkout events for that cart. Browser sessions, page views and marketing campaign attribution require a separate browser integration. No customer IDs, addresses, emails, payment data or cart metadata are sent. Analytics delivery is asynchronous and inherits the host event bus retry policy. Retries after an ambiguous delivery can repeat events.

## Development

Run `npm ci`, `npm run build` and `npm test`. Commit regenerated files under `.medusa/server` alongside source changes so pinned Git installations also work with install scripts disabled.

Prepare the release with Node 24.21.0 and npm 12.2.3. Run `npm ci` and `npm pack` from a clean checkout of the reviewed commit on `master`. The prepack step builds and tests the plugin, including discovery from a tarball. Attach the resulting `.tgz` to a GitHub release for the matching `vX.Y.Z` tag before publishing the release.

The [publish workflow](.github/workflows/publish.yml) independently rebuilds the package and compares it with the release asset. Only the publish job can use the [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) for the `npm-publish` environment. It rechecks the digest and publishes the verified archive with provenance. To retry a failed publication, run the workflow against the existing release tag.

See [Medusa plugins](https://docs.medusajs.com/learn/fundamentals/plugins) and [Google’s Measurement Protocol validation guide](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events).

## Storefront-owned funnel

For a browser that owns all cart and checkout events, register
`ga4Plugins(process.env, { automatic: false })`. This disables all automatic
commerce sends, including the default order placement send. Resolve
`googleAnalytics` as the exported `GoogleAnalytics` type and call
`sendPurchase(order, { consent: true, client_id, session_id })` from a
capture-aware subscriber. Use the web tag's consented identifiers. The host
is responsible for checking consent, ownership, collection status, locking
and persisting delivery receipts. The transport denies advertising use and
never substitutes a cart hash in explicit mode.

Provide a `Purchase` with a stable order ID, currency, shipping excluding
tax, tax, and 1–200 items with a catalog name, consistent ID, quantity and
price. Supply line total and tax for the discounted net price, and subtotal
for unit discount. Use `purchaseEvent(order)` to inspect the event before
adding session attribution, without any HTTP call. Debug mode sends only to
the validation endpoint and never populates reports.
