import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Navbar } from "./component";

describe("Navbar", () => {
  it("renders the brand, links and call to action", () => {
    render(<Navbar brand="Nova" links={["Home", "Blog"]} ctaLabel="Join" />);

    const main = screen.getByRole("navigation", { name: "Main" });
    expect(within(main).getAllByRole("link").map((link) => link.textContent)).toEqual(["Home", "Blog"]);
    expect(screen.getAllByRole("link", { name: "Join" })[0]).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nova" })).toBeInTheDocument();
  });

  it("toggles the mobile menu and reports its state", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    const menu = document.getElementById(toggle.getAttribute("aria-controls")!)!;

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(menu).not.toBeVisible();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Close menu");
    expect(menu).toBeVisible();
  });

  it("closes with Escape and returns focus to the toggle", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    const mobileNav = screen.getByRole("navigation", { name: "Main mobile" });
    await user.click(within(mobileNav).getAllByRole("link")[0]);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.keyboard("{Escape}");

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("can hide the call to action and use real links", () => {
    render(
      <Navbar
        showCta={false}
        items={[{ label: "Docs", href: "/docs" }]}
        brandHref="/"
      />,
    );

    expect(screen.queryByRole("link", { name: "Sign up" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Docs" })[0]).toHaveAttribute("href", "/docs");
    expect(screen.getByRole("link", { name: "Acme" })).toHaveAttribute("href", "/");
  });
});
