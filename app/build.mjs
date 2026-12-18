// Build single self-contained HTML files (modules bundled, CSS inlined, song JSON embedded):
//   dist/jazzhands.html  — LOCAL build, includes your chart photo (git-ignored, for your own use)
//   ../index.html        — PUBLIC build for GitHub Pages, NO chart photo (the photo is from a copyrighted book)
//   npm i -D esbuild   (once)   then:   node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p));
const SONG = 'songs/all-the-things-you-are.json';

async function make(withPhoto) {
  const song = JSON.parse(read(SONG).toString('utf8'));
  if (withPhoto && song.image) song.image = 'data:image/jpeg;base64,' + read(song.image).toString('base64');
  else song.image = '';
  const embedded = JSON.stringify(song);
  const embedSong = {
    name: 'embed-song',
    setup(b) {
      b.onLoad({ filter: /src[\\/]app\.js$/ }, (args) => {
        let src = readFileSync(args.path, 'utf8');
        const needle = `fetch('${SONG}')`;
        if (!src.includes(needle)) throw new Error('build: could not find ' + needle + ' in app.js');
        src = src.replace(needle, `Promise.resolve({ json: () => Promise.resolve(${embedded}) })`);
        return { contents: src, loader: 'js', resolveDir: dirname(args.path) };
      });
    },
  };
  const out = await build({ entryPoints: [join(root, 'src/app.js')], bundle: true, write: false, format: 'esm', target: 'es2022', minify: true, plugins: [embedSong] });
  const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  let html = read('index.html').toString('utf8');
  // self-host the fonts for real: a single-file build opened via file:// (or served from a sub-path on GitHub
  // Pages) can't resolve a relative fonts/ url, so embed each woff2 as a base64 data URI in the inlined CSS.
  let css = read('style.css').toString('utf8');
  css = css.replace(/url\("fonts\/([^"]+\.woff2)"\)/g, (m, file) => `url("data:font/woff2;base64,${read('fonts/' + file).toString('base64')}")`);
  html = html.replace(/<link[^>]*href="style\.css"[^>]*>/, () => `<style>\n${css}\n</style>`);
  html = html.replace(/<script[^>]*src="src\/app\.js"[^>]*><\/script>/, () => `<script type="module">\n${js}\n</script>`);
  if (!html.includes('<style>') || !html.includes('type="module">')) throw new Error('build: index.html placeholders not found');
  return html;
}

mkdirSync(join(root, 'dist'), { recursive: true });
const local = await make(true), pub = await make(false);
writeFileSync(join(root, 'dist/jazzhands.html'), local);
writeFileSync(join(root, '..', 'index.html'), pub);
console.log('local  dist/jazzhands.html', (local.length / 1024).toFixed(0) + ' KB (with photo)');
console.log('public ../index.html      ', (pub.length / 1024).toFixed(0) + ' KB (no photo)');
