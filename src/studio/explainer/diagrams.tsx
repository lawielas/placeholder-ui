import { createContext, useContext, useId, type ReactNode } from "react";

import type { ExplainerDiagram } from "@/registry/types";

/**
 * Small schematic illustrations for the "How it works" dialog. They are
 * decorative: each step's text says everything the picture shows.
 */

const ACCENT = "var(--color-accent)";
const INK = "var(--color-ink)";
const MUTED = "var(--color-muted)";
const LINE = "var(--color-line-strong)";
const SOFT = "var(--color-accent-soft)";
const ERROR = "#B91C1C";

// Each picture gets its own arrowhead id (ids must be unique on the page).
const ArrowId = createContext("pui-arrow");

function Frame({ children }: { children: ReactNode }) {
  const arrowId = useId();
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" className="h-auto w-full" fontFamily="inherit" fontSize="11">
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill={ACCENT} />
        </marker>
      </defs>
      <ArrowId.Provider value={arrowId}>{children}</ArrowId.Provider>
    </svg>
  );
}

const Box = ({ x, y, w, h, label, tone = "plain", dashed }: { x: number; y: number; w: number; h: number; label?: string; tone?: "plain" | "accent" | "error" | "muted"; dashed?: boolean }) => {
  const stroke = tone === "accent" ? ACCENT : tone === "error" ? ERROR : LINE;
  const fill = tone === "accent" ? SOFT : "var(--color-surface)";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={fill} stroke={stroke} strokeWidth={tone === "plain" || tone === "muted" ? 1.5 : 2} strokeDasharray={dashed ? "4 3" : undefined} opacity={tone === "muted" ? 0.5 : 1} />
      {label && (
        <text x={x + 8} y={y + h / 2 + 4} fill={tone === "muted" ? MUTED : INK}>
          {label}
        </text>
      )}
    </g>
  );
};

function Arrow({ d }: { d: string }) {
  const id = useContext(ArrowId);
  return <path d={d} fill="none" stroke={ACCENT} strokeWidth="2" markerEnd={`url(#${id})`} />;
}

const Note = ({ x, y, children, color = MUTED, anchor = "start" }: { x: number; y: number; children: ReactNode; color?: string; anchor?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} fill={color} textAnchor={anchor}>
    {children}
  </text>
);

