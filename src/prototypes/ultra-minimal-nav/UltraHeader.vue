<script setup lang="ts">
/**
 * Ultra-minimal header (Figma "min min rev 6"): just a full-width search field
 * with the Wikipedia "W" as its icon. Tapping it opens Minerva's full-screen
 * search overlay for the wiki being read.
 */
import { computed, ref } from 'vue'
import { CdxSearchInput } from '@wikimedia/codex'
import { cdxIconLogoWikipedia } from '@wikimedia/codex-icons'

import MobileSearchOverlay from '@/components/search/MobileSearchOverlay.vue'
import type { Theme } from '@/theme'

import { chipMessages } from './chipI18n'

const props = withDefaults(
  defineProps<{ theme?: Theme; lang?: string; dir?: 'ltr' | 'rtl' }>(),
  { theme: undefined, lang: 'en', dir: 'ltr' },
)

const messages = computed(() => chipMessages(props.lang))
const searchOpen = ref(false)

function openSearch(event?: Event): void {
  ;(event?.target as HTMLElement | undefined)?.blur?.()
  searchOpen.value = true
}
</script>

<template>
  <header class="ultra-header" data-skin="mobile" :data-theme="props.theme">
    <div class="ultra-header__search" :lang="props.lang" :dir="props.dir" @click="openSearch">
      <CdxSearchInput
        model-value=""
        :start-icon="cdxIconLogoWikipedia"
        :placeholder="messages.searchOverlayPlaceholder"
        :aria-label="messages.searchOverlayPlaceholder"
        @focus="openSearch"
        @keydown.enter.prevent="openSearch"
      />
    </div>
  </header>

  <MobileSearchOverlay
    v-if="searchOpen"
    :theme="props.theme"
    :lang="props.lang"
    :dir="props.dir"
    :placeholder="messages.searchOverlayPlaceholder"
    @close="searchOpen = false"
  />
</template>

<style scoped>
/* Figma rev 6: 25px above the field, 16px sides, no bar or border. */
.ultra-header {
  padding: var(--spacing-150, 24px) var(--spacing-100, 16px) 0;
  background-color: var(--background-color-base, #fff);
}

.ultra-header__search :deep(.cdx-text-input__input) {
  border-color: var(--border-color-muted, #dadde3);
  border-radius: 4px;
  background-color: var(--background-color-base, #fff);
  cursor: text;
}

/* The W is the brand mark here, so give it full text colour. */
.ultra-header__search :deep(.cdx-text-input__start-icon) {
  color: var(--color-base, #202122);
}

/* RTL wikis: Codex's RTL stylesheet isn't loaded, so mirror the icon by hand. */
.ultra-header__search[dir='rtl'] :deep(.cdx-text-input__start-icon) {
  right: 9px;
  left: auto;
}

.ultra-header__search[dir='rtl'] :deep(.cdx-text-input__input) {
  padding-right: 36px;
  padding-left: 8px;
}
</style>
