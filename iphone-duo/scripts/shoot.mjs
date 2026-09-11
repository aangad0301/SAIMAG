// Scroll through the page and capture screenshots at many positions.
import { chromium } from 'playwright-core'
const [,, w = '1440', h = '900', tag = 'd'] = process.argv
const out = process.env.OUT || '.'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
const errors = []
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
const total = await page.evaluate(() => document.documentElement.scrollHeight)
const steps = +(process.env.STEPS || 28)
console.log('total height', total, 'docWidth', await page.evaluate(() => document.documentElement.scrollWidth))
for (let i = 0; i <= steps; i++) {
  const y = Math.round((total - +h) * (i / steps))
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${out}/${tag}-${String(i).padStart(2, '0')}.png` })
}
console.log(errors.length ? errors.join('\n') : 'no console errors')
await browser.close()
