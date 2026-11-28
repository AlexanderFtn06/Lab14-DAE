// Filter the client catalog. Pure function: it does not mutate `products`.
//
//   query     text searched in the name; case-insensitive and trimmed ("" filters nothing)
//   category  category name; "all" (or "") filters nothing
//   maxPrice  maximum price in CENTS, inclusive; null filters nothing
//
// The three filters COMBINE: a product is kept only if it matches every active filter.
// Returns a new array preserving the original order.
export function filterProducts(products, { query = "", category = "all", maxPrice = null } = {}) {
  const text = query.trim().toLowerCase();
  const filterByCategory = category !== "" && category !== "all";

  return products.filter((product) => {
    const matchesQuery = text === "" || product.name.toLowerCase().includes(text);
    const matchesCategory = !filterByCategory || product.category === category;
    const matchesPrice = maxPrice === null || product.price <= maxPrice;
    return matchesQuery && matchesCategory && matchesPrice;
  });
}
