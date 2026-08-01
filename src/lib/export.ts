import { getEntries } from './entries'
import { format } from 'date-fns'

export async function exportCSV(): Promise<string> {
  const entries = await getEntries({ limit: 99999 })
  const headers = ['Date','Day','P&L','Trades','Grade','Followed Plan','Sleep','Mood','Confidence',
    'Has Plan','Max Trades','Max Loss','Revenge','Overtrade','FOMO','Moved Stop',
    'Best Decision','Biggest Mistake','Rule Break Trigger','Improve Tomorrow','Market Session']

  const rows = entries.map(e => [
    e.date, e.day_of_week ?? '', e.net_pnl?.toString() ?? '', e.trade_count?.toString() ?? '',
    e.grade ?? '', e.followed_plan ?? '', e.sleep_rating?.toString() ?? '',
    e.mood_rating?.toString() ?? '', e.confidence_rating?.toString() ?? '',
    e.has_plan ?? '', e.max_trades?.toString() ?? '', e.max_loss?.toString() ?? '',
    e.revenge_trade ? 'Yes' : 'No', e.overtrade ? 'Yes' : 'No',
    e.fomo ? 'Yes' : 'No', e.moved_stop_loss ? 'Yes' : 'No',
    `"${(e.best_decision ?? '').replace(/"/g, '""')}"`,
    `"${(e.biggest_mistake ?? '').replace(/"/g, '""')}"`,
    `"${(e.rule_break_trigger ?? '').replace(/"/g, '""')}"`,
    `"${(e.improve_tomorrow ?? '').replace(/"/g, '""')}"`,
    e.market_session ?? '',
  ])

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}

export async function exportJSON(): Promise<string> {
  const entries = await getEntries({ limit: 99999 })
  return JSON.stringify({
    app: 'Trading Journal by Priisma',
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    totalEntries: entries.length,
    entries,
  }, null, 2)
}

export async function doExport(type: 'csv' | 'json') {
  const data = type === 'csv' ? await exportCSV() : await exportJSON()
  const ext = type
  const result = await window.electronAPI.saveDialog({
    defaultPath: `trading_journal_${format(new Date(), 'yyyy-MM-dd')}.${ext}`,
    filters: [{ name: type.toUpperCase(), extensions: [ext] }],
  })
  if (!result.canceled && result.filePath) {
    await window.electronAPI.writeFile(result.filePath, data)
    return true
  }
  return false
}
