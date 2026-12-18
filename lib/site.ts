// Business details live here. Change these once and the whole site updates.
export const site = {
  // Placeholder name until the real business name is chosen.
  name: "Dawatnama",
  tagline: "Animated digital invitations for weddings and birthdays",
  // WhatsApp number in international format, digits only (e.g. 923001234567).
  whatsapp: "923000000000",
  email: "hello@example.com",
  city: "Pakistan",
  currency: "Rs",
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(amount: number) {
  return `${site.currency} ${amount.toLocaleString("en-PK")}`;
}
