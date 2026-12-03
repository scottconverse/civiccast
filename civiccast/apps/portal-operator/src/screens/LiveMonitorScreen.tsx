// SPDX-License-Identifier: Apache-2.0
// Copyright (c) The CivicCast Authors
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'

type Channel = { channel_id: string; branding: { display_name: string } }
type Now = { state: string; current_source_label: string | null }

function captionLines(vtt: string): string[] {
  return vtt.split(/\r?\n\s*\r?\n/).filter((block) => block.includes('-->'))
    .map((block) => {
      const lines = block.split(/\r?\n/)
      return lines.slice(lines.findIndex((line) => line.includes('-->')) + 1).join(' ').replace(/<[^>]*>/g, '').trim()
    }).filter(Boolean).slice(-3)
}

function ChannelMonitor({ channel }: { channel: Channel }) {
  const name = channel.branding?.display_name || channel.channel_id
  const video = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [volume, setVolume] = useState(5)
  const [captions, setCaptions] = useState(true)
  const [captionText, setCaptionText] = useState<string[]>([])
  const [captionMessage, setCaptionMessage] = useState('Waiting for captions…')
  const [status, setStatus] = useState('Checking channel…')
  const [playback, setPlayback] = useState('Connecting video…')
  const [needsPlay, setNeedsPlay] = useState(false)
  const [sourceRevision, setSourceRevision] = useState(0)
  const previousState = useRef<string | null>(null)
  const id = encodeURIComponent(channel.channel_id)

  useEffect(() => {
    if (video.current) { video.current.volume = volume / 10; video.current.muted = muted }
  }, [muted, volume])

  useEffect(() => {
    const element = video.current
    if (!element) return
    let stopped = false
    let player: Hls | undefined
    let retry: number | undefined
    let lastTime = element.currentTime
    let lastProgressAt = Date.now()
    const source = `/media/live/${id}/playlist.m3u8`
    function connect() {
      if (stopped || !element) return
      player?.destroy()
      player = undefined
      lastTime = element.currentTime
      lastProgressAt = Date.now()
      setPlayback('Connecting video…')
      if (Hls.isSupported()) {
        player = new Hls()
        player.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal || stopped) return
          setPlayback('Video unavailable; retrying…')
          player?.destroy(); player = undefined
          retry = window.setTimeout(connect, 5000)
        })
        player.loadSource(source)
        player.attachMedia(element)
      } else if (element.canPlayType('application/vnd.apple.mpegurl')) {
        element.src = source
      } else {
        setPlayback('This browser cannot play the live video.')
      }
    }
    const playing = () => { setPlayback('Live video'); setNeedsPlay(false) }
    const waiting = () => setPlayback('Waiting for video…')
    const error = () => {
      if (!stopped && !Hls.isSupported()) { setPlayback('Video unavailable; retrying…'); retry = window.setTimeout(connect, 5000) }
    }
    element.addEventListener('playing', playing)
    element.addEventListener('waiting', waiting)
    element.addEventListener('error', error)
    connect()
    // A browser may decline or pause an autoplay even after media has loaded.
    // Keep retrying and provide a user-gesture fallback for that channel.
    const resume = window.setInterval(() => {
      if (element.paused && element.readyState >= 2) {
        void element.play().catch(() => { if (!stopped) { setNeedsPlay(true); setPlayback('Video paused — select Play video.') } })
      }
    }, 5000)
    // A player can report "playing" while the picture is frozen: hls.js may
    // report only a non-fatal stall, and the live edge can drift away without
    // an error. Watch the media clock and reconnect when it stops advancing.
    const watchdog = window.setInterval(() => {
      if (stopped) return
      const now = Date.now()
      const edge = player?.liveSyncPosition
      if (typeof edge === 'number' && !element.paused && edge - element.currentTime > 30) {
        try { element.currentTime = edge } catch { /* the player will reconnect if it cannot seek */ }
        lastTime = edge
        lastProgressAt = now
        return
      }
      if (element.currentTime - lastTime >= 0.5) { lastTime = element.currentTime; lastProgressAt = now; return }
      if (element.paused) { lastTime = element.currentTime; lastProgressAt = now; return }
      if (now - lastProgressAt >= 15000) {
        connect()
        setPlayback('Video stalled; reconnecting…')
      }
    }, 5000)
    return () => {
      stopped = true; window.clearTimeout(retry); window.clearInterval(resume); window.clearInterval(watchdog); player?.destroy()
      element.removeEventListener('playing', playing); element.removeEventListener('waiting', waiting); element.removeEventListener('error', error)
      element.removeAttribute('src'); element.load()
    }
  }, [id, sourceRevision])

  useEffect(() => {
    let stopped = false
    function updateState(state: string, label: string) {
      if (previousState.current !== null && previousState.current !== state) setSourceRevision((value) => value + 1)
      previousState.current = state
      setStatus(label)
    }
    async function refresh() {
      try {
        const response = await fetch(`/api/public/egress/channels/${id}/now`, { cache: 'no-store' })
        if (response.status === 404) { if (!stopped) updateState('OFFLINE', 'Channel offline'); return }
        if (!response.ok) throw new Error('unavailable')
        const data = await response.json() as Now
        if (!stopped) updateState(data.state, `${data.state.replaceAll('_', ' ')}${data.current_source_label ? ` · ${data.current_source_label}` : ''}`)
      } catch { if (!stopped) setStatus('Channel status unavailable') }
    }
    void refresh()
    const timer = window.setInterval(() => { void refresh() }, 5000)
    return () => { stopped = true; window.clearInterval(timer) }
  }, [id])

  useEffect(() => {
    if (!captions) return
    let stopped = false
    let running = false
    let previous: string | null = null
    let changedAt = Date.now()
    async function refresh() {
      if (running) return
      running = true
      try {
        const response = await fetch(`/api/public/channels/${id}/captions.vtt`, { cache: 'no-store' })
        if (!response.ok) throw new Error('unavailable')
        const text = await response.text()
        if (stopped) return
        if (previous !== text) { previous = text; changedAt = Date.now() }
        const lines = captionLines(text)
        if (Date.now() - changedAt > 30000) { setCaptionText([]); setCaptionMessage('No new captions in 30 seconds.') }
        else { setCaptionText(lines); setCaptionMessage(lines.length ? '' : 'Waiting for captions…') }
      } catch { if (!stopped) { setCaptionText([]); setCaptionMessage('Captions unavailable; retrying…') } }
      finally { running = false }
    }
    void refresh()
    const timer = window.setInterval(() => { void refresh() }, 2000)
    return () => { stopped = true; window.clearInterval(timer) }
  }, [captions, id])

  return <section aria-label={name} style={{ minWidth: 0, background: '#222', padding: 12, borderRadius: 8 }}>
    <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{name}</h2>
    <div style={{ minHeight: 22 }}>{status}</div>
    <div style={{ background: '#000', aspectRatio: '16 / 9' }}>
      <video ref={video} aria-label={`${name} live video`} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
    {captions && <div aria-label={`${name} captions`} style={{ minHeight: 64, padding: '6px 8px', background: '#000', textAlign: 'center', color: 'white' }}>
      {captionText.map((line, index) => <div key={`${index}-${line}`}>{line}</div>)}
    </div>}
    <div role="status" style={{ minHeight: 22 }}>{playback}{captions && captionMessage ? ` · ${captionMessage}` : ''}</div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      {needsPlay && <button type="button" onClick={() => { void video.current?.play() }}>Play video</button>}
      <button type="button" aria-label={`${muted ? 'Unmute' : 'Mute'} ${name}`} onClick={() => setMuted(!muted)}>{muted ? 'Unmute' : 'Mute'}</button>
      <label>Volume <input aria-label={`${name} volume`} type="range" min="0" max="10" step="1" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /> {volume}/10</label>
      <button type="button" aria-label={`${captions ? 'Turn off' : 'Turn on'} ${name} captions`} aria-pressed={captions} onClick={() => setCaptions(!captions)}>Captions {captions ? 'on' : 'off'}</button>
    </div>
  </section>
}

