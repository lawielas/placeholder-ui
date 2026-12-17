import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Avatar } from "./component";

describe("Avatar", () => {
  it("is one image named with the name and status", () => {
    render(<Avatar name="Ada Lovelace" status="busy" />);
    expect(screen.getByRole("img", { name: "Ada Lovelace, busy" })).toBeInTheDocument();
  });

  it("shows initials without a photo", () => {
    const { rerender } = render(<Avatar name="Ada King Lovelace" status="none" />);
    expect(screen.getByRole("img", { name: "Ada King Lovelace" })).toHaveTextContent("AL");
    rerender(<Avatar name="ada" status="none" />);
    expect(screen.getByRole("img")).toHaveTextContent("A");
  });

  it("shows the photo, and falls back to initials if it fails", () => {
    const { container } = render(<Avatar name="Grace Hopper" image="https://example.com/g.jpg" />);
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "");
    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img")).toHaveTextContent("GH");
  });
});
