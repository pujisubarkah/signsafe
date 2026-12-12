<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { LanguageCode } from '../../shared/types/contract'
import { getUiCopy } from '../utils/i18n'

const props = defineProps<{
  fileName?: string
  language: LanguageCode
}>()

const copy = computed(() => getUiCopy(props.language))
const currentStepIdx = ref(0)
let intervalId: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  intervalId = setInterval(() => {
    if (currentStepIdx.value < copy.value.loadingSteps.length - 1) {
      currentStepIdx.value += 1
    }
  }, 2200)
})

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]"
  >
    <div class="document-paper p-6 sm:p-9">
      <div class="folio-rule mb-6 flex items-center justify-between pb-3">
        <span class="truncate text-[15px] font-semibold text-[#162230]">
          {{ props.fileName || copy.loadingSteps[0] }}
        </span>
        <span class="margin-hand shrink-0 text-[19px] text-[#1565A8]">
          {{ copy.loadingHandNote }}
        </span>
      </div>

      <div class="space-y-4">
        <div class="skeleton-line h-5 w-3/4 rounded-[2px] bg-[#D6E5F4]" />
        <div class="space-y-2.5 pt-2">
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#E5EFF9]" />
          <div class="skeleton-line h-4 w-11/12 rounded-[2px] bg-[#FFE066]/55" />
          <div class="skeleton-line h-4 w-5/6 rounded-[2px] bg-[#E5EFF9]" />
        </div>
        <div class="space-y-2.5 pt-3">
          <div class="skeleton-line h-4 w-2/5 rounded-[2px] bg-[#D6E5F4]" />
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#E5EFF9]" />
          <div class="skeleton-line h-4 w-4/5 rounded-[2px] bg-[#FFA3BA]/45" />
          <div class="skeleton-line h-4 w-11/12 rounded-[2px] bg-[#E5EFF9]" />
        </div>
        <div class="space-y-2.5 pt-3">
          <div class="skeleton-line h-4 w-1/3 rounded-[2px] bg-[#D6E5F4]" />
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#B8DDFB]/55" />
          <div class="skeleton-line h-4 w-3/4 rounded-[2px] bg-[#E5EFF9]" />
        </div>
      </div>
    </div>

    <div class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-6">
      <h2 class="font-editorial text-[21px] font-bold text-[#162230]">
        {{ copy.loadingSteps[currentStepIdx] }}
      </h2>
      <p class="mt-2 text-[16px] text-[#4A6078]">
        {{ copy.loadingHelp }}
      </p>

      <ol class="mt-5 space-y-2.5 text-[15px]">
        <li
          v-for="(label, idx) in copy.loadingSteps"
          :key="label"
          class="flex items-center gap-2.5"
          :class="
            idx <= currentStepIdx ? 'font-semibold text-[#162230]' : 'text-[#5F7894]'
          "
        >
          <span
            class="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            :class="
              idx < currentStepIdx
                ? 'bg-[#1E6B43]'
                : idx === currentStepIdx
                  ? 'bg-[#1565A8]'
                  : 'bg-[#C5D9EC]'
            "
          />
          <span>{{ label }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>
