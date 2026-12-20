import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuestExperience from "@/components/experience/GuestExperience";
import { guestMetadata } from "@/lib/guest-meta";
import { loadGuestView } from "@/lib/guest-page";

type Params = { params: Promise<{ code: string }>; searchParams: Promise<{ e?: string }> };

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const [{ code }, { e }] = await Promise.all([params, searchParams]);
  return guestMetadata(await loadGuestView(code, undefined, e));
}

export default async function GuestInvitation({ params, searchParams }: Params) {
  const [{ code }, { e }] = await Promise.all([params, searchParams]);
  const found = await loadGuestView(code, undefined, e);
  if (!found) notFound();
  const { design, invite, eventIds } = found;
  return (
    <main className={`guest-page2 guest-${design.theme}`}>
      <GuestExperience theme={design.theme} data={invite} eventIds={eventIds} code={code} guest={null} previous={null} />
    </main>
  );
}
