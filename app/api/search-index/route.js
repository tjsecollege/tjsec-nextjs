import { buildSearchIndex } from "@/lib/searchIndex";

// The site search index (lib/searchIndex.js) as JSON. Served as a ready-made file and
// rebuilt in the background at most every 5 minutes (like the pages, so admin changes
// show up in search too); a search never waits on WordPress. The browser loads it the
// first time someone uses the search box.
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  const entries = await buildSearchIndex();
  return Response.json({ entries });
}
