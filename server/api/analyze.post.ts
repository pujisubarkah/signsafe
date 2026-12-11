import { z } from 'zod'
import type { ContractAnalysis } from '../../shared/types/contract'
import {
  buildLanguageGuidance,
  documentFileSchema,
  filesToGeminiParts,
  getGeminiClient,
  languageSchema,
  parseGeminiJson
} from '../utils/gemini'

const analyzeBodySchema = z.object({
  files: z.array(documentFileSchema).min(1).max(6),
  language: languageSchema.default('en'),
  simpleMode: z.boolean().default(false)
})

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    documentTitle: { type: 'STRING' },
    documentType: { type: 'STRING' },
    detectedSourceLanguage: { type: 'STRING' },
    pageCountEstimate: { type: 'STRING' },
    overallRiskLevel: { type: 'STRING', enum: ['low', 'medium', 'high'] },
    summary: { type: 'STRING' },
    simpleSummaryPoints: {
      type: 'ARRAY',
      items: { type: 'STRING' }
    },
    deadlines: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          dateOrTimeframe: { type: 'STRING' },
          isoDate: { type: 'STRING', nullable: true },
          details: { type: 'STRING' },
          quote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['title', 'dateOrTimeframe', 'details', 'quote', 'location']
      }
    },
    amounts: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          label: { type: 'STRING' },
          amount: { type: 'STRING' },
          frequencyOrCondition: { type: 'STRING' },
          category: {
            type: 'STRING',
            enum: ['pay', 'deduction', 'penalty', 'benefit', 'other']
          },
          quote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['label', 'amount', 'frequencyOrCondition', 'category', 'quote', 'location']
      }
    },
    obligations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          description: { type: 'STRING' },
          quote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['title', 'description', 'quote', 'location']
      }
    },
    consequences: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          trigger: { type: 'STRING' },
          consequence: { type: 'STRING' },
          severity: { type: 'STRING', enum: ['info', 'warning', 'severe'] },
          quote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['trigger', 'consequence', 'severity', 'quote', 'location']
      }
    },
    riskyTerms: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          severity: { type: 'STRING', enum: ['medium', 'high'] },
          whyRisky: { type: 'STRING' },
          questionToAsk: { type: 'STRING' },
          quote: { type: 'STRING' },
          location: { type: 'STRING' }
        },
        required: ['title', 'severity', 'whyRisky', 'questionToAsk', 'quote', 'location']
      }
    },
    nextSteps: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          text: { type: 'STRING' },
          priority: { type: 'STRING', enum: ['high', 'normal'] },
          relatedClause: { type: 'STRING' }
        },
        required: ['id', 'text', 'priority']
      }
    },
    professionalAdviceNote: { type: 'STRING' }
  },
  required: [
    'documentTitle',
    'documentType',
    'detectedSourceLanguage',
    'pageCountEstimate',
    'overallRiskLevel',
    'summary',
    'simpleSummaryPoints',
    'deadlines',
    'amounts',
    'obligations',
    'consequences',
    'riskyTerms',
    'nextSteps',
    'professionalAdviceNote'
  ]
}

export default defineEventHandler(async (event): Promise<ContractAnalysis> => {
  const rawBody = await readBody(event)
  const parsed = analyzeBodySchema.safeParse(rawBody)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid request payload.'
    })
  }

  const { files, language, simpleMode } = parsed.data
  const { ai, model } = getGeminiClient(event)
  const languageGuidance = buildLanguageGuidance(language, simpleMode)

  const prompt = `You are SignSafe, a careful, trustworthy document explainer built specifically to help migrant workers, first-time job seekers, and their families understand employment contracts and official workplace letters BEFORE signing.

TASK:
Carefully read EVERY page of the attached document(s) (which may be a multi-page PDF or photo(s) of printed pages) and produce a structured, plain-language analysis.

LANGUAGE & TONE:
${languageGuidance}

STRICT ACCURACY & GROUNDING RULES:
1. ONLY report facts, dates, amounts, obligations, consequences, and risks that are ACTUALLY present in the uploaded document(s). Never invent numbers, dates, or clauses.
2. Copy every "quote" VERBATIM from the document in the document's original wording (keep each quote concise: 1–2 exact sentences or the key phrase).
3. Include accurate "location" references (e.g., "Page 1, Section 2" or "Clause 4.3" or "Printed Page, Paragraph 2").
4. For "deadlines": extract ALL important dates and timeframes (signing deadline, start date, probation end date, notice period, visa/contract renewal dates, salary payment date). When an exact calendar date exists (like "15 January 2027"), set "isoDate" to "YYYY-MM-DD"; otherwise set "isoDate" to null.
5. For "amounts": extract ALL monetary figures accurately (base salary, allowances, recruitment/agency fee deductions, accommodation/meal deductions, overtime rate, early resignation penalty, deposit, insurance). Never drop currency symbols or change digits.
6. For "riskyTerms": carefully flag unusual, one-sided, predatory, or worker-unfriendly terms commonly found in employment contracts — such as passport/ID/certificate withholding, excessive recruitment fee deductions, extreme early-termination penalties/bonds, unpaid mandatory overtime, unilateral salary reduction or termination without notice, waiving legal rights, or strict non-compete/movement restrictions. Explain clearly WHY it is risky and provide one practical "questionToAsk" the employer/agency before signing.
7. For "simpleSummaryPoints": ALWAYS provide 5–7 ultra-short, crystal-clear bullet sentences (max 10–12 words each) in the chosen language for low-literacy readers.
8. For "nextSteps": provide 4–6 concrete, actionable checklist items the reader can tick off before signing or acting on the document.
9. For "professionalAdviceNote": write a clear, reassuring note in the chosen language stating that SignSafe is an AI helper — NOT legal, financial, or immigration advice — and explaining when to consult a qualified labor lawyer, legal aid (LBH), migrant worker protection agency (such as BP2MI / Ministry of Manpower / Labor Commissioner), or trusted union before signing.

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
        temperature: 0.15,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA
      }
    })

    return parseGeminiJson<ContractAnalysis>(response.text)
  } catch (err: any) {
    console.error('[SignSafe /api/analyze error]', err)
    const msg = err?.statusMessage || err?.message || 'Failed to analyze document with Gemini.'
    throw createError({
      statusCode: err?.statusCode || 500,
      statusMessage: msg
    })
  }
})
