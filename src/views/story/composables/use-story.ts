import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { advance, newProgress, restore, saveKey } from '../session.ts'
import { nodes } from '../data/story.ts'
import type { Progress } from '../types.ts'

const progress = shallowRef<Progress | null>(null)
try { progress.value = restore(window.localStorage.getItem(saveKey)) } catch { /* Session-only play. */ }

function save(value: Progress) {
  progress.value = value
  try { window.localStorage.setItem(saveKey, JSON.stringify(value)) } catch { /* Memory still holds current progress. */ }
}

export const savedGame = computed(() => progress.value)
export function newGame() { save(newProgress()) }

export function useStory() {
  const resumed = !!progress.value
  if (!resumed) newGame()
  const node = computed(() => nodes[progress.value!.node])
  const currentText = computed(() => 'text' in node.value ? node.value.text : '')
  const visible = ref(resumed ? currentText.value.length : 0)
  const typing = computed(() => visible.value < currentText.value.length)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer: number | undefined

  function reveal() {
    window.clearTimeout(timer)
    visible.value = currentText.value.length
  }
  function type() {
    window.clearTimeout(timer)
    if (motion.matches || node.value.kind === 'choice') return reveal()
    if (document.hidden || !typing.value) return
    timer = window.setTimeout(() => { visible.value++; type() }, 28)
  }
  function next() {
    if (typing.value) return reveal()
    if (node.value.kind === 'choice' || node.value.kind === 'ending') return
    save(advance(progress.value!))
  }
  function choose(option: string) {
    if (node.value.kind === 'choice') save(advance(progress.value!, option))
  }
  watch(node, () => { visible.value = 0; type() }, { flush: 'sync' })
  onMounted(() => {
    type()
    document.addEventListener('visibilitychange', type)
    motion.addEventListener('change', type)
  })
  onBeforeUnmount(() => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', type)
    motion.removeEventListener('change', type)
  })
  return { node, currentText, typing, visibleText: computed(() => currentText.value.slice(0, visible.value)), next, choose }
}
