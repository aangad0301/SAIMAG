import { Reveal } from '@/components/motion/Reveal'
import { specs, TBA } from '@/data/specs'

export function Specs() {
  return (
    <section id="specs" className="bg-paper py-[14vh] md:py-[18vh]">
      <div className="container-x">
        <Reveal>
          <p className="t-eyebrow text-ink-2">Tech specs</p>
          <h2 className="t-h2 mt-4 text-ink">iPhone Duo</h2>
        </Reveal>
        <div className="mt-12 md:mt-16">
          {specs.map((g) => (
            <Reveal key={g.title} y={16} className="grid gap-4 hairline-top py-8 md:grid-cols-[14rem_1fr] md:gap-10 md:py-10">
              <h3 className="t-h3 text-ink">{g.title}</h3>
              <dl className="flex flex-col gap-5">
                {g.rows.map((r) => (
                  <div key={r.label} className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="t-caption text-ink-3 sm:pt-1 sm:text-[0.9375rem]">{r.label}</dt>
                    <dd className={`t-body ${r.value === TBA ? 'text-ink-3' : 'text-ink'}`}>
                      {r.value}
                      {r.note && <span className="ml-2 t-caption text-ink-3">{r.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ))}
        </div>
        <p className="t-caption mt-10 max-w-[70ch] text-ink-3">
          Specifications listed as "to be announced" have not been provided and are intentionally left unstated. Product appearance
          is based on the supplied photography.
        </p>
      </div>
    </section>
  )
}
