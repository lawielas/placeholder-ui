import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FunnelChart } from "./component";

describe("FunnelChart", () => {
  it("compares each step with the first and the last one, and names the biggest loss", () => {
    render(
      <FunnelChart
        stages={[
          { label: "Visit", value: 200 },
          { label: "Try", value: 100 },
          { label: "Buy", value: 10 },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")[2]).toHaveTextContent("Buy105% of all, 10% of the last step");
    expect(screen.getByRole("figure")).toHaveTextContent("Biggest loss: 90% between “Try” and “Buy”.");
  });

  it("copes with zeros and steps that grow", () => {
    const { container } = render(
      <FunnelChart
        stages={[
          { label: "A", value: 0 },
          { label: "B", value: 5 },
        ]}
      />,
    );
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
    expect(screen.queryByText(/Biggest loss/)).toBeNull();
  });
});
