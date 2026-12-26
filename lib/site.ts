// Business details live here. Change these once and the whole site updates.
export const site = {
  name: "DawatBhejo",
  domain: "dawatbhejo.com",
  tagline: "Animated digital invitations for weddings and birthdays",
  // WhatsApp number in international format, digits only (e.g. 923001234567).
  whatsapp: "923114868883",
  /** Business email. Leave empty until there is one: the footer and privacy page then show WhatsApp only. */
  email: "",
  city: "Pakistan",
  /** Social pages, shown in the footer. Leave a link empty to hide its icon. */
  instagram: "https://www.instagram.com/dawatbhejo",
  facebook: "https://www.facebook.com/share/1KeA6ukRXs/",
  currency: "Rs",
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(amount: number) {
  return `${site.currency} ${amount.toLocaleString("en-PK")}`;
}
