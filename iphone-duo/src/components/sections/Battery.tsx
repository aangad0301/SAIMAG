import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'

const moments = [
  ['Sunrise.', 'A glance at the cover display, before the day starts.'],
  ['The commute.', 'Open for the news, closed for the platform.'],
  ['Golden hour.', 'Shoot with the main cameras, preview on the cover.'],
  ['Late night.', 'One more episode on the full inner display.'],
  ['Still going.', 'Designed to reach the end of the day with you.'],
]

/**
 * Pinned day-in-the-life: a ring draws around the closed phone while the
 * moments of the day tick past beside it, one at a time.
 */
export function Battery() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const pin = scope.querySelector<HTMLElement>('.batt-pin')!
    const ring = scope.querySelector<SVGCircleElement>('.batt-ring')!
    const phone = scope.querySelector<HTMLElement>('.batt-phone')!
    const momentEls = scope.querySelectorAll<HTMLElement>('.batt-moment')
    const len = ring.getTotalLength()
    gsap.set(ring, { strokeDasharray: len, strokeDashoffset: len })

    mm.add(MQ.motion, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 1 },
        defaults: { ease: 'none' },
      })
      tl.to(ring, { strokeDashoffset: 0, duration: 1 }, 0)
      tl.fromTo(phone, { rotate: -5, y: 24 }, { rotate: 4, y: -24, duration: 1 }, 0)
      momentEls.forEach((m, i) => {
        const at = (i / momentEls.length) * 0.92
        tl.fromTo(m, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power2.out' }, at)
        if (i < momentEls.length - 1) tl.to(m, { autoAlpha: 0, y: -28, duration: 0.07, ease: 'power2.in' }, at + 0.13)
      })
    })
    mm.add(MQ.reduced, () => {
      gsap.set(ring, { strokeDashoffset: 0 })
      gsap.set(momentEls[momentEls.length - 1], { autoAlpha: 1 })
    })
  })

  return (
    <section ref={ref} id="battery" className="bg-night-2 text-white">
      <div className="batt-pin relative h-[320vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div className="container-x grid h-full grid-rows-[auto_1fr] gap-6 pt-24 md:grid-cols-2 md:grid-rows-1 md:items-center md:gap-10 md:pt-14">
            <div className="relative z-10">
              <p className="t-eyebrow text-white/50">Battery</p>
              <h2 className="t-h1 mt-4 max-w-[12ch]">All day. Both ways.</h2>
              <div className="relative mt-8 h-[7.5rem] md:mt-12 md:h-[9rem]">
                {moments.map(([t, b]) => (
                  <div key={t} className="batt-moment absolute inset-x-0 top-0 opacity-0">
                    <p className="t-h2">{t}</p>
                    <p className="t-body mt-2 max-w-[34ch] text-white/55">{b}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative flex min-h-0 items-center justify-center">
              <svg viewBox="0 0 100 100" className="absolute aspect-square h-auto w-[min(100%,72vh)]" aria-hidden="true">
                <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
                <circle
                  className="batt-ring"
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="0.5"
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="batt-phone gpu relative w-[min(38%,26vh)]">
                <Picture
                  name="closed"
                  widths={[300]}
                  width={366}
                  height={850}
                  sizes="26vh"
                  alt="iPhone Duo closed."
                  className="no-select w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x pb-[14vh] pt-8 md:pt-12">
        <p className="t-lead max-w-[46ch] text-white/60">
          Closed for the moments that need a glance. Open for the ones that deserve the whole display. Designed to go from
          first light to last without looking for a charger.
        </p>
        <p className="t-caption mt-6 text-white/35">Battery life figures will be announced at launch.</p>
      </div>
    </section>
  )
}
