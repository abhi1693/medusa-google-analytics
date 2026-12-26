export { purchaseEvent } from "./transport";
export type { GoogleAnalytics, Purchase, Attribution } from "./transport";
export declare function ga4Plugins(env: NodeJS.ProcessEnv, settings?: {
    automatic?: boolean;
}): {
    resolve: string;
    options: {
        automatic?: boolean;
        measurementId: string;
        apiSecret: string;
        debug: boolean;
    };
}[];
