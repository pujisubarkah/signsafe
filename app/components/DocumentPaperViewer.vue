<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertOctagon, AlertTriangle, ExternalLink, FileImage, FileText, ShieldCheck } from 'lucide-vue-next'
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

// Compute per-page highlight indicators (risks, deadlines/money, obligations)
const pageIndicators = computed(() =>
  highlighted.value.renderedPages.map((page) => {
    const colors = new Set<HighlightAnchor['color']>()
    let riskCount = 0
    for (const para of page.paragraphs) {
      for (const seg of para.segments) {
        if (seg.anchor) {
          colors.add(seg.anchor.color)
          if (seg.anchor.color === 'pink') riskCount += 1
        }
      }
    }
    return {
      pageNumber: page.pageNumber,
      hasPink: colors.has('pink'),
      hasYellow: colors.has('yellow'),
      hasBlue: colors.has('blue'),
      riskCount
    }
  })
)

const stampLabel = computed(() => {
  const count = props.analysis.riskyTerms.length
  const isId = props.language === 'id'
  if (props.analysis.overallRiskLevel === 'high') {
    return isId ? `Risiko tinggi · ${count} pasal` : `High risk · ${count} flags`
  }
  if (props.analysis.overallRiskLevel === 'medium') {
    return isId ? `Perlu dicek · ${count} pasal` : `Review · ${count} flags`
  }
  return isId ? 'Risiko rendah' : 'Low risk'
})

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

function jumpToPage(pageNum: number) {
  if (!import.meta.client) return
  viewTab.value = 'text'
  nextTick(() => {
    const el = paperRoot.value?.querySelector<HTMLElement>(`[data-paper-page="${pageNum}"]`)
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start'
    })
  })
}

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
      return 'text-[#9E1F2A]'
    case 'blue':
      return 'text-[#1565A8]'
    case 'green':
      return 'text-[#1A5E3B]'
    default:
      return 'text-[#855200]'
  }
}
</script>

