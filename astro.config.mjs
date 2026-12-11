// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Pages marked `noindex` in their <Layout> (the footer easter eggs) are kept
// out of the sitemap too, so crawlers get one consistent signal.
// Unlisted notes (`unlisted: true` in their frontmatter) are added below.
const NOINDEX = ['/puzzles/', '/books/', '/music/', '/colophon/', ...unlistedNotes()];

/** /notes/<slug>/ for every note whose frontmatter says `unlisted: true`. */
function unlistedNotes() {
  const dir = new URL('./src/content/notes/', import.meta.url);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(new URL(`${e.name}/index.mdx`, dir)))
    .filter((e) => {
      const fm = readFileSync(new URL(`${e.name}/index.mdx`, dir), 'utf8').split(/^---$/m)[1] ?? '';
      return /^unlisted:\s*true\s*$/m.test(fm);
    })
    .map((e) => `/notes/${e.name}/`);
}

// Last-changed date per page for the sitemap's <lastmod>, read from the
// frontmatter (`updated`, else `date`) of every news item, paper and note.
// List pages get their newest item's date, the homepage the newest of all.
// Pages without a date (CV, …) get no <lastmod> rather than a made-up one.
function lastmodByPath() {
  const sections = { news: 'news', pubs: 'publications', notes: 'notes' };
  const out = {};
  let newest = '';
  for (const [urlDir, contentDir] of Object.entries(sections)) {
    const dir = new URL(`./src/content/${contentDir}/`, import.meta.url);
    if (!existsSync(dir)) continue;
    let sectionNewest = '';
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      // Notes are folders (<slug>/index.mdx), news and papers single files.
      const file = e.isDirectory() ? `${e.name}/index.mdx` : e.name;
      const slug = e.isDirectory() ? e.name : e.name.replace(/\.mdx?$/, '');
      if (slug.startsWith('_') || slug === 'README' || !/\.mdx?$/.test(file)) continue;
      if (!existsSync(new URL(file, dir))) continue;
      const fm = readFileSync(new URL(file, dir), 'utf8').split(/^---$/m)[1] ?? '';
      const field = (k) => fm.match(new RegExp(`^${k}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
      // Drafts aren't built and unlisted notes aren't in the sitemap, so
      // neither may move a list page's date. Notes are drafts by default.
      const draft = urlDir === 'notes' ? !/^draft:\s*false\s*$/m.test(fm) : /^draft:\s*true\s*$/m.test(fm);
      if (draft || /^unlisted:\s*true\s*$/m.test(fm)) continue;
      const day = field('updated') ?? field('date');
      if (!day) continue;
      out[`/${urlDir}/${slug}/`] = day;
      if (day > sectionNewest) sectionNewest = day;
    }
    if (sectionNewest) out[`/${urlDir}/`] = sectionNewest;
    if (sectionNewest > newest) newest = sectionNewest;
  }
  if (newest) out['/'] = newest;
  return out;
}
const LASTMOD = lastmodByPath();

// Optional sub-path build, e.g. SITE_BASE=/preview/ for a design preview
// published next to the live site. Unset = root.
const BASE = process.env.SITE_BASE || '/';

// Markdown content links and images are written root-relative (/pubs/…,
// /news/…). After a sub-path build, prefix any such URL in the generated HTML
// so the preview stays inside its own path. No-op for the normal root build.
const prefixRootLinks = {
  name: 'prefix-root-links',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (BASE === '/') return;
      const { readdir, readFile, writeFile } = await import('node:fs/promises');
      const { join } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const prefix = BASE.replace(/\/$/, '');
      const walk = async (d) => {
        for (const e of await readdir(d, { withFileTypes: true })) {
          const p = join(d, e.name);
          if (e.isDirectory()) await walk(p);
          else if (e.name.endsWith('.html')) {
            const html = await readFile(p, 'utf8');
            const out = html.replace(/(href|src)="(\/(?!\/)[^"]*)"/g, (m, a, u) =>
              u === prefix || u.startsWith(prefix + '/') ? m : `${a}="${prefix}${u}"`);
            if (out !== html) await writeFile(p, out);
          }
        }
      };
      await walk(fileURLToPath(dir));
    },
  },
};

export default defineConfig({
  // Served at the apex custom domain from the daanvdweijden.github.io user-site repo.
  site: 'https://daanvdweijden.com',
  base: BASE,
  // Covers on /music and /books, fetched and shrunk at build (src/lib/covers.ts).
  image: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.mzstatic.com' },
      { protocol: 'https', hostname: 'i.scdn.co' },
      { protocol: 'https', hostname: '**.gr-assets.com' },
      { protocol: 'https', hostname: '**.goodreads.com' },
      // New Goodreads covers (og:image, see scripts/import_goodreads.py).
      { protocol: 'https', hostname: 'm.media-amazon.com' },
    ],
  },
  integrations: [
    prefixRootLinks,
    mdx(),
    sitemap({
      filter: (page) => !NOINDEX.some((p) => new URL(page).pathname.startsWith(p)),
      serialize: (item) => {
        const day = LASTMOD[new URL(item.url).pathname];
        return day ? { ...item, lastmod: day } : item;
      },
    }),
  ],
});
