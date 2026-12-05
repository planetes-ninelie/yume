import type { Actor, Place } from './media.ts'
import type { StoryNode } from '../types.ts'

export const musicTracks = {
  dream: '梦亦妄生',
  siege: '扬枝烽烟',
  campus: '晚修之后',
  palace: '掌心玉露',
  garden: '半朵舜华',
  night: '西门灯影',
} as const
export type MusicCue = keyof typeof musicTracks

const sceneMusic: Record<Place, MusicCue> = {
  gate: 'siege', tunnel: 'siege', dorm: 'campus', school: 'campus',
  palace: 'palace', study: 'palace', garden: 'garden', west: 'night',
}

export function musicFor(node: StoryNode | null): MusicCue {
  if (!node || node.kind === 'ending') return 'dream'
  return node.musicCue ?? sceneMusic[node.place]
}

// The same normalization is used by the offline renderer and the browser.
export function speechText(text: string): string {
  return text.replace(/尉迟/g, '玉迟').replace(/琇坤/g, '秀坤')
    .replace(/舜华/g, '舜花').replace(/婢子/g, '碧子').trim()
}

export function voiceKey(actor: Actor, mood: number, text: string): string {
  let hash = 2166136261
  for (const character of 'voice-v1/' + actor + '/' + mood + '/' + speechText(text)) {
    hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}
