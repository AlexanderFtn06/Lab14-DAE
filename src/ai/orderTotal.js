export const SHIPPING_COST = 1000; // S/ 10.00
export const FREE_SHIPPING_FROM = 20000; // envío gratis desde S/ 200.00, inclusive

export function orderTotal(lines, catalog) {
  // The catalog price is the only source of truth; the browser's `price` is ignored.
  let subtotal = 0;
  for (const line of lines) {
    const product = catalog.find((p) => p.id === line.productId);
    if (!product) throw new Error(`Producto desconocido: ${line.productId}`);
    subtotal += product.price * line.qty;
  }
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: subtotal + shipping };
}
