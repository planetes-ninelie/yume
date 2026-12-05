import { nodes } from '../../src/views/story/data/story.ts'
import { speechText, voiceKey } from '../../src/views/story/data/sound.ts'

const lines = new Map()
for (const node of Object.values(nodes)) {
  if (node.kind !== 'dialogue') continue
  const key = voiceKey(node.actor, node.mood, node.text)
  const line = { key, actor: node.actor, mood: node.mood, text: speechText(node.text) }
  if (lines.has(key) && JSON.stringify(lines.get(key)) !== JSON.stringify(line)) {
    throw new Error('配音编号冲突 ' + key)
  }
  lines.set(key, line)
}
console.log(JSON.stringify([...lines.values()]))
