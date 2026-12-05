<script setup lang="ts">
defineProps<{
  name: 'voice' | 'music' | 'back' | 'next' | 'close' | 'flower' | 'sparkle' | 'diamond'
  muted?: boolean
}>()
</script>

<template>
  <svg class="story-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'voice'">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path v-if="!muted" d="M15 8.5a5 5 0 0 1 0 7M18 5a10 10 0 0 1 0 14" />
    </g>
    <g v-else-if="name === 'music'">
      <path d="M9 17.5V6l11-3v11.5M9 9l11-3" />
      <ellipse cx="6" cy="18" rx="3" ry="2.5" />
      <ellipse cx="17" cy="15" rx="3" ry="2.5" />
    </g>
    <path v-else-if="name === 'back'" d="m14.5 5-7 7 7 7" />
    <path v-else-if="name === 'next'" d="m9.5 5 7 7-7 7" />
    <path v-else-if="name === 'close'" d="m6 6 12 12M18 6 6 18" />
    <g v-else-if="name === 'flower'" stroke-width="1.1">
      <ellipse v-for="angle in [0, 72, 144, 216, 288]" :key="angle" cx="12" cy="7.2" rx="3.5" ry="5.3" :transform="`rotate(${angle} 12 12)`" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </g>
    <path v-else-if="name === 'sparkle'" d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" />
    <path v-else-if="name === 'diamond'" d="m12 4 6 8-6 8-6-8Z" />
    <path v-if="muted" d="m3 3 18 18" stroke-width="1.8" />
  </svg>
</template>
