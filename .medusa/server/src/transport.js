"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleAnalytics = void 0;
exports.purchaseEvent = purchaseEvent;
const node_crypto_1 = require("node:crypto");
const events_1 = require("./events");
function purchaseEvent(order, sessionId) {
    if (!order.id ||
        !order.items.length ||
        order.items.length > 200 ||
        !/^[a-z]{3}$/i.test(order.currency_code) ||
        !Number.isFinite(order.shipping) ||
        !Number.isFinite(order.tax))
        throw Error("Invalid purchase");
    const event = (0, events_1.commerceEvent)("purchase", order, order.items, {
        ...(sessionId && { session_id: sessionId }),
        transaction_id: order.id,
        shipping: order.shipping,
        tax: order.tax,
    });
    if (event.params.items.some((i) => !i.item_id ||
        !i.item_name ||
        !Number.isSafeInteger(i.quantity) ||
        i.quantity <= 0 ||
        !Number.isFinite(i.price) ||
        i.price < 0))
        throw Error("Invalid purchase item");
    return event;
}
class GoogleAnalytics {
    options;
    constructor(_, options) {
        this.options = options;
    }
    get automatic() {
        return this.options.automatic !== false;
    }
    async send(cartId, events) {
        if (!this.automatic || !events.length)
            return;
        const clientId = (0, node_crypto_1.createHmac)("sha256", this.options.apiSecret)
            .update(cartId)
            .digest("hex")
            .slice(0, 32);
        await this.post(clientId, events);
    }
    // The host owns the capture check, consent record, and durable receipt.
    async sendPurchase(order, identity) {
        if (this.automatic)
            throw Error("Explicit purchases require automatic: false");
        if (identity.consent !== true ||
            !/^\d{1,20}\.\d{1,20}$/.test(identity.client_id) ||
            !Number.isSafeInteger(identity.session_id) ||
            identity.session_id <= 0)
            throw Error("Consented browser attribution required");
        await this.post(identity.client_id, [purchaseEvent(order, identity.session_id)]);
    }
    async post(clientId, events) {
        const { measurementId, apiSecret, debug } = this.options;
        const url = new URL(debug ? "/debug/mp/collect" : "/mp/collect", "https://www.google-analytics.com");
        url.searchParams.set("measurement_id", measurementId);
        url.searchParams.set("api_secret", apiSecret);
        let response;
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
            });
        }
        catch {
            throw new Error("GA4 delivery failed");
        }
        if (!response.ok)
            throw new Error(`GA4 returned HTTP ${response.status}`);
        if (debug) {
            const { validationMessages } = await response.json();
            if (!Array.isArray(validationMessages) || validationMessages.length)
                throw new Error("GA4 rejected the event during validation");
        }
    }
}
exports.GoogleAnalytics = GoogleAnalytics;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJhbnNwb3J0LmpzIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvdHJhbnNwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7QUFBQSw2Q0FBd0M7QUFDeEMscUNBQXlFO0FBZ0J6RSx1QkFBOEIsS0FBZSxFQUFFLFNBQWtCO0lBQy9ELElBQ0UsQ0FBQyxLQUFLLENBQUMsRUFBRTtRQUNULENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxNQUFNO1FBQ25CLEtBQUssQ0FBQyxLQUFLLENBQUMsTUFBTSxHQUFHLEdBQUc7UUFDeEIsQ0FBQyxhQUFhLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxhQUFhLENBQUM7UUFDeEMsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUM7UUFDaEMsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUM7UUFFM0IsTUFBTSxLQUFLLENBQUMsa0JBQWtCLENBQUMsQ0FBQTtJQUNqQyxNQUFNLEtBQUssR0FBRyxJQUFBLHNCQUFhLEVBQUMsVUFBVSxFQUFFLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSyxFQUFFO1FBQzFELEdBQUcsQ0FBQyxTQUFTLElBQUksRUFBRSxVQUFVLEVBQUUsU0FBUyxFQUFFLENBQUM7UUFDM0MsY0FBYyxFQUFFLEtBQUssQ0FBQyxFQUFFO1FBQ3hCLFFBQVEsRUFBRSxLQUFLLENBQUMsUUFBUTtRQUN4QixHQUFHLEVBQUUsS0FBSyxDQUFDLEdBQUc7S0FDZixDQUFDLENBQUE7SUFDRixJQUNFLEtBQUssQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FDckIsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUNKLENBQUMsQ0FBQyxDQUFDLE9BQU87UUFDVixDQUFDLENBQUMsQ0FBQyxTQUFTO1FBQ1osQ0FBQyxNQUFNLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUM7UUFDakMsQ0FBQyxDQUFDLFFBQVEsSUFBSSxDQUFDO1FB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