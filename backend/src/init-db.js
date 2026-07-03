import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, '..', 'database', 'internet-storage.db');

export function getDb() {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function initDb() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL UNIQUE,
      title TEXT,
      description TEXT,
      thumbnail TEXT,
      site_name TEXT,
      favicon TEXT,
      content_type TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS link_tags (
      link_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (link_id, tag_id),
      FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS link_categories (
      link_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      PRIMARY KEY (link_id, category_id),
      FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS links_fts USING fts5(
      title, description, url, notes,
      content='links',
      content_rowid='id'
    );

    CREATE TRIGGER IF NOT EXISTS links_ai AFTER INSERT ON links BEGIN
      INSERT INTO links_fts(rowid, title, description, url, notes)
      VALUES (new.id, new.title, new.description, new.url, new.notes);
    END;

    CREATE TRIGGER IF NOT EXISTS links_ad AFTER DELETE ON links BEGIN
      INSERT INTO links_fts(links_fts, rowid, title, description, url, notes)
      VALUES ('delete', old.id, old.title, old.description, old.url, old.notes);
    END;

    CREATE TRIGGER IF NOT EXISTS links_au AFTER UPDATE ON links BEGIN
      INSERT INTO links_fts(links_fts, rowid, title, description, url, notes)
      VALUES ('delete', old.id, old.title, old.description, old.url, old.notes);
      INSERT INTO links_fts(rowid, title, description, url, notes)
      VALUES (new.id, new.title, new.description, new.url, new.notes);
    END;
  `);

  // Seed default categories
  const cats = [
    'Development', 'Design', 'Business', 'Social', 'News',
    'Tutorial', 'Tool', 'Video', 'Article', 'Other'
  ];
  const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name) VALUES (?)');
  for (const c of cats) insertCat.run(c);

  console.log('Database initialized:', DB_PATH);
  db.close();
}

// Run directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  initDb();
}