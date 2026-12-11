import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(projectRoot, 'public', 'assets', 'ui')
const favicon = path.join(projectRoot, 'assets', 'share', 'favicon.png')
const logo = path.join(projectRoot, 'assets', 'share', 'logo.png')
const olive = '#526446'

async function main() {
  await fs.access(favicon)
  await fs.access(logo)
  await fs.mkdir(out, { recursive: true })
  for (const size of [32, 180, 192, 512]) {
    await sharp(favicon).resize(size, size, { fit: 'contain', background: olive }).png().toFile(path.join(out, `favicon-${size}.png`))
  }
  // Keep the supplied square logo legible and unaltered in the center of a wide, solid brand-color canvas.
  const logoLayer = await sharp(logo).resize(620, 620, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: olive } })
    .composite([{ input: logoLayer, left: 290, top: 5 }])
    .png().toFile(path.join(out, 'share-1200x630.png'))
  console.log('[make-icons] generated 32, 180, 192 and 512 px favicon derivatives plus 1200x630 share image from the supplied sources')
}

main().catch(error => {
  console.error(`[make-icons] ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
