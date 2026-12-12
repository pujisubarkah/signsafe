import type {
  ChatMessage,
  ContractAnalysis,
  DocumentFilePayload
} from '../../shared/types/contract'

export type HighlightColor = 'yellow' | 'pink' | 'blue' | 'green'

export interface HighlightAnchor {
  id: string
  cardId: string
  color: HighlightColor
  marginNote: string
  categoryLabel: string
  quote: string
  location: string
}

export interface PaperPage {
  pageNumber: number
  title: string
  paragraphs: string[]
}

export interface TextSegment {
  text: string
  anchor?: HighlightAnchor
  sweepOrder?: number
}

// Verbatim full transcripts for the bundled fictional sample documents
// so the paper viewer displays every single page cleanly without changing server endpoints.
const SAMPLE_V1_PAGES: PaperPage[] = [
  {
    pageNumber: 1,
    title: 'Halaman 1 dari 3',
    paragraphs: [
      'FIXED-TERM OVERSEAS EMPLOYMENT AGREEMENT (INITIAL OFFER — VERSION 1)',
      'This Fixed-Term Employment Agreement ("Agreement") is entered into on 12 December 2026 between Pacific Harbor Logistics Pte. Ltd. (Fictional Reg. No. 202699999Z, 88 Harborway Avenue, Industrial Port Zone) ("Employer") and Budi Santoso (Fictional Applicant ID: SAMPLE-0001) ("Employee").',
      'SECTION 1. POSITION, TERM AND KEY DATES',
      "1.1 Role & Workplace: The Employee is engaged as a Warehouse Operations Associate at the Employer's Harbor Logistics Hub. The Employee must follow all operational rosters assigned by the shift supervisor.",
      '1.2 Signing Deadline: To accept this offer, the Employee must sign and return all three (3) pages of this Agreement on or before 20 December 2026. If not signed by 20 December 2026, this offer automatically expires.',
      '1.3 Contract Duration: Employment shall commence on 15 January 2027 and continue for a fixed term of twenty-four (24) months, ending on 14 January 2029, unless terminated earlier under Section 6.',
      "1.4 Probation Period: The first six (6) months of employment (15 January 2027 through 15 July 2027) shall constitute the Probation Period. During probation, either party may end employment with 7 calendar days' notice.",
      'SECTION 2. SALARY AND PAYMENT SCHEDULE',
      "2.1 Basic Monthly Salary: The Employer shall pay the Employee a Basic Monthly Salary of USD 1,250 per month, credited to the Employee's designated bank account on or before the 7th day of each following month.",
      "2.2 Attendance Allowance: The Employee is eligible for a monthly Attendance Allowance of USD 100. However, if the Employee arrives late more than once in any calendar month or takes an unapproved absence, 100% of that month's Attendance Allowance is forfeited."
    ]
  },
  {
    pageNumber: 2,
    title: 'Halaman 2 dari 3',
    paragraphs: [
      'SECTION 3. DEDUCTIONS, HOUSING AND FEES',
      "3.1 Shared Dormitory & Meals: The Employer provides shared dormitory housing (6 workers per room) and two canteen meals per workday. A fixed charge of USD 220 per month shall be automatically deducted from the Employee's monthly salary.",
      "3.2 Recruitment & Placement Fee Recovery: To recover overseas agency placement and administrative processing expenses, the Employer shall deduct USD 350 per month from the Employee's salary for the first eight (8) consecutive months of employment (total deduction of USD 2,800).",
      '3.3 Equipment & Access Badge Deposit: The Employee is responsible for all issued safety gear and facility access cards. Loss or damage to a facility access badge incurs an automatic payroll fine of USD 75.',
      'SECTION 4. WORKING HOURS AND OVERTIME',
      '4.1 Standard Schedule: Standard working hours are 48 hours per week across six (6) days (Monday to Saturday, 08:00 to 17:00 with one unpaid 60-minute meal break).',
      '4.2 Rest Day: The Employee is entitled to one (1) rest day per week, normally Sunday, subject to shift rotation during peak port deliveries.',
      '4.3 Mandatory Peak Overtime: The Employee shall work up to 12 hours of mandatory overtime per week during peak shipping periods without additional overtime compensation, as such hours are deemed included in the Basic Monthly Salary. Refusal to work assigned peak overtime may result in a written warning or dismissal.',
      'SECTION 5. LEAVE AND BASIC MEDICAL COVERAGE',
      '5.1 Annual Leave: After completing 12 months of continuous service, the Employee earns 10 days of paid annual leave per year, which must be requested in writing at least 30 days in advance.',
      '5.2 Basic Outpatient Medical Care: The Employer covers basic workplace injury insurance and up to USD 250 per year for clinic outpatient visits at company-approved clinics.'
    ]
  },
  {
    pageNumber: 3,
    title: 'Halaman 3 dari 3',
    paragraphs: [
      'SECTION 6. TERMINATION AND EARLY RESIGNATION PENALTIES',
      "6.1 Notice of Resignation: After completing the Probation Period, the Employee must submit at least sixty (60) calendar days' advance written notice to resign.",
      "6.2 Early Resignation Liquidated Damages: If the Employee resigns for any reason prior to completing the full 24-month term (before 14 January 2029), the Employee shall pay the Employer liquidated damages of USD 3,750 (equivalent to three months' Basic Monthly Salary) plus any unpaid balance of the USD 2,800 recruitment fee within 14 days of departure.",
      "6.3 Employer Termination Rights: Notwithstanding Section 6.1, the Employer reserves the right to terminate this Agreement at any time for operational restructuring or business downturn by giving only seven (7) calendar days' notice and without any severance payment.",
      'SECTION 7. IDENTITY DOCUMENTS AND WORKPLACE CONDUCT',
      '7.1 Confidentiality: The Employee shall not disclose warehouse client lists, shipping schedules, or internal pricing during or for 12 months after employment.',
      "7.2 Passport & Original Certificate Safekeeping: For administrative safekeeping and immigration convenience, the Employee agrees to surrender their original passport and educational certificates to the Employer's Human Resources office within 48 hours of arrival until the conclusion of this Agreement.",
      'SECTION 8. DISPUTE RESOLUTION AND SIGNATURES',
      "8.1 Internal Grievance First: Any dispute regarding wages, deductions, or working conditions must first be submitted in writing to the Employer's Internal Review Committee.",
      '8.2 Restriction on External Complaints: The Employee agrees not to file any complaint with external labor authorities or embassies before completing a mandatory 90-day internal company review process.'
    ]
  }
]

