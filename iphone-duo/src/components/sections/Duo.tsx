import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'

/**
 * Signature section: the closed and open phones start apart, rotated toward
 * each other in 3D, and glide into the exact composition of the original
 * photograph as you scroll. The copy lives in the gap and dissolves as it closes.
 */
export function Duo() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const closed = scope.querySelector('.duo-closed')
    const open = scope.querySelector('.duo-open')
    const mid = scope.querySelector('.duo-mid')
    const end = scope.querySelector('.duo-end')
    const endWords = scope.querySelectorAll('.duo-end .split-unit')
    const stage = scope.querySelector('.duo-stage')

    mm.add(MQ.motion, () => {
      gsap.set([closed, open], { transformOrigin: '50% 50%' })
      gsap
        .timeline({
          scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom bottom', scrub: 1 },
          defaults: { ease: 'power2.inOut' },
        })
        .set(closed, { xPercent: -120, rotateY: 30, z: -160, autoAlpha: 1 }, 0)
        .set(open, { xPercent: 62, rotateY: -24, z: -160, autoAlpha: 1 }, 0)
        .to(closed, { xPercent: 0, rotateY: 0, z: 0, duration: 1 }, 0)
        .to(open, { xPercent: 0, rotateY: 0, z: 0, duration: 1 }, 0)
        .set(mid, { autoAlpha: 1 }, 0)
        .to(mid, { autoAlpha: 0, scale: 1.08, duration: 0.25 }, 0.32)
        .to(stage, { yPercent: -6, duration: 0.4, ease: 'power2.out' }, 0.85)
        .fromTo(end, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0.9)
        .fromTo(endWords, { yPercent: 110 }, { yPercent: 0, duration: 0.3, stagger: 0.05, ease: 'power3.out' }, 0.9)
    })
    mm.add(MQ.reduced, () => {
      gsap.set([closed, open, end], { autoAlpha: 1 })
      gsap.set(mid, { autoAlpha: 0 })
    })
  })

  return (
    <section ref={ref} id="duo" className="relative h-[340vh] bg-fog">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden">
        <div className="duo-stage perspective relative w-[min(88vw,980px)]">
          <div className="preserve-3d relative aspect-[1300/870] w-full">
            {/* Closed phone: left 0 / width 366 of 1300, top 10 of 870 */}
            <div className="duo-closed gpu absolute left-0 top-[1.15%] w-[28.15%]">
              <Picture
                name="closed"
                widths={[300]}
                width={366}
                height={850}
                sizes="(min-width: 1120px) 276px, 25vw"
                alt="iPhone Duo closed, seen from the back."
                className="no-select w-full"
              />
            </div>
            {/* Open phone: left 360 / width 940 of 1300 */}
            <div className="duo-open gpu absolute left-[27.7%] top-[1.15%] w-[72.3%]">
              <Picture
                name="open"
                widths={[480, 800]}
                width={940}
                height={850}
                sizes="(min-width: 1120px) 710px, 64vw"
                alt="iPhone Duo open, showing desert dunes on the inner display."
                className="no-select w-full"
              />
            </div>
            {/* Copy in the gap */}
            <div className="duo-mid pointer-events-none absolute inset-0 flex items-center justify-center text-center">
              <div>
                <p className="t-eyebrow text-ink-2">Two halves</p>
                <h2 className="t-hero mt-3 text-ink">
                  Closed.
                  <br />
                  Open.
                </h2>
              </div>
            </div>
          </div>
        </div>
        <div className="duo-end absolute bottom-[7vh] left-0 right-0 text-center opacity-0">
          <h2 className="t-h2 text-ink">
            {['One', 'iPhone.', 'Two', 'perspectives.'].map((w, i) => (
              <span className="split-mask" key={i}>
                <span className="split-unit">{w}</span>
                {i < 3 ? ' ' : ''}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  )
}
