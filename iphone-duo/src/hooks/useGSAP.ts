import { useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'

type Ctx = { mm: gsap.MatchMedia; scope: HTMLElement }

/**
 * Runs `setup` inside a gsap.context scoped to `ref`, and reverts everything
 * (tweens, ScrollTriggers, matchMedia) on cleanup. `setup` receives a
 * gsap.matchMedia instance so sections can branch on motion preference and
 * viewport width.
 */
export function useGSAP<T extends HTMLElement>(
  setup: (ctx: Ctx) => void | (() => void),
  deps: DependencyList = [],
): RefObject<T | null> {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const scope = ref.current
    if (!scope) return
    const mm = gsap.matchMedia(scope)
    let cleanup: void | (() => void)
    const ctx = gsap.context(() => {
      cleanup = setup({ mm, scope })
    }, scope)
    return () => {
      cleanup?.()
      mm.revert()
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
