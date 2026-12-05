<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { useStoryAudio } from './views/story/composables/use-story-audio'
const audio = useStoryAudio()
onMounted(audio.mount)
onBeforeUnmount(audio.dispose)
</script>

<template>
  <main class="book">
    <div class="stage"><RouterView /></div>
  </main>
</template>