const DIAGRAMS: Record<ExplainerDiagram, () => ReactNode> = {
  "first-error-focus": () => (
    <Frame>
      <Box x={20} y={16} w={180} h={30} label="Name ✓" />
      <Box x={20} y={58} w={180} h={30} label="Email" tone="error" />
      <Note x={20} y={102} color={ERROR}>⚠ Enter an email address.</Note>
      <Box x={20} y={112} w={180} h={26} label="Password" tone="error" />
      <Arrow d="M290 74 C 260 74 240 74 206 73" />
      <Note x={296} y={60} anchor="end">Submit</Note>
      <Note x={300} y={92} anchor="end" color={ACCENT}>focus lands here</Note>
    </Frame>
  ),
  "inert-reveal": () => (
    <Frame>
      <Note x={20} y={18}>Sign in</Note>
      <Box x={20} y={26} w={120} h={22} label="Name" tone="muted" dashed />
      <Note x={20} y={64} color={MUTED}>height 0 · inert</Note>
      <Box x={20} y={74} w={120} h={22} label="Email" />
      <Box x={20} y={104} w={120} h={22} label="Password" />
      <Arrow d="M150 76 H 172" />
      <Note x={180} y={18}>Sign up</Note>
      <Box x={180} y={26} w={120} h={22} label="Name" tone="accent" />
      <Note x={180} y={64} color={ACCENT}>slides open</Note>
      <Box x={180} y={74} w={120} h={22} label="Email" />
      <Box x={180} y={104} w={120} h={22} label="Password" />
    </Frame>
  ),
  "live-region": () => (
    <Frame>
      <Box x={20} y={30} w={130} h={34} label="Create account" tone="accent" />
      <Arrow d="M156 47 H 196" />
      <Box x={200} y={20} w={100} h={54} />
      <Note x={250} y={42} anchor="middle">{'role="status"'}</Note>
      <Note x={250} y={60} anchor="middle" color={ACCENT}>“Creating…”</Note>
      <path d="M228 100 q 22 -16 44 0" fill="none" stroke={ACCENT} strokeWidth="2" />
      <path d="M220 112 q 30 -24 60 0" fill="none" stroke={ACCENT} strokeWidth="2" opacity="0.6" />
      <Note x={250} y={134} anchor="middle">read aloud, focus stays put</Note>
    </Frame>
  ),
  "container-query": () => (
    <Frame>
      <Box x={14} y={20} w={110} h={110} />
      {[0, 1, 2].map((row) => (
        <rect key={row} x={24} y={30 + row * 32} width={90} height={24} rx="4" fill={SOFT} stroke={ACCENT} />
      ))}
      <Note x={69} y={144} anchor="middle">narrow: 1 column</Note>
      <Box x={140} y={20} w={166} h={110} />
      {[0, 1, 2].map((column) => (
        <rect key={column} x={150 + column * 51} y={30} width={44} height={88} rx="4" fill={SOFT} stroke={ACCENT} />
      ))}
      <Note x={223} y={144} anchor="middle">@container wide: 3 columns</Note>
    </Frame>
  ),
  "native-details": () => (
    <Frame>
      <Box x={20} y={16} w={280} h={30} label="▸ Is there a free plan?" />
      <Box x={20} y={54} w={280} h={64} tone="accent" />
      <Note x={28} y={74}>▾ Can I cancel anytime?</Note>
      <Note x={28} y={98} color={MUTED}>Yes. Cancel from your settings…</Note>
      <Note x={20} y={138}>&lt;details&gt; + &lt;summary&gt;: Enter/Space open it, no JavaScript</Note>
    </Frame>
  ),
  "safe-links": () => (
    <Frame>
      <Box x={14} y={20} w={136} h={26} label="/pricing" />
      <Box x={14} y={54} w={136} h={26} label="https://…" />
      <Box x={14} y={88} w={136} h={26} label="javascript:…" tone="error" />
      {[33, 67].map((y) => (
        <Arrow key={y} d={`M156 ${y} H 196`} />
      ))}
      <Arrow d="M156 101 H 196" />
      <Note x={204} y={37}>kept</Note>
      <Note x={204} y={71}>kept</Note>
      <Note x={204} y={105} color={ERROR}>becomes “#”</Note>
      <Note x={14} y={138}>checked in the studio and again when rendering</Note>
    </Frame>
  ),
  "reduced-motion": () => (
    <Frame>
      <Note x={20} y={24}>Default</Note>
      {[0, 1, 2, 3].map((step) => (
        <rect key={step} x={20 + step * 30} y={34} width={22} height={22} rx="4" fill={ACCENT} opacity={0.25 + step * 0.25} />
      ))}
      <Arrow d="M140 45 H 170" />
      <Note x={20} y={96}>prefers-reduced-motion</Note>
      <rect x={20} y={106} width={22} height={22} rx="4" fill={ACCENT} />
      <Note x={52} y={121} color={MUTED}>changes instantly, nothing lost</Note>
    </Frame>
  ),
  "standalone-file": () => (
    <Frame>
      <Box x={14} y={16} w={120} h={26} label="SectionHeader" tone="accent" />
      <Box x={14} y={50} w={120} h={26} label="Icon" tone="accent" />
      <Box x={14} y={84} w={120} h={26} label="BrandMark" tone="accent" />
      <Arrow d="M140 29 C 170 29 170 60 196 64" />
      <Arrow d="M140 63 H 196" />
      <Arrow d="M140 97 C 170 97 170 70 196 66" />
      <Box x={200} y={16} w={106} h={110} />
      <Note x={253} y={44} anchor="middle">your-block.tsx</Note>
      <Note x={253} y={72} anchor="middle" color={MUTED}>only React</Note>
      <Note x={253} y={92} anchor="middle" color={MUTED}>0 packages</Note>
      <Note x={14} y={140}>shared in our repo, inlined into what you copy</Note>
    </Frame>
  ),
  "labelled-regions": () => (
    <Frame>
      {["Product", "Resources", "Community"].map((name, index) => (
        <g key={name}>
          <Box x={14 + index * 102} y={20} w={94} h={84} tone={index === 0 ? "accent" : "plain"} />
          <Note x={22 + index * 102} y={38}>{name}</Note>
          {[0, 1, 2].map((line) => (
            <rect key={line} x={22 + index * 102} y={50 + line * 16} width={60 - line * 10} height="6" rx="3" fill={LINE} />
          ))}
        </g>
      ))}
      <Note x={14} y={126}>{'<nav aria-label="Product">: screen readers list'}</Note>
      <Note x={14} y={142}>each group by name in their landmarks menu</Note>
    </Frame>
  ),
  "arrow-keys": () => (
    <Frame>
      {["One", "Two", "Three", "Four"].map((label, index) => (
        <Box key={label} x={14 + index * 76} y={30} w={68} h={30} label={label} tone={index === 1 ? "accent" : "plain"} />
      ))}
      <Arrow d="M60 76 H 120" />
      <Note x={70} y={96}>← → move</Note>
      <Note x={180} y={96}>Home / End jump</Note>
      <Note x={14} y={130}>one Tab stop for the group; arrows move inside it</Note>
    </Frame>
  ),
  "chart-table": () => (
    <Frame>
      {[40, 64, 52, 88].map((height, index) => (
        <rect key={index} x={20 + index * 28} y={120 - height} width={20} height={height} rx="3" fill={ACCENT} opacity={index === 3 ? 1 : 0.5} />
      ))}
      <Arrow d="M140 80 H 176" />
      <Box x={182} y={20} w={124} h={104} />
      {["Jan  4,200", "Feb  6,400", "Mar  5,200", "Apr  8,800"].map((row, index) => (
        <Note key={row} x={192} y={44 + index * 22}>
          {row}
        </Note>
      ))}
      <Note x={20} y={142}>a real table with the same numbers</Note>
    </Frame>
  ),
  "toggle-pair": () => (
    <Frame>
      <rect x={40} y={30} width={240} height={40} rx="10" fill="none" stroke={LINE} strokeWidth="1.5" />
      <rect x={44} y={34} width={116} height={32} rx="8" fill={ACCENT} />
      <Note x={102} y={54} anchor="middle" color="#fff">Sign in</Note>
      <Note x={220} y={54} anchor="middle">Create account</Note>
      <Arrow d="M110 86 C 150 110 190 110 214 86" />
      <Note x={160} y={132} anchor="middle">aria-pressed buttons; the pill slides over</Note>
    </Frame>
  ),
};

export function Diagram({ kind }: { kind: ExplainerDiagram }) {
  return <>{DIAGRAMS[kind]()}</>;
}
