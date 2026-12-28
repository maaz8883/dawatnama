/** The admin's changes to a design or card: price, crossed-out price, shown or hidden. */
export type DesignOverride = { price?: number; originalPrice?: number; hidden?: boolean };

export function num(v: unknown, min: number, max: number) {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : undefined;
}

export function parseOverride(raw: string | undefined): DesignOverride {
  if (!raw) return {};
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    return {
      price: num(o.price, 0, 10_000_000),
      originalPrice: num(o.originalPrice, 0, 10_000_000),
      hidden: typeof o.hidden === "boolean" ? o.hidden : undefined,
    };
  } catch {
    return {};
  }
}
