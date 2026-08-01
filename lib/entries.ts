import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { getDatabase } from './database';
import { calculateGrade } from './grading';
import type { JournalEntry, Grade } from '@/types/journal';

export interface CreateEntryParams {
  sleepRating?: number;
  moodRating?: number;
  confidenceRating?: number;
  hasPlan?: string;
  maxTrades?: number;
  maxLoss?: number;
  tradeCount?: number;
  netPnL?: number;
  followedPlan?: string;
  revengeTrade?: boolean;
  overtrade?: boolean;
  fomo?: boolean;
  movedStopLoss?: boolean;
  bestDecision?: string;
  biggestMistake?: string;
  ruleBreakTrigger?: string;
  improveTomorrow?: string;
  voiceNotePath?: string;
  tags?: string[];
  screenshots?: string[];
}

function getMarketSession(): 'pre-market' | 'regular' | 'after-hours' {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const time = hours * 60 + minutes;
  
  // Pre-market: 4:00 AM - 9:30 AM ET
  if (time >= 240 && time < 570) return 'pre-market';
  // Regular: 9:30 AM - 4:00 PM ET
  if (time >= 570 && time < 960) return 'regular';
  // After-hours
  return 'after-hours';
}

export async function createEntry(params: CreateEntryParams): Promise<string> {
  const db = await getDatabase();
  const id = uuidv4();
  const now = new Date();
  const dateStr = format(now, 'yyyy-MM-dd');
  const dayOfWeek = format(now, 'EEEE');
  const marketSession = getMarketSession();
  
  const grade = calculateGrade({
    followedPlan: params.followedPlan as any,
    netPnL: params.netPnL,
    revengeTrade: params.revengeTrade,
    overtrade: params.overtrade,
    fomo: params.fomo,
    movedStopLoss: params.movedStopLoss,
    maxLoss: params.maxLoss,
  });

  await db.runAsync(
    `INSERT INTO entries (
      id, date, sleep_rating, mood_rating, confidence_rating,
      has_plan, max_trades, max_loss, trade_count, net_pnl,
      followed_plan, revenge_trade, overtrade, fomo, moved_stop_loss,
      best_decision, biggest_mistake, rule_break_trigger, improve_tomorrow,
      voice_note_path, grade, market_session, day_of_week
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, dateStr,
      params.sleepRating ?? null,
      params.moodRating ?? null,
      params.confidenceRating ?? null,
      params.hasPlan ?? null,
      params.maxTrades ?? null,
      params.maxLoss ?? null,
      params.tradeCount ?? null,
      params.netPnL ?? null,
      params.followedPlan ?? null,
      params.revengeTrade ? 1 : 0,
      params.overtrade ? 1 : 0,
      params.fomo ? 1 : 0,
      params.movedStopLoss ? 1 : 0,
      params.bestDecision ?? null,
      params.biggestMistake ?? null,
      params.ruleBreakTrigger ?? null,
      params.improveTomorrow ?? null,
      params.voiceNotePath ?? null,
      grade,
      marketSession,
      dayOfWeek,
    ]
  );

  // Save tags
  if (params.tags && params.tags.length > 0) {
    for (const tagId of params.tags) {
      await db.runAsync(
        'INSERT OR IGNORE INTO entry_tags (entry_id, tag_id) VALUES (?, ?)',
        [id, tagId]
      );
    }
  }

  // Save screenshots
  if (params.screenshots && params.screenshots.length > 0) {
    for (const path of params.screenshots) {
      const screenshotId = uuidv4();
      await db.runAsync(
        'INSERT INTO screenshots (id, entry_id, file_path) VALUES (?, ?, ?)',
        [screenshotId, id, path]
      );
    }
  }

  return id;
}

export async function getEntries(options?: {
  limit?: number;
  offset?: number;
  dateFrom?: string;
  dateTo?: string;
  profitable?: boolean;
  gradeFilter?: string[];
  hasRevengeTrade?: boolean;
  hasFomo?: boolean;
  hasOvertrade?: boolean;
}): Promise<JournalEntry[]> {
  const db = await getDatabase();
  let query = 'SELECT * FROM entries WHERE 1=1';
  const params: any[] = [];

  if (options?.dateFrom) {
    query += ' AND date >= ?';
    params.push(options.dateFrom);
  }
  if (options?.dateTo) {
    query += ' AND date <= ?';
    params.push(options.dateTo);
  }
  if (options?.profitable === true) {
    query += ' AND net_pnl > 0';
  } else if (options?.profitable === false) {
    query += ' AND net_pnl <= 0';
  }
  if (options?.gradeFilter && options.gradeFilter.length > 0) {
    query += ` AND grade IN (${options.gradeFilter.map(() => '?').join(',')})`;
    params.push(...options.gradeFilter);
  }
  if (options?.hasRevengeTrade) {
    query += ' AND revenge_trade = 1';
  }
  if (options?.hasFomo) {
    query += ' AND fomo = 1';
  }
  if (options?.hasOvertrade) {
    query += ' AND overtrade = 1';
  }

  query += ' ORDER BY date DESC, created_at DESC';
  
  if (options?.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
  }
  if (options?.offset) {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

  const rows = await db.getAllAsync<any>(query, params);
  
  return rows.map(mapRowToEntry);
}

export async function getEntryById(id: string): Promise<JournalEntry | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM entries WHERE id = ?',
    [id]
  );
  if (!row) return null;
  
  const entry = mapRowToEntry(row);
  
  // Get tags
  const tags = await db.getAllAsync<{ name: string }>(
    `SELECT t.name FROM tags t 
     JOIN entry_tags et ON t.id = et.tag_id 
     WHERE et.entry_id = ?`,
    [id]
  );
  entry.tags = tags.map(t => t.name);
  
  // Get screenshots
  const screenshots = await db.getAllAsync<{ file_path: string }>(
    'SELECT file_path FROM screenshots WHERE entry_id = ?',
    [id]
  );
  entry.screenshots = screenshots.map(s => s.file_path);
  
  return entry;
}

export async function getEntryByDate(date: string): Promise<JournalEntry | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    'SELECT * FROM entries WHERE date = ? ORDER BY created_at DESC LIMIT 1',
    [date]
  );
  if (!row) return null;
  return mapRowToEntry(row);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
}

export async function getEntryCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM entries'
  );
  return result?.count ?? 0;
}

function mapRowToEntry(row: any): JournalEntry {
  return {
    id: row.id,
    date: row.date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sleepRating: row.sleep_rating,
    moodRating: row.mood_rating,
    confidenceRating: row.confidence_rating,
    hasPlan: row.has_plan,
    maxTrades: row.max_trades,
    maxLoss: row.max_loss,
    tradeCount: row.trade_count,
    netPnL: row.net_pnl,
    followedPlan: row.followed_plan,
    revengeTrade: row.revenge_trade === 1,
    overtrade: row.overtrade === 1,
    fomo: row.fomo === 1,
    movedStopLoss: row.moved_stop_loss === 1,
    bestDecision: row.best_decision,
    biggestMistake: row.biggest_mistake,
    ruleBreakTrigger: row.rule_break_trigger,
    improveTomorrow: row.improve_tomorrow,
    voiceNotePath: row.voice_note_path,
    grade: row.grade,
    marketSession: row.market_session,
    dayOfWeek: row.day_of_week,
  };
}
