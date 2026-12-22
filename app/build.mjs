// Builds four self-contained pages (scripts, styles and fonts inside each file):
//   ../index.html, ../melody/index.html        PUBLIC, for GitHub Pages: no chart photo and no melody notes
//   dist/jazzhands.html, dist/melody.html      LOCAL (git-ignored): with your photo and your melody; open by double-click
// Once: npm ci    Then: node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)), read = (p) => readFileSync(join(root, p)), text = (p) => read(p).toString('utf8');
const SONG = 'songs/all-the-things-you-are.json';
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('build: could not find ' + a); return s.replace(a, () => b); };

/** `dir` is the page's folder inside app/, `entry` its script, `links` its links to the other page in the built layout. */
async function make({ dir, entry, script, song, local, links }) {
  const data = JSON.parse(text(SONG));
  data.image = local && data.image ? 'data:image/jpeg;base64,' + read(data.image).toString('base64') : '';
  const embed = { name: 'embed', setup(b) { b.onLoad({ filter: new RegExp(entry.split('/').pop().replace('.', '\\.') + '$') }, (args) => ({ contents: swap(readFileSync(args.path, 'utf8'), song, `Promise.resolve({ json: () => Promise.resolve(${JSON.stringify(data)}) })`), loader: 'js', resolveDir: dirname(args.path) })); } };
  const out = await build({ entryPoints: [join(root, entry)], bundle: true, write: false, format: 'esm', target: 'es2022', minify: true, plugins: [embed] });
  let html = text(join(dir, 'index.html'));
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">\n/g, (m, href) => { const f = join(dir, href); return `<style>\n${text(f).replace(/url\("([^"]+\.woff2)"\)/g, (x, u) => `url("data:font/woff2;base64,${read(join(dirname(f), u)).toString('base64')}")`)}\n</style>\n`; });
  html = swap(html, `<script type="module" src="${script}"></script>`, `${local}<script type="module">\n${out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}\n</script>`);
  for (const [a, b] of links) html = html.replaceAll(`href="${a}"`, `href="${b}"`);
  if (/<link rel="stylesheet"|src="(?!data:)[^"]+\.js"/.test(html)) throw new Error('build: something was not embedded in ' + dir);
  return html;
}
const inline = (name, file) => (existsSync(join(root, file)) ? `<script>globalThis.${name} = ${text(file).replace(/<\//g, '<\\/')};</script>\n` : ' ');
const practice = { dir: '.', entry: 'src/app.js', script: 'src/app.js', song: `fetch('${SONG}')` }, melody = { dir: 'melody', entry: 'melody/page.js', script: 'page.js', song: "fetch('../' + SONG)" };
const write = (p, html) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), html); console.log(p.padEnd(26), (html.length / 1024).toFixed(0) + ' KB'); };
write('../index.html', await make({ ...practice, local: '', links: [] }));
write('../melody/index.html', await make({ ...melody, local: '', links: [] }));
write('dist/jazzhands.html', await make({ ...practice, local: inline('MJH_MELODY', 'melody/local/melody.json'), links: [['melody/index.html', 'melody.html']] }));
write('dist/melody.html', await make({ ...melody, local: inline('MJH_SEED', 'melody/local/review-seed.json'), links: [['../index.html', 'jazzhands.html']] }));
