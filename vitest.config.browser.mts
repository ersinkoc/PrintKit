import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Download } from 'playwright'
import { defineConfig, type Plugin } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import type { BrowserCommandContext } from 'vitest/node'

// Real-browser tests (Chromium through Playwright): what jsdom cannot show,
// such as the print frame's real document loading (images included), focus
// moving with trusted Tab/Shift+Tab/Escape, @page rules applied by Chromium's
// print engine, SVG/canvas rendering for PDF export and real downloads.
// Run with `npm run test:browser` (CI installs Playwright's Chromium). Locally an
// installed Chrome can be used instead of downloading one:
// `PW_CHANNEL=chrome npm run test:browser`.
const channel = process.env.PW_CHANNEL

// A 4x3 PNG (red), served by /__test/image.png
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAAEElEQVR4nGM4w8AARww4OQDELwmRC1DUwgAAAABJRU5ErkJggg==',
  'base64'
)

/** Image requests the server holds open (`hang=1`), released with /__test/release. */
const hanging = new Set<ServerResponse>()

function handle(req: IncomingMessage, res: ServerResponse): void {
  const url = new URL(req.url ?? '/', 'http://localhost')
  switch (url.pathname) {
    case '/__test/image.png': {
      const send = () => {
        if (res.writableEnded || res.destroyed) return
        res.setHeader('content-type', 'image/png')
        res.setHeader('cache-control', 'no-store')
        res.end(PNG)
      }
      if (url.searchParams.get('hang') === '1') {
        hanging.add(res)
        res.on('close', () => hanging.delete(res))
        return
      }
      setTimeout(send, Number(url.searchParams.get('delay') ?? 0))
      return
    }
    case '/__test/release': {
      // Ends every held image request (as a failed load).
      for (const held of hanging) held.destroy()
      hanging.clear()
      res.end('released')
      return
    }
    default:
      res.statusCode = 404
      res.end()
  }
}

const testServer: Plugin = {
  name: 'printkit-test-endpoints',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!req.url?.startsWith('/__test/')) return next()
      handle(req, res)
    })
  },
}

/** The download in progress per browser session (test files run in parallel pages). */
const downloads = new Map<string, Promise<Download>>()

export default defineConfig({
  plugins: [testServer],
  test: {
    include: ['tests/browser/**/*.browser.{ts,tsx}'],
    testTimeout: 30000,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(channel ? { launchOptions: { channel } } : {}),
      viewport: { width: 1024, height: 768 },
      screenshotFailures: false,
      commands: {
        /** Starts waiting for the next download of the page. */
        armDownload(context: BrowserCommandContext) {
          downloads.set(
            context.sessionId,
            context.page.waitForEvent('download', { timeout: 15000 })
          )
        },
        /**
         * The download started since `armDownload`: its file name and what was
         * saved (the browser finished it, so the blob URL was still alive). The
         * saved file is deleted again.
         */
        async takeDownload(context: BrowserCommandContext) {
          const pending = downloads.get(context.sessionId)
          downloads.delete(context.sessionId)
          if (!pending) throw new Error('armDownload() was not called')
          const download = await pending
          const failure = await download.failure()
          const path = failure ? null : await download.path()
          const bytes = path ? readFileSync(path) : Buffer.alloc(0)
          await download.delete()
          return {
            filename: download.suggestedFilename(),
            failure,
            size: bytes.length,
            head: bytes.subarray(0, 8).toString('latin1'),
            tail: bytes.subarray(-6).toString('latin1'),
          }
        },
        /**
         * Lays out a print document with Chromium's print engine (a separate
         * page, `@page` sizes honoured) and reports the PDF's pages.
         */
        async printToPDF(context: BrowserCommandContext, html: string) {
          const page = await context.page.context().newPage()
          try {
            await page.setContent(html, { waitUntil: 'load' })
            const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1')
            const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*([\d.\s-]+)\]/g)].map((match) =>
              match[1]!.trim().split(/\s+/).map(Number)
            )
            return boxes.map(([x0, y0, x1, y1]) => ({
              width: Math.round(x1! - x0!),
              height: Math.round(y1! - y0!),
            }))
          } finally {
            await page.close()
          }
        },
      },
      instances: [{ browser: 'chromium' }],
    },
  },
})
