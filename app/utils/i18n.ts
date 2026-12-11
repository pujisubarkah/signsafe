import type { LanguageCode } from '../../shared/types/contract'

export interface UiCopy {
  brandSubtitle: string
  navExplain: string
  navCompare: string
  settingsAria: string
  disclaimerLead: string
  disclaimerBody: string
  apiKeyMissing: string
  apiKeyOptional: string
  apiKeyHintBefore: string
  apiKeyHintAfter: string
  // Landing live demo
  demoTitle: string
  demoSubtitle: string
  demoPaperHeader: string
  demoMarginOriginal: string
  demoMarginMarked: string
  demoBtnExplain: string
  demoBtnOriginal: string
  demoBtnHint: string
  demoLegendObligation: string
  demoLegendMoney: string
  demoLegendRisk: string
  demoOutputTitle: string
  demoPlaceholderTitle: string
  demoPlaceholderBody: string
  demoPointObligationLead: string
  demoPointObligationBody: string
  demoPointMoneyLead: string
  demoPointMoneyBody: string
  demoPointRiskTitle: string
  demoPointRiskBody: string
  // Upload panel
  uploadTitle: string
  uploadSubtitle: string
  languageLabel: string
  simpleModeLabel: string
  dropzoneTitle: string
  dropzoneSubtitle: string
  chooseFilesBtn: string
  takePhotoBtn: string
  readyToRead: (count: number) => string
  changeFilesBtn: string
  explainDocBtn: string
  noFileTitle: string
  noFileSubtitle: string
  samplePdfBtn: string
  samplePhotoBtn: string
  sampleCompareBtn: string
  saveConsentLanding: string
  saveConsentWorkspace: string
  explainAnotherBtn: string
  // Loading skeleton
  loadingHandNote: string
  loadingSteps: string[]
  loadingHelp: string
  // Paper viewer
  tabText: string
  tabOriginal: string
  legendDeadlineMoney: string
  legendRisk: string
  legendObligation: string
  legendChat: string
  paperTapHint: string
  extraQuotesTitle: string
  extraQuotesSubtitle: string
  openNewTab: string
  // Analysis panel
  mobileTabExplanation: string
  mobileTabDocument: string
  readInLanguage: string
  readAloudStart: string
  readAloudPause: string
  readAloudResume: string
  stopAudioAria: string
  summaryShortTitle: string
  summaryNormalTitle: string
  translatingLabel: string
  riskSectionTitle: (n: number) => string
  riskMarginNote: string
  riskHigh: string
  riskMedium: string
  riskLow: string
  askBeforeSigning: string
  deadlinesTitle: (n: number) => string
  deadlinesMarginNote: string
  noDeadlines: string
  saveToCalendarBtn: string
  downloadIcsBtn: string
  amountsTitle: (n: number) => string
  amountsMarginNote: string
  obligationsTitle: (n: number) => string
  obligationsMarginNote: string
  consequencesTitle: (n: number) => string
  ifPrefix: string
  checklistTitle: string
  checklistProgress: (done: number, total: number) => string
  priorityBadge: string
  doneBadge: string
  proTitle: string
  proLandingBody: string
  proBullets: string[]
  // Quote pill
  locateInDoc: string
  // Chat
  chatTitle: string
  chatMarginNote: string
  chatSubtitle: string
  chatSheetSubtitle: string
  quickQuestionsLabel: string
  chatEmptyTitle: string
  chatEmptyBody: string
  chatNotFoundTitle: string
  chatWhoToAskLead: string
  chatWhoToAskBody: string
  chatVerifiedLabel: string
  chatChecking: string
  chatPlaceholder: string
  chatSendBtn: string
  mobileChatBtn: string
  // Compare
  compareTitle: string
  compareSubtitle: string
  trySampleBtn: string
  version1Title: string
  version2Title: string
  uploadVersion1: string
  uploadVersion2: string
  uploadSubHint: string
  compareBtn: string
  comparingBtn: string
  clearBtn: string
  verdictWorse: string
  verdictBetter: string
  verdictMixed: string
  verdictFormatting: string
  newRisksTitle: string
  recommendedActionLead: string
  changesListTitle: (n: number) => string
  impactBetter: string
  impactWorse: string
  impactNeutral: string
  version1Label: string
  version2Label: string
  // Footer
  footerTitle: string
  footerSubtitle: string
  deleteAllBtn: string
  deletedNotice: string
}

