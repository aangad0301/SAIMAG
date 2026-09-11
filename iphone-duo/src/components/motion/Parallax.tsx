import type { ElementType, ReactNode } from 'react'
import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'

type Props = {
  as?: ElementType
  className?: string
  children: ReactNode
  /** Positive = moves slower than the page (drifts down); negative = faster. In px over the element's scroll life. */
  speed?: number
  /** Optional scale change over the same range, e.g. [1.15, 1]. */
  scale?: [number, number]
}

/** Scroll-linked vertical drift, scrubbed for the whole time the element is on screen. */
export function Parallax({ as: Tag = 'div', className, children, speed = 80, scale }: Props) {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        scope,
        { y: -speed, scale: scale?.[0] ?? 1 },
        {
          y: speed,
          scale: scale?.[1] ?? 1,
          ease: 'none',
          scrollTrigger: { trigger: scope, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })
  })
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
