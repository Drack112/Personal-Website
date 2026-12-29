import { createRouter, createWebHistory } from 'vue-router'

import type { Hint } from '@/components/layout/ControlHints.vue'
import MenuView from '@/features/menu/MenuView.vue'
import { hasBooted } from '@/lib/boot'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    accent?: string
    hints?: Hint[]
  }
}

const back: Hint = { button: '○', key: 'Esc', label: 'Back' }
const enter: Hint = { button: '✕', key: 'Enter', label: 'Select' }

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'boot',
      component: () => import('@/features/boot/BootView.vue'),
      meta: { title: 'BOOT' },
      beforeEnter: () => (hasBooted() ? '/menu' : true),
    },
    {
      path: '/menu',
      name: 'menu',
      component: MenuView,
      meta: {
        title: 'MAIN MENU',
        accent: 'var(--lime)',
        hints: [{ button: '□', key: '`', label: 'Terminal' }, { button: '△', key: '↑↓', label: 'Move' }, enter],
      },
    },
    {
      path: '/memory-card/:slot?',
      name: 'memory-card',
      component: () => import('@/features/memory-card/MemoryCardView.vue'),
      meta: {
        title: 'MEMORY CARD',
        accent: 'var(--lime)',
        hints: [
          { button: '□', key: 'Tab', label: 'Switch card' },
          { button: '△', key: '←↑→↓', label: 'Move' },
          { ...enter, label: 'Load save' },
          back,
        ],
      },
    },
    {
      path: '/system/:tab?',
      name: 'system',
      component: () => import('@/features/system/SystemView.vue'),
      meta: { title: 'SYSTEM CONFIGURATION', accent: 'var(--gold)', hints: [{ button: '□', key: '1-4', label: 'Tabs' }, back] },
    },
    {
      path: '/music',
      name: 'music',
      component: () => import('@/features/music/MusicView.vue'),
      meta: { title: 'MUSIC', accent: 'var(--orange)', hints: [back] },
    },
    {
      path: '/video/:cat?',
      name: 'video',
      component: () => import('@/features/video/VideoView.vue'),
      meta: {
        title: 'VIDEO',
        accent: 'var(--cream)',
        hints: [
          { button: '□', key: '↑↓', label: 'Category' },
          { button: '△', key: '←→', label: 'Episode' },
          { button: '✕', key: 'P', label: 'Power' },
          back,
        ],
      },
    },
    { path: '/:pathMatch(.*)*', redirect: '/menu' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
