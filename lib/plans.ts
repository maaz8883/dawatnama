import type { Design } from "@/lib/designs";

/**
 * What a customer buys for a design. The design's own price is the "Invitation" plan; the other plans
 * and the set-up help are priced from it here, so changing a design's price updates every plan.
 */
export type PlanId = "invite" | "guests" | "one";

/** Plan prices the admin can change in Admin → Designs & prices. These are the defaults. */
export type Pricing = { guestListExtra: number; setupPrice: number; oneFunctionPercent: number };
export const DEFAULT_PRICING: Pricing = { guestListExtra: 2500, setupPrice: 1000, oneFunctionPercent: 75 };
export const GUEST_LIST_EXTRA = DEFAULT_PRICING.guestListExtra;
export const SETUP_HELP_PRICE = DEFAULT_PRICING.setupPrice;

export type Plan = { id: PlanId; name: string; blurb: string; features: string[]; price: number };

/** One Function costs a share of the full card (75% by default), rounded to Rs 100. */
function oneFunctionPrice(design: Design, pricing: Pricing) {
  return Math.max(500, Math.round((design.price * pricing.oneFunctionPercent) / 100 / 100) * 100);
}

/** Designs that allow several events offer a cheaper One Function plan. */
export function offersOneFunction(design: Design) {
  // Cards: only the wedding ones (an Aqiqah or a birthday has one day anyway).
  if (design.card && !["wedding", "to-be"].includes(design.card.group)) return false;
  return design.category === "wedding" && (design.maxEvents ?? 4) > 1;
}

export function plansFor(design: Design, pricing: Pricing = DEFAULT_PRICING): Plan[] {
  const plans: Plan[] = [
    {
      id: "invite",
      name: "Invitation",
      blurb: "Your card, one link for all of it and a link for each function.",
      price: design.price,
      features: [
        "Your complete invitation card",
        "One link for the whole card",
        "A separate link for each function, to send the right event to the right people",
        "Share on WhatsApp as often as you like",
      ],
    },
    {
      id: "guests",
      name: "Invitation + Guest List",
      blurb: "Plus a private link for every guest, with their name on it.",
      price: design.price + pricing.guestListExtra,
      features: [
        "Everything in Invitation",
        "Add each guest by name, as many as you like",
        "Each guest gets their own link that greets them by name",
        "Choose which functions each guest sees, and count their replies",
      ],
    },
  ];
  if (offersOneFunction(design)) {
    plans.push({
      id: "one",
      name: "One Function",
      blurb: "Your card for one function only: a Nikah, a Walima, a Mehndi or any one day.",
      price: oneFunctionPrice(design, pricing),
      features: ["Your complete invitation card, for one function", "One link to share with everyone", "Share on WhatsApp as often as you like"],
    });
  }
  return plans;
}

export function getPlan(design: Design, id: unknown, pricing: Pricing = DEFAULT_PRICING): Plan {
  const plans = plansFor(design, pricing);
  return plans.find((p) => p.id === id) ?? plans[0];
}

export function planTotal(design: Design, planId: unknown, setup: boolean, pricing: Pricing = DEFAULT_PRICING) {
  return getPlan(design, planId, pricing).price + (setup ? pricing.setupPrice : 0);
}

export const PLAN_NAMES: Record<string, string> = { invite: "Invitation", guests: "Invitation + Guest List", one: "One Function" };

/** Guest links come with the Guest List plan. Cards paid before plans existed (no plan) keep every feature. */
export function hasGuestList(plan: string | null | undefined) {
  return !plan || plan === "guests";
}

export function isMissingColumn(err: unknown) {
  const e = err as { code?: string; errno?: number };
  return e?.code === "ER_BAD_FIELD_ERROR" || e?.errno === 1054;
}
