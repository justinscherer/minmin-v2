<script setup lang="ts">
/**
 * Top of the page: only the full Wikipedia logo — puzzle globe, wordmark and
 * tagline, in the language of the wiki being read (as its Vector 2022 header
 * shows it) — linking to the Main Page. Search lives in the floating bar at
 * the bottom of the viewport.
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { useWordmarkMainPageLink } from '@/composables/useWordmarkMainPageLink'
import type { Theme } from '@/theme'

import { chipMessages } from './chipI18n'
import { WIKI_LOGOS } from './wikiLogos'

const props = withDefaults(
  defineProps<{ theme?: Theme; lang?: string; dir?: 'ltr' | 'rtl' }>(),
  { theme: undefined, lang: 'en', dir: 'ltr' },
)

const messages = computed(() => chipMessages(props.lang))
const mainPageLink = useWordmarkMainPageLink()
const logo = computed(() => WIKI_LOGOS[props.lang] ?? WIKI_LOGOS.en)

/** Width/height attributes so the lockup lays out before the images load. */
function size(img: { width: number | null; height: number | null } | null) {
  return img ? { width: img.width ?? undefined, height: img.height ?? undefined } : {}
}
</script>

<template>
  <header class="logo-header" data-skin="mobile" :data-theme="props.theme" :lang="props.lang" :dir="props.dir">
    <RouterLink class="logo-header__home" :to="mainPageLink" :title="messages.mainPage">
      <img
        v-if="logo.icon"
        class="logo-header__icon"
        :src="logo.icon.src"
        alt=""
        aria-hidden="true"
        v-bind="size(logo.icon)"
      />
      <span class="logo-header__text">
        <img
          v-if="logo.wordmark"
          class="logo-header__wordmark"
          :src="logo.wordmark.src"
          :alt="logo.wordmark.alt || 'Wikipedia'"
          v-bind="size(logo.wordmark)"
        />
        <img
          v-if="logo.tagline"
          class="logo-header__tagline"
          :src="logo.tagline.src"
          :alt="logo.tagline.alt"
          v-bind="size(logo.tagline)"
        />
      </span>
    </RouterLink>
  </header>
</template>

<style scoped>
.logo-header {
  display: flex;
  padding: var(--spacing-150, 24px) var(--spacing-100, 16px) 0;
  background-color: var(--background-color-base, #fff);
}

/* Vector 2022's lockup: globe, then wordmark over tagline, 8px apart. */
.logo-header__home {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-50, 8px);
  color: inherit;
  text-decoration: none;
}

.logo-header__home:hover {
  text-decoration: none;
}

.logo-header__icon {
  display: block;
  flex-shrink: 0;
}

.logo-header__text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.logo-header__wordmark,
.logo-header__tagline {
  display: block;
}

/* Wordmark and tagline are black type on transparent — flip them for dark mode. */
.logo-header[data-theme='dark'] .logo-header__wordmark,
.logo-header[data-theme='dark'] .logo-header__tagline {
  filter: invert(1) hue-rotate(180deg);
}
</style>
