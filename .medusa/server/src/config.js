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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29uZmlnLmpzIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvY29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7QUFBQSx5Q0FBMkM7QUFBbEMsMEdBQUEsYUFBYSxPQUFBO0FBR3RCLG9CQUNFLEdBQXNCLEVBQ3RCLFFBQVEsR0FBNEIsRUFBRTtJQUV0QyxNQUFNLGFBQWEsR0FBRyxHQUFHLENBQUMsa0JBQWtCLEVBQUUsSUFBSSxFQUFFLENBQUE7SUFDcEQsTUFBTSxTQUFTLEdBQUcsR0FBRyxDQUFDLGNBQWMsRUFBRSxJQUFJLEVBQUUsQ0FBQTtJQUM1QyxJQUFJLENBQUMsYUFBYSxJQUFJLENBQUMsU0FBUztRQUFFLE9BQU8sRUFBRSxDQUFBO0lBQzNDLE1BQU0sS0FBSyxHQUFHLEdBQUcsQ0FBQyxTQUFTLEVBQUUsSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLElBQUksT0FBTyxDQUFBO0lBQzVELElBQUksQ0FBQyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUM7UUFDOUMsTUFBTSxJQUFJLEtBQUssQ0FBQyx1Q0FBdUMsQ0FBQyxDQUFBO0lBQzFELE9BQU87UUFDTDtZQUNFLE9BQU8sRUFBRSxtQ0FBbUM7WUFDNUMsT0FBTyxFQUFFO2dCQUNQLEdBQUcsUUFBUTtnQkFDWCxhQUFhO2dCQUNiLFNBQVM7Z0JBQ1QsS0FBSyxFQUFFLEtBQUssS0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLEdBQUc7YUFDekM7U0FDRjtLQUNGLENBQUE7QUFDSCxDQUFDIn0=