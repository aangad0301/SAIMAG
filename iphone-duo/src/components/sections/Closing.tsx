import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'
import { WordReveal } from '@/components/motion/WordReveal'
import { Reveal } from '@/components/motion/Reveal'

export function Closing() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const phone = scope.querySelector<HTMLElement>('.close-phone')!
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        phone,
        { scale: 0.82, y: 120, rotateX: 12, autoAlpha: 0 },
        {
          scale: 1,
          y: 0,
          rotateX: 0,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: { trigger: scope, start: 'top 80%', end: 'top 5%', scrub: 0.8 },
        },
      )
    })
    mm.add(MQ.reduced, () => gsap.set(phone, { autoAlpha: 1 }))
  })

  return (
    <section ref={ref} id="buy" className="perspective overflow-hidden bg-night pt-[18vh] text-white md:pt-[22vh]">
      <div className="container-x flex flex-col items-center text-center">
        <WordReveal as="h2" by="chars" className="t-display">
          Meet iPhone Duo.
        </WordReveal>
        <Reveal className="t-lead mt-6 max-w-[34ch] text-white/60" delay={0.4}>
          Two perspectives. One extraordinary iPhone.
        </Reveal>
        <Reveal className="mt-8 flex flex-wrap items-center justify-center gap-3" delay={0.55}>
          <a href="#top" className="btn btn-primary-invert">
            Explore iPhone Duo
          </a>
          <a href="#specs" className="btn btn-ghost-invert">
            Buy
          </a>
        </Reveal>
      </div>
      <div className="close-phone gpu preserve-3d mx-auto mt-14 w-[min(92vw,1100px)] opacity-0 md:mt-20">
        <Picture
          name="open"
          widths={[480, 800]}
          width={940}
          height={850}
          sizes="(min-width: 1200px) 1100px, 92vw"
          alt="iPhone Duo open, with a desert landscape across its inner display."
          className="no-select mx-auto w-[78%] md:w-[64%]"
        />
      </div>
    </section>
  )
}
