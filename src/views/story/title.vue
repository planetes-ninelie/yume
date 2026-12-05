<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { chapters, numerals } from './data/media'
import { nodes } from './data/story'
import { newGame, savedGame } from './composables/use-story'

import AudioControls from './components/audio-controls.vue'
import StoryIcon from './components/story-icon.vue'
import { useStoryAudio } from './composables/use-story-audio'

const audio = useStoryAudio()
onMounted(() => audio.setScene(null))
const router = useRouter()
const sheet = ref<HTMLDialogElement>()
const panel = ref<'chapters' | 'restart'>('chapters')
const savedChapter = computed(() => savedGame.value ? nodes[savedGame.value.node].chapter : 1)
const summaries = ['梦起古城，一声马嘶惊破晚修后的好眠。', '朝华苑里再逢故人，一封门帖打破了平静。', '西门灯影浮动，我终于走进梦里的那条街。']
function openPanel(view: typeof panel.value) {
  panel.value = view
  sheet.value?.showModal()
}
function enter() {
  audio.unlock()
  if (savedGame.value) router.push('/play')
  else start()
}
function start() {
  audio.unlock()
  newGame()
  sheet.value?.close()
  router.push('/play')
}
</script>

<template>
  <section class="cover" @click.capture="audio.unlock" aria-label="梦亦妄生标题页">
    <AudioControls class="cover-audio" />
    <div class="cover-rule" aria-hidden="true"></div>
    <div class="inscription">
      <h1 aria-label="梦亦妄生"><span>梦亦</span><span>妄生</span></h1>
      <span class="seal" aria-hidden="true"><StoryIcon name="flower" /></span>
    </div>
    <div class="cover-menu">
      <p class="chapter-preview"><i></i> 第{{ numerals[savedChapter - 1] }}章 <span>·</span> {{ chapters[savedChapter - 1] }} <i></i></p>
      <button class="enter" @click="enter">
        <StoryIcon class="ornament" name="sparkle" />{{ savedGame ? '继续入梦' : '开始入梦' }}<StoryIcon class="ornament" name="sparkle" />
      </button>
      <div class="menu-links">
        <button @click="openPanel('chapters')">篇章目录</button>
        <template v-if="savedGame"><span aria-hidden="true">·</span><button @click="openPanel('restart')">重新开始</button></template>
      </div>
    </div>
    <dialog ref="sheet" class="sheet" @click="($event.target === sheet) && sheet?.close()">
      <div class="sheet-body">
        <button class="sheet-close" aria-label="关闭" @click="sheet?.close()"><StoryIcon name="close" /></button>
        <template v-if="panel === 'chapters'">
          <h2>篇章目录</h2>
          <ol class="contents">
            <li v-for="(chapter, i) in chapters" :key="chapter">
              <small>第{{ numerals[i] }}章</small><strong>{{ chapter }}</strong><p>{{ summaries[i] }}</p>
            </li>
          </ol>
          <button class="sheet-action" @click="sheet?.close()">返回封面</button>
        </template>
        <template v-else>
          <h2>重新入梦？</h2>
          <p>从第一章开始，本次进度和选择将被替换。</p>
          <div class="sheet-actions"><button @click="sheet?.close()">保留进度</button><button class="sheet-action" @click="start">重新开始</button></div>
        </template>
      </div>
    </dialog>
  </section>
</template>
