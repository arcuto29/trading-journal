import type { JournalEntry } from '@/types'

export interface Insight {
  id: string
  category: string
  title: string
  description: string
  confidence: 'strong' | 'moderate' | 'emerging'
  sampleSize: number
  type: 'positive' | 'warning' | 'neutral'
}

export function generateInsights(entries: JournalEntry[]): Insight[] {
  const insights: Insight[] = []
  if (entries.length < 3) return insights

  const withPnL = entries.filter(e => e.net_pnl != null)
  const wins = withPnL.filter(e => (e.net_pnl ?? 0) > 0)
  const losses = withPnL.filter(e => (e.net_pnl ?? 0) < 0)

  // ═══ ALWAYS SHOW: Core performance summary ═══
  if (withPnL.length >= 3) {
    const winRate = (wins.length / withPnL.length) * 100
    const avgWin = wins.length > 0 ? wins.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / wins.length : 0
    const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / losses.length) : 0
    const rr = avgLoss > 0 ? (avgWin / avgLoss).toFixed(1) : '∞'

    insights.push({
      id: 'performance_summary', category: 'Performance', type: winRate >= 50 ? 'positive' : 'warning',
      title: `${winRate.toFixed(0)}% win rate with ${rr}:1 R:R`,
      description: `Avg win: +$${Math.round(avgWin)}. Avg loss: -$${Math.round(avgLoss)}. ${
        winRate >= 60 ? 'Strong edge. Protect it with discipline.' :
        winRate >= 50 ? 'Positive expectancy. Stay consistent.' :
        'Below 50% — tighten your entries or improve R:R.'
      }`,
      confidence: withPnL.length >= 10 ? 'strong' : withPnL.length >= 5 ? 'moderate' : 'emerging',
      sampleSize: withPnL.length,
    })
  }

  // ═══ Trade count vs P&L ═══
  const withTrades = entries.filter(e => e.trade_count != null && e.net_pnl != null)
  if (withTrades.length >= 3) {
    const fewTrades = withTrades.filter(e => (e.trade_count ?? 0) <= 2)
    const moreTrades = withTrades.filter(e => (e.trade_count ?? 0) >= 3)

    if (fewTrades.length >= 1 && moreTrades.length >= 1) {
      const avgFew = fewTrades.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / fewTrades.length
      const avgMore = moreTrades.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / moreTrades.length

      insights.push({
        id: 'trade_count', category: 'Timing', type: avgFew > avgMore ? 'positive' : 'neutral',
        title: avgFew > avgMore ? 'Fewer trades = bigger days' : 'More trades working for you',
        description: avgFew > avgMore
          ? `1-2 trade days avg +$${Math.round(avgFew)}. 3+ trade days avg ${avgMore >= 0 ? '+' : ''}$${Math.round(avgMore)}. One good trade > many mediocre ones.`
          : `3+ trade days avg +$${Math.round(avgMore)}. You're managing size well across multiple entries.`,
        confidence: withTrades.length >= 10 ? 'strong' : 'moderate',
        sampleSize: withTrades.length,
      })
    }
  }

  // ═══ Best day of week ═══
  if (withPnL.length >= 3) {
    const byDay = new Map<string, number[]>()
    for (const e of withPnL) {
      if (!e.day_of_week) continue
      const arr = byDay.get(e.day_of_week) || []
      arr.push(e.net_pnl ?? 0)
      byDay.set(e.day_of_week, arr)
    }
    
    let bestDay = ''
    let bestAvg = -Infinity
    let worstDay = ''
    let worstAvg = Infinity
    
    for (const [day, pnls] of byDay.entries()) {
      const avg = pnls.reduce((s, v) => s + v, 0) / pnls.length
      if (avg > bestAvg) { bestAvg = avg; bestDay = day }
      if (avg < worstAvg) { worstAvg = avg; worstDay = day }
    }

    if (bestDay && bestDay !== worstDay && byDay.size >= 2) {
      insights.push({
        id: 'best_day', category: 'Timing', type: 'positive',
        title: `${bestDay} is your best day`,
        description: `Avg P&L on ${bestDay}: +$${Math.round(bestAvg)}.${worstAvg < 0 ? ` Worst: ${worstDay} at -$${Math.abs(Math.round(worstAvg))}.` : ''} Consider sizing up on your strong days.`,
        confidence: withPnL.length >= 10 ? 'strong' : 'moderate',
        sampleSize: withPnL.length,
      })
    }
  }

  // ═══ Rules followed vs P&L ═══
  const withRules = entries.filter(e => e.followed_plan && e.net_pnl != null)
  if (withRules.length >= 3) {
    const followed = withRules.filter(e => e.followed_plan === 'yes')
    const broken = withRules.filter(e => e.followed_plan !== 'yes')
    
    if (followed.length >= 1 && broken.length >= 1) {
      const avgFollowed = followed.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / followed.length
      const avgBroken = broken.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / broken.length

      insights.push({
        id: 'rules_pnl', category: 'Discipline', type: avgFollowed > avgBroken ? 'positive' : 'warning',
        title: avgFollowed > avgBroken ? 'Following rules pays off' : 'Rule breaks aren\'t hurting yet',
        description: `Rules followed: avg ${avgFollowed >= 0 ? '+' : ''}$${Math.round(avgFollowed)}. Rules broken/mostly: avg ${avgBroken >= 0 ? '+' : ''}$${Math.round(avgBroken)}. ${
          avgFollowed > avgBroken ? 'Discipline is your edge.' : 'Small sample — keep tracking.'
        }`,
        confidence: withRules.length >= 10 ? 'strong' : 'moderate',
        sampleSize: withRules.length,
      })
    }
  }

  // ═══ Streak analysis ═══
  if (withPnL.length >= 3) {
    let currentStreak = 0
    let maxWinStreak = 0
    let maxLossStreak = 0
    let tempStreak = 0
    let lastWin = true

    for (const e of withPnL.sort((a, b) => a.date.localeCompare(b.date))) {
      const isWin = (e.net_pnl ?? 0) > 0
      if (isWin === lastWin) {
        tempStreak++
      } else {
        if (lastWin) maxWinStreak = Math.max(maxWinStreak, tempStreak)
        else maxLossStreak = Math.max(maxLossStreak, tempStreak)
        tempStreak = 1
        lastWin = isWin
      }
    }
    if (lastWin) maxWinStreak = Math.max(maxWinStreak, tempStreak)
    else maxLossStreak = Math.max(maxLossStreak, tempStreak)

    if (maxWinStreak >= 3) {
      insights.push({
        id: 'win_streak', category: 'Momentum', type: 'positive',
        title: `${maxWinStreak}-day win streak recorded`,
        description: `You've hit ${maxWinStreak} consecutive green days. Stay disciplined — don't size up just because you're running hot.`,
        confidence: 'moderate',
        sampleSize: withPnL.length,
      })
    }
  }

  // ═══ FOMO cost (lower threshold: 1+) ═══
  const fomoEntries = entries.filter(e => e.fomo && e.net_pnl != null)
  const cleanEntries = entries.filter(e => !e.fomo && e.net_pnl != null)
  if (fomoEntries.length >= 1 && cleanEntries.length >= 1) {
    const avgFomo = fomoEntries.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / fomoEntries.length
    const avgClean = cleanEntries.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / cleanEntries.length

    if (avgClean > avgFomo) {
      insights.push({
        id: 'fomo_cost', category: 'Behavior', type: 'warning',
        title: 'FOMO entries underperform',
        description: `FOMO days: avg ${avgFomo >= 0 ? '+' : ''}$${Math.round(avgFomo)}. Non-FOMO days: avg +$${Math.round(avgClean)}. Difference: $${Math.round(avgClean - avgFomo)} per session.`,
        confidence: fomoEntries.length >= 5 ? 'strong' : 'emerging',
        sampleSize: fomoEntries.length + cleanEntries.length,
      })
    }
  }

  // ═══ Revenge trading (lower threshold: 1+) ═══
  const revengeEntries = entries.filter(e => e.revenge_trade && e.net_pnl != null)
  if (revengeEntries.length >= 1) {
    const avg = revengeEntries.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / revengeEntries.length
    const cleanAvg = cleanEntries.length > 0 ? cleanEntries.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / cleanEntries.length : 0

    insights.push({
      id: 'revenge_cost', category: 'Behavior', type: 'warning',
      title: 'Revenge trading costs you',
      description: `Revenge days: avg ${avg >= 0 ? '+' : ''}$${Math.round(avg)}. Clean days: avg +$${Math.round(cleanAvg)}. Every revenge session costs ~$${Math.abs(Math.round(avg - cleanAvg))}.`,
      confidence: revengeEntries.length >= 5 ? 'strong' : 'emerging',
      sampleSize: revengeEntries.length,
    })
  }

  // ═══ Expectancy calculation ═══
  if (wins.length >= 2 && losses.length >= 1) {
    const winRate = wins.length / withPnL.length
    const avgWin = wins.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / wins.length
    const avgLoss = Math.abs(losses.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / losses.length)
    const expectancy = (winRate * avgWin) - ((1 - winRate) * avgLoss)

    insights.push({
      id: 'expectancy', category: 'Edge', type: expectancy > 0 ? 'positive' : 'warning',
      title: `Expectancy: ${expectancy >= 0 ? '+' : ''}$${Math.round(expectancy)} per trade`,
      description: expectancy > 0
        ? `Every trade you take has a mathematical edge of +$${Math.round(expectancy)}. Over 100 trades that's +$${Math.round(expectancy * 100)}. Keep executing.`
        : `Negative expectancy. You're losing $${Math.abs(Math.round(expectancy))} per trade on average. Fix win rate or improve R:R.`,
      confidence: withPnL.length >= 10 ? 'strong' : 'moderate',
      sampleSize: withPnL.length,
    })
  }

  return insights
}
