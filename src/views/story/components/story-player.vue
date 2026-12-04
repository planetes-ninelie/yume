<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { cast, chapters, numerals, places } from '../data/media'
import { useStory } from '../composables/use-story'

const { node, currentText, visibleText, typing, next, choose } = useStory()
const art = `${import.meta.env.BASE_URL}art/`
const dialogue = computed(() => node.value.kind === 'dialogue' ? node.value : null)
const self = computed(() => dialogue.value?.actor === 'princess' || dialogue.value?.actor === 'student')
const name = computed(() => dialogue.value ? dialogue.value.name ?? cast[dialogue.value.actor].name : '')
const portrait = computed(() => dialogue.value ? `${art}portraits/${dialogue.value.actor}-${dialogue.value.mood}.webp` : '')
const canAdvance = computed(() => node.value.kind !== 'choice' && node.value.kind !== 'ending')
function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (!canAdvance.value || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowRight' || (['Enter', ' '].includes(event.key) && !target.closest('button,a'))) {
    event.preventDefault()
    next()
  }
}
watch(() => dialogue.value?.actor, actor => {
  if (!actor) return
  for (let mood = 0; mood < cast[actor].moods.length; mood++) {
    const img = new Image()
    img.src = `${art}portraits/${actor}-${mood}.webp`
  }
}, { immediate: true })
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="player" :data-kind="node.kind" :data-node="node.id" aria-label="故事舞台">
    <img class="setting" :src="art + 'scenes/' + node.place + '.webp'" :alt="places[node.place]" />
    <header class="play-header">
      <RouterLink class="back" to="/" aria-label="返回封面"><span aria-hidden="true">‹</span></RouterLink>
      <div class="chapter-label"><small>第{{ numerals[node.chapter - 1] }}章</small><b>{{ chapters[node.chapter - 1] }}</b></div>
      <span class="place">{{ places[node.place] }}</span>
    </header>
    <img v-if="dialogue && !self" class="actor" :src="portrait" :alt="name" />
    <button v-if="canAdvance" class="advance-layer" :aria-label="typing ? '显示完整句子' : '继续剧情'" @click="next"></button>
    <div v-if="node.kind === 'scene'" class="silent-scene">
      <span class="scene-rule"></span><p>{{ node.section }}</p><small>轻触继续</small>
    </div>
    <div v-else-if="dialogue" class="dialogue" :class="{ self }">
      <div v-if="self" class="avatar-frame"><img class="avatar" :src="portrait" :alt="name" /></div>
      <div class="speech"><b>{{ name }}</b><p aria-hidden="true">{{ visibleText }}</p></div>
      <span class="advance-cue" aria-hidden="true">⌄</span>
    </div>
    <div v-else-if="node.kind === 'narration'" class="narration">
      <div class="narration-line" aria-hidden="true"></div>
      <p aria-hidden="true">{{ visibleText }}</p><span class="advance-cue" aria-hidden="true">⌄</span>
    </div>
    <div v-else-if="node.kind === 'choice'" class="choices">
      <p>{{ node.text }}</p>
      <button v-for="option in node.options" :key="option.id" @click="choose(option.id)"><span class="choice-mark" aria-hidden="true">◇</span>{{ option.text }}<span class="option-arrow" aria-hidden="true">›</span></button>
    </div>
    <div v-else-if="node.kind === 'ending'" class="ending">
      <span class="end-flower" aria-hidden="true">✿</span><p>第三章 · 灯下疑城</p><h2>未完待续</h2>
      <RouterLink class="end-link" to="/">返回封面</RouterLink>
    </div>
    <span v-if="dialogue || node.kind === 'narration'" class="sr-only" aria-live="polite" aria-atomic="true">{{ name }} {{ currentText }}</span>
  </section>
</template>
