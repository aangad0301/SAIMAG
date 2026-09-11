/**
 * Image pipeline for iPhone Duo.
 * Reads the three source photographs in ./src-assets and writes optimized,
 * cut-out and cropped variants to ./public/images.
 *
 *   npm run images
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const SRC = 'src-assets'
const OUT = 'public/images'
await mkdir(OUT, { recursive: true })

/** Flood-fill the background from the image border and return an alpha mask. */
async function cutout(file, { tolerance = 34, feather = 1 } = {}) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h, channels: c } = info
  const bg = [data[0], data[1], data[2]]
  const isBg = (i) =>
    Math.abs(data[i * c] - bg[0]) + Math.abs(data[i * c + 1] - bg[1]) + Math.abs(data[i * c + 2] - bg[2]) <= tolerance

  const mask = new Uint8Array(w * h) // 1 = background
  const stack = []
  const push = (x, y) => {
    const i = y * w + x
    if (mask[i] || !isBg(i)) return
    mask[i] = 1
    stack.push(i)
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  while (stack.length) {
    const i = stack.pop()
    const x = i % w, y = (i - x) / w
    if (x > 0) push(x - 1, y)
    if (x < w - 1) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y < h - 1) push(x, y + 1)
  }

  const rgba = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = data[i * c]
    rgba[i * 4 + 1] = data[i * c + 1]
    rgba[i * 4 + 2] = data[i * c + 2]
    rgba[i * 4 + 3] = mask[i] ? 0 : 255
  }
  let img = sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
  if (feather) {
    // Soften the silhouette edge by blurring the alpha channel slightly.
    const alpha = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
      .extractChannel(3).blur(feather).raw().toBuffer()
    for (let i = 0; i < w * h; i++) rgba[i * 4 + 3] = Math.min(rgba[i * 4 + 3], alpha[i])
    img = sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
  }
  return { img, w, h }
}

const write = async (pipeline, name, { widths = [], quality = 82 } = {}) => {
  const base = path.join(OUT, name)
  const buf = await pipeline.png().toBuffer()
  const meta = await sharp(buf).metadata()
  await sharp(buf).webp({ quality, alphaQuality: 90, effort: 5 }).toFile(`${base}.webp`)
  for (const wdt of widths.filter((x) => x < meta.width)) {
    await sharp(buf).resize({ width: wdt }).webp({ quality, alphaQuality: 90, effort: 5 }).toFile(`${base}-${wdt}.webp`)
  }
  console.log(`${name}: ${meta.width}x${meta.height}`)
}

// ─── 1. The pair: closed (back) + open phone on #f5f5f7 ───────────────────────
{
  const file = `${SRC}/duo-pair.jpg`
  const pair = await cutout(file)
  const pairPng = await pair.img.png().toBuffer()

  // Full cut-out composition (trimmed to content with a small margin)
  await write(sharp(pairPng).extract({ left: 640, top: 290, width: 1300, height: 870 }), 'pair', { widths: [1600, 1000, 640] })

  // Open phone only (right of the split at x≈1000)
  await write(sharp(pairPng).extract({ left: 1000, top: 300, width: 940, height: 850 }), 'open', { widths: [1200, 800, 480] })

  // Closed phone only (left of the split)
  await write(sharp(pairPng).extract({ left: 640, top: 300, width: 366, height: 850 }), 'closed', { widths: [480, 300] })

  // Camera close-up (upscaled with lanczos, the source region is ~300px wide)
  await write(
    sharp(file).extract({ left: 736, top: 352, width: 264, height: 198 }).resize({ width: 1200, kernel: 'lanczos3' }),
    'camera-closeup', { widths: [800] },
  )
  // Hinge / edge detail: the spine where the two phones meet
  await write(
    sharp(file).extract({ left: 920, top: 330, width: 420, height: 800 }).resize({ height: 1200, kernel: 'lanczos3' }),
    'detail-edge', { widths: [] },
  )
  // Back detail (logo + camera plateau) on light background
  await write(
    sharp(file).extract({ left: 660, top: 300, width: 380, height: 840 }).resize({ height: 1200, kernel: 'lanczos3' }),
    'detail-back', { widths: [] },
  )
  // Inner display close-up: sand dunes
  await write(sharp(file).extract({ left: 1040, top: 360, width: 820, height: 720 }), 'detail-display', { widths: [800] })
}

// ─── 2. Hands holding the open phone ─────────────────────────────────────────
{
  const file = `${SRC}/duo-hands.jpg`
  await write(sharp(file), 'hands', { widths: [640] })
  // Screen-only crop (widgets + apps) for the display section
  await write(sharp(file).extract({ left: 165, top: 15, width: 640, height: 500 }).resize({ width: 1280, kernel: 'lanczos3' }), 'hands-screen', { widths: [800] })
}

// ─── 3. Phone in the sand-coloured case, cover display on ────────────────────
{
  const file = `${SRC}/duo-case.jpg`
  const c = await cutout(file, { tolerance: 24 })
  const png = await c.img.png().toBuffer()
  await write(sharp(png).extract({ left: 40, top: 170, width: 1064, height: 800 }), 'case', { widths: [1000, 640] })
  // Cover display detail
  await write(sharp(file).extract({ left: 575, top: 195, width: 480, height: 740 }), 'detail-cover', { widths: [] })
  // Camera detail from the case shot (front-on, larger)
  await write(
    sharp(file).extract({ left: 70, top: 220, width: 360, height: 200 }).resize({ width: 1200, kernel: 'lanczos3' }),
    'camera-front', { widths: [800] },
  )
}
console.log('done')
