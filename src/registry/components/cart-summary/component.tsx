"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef } from "react";

import { BlockShell, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type CartItem = { name: string; detail: string; price: number; quantity: number };

export type CartSummaryConfig = {
  title: string;
  items: CartItem[];
  currency: "USD" | "EUR" | "GBP" | "JPY";
  shipping: number;
  freeShippingOver: number;
  taxPercent: number;
  buttonLabel: string;
  emptyText: string;
  shopLabel: string;
  shopHref: string;
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const cartSummaryDefaults: CartSummaryConfig = {
  // @pui-defaults-start
  title: "Your cart",
  items: [
    { name: "Linen shirt", detail: "Oat, size M", price: 68, quantity: 1 },
    { name: "Canvas tote", detail: "Undyed", price: 24.5, quantity: 2 },
    { name: "Wool socks", detail: "Forest, 39 to 42", price: 16, quantity: 1 },
  ],
  currency: "USD",
  shipping: 6,
  freeShippingOver: 150,
  taxPercent: 8,
  buttonLabel: "Go to checkout",
  emptyText: "Your cart is empty.",
  shopLabel: "Keep shopping",
  shopHref: "#",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#15803D",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type CartSummaryProps = Partial<CartSummaryConfig> &
  ComponentPropsWithoutRef<"section"> & {
    onQuantityChange?: (item: CartItem, quantity: number) => void;
    onCheckout?: (items: CartItem[]) => void;
  };

const MAX = 99;

/**
 * A shopping cart with its total. Quantities change with two buttons, each
 * change is announced with the new total, and removing a line moves focus to
 * the cart's title instead of losing it. Amounts are added in the currency's smallest unit,
 * so cents never drift.
 */
export function CartSummary({
  title = cartSummaryDefaults.title,
  items = cartSummaryDefaults.items,
  currency = cartSummaryDefaults.currency,
  shipping = cartSummaryDefaults.shipping,
  freeShippingOver = cartSummaryDefaults.freeShippingOver,
  taxPercent = cartSummaryDefaults.taxPercent,
  buttonLabel = cartSummaryDefaults.buttonLabel,
  emptyText = cartSummaryDefaults.emptyText,
  shopLabel = cartSummaryDefaults.shopLabel,
  shopHref = cartSummaryDefaults.shopHref,
  headingLevel = cartSummaryDefaults.headingLevel,
  backgroundColor = cartSummaryDefaults.backgroundColor,
  textColor = cartSummaryDefaults.textColor,
  mutedColor = cartSummaryDefaults.mutedColor,
  accentColor = cartSummaryDefaults.accentColor,
  accentTextColor = cartSummaryDefaults.accentTextColor,
  borderColor = cartSummaryDefaults.borderColor,
  borderRadius = cartSummaryDefaults.borderRadius,
  onQuantityChange,
  onCheckout,
  ...props
}: CartSummaryProps) {
  const id = useId();
  const Heading = headingLevel;
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Only what the visitor changed; everything else follows `items`.
  const [changed, setChanged] = useState<Record<number, number>>({});
  const [news, setNews] = useState("");

  const unit = currency === "JPY" ? 1 : 100;
  const money = (units: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(units / unit);
  const totalsOf = (quantities: Record<number, number>) => {
    const subtotal = items.reduce((sum, item, index) => sum + Math.round(item.price * unit) * (quantities[index] ?? item.quantity), 0);
    const free = freeShippingOver > 0 && subtotal >= Math.round(freeShippingOver * unit);
    const delivery = free ? 0 : Math.round(shipping * unit);
    const tax = Math.round((subtotal * taxPercent) / 100);
    return { subtotal, delivery, tax, total: subtotal + delivery + tax };
  };
  const lines = items
    .map((item, index) => ({ item: { ...item, quantity: changed[index] ?? item.quantity }, index }))
    .filter(({ item }) => item.quantity > 0);
  const { subtotal, delivery, tax, total } = totalsOf(changed);
  const missing = Math.round(freeShippingOver * unit) - subtotal;
  const control = Math.min(borderRadius, 12);

  function setQuantity(index: number, quantity: number) {
    const next = { ...changed, [index]: quantity };
    const item = items[index];
    setChanged(next);
    setNews(
      quantity === 0
        ? `${item.name} removed. Total ${money(totalsOf(next).total)}.`
        : `${item.name}: ${quantity}. Total ${money(totalsOf(next).total)}.`,
    );
    onQuantityChange?.(item, quantity);
    if (quantity === 0) headingRef.current?.focus();
  }

  const step =
    "grid size-11 cursor-pointer place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-40";
  const focus = { outlineColor: accentColor };

  return (
    <BlockShell {...props} aria-labelledby={`${id}-title`} backgroundColor={backgroundColor} textColor={textColor}>
      <Heading ref={headingRef} id={`${id}-title`} tabIndex={-1} className="mb-8 text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] outline-none">
        {title}
      </Heading>
      <p role="status" className="sr-only">
        {news}
      </p>
      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border border-dashed px-6 py-16 text-center" style={{ borderColor, borderRadius }}>
          <p className="text-lg">{emptyText}</p>
          {shopLabel && (
            <a
              href={safeHref(shopHref)}
              className="inline-flex min-h-11 items-center rounded-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ color: accentColor, ...focus }}
            >
              {shopLabel}
            </a>
          )}
        </div>
      ) : (
        <div className="grid items-start gap-10 @4xl:grid-cols-[1fr_22rem]">
          <ul className="border-t" style={{ borderColor }}>
            {lines.map(({ item, index }) => (
              <li key={index} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b py-5" style={{ borderColor }}>
                <span
                  aria-hidden="true"
                  className="grid size-16 shrink-0 place-items-center"
                  style={{
                    borderRadius: control,
                    color: accentColor,
                    backgroundColor: `color-mix(in srgb, ${accentColor} 12%, ${backgroundColor})`,
                  }}
                >
                  <Icon d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" className="size-6" />
                </span>
                <div className="min-w-32 flex-1">
                  <p className="font-semibold">{item.name}</p>
                  {item.detail && (
                    <p className="text-sm" style={{ color: mutedColor }}>
                      {item.detail}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setQuantity(index, 0)}
                    className="mt-1 min-h-6 cursor-pointer rounded-sm text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ color: mutedColor, ...focus }}
                  >
                    Remove <span className="sr-only">{item.name}</span>
                  </button>
                </div>
                <div
                  role="group"
                  aria-label={`Quantity of ${item.name}`}
                  className="flex items-center border"
                  style={{ borderColor, borderRadius: control }}
                >
                  <button
                    type="button"
                    aria-label="One less"
                    aria-disabled={item.quantity <= 1 || undefined}
                    onClick={() => item.quantity > 1 && setQuantity(index, item.quantity - 1)}
                    className={step}
                    style={{ ...focus, borderRadius: control }}
                  >
                    <Icon d="M5 12h14" className="size-4" />
                  </button>
                  <span className="min-w-6 text-center font-medium tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="One more"
                    aria-disabled={item.quantity >= MAX || undefined}
                    onClick={() => item.quantity < MAX && setQuantity(index, item.quantity + 1)}
                    className={step}
                    style={{ ...focus, borderRadius: control }}
                  >
                    <Icon d="M5 12h14M12 5v14" className="size-4" />
                  </button>
                </div>
                <p className="ml-auto min-w-20 text-right font-semibold tabular-nums">{money(Math.round(item.price * unit) * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-5 border p-6" style={{ borderColor, borderRadius }}>
            {freeShippingOver > 0 && (
              <p className="text-sm" style={{ color: missing > 0 ? mutedColor : accentColor }}>
                {missing > 0 ? `${money(missing)} away from free shipping.` : "You get free shipping."}
              </p>
            )}
            <dl className="flex flex-col gap-3 text-sm">
              {[
                ["Subtotal", money(subtotal)],
                ["Shipping", delivery ? money(delivery) : "Free"],
                ...(taxPercent > 0 ? [["Tax", money(tax)]] : []),
              ].map(([label, amount]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt style={{ color: mutedColor }}>{label}</dt>
                  <dd className="m-0 tabular-nums">{amount}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t pt-4 text-lg font-semibold" style={{ borderColor }}>
                <dt>Total</dt>
                <dd className="m-0 tabular-nums">{money(total)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onCheckout?.(lines.map(({ item }) => item))}
              className="min-h-12 cursor-pointer px-5 font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius: control, ...focus }}
            >
              {buttonLabel}
            </button>
          </div>
        </div>
      )}
    </BlockShell>
  );
}
