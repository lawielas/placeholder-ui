"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { Icon } from "../../shared/parts/icon";

export type BoardColumn = { title: string; color: string; cards: string[] };

export type KanbanBoardConfig = {
  label: string;
  columns: BoardColumn[];
  addLabel: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  columnColor: string;
  borderRadius: number;
};

export const kanbanBoardDefaults: KanbanBoardConfig = {
  // @pui-defaults-start
  label: "Launch plan",
  columns: [
    { title: "To do", color: "#64748B", cards: ["Write the changelog", "Check contrast in dark mode", "Book the demo room"] },
    { title: "Doing", color: "#D97706", cards: ["Fix focus in the menu", "Record a short walkthrough"] },
    { title: "Done", color: "#16A34A", cards: ["Rename the settings page"] },
  ],
  addLabel: "Add a card",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#1D4ED8",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  columnColor: "#F5F5F4",
  borderRadius: 14,
  // @pui-defaults-end
};

type KanbanBoardProps = Partial<KanbanBoardConfig> &
  Omit<ComponentPropsWithoutRef<"section">, "onChange"> & {
    /** Every column with its cards, after each change. */
    onChange?: (columns: BoardColumn[]) => void;
  };

type Card = { id: number; title: string };

/**
 * Columns of cards you can move by dragging, with the buttons on each card,
 * or by keyboard: on a card's buttons, Up and Down change its place. Every
 * move is announced, and focus travels with the card.
 */
