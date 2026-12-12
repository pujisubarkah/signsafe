<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  FileText,
  Loader2,
  Minus,
  TrendingDown,
  TrendingUp,
  Upload,
  X
} from 'lucide-vue-next'
import type {
  ContractComparison,
  DocumentFilePayload,
  LanguageCode
} from '../../shared/types/contract'
import { fetchSamplePayload, fileToPayload } from '../utils/fileHelpers'
import { formatActionableErrorLocalized, getUiCopy } from '../utils/i18n'

const props = defineProps<{
  language: LanguageCode
  simpleMode: boolean
  customApiKey?: string
}>()

const copy = computed(() => getUiCopy(props.language))

const version1Files = ref<DocumentFilePayload[]>([])
const version2Files = ref<DocumentFilePayload[]>([])
const comparison = ref<ContractComparison | null>(null)
const isComparing = ref(false)
const errorMessage = ref('')

async function handleFileSelect(event: Event, slot: 1 | 2) {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return
  errorMessage.value = ''

  try {
    const payloads: DocumentFilePayload[] = []
    for (const file of Array.from(input.files).slice(0, 3)) {
      payloads.push(await fileToPayload(file))
    }
    if (slot === 1) version1Files.value = payloads
    else version2Files.value = payloads
    comparison.value = null
  } catch (err: any) {
    errorMessage.value = formatActionableErrorLocalized(
      err?.message || 'Could not read file.',
      props.language
    )
  } finally {
    input.value = ''
  }
}

async function loadSampleVersions() {
  errorMessage.value = ''
  isComparing.value = true
  try {
    const [v1, v2] = await Promise.all([
      fetchSamplePayload(
        '/samples/sample-contract-v1.pdf',
        'sample-contract-v1-draft.pdf',
        'application/pdf'
      ),
      fetchSamplePayload(
        '/samples/sample-contract-v2.pdf',
        'sample-contract-v2-revised.pdf',
        'application/pdf'
      )
    ])
    version1Files.value = [v1]
    version2Files.value = [v2]
    await runComparison()
  } catch (err: any) {
    errorMessage.value = formatActionableErrorLocalized(
      err?.message || 'Could not load sample documents.',
      props.language
    )
    isComparing.value = false
  }
}

async function runComparison() {
  if (!version1Files.value.length || !version2Files.value.length) return
  errorMessage.value = ''
  isComparing.value = true

  try {
    const headers: Record<string, string> = {}
    if (props.customApiKey) {
      headers['x-gemini-api-key'] = props.customApiKey
    }

    comparison.value = await $fetch<ContractComparison>('/api/compare', {
      method: 'POST',
      headers,
      body: {
        version1: version1Files.value,
        version2: version2Files.value,
        language: props.language,
        simpleMode: props.simpleMode
      }
    })
  } catch (err: any) {
    const raw =
      err?.data?.statusMessage || err?.statusMessage || err?.message || 'Comparison failed.'
    errorMessage.value = formatActionableErrorLocalized(raw, props.language)
  } finally {
    isComparing.value = false
  }
}

function clearCompare() {
  version1Files.value = []
  version2Files.value = []
  comparison.value = null
  errorMessage.value = ''
}

defineExpose({ clearCompare, loadSampleVersions })
</script>