export function LiveMonitorScreen() {
  const [channels, setChannels] = useState<Channel[] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let stopped = false
    async function refresh() {
      try {
        const response = await fetch('/api/public/app/config', { cache: 'no-store' })
        if (!response.ok) throw new Error('unavailable')
        const data = await response.json() as { channels: Channel[] }
        if (!Array.isArray(data.channels)) throw new Error('invalid')
        if (!stopped) { setChannels(data.channels); setError(false) }
      } catch { if (!stopped) setError(true) }
    }
    void refresh()
    const timer = window.setInterval(() => { void refresh() }, 30000)
    return () => { stopped = true; window.clearInterval(timer) }
  }, [])
  return <main style={{ minHeight: '100vh', background: '#111', color: 'white', padding: 16 }}>
    <h1 style={{ margin: '0 0 6px', fontSize: 24 }}>CivicCast live monitor</h1>
    <p style={{ margin: '0 0 12px' }}>Audio starts muted. Captions show the latest available text and may not match the video timing.</p>
    {error && <p role="alert">Station configuration unavailable; retrying…</p>}
    {!channels && !error && <p role="status">Loading channels…</p>}
    {channels?.length === 0 && <p>No channels configured.</p>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12 }}>
      {channels?.map((channel) => <ChannelMonitor key={channel.channel_id} channel={channel} />)}
    </div>
  </main>
}
