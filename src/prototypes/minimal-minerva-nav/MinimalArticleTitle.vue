<script setup lang="ts">
/**
 * Article title row for the minimal header: title with Save + Edit on the right,
 * then a wrap of chips (languages, discussions, quality, share) in place of the
 * Minerva tab strip and page-actions toolbar.
 */
import { computed, ref, watch } from 'vue'
import { CdxButton, CdxDialog, CdxIcon } from '@wikimedia/codex'
import {
  cdxIconBookmark,
  cdxIconBookmarkOutline,
  cdxIconEdit,
  cdxIconLanguage,
  cdxIconShare,
  cdxIconSpeechBubbles,
  cdxIconStar,
} from '@wikimedia/codex-icons'

import { wikiHostFromLang } from '@/config'

import { chipMessages, formatChipMessage } from './chipI18n'
import { fetchArticleTags, type ArticleTagData } from './fetchArticleTags'

const props = defineProps<{
  title: string
  /** Wiki language being read (e.g. `fr` → fr.wikipedia.org). */
  lang: string
  dir?: 'ltr' | 'rtl'
  /** Mock share count — there's no public signal for this. */
  shareCount?: number
}>()

const emit = defineEmits<{ edit: [] }>()

const tags = ref<ArticleTagData | null>(null)
const saved = ref(false)
const languagesOpen = ref(false)
const shareNote = ref('')

let controller: AbortController | null = null
watch(
  () => [props.title, props.lang] as const,
  async ([title, lang]) => {
    controller?.abort()
    controller = new AbortController()
    tags.value = null
    saved.value = false
    if (!title) return
    try {
      tags.value = await fetchArticleTags(title, lang, controller.signal)
    } catch {
      /* chips are decoration — leave them off on failure */
    }
  },
  { immediate: true },
)

const host = computed(() => wikiHostFromLang(props.lang))
const wikiBase = computed(() => `https://${host.value}/wiki/`)
const talkUrl = computed(() => `${wikiBase.value}Talk:${encodeURIComponent(props.title.replace(/ /g, '_'))}`)
/** Chip labels in the language of the wiki being read. */
const messages = computed(() => chipMessages(props.lang))
const qualityLabel = computed(() =>
  tags.value?.quality === 'featured'
    ? messages.value.featuredArticle
    : messages.value.goodArticle,
)
const qualityUrl = computed(() =>
  tags.value?.quality === 'featured'
    ? `${wikiBase.value}Wikipedia:Featured_articles`
    : `${wikiBase.value}Wikipedia:Good_articles`,
)

function label(message: string, n: number): string {
  return formatChipMessage(message, n, props.lang)
}

async function share(): Promise<void> {
  const url = `${wikiBase.value}${encodeURIComponent(props.title.replace(/ /g, '_'))}`
  try {
    if (navigator.share) {
      await navigator.share({ title: props.title, url })
      return
    }
    await navigator.clipboard.writeText(url)
    shareNote.value = messages.value.copied
    setTimeout(() => (shareNote.value = ''), 2000)
  } catch {
    /* user dismissed the share sheet */
  }
}
</script>

