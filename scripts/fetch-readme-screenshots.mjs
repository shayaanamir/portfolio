/**
 * Collects the screenshots from each project's GitHub README and writes them to
 * app/data/readme-screenshots.json, which app/data/portfolio.ts reads.
 *
 * Runs before `npm run dev` and `npm run build`; run it by hand with `npm run screenshots`.
 * A project is fetched when it has a GitHub `link` and no `screenshots` of its own in portfolio.ts.
 * If a README cannot be fetched (offline, rate limit), the screenshots saved last time are kept.
 *
 * Each screenshot is downloaded, scaled down and saved as WebP in public/screenshots (gitignored),
 * so the site serves small images itself instead of full-size PNGs from GitHub. An image that
 * cannot be downloaded keeps its GitHub address.
 */
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('..', import.meta.url);
const DATA_FILE = fileURLToPath(new URL('app/data/portfolio.ts', root));
const OUT_FILE = fileURLToPath(new URL('app/data/readme-screenshots.json', root));
const IMAGE_DIR = fileURLToPath(new URL('public/screenshots/', root));
/** Wide enough for the lightbox on a 1080p screen; the billboards show them smaller. */
const MAX_WIDTH = 1600;

/** Images in a README that are not screenshots. */
const SKIP_HOSTS = ['img.shields.io', 'badge.fury.io', 'badgen.net', 'github.com/actions', 'codecov.io', 'skillicons.dev'];
const SKIP_WORDS = /\b(logo|icon|badge|banner|avatar)\b/i;
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif)(\?|#|$)/i;

/** Project id → GitHub repo, read from the source so this needs no TypeScript tooling. */
async function readProjects() {
    const source = await readFile(DATA_FILE, 'utf8');
    const projects = [];
    // Each project object starts with `id: '...'`; read its fields up to the next project.
    const blocks = source.split(/\n\s*\{\s*\n\s*id:\s*/).slice(1);
    for (const block of blocks) {
        const id = block.match(/^'([^']+)'/)?.[1];
        const repo = block.match(/link:\s*'https:\/\/github\.com\/([^/'\s]+\/[^/'\s#?]+)/)?.[1];
        // `screenshots: [ {` means the screenshots are listed by hand, so leave them alone.
        const manual = /screenshots:\s*\[\s*\{/.test(block);
        if (id && repo && !manual) projects.push({ id, repo: repo.replace(/\.git$/, '') });
    }
    return projects;
}

function titleFromFile(src) {
    const name = decodeURIComponent(src.split(/[?#]/)[0].split('/').pop() ?? '').replace(IMAGE_EXT, '').replace(/\.[a-z0-9]+$/i, '');
    if (!name || /^[0-9a-f-]{20,}$/i.test(name) || /^image$/i.test(name)) return '';
    return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Every image in the README, in order: Markdown `![alt](src)` and HTML `<img>`. */
function findImages(markdown) {
    const found = [];
    const md = /!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
    const html = /<img\b[^>]*>/gi;
    for (const m of markdown.matchAll(md)) found.push({ at: m.index, alt: m[1], src: m[2] });
    for (const m of markdown.matchAll(html)) {
        const src = m[0].match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
        const alt = m[0].match(/\salt\s*=\s*["']([^"']*)["']/i)?.[1] ?? '';
        if (src) found.push({ at: m.index, alt, src });
    }
    return found.sort((a, b) => a.at - b.at);
}

function isScreenshot({ alt, src }) {
    if (SKIP_HOSTS.some((h) => src.includes(h))) return false;
    if (SKIP_WORDS.test(alt) || SKIP_WORDS.test(src.split('/').pop() ?? '')) return false;
    if (/\.svg(\?|#|$)/i.test(src)) return false;
    // GitHub's drag-and-drop uploads have no extension.
    return IMAGE_EXT.test(src) || src.includes('github.com/user-attachments/') || src.includes('user-images.githubusercontent.com');
}

async function fetchScreenshots({ id, repo }) {
    const base = `https://raw.githubusercontent.com/${repo}/HEAD/`;
    const res = await fetch(`${base}README.md`);
    if (!res.ok) throw new Error(`README.md: HTTP ${res.status}`);
    const markdown = await res.text();
    const seen = new Set();
    const shots = [];
    for (const image of findImages(markdown)) {
        if (!isScreenshot(image)) continue;
        // Relative paths point into the repo; GitHub blob links need their raw form to load in an <img>.
        let src = new URL(image.src, base).href.replace(
            /^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\/(.+)$/,
            'https://raw.githubusercontent.com/$1/$2',
        );
        if (seen.has(src)) continue;
        seen.add(src);
        const label = image.alt.trim() && !/^image$/i.test(image.alt.trim()) ? image.alt.trim() : titleFromFile(src);
        shots.push({ src, alt: label ? label : `${id} screenshot ${shots.length + 1}` });
    }
    return shots;
}

/**
 * Save one screenshot as WebP in public/screenshots and return its local path. The file is
 * named after the image's address, so an image already saved is not downloaded again.
 */
async function localize(projectId, source) {
    const name = `${projectId}-${createHash('sha1').update(source).digest('hex').slice(0, 12)}.webp`;
    const file = IMAGE_DIR + name;
    const exists = await access(file).then(() => true, () => false);
    if (!exists) {
        const res = await fetch(source);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const input = Buffer.from(await res.arrayBuffer());
        // First frame only: an animated GIF becomes a still, as it is shown in a gallery
        await sharp(input).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
    }
    return `/screenshots/${name}`;
}

const previous = JSON.parse(await readFile(OUT_FILE, 'utf8').catch(() => '{}'));
await mkdir(IMAGE_DIR, { recursive: true });
const result = {};
for (const project of await readProjects()) {
    let shots;
    try {
        shots = await fetchScreenshots(project);
        console.log(`[screenshots] ${project.id}: ${shots.length} from ${project.repo}`);
    } catch (err) {
        // `source` is the GitHub address; the local copy may be missing on a fresh checkout
        shots = (previous[project.id] ?? []).map(({ source, src, alt }) => ({ src: source ?? src, alt }));
        console.warn(`[screenshots] ${project.id}: kept ${shots.length} saved (${err.message})`);
    }
    result[project.id] = await Promise.all(
        shots.map(async ({ src: source, alt }) => {
            try {
                return { src: await localize(project.id, source), alt, source };
            } catch (err) {
                console.warn(`[screenshots] ${project.id}: using GitHub copy of ${source} (${err.message})`);
                return { src: source, alt, source };
            }
        }),
    );
}
await writeFile(OUT_FILE, JSON.stringify(result, null, 4) + '\n');
