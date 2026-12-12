<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  AlertOctagon,
  AlertTriangle,
  Banknote,
  Calendar,
  CalendarPlus,
  Check,
  CheckSquare,
  ClipboardList,
  Download,
  FileText,
  FileWarning,
  HelpCircle,
  MessageSquareText,
  Pause,
  Play,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  X
} from 'lucide-vue-next'
import type {
  ChatMessage,
  ContractAnalysis,
  DocumentFilePayload,
  LanguageCode
} from '../../shared/types/contract'
import { SUPPORTED_LANGUAGES } from '../../shared/types/contract'
import { useSpeech } from '../composables/useSpeech'
import { buildGoogleCalendarUrl, downloadDeadlineIcs } from '../utils/calendar'
import type { HighlightAnchor } from '../utils/documentPaper'
import { getUiCopy } from '../utils/i18n'

type InspectorTab = 'overview' | 'risks' | 'facts' | 'checklist' | 'ask'

const props = defineProps<{
  analysis: ContractAnalysis
  files: DocumentFilePayload[]
  language: LanguageCode
  simpleMode: boolean
  checkedSteps: Record<string, boolean>
  chatMessages: ChatMessage[]
  customApiKey?: string
  isTranslating?: boolean
}>()

const emit = defineEmits<{
  'update:language': [lang: LanguageCode]
  'update:simpleMode': [val: boolean]
  'toggle-step': [stepId: string]
  'update:chatMessages': [messages: ChatMessage[]]
}>()

const copy = computed(() => getUiCopy(props.language))
const { isSupported: speechSupported, isSpeaking, isPaused, speak, togglePause, stop } = useSpeech()

const inspectorTab = ref<InspectorTab>('overview')
const mobileTab = ref<'explanation' | 'document'>('explanation')
const mobileChatOpen = ref(false)

const activeAnchorId = ref<string | null>(null)
const activeCardId = ref<string | null>(null)
const blinkAnchorId = ref<string | null>(null)
const blinkNonce = ref(0)

watch(
  () => [props.language, props.simpleMode, props.analysis],
  () => {
    stop()
  }
)

const completedCount = computed(
  () => props.analysis.nextSteps.filter((s) => props.checkedSteps[s.id]).length
)

const totalSteps = computed(() => props.analysis.nextSteps.length)

const checklistProgress = computed(() => {
  if (!totalSteps.value) return 0
  return Math.round((completedCount.value / totalSteps.value) * 100)
})

const tabLabels = computed(() => {
  const isId = props.language === 'id'
  return {
    overview: isId ? 'Ringkasan' : 'Overview',
    risks: isId ? 'Risiko' : 'Risks',
    facts: isId ? 'Tanggal & uang' : 'Dates & pay',
    checklist: isId ? 'Langkah' : 'Checklist',
    ask: isId ? 'Tanya AI' : 'Ask AI'
  }
})

function handleReadAloud() {
  if (isSpeaking.value) {
    togglePause()
    return
  }

  const textToRead = props.simpleMode
    ? props.analysis.simpleSummaryPoints.join('. ')
    : [
        props.analysis.summary,
        props.analysis.riskyTerms.length
          ? props.analysis.riskyTerms.map((r) => `${r.title}. ${r.whyRisky}`).join(' ')
          : ''
      ]
        .filter(Boolean)
        .join(' ')

  speak(textToRead, props.language, props.simpleMode ? 0.85 : 0.96)
}

async function locateInDocument(anchorId: string, cardId: string) {
  activeAnchorId.value = anchorId
  activeCardId.value = cardId

  if (import.meta.client && window.innerWidth < 1024) {
    mobileChatOpen.value = false
    mobileTab.value = 'document'
    await nextTick()
  }

  blinkAnchorId.value = anchorId
  blinkNonce.value += 1
}

async function handleSelectAnchorFromPaper(anchor: HighlightAnchor) {
  activeAnchorId.value = anchor.id
  activeCardId.value = anchor.cardId

  // Automatically switch Folder Inspector to the matching tab!
  if (anchor.cardId.startsWith('card-risk-')) {
    inspectorTab.value = 'risks'
  } else if (anchor.cardId.startsWith('chat-msg-')) {
    inspectorTab.value = 'ask'
  } else {
    inspectorTab.value = 'facts'
  }

  if (import.meta.client && window.innerWidth < 1024) {
    if (anchor.cardId.startsWith('chat-msg-')) {
      mobileChatOpen.value = true
      return
    }
    mobileTab.value = 'explanation'
  }

  await nextTick()

  if (import.meta.client) {
    const cardEl = document.getElementById(anchor.cardId)
    if (cardEl) {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      cardEl.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center'
      })
    }
  }
}

