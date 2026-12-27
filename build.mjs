// Builds the VioletOS website into dist/ as plain files.
//   node build.mjs
// Everything about the release comes from content/version.json; the words come from
// content/*.json. Environment (all optional):
//   SITE_URL   full public address, e.g. https://example.org/ (default: GitHub Pages address
//              worked out from the download URL in version.json)
//   BASE_PATH  path the site is served under (default: the path of SITE_URL, e.g. /VioletOS/)
//   NO_AVIF=1  skip AVIF pictures (WebP and JPEG only)
//   OUT_DIR    where to write (default: dist)
//   EXPLICIT_INDEX=1  link to install/index.html instead of install/, for hosts that do not
//              serve a folder's index.html by themselves (GitHub Pages does)

import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(ROOT, process.env.OUT_DIR || 'dist');
const CACHE = path.join(ROOT, '.cache', 'img');
const AVIF = !process.env.NO_AVIF;

const json = async (f) => JSON.parse(await readFile(path.join(ROOT, 'content', f), 'utf8'));
const version = await json('version.json');
const copy = await json('copy.json');
const { features } = await json('features.json');
const faq = await json('faq.json');
const changelog = await json('changelog.json');

// ---------------------------------------------------------------- addresses

// On GitHub Actions the placeholder in version.json is filled with the repository's owner,
// so the site works before anyone has edited the file.
const PLACEHOLDER = 'YOUR-GITHUB-NAME';
if (version.url.includes(PLACEHOLDER) && process.env.GITHUB_REPOSITORY_OWNER) {
  version.url = version.url.replace(PLACEHOLDER, process.env.GITHUB_REPOSITORY_OWNER);
}
if (version.url.includes(PLACEHOLDER)) {
  console.warn(`\n  ! content/version.json still says ${PLACEHOLDER}: the download button will not work until it is replaced.\n`);
}
const gh = version.url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\//);
const repoUrl = gh ? `https://github.com/${gh[1]}/${gh[2]}` : null;
const withSlash = (s) => (s.endsWith('/') ? s : s + '/');
const SITE_URL = withSlash(process.env.SITE_URL || (gh ? `https://${gh[1].toLowerCase()}.github.io/${gh[2]}/` : 'http://localhost/'));
const BASE = withSlash(process.env.BASE_PATH || new URL(SITE_URL).pathname);

// ---------------------------------------------------------------- small helpers

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s) => s.replace(/\{version\}/g, version.version).replace(/\{file\}/g, version.file).replace(/\{size\}/g, version.size);
const KEYS = /\b(?:(?:Ctrl|Alt|Shift|Win)\+)+(?:[A-Z]|Space|Tab|Esc|Enter)\b/g;
const keys = (combo) => `<span class="keys">${combo.split('+').map((k) => `<kbd>${k}</kbd>`).join('<span class="keys__plus">+</span>')}</span>`;

