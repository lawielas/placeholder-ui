"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { Cover } from "../../shared/parts/cover";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type ProductCardConfig = {
  image: string;
  badge: string;
  title: string;
  detail: string;
  href: string;
  price: number;
  oldPrice: number;
  currency: "USD" | "EUR" | "GBP" | "JPY";
  rating: number;
  reviews: number;
  choiceLabel: string;
  choices: string[];
  buttonLabel: string;
  addedLabel: string;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const productCardDefaults: ProductCardConfig = {
  // @pui-defaults-start
  image: "",
  badge: "New",
  title: "Everyday linen shirt",
  detail: "Washed linen, cut a little loose",
  href: "#",
  price: 68,
  oldPrice: 0,
  currency: "USD",
  rating: 4.6,
  reviews: 128,
  choiceLabel: "Size",
  choices: ["S", "M", "L", "XL"],
  buttonLabel: "Add to cart",
  addedLabel: "Added",
  width: 300,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#B45309",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 18,
  // @pui-defaults-end
};

type ProductCardProps = Partial<ProductCardConfig> &
  Omit<ComponentPropsWithoutRef<"article">, "title"> & {
    onAdd?: (choice: string) => void;
    onSave?: (saved: boolean) => void;
  };

/**
 * A product with its price, rating and options. Prices say "was" and "now"
 * to screen readers, the stars have a number, and options are real radio
 * buttons. Adding confirms in the button itself.
 */
export function ProductCard({
  image = productCardDefaults.image,
  badge = productCardDefaults.badge,
  title = productCardDefaults.title,
  detail = productCardDefaults.detail,
  href = productCardDefaults.href,
  price = productCardDefaults.price,
  oldPrice = productCardDefaults.oldPrice,
  currency = productCardDefaults.currency,
  rating = productCardDefaults.rating,
  reviews = productCardDefaults.reviews,
  choiceLabel = productCardDefaults.choiceLabel,
  choices = productCardDefaults.choices,
  buttonLabel = productCardDefaults.buttonLabel,
  addedLabel = productCardDefaults.addedLabel,
  width = productCardDefaults.width,
  surfaceColor = productCardDefaults.surfaceColor,
  textColor = productCardDefaults.textColor,
  mutedColor = productCardDefaults.mutedColor,
  accentColor = productCardDefaults.accentColor,
  onAccentColor = productCardDefaults.onAccentColor,
  borderColor = productCardDefaults.borderColor,
  borderRadius = productCardDefaults.borderRadius,
  onAdd,
  onSave,
  className = "",
  style,
  ...props
}: ProductCardProps) {
  const id = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState("");

  const choice = picked !== null && choices.includes(picked) ? picked : (choices[0] ?? "");
  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: Number.isInteger(amount) ? 0 : undefined }).format(
      amount,
    );
  const control = Math.min(borderRadius, 12);

  return (
    <article
      {...props}
      aria-labelledby={`${id}-title`}
      className={`flex w-full flex-col overflow-hidden border ${className}`}
      style={
        {
          maxWidth: width,
          backgroundColor: surfaceColor,
          color: textColor,
          borderColor,
          borderRadius,
          "--pc-accent": accentColor,
          "--pc-border": borderColor,
          "--pc-on": onAccentColor,
          ...style,
        } as CSSProperties
      }
    >
      <div className="relative aspect-square">
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <Cover seed={title.length} color={accentColor} surface={surfaceColor} />
        )}
        {badge && (
          <span
            className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: accentColor, color: onAccentColor }}
          >
            {badge}
          </span>
        )}
        <button
          type="button"
          aria-label={`Save ${title}`}
          aria-pressed={saved}
          onClick={() => {
            setSaved(!saved);
            onSave?.(!saved);
          }}
          className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-90 motion-reduce:transition-none"
          style={{ backgroundColor: surfaceColor, borderColor, color: saved ? accentColor : textColor, outlineColor: accentColor }}
        >
          <span className={saved ? "[&_path]:fill-current" : ""}>
            <Icon d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p id={`${id}-title`} className="font-semibold">
            <a
              href={safeHref(href)}
              className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: accentColor }}
            >
              {title}
            </a>
          </p>
          {detail && (
            <p className="mt-0.5 text-sm" style={{ color: mutedColor }}>
              {detail}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="flex items-baseline gap-2">
            {oldPrice > price && (
              <s className="text-sm" style={{ color: mutedColor }}>
                <span className="sr-only">Was </span>
                {money(oldPrice)}
              </s>
            )}
            <span className="text-lg font-semibold tabular-nums">
              {oldPrice > price && <span className="sr-only">Now </span>}
              {money(price)}
            </span>
          </p>
          {reviews > 0 && (
            <p className="flex items-center gap-1 text-sm tabular-nums">
              <span className="[&_path]:fill-current" style={{ color: accentColor }}>
                <Icon
                  d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
                  className="size-4"
                />
              </span>
              <span className="sr-only">Rated </span>
              {rating.toFixed(1)}
              <span className="sr-only"> out of 5, </span>
              <span style={{ color: mutedColor }}>
                ({reviews}
                <span className="sr-only"> reviews</span>)
              </span>
            </p>
          )}
        </div>
        {choices.length > 0 && (
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="sr-only">{choiceLabel}</legend>
            <div className="flex flex-wrap gap-1.5">
              {choices.map((item) => (
                <label
                  key={item}
                  className="grid min-h-9 min-w-9 cursor-pointer place-items-center border border-[var(--pc-border)] px-2.5 text-sm font-medium has-checked:border-[var(--pc-accent)] has-checked:shadow-[inset_0_0_0_1px_var(--pc-accent)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--pc-accent)]"
                  style={{ borderRadius: Math.min(control, 8) }}
                >
                  <input
                    type="radio"
                    name={id}
                    checked={item === choice}
                    onChange={() => {
                      setPicked(item);
                      setAdded("");
                    }}
                    className="sr-only"
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <button
          type="button"
          onClick={() => {
            setAdded(choice || title);
            onAdd?.(choice);
          }}
          className="mt-auto flex min-h-11 cursor-pointer items-center justify-center gap-2 px-4 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          style={{ backgroundColor: accentColor, color: onAccentColor, borderRadius: control, outlineColor: accentColor }}
        >
          {added ? (
            <>
              <Icon d="M20 6 9 17l-5-5" className="size-4" />
              {addedLabel}
            </>
          ) : (
            buttonLabel
          )}
        </button>
        <p role="status" className="sr-only">
          {added && `${title} ${choices.length ? `${choiceLabel} ${added} ` : ""}${addedLabel.toLowerCase()}`}
        </p>
      </div>
    </article>
  );
}
