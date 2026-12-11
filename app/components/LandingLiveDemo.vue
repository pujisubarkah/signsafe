<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertTriangle, RotateCcw, Sparkles } from 'lucide-vue-next'
import type { LanguageCode } from '../../shared/types/contract'
import { getUiCopy } from '../utils/i18n'

const props = defineProps<{
  language: LanguageCode
}>()

const copy = computed(() => getUiCopy(props.language))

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
  <section aria-labelledby="demo-heading" class="space-y-4">
    <div class="max-w-2xl">
      <h1 id="demo-heading" class="text-[26px] font-bold leading-tight text-[#22262B] sm:text-[32px]">
        {{ copy.demoTitle }}
      </h1>
      <p class="mt-2 text-[17px] leading-relaxed text-[#525B66]">
        {{ copy.demoSubtitle }}
      </p>
    </div>

    <!-- Live Interactive Clause Paper Demo -->
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
      <!-- Paper Snippet -->
      <div class="document-paper p-5 sm:p-7">
        <div class="mb-3 flex items-center justify-between border-b border-[#E5E0D5] pb-2.5 text-[14px] text-[#525B66]">
          <span class="font-semibold text-[#22262B]">{{ copy.demoPaperHeader }}</span>
          <span class="margin-hand text-[20px] text-[#2F4BA8]">
            {{ isExplained ? copy.demoMarginMarked : copy.demoMarginOriginal }}
          </span>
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

        <div v-if="isExplained" class="mt-4 flex flex-wrap gap-3 text-[13px] font-medium text-[#22262B]">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] bg-[#C7D7FF]" />
            {{ copy.demoLegendObligation }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] bg-[#FFE04D]" />
            {{ copy.demoLegendMoney }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block h-3 w-3 rounded-[2px] bg-[#FF8FB3]" />
            {{ copy.demoLegendRisk }}
          </span>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[16px] font-semibold transition-colors"
            :class="
              isExplained
                ? 'border border-[#D9DEE6] bg-white text-[#22262B]'
                : 'bg-[#2F4BA8] text-white'
            "
            @click="toggleExplain"
          >
            <RotateCcw v-if="isExplained" class="h-4 w-4" aria-hidden="true" />
            <Sparkles v-else class="h-4 w-4" aria-hidden="true" />
            {{ isExplained ? copy.demoBtnOriginal : copy.demoBtnExplain }}
          </button>
          <span v-if="!isExplained" class="text-[14px] text-[#525B66]">
            {{ copy.demoBtnHint }}
          </span>
        </div>
      </div>

      <!-- Plain-Language Output Card -->
      <div
        class="rounded-[10px] border p-5 sm:p-6"
        :class="
          isExplained
            ? 'border-[#D9DEE6] bg-white'
            : 'border-dashed border-[#C7CDD8] bg-[#F6F7F9]'
        "
      >
        <template v-if="isExplained">
          <h2 class="text-[18px] font-bold text-[#22262B]">{{ copy.demoOutputTitle }}</h2>

          <ul class="mt-3.5 space-y-3 text-[17px] leading-relaxed text-[#22262B]">
            <li class="rounded-[8px] border border-[#8BA7EB]/60 bg-[#C7D7FF]/30 px-3.5 py-2.5">
              <strong class="font-semibold">{{ copy.demoPointObligationLead }}</strong>
              {{ copy.demoPointObligationBody }}
            </li>
            <li class="rounded-[8px] border border-[#D9BC2B]/70 bg-[#FFE04D]/30 px-3.5 py-2.5">
              <strong class="font-semibold">{{ copy.demoPointMoneyLead }}</strong>
              {{ copy.demoPointMoneyBody }}
            </li>
            <li class="rounded-[8px] border border-[#E05A86] bg-[#FF8FB3]/25 px-3.5 py-2.5">
              <div class="flex items-center gap-1.5 font-bold text-[#8E163E]">
                <AlertTriangle class="h-4 w-4 shrink-0" aria-hidden="true" />
                {{ copy.demoPointRiskTitle }}
              </div>
              <p class="mt-1 text-[16px]">{{ copy.demoPointRiskBody }}</p>
            </li>
          </ul>
        </template>

        <template v-else>
          <h2 class="text-[17px] font-bold text-[#22262B]">{{ copy.demoPlaceholderTitle }}</h2>
          <p class="mt-2 text-[16px] leading-relaxed text-[#525B66]">
            {{ copy.demoPlaceholderBody }}
          </p>
        </template>
      </div>
    </div>
  </section>
</template>
