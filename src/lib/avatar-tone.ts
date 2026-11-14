export type AvatarTone =
  | "sky"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "slate"
  | "navy"

const TONES: AvatarTone[] = [
  "sky",
  "violet",
  "emerald",
  "amber",
  "rose",
  "slate",
]

/** Stable tone derived from a string, so the same person always gets the same colour. */
export function toneFor(seed: string | number | null | undefined): AvatarTone {
  const s = String(seed ?? "")
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return TONES[h % TONES.length]
}
