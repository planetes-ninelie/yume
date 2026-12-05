import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  for (const [file, size, background] of [
    ['favicon.png', 32, 'transparent'],
    ['apple-touch-icon.png', 180, '#251d32'],
    ['icon.png', 512, 'transparent'],
  ]) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;background:${background}}svg{display:block;width:100%;height:100%}</style>${svg}`)
    await page.screenshot({ path: new URL('../public/' + file, import.meta.url).pathname, omitBackground: true })
    console.log('Rendered ' + file)
  }
} finally {
  await browser.close()
}
