import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'
import { Reveal } from '@/components/motion/Reveal'

const words = ['Brilliant.', 'Immersive.', 'Effortless.']

const details = [
  { title: 'Opens completely flat', body: 'The inner display unfolds into one continuous surface, with no step where the halves meet.' },
  { title: 'Room for two', body: 'Photos on one side, apps on the other. The wide canvas is made for doing things side by side.' },
  { title: 'A second display outside', body: 'Glance at the time, a message or the weather without opening anything.' },
]

export function Display() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const wordEls = scope.querySelectorAll<HTMLElement>('.display-word')
    const frame = scope.querySelector<HTMLElement>('.display-frame')!
    const img = scope.querySelector<HTMLElement>('.display-img')!

    mm.add(MQ.motion, () => {
      // Headline words: each one lands as you scroll into the section
      gsap.fromTo(
        wordEls,
        { autoAlpha: 0, y: 40, filter: 'blur(6px)' },
        {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.25,
          ease: 'none',
          scrollTrigger: { trigger: scope.querySelector('.display-head'), start: 'top 70%', end: 'bottom 40%', scrub: 0.6 },
        },
      )
      // Image mask opens from a window into full bleed while the photo settles
      gsap
        .timeline({
          scrollTrigger: { trigger: frame, start: 'top 90%', end: 'top 15%', scrub: 0.8 },
          defaults: { ease: 'none' },
        })
        .fromTo(frame, { clipPath: 'inset(8% 16% 8% 16% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, 0)
        .fromTo(img, { scale: 1.18 }, { scale: 1.02 }, 0)
      gsap.fromTo(
        img,
        { yPercent: -4 },
        { yPercent: 4, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    })
    mm.add(MQ.reduced, () => gsap.set(wordEls, { autoAlpha: 1 }))
  })

  return (
    <section ref={ref} id="display" className="bg-paper">
      <div className="display-head container-x pt-[16vh] pb-12 md:pt-[22vh] md:pb-20">
        <p className="t-eyebrow text-ink-2">Display</p>
        <h2 className="t-display mt-4 text-ink">
          {words.map((w) => (
            <span key={w} className="display-word block opacity-0">
              {w}
            </span>
          ))}
        </h2>
      </div>

      <div className="display-frame gpu relative w-full overflow-hidden bg-paper">
        <div className="display-img gpu relative aspect-[966/640] w-full">
          <Picture
            name="hands"
            widths={[640]}
            width={966}
            height={640}
            sizes="100vw"
            alt="Two hands holding an open iPhone Duo, with a photo on the left half and widgets and apps on the right."
            className="no-select absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="container-x py-[14vh] md:py-[18vh]">
        <Reveal className="grid gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
          <p className="t-h2 max-w-[18ch] text-ink">A canvas that unfolds around what you are doing.</p>
          <ul className="flex flex-col">
            {details.map((d) => (
              <li key={d.title} className="hairline-top py-7 first:border-t-0 first:pt-0">
                <h3 className="t-h3 text-ink">{d.title}</h3>
                <p className="t-body mt-2 max-w-[48ch] text-ink-2">{d.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
