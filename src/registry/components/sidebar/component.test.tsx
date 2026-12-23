import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Sidebar } from "./component";

describe("Sidebar", () => {
  it("marks the current page and moves it when an item is picked", () => {
    const onNavigate = vi.fn();
    render(<Sidebar current="Inbox" onNavigate={onNavigate} />);
    const nav = screen.getByRole("navigation", { name: "Main" });

    expect(within(nav).getByRole("link", { name: /^Inbox/  })).toHaveAttribute("aria-current", "page");
    fireEvent.click(within(nav).getByRole("link", { name: "Projects" }));
    expect(within(nav).getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: /^Inbox/  })).not.toHaveAttribute("aria-current");
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ label: "Projects" }));
    // The sample page follows the current item.
    expect(screen.getByText("Projects", { selector: "p" })).toBeInTheDocument();
  });

  it("folds a section with its heading button", () => {
    render(<Sidebar />);
    const toggle = screen.getByRole("button", { name: "Workspace" });

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById(toggle.getAttribute("aria-controls")!)).not.toBeVisible();
  });

  it("collapses to an icon rail, keeping every name for screen readers", () => {
    render(<Sidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));

    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    // Section headings are plain text in the rail, so there's nothing hidden to tab to.
    expect(screen.queryByRole("button", { name: "Workspace" })).toBeNull();
    expect(screen.getByRole("link", { name: "Documents" })).toBeInTheDocument();
  });

  it("opens and closes the phone menu, and Escape returns focus to its button", () => {
    render(<Sidebar />);
    const button = screen.getByRole("button", { name: "Open menu" });

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAccessibleName("Close menu");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("makes unsafe links harmless and shows children in place of the sample page", () => {
    render(
      <Sidebar items={[{ icon: "M4 4h16", label: "Bad", href: "javascript:alert(1)", badge: "", section: "" }]}>
        <h1>My page</h1>
      </Sidebar>,
    );
    expect(screen.getByRole("link", { name: "Bad" })).toHaveAttribute("href", "#");
    expect(screen.getByRole("heading", { name: "My page" })).toBeInTheDocument();
  });
});
