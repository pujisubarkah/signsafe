<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  AlertOctagon,
  AlertTriangle,
  Banknote,
  Calendar,
  CalendarPlus,
  Check,
  ClipboardList,
  Download,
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

  if (import.meta.client && window.innerWidth < 1024) {
    if (anchor.cardId.startsWith('chat-msg-')) {
      mobileChatOpen.value = true
      return
    }
    mobileTab.value = 'explanation'
    await nextTick()
  }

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
</script>

<template>
  <div :class="{ 'simple-mode-active': simpleMode }">
    <!-- Mobile-Only Sticky Tab Switcher -->
    <div class="sticky top-[68px] z-20 mb-5 flex rounded-full border border-[#D9DEE6] bg-white p-1 lg:hidden">
      <button
        type="button"
        class="min-h-[44px] flex-1 rounded-full px-3 text-[15px] font-semibold transition-colors"
        :class="
          mobileTab === 'explanation' ? 'bg-[#22262B] text-white' : 'text-[#525B66]'
        "
        @click="mobileTab = 'explanation'"
      >
        {{ copy.mobileTabExplanation }}
      </button>
      <button
        type="button"
        class="min-h-[44px] flex-1 rounded-full px-3 text-[15px] font-semibold transition-colors"
        :class="
          mobileTab === 'document' ? 'bg-[#22262B] text-white' : 'text-[#525B66]'
        "
        @click="mobileTab = 'document'"
      >
        {{ copy.mobileTabDocument }}
      </button>
    </div>

    <!-- Main Two-Column Desktop Layout -->
    <div class="grid gap-7 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
      <!-- LEFT COLUMN (Desktop): Highlighted Paper Document -->
      <div
        class="lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto lg:pr-2"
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

      <!-- RIGHT COLUMN: Explanation Panel -->
      <div
        class="space-y-6 pb-20 lg:pb-0"
        :class="mobileTab === 'explanation' ? 'block' : 'hidden lg:block'"
      >
        <!-- 1. Summary + Language + Read-Aloud + Simple Mode -->
        <section class="rounded-[10px] border border-[#D9DEE6] bg-white p-5 sm:p-6">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[14px] font-bold"
              :class="{
                'border-[#D8658B] bg-[#FF8FB3]/30 text-[#7A1335]': analysis.overallRiskLevel === 'high',
                'border-[#D4B106] bg-[#FFE04D]/45 text-[#5C4500]': analysis.overallRiskLevel === 'medium',
                'border-[#3EA86B] bg-[#8EE0B0]/40 text-[#155934]': analysis.overallRiskLevel === 'low'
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

            <span class="rounded-full border border-[#D9DEE6] bg-[#F6F7F9] px-3 py-1 text-[13px] font-medium text-[#525B66]">
              {{ analysis.pageCountEstimate }}
            </span>
          </div>

          <h1 class="mt-3 text-[22px] font-bold leading-snug text-[#22262B]">
            {{ analysis.documentTitle }}
          </h1>
          <p class="mt-1 text-[14px] text-[#525B66]">
            {{ analysis.documentType }} · {{ analysis.detectedSourceLanguage }}
          </p>

          <!-- Language Switcher -->
          <div class="mt-4 border-t border-[#E7EBF0] pt-4">
            <p class="mb-2 text-[14px] font-semibold text-[#525B66]">{{ copy.readInLanguage }}</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="lang in SUPPORTED_LANGUAGES"
                :key="lang.code"
                type="button"
                :disabled="isTranslating"
                class="min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition-colors disabled:opacity-55"
                :class="
                  language === lang.code
                    ? 'border-[#2F4BA8] bg-[#2F4BA8] text-white'
                    : 'border-[#D9DEE6] bg-white text-[#22262B]'
                "
                @click="emit('update:language', lang.code)"
              >
                {{ lang.nativeLabel }}
              </button>
            </div>
          </div>

          <!-- Reading Controls -->
          <div class="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              v-if="speechSupported"
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-colors"
              :class="
                isSpeaking
                  ? 'border-[#2F4BA8] bg-[#C7D7FF]/45 text-[#22262B]'
                  : 'border-[#D9DEE6] bg-[#F6F7F9] text-[#22262B]'
              "
              @click="handleReadAloud"
            >
              <Pause v-if="isSpeaking && !isPaused" class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
              <Play v-else-if="isSpeaking && isPaused" class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
              <Volume2 v-else class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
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
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D9DEE6] bg-white text-[#22262B]"
              @click="stop"
            >
              <VolumeX class="h-4 w-4" aria-hidden="true" />
            </button>

            <label
              class="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-[#D9DEE6] bg-[#F6F7F9] px-4 text-[15px] font-semibold text-[#22262B]"
            >
              <input
                type="checkbox"
                :checked="simpleMode"
                class="h-4 w-4 accent-[#2F4BA8]"
                @change="emit('update:simpleMode', !simpleMode)"
              />
              {{ copy.simpleModeLabel }}
            </label>
          </div>

          <!-- Plain-Language Summary Content -->
          <div class="mt-5 rounded-[8px] border border-[#E7EBF0] bg-[#F6F7F9] p-4 sm:p-5">
            <div class="mb-2 flex items-center justify-between gap-2">
              <h2 class="text-[17px] font-bold text-[#22262B]">
                {{ simpleMode ? copy.summaryShortTitle : copy.summaryNormalTitle }}
              </h2>
              <span v-if="isTranslating" class="text-[14px] font-semibold text-[#2F4BA8]">
                {{ copy.translatingLabel }}
              </span>
            </div>

            <ol v-if="simpleMode" class="space-y-3 text-[18px] leading-[1.65] text-[#22262B]">
              <li
                v-for="(point, idx) in analysis.simpleSummaryPoints"
                :key="idx"
                class="flex items-start gap-2.5"
              >
                <span
                  class="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2F4BA8] text-[13px] font-bold text-white"
                >
                  {{ idx + 1 }}
                </span>
                <span>{{ point }}</span>
              </li>
            </ol>

            <p v-else class="text-[17px] leading-[1.65] text-[#22262B]">
              {{ analysis.summary }}
            </p>
          </div>
        </section>

        <!-- 2. Risky / One-Sided Terms -->
        <section
          v-if="analysis.riskyTerms.length > 0"
          aria-labelledby="risks-heading"
          class="space-y-3"
        >
          <div class="flex items-baseline justify-between gap-2">
            <h2 id="risks-heading" class="flex items-center gap-2 text-[20px] font-bold text-[#22262B]">
              <ShieldAlert class="h-5 w-5 text-[#A61E4D]" aria-hidden="true" />
              {{ copy.riskSectionTitle(analysis.riskyTerms.length) }}
            </h2>
            <span class="margin-hand text-[19px] text-[#A61E4D]">{{ copy.riskMarginNote }}</span>
          </div>

          <article
            v-for="(risk, idx) in analysis.riskyTerms"
            :id="`card-risk-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-[#FF8FB3]/20 p-5 text-left"
            :class="
              activeCardId === `card-risk-${idx}`
                ? 'border-[#2F4BA8] ring-2 ring-[#2F4BA8]'
                : 'border-[#E05A86]'
            "
            @click="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-risk-${idx}`, `card-risk-${idx}`)"
          >
            <div class="flex flex-wrap items-start justify-between gap-2">
              <h3 class="text-[18px] font-bold text-[#22262B]">{{ risk.title }}</h3>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-bold"
                :class="
                  risk.severity === 'high'
                    ? 'border-[#A61E4D] bg-[#A61E4D] text-white'
                    : 'border-[#A61E4D] bg-white text-[#7A1335]'
                "
              >
                <AlertOctagon v-if="risk.severity === 'high'" class="h-3.5 w-3.5" aria-hidden="true" />
                <AlertTriangle v-else class="h-3.5 w-3.5" aria-hidden="true" />
                {{ risk.severity === 'high' ? copy.riskHigh : copy.riskMedium }}
              </span>
            </div>

            <p class="mt-2.5 text-[17px] leading-relaxed text-[#22262B]">
              {{ risk.whyRisky }}
            </p>

            <div class="mt-3 flex items-start gap-2 rounded-[8px] border border-[#E2B5C5] bg-white px-3.5 py-2.5 text-[15px] text-[#22262B]">
              <HelpCircle class="mt-0.5 h-4 w-4 shrink-0 text-[#2F4BA8]" aria-hidden="true" />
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

        <!-- 3. Key Facts: Deadlines -->
        <section aria-labelledby="deadlines-heading" class="space-y-3">
          <div class="flex items-baseline justify-between gap-2">
            <h2 id="deadlines-heading" class="flex items-center gap-2 text-[20px] font-bold text-[#22262B]">
              <Calendar class="h-5 w-5 text-[#2F4BA8]" aria-hidden="true" />
              {{ copy.deadlinesTitle(analysis.deadlines.length) }}
            </h2>
            <span class="margin-hand text-[19px] text-[#7A5900]">{{ copy.deadlinesMarginNote }}</span>
          </div>

          <p v-if="!analysis.deadlines.length" class="rounded-[10px] border border-[#D9DEE6] bg-white p-4 text-[16px] text-[#525B66]">
            {{ copy.noDeadlines }}
          </p>

          <article
            v-for="(item, idx) in analysis.deadlines"
            :id="`card-deadline-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-white p-5"
            :class="
              activeCardId === `card-deadline-${idx}`
                ? 'border-[#2F4BA8] ring-2 ring-[#2F4BA8]'
                : 'border-[#D9DEE6]'
            "
            @click="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-deadline-${idx}`, `card-deadline-${idx}`)"
          >
            <div class="flex flex-wrap items-start justify-between gap-2">
              <h3 class="text-[17px] font-bold text-[#22262B]">{{ item.title }}</h3>
              <span class="rounded-[6px] bg-[#FFE04D] px-2.5 py-1 text-[14px] font-bold text-[#22262B]">
                {{ item.dateOrTimeframe }}
              </span>
            </div>
            <p class="mt-2 text-[16px] text-[#525B66]">{{ item.details }}</p>

            <div class="mt-3.5 flex flex-wrap gap-2" @click.stop>
              <a
                :href="buildGoogleCalendarUrl(item, analysis.documentTitle)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#2F4BA8] bg-white px-4 text-[14px] font-semibold text-[#2F4BA8]"
              >
                <CalendarPlus class="h-4 w-4" aria-hidden="true" />
                {{ copy.saveToCalendarBtn }}
              </a>
              <button
                type="button"
                class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D9DEE6] bg-[#F6F7F9] px-4 text-[14px] font-semibold text-[#22262B]"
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

        <!-- 4. Amounts & Money -->
        <section aria-labelledby="amounts-heading" class="space-y-3">
          <div class="flex items-baseline justify-between gap-2">
            <h2 id="amounts-heading" class="flex items-center gap-2 text-[20px] font-bold text-[#22262B]">
              <Banknote class="h-5 w-5 text-[#2F4BA8]" aria-hidden="true" />
              {{ copy.amountsTitle(analysis.amounts.length) }}
            </h2>
            <span class="margin-hand text-[19px] text-[#7A5900]">{{ copy.amountsMarginNote }}</span>
          </div>

          <article
            v-for="(item, idx) in analysis.amounts"
            :id="`card-amount-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-white p-5"
            :class="
              activeCardId === `card-amount-${idx}`
                ? 'border-[#2F4BA8] ring-2 ring-[#2F4BA8]'
                : 'border-[#D9DEE6]'
            "
            @click="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-amount-${idx}`, `card-amount-${idx}`)"
          >
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span
                  class="inline-block rounded-[6px] px-2.5 py-0.5 text-[13px] font-bold text-[#22262B]"
                  :class="
                    item.category === 'penalty'
                      ? 'bg-[#FF8FB3]/50'
                      : item.category === 'pay' || item.category === 'benefit'
                        ? 'bg-[#8EE0B0]/55'
                        : 'bg-[#FFE04D]/75'
                  "
                >
                  {{ amountCategoryLabel(item.category) }}
                </span>
                <h3 class="mt-1.5 text-[17px] font-bold text-[#22262B]">{{ item.label }}</h3>
              </div>
              <p class="text-[19px] font-extrabold text-[#22262B]">{{ item.amount }}</p>
            </div>
            <p class="mt-1.5 text-[16px] text-[#525B66]">{{ item.frequencyOrCondition }}</p>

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

        <!-- 5. Obligations -->
        <section aria-labelledby="obligations-heading" class="space-y-3">
          <div class="flex items-baseline justify-between gap-2">
            <h2 id="obligations-heading" class="flex items-center gap-2 text-[20px] font-bold text-[#22262B]">
              <ClipboardList class="h-5 w-5 text-[#2F4BA8]" aria-hidden="true" />
              {{ copy.obligationsTitle(analysis.obligations.length) }}
            </h2>
            <span class="margin-hand text-[19px] text-[#2F4BA8]">{{ copy.obligationsMarginNote }}</span>
          </div>

          <article
            v-for="(item, idx) in analysis.obligations"
            :id="`card-obligation-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-white p-5"
            :class="
              activeCardId === `card-obligation-${idx}`
                ? 'border-[#2F4BA8] ring-2 ring-[#2F4BA8]'
                : 'border-[#D9DEE6]'
            "
            @click="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-obligation-${idx}`, `card-obligation-${idx}`)"
          >
            <h3 class="text-[17px] font-bold text-[#22262B]">{{ item.title }}</h3>
            <p class="mt-1.5 text-[16px] text-[#525B66]">{{ item.description }}</p>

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

        <!-- 6. Consequences -->
        <section aria-labelledby="consequences-heading" class="space-y-3">
          <h2 id="consequences-heading" class="flex items-center gap-2 text-[20px] font-bold text-[#22262B]">
            <FileWarning class="h-5 w-5 text-[#A61E4D]" aria-hidden="true" />
            {{ copy.consequencesTitle(analysis.consequences.length) }}
          </h2>

          <article
            v-for="(item, idx) in analysis.consequences"
            :id="`card-consequence-${idx}`"
            :key="idx"
            role="button"
            tabindex="0"
            class="cursor-pointer rounded-[10px] border bg-white p-5"
            :class="
              activeCardId === `card-consequence-${idx}`
                ? 'border-[#2F4BA8] ring-2 ring-[#2F4BA8]'
                : 'border-[#D9DEE6]'
            "
            @click="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
            @keydown.enter.prevent="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
            @keydown.space.prevent="locateInDocument(`hl-consequence-${idx}`, `card-consequence-${idx}`)"
          >
            <p class="text-[15px] font-semibold text-[#525B66]">{{ copy.ifPrefix }} {{ item.trigger }}</p>
            <p class="mt-1 text-[17px] font-bold text-[#22262B]">{{ item.consequence }}</p>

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

        <!-- 7. Interactive Next-Steps Checklist -->
        <section
          aria-labelledby="checklist-heading"
          class="rounded-[10px] border border-[#D9DEE6] bg-white p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="checklist-heading" class="text-[20px] font-bold text-[#22262B]">
              {{ copy.checklistTitle }}
            </h2>
            <span class="rounded-full bg-[#8EE0B0]/45 px-3 py-1 text-[14px] font-bold text-[#155934]">
              {{ copy.checklistProgress(completedCount, totalSteps) }}
            </span>
          </div>

          <div
            class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E7EBF0]"
            role="progressbar"
            :aria-valuenow="completedCount"
            :aria-valuemin="0"
            :aria-valuemax="totalSteps"
          >
            <div
              class="h-full rounded-full bg-[#3EA86B] transition-[width] duration-300"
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
                    ? 'border-[#3EA86B] bg-[#8EE0B0]/35 text-[#22262B]'
                    : 'border-[#D9DEE6] bg-white text-[#22262B]'
                "
                @click="emit('toggle-step', step.id)"
              >
                <span
                  class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2"
                  :class="
                    checkedSteps[step.id]
                      ? 'border-[#1D6F42] bg-[#1D6F42] text-white'
                      : 'border-[#7B8491] bg-white text-transparent'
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
                      class="rounded bg-[#FF8FB3]/45 px-2 py-0.5 font-bold text-[#7A1335]"
                    >
                      {{ copy.priorityBadge }}
                    </span>
                    <span v-if="checkedSteps[step.id]" class="font-semibold text-[#155934]">
                      {{ copy.doneBadge }}
                    </span>
                    <span v-if="step.relatedClause" class="text-[#525B66]">
                      {{ step.relatedClause }}
                    </span>
                  </div>
                </div>
              </button>
            </li>
          </ul>
        </section>

        <!-- 8. Desktop Inline Chat Notes -->
        <div class="hidden lg:block">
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

        <!-- 9. Specific "When to Consult a Professional" Section -->
        <section
          aria-labelledby="pro-advice-heading"
          class="rounded-[10px] border border-[#D9DEE6] bg-white p-5 sm:p-6"
        >
          <div class="flex items-start gap-3">
            <Scale class="mt-0.5 h-5 w-5 shrink-0 text-[#2F4BA8]" aria-hidden="true" />
            <div class="space-y-2.5 text-[16px] leading-relaxed text-[#22262B]">
              <h2 id="pro-advice-heading" class="text-[18px] font-bold">
                {{ copy.proTitle }}
              </h2>
              <p class="text-[#525B66]">
                {{ analysis.professionalAdviceNote }}
              </p>
              <ul class="list-disc space-y-1.5 pl-5 text-[15px] text-[#22262B]">
                <li v-for="(bullet, idx) in copy.proBullets" :key="idx">{{ bullet }}</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- MOBILE-ONLY Floating Button to Open Chat Bottom Sheet -->
    <div class="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:hidden">
      <button
        type="button"
        class="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#2F4BA8] px-6 text-[16px] font-semibold text-white"
        @click="mobileChatOpen = true"
      >
        <MessageSquareText class="h-5 w-5" aria-hidden="true" />
        {{ copy.mobileChatBtn }}
        <span
          v-if="chatMessages.length"
          class="rounded-full bg-white/20 px-2 py-0.5 text-[13px] font-bold"
        >
          {{ chatMessages.length }}
        </span>
      </button>
    </div>

    <!-- MOBILE-ONLY Chat Bottom Sheet -->
    <div
      v-if="mobileChatOpen"
      class="fixed inset-0 z-50 flex flex-col justify-end bg-[#22262B]/50 lg:hidden"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.chatTitle"
      @click.self="mobileChatOpen = false"
      @keydown.esc="mobileChatOpen = false"
    >
      <div class="max-h-[85vh] overflow-y-auto rounded-t-[16px] bg-white">
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7EBF0] bg-white px-4 py-3">
          <div>
            <h2 class="text-[17px] font-bold text-[#22262B]">{{ copy.chatTitle }}</h2>
            <p class="text-[13px] text-[#525B66]">{{ copy.chatSheetSubtitle }}</p>
          </div>
          <button
            type="button"
            aria-label="Close Q&A"
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D9DEE6] text-[#22262B]"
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
