import { notFound } from "next/navigation";
import CreateFromDraft from "@/components/CreateFromDraft";
import { getDesign } from "@/lib/designs";

export default async function NewInvitation({ searchParams }: { searchParams: Promise<{ design?: string }> }) {
  const { design: slug } = await searchParams;
  const design = slug ? getDesign(slug) : undefined;
  if (!design) notFound();
  return <CreateFromDraft design={design} />;
}