const EN_COPY: UiCopy = {
  brandSubtitle: 'Employment contract explainer',
  navExplain: 'Explain document',
  navCompare: 'Compare two versions',
  settingsAria: 'API key settings',
  disclaimerLead: 'Not legal, financial, or medical advice.',
  disclaimerBody:
    'SignSafe helps you read documents in plain words with AI — always verify with a lawyer, legal aid, or labor office before signing.',
  apiKeyMissing: 'Server Gemini API key is not set.',
  apiKeyOptional: 'Optional Gemini API key:',
  apiKeyHintBefore: 'Get a free key from',
  apiKeyHintAfter: 'and paste it here (kept in memory only).',
  demoTitle: 'Understand your employment contract before you sign',
  demoSubtitle:
    'Your document is shown like paper with key clauses marked in highlighter. Try it on one real-style contract clause below.',
  demoPaperHeader: 'Sample contract clause (page 3)',
  demoMarginOriginal: 'original text',
  demoMarginMarked: 'highlighted',
  demoBtnExplain: 'Explain',
  demoBtnOriginal: 'Show original text',
  demoBtnHint: 'Click to see it turned into plain words.',
  demoLegendObligation: 'Obligation',
  demoLegendMoney: 'Penalty & deadline',
  demoLegendRisk: 'High risk',
  demoOutputTitle: 'What this means in plain words',
  demoPlaceholderTitle: 'Plain-language explanation appears here',
  demoPlaceholderBody:
    'Click Explain on the left to see how SignSafe highlights deadlines, penalties, and risky terms directly on the document and explains them clearly.',
  demoPointObligationLead: 'Obligation:',
  demoPointObligationBody: 'You are locked into a full 24-month contract until 14 January 2029.',
  demoPointMoneyLead: 'Penalty & deadline:',
  demoPointMoneyBody: 'If you leave early, you must pay USD 3,750 within 14 days.',
  demoPointRiskTitle: 'High risk — Passport withholding',
  demoPointRiskBody:
    'You are asked to hand over your original passport to HR within 48 hours. Your passport is your personal ID — do not accept this clause without legal advice.',
  uploadTitle: 'Upload a contract PDF or photo of printed pages',
  uploadSubtitle: 'Supports multi-page PDFs (up to 4 MB) or up to 6 photos of printed pages.',
  languageLabel: 'Explain in:',
  simpleModeLabel: 'Simple mode (short sentences)',
  dropzoneTitle: 'Drop a PDF or photo here, or choose a file below',
  dropzoneSubtitle:
    'Files are never saved on our server. Use a fictional sample if you just want to try.',
  chooseFilesBtn: 'Choose PDF or photo',
  takePhotoBtn: 'Take photo',
  readyToRead: (count) => `Ready to read (${count} ${count === 1 ? 'file' : 'files'})`,
  changeFilesBtn: 'Change files',
  explainDocBtn: 'Explain this document',
  noFileTitle: 'No contract handy right now?',
  noFileSubtitle: 'Test with our safe fictional sample documents (zero real personal data).',
  samplePdfBtn: 'Try with a sample document (3-page PDF)',
  samplePhotoBtn: 'Try printed page photo (JPG)',
  sampleCompareBtn: 'Compare two sample versions',
  saveConsentLanding:
    'Keep my analysis in this browser until I delete it (off by default; never stored on server)',
  saveConsentWorkspace: 'Keep in this browser until deleted',
  explainAnotherBtn: 'Explain another document',
  loadingHandNote: 'reading now',
  loadingSteps: [
    'Opening document and checking text clarity...',
    'Reading page 1 of 3...',
    'Reading page 2 of 3...',
    'Reading page 3 of 3...',
    'Highlighting deadlines, amounts, and risky terms...'
  ],
  loadingHelp:
    'Every deadline, money amount, and risky clause is being checked against the exact lines in your document. This usually takes 8–15 seconds for 3 pages.',
  tabText: 'Text',
  tabOriginal: 'Original photo / PDF',
  legendDeadlineMoney: 'Deadlines & money',
  legendRisk: 'Risky terms',
  legendObligation: 'Obligations',
  legendChat: 'Q&A quotes',
  paperTapHint: 'Click any highlighted line to jump to its explanation.',
  extraQuotesTitle: 'Additional lines quoted from document',
  extraQuotesSubtitle: 'Exact lines referenced by the analysis.',
  openNewTab: 'Open in new tab',
  mobileTabExplanation: 'Explanation',
  mobileTabDocument: 'Document',
  readInLanguage: 'Read explanation in',
  readAloudStart: 'Read summary aloud',
  readAloudPause: 'Pause audio',
  readAloudResume: 'Resume audio',
  stopAudioAria: 'Stop reading aloud',
  summaryShortTitle: 'Simple summary (short sentences)',
  summaryNormalTitle: 'Plain-language summary',
  translatingLabel: 'Updating language...',
  riskSectionTitle: (n) => `Unusual or risky terms (${n})`,
  riskMarginNote: 'pink highlight',
  riskHigh: 'High risk',
  riskMedium: 'Medium risk',
  riskLow: 'Low risk',
  askBeforeSigning: 'Ask before signing:',
  deadlinesTitle: (n) => `Deadlines and key dates (${n})`,
  deadlinesMarginNote: 'yellow highlight',
  noDeadlines: 'No specific deadlines were found in this document.',
  saveToCalendarBtn: 'Save to calendar',
  downloadIcsBtn: 'Download .ics',
  amountsTitle: (n) => `Pay, deductions, and penalties (${n})`,
  amountsMarginNote: 'check figures',
  obligationsTitle: (n) => `What you must do (${n})`,
  obligationsMarginNote: 'blue highlight',
  consequencesTitle: (n) => `What happens if you don't (${n})`,
  ifPrefix: 'If:',
  checklistTitle: 'Your next steps',
  checklistProgress: (done, total) => `${done} of ${total} done`,
  priorityBadge: 'Priority',
  doneBadge: 'Done',
  proTitle: 'When to talk to a professional',
  proLandingBody:
    'SignSafe helps you understand agreements calmly, but it is not legal advice. Contact a labor lawyer, legal aid office, or migrant worker protection agency (such as BP2MI / Ministry of Manpower / Labor Commissioner) if a contract asks to hold your passport, charges heavy recruitment deductions, or imposes large resignation penalties.',
  proBullets: [
    'You are asked to hand over your original passport, ID, or school certificates.',
    'There is a large resignation penalty or unexplained recruitment fee deduction.',
    'Overtime pay, injury insurance, or termination rules feel one-sided.',
    'Contact a labor lawyer, legal aid (LBH), or migrant worker agency (BP2MI / Ministry of Manpower) before signing.'
  ],
  locateInDoc: 'Show in document',
  chatTitle: 'Q&A notes from this document',
  chatMarginNote: 'quotes only',
  chatSubtitle:
    "Every answer quotes the exact line in your document. If it isn't written there, SignSafe tells you honestly.",
  chatSheetSubtitle: 'Answered strictly from your document',
  quickQuestionsLabel: 'Quick questions',
  chatEmptyTitle: 'No questions yet.',
  chatEmptyBody:
    'Type any question below or tap a quick question above — such as passport rules, resignation fees, or something you suspect is missing.',
  chatNotFoundTitle: "The document doesn't mention this",
  chatWhoToAskLead: 'Who to ask instead:',
  chatWhoToAskBody:
    'ask your HR contact, licensed recruitment agency, local labor office, or migrant worker protection agency — and request the answer in writing before you sign.',
  chatVerifiedLabel: 'Found in document',
  chatChecking: 'Checking exact lines in your document...',
  chatPlaceholder: 'Ask a question about this contract...',
  chatSendBtn: 'Ask',
  mobileChatBtn: 'Ask about this document',
  compareTitle: 'Compare two versions of a contract',
  compareSubtitle:
    'Upload your initial offer and revised final contract to spot changes to salary, deductions, overtime, or resignation penalties.',
  trySampleBtn: 'Try with a sample document',
  version1Title: 'Version 1 — Original / draft',
  version2Title: 'Version 2 — Revised / final',
  uploadVersion1: 'Upload version 1',
  uploadVersion2: 'Upload version 2',
  uploadSubHint: 'PDF or photo of printed page',
  compareBtn: 'Compare two versions',
  comparingBtn: 'Comparing clauses...',
  clearBtn: 'Clear',
  verdictWorse: 'Version 2 is worse for the worker',
  verdictBetter: 'Version 2 is better for the worker',
  verdictMixed: 'Mixed changes — review carefully',
  verdictFormatting: 'Minor formatting changes',
  newRisksTitle: 'New risks introduced in version 2',
  recommendedActionLead: 'Recommended next step:',
  changesListTitle: (n) => `Clause-by-clause changes (${n})`,
  impactBetter: 'Better for you',
  impactWorse: 'Worse for you',
  impactNeutral: 'Neutral',
  version1Label: 'Version 1 (original)',
  version2Label: 'Version 2 (revised)',
  footerTitle: 'SignSafe · Employment contract explainer',
  footerSubtitle:
    'Documents are processed without server storage. Not legal, financial, or medical advice.',
  deleteAllBtn: 'Delete all my data',
  deletedNotice: 'All document data and Q&A history have been deleted from this browser.'
}

