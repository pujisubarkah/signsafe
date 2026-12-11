<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ExternalLink, FileImage, FileText } from 'lucide-vue-next'
import type {
  ChatMessage,
  ContractAnalysis,
  DocumentFilePayload,
  LanguageCode
} from '../../shared/types/contract'
import {
  buildPaperPages,
  collectHighlightAnchors,
  highlightPages,
  type HighlightAnchor
} from '../utils/documentPaper'
import { getUiCopy } from '../utils/i18n'

const props = defineProps<{
  analysis: ContractAnalysis
  files: DocumentFilePayload[]
  chatMessages: ChatMessage[]
  language: LanguageCode
  activeAnchorId?: string | null
  blinkAnchorId?: string | null
  blinkNonce?: number
}>()

const emit = defineEmits<{
  'select-anchor': [anchor: HighlightAnchor]
}>()

const copy = computed(() => getUiCopy(props.language))

const viewTab = ref<'text' | 'original'>('text')
const hasSwept = ref(false)
const paperRoot = ref<HTMLElement | null>(null)
const localBlinkingId = ref<string | null>(null)
let blinkTimer: ReturnType<typeof setTimeout> | null = null

const anchors = computed(() =>
  collectHighlightAnchors(props.analysis, props.chatMessages, props.language)
)
const pages = computed(() => buildPaperPages(props.analysis, props.files, anchors.value))
const highlighted = computed(() => highlightPages(pages.value, anchors.value))

function triggerSweepOnce() {
  hasSwept.value = false
  if (import.meta.client) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hasSwept.value = true
      })
    })
  }
}

onMounted(() => {
  triggerSweepOnce()
})

watch(
  () => props.analysis.documentTitle,
  () => {
    triggerSweepOnce()
  }
)

watch(
  () => [props.blinkAnchorId, props.blinkNonce] as const,
  async ([anchorId]) => {
    if (!anchorId || !import.meta.client) return
    viewTab.value = 'text'
    await nextTick()

    const el = paperRoot.value?.querySelector<HTMLElement>(`[data-anchor-id="${anchorId}"]`)
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center'
    })

    localBlinkingId.value = null
    await nextTick()
    localBlinkingId.value = anchorId
    if (blinkTimer) clearTimeout(blinkTimer)
    blinkTimer = setTimeout(() => {
      localBlinkingId.value = null
    }, 2000)
  }
)

const originalPreviews = ref<Array<{ name: string; mimeType: string; url: string; isPdf: boolean }>>(
  []
)

function rebuildPreviews() {
  if (!import.meta.client) return
  for (const p of originalPreviews.value) {
    if (p.url.startsWith('blob:')) URL.revokeObjectURL(p.url)
  }
  originalPreviews.value = props.files.map((f) => {
    const isPdf = f.mimeType === 'application/pdf'
    if (isPdf) {
      const binary = atob(f.base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
      }
      const blob = new Blob([bytes], { type: 'application/pdf' })
      return {
        name: f.name,
        mimeType: f.mimeType,
        url: URL.createObjectURL(blob),
        isPdf: true
      }
    }
    return {
      name: f.name,
      mimeType: f.mimeType,
      url: `data:${f.mimeType};base64,${f.base64}`,
      isPdf: false
    }
  })
}

watch(
  () => props.files,
  () => rebuildPreviews(),
  { immediate: true, deep: true }
)

onBeforeUnmount(() => {
  if (blinkTimer) clearTimeout(blinkTimer)
  for (const p of originalPreviews.value) {
    if (p.url.startsWith('blob:')) URL.revokeObjectURL(p.url)
  }
})

function isHeadingParagraph(text: string): boolean {
  return (
    text.length < 95 &&
    (text.startsWith('SECTION ') ||
      /^\d+\.\s+[A-Z0-9\s,&/-]+$/.test(text) ||
      text === text.toUpperCase())
  )
}