<template>
  <!-- lang + dir here flip the whole block for RTL wikis: title to the right,
       Save / Edit to the left, chips flowing from the right. -->
  <div class="minimal-title" :lang="props.lang" :dir="props.dir">
    <div class="minimal-title__row">
      <h1 class="minimal-title__heading">
        {{ props.title }}
      </h1>
      <div class="minimal-title__actions">
        <CdxButton
          weight="quiet"
          :aria-label="saved ? 'Remove from saved pages' : 'Save page'"
          :aria-pressed="saved"
          @click="saved = !saved"
        >
          <CdxIcon :icon="saved ? cdxIconBookmark : cdxIconBookmarkOutline" />
        </CdxButton>
        <CdxButton weight="quiet" aria-label="Edit page" @click="emit('edit')">
          <CdxIcon :icon="cdxIconEdit" />
        </CdxButton>
      </div>
    </div>

    <div v-if="tags" class="minimal-title__tags">
      <CdxButton
        v-if="tags.languages.length"
        class="minimal-title__tag"
        size="small"
        action="progressive"
        weight="quiet"
        @click="languagesOpen = true"
      >
        <CdxIcon :icon="cdxIconLanguage" />
        {{ label(messages.languages, tags.languages.length) }}
      </CdxButton>

      <a
        v-if="tags.discussions"
        class="cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--size-small cdx-button--action-progressive cdx-button--weight-quiet minimal-title__tag"
        :href="talkUrl"
        target="_blank"
        rel="noopener"
      >
        <CdxIcon :icon="cdxIconSpeechBubbles" />
        {{ label(messages.discussions, tags.discussions) }}
      </a>

      <a
        v-if="tags.quality"
        class="cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--size-small cdx-button--action-progressive cdx-button--weight-quiet minimal-title__tag"
        :href="qualityUrl"
        target="_blank"
        rel="noopener"
      >
        <CdxIcon :icon="cdxIconStar" />
        {{ qualityLabel }}
      </a>

      <CdxButton
        class="minimal-title__tag"
        size="small"
        action="progressive"
        weight="quiet"
        @click="share"
      >
        <CdxIcon :icon="cdxIconShare" />
        {{ shareNote || label(messages.shares, props.shareCount ?? 25) }}
      </CdxButton>
    </div>

    <CdxDialog
      v-model:open="languagesOpen"
      :title="messages.languagesHeading"
      :lang="props.lang"
      :dir="props.dir"
      :use-close-button="true"
    >
      <ul class="minimal-title__languages">
        <li v-for="link in tags?.languages ?? []" :key="link.lang">
          <a :href="link.url" target="_blank" rel="noopener" :lang="link.lang">
            {{ link.autonym }}
          </a>
          <span class="minimal-title__language-title" :lang="link.lang">{{ link.title }}</span>
        </li>
      </ul>
    </CdxDialog>
  </div>
</template>

<style scoped>
.minimal-title {
  padding-bottom: var(--spacing-50, 8px);
}

.minimal-title__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-50, 8px);
  padding-bottom: var(--spacing-50, 8px);
}

/* Figma: Georgia-family serif, 27.2px / 36px, emphasized colour (Minerva h1). */
.minimal-title__heading {
  margin: 0;
  padding: 0;
  border: 0;
  font-family: var(--font-family-serif, 'Linux Libertine', 'Georgia', 'Times', serif);
  font-size: 1.7rem;
  font-weight: var(--font-weight-normal, 400);
  line-height: 36px;
  color: var(--color-emphasized, #101418);
  word-break: break-word;
}

.minimal-title__actions {
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  padding-top: 2px;
}

.minimal-title__actions :deep(.cdx-button) {
  color: var(--color-base, #202122);
}

.minimal-title__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-50, 8px);
}

/*
 * Figma chip: Codex small quiet progressive button with a subtle fill, muted
 * border and 4px radius; 12px caption text and a 14px icon.
 */
.minimal-title__tag.cdx-button {
  gap: var(--spacing-25, 4px);
  min-height: 24px;
  padding: 1px var(--spacing-25, 6px);
  border: 1px solid var(--border-color-muted, #dadde3);
  border-radius: 4px;
  background-color: var(--background-color-interactive-subtle, #f8f9fa);
  font-size: var(--font-size-x-small, 12px);
  font-weight: var(--font-weight-normal, 400);
  line-height: var(--line-height-small, 20px);
  text-decoration: none;
}

.minimal-title__tag :deep(.cdx-icon) {
  min-width: 14px;
  min-height: 14px;
  width: 14px;
  height: 14px;
}

.minimal-title__tag :deep(.cdx-icon svg) {
  width: 14px;
  height: 14px;
}

.minimal-title__languages {
  margin: 0;
  padding: 0;
  list-style: none;
}

.minimal-title__languages li {
  display: flex;
  flex-direction: column;
  padding: var(--spacing-50, 8px) 0;
  border-bottom: 1px solid var(--border-color-subtle, #c8ccd1);
}

.minimal-title__language-title {
  color: var(--color-subtle, #54595d);
  font-size: var(--font-size-small, 14px);
}
</style>
