import type { ElementType, ReactNode } from 'react'
import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'

type Props = {
  as?: ElementType
  className?: string
  children: ReactNode
  /** Seconds to delay after entering the viewport. */
  delay?: number
  /** Distance in px to travel upward. */
  y?: number
  /** Stagger direct children instead of animating the wrapper. */
  stagger?: number
  start?: string
}

/** Fade + rise on enter. One-shot, plays once the element is ~15% in view. */
export function Reveal({ as: Tag = 'div', className, children, delay = 0, y = 28, stagger, start = 'top 85%' }: Props) {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    mm.add(MQ.motion, () => {
      const targets = stagger ? Array.from(scope.children) : scope
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.1,
          delay,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: scope, start, once: true },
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
