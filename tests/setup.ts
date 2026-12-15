import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  // The studio writes its config to the URL; start every test clean.
  // (Node-environment tests such as the export gate have no window.)
  if (typeof window !== "undefined") window.history.replaceState(null, "", "/");
});
