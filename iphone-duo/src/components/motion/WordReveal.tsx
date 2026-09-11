import type { ElementType } from 'react'
import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { SplitText } from './SplitText'

type Props = {
  as?: ElementType
  className?: string
  children: string
  /** 'enter' plays once on entering the viewport; 'scrub' ties each word to scroll. */
  mode?: 'enter' | 'scrub'
  by?: 'words' | 'chars'
  delay?: number
  start?: string
  end?: string
}

/** Masked, staggered word/character reveal. */
export function WordReveal({ as = 'h2', className, children, mode = 'enter', by = 'words', delay = 0, start, end }: Props) {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const units = scope.querySelectorAll<HTMLElement>('.split-unit')
    mm.add(MQ.motion, () => {
      if (mode === 'scrub') {
        gsap.fromTo(
          units,
          { autoAlpha: 0.14, y: '0.15em' },
          {
            autoAlpha: 1,
            y: 0,
            ease: 'none',
            stagger: { each: 0.08 },
            scrollTrigger: { trigger: scope, start: start ?? 'top 78%', end: end ?? 'bottom 45%', scrub: 0.6 },
          },
        )
      } else {
        gsap.fromTo(
          units,
          { yPercent: 110, rotateZ: 2, autoAlpha: 0 },
          {
            yPercent: 0,
            rotateZ: 0,
            autoAlpha: 1,
            duration: 1.2,
            delay,
            ease: 'expo.out',
            stagger: by === 'chars' ? 0.028 : 0.06,
            scrollTrigger: { trigger: scope, start: start ?? 'top 85%', once: true },
          },
        )
      }
    })
  })
  return (
    <SplitText ref={ref} as={as} by={by} className={className}>
      {children}
    </SplitText>
  )
}
