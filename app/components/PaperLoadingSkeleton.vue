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
    <!-- Left: Paper-shaped skeleton -->
    <div class="document-paper p-6 sm:p-9">
      <div class="mb-6 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
        <span class="truncate text-[15px] font-semibold text-[#22262B]">
          {{ props.fileName || copy.loadingSteps[0] }}
        </span>
        <span class="margin-hand shrink-0 text-[19px] text-[#2F4BA8]">
          {{ copy.loadingHandNote }}
        </span>
      </div>

      <div class="space-y-4">
        <div class="skeleton-line h-5 w-3/4 rounded-[2px] bg-[#E5E0D5]" />
        <div class="space-y-2.5 pt-2">
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#ECE8DF]" />
          <div class="skeleton-line h-4 w-11/12 rounded-[2px] bg-[#FFE04D]/45" />
          <div class="skeleton-line h-4 w-5/6 rounded-[2px] bg-[#ECE8DF]" />
        </div>
        <div class="space-y-2.5 pt-3">
          <div class="skeleton-line h-4 w-2/5 rounded-[2px] bg-[#E5E0D5]" />
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#ECE8DF]" />
          <div class="skeleton-line h-4 w-4/5 rounded-[2px] bg-[#FF8FB3]/40" />
          <div class="skeleton-line h-4 w-11/12 rounded-[2px] bg-[#ECE8DF]" />
        </div>
        <div class="space-y-2.5 pt-3">
          <div class="skeleton-line h-4 w-1/3 rounded-[2px] bg-[#E5E0D5]" />
          <div class="skeleton-line h-4 w-full rounded-[2px] bg-[#C7D7FF]/50" />
          <div class="skeleton-line h-4 w-3/4 rounded-[2px] bg-[#ECE8DF]" />
        </div>
      </div>
    </div>

    <!-- Right: Honest progress panel -->
    <div class="rounded-[10px] border border-[#D9DEE6] bg-white p-6">
      <h2 class="text-[19px] font-bold text-[#22262B]">
        {{ copy.loadingSteps[currentStepIdx] }}
      </h2>
      <p class="mt-2 text-[16px] text-[#525B66]">
        {{ copy.loadingHelp }}
      </p>

      <ol class="mt-5 space-y-2.5 text-[15px]">
        <li
          v-for="(label, idx) in copy.loadingSteps"
          :key="label"
          class="flex items-center gap-2.5"
          :class="
            idx <= currentStepIdx ? 'font-semibold text-[#22262B]' : 'text-[#7B8491]'
          "
        >
          <span
            class="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            :class="
              idx < currentStepIdx
                ? 'bg-[#3EA86B]'
                : idx === currentStepIdx
                  ? 'bg-[#2F4BA8]'
                  : 'bg-[#D9DEE6]'
            "
          />
          <span>{{ label }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>
