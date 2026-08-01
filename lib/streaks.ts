import { format, differenceInDays, parseISO } from 'date-fns';
import { getDatabase } from './database';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastEntryDate: string | null;
}

export async function getStreakData(): Promise<StreakData> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>('SELECT * FROM streaks LIMIT 1');
  
  if (!row) {
    return { currentStreak: 0, longestStreak: 0, lastEntryDate: null };
  }
  
  return {
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    lastEntryDate: row.last_entry_date,
  };
}

export async function updateStreak(): Promise<StreakData> {
  const db = await getDatabase();
  const today = format(new Date(), 'yyyy-MM-dd');
  
  const streakRow = await db.getFirstAsync<any>('SELECT * FROM streaks LIMIT 1');
  
  if (!streakRow) {
    await db.runAsync(
      'INSERT INTO streaks (current_streak, longest_streak, last_entry_date) VALUES (1, 1, ?)',
      [today]
    );
    return { currentStreak: 1, longestStreak: 1, lastEntryDate: today };
  }

  const lastDate = streakRow.last_entry_date;
  
  // Already logged today
  if (lastDate === today) {
    return {
      currentStreak: streakRow.current_streak,
      longestStreak: streakRow.longest_streak,
      lastEntryDate: lastDate,
    };
  }

  let newStreak: number;
  
  if (lastDate) {
    const daysDiff = differenceInDays(parseISO(today), parseISO(lastDate));
    
    if (daysDiff === 1) {
      // Consecutive day
      newStreak = streakRow.current_streak + 1;
    } else if (daysDiff === 0) {
      // Same day
      newStreak = streakRow.current_streak;
    } else {
      // Streak broken
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  const newLongest = Math.max(newStreak, streakRow.longest_streak);
  
  await db.runAsync(
    'UPDATE streaks SET current_streak = ?, longest_streak = ?, last_entry_date = ?',
    [newStreak, newLongest, today]
  );

  return {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastEntryDate: today,
  };
}

export async function checkStreakBroken(): Promise<boolean> {
  const db = await getDatabase();
  const today = format(new Date(), 'yyyy-MM-dd');
  const streakRow = await db.getFirstAsync<any>('SELECT * FROM streaks LIMIT 1');
  
  if (!streakRow || !streakRow.last_entry_date) return false;
  
  const daysDiff = differenceInDays(parseISO(today), parseISO(streakRow.last_entry_date));
  return daysDiff > 1;
}
