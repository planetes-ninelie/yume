<script setup lang="ts">
import { useStoryAudio } from '../composables/use-story-audio'
import StoryIcon from './story-icon.vue'
const { musicOn, voiceOn, available, toggleMusic, toggleVoice } = useStoryAudio()
</script>

<template>
  <div class="audio-controls" aria-label="声音设置" data-audio-control>
    <button type="button" aria-label="配音" :aria-pressed="voiceOn" :disabled="!available" :title="voiceOn ? '关闭配音' : '开启配音'" @click.stop="toggleVoice"><StoryIcon name="voice" :muted="!voiceOn" /></button>
    <button type="button" aria-label="音乐" :aria-pressed="musicOn" :disabled="!available" :title="musicOn ? '关闭音乐' : '开启音乐'" @click.stop="toggleMusic"><StoryIcon name="music" :muted="!musicOn" /></button>
  </div>
</template>
