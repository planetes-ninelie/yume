import { nodes } from './data/story.ts'
import type { Progress } from './types.ts'

export const saveKey = 'yume.story.v1'
export const newProgress = (): Progress => ({ version: 1, node: 'first', answers: {} })

export function advance(progress: Progress, optionId?: string): Progress {
  const node = nodes[progress.node]
  if (node.kind === 'ending') return progress
  if (node.kind === 'choice') {
    const selected = node.options.find(option => option.id === optionId)
    if (!selected) return progress
    return { ...progress, node: selected.next, answers: { ...progress.answers, [node.decision]: selected.id } }
  }
  const link = node.next
  const next = typeof link === 'string' ? link : link?.routes[progress.answers[link.decision] ?? '']
  if (!next || !nodes[next]) throw new Error(`缺少后续节点 ${node.id}`)
  return { ...progress, node: next }
}

// Replay only the stored branch decisions to reject impossible or stale save positions.
export function restore(raw: string | null): Progress | null {
  if (!raw) return null
  try {
    const saved = JSON.parse(raw)
    if (saved?.version !== 1 || typeof saved.node !== 'string' || !nodes[saved.node] ||
      !saved.answers || typeof saved.answers !== 'object' || Array.isArray(saved.answers)) return null
    let current = newProgress()
    const seen = new Set<string>()
    while (!seen.has(current.node)) {
      if (current.node === saved.node) {
        return Object.keys(saved.answers).length === Object.keys(current.answers).length ? current : null
      }
      seen.add(current.node)
      const beat = nodes[current.node]
      current = advance(current, beat.kind === 'choice' ? saved.answers[beat.decision] : undefined)
    }
  } catch { /* Incompatible or incomplete save. */ }
  return null
}
