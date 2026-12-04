"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.default = commerce;
const utils_1 = require("@medusajs/framework/utils");
const events_1 = require("../events");
const fields = [
    "id",
    "currency_code",
    "items.id",
    "items.variant_id",
    "items.product_id",
    "items.unit_price",
    "items.quantity",
    "items.total",
    "items.tax_total",
];
const ttl = 14 * 86400;
async function read(scope, entity, id, fields) {
    const query = scope.resolve(utils_1.ContainerRegistrationKeys.QUERY);
    const { data } = await query.graph({ entity, fields, filters: { id } });
    return data[0];
}
async function track(scope, name, id) {
    const ga = scope.resolve("googleAnalytics");
    if (name === "order.placed") {
        const order = await read(scope, "order", id, [
            ...fields,
            "cart.id",
            "shipping_total",
            "shipping_tax_total",
            "tax_total",
        ]);
        if (order)
            await ga.send(order.cart?.id || id, [
                (0, events_1.commerceEvent)("purchase", order, order.items, {
                    transaction_id: id,
                    shipping: Number(order.shipping_total) - Number(order.shipping_tax_total),
                    tax: Number(order.tax_total),
                }),
            ]);
        return;
    }
    if (name === "payment.payment-session.created") {
        const session = await read(scope, "payment_session", id, ["payment_collection_id", "provider_id"]);
        if (!session)
            return;
        const collection = await read(scope, "payment_collection", session.payment_collection_id, fields.map((field) => "cart." + field));
        if (collection?.cart)
            await ga.send(collection.cart.id, [
                (0, events_1.commerceEvent)("add_payment_info", collection.cart, collection.cart.items, { payment_type: session.provider_id }),
            ]);
        return;
    }
    const key = "medusa-ga4:cart:" + id;
    await scope.resolve(utils_1.Modules.LOCKING).execute(key, async () => {
        const cart = await read(scope, "cart", id, [
            ...fields,
            "shipping_methods.shipping_option_id",
        ]);
        if (!cart)
            return;
        const cache = scope.hasRegistration(utils_1.Modules.CACHING)
            ? scope.resolve(utils_1.Modules.CACHING)
            : undefined;
        const legacy = cache ? undefined : scope.resolve(utils_1.Modules.CACHE);
        const previous = cache
            ? await cache.get({ key })
            : await legacy.get(key);
        if (previous || name === "cart.created")
            await ga.send(id, (0, events_1.cartEvents)(cart, previous || { items: [], shipping: "" }));
        const data = (0, events_1.snapshot)(cart);
        if (cache)
            await cache.set({ key, data, ttl, computeAutomaticTags: false });
        else
            await legacy.set(key, data, ttl);
    }, { timeout: 10, expire: 30 });
}
async function commerce({ event, container, }) {
    for (const id of [event.data.id].flat())
        await track(container, event.name, id);
}
exports.config = {
    event: [
        "cart.created",
        "cart.updated",
        "payment.payment-session.created",
        "order.placed",
    ],
    context: { subscriberId: "medusa-ga4-commerce" },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29tbWVyY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvc3Vic2NyaWJlcnMvY29tbWVyY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBK0dBLDJCQU1DO0FBbkhELHFEQUE4RTtBQUM5RSxzQ0FBNEU7QUFHNUUsTUFBTSxNQUFNLEdBQUc7SUFDYixJQUFJO0lBQ0osZUFBZTtJQUNmLFVBQVU7SUFDVixrQkFBa0I7SUFDbEIsa0JBQWtCO0lBQ2xCLGtCQUFrQjtJQUNsQixnQkFBZ0I7SUFDaEIsYUFBYTtJQUNiLGlCQUFpQjtDQUNsQixDQUFBO0FBQ0QsTUFBTSxHQUFHLEdBQUcsRUFBRSxHQUFHLEtBQUssQ0FBQTtBQUV0QixLQUFLLFVBQVUsSUFBSSxDQUNqQixLQUFzQixFQUN0QixNQUFjLEVBQ2QsRUFBVSxFQUNWLE1BQWdCO0lBRWhCLE1BQU0sS0FBSyxHQUFHLEtBQUssQ0FBQyxPQUFPLENBQUMsaUNBQXlCLENBQUMsS0FBSyxDQUFDLENBQUE7SUFDNUQsTUFBTSxFQUFFLElBQUksRUFBRSxHQUFHLE1BQU0sS0FBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFBO0lBQ3ZFLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBa0IsQ0FBQTtBQUNqQyxDQUFDO0FBRUQsS0FBSyxVQUFVLEtBQUssQ0FBQyxLQUFzQixFQUFFLElBQVksRUFBRSxFQUFVO0lBQ25FLE1BQU0sRUFBRSxHQUFHLEtBQUssQ0FBQyxPQUFPLENBQWtCLGlCQUFpQixDQUFDLENBQUE7SUFDNUQsSUFBSSxJQUFJLEtBQUssY0FBYyxFQUFFLENBQUM7UUFDNUIsTUFBTSxLQUFLLEdBQUcsTUFBTSxJQUFJLENBT3RCLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLEdBQUcsTUFBTTtZQUNULFNBQVM7WUFDVCxnQkFBZ0I7WUFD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