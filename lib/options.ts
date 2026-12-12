/** Everything a writer can choose from. Shared by the composer, the reader and the server. */

export const HANDS = {
  scribble: { label: "Quick scribble" },
  neat: { label: "Neat & round" },
  cursive: { label: "Old cursive" },
  marker: { label: "Felt-tip" },
} as const;

export const PAPERS = {
  lined: { label: "Lined" },
  grid: { label: "Grid" },
  plain: { label: "Plain" },
} as const;

/** `desk` is the colour the envelope lies on. */
export const ENVELOPES = {
  tomato: { label: "Tomato", fill: "#f26b52", dark: "#d94f38", lining: "#ffd9cf", desk: "#cde6f3" },
  sky: { label: "Sky", fill: "#7db7e8", dark: "#5a9bd2", lining: "#e2f1fc", desk: "#fbe7a1" },
  butter: { label: "Butter", fill: "#f7cf5c", dark: "#e2b338", lining: "#fff3c9", desk: "#f9ccd3" },
  mint: { label: "Mint", fill: "#86cfa4", dark: "#62b386", lining: "#def5e7", desk: "#ddd5f3" },
} as const;

export const SEALS = {
  heart: { label: "Heart" },
  star: { label: "Star" },
  flower: { label: "Flower" },
  smile: { label: "Smile" },
} as const;

export type Hand = keyof typeof HANDS;
export type Paper = keyof typeof PAPERS;
export type Envelope = keyof typeof ENVELOPES;
export type Seal = keyof typeof SEALS;

export const LIMITS = {
  name: 40,
  body: 6000,
  caption: 60,
  photos: 6,
} as const;

export type Photo = { src: string; width: number; height: number; caption: string };

export type LetterView = {
  slug: string;
  to: string;
  from: string;
  body: string;
  hand: Hand;
  paper: Paper;
  envelope: Envelope;
  seal: Seal;
  photos: Photo[];
  /** Already formatted, e.g. "12 Dec 2026". */
  date: string;
};

export function isOption<T extends object>(options: T, value: unknown): value is keyof T {
  return typeof value === "string" && Object.hasOwn(options, value);
}
