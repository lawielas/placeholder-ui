import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { decodeConfig, encodeConfig } from "@/lib/url-state";
import { LOGO_MAX_BYTES, logoImage } from "@/registry/shared/schema";
import { SiteFooter } from "@/registry/components/site-footer/component";
import { siteFooter } from "@/registry/components/site-footer/registry";
import { SignInForm } from "@/registry/components/sign-in-form/component";

import { TINY_PNG } from "./helpers";

describe("uploaded logos", () => {
  it("accept only the allowed image types, as base64 data URLs", () => {
    expect(logoImage.safeParse("").success).toBe(true);
    expect(logoImage.safeParse(TINY_PNG).success).toBe(true);
    expect(logoImage.safeParse("data:image/svg+xml;base64,PHN2Zy8+").success).toBe(true);
    for (const bad of [
      "data:image/gif;base64,R0lGOD==",
      "data:text/html;base64,PGgxPg==",
      "data:image/svg+xml,<svg onload=alert(1)>",
      "javascript:alert(1)",
      "https://example.com/logo.png",
    ]) {
      expect(logoImage.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("refuse anything over the size limit", () => {
    const tooBig = "data:image/png;base64," + "A".repeat(Math.ceil((LOGO_MAX_BYTES * 4) / 3) + 100);
    expect(logoImage.safeParse(tooBig).error?.issues[0]?.message).toBe("Use a logo of 64 KB or less.");
  });

  it("replace the sample mark, with empty alt text beside the brand name", () => {
    const { container } = render(<SiteFooter logo={TINY_PNG} />);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", TINY_PNG);
    expect(img).toHaveAttribute("alt", "");
    expect(screen.getByText("Acme")).toBeInTheDocument();
  });

  it("are named Logo when there's no brand name", () => {
    render(<SignInForm logo={TINY_PNG} brandName="" />);
    expect(screen.getByRole("img", { name: "Logo" })).toBeInTheDocument();
  });

  it("stay out of share links, which would be too long", () => {
    const query = encodeConfig(siteFooter.defaults, { ...siteFooter.defaults, logo: TINY_PNG, brandName: "Nebula" });
    expect(query).not.toContain("logo");
    expect(decodeConfig(siteFooter, query).config.brandName).toBe("Nebula");
  });
});
