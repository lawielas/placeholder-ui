import { execFileSync } from "node:child_process";
import path from "node:path";

/** Tests import the generated registry files, so build them first. */
export default function setup() {
  execFileSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--no-warnings",
      path.resolve(import.meta.dirname, "../scripts/build-registry.mts"),
    ],
    { stdio: "inherit" },
  );
}
