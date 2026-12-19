import type { Metadata } from "next";
import { formatDate } from "@/lib/designs";
import { coupleTitle } from "@/lib/invite";
import type { loadGuestView } from "@/lib/guest-page";

export function guestMetadata(found: Awaited<ReturnType<typeof loadGuestView>>): Metadata {
  if (!found) return { title: "Invitation", robots: { index: false } };
  const { design, invite, guest } = found;
  const title = `${coupleTitle(invite, design.category === "birthday")} | You're invited`;
  const first = invite.events[0];
  const description = [guest ? `Dear ${guest.name}` : "", first ? `${first.name} · ${formatDate(first.date)} · ${first.venue}` : "Open your invitation"]
    .filter(Boolean)
    .join(" · ");
  return { title: { absolute: title }, description, robots: { index: false }, openGraph: { title, description } };
}
