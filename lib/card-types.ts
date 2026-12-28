import type { CardGroup, CardRow } from "@/lib/cards-data";

export type { CardGroup };

/** The occasions the collection is grouped by, in the order the filters show them. */
export const CARD_GROUPS: { id: CardGroup; label: string }[] = [
  { id: "wedding", label: "Wedding" },
  { id: "to-be", label: "Bride & groom to be" },
  { id: "aqiqah", label: "Aqiqah" },
  { id: "bismillah", label: "Bismillah" },
  { id: "dua", label: "Dua-e-Khair" },
  { id: "gathering", label: "Milad, Umrah & more" },
  { id: "birthday", label: "Birthday" },
  { id: "anniversary", label: "Anniversary" },
];

/** Starting prices before the admin sets any: [price, crossed-out price]. */
export const GROUP_PRICES: Record<CardGroup, [number, number]> = {
  wedding: [3500, 5000],
  "to-be": [2500, 3500],
  aqiqah: [2000, 3000],
  bismillah: [2000, 3000],
  dua: [2000, 3000],
  gathering: [2000, 3000],
  birthday: [2500, 3500],
  anniversary: [2500, 3500],
};

export type Card = CardRow & { price: number; originalPrice: number; hidden: boolean; groupLabel: string; src: string };

export const cardSrc = (slug: string) => `/cards/${slug}/index.html`;
export const groupLabel = (g: CardGroup) => CARD_GROUPS.find((x) => x.id === g)?.label ?? "Invitation";