const ID_COPY: UiCopy = {
  brandSubtitle: 'Penjelas kontrak kerja',
  navExplain: 'Jelaskan dokumen',
  navCompare: 'Bandingkan dua versi',
  settingsAria: 'Pengaturan kunci API',
  disclaimerLead: 'Bukan nasihat hukum, keuangan, atau medis.',
  disclaimerBody:
    'SignSafe membantu memahami isi dokumen dengan AI — pastikan kembali ke pengacara, LBH, Disnaker, atau BP2MI sebelum tanda tangan.',
  apiKeyMissing: 'Kunci API Gemini belum terpasang di server.',
  apiKeyOptional: 'Kunci API Gemini opsional:',
  apiKeyHintBefore: 'Ambil kunci gratis di',
  apiKeyHintAfter: 'dan tempel di samping (hanya disimpan di memori sementara).',
  demoTitle: 'Pahami kontrak kerja sebelum tanda tangan',
  demoSubtitle:
    'Dokumen asli ditampilkan seperti kertas dan bagian pentingnya dicoret stabilo. Coba lihat cara kerjanya pada satu pasal kontrak di bawah ini.',
  demoPaperHeader: 'Contoh pasal kontrak kerja (halaman 3)',
  demoMarginOriginal: 'teks asli',
  demoMarginMarked: 'sudah ditandai',
  demoBtnExplain: 'Jelaskan',
  demoBtnOriginal: 'Lihat teks asli',
  demoBtnHint: 'Tekan tombol untuk melihat versi bahasa sehari-hari.',
  demoLegendObligation: 'Kewajiban durasi',
  demoLegendMoney: 'Denda & tenggat',
  demoLegendRisk: 'Risiko tinggi',
  demoOutputTitle: 'Artinya dalam bahasa sehari-hari',
  demoPlaceholderTitle: 'Penjelasan muncul di sini',
  demoPlaceholderBody:
    'Klik tombol Jelaskan di samping untuk melihat bagaimana SignSafe menandai tenggat, nominal uang, dan pasal berisiko dengan stabilo lalu menerjemahkannya ke bahasa sehari-hari.',
  demoPointObligationLead: 'Kewajiban:',
  demoPointObligationBody: 'Kamu terikat kerja selama 24 bulan penuh sampai 14 Januari 2029.',
  demoPointMoneyLead: 'Uang & tenggat:',
  demoPointMoneyBody: 'Kalau berhenti lebih awal, kamu harus bayar denda USD 3.750 dalam 14 hari.',
  demoPointRiskTitle: 'Risiko tinggi — Penahanan paspor',
  demoPointRiskBody:
    'Kamu diminta menyerahkan paspor asli ke HR dalam 48 jam. Paspor adalah milik pribadi — jangan setujui klausul ini tanpa kepastian hukum.',
  uploadTitle: 'Unggah kontrak atau foto halaman cetak',
  uploadSubtitle: 'Mendukung PDF beberapa halaman (maksimal 4 MB) atau hingga 6 foto kertas cetak.',
  languageLabel: 'Bahasa penjelasan:',
  simpleModeLabel: 'Mode kalimat pendek',
  dropzoneTitle: 'Tarik file PDF atau foto ke kotak ini, atau pilih lewat tombol di bawah',
  dropzoneSubtitle:
    'Dokumen tidak disimpan di server. Gunakan dokumen contoh bila hanya ingin mencoba.',
  chooseFilesBtn: 'Pilih PDF atau foto',
  takePhotoBtn: 'Ambil foto halaman',
  readyToRead: (count) => `Siap dibaca (${count} file)`,
  changeFilesBtn: 'Ganti file',
  explainDocBtn: 'Jelaskan dokumen ini',
  noFileTitle: 'Belum ada file kontrak di HP atau laptop?',
  noFileSubtitle: 'Coba langsung dengan dokumen fiktif yang aman (bukan data pribadi asli).',
  samplePdfBtn: 'Coba dengan dokumen contoh (PDF 3 halaman)',
  samplePhotoBtn: 'Coba foto halaman cetak (JPG)',
  sampleCompareBtn: 'Bandingkan dua versi contoh',
  saveConsentLanding:
    'Simpan sementara di peramban ini agar tidak hilang saat dimuat ulang (mati secara bawaan, bisa dihapus kapan saja)',
  saveConsentWorkspace: 'Simpan sementara di peramban ini',
  explainAnotherBtn: 'Jelaskan dokumen lain',
  loadingHandNote: 'sedang dibaca',
  loadingSteps: [
    'Membuka dokumen dan memeriksa kejernihan teks...',
    'Membaca halaman 1 dari 3...',
    'Membaca halaman 2 dari 3...',
    'Membaca halaman 3 dari 3...',
    'Menandai tenggat, nominal uang, dan pasal berisiko...'
  ],
  loadingHelp:
    'Setiap tenggat, angka uang, dan pasal berisiko sedang dicocokkan langsung dengan baris aslinya. Biasanya butuh 8–15 detik untuk dokumen 3 halaman.',
  tabText: 'Teks',
  tabOriginal: 'Foto asli',
  legendDeadlineMoney: 'Tenggat & uang',
  legendRisk: 'Risiko',
  legendObligation: 'Kewajiban',
  legendChat: 'Kutipan tanya jawab',
  paperTapHint: 'Ketuk teks yang distabilo untuk membuka penjelasannya.',
  extraQuotesTitle: 'Kutipan tambahan dari dokumen',
  extraQuotesSubtitle: 'Bagian ini dirangkum dari baris asli yang dirujuk analisis.',
  openNewTab: 'Buka di tab baru',
  mobileTabExplanation: 'Penjelasan',
  mobileTabDocument: 'Dokumen asli',
  readInLanguage: 'Baca penjelasan dalam bahasa',
  readAloudStart: 'Bacakan ringkasan',
  readAloudPause: 'Jeda suara',
  readAloudResume: 'Lanjutkan suara',
  stopAudioAria: 'Hentikan suara',
  summaryShortTitle: 'Ringkasan kalimat pendek',
  summaryNormalTitle: 'Ringkasan singkat',
  translatingLabel: 'Menerjemahkan...',
  riskSectionTitle: (n) => `Pasal yang perlu diwaspadai (${n})`,
  riskMarginNote: 'stabilo merah muda',
  riskHigh: 'Risiko tinggi',
  riskMedium: 'Risiko sedang',
  riskLow: 'Risiko rendah',
  askBeforeSigning: 'Tanyakan sebelum tanda tangan:',
  deadlinesTitle: (n) => `Tenggat dan tanggal penting (${n})`,
  deadlinesMarginNote: 'stabilo kuning',
  noDeadlines: 'Tidak ada tanggal batas waktu khusus yang tertulis di dokumen ini.',
  saveToCalendarBtn: 'Simpan ke kalender',
  downloadIcsBtn: 'Unduh file .ics',
  amountsTitle: (n) => `Uang, gaji, dan potongan (${n})`,
  amountsMarginNote: 'cek angkanya',
  obligationsTitle: (n) => `Kewajiban kamu (${n})`,
  obligationsMarginNote: 'stabilo biru',
  consequencesTitle: (n) => `Akibat jika ada aturan yang dilanggar (${n})`,
  ifPrefix: 'Jika:',
  checklistTitle: 'Langkah yang perlu dilakukan',
  checklistProgress: (done, total) => `${done} dari ${total} selesai`,
  priorityBadge: 'Prioritas utama',
  doneBadge: 'Selesai',
  proTitle: 'Kapan perlu bertanya ke profesional',
  proLandingBody:
    'SignSafe membantu kamu membaca isi perjanjian dengan lebih tenang, tetapi tidak menggantikan nasihat hukum resmi. Hubungi BP2MI, Disnaker, LBH, atau pengacara ketenagakerjaan jika kontrakmu meminta penahanan paspor/ijazah asli, mengenakan denda berhenti kerja yang besar, atau memotong gaji tanpa rincian yang sah.',
  proBullets: [
    'Jika kamu diminta menyerahkan paspor asli, KTP, atau ijazah asli.',
    'Jika ada denda berhenti kerja atau potongan biaya agen yang besar dan tidak rinci.',
    'Jika hak lembur, asuransi kerja, atau cara pemutusan kontrak terasa berat sebelah.',
    'Hubungi BP2MI (Call Center 0800-1000), Disnaker setempat, LBH, atau pengacara ketenagakerjaan sebelum menandatangani kontrak.'
  ],
  locateInDoc: 'Lihat di dokumen',
  chatTitle: 'Catatan tanya jawab',
  chatMarginNote: 'khusus dari isi dokumen',
  chatSubtitle:
    'Setiap jawaban merujuk baris asli di dokumen. Jika tidak ada di teks, aplikasi akan mengatakannya secara jujur.',
  chatSheetSubtitle: 'Dijawab khusus dari isi dokumen',
  quickQuestionsLabel: 'Pertanyaan cepat',
  chatEmptyTitle: 'Belum ada pertanyaan.',
  chatEmptyBody:
    'Ketik pertanyaanmu di bawah atau pilih salah satu pertanyaan cepat di atas — misalnya soal paspor, denda berhenti kerja, atau hal yang kamu curigai belum tertulis.',
  chatNotFoundTitle: 'Dokumen ini tidak menyebutkan hal itu',
  chatWhoToAskLead: 'Siapa yang bisa ditanya:',
  chatWhoToAskBody:
    'tanyakan langsung ke bagian HR perusahaan, agen penyalur resmi, Disnaker, atau BP2MI — dan minta jawabannya tertulis sebelum kamu menandatangani kontrak.',
  chatVerifiedLabel: 'Ditemukan di dokumen',
  chatChecking: 'Memeriksa baris asli di dokumen...',
  chatPlaceholder: 'Tanya isi kontrak ini...',
  chatSendBtn: 'Tanyakan',
  mobileChatBtn: 'Tanya isi dokumen',
  compareTitle: 'Bandingkan dua versi kontrak',
  compareSubtitle:
    'Unggah draf awal dan versi final sebelum tanda tangan untuk melihat pasal mana yang berubah — terutama gaji, potongan, lembur, atau denda.',
  trySampleBtn: 'Coba dengan dokumen contoh',
  version1Title: 'Versi 1 — Draf awal',
  version2Title: 'Versi 2 — Kontrak revisi',
  uploadVersion1: 'Unggah versi 1',
  uploadVersion2: 'Unggah versi 2',
  uploadSubHint: 'PDF atau foto halaman cetak',
  compareBtn: 'Bandingkan dua versi',
  comparingBtn: 'Membandingkan pasal...',
  clearBtn: 'Kosongkan',
  verdictWorse: 'Versi 2 lebih merugikan pekerja',
  verdictBetter: 'Versi 2 lebih menguntungkan pekerja',
  verdictMixed: 'Ada perubahan baik dan buruk',
  verdictFormatting: 'Perubahan format ringan',
  newRisksTitle: 'Risiko baru di versi 2',
  recommendedActionLead: 'Langkah yang disarankan:',
  changesListTitle: (n) => `Daftar perubahan per pasal (${n})`,
  impactBetter: 'Lebih menguntungkan',
  impactWorse: 'Lebih merugikan',
  impactNeutral: 'Netral',
  version1Label: 'Versi 1 (draf awal)',
  version2Label: 'Versi 2 (revisi)',
  footerTitle: 'SignSafe · Penjelas kontrak kerja',
  footerSubtitle:
    'Dokumen diproses tanpa disimpan di server. Bukan nasihat hukum, keuangan, atau medis.',
  deleteAllBtn: 'Hapus semua data saya',
  deletedNotice: 'Semua data dokumen dan riwayat tanya jawab sudah dihapus dari peramban ini.'
}

