import { WordReveal } from '@/components/motion/WordReveal'
import { Reveal } from '@/components/motion/Reveal'

export function Intro() {
  return (
    <section id="intro" className="bg-paper py-[18vh] md:py-[24vh]">
      <div className="container-narrow">
        <WordReveal as="h2" mode="scrub" className="t-h1 text-ink">
          Designed to bring two perspectives together. A phone that closes around what matters and opens into everything else.
        </WordReveal>
        <Reveal className="mt-14 grid gap-8 md:mt-20 md:grid-cols-2 md:gap-12" stagger={0.12}>
          <p className="t-body text-ink-2">
            Closed, iPhone Duo is a familiar phone with a cover display that keeps the essentials a glance away. Opened, it becomes a
            wide, uninterrupted canvas for photos, writing and work.
          </p>
          <p className="t-body text-ink-2">
            The hinge folds completely flat, the band is polished to a mirror finish, and the camera system sits in a single,
            precise plateau. It is the same iPhone, seen twice.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