function pageHeadingText(pageNumber: number, totalPages: number): string {
  if (props.language === 'id') {
    return totalPages > 1 ? `Halaman ${pageNumber} dari ${totalPages}` : 'Teks dokumen'
  }
  return totalPages > 1 ? `Page ${pageNumber} of ${totalPages}` : 'Document text'
}

function highlightColorClass(color: HighlightAnchor['color']): string {
  switch (color) {
    case 'pink':
      return 'hl-pink'
    case 'blue':
      return 'hl-blue'
    case 'green':
      return 'hl-green'
    default:
      return 'hl-yellow'
  }
}

function marginColorClass(color: HighlightAnchor['color']): string {
  switch (color) {
    case 'pink':
      return 'text-[#A61E4D]'
    case 'blue':
      return 'text-[#2F4BA8]'
    case 'green':
      return 'text-[#1D6F42]'
    default:
      return 'text-[#7A5900]'
  }
}
</script>

<template>
  <div ref="paperRoot" class="space-y-4">
    <!-- Top Tab Bar + Highlighter Legend -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Document view"
        class="inline-flex rounded-full border border-[#D9DEE6] bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="viewTab === 'text'"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors"
          :class="
            viewTab === 'text'
              ? 'bg-[#22262B] text-white'
              : 'text-[#525B66] hover:text-[#22262B]'
          "
          @click="viewTab = 'text'"
        >
          <FileText class="h-4 w-4" aria-hidden="true" />
          {{ copy.tabText }}
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="viewTab === 'original'"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors"
          :class="
            viewTab === 'original'
              ? 'bg-[#22262B] text-white'
              : 'text-[#525B66] hover:text-[#22262B]'
          "
          @click="viewTab = 'original'"
        >
          <FileImage class="h-4 w-4" aria-hidden="true" />
          {{ copy.tabOriginal }}
        </button>
      </div>

      <!-- Accessible Color Legend -->
      <div
        v-if="viewTab === 'text'"
        class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-medium text-[#22262B]"
      >
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#D9BC2B] bg-[#FFE04D]" />
          {{ copy.legendDeadlineMoney }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#D8658B] bg-[#FF8FB3]" />
          {{ copy.legendRisk }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#8BA7EB] bg-[#C7D7FF]" />
          {{ copy.legendObligation }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#54B57D] bg-[#8EE0B0]" />
          {{ copy.legendChat }}
        </span>
      </div>
    </div>

    <p v-if="viewTab === 'text'" class="text-[14px] text-[#525B66]">
      {{ copy.paperTapHint }}
    </p>

    <!-- TAB 1: HIGHLIGHTED PAPER SHEETS -->
    <div v-if="viewTab === 'text'" class="space-y-6">
      <article
        v-for="page in highlighted.renderedPages"
        :key="page.pageNumber"
        class="document-paper px-5 py-7 sm:px-9 sm:py-10"
      >
        <header class="mb-6 flex items-baseline justify-between gap-2 border-b border-[#E5E0D5] pb-3">
          <span class="text-[14px] font-semibold text-[#525B66]">
            {{ analysis.documentTitle }}
          </span>
          <span class="shrink-0 text-[13px] font-medium text-[#525B66]">
            {{ pageHeadingText(page.pageNumber, highlighted.renderedPages.length) }}
          </span>
        </header>

        <div class="space-y-5">
          <div
            v-for="(para, pIdx) in page.paragraphs"
            :key="pIdx"
            class="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-4"
          >
            <p
              class="document-prose"
              :class="
                isHeadingParagraph(para.raw)
                  ? 'mt-2 font-bold text-[#22262B]'
                  : 'font-normal text-[#22262B]'
              "
            >
              <template v-for="(seg, sIdx) in para.segments" :key="sIdx">
                <button
                  v-if="seg.anchor"
                  type="button"
                  :data-anchor-id="seg.anchor.id"
                  :aria-label="`${seg.anchor.categoryLabel}: ${seg.text}`"
                  class="hl-mark text-left"
                  :class="[
                    highlightColorClass(seg.anchor.color),
                    {
                      'hl-swept': hasSwept,
                      'hl-active': activeAnchorId === seg.anchor.id,
                      'hl-blinking': localBlinkingId === seg.anchor.id
                    }
                  ]"
                  :style="
                    seg.sweepOrder !== undefined
                      ? { transitionDelay: `${Math.min(seg.sweepOrder * 95, 1400)}ms` }
                      : undefined
                  "
                  @click="emit('select-anchor', seg.anchor)"
                >
                  {{ seg.text }}
                </button>
                <span v-else>{{ seg.text }}</span>
              </template>
            </p>

            <div
              v-if="para.marginNotes.length"
              class="flex flex-wrap gap-1.5 pt-0.5 sm:w-24 sm:flex-col sm:items-end sm:gap-1"
            >
              <button
                v-for="note in para.marginNotes.slice(0, 2)"
                :key="note.id"
                type="button"
                class="margin-hand rounded px-1.5 py-0.5 text-[18px] leading-none underline decoration-dotted underline-offset-2"
                :class="marginColorClass(note.color)"
                @click="emit('select-anchor', note)"
              >
                {{ note.marginNote }}
              </button>
            </div>
          </div>
        </div>
      </article>

      <!-- Unmatched Verbatim Quotes Sheet -->
      <article
        v-if="highlighted.unmatchedAnchors.length > 0"
        class="document-paper px-5 py-6 sm:px-9 sm:py-8"
      >
        <header class="mb-4 border-b border-[#E5E0D5] pb-2.5">
          <h3 class="text-[16px] font-bold text-[#22262B]">
            {{ copy.extraQuotesTitle }}
          </h3>
          <p class="mt-0.5 text-[14px] text-[#525B66]">
            {{ copy.extraQuotesSubtitle }}
          </p>
        </header>

        <ul class="space-y-4">
          <li
            v-for="(anchor, idx) in highlighted.unmatchedAnchors"
            :key="anchor.id"
            class="document-prose"
          >
            <span class="mr-2 font-sans text-[13px] font-semibold text-[#525B66]">
              [{{ anchor.location }}]
            </span>
            <button
              type="button"
              :data-anchor-id="anchor.id"
              class="hl-mark text-left"
              :class="[
                highlightColorClass(anchor.color),
                {
                  'hl-swept': hasSwept,
                  'hl-active': activeAnchorId === anchor.id,
                  'hl-blinking': localBlinkingId === anchor.id
                }
              ]"
              :style="{ transitionDelay: `${Math.min((idx + 4) * 95, 1400)}ms` }"
              @click="emit('select-anchor', anchor)"
            >
              “{{ anchor.quote }}”
            </button>
            <span
              class="margin-hand ml-2 inline-block text-[18px]"
              :class="marginColorClass(anchor.color)"
            >
              {{ anchor.marginNote }}
            </span>
          </li>
        </ul>
      </article>
    </div>

    <!-- TAB 2: ORIGINAL PHOTO / PDF VIEW -->
    <div v-else class="space-y-5">
      <div
        v-for="item in originalPreviews"
        :key="item.name"
        class="document-paper overflow-hidden p-4 sm:p-6"
      >
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D5] pb-2.5">
          <span class="truncate text-[14px] font-semibold text-[#22262B]">{{ item.name }}</span>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D9DEE6] bg-white px-3.5 text-[14px] font-semibold text-[#2F4BA8]"
          >
            <ExternalLink class="h-4 w-4" aria-hidden="true" />
            {{ copy.openNewTab }}
          </a>
        </div>

        <iframe
          v-if="item.isPdf"
          :src="item.url"
          :title="item.name"
          class="h-[640px] w-full rounded-[2px] border border-[#E5E0D5] bg-[#F6F7F9]"
        />
        <img
          v-else
          :src="item.url"
          :alt="item.name"
          class="mx-auto max-h-[760px] w-auto rounded-[2px] border border-[#E5E0D5]"
        />
      </div>
    </div>
  </div>
</template>
