import { GoogleGenAI } from '@google/genai'
import type { H3Event } from 'h3'
import { z } from 'zod'
import type { DocumentFilePayload, LanguageCode } from '../../shared/types/contract'
import { SUPPORTED_LANGUAGES } from '../../shared/types/contract'

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
] as const

export const documentFileSchema = z.object({
  name: z.string().min(1).max(200),
  mimeType: z.string().refine(
    (m) => ALLOWED_MIME_TYPES.includes(m.toLowerCase() as (typeof ALLOWED_MIME_TYPES)[number]),
    { message: 'Unsupported file type. Please upload a PDF, JPG, PNG, or WebP file.' }
  ),
  base64: z.string().min(10).max(8_000_000)
})

export const languageSchema = z.enum(['en', 'id', 'hi', 'jv'])

export function getGeminiClient(event: H3Event) {
  const config = useRuntimeConfig(event)
  const headerKey = getHeader(event, 'x-gemini-api-key')?.trim()
  const apiKey = config.geminiApiKey || headerKey

  if (!apiKey) {
    throw createError({
      statusCode: 503,
      statusMessage:
        'Gemini API key is not configured. Set GEMINI_API_KEY in .env (or Vercel environment variables) or enter a temporary key in Settings.'
    })
  }

  return {
    ai: new GoogleGenAI({ apiKey }),
    model: config.geminiModel || 'gemini-3.5-flash-lite'
  }
}

export function normalizeMimeType(mimeType: string): string {
  const lower = mimeType.toLowerCase()
  return lower === 'image/jpg' ? 'image/jpeg' : lower
}

export function filesToGeminiParts(files: DocumentFilePayload[]) {
  return files.map((file) => ({
    inlineData: {
      mimeType: normalizeMimeType(file.mimeType),
      data: file.base64
    }
  }))
}

export function getLanguageMeta(code: LanguageCode) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0]
}

export function buildLanguageGuidance(code: LanguageCode, simpleMode: boolean): string {
  const languageRules: Record<LanguageCode, string> = {
    en: 'Write ALL explanations, summaries, labels, checklist items, warnings, and answers in clear, everyday Plain English (6th-grade reading level). Avoid legal jargon.',
    id: 'Write ALL explanations, summaries, labels, checklist items, warnings, and answers in warm, clear, everyday Bahasa Indonesia that a worker or parent can easily understand. Avoid stiff legal terms (explain any unavoidable legal term in parentheses).',
    hi: 'Write ALL explanations, summaries, labels, checklist items, warnings, and answers in simple, clear, everyday Hindi using Devanagari script (हिन्दी). Avoid heavy legal/Sanskritized jargon; use everyday spoken words.',
    jv: 'Write ALL explanations, summaries, labels, checklist items, warnings, and answers in natural, clear everyday Javanese (Basa Jawa Ngoko Alus / padinan) that workers and parents in Java easily understand. Keep numbers, dates, and currency exact.'
  }

  const simpleRule = simpleMode
    ? 'SIMPLE MODE IS ON: Use VERY SHORT sentences (maximum 10–12 words each). One idea per sentence. Use the simplest everyday words possible for low-literacy readers.'
    : 'Keep sentences concise, direct, and easy to scan.'

  return `${languageRules[code]}\n${simpleRule}\nIMPORTANT: Whenever you include a "quote" or "exactQuote" field, keep that quote VERBATIM in the original language of the uploaded document so the reader can verify it line-by-line.`
}

export function parseGeminiJson<T>(rawText: string | undefined): T {
  if (!rawText) {
    throw createError({
      statusCode: 502,
      statusMessage: 'The AI returned an empty response. Please try again.'
    })
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  try {
    return JSON.parse(cleaned) as T
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T
    }
    throw createError({
      statusCode: 502,
      statusMessage: 'Could not parse structured response from AI. Please try again.'
    })
  }
}
