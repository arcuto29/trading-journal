import { getEntries } from './entries';
import { format } from 'date-fns';

export async function generateCSV(): Promise<string> {
  const entries = await getEntries({ limit: 10000 });
  
  const headers = [
    'Date', 'Day', 'P&L', 'Trades', 'Grade', 'Followed Plan',
    'Sleep Rating', 'Mood Rating', 'Confidence',
    'Has Plan', 'Max Trades', 'Max Loss',
    'Revenge Trade', 'Overtrade', 'FOMO', 'Moved Stop',
    'Best Decision', 'Biggest Mistake', 'Rule Break Trigger', 'Improve Tomorrow',
    'Market Session'
  ];
  
  const rows = entries.map(entry => [
    entry.date,
    entry.dayOfWeek ?? '',
    entry.netPnL?.toString() ?? '',
    entry.tradeCount?.toString() ?? '',
    entry.grade ?? '',
    entry.followedPlan ?? '',
    entry.sleepRating?.toString() ?? '',
    entry.moodRating?.toString() ?? '',
    entry.confidenceRating?.toString() ?? '',
    entry.hasPlan ?? '',
    entry.maxTrades?.toString() ?? '',
    entry.maxLoss?.toString() ?? '',
    entry.revengeTrade ? 'Yes' : 'No',
    entry.overtrade ? 'Yes' : 'No',
    entry.fomo ? 'Yes' : 'No',
    entry.movedStopLoss ? 'Yes' : 'No',
    `"${(entry.bestDecision ?? '').replace(/"/g, '""')}"`,
    `"${(entry.biggestMistake ?? '').replace(/"/g, '""')}"`,
    `"${(entry.ruleBreakTrigger ?? '').replace(/"/g, '""')}"`,
    `"${(entry.improveTomorrow ?? '').replace(/"/g, '""')}"`,
    entry.marketSession ?? '',
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

export async function generateJSON(): Promise<string> {
  const entries = await getEntries({ limit: 10000 });
  
  const data = {
    exportDate: new Date().toISOString(),
    appVersion: '1.0.0',
    appName: 'Trading Journal by Priisma',
    totalEntries: entries.length,
    entries: entries,
  };
  
  return JSON.stringify(data, null, 2);
}

export function getExportFilename(format: 'csv' | 'json'): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `trading_journal_${timestamp}.${format}`;
}