function amountCategoryLabel(category: string): string {
  const isId = props.language === 'id'
  switch (category) {
    case 'pay':
      return isId ? 'Gaji' : 'Pay'
    case 'deduction':
      return isId ? 'Potongan' : 'Deduction'
    case 'penalty':
      return isId ? 'Denda' : 'Penalty'
    case 'benefit':
      return isId ? 'Tunjangan' : 'Benefit'
    default:
      return isId ? 'Lainnya' : 'Other'
  }
}

function riskSeverityText(level: 'low' | 'medium' | 'high'): string {
  if (level === 'high') return copy.value.riskHigh
  if (level === 'medium') return copy.value.riskMedium
  return copy.value.riskLow
}

function padTwo(n: number): string {
  return String(n + 1).padStart(2, '0')
}
</script>

<template>
  <div :class="{ 'simple-mode-active': simpleMode }">
    <!-- Mobile-Only Sticky Tab Switcher -->
    <div class="sticky top-[78px] z-20 mb-5 flex rounded-full border border-[#C5D9EC] bg-[#FAFCFF] p-1 lg:hidden">
      <button
        type="button"
        class="min-h-[44px] flex-1 rounded-full px-3 text-[15px] font-semibold transition-colors"
        :class="
          mobileTab === 'explanation' ? 'bg-[#162230] text-[#FFFFFF]' : 'text-[#4A6078]'
        "
        @click="mobileTab = 'explanation'"
      >
        {{ copy.mobileTabExplanation }}
      </button>
      <button
        type="button"
        class="min-h-[44px] flex-1 rounded-full px-3 text-[15px] font-semibold transition-colors"
        :class="
          mobileTab === 'document' ? 'bg-[#162230] text-[#FFFFFF]' : 'text-[#4A6078]'
        "
        @click="mobileTab = 'document'"
      >
        {{ copy.mobileTabDocument }}
      </button>
    </div>

    <!-- Main Two-Column Editorial Desk Layout -->
    <div class="grid gap-7 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:items-start">
      <!-- LEFT COLUMN (Desktop): Physical Paper Document with Ink Stamp & Page Map -->
      <div
        class="lg:sticky lg:top-[92px] lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto lg:pr-2"
        :class="mobileTab === 'document' ? 'block' : 'hidden lg:block'"
      >
        <DocumentPaperViewer
          :analysis="analysis"
          :files="files"
          :chat-messages="chatMessages"
          :language="language"
          :active-anchor-id="activeAnchorId"
          :blink-anchor-id="blinkAnchorId"
          :blink-nonce="blinkNonce"
          @select-anchor="handleSelectAnchorFromPaper"
        />
      </div>

      <!-- RIGHT COLUMN: Archival Folder-Tab Inspector -->
      <div
        class="space-y-4 pb-20 lg:pb-0"
        :class="mobileTab === 'explanation' ? 'block' : 'hidden lg:block'"
      >
        <!-- Persistent Compact Header & Language / Audio Controls -->
        <section class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-bold"
              :class="{
                'border-[#B22834] bg-[#FFA3BA]/35 text-[#8B1723]': analysis.overallRiskLevel === 'high',
                'border-[#C99B00] bg-[#FFE066]/55 text-[#5E4100]': analysis.overallRiskLevel === 'medium',
                'border-[#1E6B43] bg-[#9BE3B8]/45 text-[#145032]': analysis.overallRiskLevel === 'low'
              }"
            >
              <AlertOctagon v-if="analysis.overallRiskLevel === 'high'" class="h-4 w-4" aria-hidden="true" />
              <AlertTriangle
                v-else-if="analysis.overallRiskLevel === 'medium'"
                class="h-4 w-4"
                aria-hidden="true"
              />
              <ShieldCheck v-else class="h-4 w-4" aria-hidden="true" />
              {{ riskSeverityText(analysis.overallRiskLevel) }}
            </span>

            <span class="font-ledger text-[13px] font-medium text-[#1B6FA8]">
              {{ analysis.pageCountEstimate }} · {{ analysis.detectedSourceLanguage }}
            </span>
          </div>

          <h1 class="mt-2.5 font-editorial text-[22px] font-bold leading-snug text-[#162230]">
            {{ analysis.documentTitle }}
          </h1>

          <!-- Language Selector -->
          <div class="mt-3.5 flex flex-wrap items-center gap-1.5">
            <button
              v-for="lang in SUPPORTED_LANGUAGES"
              :key="lang.code"
              type="button"
              :disabled="isTranslating"
              class="min-h-[44px] rounded-full border px-3.5 text-[14px] font-semibold transition-colors disabled:opacity-55"
              :class="
                language === lang.code
                  ? 'border-[#1565A8] bg-[#1565A8] text-[#FFFFFF]'
                  : 'border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]'
              "
              @click="emit('update:language', lang.code)"
            >
              {{ lang.nativeLabel }}
            </button>
          </div>

          <!-- Audio + Simple Mode Bar -->
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <button
              v-if="speechSupported"
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors"
              :class="
                isSpeaking
                  ? 'border-[#1565A8] bg-[#B8DDFB]/50 text-[#162230]'
                  : 'border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]'
              "
              @click="handleReadAloud"
            >
              <Pause v-if="isSpeaking && !isPaused" class="h-4 w-4 text-[#1565A8]" aria-hidden="true" />
              <Play v-else-if="isSpeaking && isPaused" class="h-4 w-4 text-[#1565A8]" aria-hidden="true" />
              <Volume2 v-else class="h-4 w-4 text-[#1565A8]" aria-hidden="true" />
              {{
                isSpeaking
                  ? isPaused
                    ? copy.readAloudResume
                    : copy.readAloudPause
                  : copy.readAloudStart
              }}
            </button>

            <button
              v-if="isSpeaking"
              type="button"
              :aria-label="copy.stopAudioAria"
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]"
              @click="stop"
            >
              <VolumeX class="h-4 w-4" aria-hidden="true" />
            </button>

            <label
              class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-4 text-[14px] font-semibold text-[#162230]"
            >
              <input
                type="checkbox"
                :checked="simpleMode"
                class="h-4 w-4 accent-[#1565A8]"
                @change="emit('update:simpleMode', !simpleMode)"
              />
              {{ copy.simpleModeLabel }}
            </label>

            <span v-if="isTranslating" class="text-[13px] font-semibold text-[#1565A8]">
              {{ copy.translatingLabel }}
            </span>
          </div>
        </section>

        <!-- MANILA FOLDER-STYLE INSPECTOR TABS (Always 1 click away — zero scroll fatigue!) -->
        <nav
          aria-label="Contract inspection sections"
          class="flex flex-wrap gap-1.5 rounded-[10px] border border-[#C5D9EC] bg-[#DCEBF8] p-1.5"
        >
          <button
            type="button"
            class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold transition-colors"
            :class="
              inspectorTab === 'overview'
                ? 'bg-[#FFFFFF] text-[#162230] border border-[#A8C7E4]'
                : 'text-[#4A6078]'
            "
            @click="inspectorTab = 'overview'"
          >
            <FileText class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{{ tabLabels.overview }}</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold transition-colors"
            :class="
              inspectorTab === 'risks'
                ? 'bg-[#FFFFFF] text-[#162230] border border-[#A8C7E4]'
                : 'text-[#4A6078]'
            "
            @click="inspectorTab = 'risks'"
          >
            <ShieldAlert class="h-4 w-4 shrink-0 text-[#B22834]" aria-hidden="true" />
            <span>{{ tabLabels.risks }}</span>
            <span class="font-ledger rounded-full bg-[#FFA3BA]/70 px-1.5 text-[12px] font-bold text-[#7A1320]">
              {{ analysis.riskyTerms.length }}
            </span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold transition-colors"
            :class="
              inspectorTab === 'facts'
                ? 'bg-[#FFFFFF] text-[#162230] border border-[#A8C7E4]'
                : 'text-[#4A6078]'
            "
            @click="inspectorTab = 'facts'"
          >
            <Calendar class="h-4 w-4 shrink-0 text-[#1B6FA8]" aria-hidden="true" />
            <span>{{ tabLabels.facts }}</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold transition-colors"
            :class="
              inspectorTab === 'checklist'
                ? 'bg-[#FFFFFF] text-[#162230] border border-[#A8C7E4]'
                : 'text-[#4A6078]'
            "
            @click="inspectorTab = 'checklist'"
          >
            <CheckSquare class="h-4 w-4 shrink-0 text-[#1E6B43]" aria-hidden="true" />
            <span>{{ tabLabels.checklist }}</span>
            <span class="font-ledger text-[12px] text-[#4A6078]">
              {{ completedCount }}/{{ totalSteps }}
            </span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold transition-colors"
            :class="
              inspectorTab === 'ask'
                ? 'bg-[#1565A8] text-[#FFFFFF]'
                : 'text-[#1565A8]'
            "
            @click="inspectorTab = 'ask'"
          >
            <MessageSquareText class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{{ tabLabels.ask }}</span>
          </button>
        </nav>

        <!-- TAB PANEL 1: OVERVIEW + AT-A-GLANCE LEDGER -->
        <div v-show="inspectorTab === 'overview'" class="space-y-4">
          <!-- Plain-Language Summary -->
          <section class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-6">
            <h2 class="font-editorial text-[20px] font-bold text-[#162230]">
              {{ simpleMode ? copy.summaryShortTitle : copy.summaryNormalTitle }}
            </h2>

            <ol v-if="simpleMode" class="mt-3.5 space-y-3 text-[18px] leading-[1.65] text-[#162230]">
              <li
                v-for="(point, idx) in analysis.simpleSummaryPoints"
                :key="idx"
                class="flex items-start gap-2.5"
              >
                <span
                  class="font-ledger mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1565A8] text-[12px] font-bold text-[#FFFFFF]"
                >
                  {{ idx + 1 }}
                </span>
                <span>{{ point }}</span>
              </li>
            </ol>

            <p v-else class="mt-3 text-[17px] leading-[1.65] text-[#162230]">
              {{ analysis.summary }}
            </p>

            <!-- At-a-Glance Quick-Jump Ledger Tiles -->
            <div class="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                class="rounded-[8px] border border-[#D8658B] bg-[#FFA3BA]/25 p-3 text-left"
                @click="inspectorTab = 'risks'"
              >
                <span class="font-ledger block text-[22px] font-bold text-[#8B1723]">
                  {{ analysis.riskyTerms.length }}
                </span>
                <span class="text-[13px] font-semibold text-[#162230]">{{ tabLabels.risks }}</span>
              </button>

              <button
                type="button"
                class="rounded-[8px] border border-[#D4B106] bg-[#FFE066]/30 p-3 text-left"
                @click="inspectorTab = 'facts'"
              >
                <span class="font-ledger block text-[22px] font-bold text-[#162230]">
                  {{ analysis.deadlines.length }}
                </span>
                <span class="text-[13px] font-semibold text-[#162230]">
                  {{ language === 'id' ? 'Tenggat' : 'Deadlines' }}
                </span>
              </button>

              <button
                type="button"
                class="rounded-[8px] border border-[#C5D9EC] bg-[#FFFFFF] p-3 text-left"
                @click="inspectorTab = 'facts'"
              >
                <span class="font-ledger block text-[22px] font-bold text-[#162230]">
                  {{ analysis.amounts.length }}
                </span>
                <span class="text-[13px] font-semibold text-[#162230]">
                  {{ language === 'id' ? 'Nominal' : 'Amounts' }}
                </span>
              </button>

              <button
                type="button"
                class="rounded-[8px] border border-[#4EA874] bg-[#9BE3B8]/30 p-3 text-left"
                @click="inspectorTab = 'checklist'"
              >
                <span class="font-ledger block text-[22px] font-bold text-[#145032]">
                  {{ completedCount }}/{{ totalSteps }}
                </span>
                <span class="text-[13px] font-semibold text-[#162230]">{{ tabLabels.checklist }}</span>
              </button>
            </div>
          </section>

          <!-- Compact Money Ledger Preview (like a pay slip!) -->
          <section
            v-if="analysis.amounts.length"
            class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5"
          >
            <div class="folio-rule mb-3 flex items-baseline justify-between pb-2">
              <h2 class="font-editorial text-[18px] font-bold text-[#162230]">
                {{ language === 'id' ? 'Ringkasan angka utama' : 'Key money ledger' }}
              </h2>
              <button
                type="button"
                class="min-h-[36px] text-[14px] font-semibold text-[#1565A8] underline"
                @click="inspectorTab = 'facts'"
              >
                {{ language === 'id' ? 'Lihat semua' : 'See all details' }}
              </button>
            </div>

            <dl class="divide-y divide-[#D4E4F3] text-[15px]">
              <div
                v-for="(item, idx) in analysis.amounts.slice(0, 5)"
                :key="idx"
                class="flex items-baseline justify-between gap-3 py-2.5"
              >
                <dt class="min-w-0 text-[#162230]">
                  <span class="font-semibold">{{ item.label }}</span>
                  <span class="ml-2 text-[12px] text-[#4A6078]">({{ amountCategoryLabel(item.category) }})</span>
                </dt>
                <dd
                  class="font-ledger shrink-0 text-[15px] font-bold"
                  :class="
                    item.category === 'penalty' || item.category === 'deduction'
                      ? 'text-[#9E1F2A]'
                      : item.category === 'pay'
                        ? 'text-[#145032]'
                        : 'text-[#162230]'
                  "
                >
                  {{ item.amount }}
                </dd>
              </div>
            </dl>
          </section>

          <!-- Specific "When to Talk to a Professional" Card -->
          <section
            aria-labelledby="pro-advice-heading"
            class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5"
          >
            <div class="flex items-start gap-3">
              <Scale class="mt-0.5 h-5 w-5 shrink-0 text-[#1565A8]" aria-hidden="true" />
              <div class="space-y-2 text-[15px] leading-relaxed text-[#162230]">
                <h2 id="pro-advice-heading" class="font-editorial text-[18px] font-bold">
                  {{ copy.proTitle }}
                </h2>
                <p class="text-[#4A6078]">{{ analysis.professionalAdviceNote }}</p>
                <ul class="list-disc space-y-1 pl-5">
                  <li v-for="(bullet, idx) in copy.proBullets" :key="idx">{{ bullet }}</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <!-- TAB PANEL 2: RISKY & ONE-SIDED TERMS -->
        <section
          v-show="inspectorTab === 'risks'"
          aria-labelledby="risks-heading"
          class="space-y-3.5"
        >
          <div class="flex items-baseline justify-between gap-2">
            <h2 id="risks-heading" class="font-editorial text-[21px] font-bold text-[#162230]">
              {{ copy.riskSectionTitle(analysis.riskyTerms.length) }}
            </h2>
            <span class="margin-hand text-[19px] text-[#9E1F2A]">{{ copy.riskMarginNote }}</span>
          </div>

          <p
            v-if="!analysis.riskyTerms.length"
            class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 text-[16px] text-[#4A6078]"
          >
            {{
              language === 'id'
                ? 'Tidak ditemukan pasal berisiko tinggi pada dokumen ini.'
                : 'No unusual or high-risk terms were flagged in this document.'
            }}
          </p>

          <article
            v-for="(risk, idx) in analysis.riskyTerms"
            :id="`card-risk-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-[#FFA3BA]/22 p-5 text-left"
            :class="
              activeCardId === `card-risk-${idx}`
                ? 'border-[#1565A8] ring-2 ring-[#1565A8]'
                : 'border-[#D4627E]'
            "
            @click="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
          >
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="flex items-baseline gap-2.5">
                <span class="font-ledger text-[14px] font-bold text-[#9E1F2A]">{{ padTwo(idx) }}</span>
                <h3 class="font-editorial text-[19px] font-bold text-[#162230]">{{ risk.title }}</h3>
              </div>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-bold"
                :class="
                  risk.severity === 'high'
                    ? 'border-[#9E1F2A] bg-[#9E1F2A] text-[#FFFFFF]'
                    : 'border-[#9E1F2A] bg-[#FFFFFF] text-[#8B1723]'
                "
              >
                <AlertOctagon v-if="risk.severity === 'high'" class="h-3.5 w-3.5" aria-hidden="true" />
                <AlertTriangle v-else class="h-3.5 w-3.5" aria-hidden="true" />
                {{ risk.severity === 'high' ? copy.riskHigh : copy.riskMedium }}
              </span>
            </div>

            <p class="mt-2.5 text-[17px] leading-relaxed text-[#162230]">
              {{ risk.whyRisky }}
            </p>

            <div class="mt-3 flex items-start gap-2 rounded-[8px] border border-[#E0B7C2] bg-[#FFFFFF] px-3.5 py-2.5 text-[15px] text-[#162230]">
              <HelpCircle class="mt-0.5 h-4 w-4 shrink-0 text-[#1565A8]" aria-hidden="true" />
              <p>
                <strong>{{ copy.askBeforeSigning }}</strong> “{{ risk.questionToAsk }}”
              </p>
            </div>

            <QuotePill
              :quote="risk.quote"
              :location="risk.location"
              :language="language"
              color="pink"
              interactive
              @locate="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
            />
          </article>
        </section>

        <!-- TAB PANEL 3: DATES, PAY, OBLIGATIONS & CONSEQUENCES -->
        <div v-show="inspectorTab === 'facts'" class="space-y-7">
          <!-- Deadlines -->
          <section aria-labelledby="deadlines-heading" class="space-y-3">
            <div class="flex items-baseline justify-between gap-2">
              <h2 id="deadlines-heading" class="flex items-center gap-2 font-editorial text-[20px] font-bold text-[#162230]">
                <Calendar class="h-5 w-5 text-[#1B6FA8]" aria-hidden="true" />
                {{ copy.deadlinesTitle(analysis.deadlines.length) }}
              </h2>
              <span class="margin-hand text-[19px] text-[#855200]">{{ copy.deadlinesMarginNote }}</span>
            </div>

            <p v-if="!analysis.deadlines.length" class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-4 text-[16px] text-[#4A6078]">
              {{ copy.noDeadlines }}
            </p>

            <article
              v-for="(item, idx) in analysis.deadlines"
              :id="`card-deadline-${idx}`"
              :key="idx"
              role="button"
              tabindex="0"
              class="cursor-pointer rounded-[10px] border bg-[#FAFCFF] p-5"
              :class="
                activeCardId === `card-deadline-${idx}`
                  ? 'border-[#1565A8] ring-2 ring-[#1565A8]'
                  : 'border-[#C5D9EC]'
              "
              @click="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
              @keydown.enter.prevent="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
              @keydown.space.prevent="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <h3 class="text-[17px] font-bold text-[#162230]">{{ item.title }}</h3>
                <span class="font-ledger rounded-[6px] bg-[#FFE066] px-2.5 py-1 text-[13px] font-bold text-[#162230]">
                  {{ item.dateOrTimeframe }}
                </span>
              </div>
              <p class="mt-2 text-[16px] text-[#4A6078]">{{ item.details }}</p>

              <div class="mt-3.5 flex flex-wrap gap-2" @click.stop>
                <a
                  :href="buildGoogleCalendarUrl(item, analysis.documentTitle)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1565A8] bg-[#FFFFFF] px-4 text-[14px] font-semibold text-[#1565A8]"
                >
                  <CalendarPlus class="h-4 w-4" aria-hidden="true" />
                  {{ copy.saveToCalendarBtn }}
                </a>
                <button
                  type="button"
                  class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#EEF5FB] px-4 text-[14px] font-semibold text-[#162230]"
                  @click="downloadDeadlineIcs(item, analysis.documentTitle)"
                >
                  <Download class="h-4 w-4" aria-hidden="true" />
                  {{ copy.downloadIcsBtn }}
                </button>
              </div>

              <QuotePill
                :quote="item.quote"
                :location="item.location"
                :language="language"
                color="yellow"
                interactive
                @locate="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
              />
            </article>
          </section>

          <!-- Money & Amounts -->
          <section aria-labelledby="amounts-heading" class="space-y-3">
            <div class="flex items-baseline justify-between gap-2">
              <h2 id="amounts-heading" class="flex items-center gap-2 font-editorial text-[20px] font-bold text-[#162230]">
                <Banknote class="h-5 w-5 text-[#1E6B43]" aria-hidden="true" />
                {{ copy.amountsTitle(analysis.amounts.length) }}
              </h2>
              <span class="margin-hand text-[19px] text-[#855200]">{{ copy.amountsMarginNote }}</span>
            </div>

            <article
              v-for="(item, idx) in analysis.amounts"
              :id="`card-amount-${idx}`"
              :key="idx"
              role="button"
              tabindex="0"
              class="cursor-pointer rounded-[10px] border bg-[#FAFCFF] p-5"
              :class="
                activeCardId === `card-amount-${idx}`
                  ? 'border-[#1565A8] ring-2 ring-[#1565A8]'
                  : 'border-[#C5D9EC]'
              "
              @click="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
              @keydown.enter.prevent="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
              @keydown.space.prevent="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    class="inline-block rounded-[6px] px-2.5 py-0.5 text-[13px] font-bold text-[#162230]"
                    :class="
                      item.category === 'penalty'
                        ? 'bg-[#FFA3BA]/55'
                        : item.category === 'pay' || item.category === 'benefit'
                          ? 'bg-[#9BE3B8]/60'
                          : 'bg-[#FFE066]/75'
                    "
                  >
                    {{ amountCategoryLabel(item.category) }}
                  </span>
                  <h3 class="mt-1.5 text-[17px] font-bold text-[#162230]">{{ item.label }}</h3>
                </div>
                <p class="font-ledger text-[19px] font-bold text-[#162230]">{{ item.amount }}</p>
              </div>
              <p class="mt-1.5 text-[16px] text-[#4A6078]">{{ item.frequencyOrCondition }}</p>

              <QuotePill
                :quote="item.quote"
                :location="item.location"
                :language="language"
                :color="item.category === 'penalty' ? 'pink' : 'yellow'"
                interactive
                @locate="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
              />
            </article>
          </section>

          <!-- Obligations -->
          <section aria-labelledby="obligations-heading" class="space-y-3">
            <div class="flex items-baseline justify-between gap-2">
              <h2 id="obligations-heading" class="flex items-center gap-2 font-editorial text-[20px] font-bold text-[#162230]">
                <ClipboardList class="h-5 w-5 text-[#1565A8]" aria-hidden="true" />
                {{ copy.obligationsTitle(analysis.obligations.length) }}
              </h2>
              <span class="margin-hand text-[19px] text-[#1565A8]">{{ copy.obligationsMarginNote }}</span>
            </div>

            <article
              v-for="(item, idx) in analysis.obligations"
              :id="`card-obligation-${idx}`"
              :key="idx"
              role="button"
              tabindex="0"
              class="cursor-pointer rounded-[10px] border bg-[#FAFCFF] p-5"
              :class="
                activeCardId === `card-obligation-${idx}`
                  ? 'border-[#1565A8] ring-2 ring-[#1565A8]'
                  : 'border-[#C5D9EC]'
              "
              @click="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
              @keydown.enter.prevent="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
              @keydown.space.prevent="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
            >
              <h3 class="text-[17px] font-bold text-[#162230]">{{ item.title }}</h3>
              <p class="mt-1.5 text-[16px] text-[#4A6078]">{{ item.description }}</p>

              <QuotePill
                :quote="item.quote"
                :location="item.location"
                :language="language"
                color="blue"
                interactive
                @locate="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
              />
            </article>
          </section>

          <!-- Consequences -->
          <section aria-labelledby="consequences-heading" class="space-y-3">
            <h2 id="consequences-heading" class="flex items-center gap-2 font-editorial text-[20px] font-bold text-[#162230]">
              <FileWarning class="h-5 w-5 text-[#9E1F2A]" aria-hidden="true" />
              {{ copy.consequencesTitle(analysis.consequences.length) }}
            </h2>

            <article
              v-for="(item, idx) in analysis.consequences"
              :id="`card-consequence-${idx}`"
              :key="idx"
              role="button"
              tabindex="0"
              class="cursor-pointer rounded-[10px] border bg-[#FAFCFF] p-5"
              :class="
                activeCardId === `card-consequence-${idx}`
                  ? 'border-[#1565A8] ring-2 ring-[#1565A8]'
                  : 'border-[#C5D9EC]'
              "
              @click="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
              @keydown.enter.prevent="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
              @keydown.space.prevent="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
            >
              <p class="text-[15px] font-semibold text-[#4A6078]">{{ copy.ifPrefix }} {{ item.trigger }}</p>
              <p class="mt-1 text-[17px] font-bold text-[#162230]">{{ item.consequence }}</p>

              <QuotePill
                :quote="item.quote"
                :location="item.location"
                :language="language"
                :color="item.severity === 'severe' ? 'pink' : 'yellow'"
                interactive
                @locate="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
              />
            </article>
          </section>
        </div>

        <!-- TAB PANEL 4: INTERACTIVE CHECKLIST -->
        <section
          v-show="inspectorTab === 'checklist'"
          aria-labelledby="checklist-heading"
          class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="checklist-heading" class="font-editorial text-[21px] font-bold text-[#162230]">
              {{ copy.checklistTitle }}
            </h2>
            <span class="font-ledger rounded-full bg-[#9BE3B8]/55 px-3 py-1 text-[13px] font-bold text-[#145032]">
              {{ copy.checklistProgress(completedCount, totalSteps) }}
            </span>
          </div>

          <div
            class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#D4E4F3]"
            role="progressbar"
            :aria-valuenow="completedCount"
            :aria-valuemin="0"
            :aria-valuemax="totalSteps"
          >
            <div
              class="h-full rounded-full bg-[#1E6B43] transition-[width] duration-300"
              :style="{ width: `${checklistProgress}%` }"
            />
          </div>

          <ul class="mt-4 space-y-2.5">
            <li v-for="step in analysis.nextSteps" :key="step.id">
              <button
                type="button"
                role="checkbox"
                :aria-checked="Boolean(checkedSteps[step.id])"
                class="flex min-h-[48px] w-full items-start gap-3 rounded-[10px] border p-3.5 text-left transition-colors"
                :class="
                  checkedSteps[step.id]
                    ? 'border-[#1E6B43] bg-[#9BE3B8]/40 text-[#162230]'
                    : 'border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]'
                "
                @click="emit('toggle-step', step.id)"
              >
                <span
                  class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2"
                  :class="
                    checkedSteps[step.id]
                      ? 'border-[#1E6B43] bg-[#1E6B43] text-[#FFFFFF]'
                      : 'border-[#5F7894] bg-[#FFFFFF] text-transparent'
                  "
                >
                  <Check class="h-4 w-4" aria-hidden="true" />
                </span>

                <div class="min-w-0 flex-1">
                  <p
                    class="text-[16px] font-medium leading-relaxed"
                    :class="{ 'line-through opacity-75': checkedSteps[step.id] }"
                  >
                    {{ step.text }}
                  </p>
                  <div class="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
                    <span
                      v-if="step.priority === 'high' && !checkedSteps[step.id]"
                      class="rounded bg-[#FFA3BA]/55 px-2 py-0.5 font-bold text-[#8B1723]"
                    >
                      {{ copy.priorityBadge }}
                    </span>
                    <span v-if="checkedSteps[step.id]" class="font-semibold text-[#145032]">
                      {{ copy.doneBadge }}
                    </span>
                    <span v-if="step.relatedClause" class="font-ledger text-[#4A6078]">
                      {{ step.relatedClause }}
                    </span>
                  </div>
                </div>
              </button>
            </li>
          </ul>
        </section>

        <!-- TAB PANEL 5: ASK AI (Always 1 click away at top!) -->
        <div v-show="inspectorTab === 'ask'">
          <ContractChat
            :files="files"
            :language="language"
            :simple-mode="simpleMode"
            :custom-api-key="customApiKey"
            :messages="chatMessages"
            @update:messages="emit('update:chatMessages', $event)"
            @locate-quote="(anchorId) => locateInDocument(anchorId, '')"
          />
        </div>
      </div>
    </div>

    <!-- MOBILE-ONLY Floating Button to Open Chat Bottom Sheet -->
    <div class="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:hidden">
      <button
        type="button"
        class="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1565A8] px-6 text-[16px] font-semibold text-[#FFFFFF]"
        @click="mobileChatOpen = true"
      >
        <MessageSquareText class="h-5 w-5" aria-hidden="true" />
        {{ copy.mobileChatBtn }}
        <span
          v-if="chatMessages.length"
          class="font-ledger rounded-full bg-white/20 px-2 py-0.5 text-[13px] font-bold"
        >
          {{ chatMessages.length }}
        </span>
      </button>
    </div>

    <!-- MOBILE-ONLY Chat Bottom Sheet -->
    <div
      v-if="mobileChatOpen"
      class="fixed inset-0 z-50 flex flex-col justify-end bg-[#162230]/55 lg:hidden"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.chatTitle"
      @click.self="mobileChatOpen = false"
      @keydown.esc="mobileChatOpen = false"
    >
      <div class="max-h-[85vh] overflow-y-auto rounded-t-[16px] bg-[#FAFCFF]">
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-[#C5D9EC] bg-[#FAFCFF] px-4 py-3">
          <div>
            <h2 class="font-editorial text-[18px] font-bold text-[#162230]">{{ copy.chatTitle }}</h2>
            <p class="text-[13px] text-[#4A6078]">{{ copy.chatSheetSubtitle }}</p>
          </div>
          <button
            type="button"
            aria-label="Close Q&A"
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]"
            @click="mobileChatOpen = false"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <ContractChat
          is-sheet
          :files="files"
          :language="language"
          :simple-mode="simpleMode"
          :custom-api-key="customApiKey"
          :messages="chatMessages"
          @update:messages="emit('update:chatMessages', $event)"
          @locate-quote="(anchorId) => locateInDocument(anchorId, '')"
        />
      </div>
    </div>
  </div>
</template>
