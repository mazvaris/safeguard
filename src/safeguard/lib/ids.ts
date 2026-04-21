let notificationSeq = 0

export function nextNotificationId(): string {
  notificationSeq += 1
  return `n-${Date.now()}-${notificationSeq}`
}

export function nextEvidenceId(): string {
  return `ev-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function generateCaseRef(casesLength: number): string {
  const n = casesLength + 1
  return `SG-2026-${String(n).padStart(4, '0')}`
}
