import * as SQLite from 'expo-sqlite';
import { Snippet, SnippetInput } from '../types';

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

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
    // Seed with sample data if empty
    const count = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM snippets');
    if (count && count.c === 0) await seedData(db);
  } catch (e) {
    console.warn('DB init error:', e);
  }
}

async function seedData(db: SQLite.SQLiteDatabase) {
  const now = new Date().toISOString();
  const seeds = [
    { title: 'React UseLocalStorage', code: `const useLocalStorage = (key: string, init: any) => {\n  const [val, setVal] = useState(() => {\n    const item = localStorage.getItem(key);\n    return item ? JSON.parse(item) : init;\n  });\n  useEffect(() => {\n    localStorage.setItem(key, JSON.stringify(val));\n  }, [key, val]);\n  return [val, setVal];\n};`, language: 'typescript', tags: 'react,hooks,storage', isFavorite: 1 },
    { title: 'FastAPI Auth Middleware', code: `@app.middleware("http")\nasync def auth_check(request: Request, call_next):\n    token = request.headers.get("Authorization")\n    if not token:\n        return JSONResponse(status_code=401, content={"error": "Unauthorized"})\n    request.state.user = decode_token(token)\n    response = await call_next(request)\n    return response`, language: 'python', tags: 'fastapi,auth,middleware', isFavorite: 1 },
    { title: 'Tailwind Config', code: `module.exports = {\n  content: ['./src/**/*.{js,ts,jsx,tsx}'],\n  theme: {\n    extend: {\n      colors: {\n        primary: '#1DB954',\n        surface: '#181818',\n      },\n    },\n  },\n  plugins: [],\n};`, language: 'javascript', tags: 'tailwind,config,css', isFavorite: 0 },
    { title: 'Go HTTP Server', code: `func main() {\n  http.HandleFunc("/api/health", func(w http.ResponseWriter, r *http.Request) {\n    w.Header().Set("Content-Type", "application/json")\n    json.NewEncoder(w).Encode(map[string]string{"status": "ok"})\n  })\n  log.Fatal(http.ListenAndServe(":8080", nil))\n}`, language: 'go', tags: 'server,http,api', isFavorite: 0 },
    { title: 'SQL Create Users Table', code: `CREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  email VARCHAR(255) UNIQUE NOT NULL,\n  password_hash TEXT NOT NULL,\n  created_at TIMESTAMP DEFAULT NOW(),\n  updated_at TIMESTAMP DEFAULT NOW()\n);`, language: 'sql', tags: 'database,users,schema', isFavorite: 1 },
    { title: 'Rust Error Handling', code: `fn read_file(path: &str) -> Result<String, Box<dyn Error>> {\n    let content = fs::read_to_string(path)?;\n    Ok(content)\n}\n\nfn main() {\n    match read_file("config.toml") {\n        Ok(data) => println!("{}", data),\n        Err(e) => eprintln!("Error: {}", e),\n    }\n}`, language: 'rust', tags: 'error,file,io', isFavorite: 0 },
  ];
  for (const s of seeds) {
    const id = genId();
    await db.runAsync(
      `INSERT INTO snippets (id,title,code,language,tags,isFavorite,explanation,createdAt,updatedAt) VALUES (?,?,?,?,?,?,NULL,?,?)`,
      [id, s.title, s.code, s.language, s.tags, s.isFavorite, now, now]
    );
  }
}

export async function createSnippet(input: SnippetInput): Promise<Snippet> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = genId();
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
