import { z } from 'zod'
import type { ChatAnswer } from '../../shared/types/contract'
import {
  buildLanguageGuidance,
  documentFileSchema,
  filesToGeminiParts,
  getGeminiClient,
  getLanguageMeta,
  languageSchema,
  parseGeminiJson
} from '../utils/gemini'

const chatBodySchema = z.object({
  files: z.array(documentFileSchema).min(1).max(6),
  question: z.string().trim().min(2).max(1000),
  language: languageSchema.default('en'),
  simpleMode: z.boolean().default(false),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000)
      })
    )
    .max(10)
    .default([])
})

const CHAT_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    foundInDocument: { type: 'BOOLEAN' },
    answer: { type: 'STRING' },
    quotes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          exactQuote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['exactQuote', 'location']
      }
    }
  },
  required: ['foundInDocument', 'answer', 'quotes']
}

export default defineEventHandler(async (event): Promise<ChatAnswer> => {
  const rawBody = await readBody(event)
  const parsed = chatBodySchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid chat request.'
    })
  }

  const { files, question, language, simpleMode, history } = parsed.data
  const { ai, model } = getGeminiClient(event)
  const languageGuidance = buildLanguageGuidance(language, simpleMode)
  const langMeta = getLanguageMeta(language)

  const recentHistoryText =
    history.length > 0
      ? `\nRECENT CONVERSATION CONTEXT (for reference only — still verify every answer strictly against the attached document):\n${history
          .map((m) => `${m.role === 'user' ? 'Reader' : 'SignSafe'}: ${m.text}`)
          .join('\n')}\n`
      : ''

  const prompt = `You are SignSafe's strict, document-grounded Q&A assistant.

LANGUAGE & TONE:
${languageGuidance}

IRONCLAD ANTI-HALLUCINATION GUARDRAILS (MUST OBEY 100%):
1. Answer ONLY using facts explicitly written in the attached document(s).
2. DO NOT guess, assume, extrapolate, or use outside knowledge about general labor law, standard practices, or other contracts.
3. If the attached document does NOT contain the answer to the reader's question:
   - Set "foundInDocument" to false.
   - Set "quotes" to an empty array [].
   - Start "answer" with: "${langMeta.notFoundPrefix}" and briefly state what topic is not mentioned in the document (and suggest asking the employer/agency to put it in writing).
4. If the attached document DOES contain the answer:
   - Set "foundInDocument" to true.
   - Give a direct, clear answer in the requested language.
   - Include 1 to 3 verbatim "exactQuote" entries copied WORD-FOR-WORD from the document (in the document's original language) with exact "location" (e.g., "Page 2, Section 6.1").
   - Every factual claim in your answer MUST be supported by the quoted lines.
${recentHistoryText}
READER'S QUESTION:
"${question}"

Return valid JSON matching the schema.`

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [...filesToGeminiParts(files), { text: prompt }]
        }
      ],
      config: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: CHAT_RESPONSE_SCHEMA
      }
    })

    const result = parseGeminiJson<ChatAnswer>(response.text)

    // Enforce guardrail consistency even if the model slips slightly
    if (!result.foundInDocument) {
      result.quotes = []
    }

    return result
  } catch (err: any) {
    console.error('[SignSafe /api/chat error]', err)
    throw createError({
      statusCode: err?.statusCode || 500,
      statusMessage: err?.statusMessage || err?.message || 'Failed to answer question.'
    })
  }
})
