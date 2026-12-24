import { siteConfig } from "@/config/site";

export const ogSize = { width: 1200, height: 630 };

interface OgCardProps {
  eyebrow: string;
  title: string;
  description: string;
  footer: string;
  /** Colors drawn as a tall strip on the right, sized by share. */
  swatches?: { hex: string; share: number }[];
}

/**
 * Social preview card, rendered to PNG by next/og (Satori) at build time.
 * Satori supports a subset of CSS: every multi-child element needs flex.
 */
export function OgCard({ eyebrow, title, description, footer, swatches }: OgCardProps) {
  const card = (
    <div
      style={{
        width: swatches ? 840 : "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        backgroundColor: "#FAFAF9",
        // A soft violet glow (Satori can't repeat background patterns).
        backgroundImage:
          "radial-gradient(circle at 92% 8%, rgba(167, 139, 250, 0.45), rgba(250, 250, 249, 0) 45%), radial-gradient(circle at 8% 100%, rgba(244, 114, 182, 0.18), rgba(250, 250, 249, 0) 40%)",
        color: "#0C0A09",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            border: "4px dashed #0C0A09",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: "#6D28D9" }} />
        </div>
        <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 36, fontWeight: 700, letterSpacing: -0.5 }}>
          {siteConfig.name}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "#EDE9FE",
            color: "#5B21B6",
            fontFamily: "Bricolage Grotesque",
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          {eyebrow}
        </div>
        <div style={{ fontFamily: "Bricolage Grotesque", fontSize: swatches ? 76 : 88, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02 }}>
          {title}
        </div>
        <div style={{ fontSize: 34, color: "#57534E", lineHeight: 1.3, maxWidth: 940 }}>{description}</div>
      </div>

      <div style={{ display: "flex", fontSize: 26, color: "#6B6866" }}>{footer}</div>
    </div>
  );
  if (!swatches) return card;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex" }}>
      {card}
      <div style={{ width: 360, height: "100%", display: "flex", flexDirection: "column" }}>
        {swatches.map(({ hex, share }, index) => (
          <div key={index} style={{ width: "100%", flexGrow: share, flexShrink: 0, flexBasis: 0, backgroundColor: hex }} />
        ))}
      </div>
    </div>
  );
}
