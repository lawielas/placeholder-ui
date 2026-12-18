import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CouponCard } from "./component";

afterEach(() => vi.unstubAllGlobals());

describe("CouponCard", () => {
  it("shows the offer with a heading and a named copy button", () => {
    render(<CouponCard amount="25% off" code="SPRING25" />);
    expect(screen.getByRole("heading", { name: "25% off" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy code SPRING25" })).toBeInTheDocument();
  });

  it("copies the code and announces it", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    const { container } = render(<CouponCard code="SAVE10" onCopy={onCopy} />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(writeText).toHaveBeenCalledWith("SAVE10");
    expect(onCopy).toHaveBeenCalledWith("SAVE10");
    expect(screen.getByRole("button")).toHaveTextContent("Copied!");
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Code copied");
  });

  it("says the code if copying fails", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(new Error("denied")) } });
    document.execCommand = vi.fn(() => false);
    const { container } = render(<CouponCard code="SAVE10" />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("The code is SAVE10");
  });
});
