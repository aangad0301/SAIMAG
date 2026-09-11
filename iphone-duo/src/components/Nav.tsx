import { useEffect, useState } from 'react'
import { scrollTo } from '@/lib/smooth-scroll'

const links = [
  { label: 'Overview', href: '#intro' },
  { label: 'Design', href: '#design' },
  { label: 'Display', href: '#display' },
  { label: 'Camera', href: '#camera' },
  { label: 'Specs', href: '#specs' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollTo(href, -56)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
        scrolled ? 'bg-[rgba(22,22,23,0.72)] backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'
      }`}
    >
      <nav className="container-x flex h-14 items-center justify-between text-[0.8125rem]">
        <a
          href="#top"
          onClick={(e) => go(e, '#top')}
          className={`font-semibold tracking-[-0.01em] transition-colors duration-500 ${scrolled ? 'text-white' : 'text-ink'}`}
        >
          iPhone Duo
        </a>
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={(e) => go(e, l.href)}
                className={`transition-colors duration-500 ${scrolled ? 'text-white/80 hover:text-white' : 'text-ink/70 hover:text-ink'}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#buy"
          onClick={(e) => go(e, '#buy')}
          className={`rounded-full px-3.5 py-1.5 text-[0.75rem] font-medium transition-colors duration-500 ${
            scrolled ? 'bg-white text-ink hover:bg-fog' : 'bg-ink text-white hover:bg-black'
          }`}
        >
          Buy
        </a>
      </nav>
    </header>
  )
}
