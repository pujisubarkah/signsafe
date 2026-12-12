<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileText,
  GitCompare,
  KeyRound,
  Scale,
  Settings,
  Trash2,
  Upload,
  X
} from 'lucide-vue-next'
import type {
  ChatMessage,
  ContractAnalysis,
  DocumentFilePayload,
  LanguageCode
} from '../shared/types/contract'
import { SUPPORTED_LANGUAGES } from '../shared/types/contract'
import { fetchSamplePayload, fileToPayload } from './utils/fileHelpers'
import { formatActionableErrorLocalized, getUiCopy } from './utils/i18n'

const STORAGE_KEY = 'signsafe_opt_in_session_v1'

const activeTab = ref<'analyze' | 'compare'>('analyze')
const selectedLanguage = ref<LanguageCode>('en')
const simpleMode = ref(false)
const saveConsent = ref(false)

const pendingFiles = ref<DocumentFilePayload[]>([])
const uploadedFiles = ref<DocumentFilePayload[]>([])
const analysisCache = ref<Record<string, ContractAnalysis>>({})
const checkedSteps = ref<Record<string, boolean>>({})
const chatMessages = ref<ChatMessage[]>([])

const isAnalyzing = ref(false)
const isDragging = ref(false)
const errorMessage = ref('')
const statusNotice = ref('')
const hasServerApiKey = ref(true)
const activeModelName = ref('gemini-3.5-flash-lite')
const customApiKey = ref('')
const showSettings = ref(false)

const compareViewRef = ref<{
  clearCompare: () => void
  loadSampleVersions: () => Promise<void>
} | null>(null)

const copy = computed(() => getUiCopy(selectedLanguage.value))

const currentCacheKey = computed(
  () => `${selectedLanguage.value}:${simpleMode.value ? 'simple' : 'std'}`
)
const lastRenderedKey = ref<string | null>(null)
const currentAnalysis = computed<ContractAnalysis | null>(() => {
  if (analysisCache.value[currentCacheKey.value]) {
    return analysisCache.value[currentCacheKey.value]!
  }
  if (lastRenderedKey.value && analysisCache.value[lastRenderedKey.value]) {
    return analysisCache.value[lastRenderedKey.value]!
  }
  return null
})

onMounted(async () => {
  try {
    const health = await $fetch<{ ok: boolean; hasServerApiKey: boolean; model?: string }>('/api/health')
    hasServerApiKey.value = health.hasServerApiKey
    if (health.model) activeModelName.value = health.model
  } catch {
    // ignore health check error
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      saveConsent.value = true
      selectedLanguage.value = parsed.selectedLanguage || 'en'
      simpleMode.value = Boolean(parsed.simpleMode)
      uploadedFiles.value = parsed.uploadedFiles || []
      analysisCache.value = parsed.analysisCache || {}
      const restoredKey = `${selectedLanguage.value}:${simpleMode.value ? 'simple' : 'std'}`
      lastRenderedKey.value = analysisCache.value[restoredKey]
        ? restoredKey
        : Object.keys(analysisCache.value)[0] || null
      checkedSteps.value = parsed.checkedSteps || {}
      chatMessages.value = parsed.chatMessages || []
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
})

function persistIfConsented() {
  if (!import.meta.client) return
  if (!saveConsent.value) {
    localStorage.removeItem(STORAGE_KEY)
    return
  }
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedLanguage: selectedLanguage.value,
        simpleMode: simpleMode.value,
        uploadedFiles: uploadedFiles.value,
        analysisCache: analysisCache.value,
        checkedSteps: checkedSteps.value,
        chatMessages: chatMessages.value
      })
    )
  } catch {
    // Ignore storage quota errors
  }
}

watch(
  [saveConsent, selectedLanguage, simpleMode, uploadedFiles, analysisCache, checkedSteps, chatMessages],
  () => persistIfConsented(),
  { deep: true }
)

