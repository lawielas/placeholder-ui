import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DataTable } from "./component";

const names = () => screen.getAllByRole("rowheader").map((cell) => cell.textContent);
const sort = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("DataTable", () => {
  it("sorts money as numbers, both ways, and says so", () => {
    render(<DataTable pageSize={10} />);
    sort("Amount");
    expect(names().slice(0, 3)).toEqual(["Northwind Farms", "Ridge Cycling", "Oak & Iron"]);
    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("aria-sort", "ascending");
    sort("Amount");
    expect(names()[0]).toBe("Studio Lumen");
    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("aria-sort", "descending");
  });

  it("sorts dates, negatives, percentages and names sensibly, with blanks last", () => {
    const table = (cells: string[]) => cells.map((cell) => ({ cells: [cell] }));
    const columns = [{ label: "Value", align: "left" as const }];
    const { rerender } = render(<DataTable columns={columns} rows={table(["2026-03-02", "", "2025-12-30", "2026-01-15"])} />);
    sort("Value");
    expect(names()).toEqual(["2025-12-30", "2026-01-15", "2026-03-02", ""]);
    rerender(<DataTable columns={columns} rows={table(["12%", "-$5.00", "$3", "$-7"])} />);
    expect(names()).toEqual(["$-7", "-$5.00", "$3", "12%"]);
    rerender(<DataTable columns={columns} rows={table(["Room 10", "Room 9", "Attic 40"])} />);
    expect(names()).toEqual(["Attic 40", "Room 9", "Room 10"]);
  });

  it("searches every column, goes back to the first page and counts", () => {
    render(<DataTable />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("status")).toHaveTextContent("6 to 7 of 7");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search invoices" }), { target: { value: "paid 03" } });
    expect(names()).toEqual(["Harbor Coffee"]);
    expect(screen.getByRole("status")).toHaveTextContent(/^1 to/);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByText("No invoices match your search.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("0 rows");
  });

  it("is a real table with a caption, and tolerates short rows", () => {
    render(<DataTable rows={[{ cells: ["Only one"] }]} />);
    const table = screen.getByRole("table", { name: "Invoices" });
    expect(within(table).getAllByRole("cell")).toHaveLength(3);
  });
});