const SAMPLE_PRINTED_PHOTO_PAGES: PaperPage[] = [
  {
    pageNumber: 1,
    title: 'Foto halaman cetak (1 halaman)',
    paragraphs: [
      'EMPLOYMENT OFFER SUMMARY & KEY TERMS',
      'Pacific Harbor Logistics Pte. Ltd. (Fictional Sample Document — Photo Test) · Ref: PHL-2027-PRINT',
      '1. POSITION, START DATE & SIGNING DEADLINE',
      'Employee Name: Budi Santoso (Fictional Sample) · Role: Warehouse Operations Associate. Start Date: 15 January 2027 · Fixed Contract Term: 24 Months (ends 14 January 2029). Offer Acceptance Deadline: Must sign and return this notice by 20 December 2026. Probation Period: First 6 months (ending 15 July 2027).',
      '2. MONTHLY SALARY & MANDATORY DEDUCTIONS',
      'Basic Monthly Salary: USD 1,250 per month (paid by the 7th of each following month). Attendance Allowance: USD 100/month (forfeited if late more than once in a month). Recruitment Fee Deduction: USD 350/month for the first 8 months (USD 2,800 total). Shared Dormitory & Meals Deduction: USD 220/month deducted automatically from pay.',
      '3. OVERTIME & WORK SCHEDULE',
      'Standard schedule is 48 hours/week (Monday–Saturday, 08:00–17:00). During peak shipping weeks, the Employee must work up to 12 hours of mandatory overtime per week without additional overtime pay, as peak hours are deemed included in the Basic Monthly Salary.',
      '4. EARLY RESIGNATION PENALTY & TERMINATION',
      "Resigning before 14 January 2029 requires 60 days' written notice AND payment of USD 3,750 in liquidated damages (3 months' basic salary) within 14 days, plus any unpaid agency fee. The Employer may terminate for restructuring with 7 days' notice and zero severance pay.",
      '5. PASSPORT SAFEKEEPING CLAUSE',
      "Within 48 hours of arrival, the Employee agrees to surrender their original passport and school certificates to the Employer's HR office for safekeeping until the contract ends."
    ]
  }
]

