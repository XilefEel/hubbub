export const THEMES = [
  { id: "default", label: "Default" },
  { id: "stone-amber", label: "Amber" },
  { id: "slate-indigo", label: "Indigo" },
  { id: "zinc-rose", label: "Rose" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
