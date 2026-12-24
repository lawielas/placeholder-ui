import { buildSearchIndex } from "@/lib/search-index";

/** Loaded when someone opens the site search, so pages don't carry it. */
export function GET() {
  return Response.json(buildSearchIndex());
}
