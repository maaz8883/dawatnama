import assets from "@/lib/card-assets.json";

/**
 * Many cards share the same picture or song. Each file is stored once in public/cards, and a request for one of
 * its repeats (say /cards/doli/sfx/bgm.mp3) is sent to the copy that is kept. Anything else is not found.
 */
const ALIAS = assets as Record<string, string>;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; path: string[] }> }) {
  const { slug, path } = await params;
  const to = ALIAS[`${slug}/${path.join("/")}`];
  if (!to) return new Response("Not found", { status: 404 });
  return new Response(null, {
    status: 308,
    headers: { Location: `/cards/${to}`, "Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*" },
  });
}
