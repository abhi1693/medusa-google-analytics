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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJhbnNwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vc3JjL3RyYW5zcG9ydC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFpQkEsc0NBNkJDO0FBOUNELDZDQUF3QztBQUN4QyxxQ0FBeUU7QUFnQnpFLFNBQWdCLGFBQWEsQ0FBQyxLQUFlLEVBQUUsU0FBa0I7SUFDL0QsSUFDRSxDQUFDLEtBQUssQ0FBQyxFQUFFO1FBQ1QsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLE1BQU07UUFDbkIsS0FBSyxDQUFDLEtBQUssQ0FBQyxNQUFNLEdBQUcsR0FBRztRQUN4QixDQUFDLGFBQWEsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLGFBQWEsQ0FBQztRQUN4QyxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQztRQUNoQyxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQztRQUUzQixNQUFNLEtBQUssQ0FBQyxrQkFBa0IsQ0FBQyxDQUFBO0lBQ2pDLE1BQU0sS0FBSyxHQUFHLElBQUEsc0JBQWEsRUFBQyxVQUFVLEVBQUUsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLLEVBQUU7UUFDMUQsR0FBRyxDQUFDLFNBQVMsSUFBSSxFQUFFLFVBQVUsRUFBRSxTQUFTLEVBQUUsQ0FBQztRQUMzQyxjQUFjLEVBQUUsS0FBSyxDQUFDLEVBQUU7UUFDeEIsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO1FBQ3hCLEdBQUcsRUFBRSxLQUFLLENBQUMsR0FBRztLQUNmLENBQUMsQ0FBQTtJQUNGLElBQ0UsS0FBSyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUNyQixDQUFDLENBQUMsRUFBRSxFQUFFLENBQ0osQ0FBQyxDQUFDLENBQUMsT0FBTztRQUNWLENBQUMsQ0FBQyxDQUFDLFNBQVM7UUFDWixDQUFDLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLFFBQVEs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