import type { StoryNode } from '../types.ts'
import { first } from './chapters/one.ts'
import { second } from './chapters/two.ts'
import { third } from './chapters/three.ts'

export const nodes: Record<string, StoryNode> = Object.create(null)
for (const { id, beats, next, ...scene } of [...first, ...second, ...third]) {
  beats.forEach((beat, index) => {
    const key = index ? `${id}.${index}` : id
    if (nodes[key]) throw new Error(`重复节点 ${key}`)
    nodes[key] = {
      ...scene,
      ...(typeof beat === 'string' ? { kind: 'narration', text: beat } : beat),
      id: key,
      next: index + 1 < beats.length ? `${id}.${index + 1}` : next,
    }
  })
}
