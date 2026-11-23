/**
 * Prints the pre-rendered /cv page to build/client/cv.pdf with headless Chromium,
 * using the print stylesheet (dark text on white). Run after `npm run build`:
 *
 *   npm run build:pdf
 *
 * Needs a Chromium for Playwright: `npx playwright install chromium`.
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'

import { chromium } from 'playwright'

const ROOT = join(process.cwd(), 'build', 'client')
const OUTPUT = join(ROOT, 'cv.pdf')

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
}

/** Minimal static server for the build output (directory URLs map to index.html). */
function serve() {
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
    let file = normalize(join(ROOT, pathname))
    if (!file.startsWith(ROOT)) return res.writeHead(403).end()
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    if (!existsSync(file)) return res.writeHead(404).end()
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  return new Promise<{ url: string; close: () => void }>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo
      resolve({ url: `http://127.0.0.1:${String(port)}`, close: () => server.close() })
    })
  })
}

if (!existsSync(join(ROOT, 'cv', 'index.html'))) {
  console.error('build/client/cv/index.html is missing: run `npm run build` first.')
  process.exit(1)
}

const server = await serve()
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  // Reduced motion skips the assemble effect; print media applies the PDF styles.
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' })
  await page.goto(`${server.url}/cv`, { waitUntil: 'networkidle' })
  await page.waitForFunction('document.fonts.status === "loaded"')
  await page.pdf({ path: OUTPUT, format: 'A4', printBackground: true, preferCSSPageSize: true })
  console.log(`CV PDF written to ${OUTPUT}`)
} finally {
  await browser.close()
  server.close()
}
