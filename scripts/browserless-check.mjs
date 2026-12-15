// Connects one Playwright workflow to a Browserless managed browser.
// Usage: BROWSERLESS_TOKEN=... node scripts/browserless-check.mjs [url]
import { chromium } from 'playwright-core'

const token = process.env.BROWSERLESS_TOKEN
const endpoint = process.env.BROWSERLESS_ENDPOINT || 'wss://production-sfo.browserless.io'
const target = process.argv[2] || 'https://example.com/'

if (!token) {
  console.error('BROWSERLESS_TOKEN is empty. Set it in the environment and run again.')
  process.exit(1)
}

const url = new URL(endpoint)
url.searchParams.set('token', token)

const browser = await chromium.connectOverCDP(url.toString())
try {
  // Use the default context. newContext() does not inherit launch settings.
  const context = browser.contexts()[0]
  const page = await context.newPage()
  await page.goto(target, { waitUntil: 'domcontentloaded' })
  console.log(`The page's title is: ${await page.title()}`)
} finally {
  await browser.close()
}