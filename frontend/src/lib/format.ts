export function formatDate(date: string) {
  return new Date(date).toLocaleDateString();
}

export function formatPrice(price: string | number) {
  return `${Number(price).toFixed(2)} KM`;
}

export function formatLocation(
  location: { address: string | null; city: string | null } | undefined,
) {
  if (!location) return "No location";

  return [location.address, location.city].filter(Boolean).join(", ");
}
