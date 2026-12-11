export type LanguageCode = 'en' | 'id' | 'hi' | 'jv'

export interface LanguageOption {
  code: LanguageCode
  label: string
  nativeLabel: string
  speechLang: string
  regionNote: string
  notFoundPrefix: string
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    label: 'Plain English',
    nativeLabel: 'Plain English',
    speechLang: 'en-US',
    regionNote: 'Clear everyday English',
    notFoundPrefix: "The document doesn't say."
  },
  {
    code: 'id',
    label: 'Indonesian',
    nativeLabel: 'Bahasa Indonesia',
    speechLang: 'id-ID',
    regionNote: 'Bahasa sehari-hari yang mudah dipahami',
    notFoundPrefix: 'Dokumen ini tidak menyebutkan hal tersebut.'
  },
  {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी (Hindi)',
    speechLang: 'hi-IN',
    regionNote: 'सरल और रोज़मर्रा की हिन्दी',
    notFoundPrefix: 'दस्तावेज़ में इस बारे में कुछ नहीं लिखा है।'
  },
  {
    code: 'jv',
    label: 'Javanese',
    nativeLabel: 'Basa Jawa',
    speechLang: 'id-ID',
    regionNote: 'Basa Jawa padinan (Ngoko Alus)',
    notFoundPrefix: 'Dokumen iki ora nyebutake babagan kuwi.'
  }
]

export interface DocumentFilePayload {
  name: string
  mimeType: string
  base64: string
}

export interface ContractDeadline {
  title: string
  dateOrTimeframe: string
  isoDate?: string | null
  details: string
  quote: string
  location: string
}

export interface ContractAmount {
  label: string
  amount: string
  frequencyOrCondition: string
  category: 'pay' | 'deduction' | 'penalty' | 'benefit' | 'other'
  quote: string
  location: string
}

export interface ContractObligation {
  title: string
  description: string
  quote: string
  location: string
}

export interface ContractConsequence {
  trigger: string
  consequence: string
  severity: 'info' | 'warning' | 'severe'
  quote: string
  location: string
}

export interface ContractRiskyTerm {
  title: string
  severity: 'medium' | 'high'
  whyRisky: string
  questionToAsk: string
  quote: string
  location: string
}

export interface ContractNextStep {
  id: string
  text: string
  priority: 'high' | 'normal'
  relatedClause?: string
}

export interface ContractAnalysis {
  documentTitle: string
  documentType: string
  detectedSourceLanguage: string
  pageCountEstimate: string
  overallRiskLevel: 'low' | 'medium' | 'high'
  summary: string
  simpleSummaryPoints: string[]
  deadlines: ContractDeadline[]
  amounts: ContractAmount[]
  obligations: ContractObligation[]
  consequences: ContractConsequence[]
  riskyTerms: ContractRiskyTerm[]
  nextSteps: ContractNextStep[]
  professionalAdviceNote: string
  document_text?: string
}

export interface ChatQuote {
  exactQuote: string
  location: string
}

export interface ChatAnswer {
  foundInDocument: boolean
  answer: string
  quotes: ChatQuote[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  foundInDocument?: boolean
  quotes?: ChatQuote[]
  timestamp: string
}

export interface ContractChangeItem {
  topic: string
  impact: 'better_for_worker' | 'worse_for_worker' | 'neutral'
  version1Quote: string
  version2Quote: string
  explanation: string
  location: string
}

export interface ContractComparison {
  overallVerdict: 'better_for_worker' | 'worse_for_worker' | 'mixed' | 'mostly_formatting'
  summary: string
  changes: ContractChangeItem[]
  newRisksIntroduced: string[]
  recommendedAction: string
}
