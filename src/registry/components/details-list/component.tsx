import { useId, type HTMLAttributes } from "react";

export type DetailsItem = {
  term: string;
  detail: string;
};

export type DetailsListConfig = {
  title: string;
  items: DetailsItem[];
  layout: "columns" | "stacked";
  dividers: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
};

export const detailsListDefaults: DetailsListConfig = {
  // @pui-defaults-start
  title: "Order details",
  items: [
    { term: "Order number", detail: "#10482" },
    { term: "Plan", detail: "Pro, billed yearly" },
    { term: "Payment", detail: "Visa ending in 4242" },
    { term: "Total", detail: "$240.00" },
  ],
  layout: "columns",
  dividers: true,
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  borderColor: "#E7E5E4",
  // @pui-defaults-end
};

type DetailsListProps = Partial<DetailsListConfig> &
  HTMLAttributes<HTMLDivElement>;

/**
 * Labels and values on a real description list (<dl>), so screen readers
 * pair each term with its detail. The title names the list. Columns stack
 * on narrow containers by themselves.
 */
export function DetailsList({
  title = detailsListDefaults.title,
  items = detailsListDefaults.items,
  layout = detailsListDefaults.layout,
  dividers = detailsListDefaults.dividers,
  backgroundColor = detailsListDefaults.backgroundColor,
  textColor = detailsListDefaults.textColor,
  mutedColor = detailsListDefaults.mutedColor,
  borderColor = detailsListDefaults.borderColor,
  className = "",
  style,
  ...props
}: DetailsListProps) {
  const id = useId();
  const columns = layout === "columns";

  return (
    <div
      {...props}
      className={`@container w-full max-w-lg ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      {title && (
        <p id={`${id}-title`} className="mb-2 text-base font-semibold">
          {title}
        </p>
      )}
      <dl aria-labelledby={title ? `${id}-title` : undefined}>
        {items.map((item, index) => (
          <div
            key={`${item.term}-${index}`}
            className={`py-3 ${columns ? "grid gap-1 @sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @sm:gap-4" : "space-y-1"} ${dividers && index > 0 ? "border-t" : ""}`}
            style={{ borderColor }}
          >
            <dt className="text-sm" style={{ color: mutedColor }}>
              {item.term}
            </dt>
            <dd className="text-sm font-medium break-words">{item.detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