/** Inline text: escapes HTML, then **bold**, `code`, [text](path/) and key combinations. */
function md(s, root) {
  const codes = [];
  let out = esc(fill(s)).replace(/`(.+?)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  out = out
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, h) => `<a href="${root}${h}">${t}</a>`)
    .replace(KEYS, keys);
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}
const date = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const hashOf = (...parts) => createHash('sha1').update(parts.join('|')).digest('hex').slice(0, 10);
const exists = (p) => access(p).then(() => true, () => false);

const ICONS = {
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M10 3v3.5M14 3v3.5M10 17.5V21M14 17.5V21M3 10h3.5M3 14h3.5M17.5 10H21M17.5 14H21"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  pause: '<rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="M10 9v4M14 9v4M8 21h8"/>',
  gauge: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 13 3.5-4.5"/><circle cx="12" cy="13.5" r="1.2"/>',
};
const icon = (name, size = 20) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

// ---------------------------------------------------------------- pictures

const out = new Map(); // dist-relative path -> Buffer | source path

// The Settings pictures carry a small "Free · Upgrade to Pro" line under the account name.
// The site is for the free download and does not mention Pro (BRIEF.md, rule 1), so that one
// line is painted over with the colour beside it. Remove this when the pictures are replaced.
const HIDE_LINE = { files: /^(settings-|icons\.|bloatware-removal\.)/, area: [80, 159, 174, 28] };

const sources = new Map(); // path -> { buffer, hash, width, height }
async function source(src) {
  if (!sources.has(src)) {
    sources.set(src, (async () => {
      let buffer = await readFile(src);
      const hash = createHash('sha1').update(buffer).digest('hex');
      if (HIDE_LINE.files.test(path.basename(src))) {
        const [left, top, width, height] = HIDE_LINE.area;
        const { data } = await sharp(buffer).extract({ left: left + width + 6, top: top + (height >> 1), width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
        const patch = { create: { width, height, channels: 3, background: { r: data[0], g: data[1], b: data[2] } } };
        buffer = await sharp(buffer).composite([{ input: patch, left, top }]).png().toBuffer();
      }
      const meta = await sharp(buffer).metadata();
      return { buffer, hash, width: meta.width, height: meta.height };
    })());
  }
  return sources.get(src);
}

async function render(src, { crop, width, format }) {
  const input = await source(src);
  const key = hashOf(input.hash, JSON.stringify(crop || 0), width, format, 'v4');
  const cached = path.join(CACHE, `${key}.${format}`);
  if (await exists(cached)) return readFile(cached);
  let img = sharp(input.buffer);
  if (crop) img = img.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
  img = img.resize({ width, withoutEnlargement: true });
  if (format === 'avif') img = img.avif({ quality: 52, effort: 3 });
  else if (format === 'webp') img = img.webp({ quality: 80, effort: 5 });
  else img = img.jpeg({ quality: 80, mozjpeg: true });
  const buf = await img.toBuffer();
  await mkdir(CACHE, { recursive: true });
  await writeFile(cached, buf);
  return buf;
}

/** Makes every size and format of one picture and returns what <picture> needs. */
async function picture(dir, { file, crop, name }, ladder = [480, 800, 1200, 1600]) {
  const src = path.join(ROOT, dir, file);
  const meta = await source(src);
  const w = crop ? crop[2] : meta.width;
  const h = crop ? crop[3] : meta.height;
  const base = name || file.replace(/\.\w+$/, '');
  let widths = ladder.filter((x) => x <= w);
  if (!widths.length || w > widths.at(-1) * 1.15) widths.push(Math.min(w, ladder.at(-1) * 1.25 | 0));
  const formats = AVIF ? ['avif', 'webp'] : ['webp'];
  const largest = widths.at(-1);
  const mid = widths.find((x) => x >= 1100) || largest;
  const jobs = [];
  const make = (width, format) => {
    const rel = `assets/img/${base}-${width}.${format}`;
    jobs.push(render(src, { crop, width, format }).then((buf) => out.set(rel, buf)));
    return rel;
  };
  const sets = {};
  for (const format of formats) sets[format] = widths.map((width) => ({ rel: make(width, format), width }));
  const jpgs = {};
  for (const width of new Set([mid, largest])) jpgs[width] = make(width, 'jpg');
  await Promise.all(jobs);
  return { sets, fallback: jpgs[mid], full: jpgs[largest], fullWidth: largest, width: w, height: h };
}

/** <picture> markup. `root` is the page's path back to the site's top folder. */
function pictureTag(pic, { alt, sizes, root, eager = false, cls = '' }) {
  const srcset = (list) => list.map((v) => `${root}${v.rel} ${v.width}w`).join(', ');
  const sources = Object.entries(pic.sets)
    .map(([fmt, list]) => `<source type="image/${fmt}" srcset="${srcset(list)}" sizes="${sizes}">`)
    .join('');
  const load = eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<picture>${sources}<img${cls ? ` class="${cls}"` : ''} src="${root}${pic.fallback}" width="${pic.width}" height="${pic.height}" alt="${esc(alt)}" ${load}></picture>`;
}

// Pictures used by the pages.
const pics = {};
const shots = new Set();
for (const f of features) for (const im of f.images) shots.add(im);
for (const im of copy.yours.images) shots.add(im);
await Promise.all([...shots].map(async (im) => { im.pic = await picture('screenshots', im); }));
pics.hero = await picture('screenshots', { file: 'desktop.jpg', name: 'desktop-hero' }, [640, 960, 1280, 1920, 2240]);
pics.obsidian = await picture('brand', { file: 'wallpaper-obsidian.jpg', name: 'obsidian' }, [900, 1600]);
for (const size of [48, 96, 192]) {
  out.set(`assets/img/mark-${size}.png`, await sharp(path.join(ROOT, 'brand', 'icon-512.png')).resize(size).png({ compressionLevel: 9, palette: size <= 96 }).toBuffer());
  out.set(`assets/img/mark-${size}.webp`, await sharp(path.join(ROOT, 'brand', 'icon-512.png')).resize(size).webp({ quality: 88 }).toBuffer());
}

// The live dock's icons, cut out of desktop.jpg.
const DOCK = ['files', 'search', 'cube', 'mail', 'text', 'terminal', 'activity', 'widgets', 'settings', '|', 'v', 's', 'd', 'g', '|', 'bin'];
for (const id of DOCK.filter((x) => x !== '|')) {
  out.set(`assets/img/dock-${id}.webp`, await sharp(path.join(ROOT, 'brand', 'dock', `${id}.png`)).webp({ quality: 88, alphaQuality: 95 }).toBuffer());
}

// ---------------------------------------------------------------- stylesheet and script

/** CSS that puts a wallpaper behind an element, in the best format the browser takes. */
function wallpaperCss(selector, pic) {
  const at = (width) => {
    const set = Object.entries(pic.sets).map(([fmt, list]) => `url(${list.find((v) => v.width === width).rel.replace('assets/', '')}) type("image/${fmt}")`);
    return `image-set(${set.join(', ')})`;
  };
  const [small, large] = [pic.sets.webp[0].width, pic.sets.webp[1].width];
  return `${selector}{background-image:url(${pic.fallback.replace('assets/', '')})}
@supports (background-image:image-set(url(a.webp) type("image/webp"))){${selector}{background-image:${at(large)}}
@media (max-width:700px){${selector}{background-image:${at(small)}}}}`;
}

const fontFace = (family, file, weight) => `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(fonts/${file}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`;
const css = [
  fontFace('Inter Variable', 'inter-latin-wght-normal.woff2', '100 900'),
  fontFace('Oxanium Variable', 'oxanium-latin-wght-normal.woff2', '200 800'),
  wallpaperCss('.wp-obsidian', pics.obsidian),
  await readFile(path.join(ROOT, 'src', 'styles.css'), 'utf8'),
].join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '')   // comments
  .replace(/\s*\n\s*/g, '')            // line breaks and indents
  .replace(/\s*([{};])\s*/g, '$1');     // space around braces and semicolons
