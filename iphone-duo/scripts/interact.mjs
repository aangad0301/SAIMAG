// Click through the finish selector and capture the result; also a mobile pass.
import { chromium } from 'playwright-core'
const out = process.env.OUT || '.'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
const y = await page.evaluate(() => document.querySelector('#finishes').getBoundingClientRect().top + window.scrollY)
await page.evaluate((y) => window.scrollTo(0, y), y)
await page.waitForTimeout(1200)
await page.screenshot({ path: `${out}/fin-0.png` })
await page.click('button[aria-label="With case"]')
await page.waitForTimeout(1300)
await page.screenshot({ path: `${out}/fin-1.png` })
await page.click('button[aria-label="White"]')
await page.waitForTimeout(1300)
await page.screenshot({ path: `${out}/fin-2.png` })
await browser.close()