export function collectHighlightAnchors(
  analysis: ContractAnalysis,
  chatMessages: ChatMessage[] = [],
  lang: 'en' | 'id' | 'hi' | 'jv' = 'en'
): HighlightAnchor[] {
  const labels = {
    en: {
      riskHigh: 'high risk!',
      riskMed: 'watch out',
      riskCat: 'Risky term',
      deadline: 'deadline',
      deadlineCat: 'Deadline',
      penalty: 'penalty!',
      deduction: 'deduction',
      money: 'money',
      amountCat: 'Amount',
      obligation: 'must do',
      obligationCat: 'Obligation',
      consequence: 'if broken',
      consequenceCat: 'Consequence',
      chat: 'from Q&A',
      chatCat: 'Q&A quote'
    },
    id: {
      riskHigh: 'risiko tinggi!',
      riskMed: 'hati-hati',
      riskCat: 'Pasal berisiko',
      deadline: 'tenggat',
      deadlineCat: 'Tenggat & tanggal',
      penalty: 'denda!',
      deduction: 'potongan',
      money: 'uang',
      amountCat: 'Nominal uang',
      obligation: 'kewajiban',
      obligationCat: 'Kewajiban kamu',
      consequence: 'akibatnya',
      consequenceCat: 'Konsekuensi',
      chat: 'dari tanya jawab',
      chatCat: 'Kutipan tanya jawab'
    },
    hi: {
      riskHigh: 'उच्च जोखिम!',
      riskMed: 'सावधान',
      riskCat: 'जोखिम भरी शर्त',
      deadline: 'तारीख',
      deadlineCat: 'समयसीमा',
      penalty: 'जुर्माना!',
      deduction: 'कटौती',
      money: 'पैसे',
      amountCat: 'रकम',
      obligation: 'ज़िम्मेदारी',
      obligationCat: 'ज़िम्मेदारी',
      consequence: 'परिणाम',
      consequenceCat: 'परिणाम',
      chat: 'सवाल-जवाब से',
      chatCat: 'सवाल-जवाब उद्धरण'
    },
    jv: {
      riskHigh: 'risiko dhuwur!',
      riskMed: 'ati-ati',
      riskCat: 'Pasal berisiko',
      deadline: 'tenggat',
      deadlineCat: 'Tenggat & tanggal',
      penalty: 'denda!',
      deduction: 'potongan',
      money: 'dhuwit',
      amountCat: 'Nominal dhuwit',
      obligation: 'kewajiban',
      obligationCat: 'Kewajibanmu',
      consequence: 'akibate',
      consequenceCat: 'Akibat',
      chat: 'saka takon-jawab',
      chatCat: 'Kutipan takon-jawab'
    }
  }[lang]

  const anchors: HighlightAnchor[] = []

  analysis.riskyTerms.forEach((item, idx) => {
    if (!item.quote?.trim()) return
    anchors.push({
      id: `hl-risk-${idx}`,
      cardId: `card-risk-${idx}`,
      color: 'pink',
      marginNote: item.severity === 'high' ? labels.riskHigh : labels.riskMed,
      categoryLabel: labels.riskCat,
      quote: item.quote.trim(),
      location: item.location
    })
  })

  analysis.deadlines.forEach((item, idx) => {
    if (!item.quote?.trim()) return
    anchors.push({
      id: `hl-deadline-${idx}`,
      cardId: `card-deadline-${idx}`,
      color: 'yellow',
      marginNote: labels.deadline,
      categoryLabel: labels.deadlineCat,
      quote: item.quote.trim(),
      location: item.location
    })
  })

  analysis.amounts.forEach((item, idx) => {
    if (!item.quote?.trim()) return
    anchors.push({
      id: `hl-amount-${idx}`,
      cardId: `card-amount-${idx}`,
      color: item.category === 'penalty' ? 'pink' : 'yellow',
      marginNote:
        item.category === 'penalty'
          ? labels.penalty
          : item.category === 'deduction'
            ? labels.deduction
            : labels.money,
      categoryLabel: labels.amountCat,
      quote: item.quote.trim(),
      location: item.location
    })
  })

  analysis.obligations.forEach((item, idx) => {
    if (!item.quote?.trim()) return
    anchors.push({
      id: `hl-obligation-${idx}`,
      cardId: `card-obligation-${idx}`,
      color: 'blue',
      marginNote: labels.obligation,
      categoryLabel: labels.obligationCat,
      quote: item.quote.trim(),
      location: item.location
    })
  })

  analysis.consequences.forEach((item, idx) => {
    if (!item.quote?.trim()) return
    anchors.push({
      id: `hl-consequence-${idx}`,
      cardId: `card-consequence-${idx}`,
      color: item.severity === 'severe' ? 'pink' : 'yellow',
      marginNote: labels.consequence,
      categoryLabel: labels.consequenceCat,
      quote: item.quote.trim(),
      location: item.location
    })
  })

  chatMessages.forEach((msg) => {
    if (msg.role !== 'assistant' || !msg.quotes?.length) return
    msg.quotes.forEach((q, qIdx) => {
      if (!q.exactQuote?.trim()) return
      anchors.push({
        id: `hl-chat-${msg.id}-${qIdx}`,
        cardId: `chat-msg-${msg.id}`,
        color: 'green',
        marginNote: labels.chat,
        categoryLabel: labels.chatCat,
        quote: q.exactQuote.trim(),
        location: q.location
      })
    })
  })

  return anchors
}

