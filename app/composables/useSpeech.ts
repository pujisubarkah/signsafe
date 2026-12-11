import { onBeforeUnmount, ref } from 'vue'
import type { LanguageCode } from '../../shared/types/contract'
import { SUPPORTED_LANGUAGES } from '../../shared/types/contract'

export function useSpeech() {
  const isSupported = ref(false)
  const isSpeaking = ref(false)
  const isPaused = ref(false)

  if (import.meta.client) {
    isSupported.value = typeof window !== 'undefined' && 'speechSynthesis' in window
  }

  function pickVoice(speechLang: string): SpeechSynthesisVoice | null {
    if (!import.meta.client || !('speechSynthesis' in window)) return null
    const voices = window.speechSynthesis.getVoices()
    if (!voices.length) return null

    const exact = voices.find((v) => v.lang.toLowerCase() === speechLang.toLowerCase())
    if (exact) return exact

    const prefix = speechLang.split('-')[0]?.toLowerCase() || 'en'
    const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
    return partial || null
  }

  function stop() {
    if (!import.meta.client || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    isSpeaking.value = false
    isPaused.value = false
  }

  function speak(text: string, langCode: LanguageCode, rate = 0.95) {
    if (!import.meta.client || !('speechSynthesis' in window) || !text.trim()) return

    stop()

    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0]!
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = meta.speechLang
    utterance.rate = rate

    const voice = pickVoice(meta.speechLang)
    if (voice) {
      utterance.voice = voice
    }

    utterance.onstart = () => {
      isSpeaking.value = true
      isPaused.value = false
    }

    utterance.onend = () => {
      isSpeaking.value = false
      isPaused.value = false
    }

    utterance.onerror = () => {
      isSpeaking.value = false
      isPaused.value = false
    }

    window.speechSynthesis.speak(utterance)
  }

  function togglePause() {
    if (!import.meta.client || !('speechSynthesis' in window) || !isSpeaking.value) return
    if (isPaused.value) {
      window.speechSynthesis.resume()
      isPaused.value = false
    } else {
      window.speechSynthesis.pause()
      isPaused.value = true
    }
  }

  onBeforeUnmount(() => {
    stop()
  })

  return {
    isSupported,
    isSpeaking,
    isPaused,
    speak,
    togglePause,
    stop
  }
}
