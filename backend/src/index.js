import express from 'express';
import cors from 'cors';
import { getDb } from './init-db.js';
import { extractMetadata } from './metadata.js';

const app = express();
const PORT = process.env.PORT || 8084;

app.use(cors({ origin: true }));
app.use(express.json());

// ─── Helper: parse GROUP_CONCAT string into array ──────────────────────────
function parseCsv(val) {
  if (!val) return [];
  return val.split(',').map(s => s.trim()).filter(Boolean);
}

function formatLink(row) {
  if (!row) return null;
  return {
    ...row,
    tags: parseCsv(row.tags),
    categories: parseCsv(row.categories),
  };
}

// ─── POST /api/links — submit a URL ─────────────────────────────────────────
app.post('/api/links', async (req, res) => {
  try {
    const { url, notes } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    // Validate URL format
    let parsed;
    try { parsed = new URL(url); } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Only http/https URLs allowed' });
    }

    const db = getDb();

    // Check duplicate
    const existing = db.prepare('SELECT id FROM links WHERE url = ?').get(url);
    if (existing) {
      db.close();
      return res.status(409).json({ error: 'URL already saved', id: existing.id });
    }

    // Extract metadata
    const meta = await extractMetadata(url);

    // Insert link
    const stmt = db.prepare(`
      INSERT INTO links (url, title, description, thumbnail, site_name, favicon, content_type, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(url, meta.title, meta.description, meta.thumbnail, meta.site_name, meta.favicon, meta.content_type, notes || null);
    const linkId = info.lastInsertRowid;

    // Upsert tags & link_tags
    const upsertTag = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
    const getTag = db.prepare('SELECT id FROM tags WHERE name = ?');
    const insertLinkTag = db.prepare('INSERT OR IGNORE INTO link_tags (link_id, tag_id) VALUES (?, ?)');

    for (const tag of meta.tags) {
      upsertTag.run(tag);
      const t = getTag.get(tag);
      if (t) insertLinkTag.run(linkId, t.id);
    }

    // Upsert categories & link_categories
    const upsertCat = db.prepare('INSERT OR IGNORE INTO categories (name) VALUES (?)');
    const getCat = db.prepare('SELECT id FROM categories WHERE name = ?');
    const insertLinkCat = db.prepare('INSERT OR IGNORE INTO link_categories (link_id, category_id) VALUES (?, ?)');

    for (const cat of meta.categories) {
      upsertCat.run(cat);
      const c = getCat.get(cat);
      if (c) insertLinkCat.run(linkId, c.id);
    }

    db.close();

    res.status(201).json({ id: linkId, ...meta });
  } catch (err) {
    console.error('POST /api/links error:', err.message);
    res.status(500).json({ error: 'Failed to save link' });
  }
});

// ─── GET /api/links — list/search links ──────────────────────────────────────
app.get('/api/links', (req, res) => {
  try {
    const { q, tag, category, limit = 50, offset = 0 } = req.query;
    const db = getDb();

    let sql, params;

    if (q) {
      // Full-text search via FTS5
      sql = `
        SELECT l.*, GROUP_CONCAT(DISTINCT t.name) as tags, GROUP_CONCAT(DISTINCT c.name) as categories
        FROM links l
        JOIN links_fts fts ON l.id = fts.rowid
        LEFT JOIN link_tags lt ON l.id = lt.link_id
        LEFT JOIN tags t ON lt.tag_id = t.id
        LEFT JOIN link_categories lc ON l.id = lc.link_id
        LEFT JOIN categories c ON lc.category_id = c.id
        WHERE links_fts MATCH ?
        GROUP BY l.id
        ORDER BY l.created_at DESC
        LIMIT ? OFFSET ?
      `;
      // FTS5 supports simple queries — escape special chars
      const cleanQ = q.replace(/['"]/g, '').replace(/[^\w\s-]/g, ' ');
      params = [cleanQ, Number(limit), Number(offset)];
    } else if (tag) {
      sql = `
        SELECT l.*, GROUP_CONCAT(DISTINCT t.name) as tags, GROUP_CONCAT(DISTINCT c.name) as categories
        FROM links l
        JOIN link_tags lt ON l.id = lt.link_id
        JOIN tags t ON lt.tag_id = t.id
        LEFT JOIN link_categories lc ON l.id = lc.link_id
        LEFT JOIN categories c ON lc.category_id = c.id
        WHERE t.name = ?
        GROUP BY l.id
        ORDER BY l.created_at DESC
        LIMIT ? OFFSET ?
      `;
      params = [tag, Number(limit), Number(offset)];
    } else if (category) {
      sql = `
        SELECT l.*, GROUP_CONCAT(DISTINCT t.name) as tags, GROUP_CONCAT(DISTINCT c.name) as categories
        FROM links l
        JOIN link_categories lc ON l.id = lc.link_id
        JOIN categories c ON lc.category_id = c.id
        LEFT JOIN link_tags lt ON l.id = lt.link_id
        LEFT JOIN tags t ON lt.tag_id = t.id
        WHERE c.name = ?
        GROUP BY l.id
        ORDER BY l.created_at DESC
        LIMIT ? OFFSET ?
      `;
      params = [category, Number(limit), Number(offset)];
    } else {
      sql = `
        SELECT l.*, GROUP_CONCAT(DISTINCT t.name) as tags, GROUP_CONCAT(DISTINCT c.name) as categories
        FROM links l
        LEFT JOIN link_tags lt ON l.id = lt.link_id
        LEFT JOIN tags t ON lt.tag_id = t.id
        LEFT JOIN link_categories lc ON l.id = lc.link_id
        LEFT JOIN categories c ON lc.category_id = c.id
        GROUP BY l.id
        ORDER BY l.created_at DESC
        LIMIT ? OFFSET ?
      `;
      params = [Number(limit), Number(offset)];
    }

    const rows = db.prepare(sql).all(...params);

    // Format: convert GROUP_CONCAT strings to arrays
    const links = rows.map(r => formatLink(r));

    // Get total count
    let countSql;
    if (q) {
      countSql = `SELECT COUNT(*) as total FROM links_fts WHERE links_fts MATCH ?`;
    } else {
      countSql = `SELECT COUNT(*) as total FROM links`;
    }
    const { total } = db.prepare(countSql).get(...(q ? [params[0]] : []));
    db.close();

    res.json({ links, total, limit: Number(limit), offset: Number(offset) });
  } catch (err) {
    console.error('GET /api/links error:', err.message);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// ─── GET /api/links/:id — single link ────────────────────────────────────────
app.get('/api/links/:id', (req, res) => {
  try {
    const db = getDb();
    const link = db.prepare(`
      SELECT l.*, GROUP_CONCAT(DISTINCT t.name) as tags, GROUP_CONCAT(DISTINCT c.name) as categories
      FROM links l
      LEFT JOIN link_tags lt ON l.id = lt.link_id
      LEFT JOIN tags t ON lt.tag_id = t.id
      LEFT JOIN link_categories lc ON l.id = lc.link_id
      LEFT JOIN categories c ON lc.category_id = c.id
      WHERE l.id = ?
      GROUP BY l.id
    `).get(req.params.id);
    db.close();

    if (!link) return res.status(404).json({ error: 'Link not found' });
    res.json(formatLink(link));
  } catch (err) {
    console.error('GET /api/links/:id error:', err.message);
    res.status(500).json({ error: 'Failed to fetch link' });
  }
});

// ─── DELETE /api/links/:id — delete link ─────────────────────────────────────
app.delete('/api/links/:id', (req, res) => {
  try {
    const db = getDb();
    const info = db.prepare('DELETE FROM links WHERE id = ?').run(req.params.id);
    db.close();

    if (info.changes === 0) return res.status(404).json({ error: 'Link not found' });
    res.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/links/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

// ─── PUT /api/links/:id — update notes ──────────────────────────────────────
app.put('/api/links/:id', (req, res) => {
  try {
    const { notes } = req.body;
    const db = getDb();
    const info = db.prepare(`
      UPDATE links SET notes = ?, updated_at = datetime('now') WHERE id = ?
    `).run(notes || null, req.params.id);
    db.close();

    if (info.changes === 0) return res.status(404).json({ error: 'Link not found' });
    res.json({ updated: true });
  } catch (err) {
    console.error('PUT /api/links/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update link' });
  }
});

// ─── GET /api/tags — list all tags ───────────────────────────────────────────
app.get('/api/tags', (req, res) => {
  try {
    const db = getDb();
    const tags = db.prepare(`
      SELECT t.*, COUNT(lt.link_id) as link_count
      FROM tags t
      LEFT JOIN link_tags lt ON t.id = lt.tag_id
      GROUP BY t.id
      ORDER BY link_count DESC
    `).all();
    db.close();
    res.json(tags);
  } catch (err) {
    console.error('GET /api/tags error:', err.message);
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
});

// ─── GET /api/categories — list all categories ──────────────────────────────
app.get('/api/categories', (req, res) => {
  try {
    const db = getDb();
    const categories = db.prepare(`
      SELECT c.*, COUNT(lc.link_id) as link_count
      FROM categories c
      LEFT JOIN link_categories lc ON c.id = lc.category_id
      GROUP BY c.id
      ORDER BY link_count DESC
    `).all();
    db.close();
    res.json(categories);
  } catch (err) {
    console.error('GET /api/categories error:', err.message);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// ─── Health check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`InternetStorage backend running on http://0.0.0.0:${PORT}`);
});