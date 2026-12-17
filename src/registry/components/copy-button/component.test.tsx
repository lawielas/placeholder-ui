import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyButton } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CopyButton", () => {
  it("copies the text and confirms it", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    const { container } = render(<CopyButton text="hello" onCopy={onCopy} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(onCopy).toHaveBeenCalledWith("hello");
    expect(screen.getByRole("button")).toHaveTextContent("Copied");
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Copied to clipboard");
  });

  it("says so when copying fails", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(new Error("denied")) } });
    document.execCommand = vi.fn(() => false);
    const { container } = render(<CopyButton />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Couldn't copy");
  });

  it("goes back to Copy after a moment", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.resolve() } });
    render(<CopyButton resetAfter={1000} />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("button")).toHaveTextContent("Copy");
  });

  it("can show the text or just the button", () => {
    const { rerender } = render(<CopyButton text="npm i" />);
    expect(screen.getByText("npm i")).toBeInTheDocument();
    rerender(<CopyButton text="npm i" showText={false} />);
    expect(screen.queryByText("npm i")).not.toBeInTheDocument();
  });
});