const js = await readFile(path.join(ROOT, 'src', 'site.js'), 'utf8');
out.set('assets/site.css', Buffer.from(css));
out.set('assets/site.js', Buffer.from(js));
out.set('assets/fonts/inter-latin-wght-normal.woff2', path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'));
out.set('assets/fonts/oxanium-latin-wght-normal.woff2', path.join(ROOT, 'node_modules/@fontsource-variable/oxanium/files/oxanium-latin-wght-normal.woff2'));
const cssV = hashOf(css);
const jsV = hashOf(js);

// ---------------------------------------------------------------- shared page parts

const n = copy.nav;
const mark = (root, size, cls = '') =>
  `<picture><source type="image/webp" srcset="${root}assets/img/mark-${size}.webp, ${root}assets/img/mark-${size * 2}.webp 2x"><img class="${cls}" src="${root}assets/img/mark-${size}.png" width="${size}" height="${size}" alt=""></picture>`;

function head({ title, description, pathname, root, home, noindex }) {
  const url = SITE_URL + pathname;
  const preloadHero = home
    ? Object.entries(pics.hero.sets).slice(0, 1).map(([fmt, list]) => `<link rel="preload" as="image" type="image/${fmt}" imagesrcset="${list.map((v) => `${root}${v.rel} ${v.width}w`).join(', ')}" imagesizes="(min-width: 1240px) 1120px, 92vw" fetchpriority="high">`).join('')
    : '';
  const ld = home
    ? `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: version.name, softwareVersion: version.version,
        operatingSystem: 'Windows 10, Windows 11', applicationCategory: 'DesktopEnhancementApplication', description: copy.meta.description,
        downloadUrl: version.url, fileSize: version.size, url: SITE_URL, image: SITE_URL + 'social-card.jpg',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      })}</script>`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#10061f">
<meta name="color-scheme" content="dark">
<link rel="icon" href="${root}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${root}favicon-32.png">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
<link rel="manifest" href="${root}site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(version.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}social-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(copy.hero.imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE_URL}social-card.jpg">
<link rel="preload" href="${root}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preloadHero}
<link rel="stylesheet" href="${root}assets/site.css?v=${cssV}">
<script>(function(d){d.className+=' js';if(/Windows/.test(navigator.userAgent))d.className+=' is-windows'})(document.documentElement)</script>
<script src="${root}assets/site.js?v=${jsV}" defer onerror="document.documentElement.classList.remove('js')"></script>
${ld}
</head>`;
}

function navs({ root, home, current }) {
  const here = (id) => (current === id ? ' aria-current="page"' : '');
  const sec = (id) => (home ? `#${id}` : `${root}#${id}`);
  return `<a class="skip" href="#main">Skip to content</a>
<nav class="gnav" aria-label="Site">
  <div class="gnav__in">
    <a class="gnav__home" href="${root || './'}" aria-label="${esc(version.name)} home">${mark(root, 48, 'gnav__mark')}</a>
    <ul class="gnav__links">
      <li><a href="${root || './'}"${here('home')}>${n.overview}</a></li>
      <li><a href="${root}install/"${here('install')}>${n.install}</a></li>
      <li><a href="${root}changelog/"${here('changelog')}>${n.changelog}</a></li>
      <li><a href="${root}privacy/"${here('privacy')}>${n.privacy}</a></li>
      ${repoUrl ? `<li class="gnav__gh"><a href="${repoUrl}">${n.github}</a></li>` : ''}
    </ul>
  </div>
</nav>
<nav class="subnav" aria-label="${esc(version.name)}">
  <div class="subnav__in">
    <a class="subnav__name" href="${root || './'}">${esc(version.name)}</a>
    <ul class="subnav__links">
      <li><a href="${sec('features')}">${n.features}</a></li>
      <li><a href="${sec('yours')}">${n.yours}</a></li>
      <li><a href="${sec('safe')}">${n.safe}</a></li>
      <li><a href="${sec('questions')}">${n.questions}</a></li>
    </ul>
    <a class="btn btn--primary btn--sm" href="${sec('download')}">${n.download}</a>
  </div>
</nav>`;
}

function footer({ root }) {
  const col = (title, links) => `<div class="footer__col"><h2>${title}</h2><ul>${links.filter(Boolean).map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
  return `<footer class="footer">
  <div class="footer__in">
    <div class="footer__cols">
      ${col(version.name, [[n.overview, root || './'], [n.download, `${root}#download`], [n.install, `${root}install/`], [n.changelog, `${root}changelog/`], [n.privacy, `${root}privacy/`]])}
      ${col('On the home page', [[n.features, `${root}#features`], [n.yours, `${root}#yours`], [n.safe, `${root}#safe`], [n.questions, `${root}#questions`]])}
      ${repoUrl ? col('Project', [[`${n.github} repository`, repoUrl], [n.releases, `${repoUrl}/releases`], [n.issues, `${repoUrl}/issues`]]) : ''}
    </div>
    <div class="footer__release">
      <p><strong>${esc(version.name)} ${esc(version.version)}</strong> · ${esc(version.file)} · ${esc(version.size)}</p>
      <p class="footer__sha"><span>SHA-256</span> <code>${version.sha256}</code></p>
    </div>
    <p class="footer__legal">${esc(copy.footer.legal)}</p>
  </div>
</footer>`;
}

/** The download button with everything that has to stand next to it. `kind`: hero, final or page. */
function downloadBlock({ root, id, kind }) {
  const h = copy.hero;
  const p = copy.phone;
  const mail = `mailto:?subject=${encodeURIComponent(p.mailSubject)}&body=${encodeURIComponent(SITE_URL)}`;
  const second = kind === 'hero' ? `<a class="btn btn--ghost btn--hero" href="#what">${esc(h.more)}</a>` : '';
  const sum = kind === 'hero' ? '' : `
  <p class="dl__sum"><span>SHA-256</span> <code>${version.sha256}</code>
    <button class="chip js-only" type="button" data-copy="${version.sha256}" data-done="Copied" aria-label="Copy the SHA-256 checksum">${icon('copy', 13)}<span>Copy</span></button></p>`;
  return `<div class="dl" id="${id}">
  <div class="dl__desktop cta">
    <a class="btn btn--primary btn--hero" href="${version.url}">${esc(h.button)}</a>${second}
  </div>
  <div class="dl__phone">
    <p class="dl__phone-title">${esc(p.title)}</p>
    <div class="cta">
      <a class="btn btn--primary btn--hero" data-mail href="${mail}">${esc(p.email)}</a>
      <button class="btn btn--ghost btn--hero js-only" type="button" data-copy="${SITE_URL}" data-copy-page data-done="Copied"><span>${esc(p.copy)}</span></button>
    </div>
    <p class="fine">${esc(p.text)} <a href="${version.url}">${esc(p.anyway)}</a></p>
  </div>
  <p class="fine fine--lead">${esc(version.name)} ${esc(version.version)} · ${esc(version.size)} · ${esc(h.facts)}</p>
  <p class="fine">${esc(h.unsigned)} <a class="go" href="${kind === 'page' ? '#steps' : `${root}install/`}">${esc(h.unsignedLink)}</a></p>${sum}
</div>`;
}

const page = (opts, body) => `${head(opts)}
<body>
${navs(opts)}
<main id="main">
${body}
</main>
${footer(opts)}
</body>
</html>
`;

// ---------------------------------------------------------------- home

const SIZES_FULL = '(min-width: 1080px) 980px, 92vw';
/**
 * The silk ridges of VioletOS's wallpaper, redrawn as layers that drift past each other.
 * Each layer repeats after half its width, so sliding it by half is an endless loop.
 */
const RIDGES = [ // crest height, two waves [size, waves per repeat, shift], light, dark, edge, seconds, direction
  { y: 90, a: [58, 1, 0.6], b: [20, 2, 2.1], top: '#7b3c93', low: '#26103c', edge: '#d9a3ec', s: 95, d: 1 },
  { y: 158, a: [48, 1, 3.4], b: [18, 3, 0.4], top: '#5f2b8f', low: '#1d0b38', edge: '#b57fe6', s: 74, d: -1 },
  { y: 226, a: [50, 1, 1.9], b: [16, 2, 4.4], top: '#4f1c8f', low: '#1a0836', edge: '#a874ea', s: 60, d: 1 },
  { y: 306, a: [40, 1, 5.2], b: [14, 3, 1.2], top: '#371469', low: '#14062a', edge: '#8a58d2', s: 50, d: -1 },
  { y: 384, a: [30, 1, 0.2], b: [10, 2, 3.0], top: '#240d47', low: '#10061f', edge: '#683fa8', s: 42, d: 1 },
];
let ridgeSets = 0;
function ridges(cls = '') {
  const id = `r${ridgeSets++}`;
  const W = 1440, STEP = 60;
  const layer = (r, i) => {
    const w = (2 * Math.PI) / W;
    const f = (x) => r.y + r.a[0] * Math.sin(r.a[1] * w * x + r.a[2]) + r.b[0] * Math.sin(r.b[1] * w * x + r.b[2]);
    const g = (x) => r.a[0] * r.a[1] * w * Math.cos(r.a[1] * w * x + r.a[2]) + r.b[0] * r.b[1] * w * Math.cos(r.b[1] * w * x + r.b[2]);
    let crest = `M0 ${f(0).toFixed(1)}`;
    for (let x = 0; x < 2 * W; x += STEP) {
      const e = x + STEP, t = STEP / 3;
      crest += `C${x + t} ${(f(x) + g(x) * t).toFixed(1)} ${e - t} ${(f(e) - g(e) * t).toFixed(1)} ${e} ${f(e).toFixed(1)}`;
    }
    return `<svg class="ridge" style="--t:${r.s}s;--d:${r.d > 0 ? 'normal' : 'reverse'};--z:${i}" viewBox="0 0 ${2 * W} 520" preserveAspectRatio="none"><defs><linearGradient id="${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r.top}"/><stop offset=".62" stop-color="${r.low}"/></linearGradient></defs><path fill="url(#${id}${i})" d="${crest}V520H0Z"/><path fill="none" stroke="${r.edge}" stroke-opacity=".5" stroke-width="1.2" vector-effect="non-scaling-stroke" d="${crest}"/></svg>`;
  };
  return `<div class="silk ${cls}" aria-hidden="true">${RIDGES.map(layer).join('')}</div>`;
}

/** Live pieces of the desktop that stand in for a screenshot. Without JavaScript they simply stand still. */
const demos = {
  island: (alt) => `<div class="stage stage--top" data-live>
    <div class="stage__bar" aria-hidden="true"><span>${esc(version.name)}</span><span>7:20 AM</span></div>
    <div class="island is-open" data-island role="img" aria-label="${esc(alt)}">
      <div class="island__in" aria-hidden="true">
        <span class="island__cover"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="17" r="3"/><path d="M12 17V5l4.5 3.4"/></svg></span>
        <span class="island__title">Midnight Bloom</span>
        <span class="island__eq"><i></i><i></i><i></i><i></i></span>
        <span class="island__more">
          <span class="island__by">Aurora Static</span>
          <span class="island__line"><i data-bar></i></span>
          <span class="island__time"><span data-at>1:10</span><span data-left>-2:23</span></span>
          <span class="island__ctl"><svg viewBox="0 0 24 24"><path d="M19 5.5v13L9 12zM6 5.5v13" /></svg><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4.4"/></svg><svg viewBox="0 0 24 24"><path d="M5 5.5v13L15 12zM18 5.5v13"/></svg></span>
          <span class="island__timer"><b>Timer</b><i>1m</i><i>5m</i><i>10m</i><i>25m</i><i>45m</i></span>
        </span>
      </div>
    </div>
  </div>`,
  dock: (alt, root) => `<div class="stage stage--bottom" data-live>
    ${ridges('silk--stage')}
    <div class="dock" data-dock role="img" aria-label="${esc(alt)}">
      ${DOCK.map((id) => (id === '|' ? '<span class="dock__gap"></span>' : `<span class="dock__app${/^[vsdg]$/.test(id) ? ' dock__app--run' : ''}"><img src="${root}assets/img/dock-${id}.webp" width="92" height="92" alt="" loading="lazy" decoding="async"></span>`)).join('')}
    </div>
  </div>`,
};

/** A sentence whose words light up as it is scrolled into view. */
const lit = (text) => {
  const words = text.split(' ');
  return words.map((w, i) => `<span class="lit" style="--w:${(i / words.length).toFixed(3)}">${esc(w)}</span>`).join(' ');
};

const SIZES_HALF = '(min-width: 1280px) 500px, (min-width: 834px) 40vw, 82vw';

/** One picture. Clicking it opens the picture viewer, which also holds the feature's other pictures. */
function shot(images, { root, sizes = SIZES_FULL, index = 0 }) {
  const im = images[index];
  const full = (x) => ({ src: root + x.pic.full, w: x.pic.fullWidth, h: Math.round((x.pic.fullWidth * x.pic.height) / x.pic.width), alt: x.alt });
  const set = images.length > 1 ? ` data-set="${esc(JSON.stringify(images.map(full)))}" data-index="${index}"` : '';
  const me = full(im);
  return `<a class="shot" href="${me.src}" data-zoom data-w="${me.w}" data-h="${me.h}"${set}${im.max ? ` style="max-width:${im.max}px"` : ''}>${pictureTag(im.pic, { alt: im.alt, sizes, root })}</a>`;
}

/** A text link that opens a feature's screenshots, for features shown as a live piece. */
function shotLink(images, root) {
  const set = images.map((x) => ({ src: root + x.pic.full, w: x.pic.fullWidth, h: Math.round((x.pic.fullWidth * x.pic.height) / x.pic.width), alt: x.alt }));
  return `<a href="${set[0].src}" data-zoom data-set="${esc(JSON.stringify(set))}">${esc(copy.demo.link)}</a>`;
}

/** The longer text, behind "Learn more", when it says more than the one line above it. */
function more(f, root) {
  if (f.body.join(' ').length < f.summary.length * 1.35) return '';
  return `<details class="more"><summary><span>${esc(copy.learnMore)}<span class="visually-hidden"> about ${esc(f.title)}</span></span></summary><div class="more__body">${f.body.map((p) => `<p>${md(p, root)}</p>`).join('')}</div></details>`;
}

function fullTile(f, surface, root) {
  const apps = f.apps ? `
  <details class="more more--wide reveal"><summary><span>${esc(copy.allApps.replace('{count}', f.apps.length))}</span></summary>
    <ul class="apps">
      ${f.apps.map((a) => `<li><h4>${esc(a.name)}</h4><p>${md(a.extra, root)}</p></li>`).join('\n      ')}
    </ul>
  </details>` : '';
  return `<section class="tile tile--${surface}" id="${f.id}" aria-labelledby="${f.id}-h">
  <div class="tile__head reveal">
    <h3 class="display" id="${f.id}-h">${esc(f.title)}</h3>
    <p class="lead">${md(f.summary, root)}</p>
    ${f.apps ? '' : more(f, root)}
  </div>${apps}
  <div class="tile__media reveal">${f.demo ? `${demos[f.demo](f.images[0].alt, root)}
    <p class="fine stage__note">${esc(copy.demo[f.demo])} ${shotLink(f.images, root)}</p>` : shot(f.images, { root })}</div>
</section>`;
}

function halfTile(f, root) {
  return `<article class="mini reveal" id="${f.id}" aria-labelledby="${f.id}-h">
    <div class="mini__head">
      <h3 id="${f.id}-h">${esc(f.title)}</h3>
      <p>${md(f.summary, root)}</p>
      ${more(f, root)}
    </div>
    <div class="mini__media">${shot(f.images, { root, sizes: SIZES_HALF })}</div>
  </article>`;
}

/** Full tiles alternate two depths of violet; runs of half tiles sit two by two on a lighter one. */
function featureTiles(root) {
  const html = [];
  let dark = true;
  for (let i = 0; i < features.length; i++) {
    const f = features[i];
    if (f.size === 'half') {
      const run = [];
      while (features[i] && features[i].size === 'half') run.push(features[i++]);
      i--;
      html.push(`<div class="tile tile--parchment tile--grid">\n  <div class="duo">\n    ${run.map((x) => halfTile(x, root)).join('\n    ')}\n  </div>\n</div>`);
      dark = false; // the tile after a grid is the lighter of the two
      continue;
    }
    const surface = f.obsidianLook ? 'obsidian wp-obsidian' : dark ? 'dark' : 'light';
    html.push(fullTile(f, surface, root));
    dark = f.obsidianLook ? false : !dark;
  }
  return html.join('\n\n');
}

function home() {
  const root = '';
  const h = copy.hero;
  const body = `
<section class="tile hero" aria-labelledby="hero-h">
  ${ridges('silk--hero')}
  <div class="tile__head">
    <span class="hero__cube">${mark(root, 96, 'hero__mark')}</span>
    <h1 class="hero__h" id="hero-h" aria-label="${esc(version.name)}">${[...version.name].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${esc(c)}</span>`).join('')}</h1>
    <p class="hero__tag">${esc(h.headline)}</p>
    ${downloadBlock({ root, id: 'get', kind: 'hero' })}
  </div>
  <div class="tile__media hero__shot">
    <div class="shot shot--still">${pictureTag(pics.hero, { alt: h.imageAlt, sizes: '(min-width: 1240px) 1120px, 92vw', root, eager: true })}</div>
  </div>
  <button class="motion js-only" type="button" data-motion aria-label="${esc(copy.demo.pause)}" data-play="${esc(copy.demo.play)}" data-pause="${esc(copy.demo.pause)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path class="motion__pause" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/><path class="motion__play" d="M8 5v14l11-7z"/></svg></button>
</section>

<section class="tile tile--parchment" id="what" aria-labelledby="what-h">
  <h2 class="visually-hidden" id="what-h">${esc(copy.what.title)}</h2>
  <p class="statement">${lit(h.lead)}</p>
  <ul class="trio">
    ${copy.what.items.map((it) => `<li class="reveal"><h3>${esc(it.title)}</h3><p>${md(it.text, root)}</p></li>`).join('\n    ')}
  </ul>
</section>

<div id="features">
<h2 class="visually-hidden">${esc(copy.featuresTitle)}</h2>
${featureTiles(root)}
</div>

<section class="tile tile--dark" id="yours" aria-labelledby="yours-h">
  <div class="tile__head reveal">
    <h2 class="display" id="yours-h">${esc(copy.yours.title)}</h2>
    ${copy.yours.body.map((p, i) => `<p class="${i ? 'lead lead--small' : 'lead'}">${md(p, root)}</p>`).join('\n    ')}
  </div>
  <div class="tile__media reveal">${shot(copy.yours.images, { root })}</div>
</section>

<section class="tile tile--parchment" id="light" aria-labelledby="light-h">
  <div class="tile__head reveal">
    <h2 class="display" id="light-h">${esc(copy.light.title)}</h2>
  </div>
  <ul class="facts">
    ${copy.light.items.map((it) => `<li class="card reveal"><h3>${esc(fill(it.title))}</h3><p>${md(it.text, root)}</p></li>`).join('\n    ')}
  </ul>
</section>

<section class="tile tile--light" id="safe" aria-labelledby="safe-h">
  <div class="tile__head reveal">
    <h2 class="display" id="safe-h">${esc(copy.safe.title)}</h2>
    <p class="escape" aria-label="${esc(copy.safe.shortcut.split('+').join(' plus '))}">${copy.safe.shortcut.split('+').map((k) => `<kbd>${k}</kbd>`).join('<span aria-hidden="true">+</span>')}</p>
    <p class="lead"><strong>${esc(copy.safe.lead.title)}</strong> ${md(copy.safe.lead.text, root)}</p>
  </div>
  <ul class="assure">
    ${copy.safe.items.map((it) => `<li class="reveal"><p><strong>${esc(it.title)}</strong> ${md(it.text, root)}</p></li>`).join('\n    ')}
  </ul>
</section>

<section class="tile tile--parchment" id="questions" aria-labelledby="questions-h">
  <div class="tile__head">
    <h2 class="display" id="questions-h">${esc(copy.faqTitle)}</h2>
  </div>
  <div class="faq">
    ${faq.map((x) => `<details><summary><span>${esc(x.q)}</span>${icon('plus', 20)}</summary><div class="faq__a"><p>${md(x.a, root)}</p></div></details>`).join('\n    ')}
  </div>
</section>

<section class="tile tile--download" id="download" aria-labelledby="download-h">
  ${ridges('silk--end')}
  <div class="tile__head">
    ${mark(root, 96, 'download__mark')}
    <h2 class="hero__h hero__h--small" id="download-h">${esc(copy.download.title)}</h2>
    ${downloadBlock({ root, id: 'get-again', kind: 'final' })}
    <p class="fine">${esc(copy.hero.installsAs[0].toUpperCase() + copy.hero.installsAs.slice(1))}. ${esc(copy.download.requires)}</p>
  </div>
</section>`;
  return page({ title: copy.meta.title, description: copy.meta.description, pathname: '', root, home: true, current: 'home' }, body);
}

// ---------------------------------------------------------------- other pages

const pageHead = (title, lead, extra = '') => `<section class="tile tile--parchment tile--head">
  <div class="tile__head">
    <h1 class="hero__h hero__h--small">${esc(title)}</h1>
    <p class="hero__tag">${esc(lead)}</p>
    ${extra}
  </div>
</section>`;

function install() {
  const root = '../';
  const c = copy.install;
  const s = c.smartscreen;
  const win = (second) => `<div class="ss__win">
        <p class="ss__h">${esc(s.heading)}</p>
        <p class="ss__p">${esc(s.text)}</p>
        ${second
          ? `<p class="ss__p ss__meta">${esc(s.app)} ${esc(version.file)}<br>${esc(s.publisher)} ${esc(s.unknown)}</p>`
          : `<p class="ss__p"><span class="ss__link ss__mark">${esc(s.more)}</span></p>`}
        <p class="ss__btns">${second ? `<span class="ss__btn ss__mark">${esc(s.run)}</span>` : ''}<span class="ss__btn">${esc(s.dont)}</span></p>
        <span class="ss__n" aria-hidden="true">${second ? 2 : 1}</span>
      </div>`;
  const body = `${pageHead(c.title, c.lead, downloadBlock({ root, id: 'get', kind: 'page' }))}
<section class="tile tile--light" id="steps">
  <div class="prose">
    <ol class="steps">
      ${c.steps.map((st, i) => `<li><h2>${esc(st.title)}</h2><p>${md(st.text, root)}</p>${i === 1 ? `
      <figure class="ss">
        <div class="ss__pair">
      ${win(false)}
      ${win(true)}
        </div>
        <figcaption>${md(s.caption, root)}</figcaption>
      </figure>` : ''}</li>`).join('\n      ')}
    </ol>
    ${c.sections.map((sec) => `<section id="${sec.id}" class="prose__sec">
      <h2>${esc(sec.title)}</h2>
      ${sec.body.map((p) => `<p>${md(p, root)}</p>`).join('')}
      ${sec.command ? `<div class="code"><code>${esc(fill(sec.command))}</code><button class="chip js-only" type="button" data-copy="${esc(fill(sec.command))}" data-done="Copied">${icon('copy', 13)}<span>Copy</span></button></div>` : ''}
      ${sec.hash ? `<p class="hash"><span>SHA-256 of ${esc(version.file)}</span><code>${version.sha256}</code></p>` : ''}
    </section>`).join('\n    ')}
  </div>
</section>`;
  return page({ title: `${c.title} · ${version.name}`, description: c.description, pathname: 'install/', root, current: 'install' }, body);
}

function changelogPage() {
  const root = '../';
  const c = copy.changelog;
  const body = `${pageHead(c.title, c.lead)}
<section class="tile tile--light">
  <div class="prose prose--wide">
    <ol class="log" reversed>
      ${changelog.map((v, i) => `<li class="log__v" id="v${v.version}">
        <div class="log__meta">
          <h2>${esc(v.version)}</h2>
          ${v.date ? `<time datetime="${v.date}">${date(v.date)}</time>` : ''}
          ${i === 0 ? `<span class="tag">${esc(c.latest)}</span>` : ''}
        </div>
        <ul>${v.changes.map((x) => `<li>${md(x, root)}</li>`).join('')}</ul>
      </li>`).join('\n      ')}
    </ol>
  </div>
</section>`;
  return page({ title: `${c.title} · ${version.name}`, description: c.description, pathname: 'changelog/', root, current: 'changelog' }, body);
}

function privacy() {
  const root = '../';
  const c = copy.privacy;
  const body = `${pageHead(c.title, c.lead)}
<section class="tile tile--light">
  <div class="prose">
    ${c.sections.map((sec) => `<section class="prose__sec">
      <h2>${esc(sec.title)}</h2>
      ${sec.body.map((p) => `<p>${md(p, root)}</p>`).join('')}
      ${sec.list ? `<ul>${sec.list.map((x) => `<li>${md(x, root)}</li>`).join('')}</ul>` : ''}
      ${(sec.after || []).map((p) => `<p>${md(p, root)}</p>`).join('')}
    </section>`).join('\n    ')}
  </div>
</section>`;
  return page({ title: `${c.title} · ${version.name}`, description: c.description, pathname: 'privacy/', root, current: 'privacy' }, body);
}

function notFound() {
  const root = BASE; // served for any missing address, so its links cannot be relative
  const c = copy.notFound;
  const body = `<section class="tile tile--parchment tile--head tile--404">
  <div class="tile__head">
    ${mark(root, 96, 'download__mark')}
    <h1 class="hero__h hero__h--small">${esc(c.title)}</h1>
    <p class="hero__tag">${esc(c.text)}</p>
    <p class="cta"><a class="btn btn--primary btn--hero" href="${root}">${esc(c.home)}</a></p>
  </div>
</section>`;
  return page({ title: `${c.title} · ${version.name}`, description: c.text, pathname: '404.html', root, noindex: true }, body);
}

// ---------------------------------------------------------------- write dist/

out.set('index.html', Buffer.from(home()));
out.set('install/index.html', Buffer.from(install()));
out.set('changelog/index.html', Buffer.from(changelogPage()));
out.set('privacy/index.html', Buffer.from(privacy()));
out.set('404.html', Buffer.from(notFound()));
// Installed copies of Violet ask for this file; the pages above are about content/version.json.
const update = await json('update.json');
out.set('version.json', Buffer.from(JSON.stringify({ ...update, note: undefined }, null, 2)));
// The page behind the code in Violet's Phone app, and the app it gives to Android phones.
for (const f of await readdir('link')) if (!f.endsWith('.md')) out.set(`link/${f}`, `link/${f}`);
out.set('.nojekyll', Buffer.from(''));
out.set('robots.txt', Buffer.from(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`));
out.set('sitemap.xml', Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'install/', 'changelog/', 'privacy/'].map((p) => `  <url><loc>${SITE_URL}${p}</loc>${version.date ? `<lastmod>${version.date}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`));
out.set('site.webmanifest', Buffer.from(JSON.stringify({
  name: version.name, short_name: version.name, start_url: BASE, display: 'browser', background_color: '#10061f', theme_color: '#10061f',
  icons: [{ src: 'icon-256.png', sizes: '256x256', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2)));
for (const f of ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png', 'icon-256.png', 'icon-512.png', 'social-card.jpg']) {
  out.set(f, path.join(ROOT, 'brand', f));
}

if (process.env.EXPLICIT_INDEX) {
  for (const [rel, data] of out) {
    if (!rel.endsWith('.html')) continue;
    out.set(rel, Buffer.from(String(data).replace(/href="((?:\.\.\/|\.\/)?(?:install\/|changelog\/|privacy\/)?)(#[\w-]+)?"/g,
      (m, dir, hash = '') => (dir ? `href="${dir === './' ? '' : dir}index.html${hash}"` : m))));
  }
}

await rm(DIST, { recursive: true, force: true });
let bytes = 0;
for (const [rel, data] of out) {
  const to = path.join(DIST, rel);
  await mkdir(path.dirname(to), { recursive: true });
  if (typeof data === 'string') await cp(data, to);
  else await writeFile(to, data);
  bytes += typeof data === 'string' ? (await readFile(data)).length : data.length;
}
console.log(`Built ${out.size} files (${(bytes / 1048576).toFixed(1)} MB) into ${path.relative(ROOT, DIST) || '.'}/`);
console.log(`  ${version.name} ${version.version} · ${version.file} · ${version.size}`);
console.log(`  address: ${SITE_URL}   base path: ${BASE}`);
