/**
 * Finishes are data-driven so new colours can be added by appending an entry
 * and dropping the matching assets into /public/images.
 * Only the finish visible in the supplied photography is listed.
 */
export type Finish = {
  id: string
  name: string
  /** Swatch colour sampled from the product photography. */
  swatch: string
  /** Section background tint while this finish is selected. */
  background: string
  /** Text colour that stays legible on `background`. */
  foreground: string
  tagline: string
  image: { name: string; widths: number[]; width: number; height: number }
}

export const finishes: Finish[] = [
  {
    id: 'white',
    name: 'White',
    swatch: 'linear-gradient(135deg, #fbfbfd 0%, #e6e6ea 100%)',
    background: '#f5f5f7',
    foreground: '#1d1d1f',
    tagline: 'A clean, luminous finish with a polished band.',
    image: { name: 'pair', widths: [640, 1000], width: 1300, height: 870 },
  },
]

/** Optional case shown in the supplied photography. */
export const caseOption = {
  name: 'With case',
  tagline: 'Soft to the touch, with the cover display kept in view.',
  background: '#f3efe7',
  foreground: '#1d1d1f',
  image: { name: 'case', widths: [640, 1000], width: 1064, height: 800 },
}
