import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

let counter = 0;

const nextId = () => `PED-${String(++counter).padStart(4, "0")}`;

// Server-side order creation: validate again, re-price from the catalog, and
// ignore the browser's `total` and per-line `price`.
export async function createOrder(payload, catalog) {
  const errors = validateOrder(payload, catalog);
  if (errors.length > 0) {
    throw Object.assign(new Error("Pedido inválido"), { errors });
  }

  const { subtotal, shipping, total } = orderTotal(payload.lines, catalog);

  return {
    id: nextId(),
    status: "creado",
    customer: payload.customer,
    payment: payload.payment,
    lines: payload.lines.map((line) => {
      const product = catalog.find((p) => p.id === line.productId);
      return { productId: product.id, name: product.name, qty: line.qty, unitPrice: product.price };
    }),
    subtotal,
    shipping,
    total,
  };
}
