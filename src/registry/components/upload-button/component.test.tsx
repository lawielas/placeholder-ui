import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UploadButton } from "./component";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const live = (container: HTMLElement) => container.querySelector("[aria-live]")!;

describe("UploadButton", () => {
  it("turns into a progress bar and finishes (simulated)", () => {
    const onComplete = vi.fn();
    const { container } = render(<UploadButton simulateDuration={2000} resetAfter={5000} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole("button", { name: "Upload file" }));

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");

    act(() => vi.advanceTimersByTime(1000));
    const value = Number(screen.getByRole("progressbar").getAttribute("aria-valuenow"));
    expect(value).toBeGreaterThan(10);
    expect(value).toBeLessThan(100);
    expect(container.querySelector<HTMLElement>("[data-fill]")!.style.clipPath).toContain(`${100 - value}%`);

    act(() => vi.advanceTimersByTime(3000));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveTextContent("Uploaded");
    expect(live(container)).toHaveTextContent("Uploaded");

    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("button")).toHaveTextContent("Upload file");
  });

  it("announces progress at each quarter, not every percent", () => {
    let report!: (percent: number) => void;
    const upload = vi.fn((_file: File, update: (percent: number) => void) => {
      report = update;
      return new Promise<void>(() => {});
    });
    const { container } = render(<UploadButton simulate={false} upload={upload} />);
    const file = new File(["x"], "photo.png", { type: "image/png" });
    fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [file] } });
    expect(upload).toHaveBeenCalledWith(file, expect.any(Function));
    expect(live(container)).toHaveTextContent("Uploading photo.png");

    act(() => report(10));
    expect(live(container)).toHaveTextContent("Uploading photo.png");
    act(() => report(30));
    expect(live(container)).toHaveTextContent("Uploading 25%");
    act(() => report(52));
    expect(live(container)).toHaveTextContent("Uploading 50%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "52");
  });

  it("opens the file picker when not simulating", () => {
    const { container } = render(<UploadButton simulate={false} />);
    const input = container.querySelector<HTMLInputElement>("input[type=file]")!;
    const click = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button"));
    expect(click).toHaveBeenCalled();
    expect(input).toHaveAttribute("tabindex", "-1");
  });

  it("shows the error and lets you try again", async () => {
    const onError = vi.fn();
    const upload = vi.fn(() => Promise.reject(new Error("offline")));
    const { container } = render(<UploadButton simulate={false} upload={upload} onError={onError} />);
    fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [new File(["x"], "a.txt")] } });
    await act(async () => {});
    expect(onError).toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveTextContent("Upload failed. Try again");
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-disabled");
  });
});
