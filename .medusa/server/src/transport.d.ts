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
            item_id: string;
            item_name?: string | undefined;
            item_variant?: string | undefined;
            item_brand?: string | undefined;
            discount?: number | undefined;
            price: number;
            quantity: number;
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
