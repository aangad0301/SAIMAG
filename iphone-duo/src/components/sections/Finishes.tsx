import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Picture } from '@/components/Picture'
import { Reveal } from '@/components/motion/Reveal'
import { finishes, caseOption } from '@/data/finishes'

type Variant = { key: string; name: string; tagline: string; background: string; foreground: string; image: typeof caseOption.image }

const variants: Variant[] = [
  ...finishes.map((f) => ({ key: f.id, name: f.name, tagline: f.tagline, background: f.background, foreground: f.foreground, image: f.image })),
  { key: 'case', name: caseOption.name, tagline: caseOption.tagline, background: caseOption.background, foreground: caseOption.foreground, image: caseOption.image },
]

/**
 * Finish selector. Images are stacked and cross-faded with a gentle scale;
 * the section background tints to match; the caption swaps with a masked slide.
 */
export function Finishes() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const imgs = useRef<(HTMLDivElement | null)[]>([])
  const caption = useRef<HTMLDivElement>(null)
  const prev = useRef(0)

  useEffect(() => {
    const from = prev.current
    prev.current = active
    if (from === active) return
    const outEl = imgs.current[from]
    const inEl = imgs.current[active]
    if (reduced) {
      gsap.set(outEl, { autoAlpha: 0 })
      gsap.set(inEl, { autoAlpha: 1, scale: 1 })
      return
    }
    gsap.to(outEl, { autoAlpha: 0, scale: 0.96, duration: 0.6, ease: 'power3.inOut' })
    gsap.fromTo(inEl, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: 0.1 })
    if (caption.current) {
      gsap.fromTo(caption.current.children, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' })
    }
  }, [active, reduced])

  const v = variants[active]

  return (
    <section
      id="finishes"
      className="py-[14vh] transition-colors duration-700 md:py-[18vh]"
      style={{ backgroundColor: v.background, color: v.foreground }}
    >
      <div className="container-x">
        <Reveal className="text-center">
          <p className="t-eyebrow opacity-60">Finish</p>
          <h2 className="t-h1 mt-4">Pick your side.</h2>
        </Reveal>

        <div className="relative mx-auto mt-8 h-[clamp(240px,52vh,600px)] w-[min(92vw,1000px)] md:mt-12">
          {variants.map((item, i) => (
            <div
              key={item.key}
              ref={(el) => {
                imgs.current[i] = el
              }}
              className="gpu absolute inset-0 flex items-center justify-center"
              style={{ opacity: i === 0 ? 1 : 0 }}
              aria-hidden={i !== active}
            >
              <Picture
                name={item.image.name}
                widths={item.image.widths}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width: 1100px) 1000px, 92vw"
                alt={`iPhone Duo, ${item.name.toLowerCase()}.`}
                className="no-select h-full w-auto max-w-full object-contain"
              />
            </div>
          ))}
        </div>

        <div className="mx-auto mt-6 flex max-w-[40rem] flex-col items-center text-center md:mt-10">
          <div ref={caption}>
            <p className="t-h3">{v.name}</p>
            <p className="t-body mt-1 opacity-60">{v.tagline}</p>
          </div>

          <div className="mt-8 flex items-center gap-3" role="radiogroup" aria-label="Choose a finish">
            {finishes.map((f, i) => (
              <Swatch key={f.id} label={f.name} background={f.swatch} selected={active === i} onSelect={() => setActive(i)} />
            ))}
            <span className="mx-2 h-6 w-px bg-current opacity-20" aria-hidden="true" />
            <Swatch
              label={caseOption.name}
              background="linear-gradient(135deg, #efe8da 0%, #ddd3c2 100%)"
              selected={active === finishes.length}
              onSelect={() => setActive(finishes.length)}
            />
          </div>
          <p className="t-caption mt-6 opacity-50">Additional finishes to be announced.</p>
        </div>
      </div>
    </section>
  )
}

function Swatch({ label, background, selected, onSelect }: { label: string; background: string; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onSelect}
      className={`relative h-11 w-11 rounded-full p-1 transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected ? 'shadow-[0_0_0_2px_currentColor]' : 'hover:scale-105 shadow-[0_0_0_1px_rgba(0,0,0,0.12)]'
      }`}
    >
      <span className="block h-full w-full rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" style={{ background }} />
    </button>
  )
}
