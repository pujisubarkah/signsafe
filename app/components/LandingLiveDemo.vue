<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertOctagon, AlertTriangle, RotateCcw, Sparkles } from 'lucide-vue-next'
import type { LanguageCode } from '../../shared/types/contract'
import { getUiCopy } from '../utils/i18n'

const props = defineProps<{
  language: LanguageCode
}>()

const emit = defineEmits<{
  'select-language': [lang: LanguageCode]
}>()

const copy = computed(() => getUiCopy(props.language))

const langPills: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Indonesia' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'jv', label: 'Basa Jawa' }
]

const isExplained = ref(false)
const hasSwept = ref(false)

function toggleExplain() {
  if (isExplained.value) {
    isExplained.value = false
    hasSwept.value = false
    return
  }
  isExplained.value = true
  if (import.meta.client) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hasSwept.value = true
      })
    })
  } else {
    hasSwept.value = true
  }
}
</script>

<template>
  <section aria-labelledby="demo-heading" class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[#C5D9EC] pb-5">
      <div class="max-w-2xl">
        <h1
          id="demo-heading"
          class="font-editorial text-[28px] font-bold leading-[1.2] text-[#162230] sm:text-[36px]"
        >
          {{ copy.demoTitle }}
        </h1>
        <p class="mt-2.5 text-[17px] leading-relaxed text-[#4A6078]">
          {{ copy.demoSubtitle }}
        </p>
      </div>

      <!-- Subtle Heritage Bridge Pill (Vāc · India x Jawa) — Clickable Language Quick-Switch -->
      <div class="space-y-2 sm:text-right">
        <p class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1B6FA8]">
          <span lang="sa" class="text-[15px]">वाच्</span>
          <span>·</span>
          <span>{{ copy.demoVacBadge }}</span>
        </p>
        <div class="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold sm:justify-end">
          <button
            v-for="pill in langPills"
            :key="pill.code"
            type="button"
            class="min-h-[36px] rounded-full border px-3 py-1 transition-colors"
            :class="
              language === pill.code
                ? 'border-[#1565A8] bg-[#1565A8] text-[#FFFFFF]'
                : 'border-[#C5D9EC] bg-[#FAFCFF] text-[#162230]'
            "
            @click="emit('select-language', pill.code)"
          >
            {{ pill.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Live Interactive Archival Clause Folio Demo -->
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
      <!-- Physical Paper Folio Snippet -->
      <div class="document-paper p-5 sm:p-7">
        <div class="folio-rule mb-4 flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <span class="block text-[13px] font-semibold text-[#1B6FA8]">
              {{ copy.demoPaperHeader }}
            </span>
            <span class="margin-hand text-[19px] text-[#1565A8]">
              {{ isExplained ? copy.demoMarginMarked : copy.demoMarginOriginal }}
            </span>
          </div>

          <!-- Tilted Red Ink Stamp appears once Explained -->
          <div v-if="isExplained" class="ink-stamp ink-stamp-high text-[12px]">
            <AlertOctagon class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ copy.demoStampText }}</span>
          </div>
        </div>

        <p class="document-prose">
          6.2 Early Resignation: If the Employee resigns prior to completing the
          <span
            class="hl-mark hl-blue"
            :class="{ 'hl-swept': hasSwept }"
            style="transition-delay: 0ms"
          >twenty-four (24) month term ending 14 January 2029</span>,
          the Employee shall pay
          <span
            class="hl-mark hl-yellow"
            :class="{ 'hl-swept': hasSwept }"
            style="transition-delay: 140ms"
          >liquidated damages of USD 3,750 within 14 days</span>.
          7.2 Safekeeping: The Employee agrees to
          <span
            class="hl-mark hl-pink"
            :class="{ 'hl-swept': hasSwept }"
            style="transition-delay: 280ms"
          >surrender their original passport to HR within 48 hours of arrival</span>
          until contract completion.
        </p>

        <div v-if="isExplained" class="mt-4 flex flex-wrap gap-3 text-[13px] font-medium text-[#162230]">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] border border-[#68B5EE] bg-[#B8DDFB]" />
            {{ copy.demoLegendObligation }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] border border-[#D4B106] bg-[#FFE066]" />
            {{ copy.demoLegendMoney }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] border border-[#D8658B] bg-[#FFA3BA]" />
            {{ copy.demoLegendRisk }}
          </span>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[16px] font-semibold transition-colors"
            :class="
              isExplained
                ? 'border border-[#8EB8DF] bg-[#FAFCFF] text-[#162230]'
                : 'bg-[#1565A8] text-[#FFFFFF]'
            "
            @click="toggleExplain"
          >
            <RotateCcw v-if="isExplained" class="h-4 w-4" aria-hidden="true" />
            <Sparkles v-else class="h-4 w-4" aria-hidden="true" />
            {{ isExplained ? copy.demoBtnOriginal : copy.demoBtnExplain }}
          </button>
          <span v-if="!isExplained" class="text-[14px] text-[#4A6078]">
            {{ copy.demoBtnHint }}
          </span>
        </div>
      </div>

      <!-- Editorial Inspection Ledger Card -->
      <div
        class="rounded-[10px] border p-5 sm:p-6"
        :class="
          isExplained
            ? 'border-[#C5D9EC] bg-[#FAFCFF]'
            : 'border-dashed border-[#8EB8DF] bg-[#DCEBF8]/60'
        "
      >
        <template v-if="isExplained">
          <h2 class="font-editorial text-[20px] font-bold text-[#162230]">
            {{ copy.demoOutputTitle }}
          </h2>

          <!-- Quick Monospace Audit Figures -->
          <div class="mt-3 grid grid-cols-3 gap-2 border-y border-[#C5D9EC] py-3 text-center">
            <div>
              <span class="font-ledger block text-[16px] font-bold text-[#162230]">24 mo</span>
              <span class="text-[12px] text-[#4A6078]">{{ copy.demoStatLockin }}</span>
            </div>
            <div class="border-x border-[#C5D9EC]">
              <span class="font-ledger block text-[16px] font-bold text-[#9E1F2A]">USD 3,750</span>
              <span class="text-[12px] text-[#4A6078]">{{ copy.demoStatPenalty }}</span>
            </div>
            <div>
              <span class="font-ledger block text-[16px] font-bold text-[#9E1F2A]">48 hrs</span>
              <span class="text-[12px] text-[#4A6078]">{{ copy.demoStatPassport }}</span>
            </div>
          </div>

          <ul class="mt-4 space-y-3 text-[16px] leading-relaxed text-[#162230]">
            <li class="rounded-[8px] border border-[#68B5EE]/70 bg-[#B8DDFB]/35 px-3.5 py-2.5">
              <strong class="font-semibold">{{ copy.demoPointObligationLead }}</strong>
              {{ copy.demoPointObligationBody }}
            </li>
            <li class="rounded-[8px] border border-[#D4B106]/80 bg-[#FFE066]/35 px-3.5 py-2.5">
              <strong class="font-semibold">{{ copy.demoPointMoneyLead }}</strong>
              {{ copy.demoPointMoneyBody }}
            </li>
            <li class="rounded-[8px] border border-[#C94D6D] bg-[#FFA3BA]/30 px-3.5 py-2.5">
              <div class="flex items-center gap-1.5 font-bold text-[#8B1723]">
                <AlertTriangle class="h-4 w-4 shrink-0" aria-hidden="true" />
                {{ copy.demoPointRiskTitle }}
              </div>
              <p class="mt-1">{{ copy.demoPointRiskBody }}</p>
            </li>
          </ul>
        </template>

        <template v-else>
          <h2 class="font-editorial text-[19px] font-bold text-[#162230]">
            {{ copy.demoPlaceholderTitle }}
          </h2>
          <p class="mt-2 text-[16px] leading-relaxed text-[#4A6078]">
            {{ copy.demoPlaceholderBody }}
          </p>
        </template>
      </div>
    </div>
  </section>
</template>
