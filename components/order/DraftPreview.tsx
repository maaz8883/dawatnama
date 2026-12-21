"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import InviteExperience from "@/components/experience/InviteExperience";
import type { Design, InviteData } from "@/lib/designs";
import { loadDraft } from "@/lib/draft";
import { formatPrice } from "@/lib/site";
import Watermark from "@/components/order/Watermark";

export default function DraftPreview({ design }: { design: Design }) {
  const router = useRouter();
  const [data, setData] = useState<InviteData | null>(null);

  useEffect(() => {
    const d = loadDraft(design.slug);
    // Nothing filled in yet on this phone: start in the editor, as the preview would only show sample names.
    if (!d) router.replace(`/try/${design.slug}`);
    else setData(d);
  }, [design.slug, router]);

  if (!data) return <main className="guest-page2" />;
  return (
    <main className={`guest-page2 guest-${design.theme}`}>
      <InviteExperience theme={design.theme} data={data} scroller="window" rsvp />
      <Watermark fixed />
      <div className="pv-bar" role="region" aria-label="Preview options">
        <span className="pv-tag">Preview</span>
        <a className="pv-btn" href={`/try/${design.slug}`}>
          Edit
        </a>
        <a className="pv-btn pv-buy" href={`/buy/${design.slug}`}>
          Buy · {formatPrice(design.price)}
        </a>
      </div>
    </main>
  );
}