async function runAnalysis(force = false, targetLang?: LanguageCode) {
  if (!uploadedFiles.value.length) return
  const langToUse = targetLang || selectedLanguage.value
  const key = `${langToUse}:${simpleMode.value ? 'simple' : 'std'}`
  if (!force && analysisCache.value[key]) {
    selectedLanguage.value = langToUse
    lastRenderedKey.value = key
    return
  }

  errorMessage.value = ''
  statusNotice.value = ''
  isAnalyzing.value = true

  const headers: Record<string, string> = {}
  if (customApiKey.value.trim()) {
    headers['x-gemini-api-key'] = customApiKey.value.trim()
  }

  const maxAttempts = 2
  try {
    let result: ContractAnalysis | null = null
    let lastErr: any = null

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        result = await $fetch<ContractAnalysis>('/api/analyze', {
          method: 'POST',
          headers,
          body: {
            files: uploadedFiles.value,
            language: langToUse,
            simpleMode: simpleMode.value
          }
        })
        break
      } catch (err: any) {
        lastErr = err
        const rawMsg = String(err?.data?.statusMessage || err?.statusMessage || err?.message || '').toLowerCase()
        const isTransient =
          rawMsg.includes('high demand') ||
          rawMsg.includes('unavailable') ||
          rawMsg.includes('503') ||
          rawMsg.includes('429')
        if (attempt < maxAttempts && isTransient) {
          await new Promise((r) => setTimeout(r, 2000))
          continue
        }
        throw err
      }
    }

    if (result) {
      analysisCache.value = {
        ...analysisCache.value,
        [key]: result
      }
      selectedLanguage.value = langToUse
      lastRenderedKey.value = key
    } else if (lastErr) {
      throw lastErr
    }
  } catch (err: any) {
    const raw =
      err?.data?.statusMessage || err?.statusMessage || err?.message || 'Could not read document.'
    errorMessage.value = formatActionableErrorLocalized(raw, selectedLanguage.value)
  } finally {
    isAnalyzing.value = false
  }
}

async function handleFilesChosen(fileList: FileList | null) {
  if (!fileList || !fileList.length) return
  errorMessage.value = ''
  statusNotice.value = ''

  try {
    const payloads: DocumentFilePayload[] = []
    for (const file of Array.from(fileList).slice(0, 6)) {
      payloads.push(await fileToPayload(file))
    }
    pendingFiles.value = payloads
  } catch (err: any) {
    errorMessage.value = formatActionableErrorLocalized(
      err?.message || 'Could not read file.',
      selectedLanguage.value
    )
  }
}

function onFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  handleFilesChosen(input.files)
  input.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  handleFilesChosen(event.dataTransfer?.files || null)
}

async function startExplainPendingFiles() {
  if (!pendingFiles.value.length) return
  uploadedFiles.value = [...pendingFiles.value]
  analysisCache.value = {}
  lastRenderedKey.value = null
  checkedSteps.value = {}
  chatMessages.value = []
  await runAnalysis(true)
}

async function loadSamplePdf() {
  errorMessage.value = ''
  statusNotice.value = ''
  isAnalyzing.value = true
  try {
    const sample = await fetchSamplePayload(
      '/samples/sample-contract-v1.pdf',
      'sample-overseas-employment-contract-3pages.pdf',
      'application/pdf'
    )
    pendingFiles.value = [sample]
    uploadedFiles.value = [sample]
    analysisCache.value = {}
    lastRenderedKey.value = null
    checkedSteps.value = {}
    chatMessages.value = []
    await runAnalysis(true)
  } catch (err: any) {
    errorMessage.value = formatActionableErrorLocalized(
      err?.message || 'Could not load sample document.',
      selectedLanguage.value
    )
    isAnalyzing.value = false
  }
}

