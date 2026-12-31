import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LogoCloud } from "./component";

describe("LogoCloud", () => {
  it("lists every company by name, linked only when it has a link", () => {
    render(
      <LogoCloud
        logos={[
          { name: "Acme", icon: "M0 0", href: "https://acme.example" },
          { name: "Blip", icon: "M0 0", href: "" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Acme" })).toHaveAttribute("href", "https://acme.example");
    expect(screen.getByText("Blip")).toBeInTheDocument();
  });

  it("uses the name as alt text for an image", () => {
    render(<LogoCloud logos={[{ name: "Acme", icon: "", href: "", src: "/acme.svg" }]} />);
    expect(screen.getByRole("img", { name: "Acme" })).toHaveAttribute("src", "/acme.svg");
  });
});
