import type { ContractDeadline } from '../../shared/types/contract'

function parseIsoOrFallbackDate(isoDate?: string | null): Date {
  if (isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const [y, m, d] = isoDate.split('-').map(Number)
    return new Date(y!, (m! || 1) - 1, d || 1, 9, 0, 0)
  }
  // If only a relative timeframe (e.g., "30 days notice"), default reminder to 7 days from today
  const fallback = new Date()
  fallback.setDate(fallback.getDate() + 7)
  fallback.setHours(9, 0, 0, 0)
  return fallback
}

function formatIcsDateOnly(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

export function buildGoogleCalendarUrl(deadline: ContractDeadline, docTitle: string): string {
  const start = parseIsoOrFallbackDate(deadline.isoDate)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)

  const dates = `${formatIcsDateOnly(start)}/${formatIcsDateOnly(end)}`
  const title = `[SignSafe] ${deadline.title}`
  const details = [
    `Contract: ${docTitle}`,
    `Timing in document: ${deadline.dateOrTimeframe}`,
    `Details: ${deadline.details}`,
    `Quote (${deadline.location}): "${deadline.quote}"`,
    '',
    'Created with SignSafe — verify against your signed contract.'
  ].join('\n')

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function downloadDeadlineIcs(deadline: ContractDeadline, docTitle: string) {
  const start = parseIsoOrFallbackDate(deadline.isoDate)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)

  const nowStamp =
    new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z')

  const description = [
    `Contract: ${docTitle}`,
    `Timing: ${deadline.dateOrTimeframe}`,
    `Details: ${deadline.details}`,
    `Quote (${deadline.location}): "${deadline.quote}"`
  ].join('\n')

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SignSafe//Contract Deadline Reminder//EN',
    'BEGIN:VEVENT',
    `UID:signsafe-${Date.now()}@signsafe.app`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${formatIcsDateOnly(start)}`,
    `DTEND;VALUE=DATE:${formatIcsDateOnly(end)}`,
    `SUMMARY:${escapeIcsText(`[SignSafe] ${deadline.title}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n')

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `signsafe-${deadline.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.ics`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
