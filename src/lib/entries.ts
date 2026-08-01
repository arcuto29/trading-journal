import { v4 as uuid } from 'uuid'
import { format } from 'date-fns'
import { db } from './db'
import { calculateGrade } from './grading'
import type { JournalEntry, Tag } from '@/types'

function getMarketSession(): string {
  const h = new Date().getHours()
  const m = new Date().getMinutes()
  const t = h * 60 + m
  if (t >= 240 && t < 570) return 'pre-market'
  if (t >= 570 && t < 960) return 'regular'
  return 'after-hours'
}

export async function createEntry(data: Partial<JournalEntry> & { tagIds?: string[] }): Promise<string> {
  const id = uuid()
  const now = new Date()
  const dateStr = format(now, 'yyyy-MM-dd')
  const dayOfWeek = format(now, 'EEEE')
  const marketSession = getMarketSession()

  const grade = calculateGrade({
    followed_plan: data.followed_plan,
    net_pnl: data.net_pnl,
    revenge_trade: data.revenge_trade,
    overtrade: data.overtrade,
    fomo: data.fomo,
    moved_stop_loss: data.moved_stop_loss,
    max_loss: data.max_loss,
  })

  await db.run(
    `INSERT INTO entries (id, date, sleep_rating, mood_rating, confidence_rating,
      has_plan, max_trades, max_loss, trade_count, net_pnl, followed_plan,
      revenge_trade, overtrade, fomo, moved_stop_loss, best_decision,
      biggest_mistake, rule_break_trigger, improve_tomorrow, grade, market_session, day_of_week)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    id, dateStr,
    data.sleep_rating ?? null,
    data.mood_rating ?? null,
    data.confidence_rating ?? null,
    data.has_plan ?? null,
    data.max_trades ?? null,
    data.max_loss ?? null,
    data.trade_count ?? null,
    data.net_pnl ?? null,
    data.followed_plan ?? null,
    data.revenge_trade ?? 0,
    data.overtrade ?? 0,
    data.fomo ?? 0,
    data.moved_stop_loss ?? 0,
    data.best_decision ?? null,
    data.biggest_mistake ?? null,
    data.rule_break_trigger ?? null,
    data.improve_tomorrow ?? null,
    grade,
    marketSession,
    dayOfWeek,
  )

  // Tags
  if (data.tagIds?.length) {
    for (const tagId of data.tagIds) {
      await db.run('INSERT OR IGNORE INTO entry_tags (entry_id, tag_id) VALUES (?, ?)', id, tagId)
    }
  }

  // Update streak
  await updateStreak(dateStr)
  return id
}

export async function getEntries(opts?: {
  limit?: number
  profitable?: boolean | null
  revenge?: boolean
  fomo?: boolean
  overtrade?: boolean
  gradeFilter?: string[]
}): Promise<JournalEntry[]> {
  let sql = 'SELECT * FROM entries WHERE 1=1'
  const params: any[] = []

  if (opts?.profitable === true) { sql += ' AND net_pnl > 0' }
  else if (opts?.profitable === false) { sql += ' AND net_pnl <= 0' }
  if (opts?.revenge) { sql += ' AND revenge_trade = 1' }
  if (opts?.fomo) { sql += ' AND fomo = 1' }
  if (opts?.overtrade) { sql += ' AND overtrade = 1' }
  if (opts?.gradeFilter?.length) {
    sql += ` AND grade IN (${opts.gradeFilter.map(() => '?').join(',')})`
    params.push(...opts.gradeFilter)
  }

  sql += ' ORDER BY date DESC, created_at DESC'
  if (opts?.limit) { sql += ' LIMIT ?'; params.push(opts.limit) }

  return db.all<JournalEntry>(sql, ...params)
}

export async function getEntryById(id: string): Promise<JournalEntry | undefined> {
  const entry = await db.get<JournalEntry>('SELECT * FROM entries WHERE id = ?', id)
  if (entry) {
    const tags = await db.all<{ name: string }>(
      `SELECT t.name FROM tags t JOIN entry_tags et ON t.id = et.tag_id WHERE et.entry_id = ?`, id
    )
    entry.tags = tags.map(t => t.name)
  }
  return entry
}

export async function getEntryByDate(date: string): Promise<JournalEntry | undefined> {
  return db.get<JournalEntry>('SELECT * FROM entries WHERE date = ? ORDER BY created_at DESC LIMIT 1', date)
}

export async function deleteEntry(id: string): Promise<void> {
  await db.run('DELETE FROM entries WHERE id = ?', id)
}

export async function updateEntry(id: string, data: Partial<JournalEntry>): Promise<void> {
  const grade = calculateGrade({
    followed_plan: data.followed_plan,
    net_pnl: data.net_pnl,
    revenge_trade: data.revenge_trade,
    overtrade: data.overtrade,
    fomo: data.fomo,
    moved_stop_loss: data.moved_stop_loss,
    max_loss: data.max_loss,
  })

  await db.run(
    `UPDATE entries SET 
      trade_count = ?, net_pnl = ?, followed_plan = ?,
      revenge_trade = ?, overtrade = ?, fomo = ?, moved_stop_loss = ?,
      best_decision = ?, biggest_mistake = ?, rule_break_trigger = ?, improve_tomorrow = ?,
      grade = ?, updated_at = datetime('now')
    WHERE id = ?`,
    data.trade_count ?? null,
    data.net_pnl ?? null,
    data.followed_plan ?? null,
    data.revenge_trade ?? 0,
    data.overtrade ?? 0,
    data.fomo ?? 0,
    data.moved_stop_loss ?? 0,
    data.best_decision ?? null,
    data.biggest_mistake ?? null,
    data.rule_break_trigger ?? null,
    data.improve_tomorrow ?? null,
    grade,
    id,
  )
}

export async function resetAllData(): Promise<void> {
  await db.run('DELETE FROM entry_tags')
  await db.run('DELETE FROM screenshots')
  await db.run('DELETE FROM entries')
  await db.run('UPDATE streaks SET current_streak = 0, longest_streak = 0, last_entry_date = NULL')
}

export async function getEntryCount(): Promise<number> {
  const r = await db.get<{ c: number }>('SELECT COUNT(*) as c FROM entries')
  return r?.c ?? 0
}

export async function getTags(): Promise<Tag[]> {
  return db.all<Tag>('SELECT * FROM tags ORDER BY is_default DESC, name ASC')
}

export async function getStreak() {
  return db.get<{ current_streak: number; longest_streak: number; last_entry_date: string | null }>(
    'SELECT * FROM streaks WHERE id = 1'
  )
}

async function updateStreak(today: string) {
  const streak = await db.get<any>('SELECT * FROM streaks WHERE id = 1')
  if (!streak) return

  if (streak.last_entry_date === today) return

  let newStreak: number
  if (streak.last_entry_date) {
    const last = new Date(streak.last_entry_date)
    const curr = new Date(today)
    const diff = Math.round((curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24))
    newStreak = diff === 1 ? streak.current_streak + 1 : 1
  } else {
    newStreak = 1
  }

  const longest = Math.max(newStreak, streak.longest_streak)
  await db.run('UPDATE streaks SET current_streak = ?, longest_streak = ?, last_entry_date = ?', newStreak, longest, today)
}
