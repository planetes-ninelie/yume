import type { MusicCue } from './data/sound.ts'
import type { Actor, Place } from './data/media.ts'

export interface Option { id: string; text: string; next: string }
export type Decision = 'dream' | 'garden' | 'confide' | 'night'
export type Answers = Partial<Record<Decision, string>>
export type Link = string | { decision: Decision; routes: Record<string, string> }
export type Beat =
  | { kind: 'scene' }
  | { kind: 'narration'; text: string }
  | { kind: 'dialogue'; actor: Actor; mood: 0 | 1 | 2; text: string; name?: string }
  | { kind: 'choice'; decision: Decision; text: string; options: readonly Option[] }
  | { kind: 'ending' }

export interface Passage {
  id: string
  chapter: 1 | 2 | 3
  section: string
  place: Place
  musicCue?: MusicCue
  beats: (Beat | string)[]
  next?: Link
}
export type StoryNode = Beat & Omit<Passage, 'beats'>
export type Progress = { version: 1; node: string; answers: Answers }

export function say(actor: Actor, mood: 0 | 1 | 2, text: string, name?: string): Beat {
  return { kind: 'dialogue', actor, mood, text, name }
}
