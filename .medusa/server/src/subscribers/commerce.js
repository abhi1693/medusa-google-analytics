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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29tbWVyY2UuanMiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zdWJzY3JpYmVycy9jb21tZXJjZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7O0FBRUEscURBQThFO0FBQzlFLHNDQUE0RTtBQUc1RSxNQUFNLE1BQU0sR0FBRztJQUNiLElBQUk7SUFDSixlQUFlO0lBQ2YsVUFBVTtJQUNWLGtCQUFrQjtJQUNsQixrQkFBa0I7SUFDbEIsa0JBQWtCO0lBQ2xCLGdCQUFnQjtJQUNoQixhQUFhO0lBQ2IsaUJBQWlCO0NBQ2xCLENBQUE7QUFDRCxNQUFNLEdBQUcsR0FBRyxFQUFFLEdBQUcsS0FBSyxDQUFBO0FBRXRCLEtBQUssVUFBVSxJQUFJLENBQ2pCLEtBQXNCLEVBQ3RCLE1BQWMsRUFDZCxFQUFVLEVBQ1YsTUFBZ0I7SUFFaEIsTUFBTSxLQUFLLEdBQUcsS0FBSyxDQUFDLE9BQU8sQ0FBQyxpQ0FBeUIsQ0FBQyxLQUFLLENBQUMsQ0FBQTtJQUM1RCxNQUFNLEVBQUUsSUFBSSxFQUFFLEdBQUcsTUFBTSxLQUFLLENBQUMsS0FBSyxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUE7SUFDdkUsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFrQixDQUFBO0FBQ2pDLENBQUM7QUFFRCxLQUFLLFVBQVUsS0FBSyxDQUFDLEtBQXNCLEVBQUUsSUFBWSxFQUFFLEVBQVU7SUFDbkUsTUFBTSxFQUFFLEdBQUcsS0FBSyxDQUFDLE9BQU8sQ0FBa0IsaUJBQWlCLENBQUMsQ0FBQTtJQUM1RCxJQUFJLENBQUMsRUFBRSxDQUFDLFNBQVM7UUFBRSxPQUFNO0lBQ3pCLElBQUksSUFBSSxLQUFLLGNBQWMsRUFBRSxDQUFDO1FBQzVCLE1BQU0sS0FBSyxHQUFHLE1BQU0sSUFBSSxDQU90QixLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRTtZQUNwQixHQUFHLE1BQU07WUFDVCxTQUFTO1lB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