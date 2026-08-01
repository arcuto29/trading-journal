import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from './database';
import type { Tag } from '@/types/journal';

export async function getAllTags(): Promise<Tag[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM tags ORDER BY is_default DESC, name ASC'
  );
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    isDefault: row.is_default === 1,
    createdAt: row.created_at,
  }));
}

export async function createTag(name: string): Promise<Tag> {
  const db = await getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();
  
  await db.runAsync(
    'INSERT INTO tags (id, name, is_default, created_at) VALUES (?, ?, 0, ?)',
    [id, name, now]
  );
  
  return { id, name, isDefault: false, createdAt: now };
}

export async function deleteTag(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tags WHERE id = ? AND is_default = 0', [id]);
}

export async function getTagsForEntry(entryId: string): Promise<Tag[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT t.* FROM tags t 
     JOIN entry_tags et ON t.id = et.tag_id 
     WHERE et.entry_id = ?`,
    [entryId]
  );
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    isDefault: row.is_default === 1,
    createdAt: row.created_at,
  }));
}
