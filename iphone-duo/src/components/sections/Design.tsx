import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'
import { WordReveal } from '@/components/motion/WordReveal'
import { Reveal } from '@/components/motion/Reveal'

const panels = [
  {
    name: 'detail-back',
    width: 543,
    height: 1200,
    eyebrow: 'Back',
    title: 'Glass, edge to edge.',
    body: 'A single sheet of glass wraps the back, with the camera plateau rising gently from the surface.',
    alt: 'The back of iPhone Duo closed, showing the glass surface and the dual camera plateau.',
  },
  {
    name: 'detail-edge',
    width: 630,
    height: 1200,
    eyebrow: 'Band',
    title: 'Polished to a mirror.',
    body: 'The metal band catches light along every edge and carries the buttons in the same continuous line.',
    alt: 'Close-up of the polished band where the closed and open iPhone Duo meet.',
  },
  {
    name: 'detail-cover',
    width: 480,
    height: 740,
    eyebrow: 'Cover display',
    title: 'Always in view.',
    body: 'The exterior display sits beside the cameras so the essentials, and your best selfies, never need the phone open.',
    alt: 'The cover display of iPhone Duo showing a photo of a person mid-jump against a blue sky.',
  },
]

export function Design() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const track = scope.querySelector<HTMLElement>('.design-track')!
    const stage = scope.querySelector<HTMLElement>('.design-stage')!

    mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
      const distance = () => track.scrollWidth - stage.clientWidth
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${distance()}`,
          scrub: 0.8,
          pin: stage,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      // Each image drifts at its own pace inside its frame (image-level parallax)
      scope.querySelectorAll<HTMLElement>('.design-img').forEach((img, i) => {
        gsap.fromTo(
          img,
          { xPercent: 6 + i * 2, scale: 1.12 },
          {
            xPercent: -6 - i * 2,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: { trigger: stage, start: 'top top', end: () => `+=${distance()}`, scrub: 0.8 },
          },
        )
      })
    })
    mm.add(`${MQ.motion} and ${MQ.mobile}`, () => {
      scope.querySelectorAll<HTMLElement>('.design-img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.12 },
          { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    })
  })

  return (
    <section ref={ref} id="design" className="bg-night text-white">
      <div className="container-x pt-[16vh] pb-10 md:pt-[22vh] md:pb-16">
        <p className="t-eyebrow text-white/50">Design</p>
        <WordReveal as="h2" className="t-h1 mt-4 max-w-[16ch]">
          Every detail, on both sides.
        </WordReveal>
        <Reveal className="t-lead mt-6 max-w-[42ch] text-white/60" delay={0.2}>
          Thin when closed. Seamless when open. A silhouette with nothing to interrupt it.
        </Reveal>
      </div>

      <div className="design-stage h-auto overflow-hidden lg:h-screen">
        <div className="design-track flex flex-col gap-12 px-[clamp(1.25rem,5vw,4rem)] py-6 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[6vw] lg:py-0 lg:pr-[10vw]">
          {panels.map((p) => (
            <figure key={p.name} className="flex flex-col gap-6 lg:w-[min(30vw,52vh)] lg:min-w-[320px]">
              <div className="aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-night-2">
                <Picture
                  name={p.name}
                  width={p.width}
                  height={p.height}
                  sizes="(min-width: 1024px) 34vw, 92vw"
                  alt={p.alt}
                  className="design-img no-select h-full w-full object-cover"
                />
              </div>
              <figcaption>
                <p className="t-eyebrow text-white/45">{p.eyebrow}</p>
                <h3 className="t-h3 mt-2">{p.title}</h3>
                <p className="t-body mt-2 max-w-[40ch] text-white/60">{p.body}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="container-x pb-[14vh] pt-14 md:pt-20">
        <Reveal className="grid gap-x-10 gap-y-10 hairline-top-invert pt-10 md:grid-cols-3" stagger={0.1}>
          {[
            ['Closed', 'A slim, pocketable profile with a cover display that stays useful.'],
            ['Open', 'A wide inner display that lies perfectly flat, edge to edge.'],
            ['Between', 'One hinge, engineered to disappear into the band.'],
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