export function buildPaperPages(
  analysis: ContractAnalysis,
  files: DocumentFilePayload[],
  anchors: HighlightAnchor[]
): PaperPage[] {
  // 1. If analysis includes document_text directly, split into pages/paragraphs
  if (analysis.document_text && analysis.document_text.trim().length > 40) {
    const rawPages = analysis.document_text.split(/\n?---+\s*PAGE\s+\d+\s*---+\n?/i)
    return rawPages
      .map((pageText, idx) => ({
        pageNumber: idx + 1,
        title: rawPages.length > 1 ? `Halaman ${idx + 1} dari ${rawPages.length}` : 'Teks dokumen',
        paragraphs: pageText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      }))
      .filter((p) => p.paragraphs.length > 0)
  }

  // 2. Match known bundled sample files so the entire 3-page paper renders verbatim
  const fileNames = files.map((f) => f.name.toLowerCase()).join(' ')
  if (fileNames.includes('sample-overseas-employment-contract') || fileNames.includes('sample-contract-v1')) {
    return SAMPLE_V1_PAGES
  }
  if (fileNames.includes('sample-printed-contract-photo') || fileNames.includes('sample-printed-page')) {
    return SAMPLE_PRINTED_PHOTO_PAGES
  }

  // 3. Fallback for arbitrary user-uploaded documents: group verbatim extracted quotes by page/location
  const grouped = new Map<string, string[]>()
  for (const anchor of anchors) {
    const pageMatch = anchor.location.match(/page\s*(\d+)|halaman\s*(\d+)/i)
    const bucket = pageMatch ? `Halaman ${pageMatch[1] || pageMatch[2]}` : 'Kutipan isi dokumen'
    const existing = grouped.get(bucket) || []
    if (!existing.some((line) => line.includes(anchor.quote) || anchor.quote.includes(line))) {
      existing.push(`${anchor.location ? `[${anchor.location}] ` : ''}${anchor.quote}`)
    }
    grouped.set(bucket, existing)
  }

  const pages: PaperPage[] = []
  let num = 1
  for (const [title, paragraphs] of grouped.entries()) {
    pages.push({ pageNumber: num++, title, paragraphs })
  }

  if (!pages.length) {
    pages.push({
      pageNumber: 1,
      title: 'Teks dokumen',
      paragraphs: [analysis.summary]
    })
  }
  return pages
}

function normalizeForMatch(str: string): { normalized: string; indexMap: number[] } {
  let normalized = ''
  const indexMap: number[] = []
  let prevSpace = false

  for (let i = 0; i < str.length; i++) {
    let ch = str[i]!
    // Normalize curly quotes & dashes
    if (ch === '“' || ch === '”') ch = '"'
    else if (ch === '‘' || ch === '’') ch = "'"
    else if (ch === '–' || ch === '—') ch = '-'

    if (/\s/.test(ch)) {
      if (!prevSpace && normalized.length > 0) {
        normalized += ' '
        indexMap.push(i)
        prevSpace = true
      }
    } else {
      normalized += ch.toLowerCase()
      indexMap.push(i)
      prevSpace = false
    }
  }
  return { normalized: normalized.trimEnd(), indexMap }
}

