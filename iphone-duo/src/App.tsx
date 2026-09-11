import { useEffect } from 'react'
import { initSmoothScroll } from '@/lib/smooth-scroll'
import { ScrollTrigger } from '@/lib/gsap'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/sections/Hero'
import { Intro } from '@/components/sections/Intro'
import { Design } from '@/components/sections/Design'
import { Duo } from '@/components/sections/Duo'
import { Display } from '@/components/sections/Display'
import { Camera } from '@/components/sections/Camera'
import { Performance } from '@/components/sections/Performance'
import { Battery } from '@/components/sections/Battery'
import { Finishes } from '@/components/sections/Finishes'
import { Specs } from '@/components/sections/Specs'
import { Closing } from '@/components/sections/Closing'

export default function App() {
  useEffect(() => {
    initSmoothScroll()
    // Recalculate scroll positions once images and fonts have settled.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Design />
        <Duo />
        <Display />
        <Camera />
        <Performance />
        <Battery />
        <Finishes />
        <Specs />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
