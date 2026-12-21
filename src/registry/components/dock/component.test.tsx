import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dock } from "./component";

describe("Dock", () => {
  it("is a labelled nav of named links", () => {
    render(<Dock items={["Home", "Mail", "Music"].map((label) => ({ label, icon: "M4 4h16v16H4Z" }))} />);
    const nav = screen.getByRole("navigation", { name: "Dock" });
    expect(nav).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("link")
        .map((link) => link.getAttribute("aria-label")),
    ).toEqual(["Home", "Mail", "Music"]);
  });

  it("magnifies the icon under the pointer most, and resets on leave", () => {
    render(
      <Dock items={["A", "B", "C"].map((label) => ({ label, icon: "M4 4h16v16H4Z" }))} baseSize={40} magnification={200} reach={100} />,
    );
    const links = screen.getAllByRole("link");
    links.forEach((link, index) => {
      link.getBoundingClientRect = () =>
        ({ left: index * 50, width: 40, top: 0, height: 40 }) as DOMRect;
    });
    const list = screen.getByRole("list");

    fireEvent.pointerMove(list, { clientX: 70 }); // center of B
    const sizes = links.map((link) => parseFloat(link.style.width));
    expect(sizes[1]).toBeCloseTo(80);
    expect(sizes[0]).toBeGreaterThan(40);
    expect(sizes[0]).toBeLessThan(sizes[1]);

    fireEvent.pointerLeave(list);
    expect(links.map((link) => link.style.width)).toEqual([
      "40px",
      "40px",
      "40px",
    ]);
  });

  it("uses real links and icons when given", () => {
    render(
      <Dock
        links={[{ label: "Docs", href: "/docs", icon: <span>📄</span> }]}
      />,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
  });
});
