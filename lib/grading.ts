import type { Grade, FollowPlan } from '@/types/journal';

interface GradeParams {
  followedPlan?: FollowPlan;
  netPnL?: number;
  revengeTrade?: boolean;
  overtrade?: boolean;
  fomo?: boolean;
  movedStopLoss?: boolean;
  maxLoss?: number;
}

/**
 * Calculate daily grade based on discipline (primary) and P&L (secondary).
 * 
 * Key rule: Discipline matters more than P&L.
 * - Losing day with perfect rules = A
 * - Profitable day with revenge trading and stop removal = D
 * 
 * Grades:
 * A+: Followed all rules + profitable
 * A:  Followed all rules + small loss or breakeven
 * A-: Followed all rules + larger loss (bad luck not bad discipline)
 * B+: Mostly followed rules, minor deviation
 * B:  Mostly followed rules + any P&L
 * C:  Broke 1-2 rules
 * D:  Broke multiple rules or revenge traded
 * F:  Full breakdown (revenge trade + overtrading + stop removal + exceeded max loss)
 */
export function calculateGrade(params: GradeParams): Grade {
  const {
    followedPlan,
    netPnL = 0,
    revengeTrade = false,
    overtrade = false,
    fomo = false,
    movedStopLoss = false,
    maxLoss,
  } = params;

  // Count rule violations
  const violations: string[] = [];
  if (revengeTrade) violations.push('revenge');
  if (overtrade) violations.push('overtrade');
  if (fomo) violations.push('fomo');
  if (movedStopLoss) violations.push('stopLoss');
  if (followedPlan === 'no') violations.push('noPlan');
  
  const exceededMaxLoss = maxLoss && netPnL < 0 && Math.abs(netPnL) > maxLoss;
  if (exceededMaxLoss) violations.push('maxLoss');

  const violationCount = violations.length;

  // F: Full breakdown
  if (
    (revengeTrade && overtrade && movedStopLoss) ||
    (violationCount >= 4) ||
    (revengeTrade && movedStopLoss && exceededMaxLoss)
  ) {
    return 'F';
  }

  // D: Broke multiple rules or revenge traded
  if (violationCount >= 3 || (revengeTrade && violationCount >= 2)) {
    return 'D';
  }

  // C: Broke 1-2 rules
  if (violationCount === 2 || revengeTrade) {
    return 'C';
  }

  // B range: Mostly followed
  if (followedPlan === 'mostly' || violationCount === 1) {
    if (violationCount === 0 && netPnL > 0) return 'B+';
    return 'B';
  }

  // A range: Followed all rules
  if (followedPlan === 'yes' && violationCount === 0) {
    if (netPnL > 0) return 'A+';
    if (netPnL >= -50 || netPnL === 0) return 'A'; // small loss or breakeven
    return 'A-'; // larger loss but good discipline
  }

  // Default: if not enough data to determine
  if (!followedPlan && violationCount === 0) {
    if (netPnL !== undefined && netPnL > 0) return 'B+';
    return 'B';
  }

  return 'B';
}

export function getGradeColor(grade: Grade): string {
  switch (grade) {
    case 'A+':
    case 'A':
      return '#10b981';
    case 'A-':
      return '#34d399';
    case 'B+':
    case 'B':
      return '#22d3ee';
    case 'C':
      return '#f59e0b';
    case 'D':
      return '#f97316';
    case 'F':
      return '#ef4444';
    default:
      return '#71717a';
  }
}
