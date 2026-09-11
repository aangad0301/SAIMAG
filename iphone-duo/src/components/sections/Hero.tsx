import { useGSAP } from '@/hooks/useGSAP'
import { gsap, MQ } from '@/lib/gsap'
import { Picture } from '@/components/Picture'
import { SplitText } from '@/components/motion/SplitText'

export function Hero() {
  const ref = useGSAP<HTMLElement>(({ mm, scope }) => {
    const title = scope.querySelectorAll('.hero-title .split-unit')
    const sub = scope.querySelectorAll('.hero-sub .split-unit')
    const cta = scope.querySelector('.hero-cta')
    const phone = scope.querySelector('.hero-phone')
    const eyebrow = scope.querySelector('.hero-eyebrow')

    mm.add(MQ.motion, () => {
      // Cinematic entrance
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo(phone, { autoAlpha: 0, scale: 1.08, y: 60 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.8 }, 0)
        .fromTo(eyebrow, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.25)
        .fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.035 }, 0.35)
        .fromTo(sub, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.1, stagger: 0.04 }, 0.7)
        .fromTo(cta, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.0)

      // Scroll reaction: the phone settles and recedes, copy lifts away.
      gsap
        .timeline({
          scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
          defaults: { ease: 'none' },
        })
        .to('.hero-copy', { y: -80, autoAlpha: 0, duration: 0.55 }, 0)
        .to(phone, { scale: 0.86, y: -40, duration: 1 }, 0)
        .to(phone, { autoAlpha: 0, duration: 0.25 }, 0.75)
    })
    mm.add(MQ.reduced, () => {
      gsap.set([phone, eyebrow, cta], { autoAlpha: 1 })
    })
  })

  return (
    <section ref={ref} id="top" className="relative h-[190vh] bg-fog">
      <div className="sticky top-0 flex h-svh flex-col items-center overflow-hidden pt-24 md:pt-28">
        <div className="hero-copy container-x flex flex-col items-center text-center">
          <p className="hero-eyebrow t-eyebrow mb-4 text-ink-2 opacity-0">New</p>
          <SplitText as="h1" by="chars" className="hero-title t-display text-ink">
            iPhone Duo
          </SplitText>
          <SplitText as="p" className="hero-sub t-lead mt-4 max-w-[26ch] text-ink-2 md:mt-5">
            Two perspectives. One extraordinary iPhone.
          </SplitText>
          <div className="hero-cta mt-6 flex items-center gap-6 opacity-0 md:mt-7">
            <a href="#intro" className="link-arrow text-[1.0625rem]">
              Learn more <Chevron />
            </a>
            <a href="#buy" className="link-arrow text-[1.0625rem]">
              Buy <Chevron />
            </a>
          </div>
        </div>
        <div className="hero-phone gpu relative mt-6 flex min-h-0 w-[min(96vw,1180px)] flex-1 items-center justify-center pb-4 md:items-start opacity-0 md:mt-2">
          <Picture
            name="pair"
            widths={[640, 1000]}
            width={1300}
            height={870}
            sizes="(min-width: 1280px) 1180px, 96vw"
            loading="eager"
            fetchPriority="high"
            alt="iPhone Duo, shown closed from the back and fully open with a desert landscape on its inner display."
            className="no-select h-full max-h-full w-auto max-w-full object-contain object-center md:object-top"
          />
        </div>
      </div>
    </section>
  )
}

function Chevron() {
  return (
    <svg width="9" height="14" viewBox="0 0 9 14" fill="none" aria-hidden="true">
      <path d="M1.5 1.5 7 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
