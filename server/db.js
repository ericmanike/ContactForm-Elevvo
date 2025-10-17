import Database from 'better-sqlite3'
import path from 'node:path'
import fs from 'node:fs'

const dbFile = path.join(process.cwd(), 'db', 'app.db')

// Ensure DB directory exists
fs.mkdirSync(path.dirname(dbFile), { recursive: true })

const db = new Database(dbFile)

db.pragma('journal_mode = WAL')

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      website TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT,
      is_remote INTEGER DEFAULT 0,
      stipend TEXT,
      deadline TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      internship_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      resume_path TEXT,
      cover_letter TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(internship_id) REFERENCES internships(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_internships_company ON internships(company_id);
    CREATE INDEX IF NOT EXISTS idx_applications_internship ON applications(internship_id);
  `)
}

export default db
