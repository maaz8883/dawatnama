"use client";

import { sendBlessing, submitRsvp } from "@/app/(guest)/i/actions";
import InviteExperience from "@/components/experience/InviteExperience";
import type { InviteData, Theme } from "@/lib/designs";
import type { Reply } from "@/lib/guests";

type Props = {
  theme: Theme;
  data: InviteData;
  eventIds: string[];
  code: string;
  guest: { name: string; code: string } | null;
  previous: Reply | null;
};

/** The real invitation a guest opens, with replies saved to the database. */
export default function GuestExperience({ theme, data, eventIds, code, guest, previous }: Props) {
  return (
    <InviteExperience
      theme={theme}
      data={data}
      scroller="window"
      rsvp
      eventIds={eventIds}
      previous={previous}
      guestName={guest?.name}
      onRsvp={(reply) => submitRsvp(code, guest?.code ?? null, reply)}
      onBlessing={(b) => sendBlessing(code, guest?.code ?? null, b)}
    />
  );
}
