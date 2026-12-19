import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuestExperience from "@/components/experience/GuestExperience";
import { guestMetadata } from "@/lib/guest-meta";
import { loadGuestView } from "@/lib/guest-page";

type Params = { params: Promise<{ code: string; guest: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { code, guest } = await params;
  return guestMetadata(await loadGuestView(code, guest));
}

/** A guest's private link: greets them by name and shows only the events they're invited to. */
export default async function PersonalInvitation({ params }: Params) {
  const { code, guest } = await params;
  const found = await loadGuestView(code, guest);
  if (!found) notFound();
  const { design, invite, eventIds, previous } = found;
  return (
    <main className={`guest-page2 guest-${design.theme}`}>
      <GuestExperience theme={design.theme} data={invite} eventIds={eventIds} code={code} guest={found.guest} previous={previous} />
    </main>
  );
}
