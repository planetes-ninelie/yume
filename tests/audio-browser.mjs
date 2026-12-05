import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
import { nodes } from '../src/views/story/data/story.ts'
import { newProgress, advance } from '../src/views/story/session.ts'
import { voiceKey } from '../src/views/story/data/sound.ts'
const { chromium, webkit } = await import('playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const url = server.resolvedUrls.local[0]

async function instrument(page) {
  await page.addInitScript(() => {
    window.audioSources = []
    const original = AudioContext.prototype.createBufferSource
    AudioContext.prototype.createBufferSource = function () {
      const source = original.call(this)
      const item = { source, context: this, started: false, stopped: false, ended: false }
      const start = source.start.bind(source)
      const stop = source.stop.bind(source)
      source.start = (...args) => { item.started = true; start(...args) }
      source.stop = (...args) => { item.stopped = true; stop(...args) }
      source.addEventListener('ended', () => { item.ended = true })
      window.audioSources.push(item)
      return source
    }
  })
}

function at(target) {
  let progress = newProgress()
  for (let n = 0; n < 220; n++) {
    if (progress.node === target) return progress
    const node = nodes[progress.node]
    progress = advance(progress, node.kind === 'choice' ? node.options[0].id : undefined)
  }
  throw Error('Target not reachable ' + target)
}

try {
  for (const [name, engine] of [['Chromium', chromium], ['WebKit', webkit]]) {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      page.setDefaultTimeout(15000)
      await instrument(page)
      const errors = []
      const requests = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('request', req => { if (/\/audio\//.test(req.url())) requests.push(req.url()) })
      await page.goto(url)
      assert.equal(await page.evaluate(() => window.audioSources.length), 0)
      await page.getByRole('button', { name: '篇章目录' }).click()
      await page.waitForFunction(() => window.audioSources.some(x => x.started && x.source.loop))
      await page.getByRole('button', { name: '关闭', exact: true }).click()
      await page.getByRole('button', { name: '开始入梦' }).click()
      await page.waitForFunction(() => window.audioSources.filter(x => x.started && x.source.loop).length === 2)
      await page.waitForFunction(() => window.audioSources[0].ended)
      const prefix = new URL(url).pathname
      assert.ok(requests.every(path => new URL(path).pathname.startsWith(prefix)))
      const setting = n => page.getByRole('button', { name: n, exact: true })
      await setting('音乐').click()
      assert.equal(await setting('音乐').getAttribute('aria-pressed'), 'false')
      await page.waitForFunction(() => window.audioSources.filter(x => x.source.loop).every(x => x.stopped))
      await setting('音乐').click()
      await page.waitForFunction(() => window.audioSources.some(x => x.started && x.source.loop && !x.stopped))
      for (let i = 0; i < 4; i++) await page.getByRole('button', { name: '继续剧情' }).click()
      await page.waitForFunction(() => window.audioSources.some(x => x.started && !x.source.loop && !x.stopped && !x.ended))
      assert.equal(await page.locator('.player').getAttribute('data-node'), 'first.4')
      await mkdir('.audio-work', { recursive: true })
      await page.screenshot({ path: '.audio-work/' + name.toLowerCase() + '-player.png' })
      await setting('配音').click()
      await page.waitForFunction(() => window.audioSources.filter(x => !x.source.loop).every(x => x.stopped || x.ended))
      assert.equal(await page.locator('.player').getAttribute('data-node'), 'first.4')
      await setting('配音').click()
      await page.waitForFunction(() => window.audioSources.filter(x => !x.source.loop && x.started).length >= 2)
      await page.getByRole('button', { name: '继续剧情' }).click()
      await page.waitForFunction(() => window.audioSources.filter(x => !x.source.loop).every(x => x.stopped || x.ended))
      const loops = await page.evaluate(() => window.audioSources.filter(x => x.source.loop).length)
      await page.getByRole('button', { name: '继续剧情' }).click()
      await page.waitForTimeout(250)
      assert.equal(await page.evaluate(() => window.audioSources.filter(x => x.source.loop).length), loops)
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await page.waitForFunction(() => window.audioSources.every(x => x.context.state === 'suspended'))
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: false, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await page.waitForFunction(() => window.audioSources.some(x => x.context.state === 'running'))
      await setting('配音').click()
      await page.reload()
      await page.locator('.player').waitFor()
      assert.equal(await setting('配音').getAttribute('aria-pressed'), 'false')
      assert.equal(await page.evaluate(() => window.audioSources.length), 0)
      await setting('配音').click()
      await page.getByRole('link', { name: '返回封面' }).click()
      await page.waitForTimeout(800)
      assert.ok(requests.some(path => path.endsWith('/music/dream.wav')))
      assert.deepEqual(errors, [])

      // A slow old request must not start once the player has advanced.
      await page.evaluate(progress => localStorage.setItem('yume.story.v1', JSON.stringify(progress)), at('rider'))
      const delayed = voiceKey('general', 0, nodes.rider.text)
      await page.route('**/' + delayed + '.mp3', async route => {
        await new Promise(resolve => setTimeout(resolve, 600))
        await route.continue().catch(() => {})
      })
      await page.goto(url + '#/play')
      await page.reload()
      assert.equal(await page.locator('.player').getAttribute('data-node'), 'rider')
      await setting('配音').click()
      await setting('配音').click()
      await page.getByRole('button', { name: '继续剧情' }).click()
      await page.waitForTimeout(1000)
      assert.equal(await page.evaluate(() => window.audioSources.filter(x => !x.source.loop && x.started).length), 0)

      // A failed voice download is recoverable by a subsequent explicit gesture.
      await page.unrouteAll({ behavior: 'wait' })
      await page.evaluate(progress => localStorage.setItem('yume.story.v1', JSON.stringify(progress)), at('rider'))
      let attempts = 0
      await page.route('**/' + delayed + '.mp3', route => {
        attempts++
        return attempts === 1 ? route.fulfill({ status: 503, body: '' }) : route.continue()
      })
      await page.goto(url + '#/play')
      await page.reload()
      assert.equal(await page.locator('.player').getAttribute('data-node'), 'rider')
      await setting('音乐').click()
      await page.waitForTimeout(350)
      await setting('音乐').click()
      await page.waitForFunction(() => window.audioSources.some(x => !x.source.loop && x.started))
      assert.equal(attempts, 2)

      // Keyboard activation unlocks audio; revealing the text keeps the same voice playing.
      await page.unrouteAll({ behavior: 'wait' })
      await page.evaluate(progress => localStorage.setItem('yume.story.v1', JSON.stringify(progress)), at('bargain.4'))
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.reload()
      assert.equal(await page.evaluate(() => window.audioSources.length), 0)
      await page.getByRole('button', { name: '继续剧情' }).focus()
      await page.keyboard.press('Enter')
      await page.waitForFunction(() => window.audioSources.some(x => !x.source.loop && x.started))
      await page.getByRole('button', { name: '显示完整句子' }).click()
      assert.equal(await page.locator('.player').getAttribute('data-node'), 'bargain.5')
      assert.equal(await page.evaluate(() => window.audioSources.filter(x => !x.source.loop && x.started && !x.stopped).length), 1)
      assert.deepEqual(errors, [])
      console.log(name + ': unlock, toggles, cancellation, continuous BGM, background pause, settings, retry, keyboard, typewriter and base path passed')
    } finally { await browser.close() }
  }
} finally {
  await new Promise(resolve => server.httpServer.close(resolve))
}