function findQuoteRange(paragraph: string, quote: string): { start: number; end: number } | null {
  const cleanQuote = quote.replace(/^[“"']+|[”"']+$/g, '').trim()
  if (cleanQuote.length < 6) return null

  const pNorm = normalizeForMatch(paragraph)
  const qNorm = normalizeForMatch(cleanQuote)
  if (!qNorm.normalized) return null

  let pos = pNorm.normalized.indexOf(qNorm.normalized)
  let matchLen = qNorm.normalized.length

  // Fallback: match the first 48 chars if Gemini shortened or slightly truncated the end
  if (pos === -1 && qNorm.normalized.length > 48) {
    const prefix = qNorm.normalized.slice(0, 48).trim()
    pos = pNorm.normalized.indexOf(prefix)
    if (pos !== -1) {
      matchLen = Math.min(qNorm.normalized.length, pNorm.normalized.length - pos)
    }
  }

  if (pos === -1) return null

  const start = pNorm.indexMap[pos] ?? 0
  const lastNormIdx = Math.min(pos + matchLen - 1, pNorm.indexMap.length - 1)
  const end = (pNorm.indexMap[lastNormIdx] ?? paragraph.length - 1) + 1
  return { start, end }
}

export function highlightPages(
  pages: PaperPage[],
  anchors: HighlightAnchor[]
): {
  renderedPages: Array<{
    pageNumber: number
    title: string
    paragraphs: Array<{ raw: string; segments: TextSegment[]; marginNotes: HighlightAnchor[] }>
  }>
  matchedIds: Set<string>
  unmatchedAnchors: HighlightAnchor[]
} {
  const matchedIds = new Set<string>()
  let sweepCounter = 0

  const renderedPages = pages.map((page) => ({
    pageNumber: page.pageNumber,
    title: page.title,
    paragraphs: page.paragraphs.map((paragraph) => {
      const spans: Array<{ start: number; end: number; anchor: HighlightAnchor }> = []

      for (const anchor of anchors) {
        const range = findQuoteRange(paragraph, anchor.quote)
        if (!range) continue
        // Avoid overlapping spans; earlier (higher-priority) anchor keeps the span
        const overlaps = spans.some((s) => !(range.end <= s.start || range.start >= s.end))
        if (!overlaps) {
          spans.push({ ...range, anchor })
          matchedIds.add(anchor.id)
        }
      }

      spans.sort((a, b) => a.start - b.start)

      if (!spans.length) {
        return {
          raw: paragraph,
          segments: [{ text: paragraph }],
          marginNotes: []
        }
      }

      const segments: TextSegment[] = []
      const marginNotes: HighlightAnchor[] = []
      let cursor = 0

      for (const span of spans) {
        if (span.start > cursor) {
          segments.push({ text: paragraph.slice(cursor, span.start) })
        }
        segments.push({
          text: paragraph.slice(span.start, span.end),
          anchor: span.anchor,
          sweepOrder: sweepCounter++
        })
        marginNotes.push(span.anchor)
        cursor = span.end
      }

      if (cursor < paragraph.length) {
        segments.push({ text: paragraph.slice(cursor) })
      }

      return { raw: paragraph, segments, marginNotes }
    })
  }))

  const unmatchedAnchors = anchors.filter((a) => !matchedIds.has(a.id))
  return { renderedPages, matchedIds, unmatchedAnchors }
}

export function formatActionableError(rawMessage: string): string {
  const lower = (rawMessage || '').toLowerCase()

  if (lower.includes('api key') || lower.includes('503')) {
    return 'Kunci API Gemini belum terpasang. Masukkan kunci dari Google AI Studio di tombol Pengaturan kanan atas, lalu coba lagi.'
  }
  if (lower.includes('larger than 4 mb') || lower.includes('payload') || lower.includes('413')) {
    return 'Ukuran dokumen melebihi 4 MB. Perkecil ukuran PDF atau unggah foto satu per satu per halaman.'
  }
  if (lower.includes('unsupported file') || lower.includes('mime')) {
    return 'Format file belum didukung. Unggah file PDF atau foto JPG, PNG, atau WebP.'
  }
  if (lower.includes('image') || lower.includes('vision') || lower.includes('blur')) {
    return 'Foto sulit dibaca atau terlalu gelap. Ambil ulang dengan cahaya lebih terang dan pastikan seluruh teks terlihat jelas.'
  }
  if (lower.includes('quota') || lower.includes('429') || lower.includes('rate')) {
    return 'Batas permintaan API sementara penuh. Tunggu sekitar 30 detik lalu klik tombol ulang.'
  }
  if (lower.includes('parse') || lower.includes('empty')) {
    return 'Hasil pembacaan belum lengkap. Pastikan halaman dokumen tidak terpotong, lalu klik "Jelaskan dokumen ini" sekali lagi.'
  }

  return `${rawMessage || 'Dokumen gagal dibaca.'} Pastikan koneksi internet stabil dan seluruh tulisan di dokumen terlihat jelas.`
}
