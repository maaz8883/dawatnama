import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BuyFlow from "@/components/order/BuyFlow";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { findSaleDesign, getPricing } from "@/lib/catalog";
import { payAccounts } from "@/lib/payments";
import { getPlan, plansFor } from "@/lib/plans";

export const metadata: Metadata = { title: "Buy your invitation", robots: { index: false } };

type Search = { plan?: string; setup?: string; inv?: string; step?: string };

export default async function BuyPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Search> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const design = await findSaleDesign(slug);
  if (!design) notFound();
  const pricing = await getPricing();
  const user = await getUser();

  // Paying for a card they already saved: make sure it is theirs and still unpaid.
  let invitationId: string | undefined;
  if (user && sp.inv) {
    const [row] = await query<{ id: string; paid: number }>("SELECT id, paid FROM invitations WHERE id = ? AND user_id = ? AND design_slug = ?", [
      String(sp.inv),
      user.id,
      design.slug,
    ]);
    if (row && !row.paid) invitationId = row.id;
  }

  return (
    <BuyFlow
      design={design}
      plans={plansFor(design, pricing)}
      initialPlan={getPlan(design, sp.plan, pricing).id}
      initialSetup={sp.setup === "1"}
      setupPrice={pricing.setupPrice}
      accounts={await payAccounts()}
      userEmail={user?.email ?? null}
      invitationId={invitationId}
      startOnReceipt={sp.step === "2"}
    />
  );
}
