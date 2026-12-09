export const THEMES = [
  { id: "default", label: "Default", swatch: "#0d9488" },
  { id: "stone-amber", label: "Amber", swatch: "#f59e0b" },
  { id: "slate-indigo", label: "Indigo", swatch: "#6366f1" },
  { id: "zinc-rose", label: "Rose", swatch: "#f43f5e" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
