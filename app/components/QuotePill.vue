<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpLeft } from 'lucide-vue-next'
import type { LanguageCode } from '../../shared/types/contract'
import type { HighlightColor } from '../utils/documentPaper'
import { getUiCopy } from '../utils/i18n'

const props = withDefaults(
  defineProps<{
    quote: string
    location?: string
    color?: HighlightColor
    interactive?: boolean
    language?: LanguageCode
  }>(),
  {
    color: 'yellow',
    interactive: false,
    language: 'en'
  }
)

const emit = defineEmits<{
  locate: []
}>()

const copy = computed(() => getUiCopy(props.language))

const barClass = computed(() => {
  switch (props.color) {
    case 'pink':
      return 'border-l-[#E05A86] bg-[#FFF8FA]'
    case 'blue':
      return 'border-l-[#2F4BA8] bg-[#F5F8FF]'
    case 'green':
      return 'border-l-[#3EA86B] bg-[#F3FBF6]'
    default:
      return 'border-l-[#D4B106] bg-[#FFFDF2]'
  }
})
</script>

<template>
  <div
    class="mt-3 rounded-[6px] border border-[#E2E6ED] border-l-4 px-3.5 py-2.5"
    :class="barClass"
  >
    <p class="font-serif text-[15px] italic leading-[1.55] text-[#22262B]">
      “{{ quote }}”
    </p>
    <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
      <span v-if="location" class="font-medium text-[#525B66]">
        {{ location }}
      </span>
      <button
        v-if="interactive"
        type="button"
        class="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[#2F4BA8] underline underline-offset-2"
        @click.stop="emit('locate')"
      >
        <ArrowUpLeft class="h-3.5 w-3.5" aria-hidden="true" />
        {{ copy.locateInDoc }}
      </button>
    </div>
  </div>
</template>
