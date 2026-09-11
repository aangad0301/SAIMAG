import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { WordReveal } from '@/components/motion/WordReveal'
import { Reveal } from '@/components/motion/Reveal'

const rows = [
  { words: ['Performance', 'Efficiency', 'Graphics', 'Performance', 'Efficiency', 'Graphics'], dir: -1, tone: 'text-ink' },
  { words: ['Faster.', 'Cooler.', 'Longer.', 'Faster.', 'Cooler.', 'Longer.'], dir: 1, tone: 'text-cloud' },
  { words: ['Intelligence', 'Camera', 'Display', 'Intelligence', 'Camera', 'Display'], dir: -1, tone: 'text-ink' },
]

/** Scroll-linked type rows sliding in opposite directions at different speeds. */
export function Performance() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    mm.add(MQ.motion, () => {
      scope.querySelectorAll<HTMLElement>('.perf-row').forEach((row, i) => {
        const dir = Number(row.dataset.dir)
        gsap.fromTo(
          row,
          { xPercent: dir * (6 + i * 3) },
          { xPercent: dir * -(14 + i * 5), ease: 'none', scrollTrigger: { trigger: scope, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    })
  })

  return (
    <section ref={ref} id="performance" className="overflow-hidden bg-paper py-[16vh] md:py-[22vh]">
      <div className="container-x">
        <p className="t-eyebrow text-ink-2">Performance</p>
        <WordReveal as="h2" className="t-h1 mt-4 max-w-[14ch] text-ink">
          Power, folded in.
        </WordReveal>
        <Reveal className="t-lead mt-6 max-w-[46ch] text-ink-2" delay={0.15}>
          Built around a next-generation chip and tuned for a display that is twice as wide. Specifications will be announced at launch.
        </Reveal>
      </div>

      <div className="mt-16 flex flex-col gap-2 md:mt-24 md:gap-3" aria-hidden="true">
        {rows.map((r, i) => (
          <div key={i} data-dir={r.dir} className={`perf-row flex w-max gap-[0.6em] whitespace-nowrap t-display ${r.tone}`}>
            {r.words.map((w, j) => (
              <span key={j}>{w}</span>
            ))}
          </div>
        ))}
      </div>

      <div className="container-x mt-20 md:mt-28">
        <Reveal className="grid gap-x-10 gap-y-10 hairline-top pt-10 md:grid-cols-3" stagger={0.1}>
          {[
            ['Chip', 'Next-generation Apple silicon, designed for the wider display.'],
            ['Thermals', 'A folded design gives heat two surfaces to leave from.'],
            ['Efficiency', 'Performance cores for the heavy work, efficiency cores for the rest.'],
          ].map(([t, b]) => (
            <div key={t}>
              <h3 className="t-h3 text-ink">{t}</h3>
              <p className="t-body mt-2 text-ink-2">{b}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
