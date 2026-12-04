"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ga4Plugins = ga4Plugins;
function ga4Plugins(env) {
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
                measurementId,
                apiSecret,
                debug: debug === "true" || debug === "1",
            },
        },
    ];
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vc3JjL2NvbmZpZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLGdDQWlCQztBQWpCRCxTQUFnQixVQUFVLENBQUMsR0FBc0I7SUFDL0MsTUFBTSxhQUFhLEdBQUcsR0FBRyxDQUFDLGtCQUFrQixFQUFFLElBQUksRUFBRSxDQUFBO0lBQ3BELE1BQU0sU0FBUyxHQUFHLEdBQUcsQ0FBQyxjQUFjLEVBQUUsSUFBSSxFQUFFLENBQUE7SUFDNUMsSUFBSSxDQUFDLGFBQWEsSUFBSSxDQUFDLFNBQVM7UUFBRSxPQUFPLEVBQUUsQ0FBQTtJQUMzQyxNQUFNLEtBQUssR0FBRyxHQUFHLENBQUMsU0FBUyxFQUFFLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxJQUFJLE9BQU8sQ0FBQTtJQUM1RCxJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDO1FBQzlDLE1BQU0sSUFBSSxLQUFLLENBQUMsdUNBQXVDLENBQUMsQ0FBQTtJQUMxRCxPQUFPO1FBQ0w7WUFDRSxPQUFPLEVBQUUsbUNBQW1DO1lBQzVDLE9BQU8sRUFBRTtnQkFDUCxhQUFhO2dCQUNiLFNBQVM7Z0JBQ1QsS0FBSyxFQUFFLEtBQUssS0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLEdBQUc7YUFDekM7U0FDRjtLQUNGLENBQUE7QUFDSCxDQUFDIn0=