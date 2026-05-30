import * as SQLite from 'expo-sqlite';
import * as uuid from 'uuid';
import { Snippet, SnippetInput } from '../types';

const DB_NAME = 'devsnippets.db';

let _db: SQLite.SQLiteDatabase | null = null;

async function getDatabase() {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return _db;
}

export async function initDatabase() {
  try {
    const db = await getDatabase();
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS snippets (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        code TEXT NOT NULL,
        language TEXT NOT NULL,
        tags TEXT DEFAULT '',
        isFavorite INTEGER DEFAULT 0,
        explanation TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
  } catch (e) {
    console.warn('DB init error:', e);
  }
}

export async function createSnippet(input: SnippetInput): Promise<Snippet> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = uuid.v4() as string;
  await db.runAsync(
    `INSERT INTO snippets (id,title,code,language,tags,isFavorite,explanation,createdAt,updatedAt) VALUES (?,?,?,?,?,0,NULL,?,?)`,
    [id, input.title, input.code, input.language, input.tags, now, now]
  );
  return { id, ...input, isFavorite: 0, explanation: null, createdAt: now, updatedAt: now };
}

export async function getAllSnippets(): Promise<Snippet[]> {
  const db = await getDatabase();
  return await db.getAllAsync<Snippet>('SELECT * FROM snippets ORDER BY updatedAt DESC');
}

export async function getSnippetById(id: string): Promise<Snippet | null> {
  const db = await getDatabase();
  return (await db.getFirstAsync<Snippet>('SELECT * FROM snippets WHERE id = ?', [id])) ?? null;
}

export async function updateSnippet(id: string, input: SnippetInput) {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE snippets SET title=?,code=?,language=?,tags=?,updatedAt=? WHERE id=?',
    [input.title, input.code, input.language, input.tags, new Date().toISOString(), id]
  );
}

export async function deleteSnippet(id: string) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM snippets WHERE id=?', [id]);
}

export async function toggleFavorite(id: string) {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE snippets SET isFavorite=CASE WHEN isFavorite=1 THEN 0 ELSE 1 END,updatedAt=? WHERE id=?',
    [new Date().toISOString(), id]
  );
}

export async function searchSnippets(query: string): Promise<Snippet[]> {
  const db = await getDatabase();
  const t = `%${query}%`;
  return await db.getAllAsync<Snippet>(
    'SELECT * FROM snippets WHERE title LIKE ? OR code LIKE ? OR tags LIKE ? OR language LIKE ? ORDER BY updatedAt DESC',
    [t, t, t, t]
  );
}

export async function getFavoriteSnippets(): Promise<Snippet[]> {
  const db = await getDatabase();
  return await db.getAllAsync<Snippet>('SELECT * FROM snippets WHERE isFavorite=1 ORDER BY updatedAt DESC');
}

export async function saveExplanation(id: string, explanation: string) {
  const db = await getDatabase();
  await db.runAsync('UPDATE snippets SET explanation=?,updatedAt=? WHERE id=?', [explanation, new Date().toISOString(), id]);
}
