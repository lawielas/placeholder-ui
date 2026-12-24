import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FileDropzone } from "./component";

const file = (name: string, size = 10, type = "") => {
  const made = new File(["x"], name, { type, lastModified: 1 });
  Object.defineProperty(made, "size", { value: size });
  return made;
};
const zone = () => screen.getByText("Drop files here or choose them").closest("label")!;
const drop = (...files: File[]) => fireEvent.drop(zone(), { dataTransfer: { files } });

describe("FileDropzone", () => {
  it("is a described file field", () => {
    render(<FileDropzone />);
    expect(screen.getByLabelText(/Drop files here/)).toHaveAccessibleDescription("PNG, JPG or PDF, up to 5 MB each");
  });

  it("keeps good files and refuses the others by name, with the reason", () => {
    const onFilesChange = vi.fn();
    render(<FileDropzone onFilesChange={onFilesChange} maxFiles={2} />);
    drop(file("a.pdf"), file("b.exe"), file("c.PNG", 9 * 1024 * 1024), file("d.jpg"), file("e.jpg"));
    expect(onFilesChange.mock.lastCall![0].map((item: File) => item.name)).toEqual(["a.pdf", "d.jpg"]);
    expect(screen.getByRole("alert")).toHaveTextContent("b.exe isn't an accepted type.");
    expect(screen.getByRole("alert")).toHaveTextContent("c.PNG is 9.0 MB; the limit is 5 MB.");
    expect(screen.getByRole("alert")).toHaveTextContent("e.jpg wasn't added: the limit is 2 files.");
  });

  it("adds a file once, and removes it", () => {
    render(<FileDropzone />);
    drop(file("a.pdf"));
    drop(file("a.pdf"));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(screen.queryByRole("list", { name: "Chosen files" })).toBeNull();
  });

  it("understands image/* and an empty list", () => {
    const { rerender } = render(<FileDropzone accept="image/*" />);
    drop(file("a.heic", 10, "image/heic"), file("b.txt", 10, "text/plain"));
    expect(screen.getAllByText(/a\.heic/)).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent("b.txt");
    rerender(<FileDropzone accept="" />);
    drop(file("b.txt", 10, "text/plain"));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
