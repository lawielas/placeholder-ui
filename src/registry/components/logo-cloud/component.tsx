import type { ComponentPropsWithoutRef } from "react";

import { BlockShell } from "../../shared/parts/block-layout";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type CloudLogo = { name: string; icon: string; href: string };

export type LogoCloudConfig = {
  title: string;
  logos: CloudLogo[];
  layout: "row" | "grid";
  backgroundColor: string;
  logoColor: string;
  mutedColor: string;
  borderColor: string;
  borderRadius: number;
};

export const logoCloudDefaults: LogoCloudConfig = {
  // @pui-defaults-start
  title: "Teams that build with us",
  logos: [
    { name: "Northwind", icon: "M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2", href: "" },
    {
      name: "Lumen",
      icon: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z",
      href: "",
    },
    {
      name: "Fieldnote",
      icon: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
      href: "",
    },
    {
      name: "Parcel",
      icon: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.3 7l8.7 5 8.7-5M12 22V12",
      href: "",
    },
    { name: "Quietly", icon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", href: "" },
    { name: "Summit", icon: "m8 3 4 8 5-5 5 15H2L8 3z", href: "" },
  ],
  layout: "row",
  backgroundColor: "#FFFFFF",
  logoColor: "#57534E",
  mutedColor: "#57534E",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type LogoCloudProps = Omit<Partial<LogoCloudConfig>, "logos"> &
  ComponentPropsWithoutRef<"section"> & {
    /** Give a logo a `src` to show an image instead of the icon and name. */
    logos?: (CloudLogo & { src?: string })[];
  };

/** Customer or partner logos in one quiet color, as a list with every name readable. */
export function LogoCloud({
  title = logoCloudDefaults.title,
  logos = logoCloudDefaults.logos,
  layout = logoCloudDefaults.layout,
  backgroundColor = logoCloudDefaults.backgroundColor,
  logoColor = logoCloudDefaults.logoColor,
  mutedColor = logoCloudDefaults.mutedColor,
  borderColor = logoCloudDefaults.borderColor,
  borderRadius = logoCloudDefaults.borderRadius,
  ...props
}: LogoCloudProps) {
  const grid = layout === "grid";
  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={logoColor} inner="flex flex-col gap-8">
      {title && (
        <p className="text-center text-sm font-medium" style={{ color: mutedColor }}>
          {title}
        </p>
      )}
      <ul
        className={
          grid
            ? "grid grid-cols-2 gap-px overflow-hidden border @2xl:grid-cols-3"
            : "flex flex-wrap items-center justify-center gap-x-10 gap-y-6 @4xl:gap-x-14"
        }
        style={grid ? { borderColor, borderRadius, backgroundColor: borderColor } : undefined}
      >
        {logos.map((logo, index) => {
          const mark = logo.src ? (
            <img src={logo.src} alt={logo.name} className="h-8 w-auto max-w-40 object-contain" />
          ) : (
            <span className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight">
              <Icon d={logo.icon} className="size-6" />
              {logo.name}
            </span>
          );
          return (
            <li
              key={`${logo.name}-${index}`}
              className={grid ? "grid min-h-28 place-items-center p-4 last:odd:col-span-2 @2xl:last:odd:col-span-1" : ""}
              style={grid ? { backgroundColor } : undefined}
            >
              {logo.href ? (
                <a
                  href={safeHref(logo.href)}
                  className="inline-flex rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                  style={{ outlineColor: logoColor }}
                >
                  {mark}
                </a>
              ) : (
                mark
              )}
            </li>
          );
        })}
      </ul>
    </BlockShell>
  );
}
