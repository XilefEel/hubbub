export const THEMES = [
  { id: "default", label: "Default", swatch: "#0d9488" },
  { id: "stone-amber", label: "Amber", swatch: "#f59e0b" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
