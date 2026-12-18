"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createInvitation } from "@/app/(site)/dashboard/actions";
import type { Design } from "@/lib/designs";
import { loadDraft } from "@/lib/draft";

// Saves what the customer typed on the design page into their account, then opens it.
export default function CreateFromDraft({ design }: { design: Design }) {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    createInvitation(design.slug, loadDraft(design.slug) ?? design.sample).then((res) => {
      if (res.ok) {
        localStorage.removeItem(`invite-draft:${design.slug}`);
        router.replace(`/dashboard/${res.id}`);
      } else setError(res.error);
    });
  }, [design, router]);

  return (
    <section className="section">
      <div className="container narrow center">
        {error ? (
          <>
            <h1>Something went wrong</h1>
            <p className="lead">{error}</p>
          </>
        ) : (
          <p className="lead">Saving your {design.name} invitation…</p>
        )}
      </div>
    </section>
  );
}