export function getUiCopy(lang: LanguageCode): UiCopy {
  return lang === 'id' ? ID_COPY : EN_COPY
}

export function formatActionableErrorLocalized(rawMessage: string, lang: LanguageCode): string {
  const lower = (rawMessage || '').toLowerCase()
  const isId = lang === 'id'

  if (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('temporarily')
  ) {
    return isId
      ? 'Server AI sedang padat sementara. Tunggu 10–15 detik lalu klik tombol ulang.'
      : 'The AI service is temporarily busy due to high demand. Wait 10–15 seconds and try again.'
  }
  if (lower.includes('api key') || lower.includes('gemini_api_key')) {
    return isId
      ? 'Kunci API Gemini belum terpasang. Masukkan kunci dari Google AI Studio di tombol Pengaturan kanan atas, lalu coba lagi.'
      : 'Gemini API key is not set. Add a free key from Google AI Studio in Settings at the top right, then try again.'
  }
  if (lower.includes('larger than 4 mb') || lower.includes('payload') || lower.includes('413')) {
    return isId
      ? 'Ukuran dokumen melebihi 4 MB. Perkecil ukuran PDF atau unggah foto satu per satu per halaman.'
      : 'File is larger than 4 MB. Compress the PDF or upload photos of individual pages.'
  }
  if (lower.includes('unsupported file') || lower.includes('mime')) {
    return isId
      ? 'Format file belum didukung. Unggah file PDF atau foto JPG, PNG, atau WebP.'
      : 'Unsupported file type. Upload a PDF or a JPG, PNG, or WebP photo.'
  }
  if (lower.includes('image') || lower.includes('vision') || lower.includes('blur')) {
    return isId
      ? 'Foto sulit dibaca atau terlalu gelap. Ambil ulang dengan cahaya lebih terang dan pastikan seluruh teks terlihat jelas.'
      : 'Photo is too dark or blurry. Retake it in brighter light and make sure all text is sharp.'
  }
  if (lower.includes('quota') || lower.includes('429') || lower.includes('rate')) {
    return isId
      ? 'Batas permintaan API sementara penuh. Tunggu sekitar 30 detik lalu coba lagi.'
      : 'API rate limit reached. Wait about 30 seconds and try again.'
  }
  if (lower.includes('parse') || lower.includes('empty')) {
    return isId
      ? 'Hasil pembacaan belum lengkap. Pastikan halaman dokumen tidak terpotong, lalu klik "Jelaskan dokumen ini" sekali lagi.'
      : 'Could not read the full document cleanly. Make sure pages are not cut off, then click "Explain this document" again.'
  }

  return isId
    ? `${rawMessage || 'Dokumen gagal dibaca.'} Pastikan koneksi internet stabil dan seluruh tulisan di dokumen terlihat jelas.`
    : `${rawMessage || 'Could not read the document.'} Check your internet connection and make sure the document text is clearly visible.`
}
