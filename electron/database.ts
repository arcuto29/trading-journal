import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) throw new Error('Database not initialized')
  return db
}

export function initDatabase(): void {
  const userDataPath = app.getPath('userData')
  const dbPath = path.join(userDataPath, 'trading_journal.db')
  
  // Ensure directory exists
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })
  
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      
      -- Pre-session
      sleep_rating INTEGER,
      mood_rating INTEGER,
      confidence_rating INTEGER,
      has_plan TEXT,
      max_trades INTEGER,
      max_loss REAL,
      
      -- Post-session
      trade_count INTEGER,
      net_pnl REAL,
      followed_plan TEXT,
      revenge_trade INTEGER DEFAULT 0,
      overtrade INTEGER DEFAULT 0,
      fomo INTEGER DEFAULT 0,
      moved_stop_loss INTEGER DEFAULT 0,
      
      -- Reflection
      best_decision TEXT,
      biggest_mistake TEXT,
      rule_break_trigger TEXT,
      improve_tomorrow TEXT,
      
      -- Extras
      voice_note_path TEXT,
      
      -- Auto-generated
      grade TEXT,
      market_session TEXT,
      day_of_week TEXT
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS entry_tags (
      entry_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (entry_id, tag_id),
      FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS screenshots (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL,
      file_path TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS streaks (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_entry_date TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
    CREATE INDEX IF NOT EXISTS idx_entries_grade ON entries(grade);
    CREATE INDEX IF NOT EXISTS idx_entries_pnl ON entries(net_pnl);
  `)

  // Initialize streaks row
  const streak = db.prepare('SELECT COUNT(*) as c FROM streaks').get() as any
  if (streak.c === 0) {
    db.prepare('INSERT INTO streaks (id, current_streak, longest_streak) VALUES (1, 0, 0)').run()
  }

  // Initialize default tags
  const tagCount = db.prepare('SELECT COUNT(*) as c FROM tags WHERE is_default = 1').get() as any
  if (tagCount.c === 0) {
    const defaultTags = [
      'Scalp', 'Swing', 'Breakout', 'Reversal', 'News Play',
      'Trend Follow', 'Mean Reversion', 'Revenge', 'FOMO',
      'Oversize', 'Perfect Execution', 'Reduced Size', 'Skipped',
    ]
    const insert = db.prepare('INSERT OR IGNORE INTO tags (id, name, is_default) VALUES (?, ?, 1)')
    for (const tag of defaultTags) {
      insert.run(`tag_${tag.toLowerCase().replace(/\s+/g, '_')}`, tag)
    }
  }
}
