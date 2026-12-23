import { registryIndex } from "@/registry/registry-item";

/** Every component, for tools that list a shadcn registry. */
export function GET() {
  return Response.json(registryIndex());
}
