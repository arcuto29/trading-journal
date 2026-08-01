import type { Grade, FollowPlan } from '@/types'

interface GradeInput {
  followed_plan?: FollowPlan | null
  net_pnl?: number | null
  revenge_trade?: number
  overtrade?: number
  fomo?: number
  moved_stop_loss?: number
  max_loss?: number | null
}

export function calculateGrade(input: GradeInput): Grade {
  const {
    followed_plan,
    net_pnl = 0,
    revenge_trade = 0,
    overtrade = 0,
    fomo = 0,
    moved_stop_loss = 0,
    max_loss,
  } = input

  const violations: string[] = []
  if (revenge_trade) violations.push('revenge')
  if (overtrade) violations.push('overtrade')
  if (fomo) violations.push('fomo')
  if (moved_stop_loss) violations.push('stopLoss')
  if (followed_plan === 'no') violations.push('noPlan')

  const pnl = net_pnl ?? 0
  const exceededMaxLoss = max_loss && pnl < 0 && Math.abs(pnl) > max_loss
  if (exceededMaxLoss) violations.push('maxLoss')

  const count = violations.length

  // F: Full breakdown
  if (
    (revenge_trade && overtrade && moved_stop_loss) ||
    count >= 4 ||
    (revenge_trade && moved_stop_loss && exceededMaxLoss)
  ) return 'F'

  // D: Multiple violations or revenge
  if (count >= 3 || (revenge_trade && count >= 2)) return 'D'

  // C: 1-2 violations or solo revenge
  if (count === 2 || revenge_trade) return 'C'

  // B range
  if (followed_plan === 'mostly' || count === 1) {
    return count === 0 && pnl > 0 ? 'B+' : 'B'
  }

  // A range: all rules followed
  if (followed_plan === 'yes' && count === 0) {
    if (pnl > 0) return 'A+'
    if (pnl >= -50) return 'A'
    return 'A-'
  }

  // Default
  return pnl > 0 ? 'B+' : 'B'
}

export function gradeColor(grade: Grade | null | undefined): string {
  switch (grade) {
    case 'A+': case 'A': return '#10b981'
    case 'A-': return '#34d399'
    case 'B+': case 'B': return '#22d3ee'
    case 'C': return '#f59e0b'
    case 'D': return '#f97316'
    case 'F': return '#ef4444'
    default: return '#52525b'
  }
}
