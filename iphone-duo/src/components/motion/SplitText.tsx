import { forwardRef, type ElementType, type ReactNode } from 'react'

type Props = {
  as?: ElementType
  className?: string
  /** Split into words (default) or characters. */
  by?: 'words' | 'chars'
  children: string
  /** Extra class on each inner unit; used by animations as a selector. */
  unitClass?: string
}

/**
 * Splits a string into masked spans so each word/character can be revealed
 * with a translateY inside an overflow-hidden mask. Purely structural; the
 * animation is applied by the parent via GSAP.
 */
export const SplitText = forwardRef<HTMLElement, Props>(function SplitText(
  { as: Tag = 'span', className, by = 'words', children, unitClass = 'split-unit' },
  ref,
) {
  const units: ReactNode[] = []
  const words = children.split(' ')
  words.forEach((word, wi) => {
    if (by === 'words') {
      units.push(
        <span className="split-mask" key={wi}>
          <span className={unitClass}>{word}</span>
        </span>,
      )
    } else {
      units.push(
        <span className="whitespace-nowrap" key={wi}>
          {Array.from(word).map((ch, ci) => (
            <span className="split-mask" key={ci}>
              <span className={unitClass}>{ch}</span>
            </span>
          ))}
        </span>,
      )
    }
    if (wi < words.length - 1) units.push(' ')
  })
  return (
    <Tag ref={ref} className={className} aria-label={children}>
      <span aria-hidden="true">{units}</span>
    </Tag>
  )
})
