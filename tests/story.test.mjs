import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { nodes } from '../src/views/story/data/story.ts'
import { cast } from '../src/views/story/data/media.ts'
import { advance, newProgress, restore } from '../src/views/story/session.ts'

test('all sixteen paths reach the final chapter and receive their own callbacks', () => {
  const visited = new Set()
  let paths = 0
  for (const dream of ['bell', 'route'])
    for (const garden of ['flower', 'north'])
      for (const confide of ['map', 'register'])
        for (const night of ['people', 'letter']) {
          const choices = { dream, garden, confide, night }
          let progress = newProgress()
          const path = new Set()
          while (true) {
            assert.ok(!path.has(progress.node), 'cycle at ' + progress.node)
            path.add(progress.node)
            visited.add(progress.node)
            const node = nodes[progress.node]
            assert.deepEqual(restore(JSON.stringify(progress)), progress)
            if (node.kind === 'ending') break
            if (node.kind === 'choice') assert.equal(advance(progress), progress)
            progress = advance(progress, choices[node.decision])
          }
          assert.deepEqual(progress.answers, choices)
          assert.equal(nodes[progress.node].chapter, 3)
          for (const [flag, a, b] of [
            [dream === 'bell', 'recall-bell', 'recall-route'],
            [garden === 'flower', 'kept-petal', 'kept-chestnut'],
            [confide === 'map', 'map-aid', 'register-aid'],
            [confide === 'map', 'goodnight-prince', 'goodnight-maid'],
            [night === 'people', 'report-witness', 'report-seal'],
          ]) {
            assert.ok(path.has(flag ? a : b))
            assert.ok(!path.has(flag ? b : a))
          }
          paths++
        }
  assert.equal(paths, 16)
  assert.equal(visited.size, Object.keys(nodes).length)
})

test('invalid, stale and contradictory save data is discarded', () => {
  for (const raw of [null, '', '{broken', 'null', '{"node":"first"}', '{"version":2,"node":"first","answers":{}}']) {
    assert.equal(restore(raw), null)
  }
  for (const [node, answers] of [
    ['missing', {}], ['first', { dream: 'bell' }], ['direction', { dream: 'bell' }],
    ['promise', { dream: 'unknown' }], ['morning', {}], ['first', []],
  ]) assert.equal(restore(JSON.stringify({ version: 1, node, answers })), null)
})

test('assets and chapter text resolve for every scripted beat', () => {
  const all = Object.values(nodes)
  for (const node of all) {
    assert.ok(existsSync(new URL('../public/art/scenes/' + node.place + '.webp', import.meta.url)))
    if (node.kind === 'dialogue') {
      assert.ok(cast[node.actor].moods[node.mood])
      assert.ok(existsSync(new URL(`../public/art/portraits/${node.actor}-${node.mood}.webp`, import.meta.url)))
    }
    assert.doesNotMatch(JSON.stringify(node), /元纵|张扬是尉迟纵|尉迟纵字张扬|字为张扬/)
  }
  assert.equal(all.filter(n => n.kind === 'choice').length, 4)
  assert.equal(all.filter(n => n.kind === 'ending').length, 1)
  assert.deepEqual([...new Set(all.map(n => n.chapter))], [1, 2, 3])
})
