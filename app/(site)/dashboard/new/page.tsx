import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import CreateFromDraft from "@/components/CreateFromDraft";
import { getDesign } from "@/lib/designs";

export default async function NewInvitation({ searchParams }: { searchParams: Promise<{ design?: string }> }) {
  const { design: slug } = await searchParams;
  const design = slug ? getDesign(slug) : undefined;
  if (!design) notFound();
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent(`/dashboard/new?design=${design.slug}`)}`);
  return <CreateFromDraft design={design} />;
}
