export const PAYMENT_METHODS = ["card", "yape"];

// user@domain.ext, with no spaces anywhere.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nine digits starting with 9.
const PHONE = /^9\d{8}$/;

const clean = (value) => (typeof value === "string" ? value.trim() : "");

// Server-side validation: returns every problem as { field, code }, in form order.
// A value that is not text counts as invalid instead of throwing.
export function validateOrder(order, catalog) {
  const errors = [];
  const customer = order?.customer ?? {};
  const lines = Array.isArray(order?.lines) ? order.lines : [];

  if (clean(customer.name).length < 3) errors.push({ field: "name", code: "nombre" });
  if (!EMAIL.test(clean(customer.email))) errors.push({ field: "email", code: "email" });
  if (!PHONE.test(clean(customer.phone))) errors.push({ field: "phone", code: "telefono" });
  if (clean(customer.address).length < 5) errors.push({ field: "address", code: "direccion" });

  if (lines.length === 0) {
    errors.push({ field: "lines", code: "vacio" });
  } else {
    lines.forEach((line, index) => {
      const field = `lines[${index}]`;
      const product = catalog.find((p) => p.id === line?.productId);
      if (!product) {
        errors.push({ field, code: "producto" });
      } else if (!Number.isInteger(line.qty) || line.qty < 1) {
        errors.push({ field, code: "cantidad" });
      } else if (line.qty > product.stock) {
        errors.push({ field, code: "stock" });
      }
    });
  }

  if (!PAYMENT_METHODS.includes(order?.payment?.method)) errors.push({ field: "payment", code: "pago" });

  return errors;
}
