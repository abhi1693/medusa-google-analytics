"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleAnalytics = void 0;
const node_crypto_1 = require("node:crypto");
class GoogleAnalytics {
    options;
    constructor(_, options) {
        this.options = options;
    }
    async send(cartId, events) {
        if (!events.length)
            return;
        const { measurementId, apiSecret, debug } = this.options;
        const url = new URL(debug ? "/debug/mp/collect" : "/mp/collect", "https://www.google-analytics.com");
        url.searchParams.set("measurement_id", measurementId);
        url.searchParams.set("api_secret", apiSecret);
        const clientId = (0, node_crypto_1.createHmac)("sha256", apiSecret)
            .update(cartId)
            .digest("hex")
            .slice(0, 32);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJhbnNwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vc3JjL3RyYW5zcG9ydC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSw2Q0FBd0M7QUFLeEMsTUFBYSxlQUFlO0lBR1A7SUFGbkIsWUFDRSxDQUFVLEVBQ08sT0FBZ0I7UUFBaEIsWUFBTyxHQUFQLE9BQU8sQ0FBUztJQUNoQyxDQUFDO0lBRUosS0FBSyxDQUFDLElBQUksQ0FBQyxNQUFjLEVBQUUsTUFBdUI7UUFDaEQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNO1lBQUUsT0FBTTtRQUMxQixNQUFNLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUUsR0FBRyxJQUFJLENBQUMsT0FBTyxDQUFBO1FBQ3hELE1BQU0sR0FBRyxHQUFHLElBQUksR0FBRyxDQUNqQixLQUFLLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQyxhQUFhLEVBQzNDLGtDQUFrQyxDQUNuQyxDQUFBO1FBQ0QsR0FBRyxDQUFDLFlBQVksQ0FBQyxHQUFHLENBQUMsZ0JBQWdCLEVBQUUsYUFBYSxDQUFDLENBQUE7UUFDckQsR0FBRyxDQUFDLFlBQVksQ0FBQyxHQUFHLENBQUMsWUFBWSxFQUFFLFNBQVMsQ0FBQyxDQUFBO1FBQzdDLE1BQU0sUUFBUSxHQUFHLElBQUEsd0JBQVUsRUFBQyxRQUFRLEVBQUUsU0FBUyxDQUFDO2FBQzdDLE1BQU0sQ0FBQyxNQUFNLENBQUM7YUFDZCxNQUFNLENBQUMsS0FBSyxDQUFDO2FBQ2IsS0FBSyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQTtRQUNmLElBQUksUUFBa0IsQ0FBQTtRQUN0QixJQUFJLENBQUM7WUFDSCxRQUFRLEdBQUcsTUFBTSxLQUFLLENBQUMsR0FBRyxFQUFFO2dCQUMxQixNQUFNLEVBQUUsTUFBTTtnQkFDZCxRQUFRLEVBQUUsT0FBTztnQkFDakIsT0FBTyxFQUFFLEVBQUUsY0FBYyxFQUFFLGtCQUFrQixFQUFFO2dCQUMvQyxNQUFNLEVBQUUsV0FBVyxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUM7Z0JBQ2pDLElBQUksRUFBRSxJQUFJLENBQUMsU0FBUyxDQUFDO29CQUNuQixTQUFTLEVBQUUsUUFBUTtvQkFDbkIsTUFBTTtvQkFDTixHQUFHLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxFQUFFLG1CQUFtQixFQUFFLHlCQUF5QixFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztpQkFDckUsQ0FBQzthQUNILENBQUMsQ0FBQTtRQUNKLENBQUM7UUFBQyxNQUFNLENBQUM7WUFDUCxNQUFNLElBQUksS0FBSyxDQUFDLHFCQUFxQixDQUFDLENBQUE7UUFDeEMsQ0FBQztRQUNELElBQUksQ0FBQyxRQUFRLENBQUMsRUFBRTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMscUJBQXFCLFFBQVEsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxDQUFBO1FBQ3pFLElBQUksS0FBSyxFQUFFLENBQUM7WUFDVixNQUFNLEVBQUUsa0JBQWtCLEVBQUUsR0FBRyxNQUFNLFFBQVEsQ0FBQyxJQUFJLEVBQUUsQ0FBQTtZQUNwRCxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxrQkFBa0IsQ0FBQyxJQUFJLGtCQUFrQixDQUFDLE1BQU07Z0JBQ2pFLE1BQU0sSUFBSSxLQUFLLENBQUMsMENBQTBDLENBQUMsQ0FBQTtRQUMvRCxDQUFDO0lBQ0gsQ0FBQztDQUNGO0FBMUNELDBDQTBDQyJ9