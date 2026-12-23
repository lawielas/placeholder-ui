import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Pagination } from "./component";

const numbers = () => screen.getAllByRole("button", { name: /^Page/ }).map((button) => Number(button.textContent));

describe("Pagination", () => {
  it("keeps the same number of slots on every page", () => {
    const { container, rerender } = render(<Pagination page={1} pageCount={24} />);
    const slots = () => container.querySelectorAll("li").length;
    const expected = slots();
    for (let page = 1; page <= 24; page += 1) {
      rerender(<Pagination page={page} pageCount={24} />);
      expect(slots(), `page ${page}`).toBe(expected);
      expect(numbers(), `page ${page}`).toEqual(expect.arrayContaining([1, page, 24]));
      expect(new Set(numbers()).size).toBe(numbers().length);
      expect(screen.getByRole("button", { current: "page" })).toHaveTextContent(String(page));
    }
  });

  it("moves, and stops at both ends without losing focus", () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={2} onPageChange={onPageChange} />);
    const next = screen.getByRole("button", { name: "Next" });
    next.focus();
    fireEvent.click(next);
    fireEvent.click(next);
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Page 2 of 2");
  });

  it("renders links when pages have addresses", () => {
    render(<Pagination pageCount={5} defaultPage={2} getHref={(page) => `/posts?page=${page}`} />);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "/posts?page=3");
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute("href", "/posts?page=1");
  });
});
