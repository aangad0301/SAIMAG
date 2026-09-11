// Tile screenshots into contact sheets (3 x 2 per sheet) for quick review.
import sharp from 'sharp'
import { readdirSync } from 'node:fs'
const dir = process.argv[2], tag = process.argv[3], tw = +(process.argv[4] || 720), th = +(process.argv[5] || 450)
const files = readdirSync(dir).filter((f) => f.startsWith(tag + '-') && f.endsWith('.png')).sort()
const cols = 3, rows = 2, per = cols * rows
for (let s = 0; s * per < files.length; s++) {
  const chunk = files.slice(s * per, s * per + per)
  const tiles = await Promise.all(chunk.map((f) => sharp(`${dir}/${f}`).resize(tw, th, { fit: 'fill' }).png().toBuffer()))
  const comp = tiles.map((t, i) => ({ input: t, left: (i % cols) * (tw + 8), top: Math.floor(i / cols) * (th + 8) }))
  await sharp({ create: { width: cols * (tw + 8), height: rows * (th + 8), channels: 3, background: '#ff00ff' } })
    .composite(comp).png().toFile(`${dir}/sheet-${tag}-${s}.png`)
}
console.log('sheets', Math.ceil(files.length / per))
