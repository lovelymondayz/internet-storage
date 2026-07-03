import ogs from 'open-graph-scraper';
import * as cheerio from 'cheerio';

const PLATFORM_PATTERNS = [
  { pattern: /github\.com/i, name: 'GitHub', category: 'Development' },
  { pattern: /twitter\.com/i, name: 'Twitter', category: 'Social' },
  { pattern: /x\.com/i, name: 'X (Twitter)', category: 'Social' },
  { pattern: /threads\.net/i, name: 'Threads', category: 'Social' },
  { pattern: /dev\.to/i, name: 'Dev.to', category: 'Development' },
  { pattern: /instagram\.com/i, name: 'Instagram', category: 'Social' },
  { pattern: /medium\.com/i, name: 'Medium', category: 'Article' },
  { pattern: /youtube\.com/i, name: 'YouTube', category: 'Video' },
  { pattern: /youtu\.be/i, name: 'YouTube', category: 'Video' },
  { pattern: /reddit\.com/i, name: 'Reddit', category: 'Social' },
  { pattern: /linkedin\.com/i, name: 'LinkedIn', category: 'Business' },
  { pattern: /stackoverflow\.com/i, name: 'Stack Overflow', category: 'Development' },
  { pattern: /npmjs\.com/i, name: 'npm', category: 'Development' },
  { pattern: /pypi\.org/i, name: 'PyPI', category: 'Development' },
  { pattern: /arxiv\.org/i, name: 'arXiv', category: 'Article' },
];

export async function extractMetadata(url) {
  const result = {
    url,
    title: null,
    description: null,
    thumbnail: null,
    site_name: null,
    favicon: null,
    content_type: 'link',
    tags: [],
    categories: [],
  };

  try {
    const { error, result: ogResult } = await ogs({ url });

    if (!error && ogResult) {
      result.title = ogResult.ogTitle || null;
      result.description = ogResult.ogDescription || null;
      result.thumbnail = ogResult.ogImage?.[0]?.url || null;
      result.site_name = ogResult.ogSiteName || null;
      result.favicon = ogResult.favicon || null;
    }

    // Fallback: try cheerio for basic extraction
    if (!result.title || !result.description) {
      try {
        const htmlResp = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; InternetStorage/1.0)' },
          signal: AbortSignal.timeout(5000),
        });
        const html = await htmlResp.text();
        const $ = cheerio.load(html);
        if (!result.title) result.title = $('title').first().text().trim() || null;
        if (!result.description) {
          result.description = $('meta[name="description"]').attr('content') || null;
        }
        if (!result.favicon) {
          result.favicon = $('link[rel="icon"]').attr('href')
            || $('link[rel="shortcut icon"]').attr('href')
            || null;
          if (result.favicon && !result.favicon.startsWith('http')) {
            const u = new URL(url);
            result.favicon = result.favicon.startsWith('/')
              ? `${u.origin}${result.favicon}`
              : `${u.origin}/${result.favicon}`;
          }
        }
      } catch (e) {
        // cheerio fallback failed, that's ok
      }
    }
  } catch (e) {
    // OGS failed, that's ok — partial result still useful
  }

  // Detect platform & auto-categorize
  for (const p of PLATFORM_PATTERNS) {
    if (p.pattern.test(url)) {
      result.tags.push(p.name);
      result.categories.push(p.category);
    }
  }

  if (result.categories.length === 0) {
    result.categories.push('Other');
  }

  return result;
}