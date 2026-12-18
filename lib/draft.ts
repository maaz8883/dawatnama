import type { InviteData } from "@/lib/designs";

// The customer's details are kept in this browser between the preview, the order form and login.
const key = (slug: string) => `invite-draft:${slug}`;

export function saveDraft(slug: string, data: InviteData) {
  try {
    localStorage.setItem(key(slug), JSON.stringify(data));
  } catch {}
}

export function loadDraft(slug: string): InviteData | null {
  try {
    const raw = localStorage.getItem(key(slug));
    return raw ? (JSON.parse(raw) as InviteData) : null;
  } catch {
    return null;
  }
}
