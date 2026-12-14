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
    if (!ga.automatic)
        return;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29tbWVyY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvc3Vic2NyaWJlcnMvY29tbWVyY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBZ0hBLDJCQU1DO0FBcEhELHFEQUE4RTtBQUM5RSxzQ0FBNEU7QUFHNUUsTUFBTSxNQUFNLEdBQUc7SUFDYixJQUFJO0lBQ0osZUFBZTtJQUNmLFVBQVU7SUFDVixrQkFBa0I7SUFDbEIsa0JBQWtCO0lBQ2xCLGtCQUFrQjtJQUNsQixnQkFBZ0I7SUFDaEIsYUFBYTtJQUNiLGlCQUFpQjtDQUNsQixDQUFBO0FBQ0QsTUFBTSxHQUFHLEdBQUcsRUFBRSxHQUFHLEtBQUssQ0FBQTtBQUV0QixLQUFLLFVBQVUsSUFBSSxDQUNqQixLQUFzQixFQUN0QixNQUFjLEVBQ2QsRUFBVSxFQUNWLE1BQWdCO0lBRWhCLE1BQU0sS0FBSyxHQUFHLEtBQUssQ0FBQyxPQUFPLENBQUMsaUNBQXlCLENBQUMsS0FBSyxDQUFDLENBQUE7SUFDNUQsTUFBTSxFQUFFLElBQUksRUFBRSxHQUFHLE1BQU0sS0FBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFBO0lBQ3ZFLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBa0IsQ0FBQTtBQUNqQyxDQUFDO0FBRUQsS0FBSyxVQUFVLEtBQUssQ0FBQyxLQUFzQixFQUFFLElBQVksRUFBRSxFQUFVO0lBQ25FLE1BQU0sRUFBRSxHQUFHLEtBQUssQ0FBQyxPQUFPLENBQWtCLGlCQUFpQixDQUFDLENBQUE7SUFDNUQsSUFBSSxDQUFDLEVBQUUsQ0FBQyxTQUFTO1FBQUUsT0FBTTtJQUN6QixJQUFJLElBQUksS0FBSyxjQUFjLEVBQUUsQ0FBQztRQUM1QixNQUFNLEtBQUssR0FBRyxNQUFNLElBQUksQ0FPdEIsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUU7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