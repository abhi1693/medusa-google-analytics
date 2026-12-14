"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.purchaseEvent = void 0;
exports.ga4Plugins = ga4Plugins;
var transport_1 = require("./transport");
Object.defineProperty(exports, "purchaseEvent", { enumerable: true, get: function () { return transport_1.purchaseEvent; } });
function ga4Plugins(env, settings = {}) {
    const measurementId = env.GA4_MEASUREMENT_ID?.trim();
    const apiSecret = env.GA4_API_SECRET?.trim();
    if (!measurementId || !apiSecret)
        return [];
    const debug = env.GA4_DEBUG?.trim().toLowerCase() || "false";
    if (!["true", "false", "1", "0"].includes(debug))
        throw new Error("GA4_DEBUG must be true, false, 1 or 0");
    return [
        {
            resolve: "@abhi1693/medusa-google-analytics",
            options: {
                ...settings,
                measurementId,
                apiSecret,
                debug: debug === "true" || debug === "1",
            },
        },
    ];
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vc3JjL2NvbmZpZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFHQSxnQ0FxQkM7QUF4QkQseUNBQTJDO0FBQWxDLDBHQUFBLGFBQWEsT0FBQTtBQUd0QixTQUFnQixVQUFVLENBQ3hCLEdBQXNCLEVBQ3RCLFdBQW9DLEVBQUU7SUFFdEMsTUFBTSxhQUFhLEdBQUcsR0FBRyxDQUFDLGtCQUFrQixFQUFFLElBQUksRUFBRSxDQUFBO0lBQ3BELE1BQU0sU0FBUyxHQUFHLEdBQUcsQ0FBQyxjQUFjLEVBQUUsSUFBSSxFQUFFLENBQUE7SUFDNUMsSUFBSSxDQUFDLGFBQWEsSUFBSSxDQUFDLFNBQVM7UUFBRSxPQUFPLEVBQUUsQ0FBQTtJQUMzQyxNQUFNLEtBQUssR0FBRyxHQUFHLENBQUMsU0FBUyxFQUFFLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxJQUFJLE9BQU8sQ0FBQTtJQUM1RCxJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDO1FBQzlDLE1BQU0sSUFBSSxLQUFLLENBQUMsdUNBQXVDLENBQUMsQ0FBQTtJQUMxRCxPQUFPO1FBQ0w7WUFDRSxPQUFPLEVBQUUsbUNBQW1DO1lBQzVDLE9BQU8sRUFBRTtnQkFDUCxHQUFHLFFBQVE7Z0JBQ1gsYUFBYTtnQkFDYixTQUFTO2dCQUNULEtBQUssRUFBRSxLQUFLLEtBQUssTUFBTSxJQUFJLEtBQUssS0FBSyxHQUFHO2FBQ3pDO1NBQ0Y7S0FDRixDQUFBO0FBQ0gsQ0FBQyJ9