<template>
  <div ref="paperRoot" class="space-y-4">
    <!-- Top Desk Strip: Text / Original Toggle + Page Jump Map -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Document view"
        class="inline-flex rounded-full border border-[#C5D9EC] bg-[#FAFCFF] p-1"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="viewTab === 'text'"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors"
          :class="
            viewTab === 'text'
              ? 'bg-[#162230] text-[#FFFFFF]'
              : 'text-[#4A6078]'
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
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors"
          :class="
            viewTab === 'original'
              ? 'bg-[#162230] text-[#FFFFFF]'
              : 'text-[#4A6078]'
          "
          @click="viewTab = 'original'"
        >
          <FileImage class="h-4 w-4" aria-hidden="true" />
          {{ copy.tabOriginal }}
        </button>
      </div>

      <!-- Page Risk Map Navigator -->
      <div
        v-if="viewTab === 'text' && pageIndicators.length > 1"
        aria-label="Page risk map"
        class="flex flex-wrap items-center gap-1.5"
      >
        <button
          v-for="p in pageIndicators"
          :key="p.pageNumber"
          type="button"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FAFCFF] px-3.5 text-[13px] font-semibold text-[#162230]"
          @click="jumpToPage(p.pageNumber)"
        >
          <span class="font-ledger">{{ language === 'id' ? `Hal ${p.pageNumber}` : `P.${p.pageNumber}` }}</span>
          <span class="inline-flex items-center gap-1" aria-hidden="true">
            <span v-if="p.hasPink" class="h-2.5 w-2.5 rounded-full bg-[#D14969]" />
            <span v-if="p.hasYellow" class="h-2.5 w-2.5 rounded-full bg-[#E5B822]" />
            <span v-if="p.hasBlue" class="h-2.5 w-2.5 rounded-full bg-[#4B72B8]" />
          </span>
        </button>
      </div>
    </div>

    <!-- Accessible Legend -->
    <div
      v-if="viewTab === 'text'"
      class="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#4A6078]"
    >
      <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-medium text-[#162230]">
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#D4B106] bg-[#FFE066]" />
          {{ copy.legendDeadlineMoney }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#D8658B] bg-[#FFA3BA]" />
          {{ copy.legendRisk }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#68B5EE] bg-[#B8DDFB]" />
          {{ copy.legendObligation }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[2px] border border-[#4EA874] bg-[#9BE3B8]" />
          {{ copy.legendChat }}
        </span>
      </div>
      <span>{{ copy.paperTapHint }}</span>
    </div>

    <!-- TAB 1: HIGHLIGHTED ARCHIVAL PAPER SHEETS -->
    <div v-if="viewTab === 'text'" class="space-y-6">
      <article
        v-for="page in highlighted.renderedPages"
        :key="page.pageNumber"
        :data-paper-page="page.pageNumber"
        class="document-paper px-5 py-7 sm:px-9 sm:py-9"
      >
        <!-- Archival Folio Header with Double Rule & Ink Stamp on Page 1 -->
        <header class="folio-rule mb-6 flex flex-wrap items-center justify-between gap-3 pb-3.5">
          <div class="min-w-0">
            <span class="block text-[13px] font-semibold text-[#1B6FA8]">
              {{ pageHeadingText(page.pageNumber, highlighted.renderedPages.length) }}
            </span>
            <span class="block truncate font-editorial text-[15px] font-semibold text-[#162230]">
              {{ analysis.documentTitle }}
            </span>
          </div>

          <!-- Official Rubber Ink Stamp (Page 1 only) -->
          <div
            v-if="page.pageNumber === 1"
            class="ink-stamp text-[12px]"
            :class="{
              'ink-stamp-high': analysis.overallRiskLevel === 'high',
              'ink-stamp-medium': analysis.overallRiskLevel === 'medium',
              'ink-stamp-low': analysis.overallRiskLevel === 'low'
            }"
          >
            <AlertOctagon v-if="analysis.overallRiskLevel === 'high'" class="h-3.5 w-3.5" aria-hidden="true" />
            <AlertTriangle
              v-else-if="analysis.overallRiskLevel === 'medium'"
              class="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <ShieldCheck v-else class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ stampLabel }}</span>
          </div>
        </header>

        <!-- Paper Paragraphs -->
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
                  ? 'mt-2 font-bold text-[#162230]'
                  : 'font-normal text-[#162230]'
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

            <!-- Small Handwritten Margin Notes (Caveat ONLY here) -->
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

      <!-- Additional Unmatched Verbatim Quotes Sheet -->
      <article
        v-if="highlighted.unmatchedAnchors.length > 0"
        class="document-paper px-5 py-6 sm:px-9 sm:py-8"
      >
        <header class="folio-rule mb-4 pb-2.5">
          <h3 class="font-editorial text-[17px] font-bold text-[#162230]">
            {{ copy.extraQuotesTitle }}
          </h3>
          <p class="mt-0.5 text-[14px] text-[#4A6078]">
            {{ copy.extraQuotesSubtitle }}
          </p>
        </header>

        <ul class="space-y-4">
          <li
            v-for="(anchor, idx) in highlighted.unmatchedAnchors"
            :key="anchor.id"
            class="document-prose"
          >
            <span class="font-ledger mr-2 text-[13px] font-semibold text-[#1B6FA8]">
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
        <div class="folio-rule mb-3 flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <span class="truncate text-[14px] font-semibold text-[#162230]">{{ item.name }}</span>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C5D9EC] bg-[#FAFCFF] px-3.5 text-[14px] font-semibold text-[#1565A8]"
          >
            <ExternalLink class="h-4 w-4" aria-hidden="true" />
            {{ copy.openNewTab }}
          </a>
        </div>

        <iframe
          v-if="item.isPdf"
          :src="item.url"
          :title="item.name"
          class="h-[640px] w-full rounded-[2px] border border-[#C5D9EC] bg-[#EEF5FB]"
        />
        <img
          v-else
          :src="item.url"
          :alt="item.name"
          class="mx-auto max-h-[760px] w-auto rounded-[2px] border border-[#C5D9EC]"
        />
      </div>
    </div>
  </div>
</template>
