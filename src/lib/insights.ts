import type { JournalEntry } from '@/types'

export interface Insight {
  id: string
  category: string
  icon: string
  title: string
  description: string
  confidence: 'strong' | 'moderate' | 'emerging'
  sampleSize: number
}

export function generateInsights(entries: JournalEntry[]): Insight[] {
  const insights: Insight[] = []
  if (entries.length < 5) return insights

  // Sleep vs P&L
  const withSP = entries.filter(e => e.sleep_rating != null && e.net_pnl != null)
  if (withSP.length >= 5) {
    const low = withSP.filter(e => (e.sleep_rating ?? 0) <= 2)
    const high = withSP.filter(e => (e.sleep_rating ?? 0) >= 4)
    if (low.length >= 3 && high.length >= 3) {
      const avgL = low.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / low.length
      const avgH = high.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / high.length
      if (Math.abs(avgH - avgL) > 50) {
        insights.push({
          id: 'sleep_pnl', category: 'Sleep & Recovery', icon: '😴',
          title: 'Sleep directly impacts your P&L',
          description: `Poor sleep (1-2): avg ${avgL >= 0 ? '+' : ''}$${Math.round(avgL)}. Good sleep (4-5): avg ${avgH >= 0 ? '+' : ''}$${Math.round(avgH)}. Difference: $${Math.round(avgH - avgL)}/day.`,
          confidence: withSP.length >= 10 ? 'strong' : 'moderate', sampleSize: withSP.length,
        })
      }
    }
  }

  // Mood vs Rules
  const withM = entries.filter(e => e.mood_rating != null && e.followed_plan)
  if (withM.length >= 5) {
    const lowMood = withM.filter(e => (e.mood_rating ?? 0) <= 2)
    const breaks = lowMood.filter(e => e.followed_plan === 'no').length
    if (lowMood.length >= 3 && (breaks / lowMood.length) > 0.4) {
      insights.push({
        id: 'mood_rules', category: 'Psychology', icon: '🧠',
        title: 'Low mood = broken rules',
        description: `When mood is 1-2, you break rules ${Math.round((breaks / lowMood.length) * 100)}% of the time. Consider reducing size or sitting out.`,
        confidence: lowMood.length >= 7 ? 'strong' : 'moderate', sampleSize: lowMood.length,
      })
    }
  }

  // Overconfidence
  const withC = entries.filter(e => e.confidence_rating != null && e.net_pnl != null)
  if (withC.length >= 5) {
    const hi = withC.filter(e => e.confidence_rating === 5)
    const mod = withC.filter(e => e.confidence_rating === 3 || e.confidence_rating === 4)
    if (hi.length >= 3 && mod.length >= 3) {
      const avgHi = hi.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / hi.length
      const avgMod = mod.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / mod.length
      if (avgMod > avgHi) {
        insights.push({
          id: 'overconfidence', category: 'Psychology', icon: '⚠️',
          title: 'Overconfidence is costing you',
          description: `Max confidence (5): avg $${Math.round(avgHi)}. Moderate (3-4): avg $${Math.round(avgMod)}. Humble focus beats euphoria.`,
          confidence: withC.length >= 10 ? 'strong' : 'moderate', sampleSize: withC.length,
        })
      }
    }
  }

  // Revenge trading
  const revenge = entries.filter(e => e.revenge_trade && e.net_pnl != null)
  if (revenge.length >= 3) {
    const avg = revenge.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / revenge.length
    const clean = entries.filter(e => !e.revenge_trade && e.net_pnl != null)
    const avgClean = clean.length > 0 ? clean.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / clean.length : 0
    insights.push({
      id: 'revenge_cost', category: 'Behavior', icon: '😤',
      title: 'Revenge trading is destroying your account',
      description: `Revenge days: avg ${avg >= 0 ? '+' : ''}$${Math.round(avg)}. Clean days: avg ${avgClean >= 0 ? '+' : ''}$${Math.round(avgClean)}. Cost per incident: $${Math.abs(Math.round(avg - avgClean))}.`,
      confidence: revenge.length >= 7 ? 'strong' : 'moderate', sampleSize: revenge.length,
    })
  }

  // FOMO
  const fomoE = entries.filter(e => e.fomo && e.net_pnl != null)
  if (fomoE.length >= 3) {
    const avg = fomoE.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / fomoE.length
    insights.push({
      id: 'fomo_cost', category: 'Behavior', icon: '😱',
      title: 'FOMO is a losing strategy',
      description: `FOMO days avg: ${avg >= 0 ? '+' : ''}$${Math.round(avg)}. Let the setup come to you.`,
      confidence: fomoE.length >= 7 ? 'strong' : 'moderate', sampleSize: fomoE.length,
    })
  }

  // Trade count
  const withT = entries.filter(e => e.trade_count != null && e.net_pnl != null)
  if (withT.length >= 5) {
    const few = withT.filter(e => (e.trade_count ?? 0) <= 3)
    const many = withT.filter(e => (e.trade_count ?? 0) >= 6)
    if (few.length >= 3 && many.length >= 3) {
      const avgF = few.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / few.length
      const avgM = many.reduce((s, e) => s + (e.net_pnl ?? 0), 0) / many.length
      if (avgF > avgM) {
        insights.push({
          id: 'trade_count', category: 'Timing', icon: '🎯',
          title: 'Less is more',
          description: `≤3 trades: avg ${avgF >= 0 ? '+' : ''}$${Math.round(avgF)}. 6+ trades: avg ${avgM >= 0 ? '+' : ''}$${Math.round(avgM)}. Quality > quantity.`,
          confidence: withT.length >= 10 ? 'strong' : 'moderate', sampleSize: withT.length,
        })
      }
    }
  }

  // Stop loss
  const moved = entries.filter(e => e.moved_stop_loss && e.net_pnl != null)
  if (moved.length >= 3) {
    const lossRate = moved.filter(e => (e.net_pnl ?? 0) < 0).length / moved.length
    if (lossRate > 0.6) {
      insights.push({
        id: 'stop_moved', category: 'Behavior', icon: '🚫',
        title: 'Moving stops = losing money',
        description: `When you move your stop, the trade loses ${Math.round(lossRate * 100)}% of the time. Trust your original level.`,
        confidence: moved.length >= 7 ? 'strong' : 'moderate', sampleSize: moved.length,
      })
    }
  }

  return insights
}
