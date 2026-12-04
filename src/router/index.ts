import { createRouter, createWebHashHistory } from 'vue-router'
import Title from '../views/story/title.vue'
import Play from '../views/story/play.vue'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'title', component: Title },
    { path: '/play', name: 'play', component: Play },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
