import { type Basket, type CommerceEvent } from "./events";
export type Attribution = {
    consent: true;
    client_id: string;
    session_id: number;
};
export type Purchase = Basket & {
    shipping: number;
    tax: number;
};
type Options = {
    measurementId: string;
    apiSecret: string;
    debug: boolean;
    automatic?: boolean;
};
export declare function purchaseEvent(order: Purchase, sessionId?: number): {
    name: string;
    params: {
        currency: string;
        value: number;
        items: {
            price: number;
            quantity: number;
            discount?: number | undefined;
            item_brand?: string | undefined;
            item_variant?: string | undefined;
            item_name?: string | undefined;
            item_id: string;
        }[];
    };
};
export declare class GoogleAnalytics {
    private readonly options;
    constructor(_: unknown, options: Options);
    get automatic(): boolean;
    send(cartId: string, events: CommerceEvent[]): Promise<void>;
    sendPurchase(order: Purchase, identity: Attribution): Promise<void>;
    private post;
}
export {};
