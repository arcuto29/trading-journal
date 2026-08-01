import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('trading_journal.db');
    await initializeDatabase(db);
  }
  return db;
}

async function initializeDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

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

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      unlocked_at TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS streaks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_entry_date TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
    CREATE INDEX IF NOT EXISTS idx_entries_grade ON entries(grade);
    CREATE INDEX IF NOT EXISTS idx_entries_net_pnl ON entries(net_pnl);
  `);

  // Initialize streaks if not exists
  const streakRow = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM streaks'
  );
  if (streakRow && streakRow.count === 0) {
    await database.runAsync(
      'INSERT INTO streaks (current_streak, longest_streak) VALUES (0, 0)'
    );
  }

  // Initialize default tags
  const tagCount = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM tags WHERE is_default = 1'
  );
  if (tagCount && tagCount.count === 0) {
    const defaultTags = [
      'Scalp', 'Swing', 'Breakout', 'Reversal', 'News play',
      'Trend follow', 'Mean reversion', 'Revenge', 'FOMO',
      'Oversize', 'Perfect execution', 'Reduced size', 'Skipped',
    ];
    for (const tag of defaultTags) {
      const id = `tag_${tag.toLowerCase().replace(/\s+/g, '_')}`;
      await database.runAsync(
        'INSERT OR IGNORE INTO tags (id, name, is_default) VALUES (?, ?, 1)',
        [id, tag]
      );
    }
  }
}
