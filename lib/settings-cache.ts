import "server-only";
import { unstable_cache } from "next/cache";
import { query } from "@/lib/db";

export const SETTINGS_TAG = "settings";

/**
 * The settings table is small (prices, plan prices, payment details) and changes only when the admin saves.
 * Every public page reads it, so it is kept for five minutes instead of asking the database on each visit;
 * the admin's save actions call updateTag(SETTINGS_TAG) so a change shows at once.
 * A missing table still throws (and is not cached), so callers keep their own fallbacks.
 */
export const settingRows = unstable_cache(
  // Only what public pages read: never the admin setup key.
  async () => query<{ k: string; v: string }>("SELECT k, v FROM settings WHERE k = 'pricing' OR k LIKE 'design:%' OR k LIKE 'card:%' OR k LIKE 'pay\\_%'"),
  ["settings-rows-v1"],
  { tags: [SETTINGS_TAG], revalidate: 300 },
);
