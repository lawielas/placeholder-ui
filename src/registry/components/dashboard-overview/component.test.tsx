import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DashboardOverview } from "./component";

describe("DashboardOverview", () => {
  it("pairs each stat's label and value, and says whether its change is good", () => {
    render(<DashboardOverview stats={"Revenue | $10K | +5%\nChurn | 2% | +1% | lower"} />);
    const terms = screen.getAllByRole("term");
    expect(terms.map((term) => term.textContent)).toEqual(["Revenue", "Churn"]);
    const [revenue, churn] = screen.getAllByRole("definition");
    expect(revenue).toHaveTextContent("Up 5%, an improvement");
    expect(churn).toHaveTextContent("Up 1%, a decline");
  });

  it("gives screen readers the chart as a table", () => {
    render(<DashboardOverview chartTitle="Sales" chartData="Mon: 1200, Tue: 900" valuePrefix="$" />);
    const table = screen.getByRole("table", { name: "Sales" });
    expect(within(table).getByRole("rowheader", { name: "Mon" })).toBeInTheDocument();
    expect(within(table).getByText("$1,200")).toBeInTheDocument();
  });

  it("lists recent activity, and can hide it", () => {
    const { rerender } = render(<DashboardOverview activityTitle="Latest" activity={"Ada | Signed up | now"} />);
    expect(within(screen.getByRole("region", { name: "Latest" })).getByRole("listitem")).toHaveTextContent("AdaSigned upnow");

    rerender(<DashboardOverview activityTitle="Latest" showActivity={false} />);
    expect(screen.queryByRole("region", { name: "Latest" })).not.toBeInTheDocument();
  });

  it("puts section titles one level under the main heading", () => {
    render(<DashboardOverview headingLevel="h1" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Overview");
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(0);
  });
});
