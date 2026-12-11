<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  UserCheck
} from 'lucide-vue-next'
import type {
  ChatAnswer,
  ChatMessage,
  DocumentFilePayload,
  LanguageCode
} from '../../shared/types/contract'
import { formatActionableErrorLocalized, getUiCopy } from '../utils/i18n'

const props = defineProps<{
  files: DocumentFilePayload[]
  language: LanguageCode
  simpleMode: boolean
  customApiKey?: string
  messages: ChatMessage[]
  isSheet?: boolean
}>()

const emit = defineEmits<{
  'update:messages': [messages: ChatMessage[]]
  'locate-quote': [anchorId: string]
}>()

const copy = computed(() => getUiCopy(props.language))

const questionInput = ref('')
const isAsking = ref(false)
const errorMessage = ref('')
const scrollContainer = ref<HTMLElement | null>(null)

const starterQuestions: Record<LanguageCode, string[]> = {
  en: [
    'Can the employer keep my passport?',
    'What happens if I resign before the contract ends?',
    'How much is deducted from my monthly salary?',
    'Does the contract mention dental insurance?'
  ],
  id: [
    'Apakah perusahaan boleh menahan paspor saya?',
    'Apa akibatnya kalau saya berhenti sebelum kontrak selesai?',
    'Berapa total potongan gaji tiap bulan?',
    'Apakah ada aturan asuransi gigi di kontrak ini?'
  ],
  hi: [
    'क्या कंपनी मेरा पासपोर्ट रख सकती है?',
    'समय से पहले नौकरी छोड़ने पर कितना जुर्माना है?',
    'मेरी सैलरी से हर महीने कितने पैसे कटेंगे?',
    'क्या कॉन्ट्रैक्ट में डेंटल इंश्योरेंस लिखा है?'
  ],
  jv: [
    'Apa perusahaan oleh nahan pasporku?',
    'Piye yen aku metu sadurunge kontrak rampung?',
    'Pira potongan gaji saben wulan?',
    'Apa kontrak iki nyebutake asuransi untu?'
  ]
}

