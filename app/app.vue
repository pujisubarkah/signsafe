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
  // Keep showing the previously loaded analysis while translating or if a translation request fails
  if (lastRenderedKey.value && analysisCache.value[lastRenderedKey.value]) {
    return analysisCache.value[lastRenderedKey.value]!
  }
  return null
})

onMounted(async () => {
  try {
    const health = await $fetch<{ ok: boolean; hasServerApiKey: boolean }>('/api/health')
    hasServerApiKey.value = health.hasServerApiKey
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
  <div class="flex min-h-screen flex-col bg-[#F6F7F9] text-[#22262B]">
    <!-- Top Header -->
    <header class="sticky top-0 z-30 border-b border-[#D9DEE6] bg-white">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <!-- Brand -->
        <button
          type="button"
          class="flex min-h-[44px] items-center gap-2.5 text-left"
          @click="activeTab = 'analyze'"
        >
          <span
            class="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#22262B] font-serif text-[19px] font-bold text-[#FFE04D]"
            aria-hidden="true"
          >
            S
          </span>
          <span>
            <span class="block text-[17px] font-bold leading-tight text-[#22262B]">SignSafe</span>
            <span class="block text-[13px] text-[#525B66]">{{ copy.brandSubtitle }}</span>
          </span>
        </button>

        <!-- Primary Mode Switch -->
        <nav aria-label="Main navigation" class="flex items-center rounded-full border border-[#D9DEE6] bg-[#F6F7F9] p-1">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-colors"
            :class="
              activeTab === 'analyze' ? 'bg-[#22262B] text-white' : 'text-[#525B66]'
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
              activeTab === 'compare' ? 'bg-[#22262B] text-white' : 'text-[#525B66]'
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
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border text-[#22262B]"
          :class="
            !hasServerApiKey && !customApiKey
              ? 'border-[#D49B2A] bg-[#FFE04D]/40'
              : 'border-[#D9DEE6] bg-white'
          "
          @click="showSettings = !showSettings"
        >
          <Settings class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <!-- Permanent Visible Disclaimer Banner -->
      <div class="border-t border-[#E7EBF0] bg-[#F6F7F9] px-4 py-2 text-[14px] text-[#22262B]">
        <div class="mx-auto flex max-w-7xl items-start gap-2 sm:items-center sm:justify-center">
          <Scale class="mt-0.5 h-4 w-4 shrink-0 text-[#2F4BA8] sm:mt-0" aria-hidden="true" />
          <p class="leading-snug">
            <strong>{{ copy.disclaimerLead }}</strong> {{ copy.disclaimerBody }}
          </p>
        </div>
      </div>
    </header>

    <!-- Optional API Key Drawer -->
    <div
      v-if="showSettings || (!hasServerApiKey && !customApiKey)"
      class="border-b border-[#D4B106] bg-[#FFFBEB] px-4 py-3"
    >
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div class="flex items-start gap-2 text-[14px] text-[#22262B]">
          <KeyRound class="mt-0.5 h-4 w-4 shrink-0 text-[#7A5900]" aria-hidden="true" />
          <p>
            <strong>{{ hasServerApiKey ? copy.apiKeyOptional : copy.apiKeyMissing }}</strong>
            {{ copy.apiKeyHintBefore }}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-[#2F4BA8] underline"
            >
              Google AI Studio
            </a>
            {{ copy.apiKeyHintAfter }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <label for="gemini-key-input" class="sr-only">Gemini API key</label>
          <input
            id="gemini-key-input"
            v-model="customApiKey"
            type="password"
            placeholder="AIza..."
            class="min-h-[44px] w-56 rounded-full border border-[#C7CDD8] bg-white px-4 text-[14px] text-[#22262B]"
          />
          <button
            v-if="showSettings"
            type="button"
            aria-label="Close settings"
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D9DEE6] bg-white text-[#22262B]"
            @click="showSettings = false"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>

    <!-- Main Workspace -->
    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
      <!-- Status Notice -->
      <div
        v-if="statusNotice"
        role="status"
        class="mb-6 flex items-center justify-between gap-3 rounded-[10px] border border-[#3EA86B] bg-[#8EE0B0]/35 px-4 py-3 text-[15px] font-medium text-[#22262B]"
      >
        <span class="flex items-center gap-2">
          <CheckCircle2 class="h-5 w-5 shrink-0 text-[#1D6F42]" aria-hidden="true" />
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
            class="rounded-[10px] border border-[#D9DEE6] bg-white p-5 sm:p-7"
          >
            <h2 id="upload-heading" class="text-[21px] font-bold text-[#22262B]">
              {{ copy.uploadTitle }}
            </h2>
            <p class="mt-1 text-[16px] text-[#525B66]">
              {{ copy.uploadSubtitle }}
            </p>

            <!-- Language Choice + Simple Mode -->
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[14px] font-semibold text-[#525B66]">{{ copy.languageLabel }}</span>
                <button
                  v-for="lang in SUPPORTED_LANGUAGES"
                  :key="lang.code"
                  type="button"
                  class="min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition-colors"
                  :class="
                    selectedLanguage === lang.code
                      ? 'border-[#2F4BA8] bg-[#2F4BA8] text-white'
                      : 'border-[#D9DEE6] bg-[#F6F7F9] text-[#22262B]'
                  "
                  @click="selectedLanguage = lang.code"
                >
                  {{ lang.nativeLabel }}
                </button>
              </div>

              <label
                class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D9DEE6] bg-[#F6F7F9] px-4 text-[15px] font-semibold text-[#22262B]"
              >
                <input
                  v-model="simpleMode"
                  type="checkbox"
                  class="h-4 w-4 accent-[#2F4BA8]"
                />
                {{ copy.simpleModeLabel }}
              </label>
            </div>

            <!-- Drag-and-Drop / Camera Upload Area -->
            <div
              class="mt-5 rounded-[10px] border-2 border-dashed p-6 text-center transition-colors sm:p-8"
              :class="
                isDragging
                  ? 'border-[#2F4BA8] bg-[#C7D7FF]/25'
                  : 'border-[#BFC6D1] bg-[#F6F7F9]'
              "
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="onDrop"
            >
              <p class="text-[17px] font-semibold text-[#22262B]">
                {{ copy.dropzoneTitle }}
              </p>
              <p class="mt-1 text-[14px] text-[#525B66]">
                {{ copy.dropzoneSubtitle }}
              </p>

              <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
                <label
                  class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#22262B] bg-white px-5 text-[16px] font-semibold text-[#22262B]"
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
                  class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#D9DEE6] bg-white px-5 text-[16px] font-semibold text-[#22262B]"
                >
                  <Camera class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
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
                class="mx-auto mt-5 max-w-xl rounded-[10px] border border-[#D9DEE6] bg-white p-4 text-left"
              >
                <div class="flex items-center justify-between gap-2">
                  <p class="text-[15px] font-bold text-[#22262B]">
                    {{ copy.readyToRead(pendingFiles.length) }}
                  </p>
                  <button
                    type="button"
                    class="min-h-[36px] text-[14px] font-semibold text-[#525B66] underline"
                    @click="pendingFiles = []"
                  >
                    {{ copy.changeFilesBtn }}
                  </button>
                </div>

                <ul class="mt-2 space-y-1.5 text-[15px] text-[#22262B]">
                  <li v-for="f in pendingFiles" :key="f.name" class="flex items-center gap-2">
                    <FileText class="h-4 w-4 shrink-0 text-[#2F4BA8]" aria-hidden="true" />
                    <span class="truncate">{{ f.name }}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  class="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#2F4BA8] px-6 text-[16px] font-semibold text-white"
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
              class="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#E05A86] bg-[#FF8FB3]/20 px-4 py-3.5 text-[16px] text-[#22262B]"
            >
              <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#A61E4D]" aria-hidden="true" />
              <p>{{ errorMessage }}</p>
            </div>

            <!-- Sample Documents Bar -->
            <div class="mt-6 border-t border-[#E7EBF0] pt-5">
              <p class="text-[16px] font-bold text-[#22262B]">{{ copy.noFileTitle }}</p>
              <p class="mt-0.5 text-[15px] text-[#525B66]">
                {{ copy.noFileSubtitle }}
              </p>

              <div class="mt-3.5 flex flex-wrap gap-3">
                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#2F4BA8] px-5 text-[15px] font-semibold text-white disabled:opacity-50"
                  @click="loadSamplePdf"
                >
                  <FileText class="h-4 w-4" aria-hidden="true" />
                  {{ copy.samplePdfBtn }}
                </button>

                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D9DEE6] bg-white px-5 text-[15px] font-semibold text-[#22262B] disabled:opacity-50"
                  @click="loadSamplePhoto"
                >
                  <Camera class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
                  {{ copy.samplePhotoBtn }}
                </button>

                <button
                  type="button"
                  :disabled="isAnalyzing"
                  class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D9DEE6] bg-white px-5 text-[15px] font-semibold text-[#22262B] disabled:opacity-50"
                  @click="jumpToSampleCompare"
                >
                  <GitCompare class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
                  {{ copy.sampleCompareBtn }}
                </button>
              </div>
            </div>

            <!-- Privacy Consent Toggle -->
            <div class="mt-5 border-t border-[#E7EBF0] pt-4">
              <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[14px] text-[#525B66]">
                <input
                  v-model="saveConsent"
                  type="checkbox"
                  class="h-4 w-4 accent-[#2F4BA8]"
                />
                <span>{{ copy.saveConsentLanding }}</span>
              </label>
            </div>
          </section>

          <!-- Specific "When to Consult a Professional" Card -->
          <section class="rounded-[10px] border border-[#D9DEE6] bg-white p-5 sm:p-6">
            <h2 class="text-[18px] font-bold text-[#22262B]">{{ copy.proTitle }}</h2>
            <p class="mt-1.5 text-[16px] leading-relaxed text-[#525B66]">
              {{ copy.proLandingBody }}
            </p>
          </section>
        </div>

        <!-- ANALYSIS WORKSPACE VIEW -->
        <div v-else class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D9DEE6] bg-white px-4 text-[15px] font-semibold text-[#22262B]"
              @click="resetToUpload"
            >
              <Upload class="h-4 w-4 text-[#2F4BA8]" aria-hidden="true" />
              {{ copy.explainAnotherBtn }}
            </button>

            <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] text-[#525B66]">
              <input
                v-model="saveConsent"
                type="checkbox"
                class="h-4 w-4 accent-[#2F4BA8]"
              />
              {{ copy.saveConsentWorkspace }}
            </label>
          </div>

          <div
            v-if="errorMessage"
            role="alert"
            class="flex items-start gap-2.5 rounded-[10px] border border-[#E05A86] bg-[#FF8FB3]/20 px-4 py-3.5 text-[16px] text-[#22262B]"
          >
            <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#A61E4D]" aria-hidden="true" />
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
    <footer class="mt-12 border-t border-[#D9DEE6] bg-white py-6">
      <div
        class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6"
      >
        <div class="text-[14px] text-[#525B66]">
          <p class="font-semibold text-[#22262B]">{{ copy.footerTitle }}</p>
          <p class="mt-0.5">{{ copy.footerSubtitle }}</p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#A61E4D] bg-white px-5 text-[15px] font-semibold text-[#A61E4D]"
          @click="deleteAllMyData"
        >
          <Trash2 class="h-4 w-4" aria-hidden="true" />
          {{ copy.deleteAllBtn }}
        </button>
      </div>
    </footer>
  </div>
</template>
