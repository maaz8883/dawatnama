import type { InviteData } from "@/lib/designs";

// The customer's details are kept in the browser between the preview and the order form.
const key = (slug: string) => `invite-draft:${slug}`;

export function saveDraft(slug: string, data: InviteData) {
  try {
    sessionStorage.setItem(key(slug), JSON.stringify(data));
  } catch {}
}

export function loadDraft(slug: string): InviteData | null {
  try {
    const raw = sessionStorage.getItem(key(slug));
    return raw ? (JSON.parse(raw) as InviteData) : null;
  } catch {
    return null;
  }
}
