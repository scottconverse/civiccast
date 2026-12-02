import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { LiveMonitorScreen } from './LiveMonitorScreen'

const hlsMock = vi.hoisted(() => ({ created: 0, destroyed: 0 }))
vi.mock('hls.js', () => ({ default: class {
  static isSupported() { return true }
  static Events = { ERROR: 'error' }
  constructor() { hlsMock.created++ }
  on() {} loadSource() {} attachMedia() {} destroy() { hlsMock.destroyed++ }
} }))

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); hlsMock.created = 0; hlsMock.destroyed = 0 })

it('shows every channel with independent audio and caption controls', async () => {
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.endsWith('/config')) return new Response(JSON.stringify({ channels: ['public', 'education', 'government'].map((id) => ({ channel_id: id, branding: { display_name: id } })) }))
    if (url.endsWith('.vtt')) return new Response('WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nLive words\n')
    return new Response(JSON.stringify({ state: 'ON_AIR', current_source_label: 'Program' }))
  }))
  render(<LiveMonitorScreen />)
  const publicChannel = await screen.findByRole('region', { name: 'public' })
  const education = screen.getByRole('region', { name: 'education' })
  const government = screen.getByRole('region', { name: 'government' })
  expect(within(government).getByLabelText('government live video')).toBeTruthy()
  expect(await within(publicChannel).findByText('Live words')).toBeTruthy()
  const firstVideo = within(publicChannel).getByLabelText('public live video') as HTMLVideoElement
  const secondVideo = within(education).getByLabelText('education live video') as HTMLVideoElement
  expect(firstVideo.muted && secondVideo.muted).toBe(true)
  fireEvent.click(within(publicChannel).getByRole('button', { name: 'Unmute public' }))
  fireEvent.change(within(publicChannel).getByLabelText('public volume'), { target: { value: '8' } })
  expect(firstVideo.muted).toBe(false)
  expect(firstVideo.volume).toBe(0.8)
  expect(secondVideo.muted).toBe(true)
  expect(secondVideo.volume).toBe(0.5)
  fireEvent.click(within(publicChannel).getByRole('button', { name: 'Turn off public captions' }))
  expect(within(publicChannel).queryByLabelText('public captions')).toBeNull()
  expect(within(education).getByLabelText('education captions')).toBeTruthy()
})

it('shows a clear error when the station configuration is unavailable', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })))
  render(<LiveMonitorScreen />)
  expect((await screen.findByRole('alert')).textContent).toContain('unavailable')
})

it('reconnects a player when its channel switches from slate to program', async () => {
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  let state = 'FALLBACK_SLATE'
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.endsWith('/config')) return new Response(JSON.stringify({ channels: [{ channel_id: 'public', branding: { display_name: 'public' } }] }))
    if (url.endsWith('.vtt')) return new Response('WEBVTT\n')
    return new Response(JSON.stringify({ state, current_source_label: 'Program' }))
  }))
  render(<LiveMonitorScreen />)
  expect(await screen.findByText(/FALLBACK SLATE/)).toBeTruthy()
  expect(hlsMock.created).toBe(1)
  state = 'ON_AIR'
  await waitFor(() => expect(hlsMock.created).toBe(2), { timeout: 7000 })
  expect(hlsMock.destroyed).toBe(1)
  expect(screen.getByText(/ON AIR/)).toBeTruthy()
}, 10000)
