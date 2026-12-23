import type { NextRequest } from "next/server";

import { registryItem } from "@/registry/registry-item";

/** /r/tabs.json?accentColor=%230F766E: a component with those settings, for `shadcn add`. */
export async function GET(request: NextRequest, { params }: RouteContext<"/r/[file]">) {
  const { file } = await params;
  const item = file.endsWith(".json") ? registryItem(file.slice(0, -".json".length), request.nextUrl.search) : null;
  if (!item) return Response.json({ error: "Not found", message: `There's no component called "${file}".` }, { status: 404 });

  // The same address always gives the same file until the next deploy.
  return Response.json(item, { headers: { "Cache-Control": "public, max-age=0, s-maxage=86400" } });
}
