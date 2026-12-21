import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ImageUpload } from "./image-upload";

function setup(value = "") {
  const onChange = vi.fn();
  render(
    <>
      <label htmlFor="logo">Logo</label>
      <ImageUpload
        id="logo"
        value={value}
        label="Logo"
        accept={["image/png", "image/svg+xml"]}
        maxBytes={1024}
        onChange={onChange}
      />
    </>,
  );
  // applyAccept off: test what happens when a browser lets any file through.
  const user = userEvent.setup({ applyAccept: false });
  return { onChange, user, input: screen.getByLabelText("Logo") };
}

describe("ImageUpload", () => {
  it("states the limits next to the field", () => {
    setup();
    expect(screen.getByLabelText("Logo")).toHaveAccessibleDescription(/PNG, SVG, up to 1 KB/);
  });

  it("reads an accepted image into a data URL", async () => {
    const { onChange, user, input } = setup();
    await user.upload(input, new File(["<svg/>"], "mark.svg", { type: "image/svg+xml" }));
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^data:image\/svg\+xml;base64,/)));
  });

  it("refuses the wrong type and says what to use", async () => {
    const { onChange, user, input } = setup();
    await user.upload(input, new File(["GIF89a"], "spin.gif", { type: "image/gif" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("spin.gif isn't a supported image. Use PNG, SVG.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("refuses a file over the size limit before reading it", async () => {
    const { onChange, user, input } = setup();
    await user.upload(input, new File([new Uint8Array(4096)], "big.png", { type: "image/png" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("big.png is 4 KB. Use a logo of 1 KB or less.");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes the logo to go back to the sample", async () => {
    const { onChange, user } = setup("data:image/png;base64,AAAA");
    await user.click(screen.getByRole("button", { name: "Remove logo" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
