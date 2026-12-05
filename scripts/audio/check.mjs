import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { nodes } from '../../src/views/story/data/story.ts'
import { musicTracks, musicFor, voiceKey } from '../../src/views/story/data/sound.ts'

const root = new URL('../../public/audio/', import.meta.url)
const clips = new Set()
for (const node of Object.values(nodes)) {
  assert.ok(musicFor(node) in musicTracks, 'Unknown music at ' + node.id)
  if (node.kind !== 'dialogue') continue
  const key = voiceKey(node.actor, node.mood, node.text)
  assert.ok(statSync(new URL('voice/' + key + '.mp3', root)).size > 1000, 'Empty voice ' + key)
  clips.add(key)
}
for (const name of Object.keys(musicTracks)) {
  const wav = readFileSync(new URL('music/' + name + '.wav', root))
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE')
  assert.ok(wav.length > 32000 * 4 * 40, 'Music too short ' + name)
}
console.log(clips.size + ' dialogue clips and ' + Object.keys(musicTracks).length + ' music tracks verified')
