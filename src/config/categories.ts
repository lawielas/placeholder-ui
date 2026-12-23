/** Component categories, in display order. Registry entries must use one of these ids. */
export const categories = [
  { id: "blocks", label: "Blocks" },
  { id: "elements", label: "Elements" },
  { id: "buttons", label: "Buttons" },
  { id: "cards", label: "Cards" },
  { id: "forms", label: "Forms" },
  { id: "navigation", label: "Navigation" },
  { id: "feedback", label: "Feedback" },
  { id: "overlays", label: "Overlays" },
  { id: "text", label: "Text & Motion" },
  { id: "charts", label: "Charts" },
  { id: "backgrounds", label: "Backgrounds" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function categoryLabel(id: string) {
  return categories.find((category) => category.id === id)?.label ?? id;
}
