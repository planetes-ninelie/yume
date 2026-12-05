import { ref } from 'vue'
import type { StoryNode } from '../types.ts'
import { musicFor, voiceKey, type MusicCue } from '../data/sound.ts'

const settingsKey = 'yume.audio.v1'
const musicOn = ref(true)
const voiceOn = ref(true)
const available = typeof window.AudioContext === 'function'
try {
  const saved = JSON.parse(localStorage.getItem(settingsKey) ?? 'null')
  if (typeof saved?.music === 'boolean') musicOn.value = saved.music
  if (typeof saved?.voice === 'boolean') voiceOn.value = saved.voice
} catch { /* Audio settings can remain in memory. */ }

interface Track { source: AudioBufferSourceNode; gain: GainNode; cue: MusicCue }
let context: AudioContext | undefined
let musicBus: GainNode | undefined
let current: Track | undefined
let retiring: Track | undefined
let speech: AudioBufferSourceNode | undefined
let node: StoryNode | null = null
let desired: MusicCue = 'dream'
let musicRequest = 0
let voiceRequest = 0
let loadingMusic: MusicCue | undefined
let voiceStarted = false
let unlocked = false
const buffers = new Map<string, Promise<AudioBuffer>>()
const base = import.meta.env.BASE_URL + 'audio/'

function persist() {
  try { localStorage.setItem(settingsKey, JSON.stringify({ music: musicOn.value, voice: voiceOn.value })) }
  catch { /* The in-memory switches still work. */ }
}

function ramp(gain: GainNode, value: number, seconds: number) {
  if (!context) return
  gain.gain.cancelScheduledValues(context.currentTime)
  gain.gain.setValueAtTime(gain.gain.value, context.currentTime)
  gain.gain.linearRampToValueAtTime(value, context.currentTime + seconds)
}

function duck() {
  if (musicBus) ramp(musicBus, speech ? .11 : .32, .25)
}

function release(track: Track | undefined) {
  if (!track) return
  track.source.onended = null
  track.source.stop()
  track.source.disconnect()
  track.gain.disconnect()
}

function stopMusic() {
  musicRequest++
  loadingMusic = undefined
  release(current)
  release(retiring)
  current = retiring = undefined
}

function stopVoice() {
  voiceRequest++
  if (speech) {
    speech.onended = null
    speech.stop()
    speech.disconnect()
    speech = undefined
  }
  duck()
}

async function decode(path: string): Promise<AudioBuffer> {
  if (!context) throw new Error('Audio is locked')
  const existing = buffers.get(path)
  if (existing) return existing
  const activeContext = context
  const pending = fetch(base + path)
    .then(response => {
      if (!response.ok) throw new Error('Audio unavailable')
      return response.arrayBuffer()
    })
    .then(data => activeContext.decodeAudioData(data))
  buffers.set(path, pending)
  // Keep the current score and a few recent lines without retaining all chapters.
  while (buffers.size > 5) buffers.delete(buffers.keys().next().value!)
  try { return await pending }
  catch (error) {
    if (buffers.get(path) === pending) buffers.delete(path)
    throw error
  }
}

async function syncMusic() {
  if (!context || !unlocked || document.hidden || !musicOn.value) return
  if (current?.cue === desired || loadingMusic === desired) return
  const cue = desired
  const request = ++musicRequest
  loadingMusic = cue
  try {
    const buffer = await decode('music/' + cue + '.wav')
    if (request !== musicRequest || !musicOn.value || document.hidden || !context || !musicBus) return
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    source.connect(gain).connect(musicBus)
    gain.gain.value = 0
    release(retiring)
    retiring = current
    current = { source, gain, cue }
    if (retiring) {
      const old = retiring
      ramp(old.gain, 0, .6)
      old.source.onended = () => {
        old.source.disconnect()
        old.gain.disconnect()
        if (retiring === old) retiring = undefined
      }
      old.source.stop(context.currentTime + .65)
    }
    source.start()
    ramp(gain, 1, .6)
  } catch { /* A later user gesture retries a failed load. */ }
  finally {
    if (request === musicRequest) loadingMusic = undefined
  }
}

async function speak() {
  if (!context || !unlocked || document.hidden || !voiceOn.value || voiceStarted || node?.kind !== 'dialogue') return
  const request = ++voiceRequest
  voiceStarted = true
  const line = node
  try {
    const buffer = await decode('voice/' + voiceKey(line.actor, line.mood, line.text) + '.mp3')
    if (request !== voiceRequest || !voiceOn.value || document.hidden || !context) return
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    speech = source
    source.onended = () => {
      source.disconnect()
      if (speech === source) {
        speech = undefined
        duck()
      }
    }
    source.start()
    duck()
  } catch {
    if (request === voiceRequest) {
      voiceStarted = false
      duck()
    }
  }
}

function unlock() {
  if (!available) return
  if (!context) {
    context = new AudioContext()
    musicBus = context.createGain()
    musicBus.gain.value = .32
    musicBus.connect(context.destination)
  }
  unlocked = true
  void context.resume().then(() => {
    void syncMusic()
    void speak()
  }).catch(() => { /* Reading remains available if the device rejects playback. */ })
}

function setScene(value: StoryNode | null) {
  node = value
  stopVoice()
  voiceStarted = false
  const cue = musicFor(value)
  if (desired !== cue) {
    desired = cue
    musicRequest++
    loadingMusic = undefined
  }
  void syncMusic()
  void speak()
}

function toggleVoice() {
  voiceOn.value = !voiceOn.value
  persist()
  stopVoice()
  voiceStarted = false
  unlock()
}

function toggleMusic() {
  musicOn.value = !musicOn.value
  persist()
  if (!musicOn.value) stopMusic()
  unlock()
}

function visibility() {
  if (document.hidden) {
    stopVoice()
    voiceStarted = true
    musicRequest++
    loadingMusic = undefined
    void context?.suspend().catch(() => {})
  } else if (unlocked) {
    void context?.resume().then(() => { void syncMusic() }).catch(() => {})
  }
}

function mount() { document.addEventListener('visibilitychange', visibility) }
function dispose() {
  document.removeEventListener('visibilitychange', visibility)
  stopVoice()
  stopMusic()
  void context?.close().catch(() => {})
  context = undefined
  musicBus = undefined
  unlocked = false
  buffers.clear()
}

export function useStoryAudio() {
  return { musicOn, voiceOn, available, unlock, setScene, toggleVoice, toggleMusic, mount, dispose }
}