async function scrollToBottom() {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

async function sendQuestion(preset?: string) {
  const q = (preset ?? questionInput.value).trim()
  if (!q || isAsking.value || !props.files.length) return

  errorMessage.value = ''
  questionInput.value = ''

  const userMsg: ChatMessage = {
    id: `u-${Date.now()}`,
    role: 'user',
    text: q,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const updated = [...props.messages, userMsg]
  emit('update:messages', updated)
  await scrollToBottom()

  isAsking.value = true
  try {
    const headers: Record<string, string> = {}
    if (props.customApiKey) {
      headers['x-gemini-api-key'] = props.customApiKey
    }

    const res = await $fetch<ChatAnswer>('/api/chat', {
      method: 'POST',
      headers,
      body: {
        files: props.files,
        question: q,
        language: props.language,
        simpleMode: props.simpleMode,
        history: props.messages.slice(-6).map((m) => ({
          role: m.role,
          text: m.text
        }))
      }
    })

    const aiMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: res.answer,
      foundInDocument: res.foundInDocument,
      quotes: res.quotes || [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    emit('update:messages', [...updated, aiMsg])
    await scrollToBottom()
  } catch (err: any) {
    const raw =
      err?.data?.statusMessage || err?.statusMessage || err?.message || 'Could not answer question.'
    errorMessage.value = formatActionableErrorLocalized(raw, props.language)
  } finally {
    isAsking.value = false
  }
}
</script>

<template>
  <section
    aria-label="Document Q&A"
    class="rounded-[10px] border border-[#D9DEE6] bg-white"
    :class="isSheet ? 'rounded-none border-0' : ''"
  >
    <div v-if="!isSheet" class="border-b border-[#E7EBF0] px-5 py-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-[19px] font-bold text-[#22262B]">{{ copy.chatTitle }}</h2>
        <span class="margin-hand text-[19px] text-[#2F4BA8]">{{ copy.chatMarginNote }}</span>
      </div>
      <p class="mt-1 text-[15px] text-[#525B66]">
        {{ copy.chatSubtitle }}
      </p>
    </div>

    <div :class="isSheet ? 'p-4' : 'p-5'">
      <!-- Quick Questions -->
      <div class="mb-4">
        <p class="mb-2 text-[14px] font-semibold text-[#525B66]">{{ copy.quickQuestionsLabel }}</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="q in starterQuestions[language]"
            :key="q"
            type="button"
            :disabled="isAsking"
            class="min-h-[44px] rounded-full border border-[#D9DEE6] bg-[#F6F7F9] px-3.5 py-2 text-left text-[14px] font-medium text-[#22262B] transition-colors hover:border-[#2F4BA8] disabled:opacity-50"
            @click="sendQuestion(q)"
          >
            {{ q }}
          </button>
        </div>
      </div>

      <!-- Margin Note Thread -->
      <div
        ref="scrollContainer"
        class="mb-4 space-y-4 overflow-y-auto rounded-[8px] border border-[#E7EBF0] bg-[#F6F7F9] p-4"
        :class="isSheet ? 'max-h-[45vh]' : 'max-h-[420px]'"
      >
        <div v-if="messages.length === 0" class="py-4 text-[16px] text-[#525B66]">
          <p class="font-semibold text-[#22262B]">{{ copy.chatEmptyTitle }}</p>
          <p class="mt-1">{{ copy.chatEmptyBody }}</p>
        </div>

        <div
          v-for="msg in messages"
          :key="msg.id"
          :id="`chat-msg-${msg.id}`"
          class="space-y-2"
        >
          <div v-if="msg.role === 'user'" class="flex justify-end">
            <div
              class="max-w-[88%] rounded-[14px] rounded-br-[4px] bg-[#2F4BA8] px-4 py-2.5 text-[16px] text-white"
            >
              <p class="leading-relaxed">{{ msg.text }}</p>
              <p class="mt-1 text-right text-[12px] text-white/75">{{ msg.timestamp }}</p>
            </div>
          </div>

          <article
            v-else
            class="rounded-[10px] border bg-white p-4 text-[16px]"
            :class="
              msg.foundInDocument === false
                ? 'border-[#D49B2A] bg-[#FFFBEB]'
                : 'border-[#D9DEE6]'
            "
          >
            <template v-if="msg.foundInDocument === false">
              <div class="flex items-start gap-2.5">
                <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#9A6700]" aria-hidden="true" />
                <div>
                  <h3 class="text-[16px] font-bold text-[#22262B]">
                    {{ copy.chatNotFoundTitle }}
                  </h3>
                  <p class="mt-1.5 text-[16px] leading-relaxed text-[#22262B]">
                    {{ msg.text }}
                  </p>
                </div>
              </div>

              <div
                class="mt-3 flex items-start gap-2 rounded-[8px] border border-[#E5D39E] bg-white px-3.5 py-2.5 text-[14px] text-[#22262B]"
              >
                <UserCheck class="mt-0.5 h-4 w-4 shrink-0 text-[#2F4BA8]" aria-hidden="true" />
                <p>
                  <strong>{{ copy.chatWhoToAskLead }}</strong> {{ copy.chatWhoToAskBody }}
                </p>
              </div>
            </template>

            <template v-else>
              <div class="mb-2 flex items-center justify-between gap-2 text-[13px]">
                <span class="inline-flex items-center gap-1.5 font-semibold text-[#1D6F42]">
                  <CheckCircle2 class="h-4 w-4" aria-hidden="true" />
                  {{ copy.chatVerifiedLabel }}
                </span>
                <span class="text-[#525B66]">{{ msg.timestamp }}</span>
              </div>

              <p class="text-[16px] leading-relaxed text-[#22262B]">{{ msg.text }}</p>

              <div v-if="msg.quotes && msg.quotes.length > 0" class="mt-2">
                <QuotePill
                  v-for="(q, qIdx) in msg.quotes"
                  :key="qIdx"
                  :quote="q.exactQuote"
                  :location="q.location"
                  :language="language"
                  color="green"
                  interactive
                  @locate="emit('locate-quote', `hl-chat-${msg.id}-${qIdx}`)"
                />
              </div>
            </template>
          </article>
        </div>

        <div v-if="isAsking" class="flex items-center gap-2 text-[15px] text-[#525B66]">
          <Loader2 class="h-4 w-4 animate-spin text-[#2F4BA8]" aria-hidden="true" />
          {{ copy.chatChecking }}
        </div>
      </div>

      <p
        v-if="errorMessage"
        role="alert"
        class="mb-3 rounded-[8px] border border-[#E05A86] bg-[#FF8FB3]/20 px-3.5 py-2.5 text-[15px] text-[#22262B]"
      >
        {{ errorMessage }}
      </p>

      <form class="flex gap-2" @submit.prevent="sendQuestion()">
        <label for="contract-chat-input" class="sr-only">{{ copy.chatPlaceholder }}</label>
        <input
          id="contract-chat-input"
          v-model="questionInput"
          type="text"
          :disabled="isAsking"
          :placeholder="copy.chatPlaceholder"
          class="min-h-[44px] flex-1 rounded-full border border-[#C7CDD8] bg-white px-4 text-[16px] text-[#22262B] placeholder:text-[#6B7480]"
        />
        <button
          type="submit"
          :disabled="isAsking || !questionInput.trim()"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full bg-[#2F4BA8] px-5 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send class="h-4 w-4" aria-hidden="true" />
          <span class="hidden sm:inline">{{ copy.chatSendBtn }}</span>
        </button>
      </form>
    </div>
  </section>
</template>
