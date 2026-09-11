import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'
import { Reveal } from '@/components/motion/Reveal'

const callouts = [
  { id: 'main', label: 'Main', body: 'The wide lens for everyday light.', style: { left: '19%', top: '12%' } },
  { id: 'second', label: 'Second lens', body: 'A different perspective, one tap away.', style: { left: '52%', top: '88%' } },
  { id: 'flash', label: 'Flash', body: 'Tucked beside the cameras.', style: { left: '80%', top: '69%' } },
]

/**
 * Pinned lens-focus sequence: the camera plateau pulls into focus and scales
 * down from a macro view, then the callouts lock on one by one, before the
 * angled close-up takes over.
 */
export function Camera() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const pin = scope.querySelector<HTMLElement>('.cam-pin')!
    const lens = scope.querySelector<HTMLElement>('.cam-lens')!
    const head = scope.querySelector<HTMLElement>('.cam-head')!
    const callEls = scope.querySelectorAll<HTMLElement>('.cam-callout')
    const closeup = scope.querySelector<HTMLElement>('.cam-closeup')!

    mm.add(MQ.motion, () => {
      gsap
        .timeline({
          scrollTrigger: { trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 1 },
          defaults: { ease: 'none' },
        })
        .fromTo(lens, { scale: 1.45, filter: 'blur(22px) brightness(0.45)' }, { scale: 1, filter: 'blur(0px) brightness(1)', duration: 1 }, 0)
        .fromTo(head, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, duration: 0.35 }, 0.5)
        .fromTo(callEls, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.18, ease: 'power2.out' }, 0.95)
        .to(callEls, { autoAlpha: 0, duration: 0.15 }, 1.9)
        .to(lens, { scale: 0.8, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 1.9)
        .fromTo(closeup, { autoAlpha: 0, scale: 1.12, xPercent: 6 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 0.6, ease: 'power2.out' }, 2.15)
    })
    mm.add(MQ.reduced, () => {
      gsap.set(callEls, { autoAlpha: 1 })
      gsap.set(closeup, { autoAlpha: 0 })
    })
  })

  return (
    <section ref={ref} id="camera" className="bg-night text-white">
      <div className="cam-pin relative h-[420vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          {/* headline */}
          <div className="cam-head absolute inset-x-0 top-[10vh] z-10 px-5 text-center md:top-[12vh]">
            <p className="t-eyebrow text-white/50">Camera</p>
            <h2 className="t-hero mt-3">Focus on what matters.</h2>
          </div>

          {/* lens macro */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="cam-lens gpu relative w-[min(84vw,900px)]">
              <Picture
                name="camera-front"
                widths={[800]}
                width={1200}
                height={667}
                sizes="(min-width: 1080px) 900px, 84vw"
                alt="Close-up of the dual camera plateau of iPhone Duo with the flash beside it."
                className="no-select w-full rounded-[2.5rem]"
              />
              {callouts.map((c) => (
                <div key={c.id} className="cam-callout absolute -translate-x-1/2 -translate-y-1/2 opacity-0" style={c.style}>
                  <div className="flex items-center gap-3 text-ink">
                    <span className="block h-2.5 w-2.5 rounded-full bg-ink shadow-[0_0_0_5px_rgba(29,29,31,0.18)]" />
                    <div className="whitespace-nowrap">
                      <p className="text-[0.875rem] font-semibold leading-tight">{c.label}</p>
                      <p className="hidden text-[0.8125rem] text-ink-2 sm:block">{c.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* angled close-up, second beat */}
          <div className="cam-closeup absolute inset-0 flex items-center justify-center opacity-0">
            <div className="container-x grid w-full items-center gap-8 md:grid-cols-2 md:gap-14">
              <div className="order-2 md:order-1">
                <h3 className="t-h1">
                  Two lenses.
                  <br />
                  Every angle.
                </h3>
                <p className="t-body mt-5 max-w-[40ch] text-white/60">
                  Because the cover display sits right beside the cameras, you can frame a selfie with the main system instead
                  of a smaller front camera.
                </p>
              </div>
              <div className="order-1 overflow-hidden rounded-[2rem] md:order-2">
                <Picture
                  name="camera-closeup"
                  widths={[800]}
                  width={1200}
                  height={900}
                  sizes="(min-width: 768px) 46vw, 90vw"
                  alt="Angled close-up of the two camera lenses on iPhone Duo, catching the light."
                  className="no-select w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x pb-[14vh] pt-10 md:pt-16">
        <Reveal className="grid gap-x-10 gap-y-10 hairline-top-invert pt-10 md:grid-cols-3" stagger={0.1}>
          {[
            ['Dual system', 'Two rear cameras sharing one plateau, so the phone lies flat on a table.'],
            ['Selfies, upgraded', 'Preview yourself on the cover display and shoot with the main cameras.'],
            ['Open to edit', 'Unfold and the shot you just took fills a display twice as wide.'],
          ].map(([t, b]) => (
            <div key={t}>
              <h3 className="t-h3">{t}</h3>
              <p className="t-body mt-2 text-white/55">{b}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