async function loadSamplePhoto() {
  errorMessage.value = ''
  statusNotice.value = ''
  isAnalyzing.value = true
  try {
    const sample = await fetchSamplePayload(
      '/samples/sample-printed-page.jpg',
      'sample-printed-contract-photo.jpg',
      'image/jpeg'
    )
    pendingFiles.value = [sample]
    uploadedFiles.value = [sample]
    analysisCache.value = {}
    lastRenderedKey.value = null
    checkedSteps.value = {}
    chatMessages.value = []
    await runAnalysis(true)
  } catch (err: any) {
    errorMessage.value = formatActionableErrorLocalized(
      err?.message || 'Could not load sample photo.',
      selectedLanguage.value
    )
    isAnalyzing.value = false
  }
}

async function jumpToSampleCompare() {
  activeTab.value = 'compare'
  await nextTick()
  compareViewRef.value?.loadSampleVersions()
}

async function handleLanguageChange(lang: LanguageCode) {
  if (uploadedFiles.value.length && activeTab.value === 'analyze') {
    await runAnalysis(false, lang)
  } else {
    selectedLanguage.value = lang
  }
}

function toggleStep(stepId: string) {
  checkedSteps.value = {
    ...checkedSteps.value,
    [stepId]: !checkedSteps.value[stepId]
  }
}

function resetToUpload() {
  uploadedFiles.value = []
  pendingFiles.value = []
  analysisCache.value = {}
  lastRenderedKey.value = null
  checkedSteps.value = {}
  chatMessages.value = []
  errorMessage.value = ''
}

