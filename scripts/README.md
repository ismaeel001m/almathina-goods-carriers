# Browserless check

`browserless-check.mjs` is the minimal Playwright workflow. It connects to a
Browserless managed Chromium over CDP, opens a public page (`https://example.com/`
by default, or the URL passed as the first argument) and prints its title.
`playwright-core` only drives the remote browser, so no local browser download
is needed.

## Setup

1. Create an API token in the Browserless dashboard: https://browserless.io/account/
2. Put it in the environment. Do not commit it. Locally either copy the root
   `.env.example` to `.env` and fill in `BROWSERLESS_TOKEN`, or set the variable
   in the shell:

   ```powershell
   $env:BROWSERLESS_TOKEN = (Read-Host)
   npm run browserless:check
   ```

   With a root `.env` file: `node --env-file=.env scripts/browserless-check.mjs`.
   In CI, add `BROWSERLESS_TOKEN` as a secret environment variable.
3. `BROWSERLESS_ENDPOINT` is optional. It defaults to
   `wss://production-sfo.browserless.io` (US West). Use
   `wss://production-ams.browserless.io` for Europe.

With an empty token the script prints a message and exits with code 1. The
token is never printed.