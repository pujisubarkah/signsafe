import fs from 'node:fs'
import path from 'node:path'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import sharp from 'sharp'

const OUT_DIR = path.resolve(process.cwd(), 'public/samples')
fs.mkdirSync(OUT_DIR, { recursive: true })

function wrapText(text, font, fontSize, maxWidth) {
  const words = text.split(/\s+/)
  const lines = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

async function createContractPdf(filename, variant) {
  const isV2 = variant === 'v2'
  const pdfDoc = await PDFDocument.create()
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const pageWidth = 595.28
  const pageHeight = 841.89
  const marginX = 52
  const contentWidth = pageWidth - marginX * 2

  const pagesData = [
    // PAGE 1
    {
      pageNum: 1,
      blocks: [
        {
          type: 'banner',
          text: isV2
            ? 'FIXED-TERM OVERSEAS EMPLOYMENT AGREEMENT (REVISED FINAL — VERSION 2)'
            : 'FIXED-TERM OVERSEAS EMPLOYMENT AGREEMENT (INITIAL OFFER — VERSION 1)'
        },
        {
          type: 'meta',
          text: `Fictional Sample Document for Testing Only · Contract Ref: PHL-2027-SAMPLE-${isV2 ? 'V2' : 'V1'}`
        },
        {
          type: 'paragraph',
          text: 'This Fixed-Term Employment Agreement ("Agreement") is entered into on 12 December 2026 between Pacific Harbor Logistics Pte. Ltd. (Fictional Reg. No. 202699999Z, 88 Harborway Avenue, Industrial Port Zone) ("Employer") and Budi Santoso (Fictional Applicant ID: SAMPLE-0001) ("Employee").'
        },
        { type: 'heading', text: 'SECTION 1. POSITION, TERM AND KEY DATES' },
        {
          type: 'paragraph',
          text: '1.1 Role & Workplace: The Employee is engaged as a Warehouse Operations Associate at the Employer\'s Harbor Logistics Hub. The Employee must follow all operational rosters assigned by the shift supervisor.'
        },
        {
          type: 'paragraph',
          text: '1.2 Signing Deadline: To accept this offer, the Employee must sign and return all three (3) pages of this Agreement on or before 20 December 2026. If not signed by 20 December 2026, this offer automatically expires.'
        },
        {
          type: 'paragraph',
          text: '1.3 Contract Duration: Employment shall commence on 15 January 2027 and continue for a fixed term of twenty-four (24) months, ending on 14 January 2029, unless terminated earlier under Section 6.'
        },
        {
          type: 'paragraph',
          text: isV2
            ? '1.4 Probation Period: The first nine (9) months of employment (15 January 2027 through 15 October 2027) shall constitute the Probation Period. During probation, either party may end employment with 7 calendar days\' notice.'
            : '1.4 Probation Period: The first six (6) months of employment (15 January 2027 through 15 July 2027) shall constitute the Probation Period. During probation, either party may end employment with 7 calendar days\' notice.'
        },
        { type: 'heading', text: 'SECTION 2. SALARY AND PAYMENT SCHEDULE' },
        {
          type: 'paragraph',
          text: isV2
            ? '2.1 Basic Monthly Salary: The Employer shall pay the Employee a Basic Monthly Salary of USD 1,150 per month, credited to the Employee\'s designated bank account on or before the 7th day of each following month.'
            : '2.1 Basic Monthly Salary: The Employer shall pay the Employee a Basic Monthly Salary of USD 1,250 per month, credited to the Employee\'s designated bank account on or before the 7th day of each following month.'
        },
        {
          type: 'paragraph',
          text: '2.2 Attendance Allowance: The Employee is eligible for a monthly Attendance Allowance of USD 100. However, if the Employee arrives late more than once in any calendar month or takes an unapproved absence, 100% of that month\'s Attendance Allowance is forfeited.'
        }
      ]
    },
    // PAGE 2
    {
      pageNum: 2,
      blocks: [
        { type: 'heading', text: 'SECTION 3. DEDUCTIONS, HOUSING AND FEES' },
        {
          type: 'paragraph',
          text: '3.1 Shared Dormitory & Meals: The Employer provides shared dormitory housing (6 workers per room) and two canteen meals per workday. A fixed charge of ' +
            (isV2 ? 'USD 280 per month' : 'USD 220 per month') +
            ' shall be automatically deducted from the Employee\'s monthly salary.'
        },
        {
          type: 'paragraph',
          text: '3.2 Recruitment & Placement Fee Recovery: To recover overseas agency placement and administrative processing expenses, the Employer shall deduct USD 350 per month from the Employee\'s salary for the first eight (8) consecutive months of employment (total deduction of USD 2,800).'
        },
        {
          type: 'paragraph',
          text: '3.3 Equipment & Access Badge Deposit: The Employee is responsible for all issued safety gear and facility access cards. Loss or damage to a facility access badge incurs an automatic payroll fine of USD 75.'
        },
        { type: 'heading', text: 'SECTION 4. WORKING HOURS AND OVERTIME' },
        {
          type: 'paragraph',
          text: '4.1 Standard Schedule: Standard working hours are 48 hours per week across six (6) days (Monday to Saturday, 08:00 to 17:00 with one unpaid 60-minute meal break).'
        },
        {
          type: 'paragraph',
          text: '4.2 Rest Day: The Employee is entitled to one (1) rest day per week, normally Sunday, subject to shift rotation during peak port deliveries.'
        },
        {
          type: 'paragraph',
          text: '4.3 Mandatory Peak Overtime: The Employee shall work up to 12 hours of mandatory overtime per week during peak shipping periods without additional overtime compensation, as such hours are deemed included in the Basic Monthly Salary. Refusal to work assigned peak overtime may result in a written warning or dismissal.'
        },
        { type: 'heading', text: 'SECTION 5. LEAVE AND BASIC MEDICAL COVERAGE' },
        {
          type: 'paragraph',
          text: '5.1 Annual Leave: After completing 12 months of continuous service, the Employee earns 10 days of paid annual leave per year, which must be requested in writing at least 30 days in advance.'
        },
        {
          type: 'paragraph',
          text: '5.2 Basic Outpatient Medical Care: The Employer covers basic workplace injury insurance and up to USD 250 per year for clinic outpatient visits at company-approved clinics.'
        }
      ]
    },
    // PAGE 3
    {
      pageNum: 3,
      blocks: [
        { type: 'heading', text: 'SECTION 6. TERMINATION AND EARLY RESIGNATION PENALTIES' },
        {
          type: 'paragraph',
          text: '6.1 Notice of Resignation: After completing the Probation Period, the Employee must submit at least sixty (60) calendar days\' advance written notice to resign.'
        },
        {
          type: 'paragraph',
          text: isV2
            ? '6.2 Early Resignation Liquidated Damages: If the Employee resigns for any reason prior to completing the full 24-month term (before 14 January 2029), the Employee shall pay the Employer liquidated damages of USD 5,750 (equivalent to five months\' Basic Monthly Salary) plus any unpaid balance of the USD 2,800 recruitment fee within 14 days of departure.'
            : '6.2 Early Resignation Liquidated Damages: If the Employee resigns for any reason prior to completing the full 24-month term (before 14 January 2029), the Employee shall pay the Employer liquidated damages of USD 3,750 (equivalent to three months\' Basic Monthly Salary) plus any unpaid balance of the USD 2,800 recruitment fee within 14 days of departure.'
        },
        {
          type: 'paragraph',
          text: '6.3 Employer Termination Rights: Notwithstanding Section 6.1, the Employer reserves the right to terminate this Agreement at any time for operational restructuring or business downturn by giving only seven (7) calendar days\' notice and without any severance payment.'
        },
        { type: 'heading', text: 'SECTION 7. IDENTITY DOCUMENTS AND WORKPLACE CONDUCT' },
        {
          type: 'paragraph',
          text: '7.1 Confidentiality: The Employee shall not disclose warehouse client lists, shipping schedules, or internal pricing during or for 12 months after employment.'
        },
        {
          type: 'paragraph',
          text: isV2
            ? '7.2 Passport & Identity Documents: The Employer shall retain a photocopy of the Employee\'s passport for work-permit records only. The Employee shall keep their original passport and educational certificates in their personal possession at all times.'
            : '7.2 Passport & Original Certificate Safekeeping: For administrative safekeeping and immigration convenience, the Employee agrees to surrender their original passport and educational certificates to the Employer\'s Human Resources office within 48 hours of arrival until the conclusion of this Agreement.'
        },
        { type: 'heading', text: 'SECTION 8. DISPUTE RESOLUTION AND SIGNATURES' },
        {
          type: 'paragraph',
          text: '8.1 Internal Grievance First: Any dispute regarding wages, deductions, or working conditions must first be submitted in writing to the Employer\'s Internal Review Committee.'
        },
        {
          type: 'paragraph',
          text: '8.2 Restriction on External Complaints: The Employee agrees not to file any complaint with external labor authorities or embassies before completing a mandatory 90-day internal company review process.'
        },
        {
          type: 'signature',
          text: 'Employer Signature: ______________________ (Pacific Harbor Logistics Pte. Ltd.)     Date: 12 Dec 2026\nEmployee Signature: ______________________ (Budi Santoso — SAMPLE ONLY)             Date: ____________'
        }
      ]
    }
  ]

  for (const p of pagesData) {
    const page = pdfDoc.addPage([pageWidth, pageHeight])
    let y = pageHeight - 54

    // Subtle top border line
    page.drawRectangle({
      x: marginX,
      y: pageHeight - 34,
      width: contentWidth,
      height: 2,
      color: rgb(0.05, 0.43, 0.43)
    })

    for (const block of p.blocks) {
      if (block.type === 'banner') {
        const lines = wrapText(block.text, bold, 13.5, contentWidth)
        for (const line of lines) {
          page.drawText(line, { x: marginX, y, size: 13.5, font: bold, color: rgb(0.06, 0.09, 0.16) })
          y -= 19
        }
        y -= 4
      } else if (block.type === 'meta') {
        page.drawText(block.text, { x: marginX, y, size: 9, font: regular, color: rgb(0.4, 0.45, 0.52) })
        y -= 20
      } else if (block.type === 'heading') {
        y -= 8
        page.drawText(block.text, { x: marginX, y, size: 10.5, font: bold, color: rgb(0.05, 0.43, 0.43) })
        y -= 16
      } else if (block.type === 'paragraph') {
        const lines = wrapText(block.text, regular, 10, contentWidth)
        for (const line of lines) {
          page.drawText(line, { x: marginX, y, size: 10, font: regular, color: rgb(0.12, 0.16, 0.23) })
          y -= 14.5
        }
        y -= 7
      } else if (block.type === 'signature') {
        y -= 16
        const sigLines = block.text.split('\n')
        for (const line of sigLines) {
          page.drawText(line, { x: marginX, y, size: 9.5, font: bold, color: rgb(0.15, 0.18, 0.24) })
          y -= 20
        }
      }
    }

    // Footer
    page.drawText(
      `Fictional Sample Document · Pacific Harbor Logistics Pte. Ltd. · Page ${p.pageNum} of 3`,
      {
        x: marginX,
        y: 34,
        size: 8.5,
        font: regular,
        color: rgb(0.45, 0.5, 0.56)
      }
    )
  }

  const pdfBytes = await pdfDoc.save()
  fs.writeFileSync(path.join(OUT_DIR, filename), pdfBytes)
  console.log(`Generated ${filename} (${Math.round(pdfBytes.length / 1024)} KB)`)
}

async function createPrintedPagePhoto() {
  // Creates a realistic smartphone-photo-style image of a printed contract page on a warm wooden desk
  const svg = `
  <svg width="1240" height="1650" viewBox="0 0 1240 1650" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="deskBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#C8B299"/>
        <stop offset="50%" stop-color="#B99F84"/>
        <stop offset="100%" stop-color="#A68B70"/>
      </linearGradient>
      <linearGradient id="paperShade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FCFBF8"/>
        <stop offset="65%" stop-color="#F7F5F0"/>
        <stop offset="100%" stop-color="#ECE8DF"/>
      </linearGradient>
      <filter id="paperShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="10" dy="18" stdDeviation="20" flood-color="#2A1E12" flood-opacity="0.35"/>
      </filter>
    </defs>

    <!-- Warm Wooden Desk Backdrop -->
    <rect width="1240" height="1650" fill="url(#deskBg)"/>

    <!-- Slightly angled printed A4 paper -->
    <g transform="translate(88, 72) rotate(-0.9 530 750)" filter="url(#paperShadow)">
      <rect x="0" y="0" width="1060" height="1490" rx="4" fill="url(#paperShade)"/>

      <!-- Header Bar -->
      <rect x="76" y="74" width="908" height="4" fill="#0F4C5C"/>
      <text x="76" y="122" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="bold" fill="#111827">
        EMPLOYMENT OFFER SUMMARY &amp; KEY TERMS
      </text>
      <text x="76" y="156" font-family="Arial, Helvetica, sans-serif" font-size="16" fill="#4B5563">
        Pacific Harbor Logistics Pte. Ltd. (Fictional Sample Document — Photo Test) · Ref: PHL-2027-PRINT
      </text>

      <!-- Body Clauses -->
      <text x="76" y="218" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="#0F4C5C">
        1. POSITION, START DATE &amp; SIGNING DEADLINE
      </text>
      <text x="76" y="254" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Employee Name: Budi Santoso (Fictional Sample) · Role: Warehouse Operations Associate
      </text>
      <text x="76" y="286" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Start Date: 15 January 2027 · Fixed Contract Term: 24 Months (ends 14 January 2029)
      </text>
      <text x="76" y="318" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Offer Acceptance Deadline: Must sign and return this notice by 20 December 2026.
      </text>
      <text x="76" y="350" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Probation Period: First 6 months (ending 15 July 2027).
      </text>

      <text x="76" y="422" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="#0F4C5C">
        2. MONTHLY SALARY &amp; MANDATORY DEDUCTIONS
      </text>
      <text x="76" y="458" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        • Basic Monthly Salary: USD 1,250 per month (paid by the 7th of each following month).
      </text>
      <text x="76" y="492" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        • Attendance Allowance: USD 100/month (forfeited if late more than once in a month).
      </text>
      <text x="76" y="526" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        • Recruitment Fee Deduction: USD 350/month for the first 8 months (USD 2,800 total).
      </text>
      <text x="76" y="560" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        • Shared Dormitory &amp; Meals Deduction: USD 220/month deducted automatically from pay.
      </text>

      <text x="76" y="632" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="#0F4C5C">
        3. OVERTIME &amp; WORK SCHEDULE
      </text>
      <text x="76" y="668" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Standard schedule is 48 hours/week (Monday–Saturday, 08:00–17:00). During peak shipping
      </text>
      <text x="76" y="698" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        weeks, the Employee must work up to 12 hours of mandatory overtime per week without
      </text>
      <text x="76" y="728" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        additional overtime pay, as peak hours are deemed included in the Basic Monthly Salary.
      </text>

      <text x="76" y="800" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="#0F4C5C">
        4. EARLY RESIGNATION PENALTY &amp; TERMINATION
      </text>
      <text x="76" y="836" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Resigning before 14 January 2029 requires 60 days' written notice AND payment of USD 3,750
      </text>
      <text x="76" y="866" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        in liquidated damages (3 months' basic salary) within 14 days, plus any unpaid agency fee.
      </text>
      <text x="76" y="896" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        The Employer may terminate for restructuring with 7 days' notice and zero severance pay.
      </text>

      <text x="76" y="968" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="#0F4C5C">
        5. PASSPORT SAFEKEEPING CLAUSE
      </text>
      <text x="76" y="1004" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        Within 48 hours of arrival, the Employee agrees to surrender their original passport and
      </text>
      <text x="76" y="1034" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#1F2937">
        school certificates to the Employer's HR office for safekeeping until the contract ends.
      </text>

      <!-- Subtle crease line across the paper -->
      <line x1="0" y1="765" x2="1060" y2="758" stroke="#D6D1C7" stroke-width="2" stroke-opacity="0.55"/>

      <!-- Signature box -->
      <rect x="76" y="1140" width="908" height="175" rx="6" fill="none" stroke="#9CA3AF" stroke-width="1.5"/>
      <text x="102" y="1182" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="bold" fill="#111827">
        ACKNOWLEDGMENT &amp; ACCEPTANCE (FICTIONAL SAMPLE)
      </text>
      <text x="102" y="1245" font-family="Arial, Helvetica, sans-serif" font-size="17" fill="#374151">
        Employee Signature: ___________________________     Date: ________________
      </text>
      <text x="102" y="1290" font-family="Arial, Helvetica, sans-serif" font-size="17" fill="#374151">
        Authorized HR Officer:  M. Tan (Pacific Harbor Logistics)     Date: 12 Dec 2026
      </text>

      <text x="76" y="1430" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#6B7280">
        Fictional Sample Printed Page for SignSafe Testing · Page 1 of 1
      </text>
    </g>
  </svg>`

  const outPath = path.join(OUT_DIR, 'sample-printed-page.jpg')
  await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(outPath)
  const stat = fs.statSync(outPath)
  console.log(`Generated sample-printed-page.jpg (${Math.round(stat.size / 1024)} KB)`)
}

async function main() {
  await createContractPdf('sample-contract-v1.pdf', 'v1')
  await createContractPdf('sample-contract-v2.pdf', 'v2')
  await createPrintedPagePhoto()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