<template>
  <div class="space-y-6">
    <section class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="max-w-2xl">
          <h1 class="font-editorial text-[26px] font-bold text-[#162230]">
            {{ copy.compareTitle }}
          </h1>
          <p class="mt-1.5 text-[17px] leading-relaxed text-[#4A6078]">
            {{ copy.compareSubtitle }}
          </p>
        </div>

        <button
          type="button"
          :disabled="isComparing"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1565A8] bg-[#FFFFFF] px-4 text-[15px] font-semibold text-[#1565A8] disabled:opacity-50"
          @click="loadSampleVersions"
        >
          {{ copy.trySampleBtn }}
        </button>
      </div>

      <div class="mt-5 grid gap-4 md:grid-cols-2">
        <div class="rounded-[10px] border border-dashed border-[#8EB8DF] bg-[#EEF5FB] p-4">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[15px] font-bold text-[#162230]">{{ copy.version1Title }}</span>
            <button
              v-if="version1Files.length"
              type="button"
              aria-label="Clear version 1"
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#4A6078]"
              @click="version1Files = []"
            >
              <X class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div v-if="version1Files.length" class="space-y-2">
            <div
              v-for="f in version1Files"
              :key="f.name"
              class="flex items-center gap-2 rounded-[8px] border border-[#C5D9EC] bg-[#FFFFFF] px-3 py-2.5 text-[15px] font-medium text-[#162230]"
            >
              <FileText class="h-4 w-4 shrink-0 text-[#1565A8]" aria-hidden="true" />
              <span class="truncate">{{ f.name }}</span>
            </div>
          </div>

          <label
            v-else
            class="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-[8px] px-3 py-5 text-center"
          >
            <Upload class="mb-2 h-5 w-5 text-[#1565A8]" aria-hidden="true" />
            <span class="text-[16px] font-semibold text-[#162230]">{{ copy.uploadVersion1 }}</span>
            <span class="mt-0.5 text-[14px] text-[#4A6078]">{{ copy.uploadSubHint }}</span>
            <input
              type="file"
              accept=".pdf,image/*"
              multiple
              class="hidden"
              @change="(e) => handleFileSelect(e, 1)"
            />
          </label>
        </div>

        <div class="rounded-[10px] border border-dashed border-[#8EB8DF] bg-[#EEF5FB] p-4">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[15px] font-bold text-[#162230]">{{ copy.version2Title }}</span>
            <button
              v-if="version2Files.length"
              type="button"
              aria-label="Clear version 2"
              class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#4A6078]"
              @click="version2Files = []"
            >
              <X class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div v-if="version2Files.length" class="space-y-2">
            <div
              v-for="f in version2Files"
              :key="f.name"
              class="flex items-center gap-2 rounded-[8px] border border-[#C5D9EC] bg-[#FFFFFF] px-3 py-2.5 text-[15px] font-medium text-[#162230]"
            >
              <FileText class="h-4 w-4 shrink-0 text-[#1565A8]" aria-hidden="true" />
              <span class="truncate">{{ f.name }}</span>
            </div>
          </div>

          <label
            v-else
            class="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-[8px] px-3 py-5 text-center"
          >
            <Upload class="mb-2 h-5 w-5 text-[#1565A8]" aria-hidden="true" />
            <span class="text-[16px] font-semibold text-[#162230]">{{ copy.uploadVersion2 }}</span>
            <span class="mt-0.5 text-[14px] text-[#4A6078]">{{ copy.uploadSubHint }}</span>
            <input
              type="file"
              accept=".pdf,image/*"
              multiple
              class="hidden"
              @change="(e) => handleFileSelect(e, 2)"
            />
          </label>
        </div>
      </div>

      <p
        v-if="errorMessage"
        role="alert"
        class="mt-4 rounded-[8px] border border-[#D4627E] bg-[#FFA3BA]/25 px-4 py-3 text-[15px] text-[#162230]"
      >
        {{ errorMessage }}
      </p>

      <div class="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          :disabled="isComparing || !version1Files.length || !version2Files.length"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1565A8] px-6 text-[16px] font-semibold text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-45"
          @click="runComparison"
        >
          <Loader2 v-if="isComparing" class="h-4 w-4 animate-spin" aria-hidden="true" />
          <ArrowRightLeft v-else class="h-4 w-4" aria-hidden="true" />
          {{ isComparing ? copy.comparingBtn : copy.compareBtn }}
        </button>

        <button
          v-if="version1Files.length || version2Files.length || comparison"
          type="button"
          class="inline-flex min-h-[44px] items-center rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-5 text-[15px] font-semibold text-[#162230]"
          @click="clearCompare"
        >
          {{ copy.clearBtn }}
        </button>
      </div>
    </section>

    <div v-if="comparison" class="space-y-5">
      <section
        class="rounded-[10px] border p-5 sm:p-6"
        :class="{
          'border-[#D4627E] bg-[#FFA3BA]/22': comparison.overallVerdict === 'worse_for_worker',
          'border-[#4EA874] bg-[#9BE3B8]/30': comparison.overallVerdict === 'better_for_worker',
          'border-[#C99B00] bg-[#FFE066]/25': comparison.overallVerdict === 'mixed',
          'border-[#C5D9EC] bg-[#FAFCFF]': comparison.overallVerdict === 'mostly_formatting'
        }"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div
            class="ink-stamp text-[12px]"
            :class="{
              'ink-stamp-high': comparison.overallVerdict === 'worse_for_worker',
              'ink-stamp-low': comparison.overallVerdict === 'better_for_worker',
              'ink-stamp-medium':
                comparison.overallVerdict === 'mixed' ||
                comparison.overallVerdict === 'mostly_formatting'
            }"
          >
            <TrendingDown
              v-if="comparison.overallVerdict === 'worse_for_worker'"
              class="h-4 w-4"
              aria-hidden="true"
            />
            <TrendingUp
              v-else-if="comparison.overallVerdict === 'better_for_worker'"
              class="h-4 w-4"
              aria-hidden="true"
            />
            <AlertTriangle v-else class="h-4 w-4" aria-hidden="true" />
            <span>
              {{
                comparison.overallVerdict === 'worse_for_worker'
                  ? copy.verdictWorse
                  : comparison.overallVerdict === 'better_for_worker'
                    ? copy.verdictBetter
                    : comparison.overallVerdict === 'mixed'
                      ? copy.verdictMixed
                      : copy.verdictFormatting
              }}
            </span>
          </div>
        </div>

        <p class="mt-4 text-[17px] leading-relaxed text-[#162230]">{{ comparison.summary }}</p>

        <div
          v-if="comparison.newRisksIntroduced?.length"
          class="mt-4 rounded-[8px] border border-[#D4627E] bg-[#FFFFFF] p-4"
        >
          <p class="text-[15px] font-bold text-[#8B1723]">{{ copy.newRisksTitle }}</p>
          <ul class="mt-2 space-y-2 text-[16px] text-[#162230]">
            <li
              v-for="(risk, idx) in comparison.newRisksIntroduced"
              :key="idx"
              class="flex items-start gap-2"
            >
              <AlertTriangle class="mt-1 h-4 w-4 shrink-0 text-[#9E1F2A]" aria-hidden="true" />
              <span>{{ risk }}</span>
            </li>
          </ul>
        </div>

        <div class="mt-4 rounded-[8px] border border-[#C5D9EC] bg-[#FFFFFF] p-4 text-[16px] text-[#162230]">
          <strong>{{ copy.recommendedActionLead }}</strong> {{ comparison.recommendedAction }}
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="font-editorial text-[21px] font-bold text-[#162230]">
          {{ copy.changesListTitle(comparison.changes.length) }}
        </h2>

        <article
          v-for="(change, idx) in comparison.changes"
          :key="idx"
          class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-editorial text-[19px] font-bold text-[#162230]">{{ change.topic }}</h3>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-ledger text-[13px] text-[#1B6FA8]">{{ change.location }}</span>
              <span
                class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-bold"
                :class="{
                  'bg-[#9BE3B8]/60 text-[#145032]': change.impact === 'better_for_worker',
                  'bg-[#FFA3BA]/55 text-[#8B1723]': change.impact === 'worse_for_worker',
                  'bg-[#DCEBF8] text-[#162230]': change.impact === 'neutral'
                }"
              >
                <CheckCircle2
                  v-if="change.impact === 'better_for_worker'"
                  class="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <AlertTriangle
                  v-else-if="change.impact === 'worse_for_worker'"
                  class="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <Minus v-else class="h-3.5 w-3.5" aria-hidden="true" />
                {{
                  change.impact === 'better_for_worker'
                    ? copy.impactBetter
                    : change.impact === 'worse_for_worker'
                      ? copy.impactWorse
                      : copy.impactNeutral
                }}
              </span>
            </div>
          </div>

          <p class="mt-2 text-[17px] leading-relaxed text-[#162230]">{{ change.explanation }}</p>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <div class="document-paper p-4">
              <p class="text-[13px] font-bold text-[#1B6FA8]">{{ copy.version1Label }}</p>
              <p class="mt-1.5 font-serif text-[16px] leading-[1.6] text-[#162230]">
                “{{ change.version1Quote }}”
              </p>
            </div>
            <div class="document-paper p-4">
              <p class="text-[13px] font-bold text-[#1B6FA8]">{{ copy.version2Label }}</p>
              <p
                class="mt-1.5 font-serif text-[16px] leading-[1.6] text-[#162230]"
                :class="
                  change.impact === 'worse_for_worker'
                    ? 'bg-[#FFA3BA]/40 px-1'
                    : change.impact === 'better_for_worker'
                      ? 'bg-[#9BE3B8]/45 px-1'
                      : ''
                "
              >
                “{{ change.version2Quote }}”
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  </div>
</template>
