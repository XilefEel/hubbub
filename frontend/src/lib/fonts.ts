export const FONTS = [
  { id: "default", label: "Manrope" },
  { id: "geist-mono", label: "Geist Mono" },
] as const;

export type FontId = (typeof FONTS)[number]["id"];
