import type { ComponentPropsWithoutRef } from "react";

export type SkeletonLoaderConfig = {
  lines: number;
  showAvatar: boolean;
  avatarShape: "circle" | "square";
  animate: boolean;
  baseColor: string;
  backgroundColor: string;
  borderRadius: number;
  gap: number;
  width: number;
  label: string;
};

export const skeletonLoaderDefaults: SkeletonLoaderConfig = {
  // @pui-defaults-start
  lines: 3,
  showAvatar: true,
  avatarShape: "circle",
  animate: true,
  baseColor: "#E7E5E4",
  backgroundColor: "#FFFFFF",
  borderRadius: 6,
  gap: 10,
  width: 340,
  label: "Loading content",
  // @pui-defaults-end
};

type SkeletonLoaderProps = Partial<SkeletonLoaderConfig> &
  ComponentPropsWithoutRef<"div">;

export function SkeletonLoader({
  lines = skeletonLoaderDefaults.lines,
  showAvatar = skeletonLoaderDefaults.showAvatar,
  avatarShape = skeletonLoaderDefaults.avatarShape,
  animate = skeletonLoaderDefaults.animate,
  baseColor = skeletonLoaderDefaults.baseColor,
  backgroundColor = skeletonLoaderDefaults.backgroundColor,
  borderRadius = skeletonLoaderDefaults.borderRadius,
  gap = skeletonLoaderDefaults.gap,
  width = skeletonLoaderDefaults.width,
  label = skeletonLoaderDefaults.label,
  className = "",
  style,
  ...props
}: SkeletonLoaderProps) {
  const pulse = animate ? "animate-pulse motion-reduce:animate-none" : "";
  const block = { backgroundColor: baseColor, borderRadius };

  return (
    <div
      {...props}
      role="status"
      aria-label={label}
      aria-busy="true"
      className={`w-full rounded-2xl p-5 ${className}`}
      style={{ maxWidth: width, backgroundColor, ...style }}
    >
      <div className={`flex items-start gap-4 ${pulse}`}>
        {showAvatar && (
          <div
            className="size-11 shrink-0"
            style={{
              backgroundColor: baseColor,
              borderRadius: avatarShape === "circle" ? 9999 : borderRadius,
            }}
          />
        )}

        <div className="flex flex-1 flex-col" style={{ gap }}>
          <div className="h-3.5 w-2/5" style={block} />
          {Array.from({ length: lines }, (_, index) => (
            <div
              key={index}
              className="h-3"
              style={{ ...block, width: index === lines - 1 ? "60%" : "100%" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