export function KanbanBoard({
  label = kanbanBoardDefaults.label,
  columns = kanbanBoardDefaults.columns,
  addLabel = kanbanBoardDefaults.addLabel,
  surfaceColor = kanbanBoardDefaults.surfaceColor,
  textColor = kanbanBoardDefaults.textColor,
  mutedColor = kanbanBoardDefaults.mutedColor,
  accentColor = kanbanBoardDefaults.accentColor,
  onAccentColor = kanbanBoardDefaults.onAccentColor,
  borderColor = kanbanBoardDefaults.borderColor,
  columnColor = kanbanBoardDefaults.columnColor,
  borderRadius = kanbanBoardDefaults.borderRadius,
  onChange,
  className = "",
  style,
  ...props
}: KanbanBoardProps) {
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  const deal = () => {
    let next = 0;
    return columns.map((column) => column.cards.map((title): Card => ({ id: next++, title })));
  };
  const [board, setBoard] = useState(deal);
  const [news, setNews] = useState("");
  const [dragged, setDragged] = useState<number | null>(null);
  /** Where a dragged card would land: before this card, or at the column's end. */
  const [target, setTarget] = useState<{ column: number; index: number } | null>(null);
  const held = useRef<number | null>(null);
  const landing = useRef<{ column: number; index: number } | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const [focus, setFocus] = useState<{ card: number; button: "left" | "right" } | null>(null);

  // Start over when the columns themselves change (compared by content, so an inline array is fine).
  const source = JSON.stringify(columns);
  const [dealt, setDealt] = useState(source);
  if (source !== dealt) {
    setDealt(source);
    setBoard(deal());
  }

  // A moved card is drawn anew in its column; put focus back on the button that moved it.
  useEffect(() => {
    if (focus) rootRef.current?.querySelector<HTMLElement>(`[data-card="${focus.card}"] [data-move="${focus.button}"]`)?.focus();
  }, [focus]);

  function commit(next: Card[][], message: string) {
    setBoard(next);
    setNews(message);
    onChange?.(columns.map((column, index) => ({ ...column, cards: next[index].map((card) => card.title) })));
  }

  function move(cardId: number, toColumn: number, toIndex: number) {
    const from = board.findIndex((cards) => cards.some((card) => card.id === cardId));
    const card = board[from]?.find((item) => item.id === cardId);
    if (!card || !board[toColumn]) return;
    const fromIndex = board[from].indexOf(card);
    // Taking the card out shifts what comes after it in the same column.
    const index = Math.max(
      0,
      Math.min(from === toColumn && fromIndex < toIndex ? toIndex - 1 : toIndex, board[toColumn].length - (from === toColumn ? 1 : 0)),
    );
    if (from === toColumn && index === fromIndex) return;
    const next = board.map((cards) => cards.filter((item) => item.id !== cardId));
    next[toColumn].splice(index, 0, card);
    commit(next, `${card.title}: ${columns[toColumn].title}, ${index + 1} of ${next[toColumn].length}`);
  }

  function step(card: Card, column: number, by: -1 | 1) {
    const to = column + by;
    if (to < 0 || to >= columns.length) return;
    move(card.id, to, board[column].indexOf(card));
    setFocus({ card: card.id, button: by < 0 ? "left" : "right" });
  }

  function onCardKeyDown(event: KeyboardEvent, card: Card, column: number) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const index = board[column].indexOf(card);
    const button = (event.target as HTMLElement).dataset.move === "left" ? "left" : "right";
    move(card.id, column, event.key === "ArrowUp" ? index - 1 : index + 2);
    setFocus({ card: card.id, button });
  }

  // A drop can follow the last move before React has drawn it, so the refs say what's true now.
  function aim(card: number | null, place: { column: number; index: number } | null) {
    held.current = card;
    landing.current = place;
    setDragged(card);
    setTarget(place);
  }

  function over(event: DragEvent, column: number, index: number) {
    if (held.current === null) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    if (landing.current?.column !== column || landing.current.index !== index) aim(held.current, { column, index });
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    if (held.current !== null && landing.current) move(held.current, landing.current.column, landing.current.index);
    aim(null, null);
  }

  function add(event: FormEvent<HTMLFormElement>, column: number) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("title") as HTMLInputElement;
    const title = input.value.trim();
    if (!title) return input.focus();
    const card = { id: Math.max(-1, ...board.flat().map((item) => item.id)) + 1, title };
    commit(
      board.map((cards, index) => (index === column ? [...cards, card] : cards)),
      `${title} added to ${columns[column].title}`,
    );
    input.value = "";
  }

  const arrow =
    "grid size-7 cursor-pointer place-items-center rounded-md hover:bg-[var(--kb-soft)] focus-visible:outline-2 focus-visible:outline-[var(--kb-accent)] aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent";
  const inner = Math.max(0, borderRadius - 4);

  return (
    <section
      {...props}
      ref={rootRef}
      aria-label={label}
      className={`@container w-full ${className}`}
      style={
        {
          color: textColor,
          "--kb-accent": accentColor,
          "--kb-soft": `color-mix(in srgb, ${accentColor} 12%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      <p id={`${id}-help`} hidden>
        Up and Down change its place in the column.
      </p>
      <p role="status" className="sr-only">
        {news}
      </p>
      <div className="-m-1 grid gap-3 p-1 @md:auto-cols-[minmax(12rem,1fr)] @md:grid-flow-col @md:overflow-x-auto">
        {columns.map((column, columnIndex) => {
          const cards = board[columnIndex] ?? [];
          const isTarget = (index: number) => target?.column === columnIndex && target.index === index;
          return (
            <div
              key={columnIndex}
              onDragOver={(event) => over(event, columnIndex, cards.length)}
              onDrop={drop}
              className="flex min-w-0 flex-col gap-2 border p-2.5"
              style={{
                backgroundColor: columnColor,
                borderColor: target?.column === columnIndex ? accentColor : borderColor,
                borderRadius,
              }}
            >
              <p id={`${id}-${columnIndex}`} className="flex items-center gap-2 px-1 py-0.5 text-sm font-semibold">
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: column.color }} />
                {column.title}
                <span className="ml-auto font-medium tabular-nums" style={{ color: mutedColor }}>
                  {cards.length}
                  <span className="sr-only"> {cards.length === 1 ? "card" : "cards"}</span>
                </span>
              </p>
              <ul aria-labelledby={`${id}-${columnIndex}`} className="flex flex-1 flex-col gap-2">
                {cards.map((card, index) => (
                  <li
                    key={card.id}
                    data-card={card.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", card.title);
                      aim(card.id, null);
                    }}
                    onDragEnd={() => aim(null, null)}
                    onDragOver={(event) => over(event, columnIndex, index)}
                    onKeyDown={(event) => onCardKeyDown(event, card, columnIndex)}
                    className="flex cursor-grab items-start gap-1 border py-1.5 pr-1.5 pl-3 text-sm shadow-xs active:cursor-grabbing"
                    style={{
                      backgroundColor: surfaceColor,
                      borderColor,
                      borderRadius: inner,
                      opacity: dragged === card.id ? 0.5 : 1,
                      boxShadow: isTarget(index) ? `0 -3px 0 -1px ${accentColor}` : undefined,
                    }}
                  >
                    <span className="min-w-0 flex-1 py-1 break-words">{card.title}</span>
                    {([-1, 1] as const).map((by) => {
                      const to = columns[columnIndex + by];
                      return (
                        <button
                          key={by}
                          type="button"
                          data-move={by < 0 ? "left" : "right"}
                          aria-label={
                            to ? `Move ${card.title} to ${to.title}` : `${card.title} is in the ${by < 0 ? "first" : "last"} column`
                          }
                          aria-describedby={`${id}-help`}
                          aria-disabled={!to || undefined}
                          onClick={() => step(card, columnIndex, by)}
                          className={arrow}
                          style={{ color: mutedColor }}
                        >
                          {/* Stacked, the next column is below, so the arrows turn to match. */}
                          <Icon d={by < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} className="size-4 rotate-90 @md:rotate-0" />
                        </button>
                      );
                    })}
                  </li>
                ))}
              </ul>
              {isTarget(cards.length) && (
                <span aria-hidden="true" className="h-0.5 rounded-full" style={{ backgroundColor: accentColor }} />
              )}
              {addLabel &&
                (adding === columnIndex ? (
                  <form
                    onSubmit={(event) => add(event, columnIndex)}
                    onKeyDown={(event) => {
                      if (event.key !== "Escape") return;
                      event.stopPropagation();
                      setAdding(null);
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      name="title"
                      autoFocus
                      autoComplete="off"
                      aria-label={`New card in ${column.title}`}
                      className="h-9 min-w-0 flex-1 border px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--kb-accent)]"
                      style={{ backgroundColor: surfaceColor, borderColor, borderRadius: inner }}
                    />
                    <button
                      type="submit"
                      className="h-9 cursor-pointer px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kb-accent)]"
                      style={{ backgroundColor: accentColor, color: onAccentColor, borderRadius: inner }}
                    >
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAdding(columnIndex)}
                    className="flex h-9 cursor-pointer items-center gap-1.5 px-2 text-sm font-medium hover:bg-[var(--kb-soft)] focus-visible:outline-2 focus-visible:outline-[var(--kb-accent)]"
                    style={{ color: mutedColor, borderRadius: inner }}
                  >
                    <Icon d="M5 12h14M12 5v14" className="size-4" />
                    <span>
                      {addLabel} <span className="sr-only">to {column.title}</span>
                    </span>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
