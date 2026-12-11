import { z } from 'zod'
import type { ContractComparison } from '../../shared/types/contract'
import {
  buildLanguageGuidance,
  documentFileSchema,
  filesToGeminiParts,
  getGeminiClient,
  languageSchema,
  parseGeminiJson
} from '../utils/gemini'

const compareBodySchema = z.object({
  version1: z.array(documentFileSchema).min(1).max(4),
  version2: z.array(documentFileSchema).min(1).max(4),
  language: languageSchema.default('en'),
  simpleMode: z.boolean().default(false)
})

const COMPARE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    overallVerdict: {
      type: 'STRING',
      enum: ['better_for_worker', 'worse_for_worker', 'mixed', 'mostly_formatting']
    },
    summary: { type: 'STRING' },
    changes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING' },
          impact: {
            type: 'STRING',
            enum: ['better_for_worker', 'worse_for_worker', 'neutral']
          },
          version1Quote: { type: 'STRING' },
          version2Quote: { type: 'STRING' },
          explanation: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['topic', 'impact', 'version1Quote', 'version2Quote', 'explanation', 'location']
      }
    },
    newRisksIntroduced: {
      type: 'ARRAY',
      items: { type: 'STRING' }
    },
    recommendedAction: { type: 'STRING' }
  },
  required: [
    'overallVerdict',
    'summary',
    'changes',
    'newRisksIntroduced',
    'recommendedAction'
  ]
}

export default defineEventHandler(async (event): Promise<ContractComparison> => {
  const rawBody = await readBody(event)
  const parsed = compareBodySchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Please upload both Version 1 and Version 2.'
    })
  }

  const { version1, version2, language, simpleMode } = parsed.data
  const { ai, model } = getGeminiClient(event)
  const languageGuidance = buildLanguageGuidance(language, simpleMode)

  const prompt = `You are SignSafe's contract version comparator. A worker received TWO versions of an employment contract (e.g., an earlier offer/draft vs. the final contract before signing) and wants to know EVERY meaningful difference so nothing is slipped past them.

LANGUAGE & TONE:
${languageGuidance}

INSTRUCTIONS:
1. Compare VERSION 1 (attached first) against VERSION 2 (attached second).
2. Identify EVERY meaningful change in salary, deductions, working hours, overtime, probation, notice period, resignation penalties, passport/ID clauses, accommodation, leave, or termination rules.
3. For each change, provide verbatim quotes from BOTH Version 1 ("version1Quote") and Version 2 ("version2Quote") (or write "Not present in Version 1" / "Removed in Version 2" if added/removed), plus a clear explanation of whether the change is better for the worker, worse for the worker, or neutral.
4. Highlight any newly introduced risks in "newRisksIntroduced".
5. Give a clear, practical "recommendedAction" before signing.
6. Only report differences actually present in the two documents.

Return valid JSON matching the schema.`

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: '=== DOCUMENT VERSION 1 (ORIGINAL / DRAFT) ===' },
            ...filesToGeminiParts(version1),
            { text: '=== DOCUMENT VERSION 2 (REVISED / FINAL) ===' },
            ...filesToGeminiParts(version2),
            { text: prompt }
          ]
        }
      ],
      config: {
        temperature: 0.15,
        responseMimeType: 'application/json',
        responseSchema: COMPARE_RESPONSE_SCHEMA
      }
    })

    return parseGeminiJson<ContractComparison>(response.text)
  } catch (err: any) {
    console.error('[SignSafe /api/compare error]', err)
    throw createError({
      statusCode: err?.statusCode || 500,
      statusMessage: err?.statusMessage || err?.message || 'Failed to compare contract versions.'
    })
  }
})