function deleteAllMyData() {
  resetToUpload()
  saveConsent.value = false
  compareViewRef.value?.clearCompare()
  if (import.meta.client) {
    localStorage.removeItem(STORAGE_KEY)
  }
  statusNotice.value = copy.value.deletedNotice
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#EEF5FB] text-[#162230]">
    <!-- Subtle Woven Kawung x Jali Heritage Top Border -->
    <div class="heritage-border-strip w-full" aria-hidden="true" />

    <!-- Top Header -->
    <header class="sticky top-0 z-30 border-b border-[#C5D9EC] bg-[#FAFCFF]/95 backdrop-blur-xs">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <!-- Brand Seal (Vāc Lotus & Voice-Quill Emblem) -->
        <button
          type="button"
          class="flex min-h-[44px] items-center gap-2.5 text-left"
          @click="activeTab = 'analyze'"
        >
          <span
            class="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#8ECAF7]/75 bg-[#1565A8] text-[#FFF2BD]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 32" class="h-6 w-6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Minimal Lotus-Kawung Petal Crown -->
              <path
                d="M16 5C13.8 8.4 13.8 12.2 16 15.2C18.2 12.2 18.2 8.4 16 5Z"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linejoin="round"
              />
              <path
                d="M9.2 9.4C10.5 13 13 15.2 16 15.6C14.8 12.2 12.4 10 9.2 9.4Z"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
              <path
                d="M22.8 9.4C21.5 13 19 15.2 16 15.6C17.2 12.2 19.6 10 22.8 9.4Z"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
              <!-- Gentle Vāc Sound Waves & Manuscript Base -->
              <path
                d="M7.5 19.8C10.4 18.2 13.2 18.2 16 19.8C18.8 18.2 21.6 18.2 24.5 19.8"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              />
              <path
                d="M10.5 24C12.5 23 14.3 23 16 24C17.7 23 19.5 23 21.5 24"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-opacity="0.85"
              />
              <circle cx="16" cy="27" r="1.2" fill="currentColor" />
            </svg>
          </span>
          <span>
            <span class="flex items-baseline gap-1.5 font-editorial text-[19px] font-bold leading-tight text-[#162230]">
              <span>SignSafe</span>
              <span class="text-[13px] font-semibold text-[#1B6FA8]" lang="sa">वाच्</span>
            </span>
            <span class="block text-[13px] font-medium text-[#4A6078]">
              {{ copy.brandSubtitle }}
            </span>
          </span>
        </button>

        <!-- Mode Switcher -->
        <nav
          aria-label="Main navigation"
          class="flex items-center rounded-full border border-[#C5D9EC] bg-[#DCEBF8] p-1"
        >
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-colors"
            :class="
              activeTab === 'analyze'
                ? 'bg-[#162230] text-[#FFFFFF]'
                : 'text-[#4A6078]'
            "
            @click="activeTab = 'analyze'"
          >
            <FileText class="h-4 w-4" aria-hidden="true" />
            {{ copy.navExplain }}
          </button>
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-colors"
            :class="
              activeTab === 'compare'
                ? 'bg-[#162230] text-[#FFFFFF]'
                : 'text-[#4A6078]'
            "
            @click="activeTab = 'compare'"
          >
            <GitCompare class="h-4 w-4" aria-hidden="true" />
            {{ copy.navCompare }}
          </button>
        </nav>

        <!-- Settings Trigger -->
        <button
          type="button"
          :aria-label="copy.settingsAria"
          :aria-expanded="showSettings"
          aria-haspopup="dialog"
          class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[14px] font-semibold text-[#162230] transition-colors"
          :class="
            showSettings
              ? 'border-[#1565A8] bg-[#1565A8] text-[#FFFFFF]'
              : !hasServerApiKey && !customApiKey
                ? 'border-[#C99B00] bg-[#FFE066]/45'
                : 'border-[#C5D9EC] bg-[#FFFFFF]'
          "
          @click="showSettings = !showSettings"
        >
          <Settings class="h-4 w-4" aria-hidden="true" />
          <span class="hidden sm:inline">{{ selectedLanguage === 'id' ? 'Pengaturan' : 'Settings' }}</span>
        </button>
      </div>

      <!-- Permanent Visible Disclaimer Banner -->
      <div class="border-t border-[#D4E4F3] bg-[#DCEBF8]/75 px-4 py-2 text-[14px] text-[#162230]">
        <div class="mx-auto flex max-w-7xl items-start gap-2 sm:items-center sm:justify-center">
          <Scale class="mt-0.5 h-4 w-4 shrink-0 text-[#1B6FA8] sm:mt-0" aria-hidden="true" />
          <p class="leading-snug">
            <strong>{{ copy.disclaimerLead }}</strong> {{ copy.disclaimerBody }}
          </p>
        </div>
      </div>
    </header>

    <!-- Missing Server Key Notice (only shown if server key is absent and no custom key entered) -->
    <div
      v-if="!hasServerApiKey && !customApiKey"
      class="border-b border-[#C99B00] bg-[#FFFBEB] px-4 py-3"
    >
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div class="flex items-start gap-2 text-[14px] text-[#162230]">
          <KeyRound class="mt-0.5 h-4 w-4 shrink-0 text-[#1B6FA8]" aria-hidden="true" />
          <p>
            <strong>{{ copy.apiKeyMissing }}</strong>
            {{ copy.apiKeyHintBefore }}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-[#1565A8] underline"
            >
              Google AI Studio
            </a>
            {{ copy.apiKeyHintAfter }}
          </p>
        </div>
        <button
          type="button"
          class="inline-flex min-h-[44px] items-center rounded-full bg-[#1565A8] px-4 text-[14px] font-semibold text-[#FFFFFF]"
          @click="showSettings = true"
        >
          {{ selectedLanguage === 'id' ? 'Masukkan kunci API' : 'Enter API key' }}
        </button>
      </div>
    </div>

    <!-- Functional Settings Dialog (always visible from any scroll position) -->
    <div
      v-if="showSettings"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#162230]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-dialog-title"
      @click.self="showSettings = false"
      @keydown.esc="showSettings = false"
    >
      <div class="w-full max-w-lg rounded-[12px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-6">
        <div class="folio-rule flex items-center justify-between gap-3 pb-3">
          <div>
            <h2 id="settings-dialog-title" class="font-editorial text-[21px] font-bold text-[#162230]">
              {{ selectedLanguage === 'id' ? 'Pengaturan SignSafe' : 'SignSafe settings' }}
            </h2>
            <p class="text-[13px] text-[#4A6078]">
              {{ selectedLanguage === 'id' ? 'Bahasa, kenyamanan baca, privasi, dan koneksi AI' : 'Language, reading comfort, privacy, and AI connection' }}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close settings"
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]"
            @click="showSettings = false"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div class="mt-4 space-y-5 text-[15px]">
          <!-- 1. Language -->
          <div>
            <p class="mb-2 text-[14px] font-bold text-[#162230]">{{ copy.languageLabel }}</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="lang in SUPPORTED_LANGUAGES"
                :key="lang.code"
                type="button"
                class="min-h-[44px] rounded-full border px-3.5 text-[14px] font-semibold transition-colors"
                :class="
                  selectedLanguage === lang.code
                    ? 'border-[#1565A8] bg-[#1565A8] text-[#FFFFFF]'
                    : 'border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]'
                "
                @click="handleLanguageChange(lang.code)"
              >
                {{ lang.nativeLabel }}
              </button>
            </div>
          </div>

          <!-- 2. Reading Comfort & Privacy -->
          <div class="space-y-2.5 border-t border-[#D4E4F3] pt-4">
            <label class="flex min-h-[44px] cursor-pointer items-center gap-3 text-[#162230]">
              <input
                v-model="simpleMode"
                type="checkbox"
                class="h-4 w-4 accent-[#1565A8]"
              />
              <span>
                <strong class="block font-semibold">{{ copy.simpleModeLabel }}</strong>
                <span class="text-[13px] text-[#4A6078]">
                  {{ selectedLanguage === 'id' ? 'Kalimat lebih pendek dan jarak huruf lebih lega.' : 'Shorter sentences and larger spacing for easier reading.' }}
                </span>
              </span>
            </label>

            <label class="flex min-h-[44px] cursor-pointer items-center gap-3 text-[#162230]">
              <input
                v-model="saveConsent"
                type="checkbox"
                class="h-4 w-4 accent-[#1565A8]"
              />
              <span>
                <strong class="block font-semibold">{{ copy.saveConsentWorkspace }}</strong>
                <span class="text-[13px] text-[#4A6078]">
                  {{ selectedLanguage === 'id' ? 'Mati secara bawaan. Dokumen tidak pernah disimpan di server.' : 'Off by default. Documents are never stored on our server.' }}
                </span>
              </span>
            </label>
          </div>

          <!-- 3. AI Model Status & Optional Custom Key -->
          <div class="space-y-2.5 border-t border-[#D4E4F3] pt-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[14px] font-bold text-[#162230]">
                {{ selectedLanguage === 'id' ? 'Koneksi Gemini AI' : 'Gemini AI connection' }}
              </span>
              <span
                class="font-ledger rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
                :class="
                  hasServerApiKey || customApiKey
                    ? 'bg-[#9BE3B8]/55 text-[#145032]'
                    : 'bg-[#FFE066]/70 text-[#5E4100]'
                "
              >
                {{
                  hasServerApiKey
                    ? `Connected · ${activeModelName}`
                    : customApiKey
                      ? 'Custom key active'
                      : 'No API key set'
                }}
              </span>
            </div>

            <label for="gemini-key-input" class="block text-[13px] text-[#4A6078]">
              {{ copy.apiKeyOptional }} {{ copy.apiKeyHintBefore }}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[#1565A8] underline"
              >
                Google AI Studio
              </a>
              {{ copy.apiKeyHintAfter }}
            </label>
            <input
              id="gemini-key-input"
              v-model="customApiKey"
              type="password"
              placeholder="AIza... or AQ...."
              class="min-h-[44px] w-full rounded-full border border-[#8EB8DF] bg-[#FFFFFF] px-4 text-[14px] text-[#162230]"
            />
          </div>

          <!-- 4. Actions -->
          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4E4F3] pt-4">
            <button
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#9E1F2A] bg-[#FFFFFF] px-4 text-[14px] font-semibold text-[#9E1F2A]"
              @click="deleteAllMyData(); showSettings = false"
            >
              <Trash2 class="h-4 w-4" aria-hidden="true" />
              {{ copy.deleteAllBtn }}
            </button>

            <button
              type="button"
              class="inline-flex min-h-[44px] items-center rounded-full bg-[#1565A8] px-6 text-[15px] font-semibold text-[#FFFFFF]"
              @click="showSettings = false"
            >
              {{ selectedLanguage === 'id' ? 'Selesai' : 'Done' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Desk Workspace -->
    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
      <!-- Status Notice -->
      <div
        v-if="statusNotice"
        role="status"
        class="mb-6 flex items-center justify-between gap-3 rounded-[10px] border border-[#1E6B43] bg-[#9BE3B8]/40 px-4 py-3 text-[15px] font-medium text-[#162230]"
      >
        <span class="flex items-center gap-2">
          <CheckCircle2 class="h-5 w-5 shrink-0 text-[#1E6B43]" aria-hidden="true" />
          {{ statusNotice }}
        </span>
        <button
          type="button"
          aria-label="Dismiss notice"
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full"
          @click="statusNotice = ''"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <!-- COMPARE TAB -->
      <CompareView
        v-show="activeTab === 'compare'"
        ref="compareViewRef"
        :language="selectedLanguage"
        :simple-mode="simpleMode"
        :custom-api-key="customApiKey"
      />

      <!-- ANALYZE TAB -->
      <div v-show="activeTab === 'analyze'">
        <!-- LOADING STATE -->
        <PaperLoadingSkeleton
          v-if="isAnalyzing && !currentAnalysis"
          :file-name="uploadedFiles[0]?.name"
          :language="selectedLanguage"
        />

        <!-- LANDING VIEW -->
        <div v-else-if="!currentAnalysis" class="space-y-9">
          <LandingLiveDemo :language="selectedLanguage" />

          <!-- Upload & Action Panel -->
          <section
            aria-labelledby="upload-heading"
            class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-7"
          >
            <h2 id="upload-heading" class="font-editorial text-[23px] font-bold text-[#162230]">
              {{ copy.uploadTitle }}
            </h2>
            <p class="mt-1 text-[16px] text-[#4A6078]">
              {{ copy.uploadSubtitle }}
            </p>

            <!-- Language Choice + Simple Mode -->
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[14px] font-semibold text-[#4A6078]">{{ copy.languageLabel }}</span>
                <button
                  v-for="lang in SUPPORTED_LANGUAGES"
                  :key="lang.code"
                  type="button"
                  class="min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition-colors"
                  :class="
                    selectedLanguage === lang.code
                      ? 'border-[#1565A8] bg-[#1565A8] text-[#FFFFFF]'
                      : 'border-[#C5D9EC] bg-[#FFFFFF] text-[#162230]'
                  "
                  @click="selectedLanguage = lang.code"
                >
                  {{ lang.nativeLabel }}
                </button>
              </div>

              <label
                class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-4 text-[15px] font-semibold text-[#162230]"
              >
                <input
                  v-model="simpleMode"
                  type="checkbox"
                  class="h-4 w-4 accent-[#1565A8]"
                />
                {{ copy.simpleModeLabel }}
              </label>
            </div>

            <!-- Drag-and-Drop / Camera Area -->
            <div
              class="mt-5 rounded-[10px] border-2 border-dashed p-6 text-center transition-colors sm:p-8"
              :class="
                isDragging
                  ? 'border-[#1565A8] bg-[#B8DDFB]/30'
                  : 'border-[#8EB8DF] bg-[#EEF5FB]'
              "
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="onDrop"
            >
              <p class="text-[17px] font-semibold text-[#162230]">
                {{ copy.dropzoneTitle }}
              </p>
              <p class="mt-1 text-[14px] text-[#4A6078]">
                {{ copy.dropzoneSubtitle }}
              </p>

              <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
                <label
                  class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#162230] bg-[#FFFFFF] px-5 text-[16px] font-semibold text-[#162230]"
                >
                  <Upload class="h-4 w-4" aria-hidden="true" />
                  {{ copy.chooseFilesBtn }}
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    multiple
                    class="hidden"
                    @change="onFileInputChange"
                  />
                </label>

                <label
                  class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-5 text-[16px] font-semibold text-[#162230]"
                >
                  <Camera class="h-4 w-4 text-[#1B6FA8]" aria-hidden="true" />
                  {{ copy.takePhotoBtn }}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    class="hidden"
                    @change="onFileInputChange"
                  />
                </label>
              </div>

              <!-- Selected Files Queue -->
              <div
                v-if="pendingFiles.length"
                class="mx-auto mt-5 max-w-xl rounded-[10px] border border-[#C5D9EC] bg-[#FFFFFF] p-4 text-left"
              >
                <div class="flex items-center justify-between gap-2">
                  <p class="text-[15px] font-bold text-[#162230]">
                    {{ copy.readyToRead(pendingFiles.length) }}
                  </p>
                  <button
                    type="button"
                    class="min-h-[36px] text-[14px] font-semibold text-[#4A6078] underline"
                    @click="pendingFiles = []"
                  >
                    {{ copy.changeFilesBtn }}
                  </button>
                </div>

                <ul class="mt-2 space-y-1.5 text-[15px] text-[#162230]">
                  <li v-for="f in pendingFiles" :key="f.name" class="flex items-center gap-2">
                    <FileText class="h-4 w-4 shrink-0 text-[#1565A8]" aria-hidden="true" />
                    <span class="truncate">{{ f.name }}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  class="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#1565A8] px-6 text-[16px] font-semibold text-[#FFFFFF]"
                  @click="startExplainPendingFiles"
                >
                  {{ copy.explainDocBtn }}
                </button>
              </div>
            </div>

            <!-- Actionable Error Message -->
            <div
              v-if="errorMessage"
              role="alert"
              class="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#D4627E] bg-[#FFA3BA]/25 px-4 py-3.5 text-[16px] text-[#162230]"
            >
              <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#9E1F2A]" aria-hidden="true" />
              <p>{{ errorMessage }}</p>
            </div>

            <!-- Sample Documents Bar -->
            <div class="mt-6 border-t border-[#D4E4F3] pt-5">
              <p class="text-[16px] font-bold text-[#162230]">{{ copy.noFileTitle }}</p>
              <p class="mt-0.5 text-[15px] text-[#4A6078]">
                {{ copy.noFileSubtitle }}
              </p>

              <div class="mt-3.5 flex flex-wrap gap-3">
                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1565A8] px-5 text-[15px] font-semibold text-[#FFFFFF] disabled:opacity-50"
                  @click="loadSamplePdf"
                >
                  <FileText class="h-4 w-4" aria-hidden="true" />
                  {{ copy.samplePdfBtn }}
                </button>

                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-5 text-[15px] font-semibold text-[#162230] disabled:opacity-50"
                  @click="loadSamplePhoto"
                >
                  <Camera class="h-4 w-4 text-[#1B6FA8]" aria-hidden="true" />
                  {{ copy.samplePhotoBtn }}
                </button>

                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FFFFFF] px-5 text-[15px] font-semibold text-[#162230] disabled:opacity-50"
                  @click="jumpToSampleCompare"
                >
                  <GitCompare class="h-4 w-4 text-[#1B6FA8]" aria-hidden="true" />
                  {{ copy.sampleCompareBtn }}
                </button>
              </div>
            </div>

            <!-- Privacy Consent Toggle -->
            <div class="mt-5 border-t border-[#D4E4F3] pt-4">
              <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[14px] text-[#4A6078]">
                <input
                  v-model="saveConsent"
                  type="checkbox"
                  class="h-4 w-4 accent-[#1565A8]"
                />
                <span>{{ copy.saveConsentLanding }}</span>
              </label>
            </div>
          </section>

          <!-- Specific "When to Consult a Professional" Card -->
          <section class="rounded-[10px] border border-[#C5D9EC] bg-[#FAFCFF] p-5 sm:p-6">
            <h2 class="font-editorial text-[20px] font-bold text-[#162230]">{{ copy.proTitle }}</h2>
            <p class="mt-1.5 text-[16px] leading-relaxed text-[#4A6078]">
              {{ copy.proLandingBody }}
            </p>
          </section>
        </div>

        <!-- ANALYSIS WORKSPACE VIEW -->
        <div v-else class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5D9EC] bg-[#FAFCFF] px-4 text-[15px] font-semibold text-[#162230]"
              @click="resetToUpload"
            >
              <Upload class="h-4 w-4 text-[#1565A8]" aria-hidden="true" />
              {{ copy.explainAnotherBtn }}
            </button>

            <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] text-[#4A6078]">
              <input
                v-model="saveConsent"
                type="checkbox"
                class="h-4 w-4 accent-[#1565A8]"
              />
              {{ copy.saveConsentWorkspace }}
            </label>
          </div>

          <div
            v-if="errorMessage"
            role="alert"
            class="flex items-start gap-2.5 rounded-[10px] border border-[#D4627E] bg-[#FFA3BA]/25 px-4 py-3.5 text-[16px] text-[#162230]"
          >
            <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#9E1F2A]" aria-hidden="true" />
            <p>{{ errorMessage }}</p>
          </div>

          <AnalysisDashboard
            :analysis="currentAnalysis"
            :files="uploadedFiles"
            :language="selectedLanguage"
            :simple-mode="simpleMode"
            :checked-steps="checkedSteps"
            :chat-messages="chatMessages"
            :custom-api-key="customApiKey"
            :is-translating="isAnalyzing"
            @update:language="handleLanguageChange"
            @update:simple-mode="simpleMode = $event"
            @toggle-step="toggleStep"
            @update:chat-messages="chatMessages = $event"
          />
        </div>
      </div>
    </main>

    <!-- Footer with Clear Delete All Data Button -->
    <footer class="mt-12 border-t border-[#C5D9EC] bg-[#FAFCFF] py-6">
      <div
        class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6"
      >
        <div class="text-[14px] text-[#4A6078]">
          <p class="font-editorial text-[16px] font-bold text-[#162230]">
            {{ copy.footerTitle }}
            <span class="ml-1 text-[13px] font-semibold text-[#1B6FA8]" lang="sa">· वाच्</span>
          </p>
          <p class="mt-0.5">{{ copy.footerSubtitle }}</p>
          <p class="mt-1 text-[13px] text-[#5F7894]">
            {{
              selectedLanguage === 'id'
                ? 'Terinspirasi dari Dewi Vāc (वाच्) — simbol bahasa, suara, dan pesan yang jernih dalam tradisi India dan Nusantara.'
                : 'Inspired by Vāc (वाच्) — the shared Indian–Javanese symbol of clear speech, language, and truthful communication.'
            }}
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#9E1F2A] bg-[#FFFFFF] px-5 text-[15px] font-semibold text-[#9E1F2A]"
          @click="deleteAllMyData"
        >
          <Trash2 class="h-4 w-4" aria-hidden="true" />
          {{ copy.deleteAllBtn }}
        </button>
      </div>
    </footer>
  </div>
</template>
