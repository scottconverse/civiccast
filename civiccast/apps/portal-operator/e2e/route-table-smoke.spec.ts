import { expect, test } from '@playwright/test'

import { ROUTE_ALIASES, ROUTE_PATHS } from '../src/routes'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/version', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ version: '1.0.0-rc.11' }),
    })
  })
  await page.route('**/api/staff/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        operator_id: 'route-smoke',
        operator_display_name: 'Route Smoke',
        token_id: 'route-smoke-token',
        scopes: ['operator'],
        roles: [
          'setup_admin',
          'meeting_operator',
          'support_admin',
          'records_clerk',
          'publisher',
        ],
      }),
    })
  })
  await page.route('**/api/**', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ detail: 'Route smoke deliberately leaves this dependency absent.' }),
    })
  })
})

test('opens the standalone Live Monitor from Channels', async ({ page, context }) => {
  const channels = ['public', 'education', 'government'].map((channel_id) => ({
    channel_id,
    branding: { display_name: channel_id },
  }))
  await context.route('**/api/public/app/config', (route) => route.fulfill({ json: { channels } }))
  await context.route('**/api/public/egress/channels/*/now', (route) =>
    route.fulfill({ json: { state: 'ON_AIR', current_source_label: 'Test program' } }),
  )
  await context.route('**/captions.vtt', (route) =>
    route.fulfill({ body: 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nTest captions\n' }),
  )

  await page.goto('/#/channels')
  const monitorPage = context.waitForEvent('page')
  await page.getByRole('link', { name: /open live monitor/i }).click()
  const monitor = await monitorPage

  await expect(monitor).toHaveURL(/#\/live-monitor$/)
  await expect(monitor.getByRole('heading', { name: 'CivicCast live monitor' })).toBeVisible()
  for (const { channel_id } of channels) {
    const channel = monitor.getByRole('region', { name: channel_id })
    await expect(channel.getByRole('button', { name: 'Unmute ' + channel_id })).toBeVisible()
    await expect(channel.getByText('Test captions')).toBeVisible()
  }
})

test.describe('operator route table smoke coverage', () => {
  test.describe.configure({ mode: 'serial' })

  for (const viewport of [
    { label: 'desktop', width: 1280, height: 900 },
    { label: 'mobile', width: 390, height: 844 },
  ]) {
    for (const [routeId, routePath] of Object.entries(ROUTE_PATHS)) {
      test(`${routeId} renders ${routePath} on ${viewport.label} without falling through to not found`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        await page.goto(`/#${routePath}`)
        await expect(page.getByText('v1.0.0-rc.11')).toBeVisible()
        await expect(page.getByRole('main').first()).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)
      })
    }

    for (const [aliasPath, canonicalPath] of Object.entries(ROUTE_ALIASES)) {
      test(`alias ${aliasPath} redirects to ${canonicalPath} on ${viewport.label}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        await page.goto(`/#${aliasPath}`)
        await expect(page.getByText('v1.0.0-rc.11')).toBeVisible()
        await expect(page.getByRole('main').first()).toBeVisible()
        await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)
      })
    }
  }
})
