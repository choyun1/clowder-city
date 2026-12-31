// Builds the game into one self-contained page, dist/clowder-city.html.
//
//   npm run build              write the page
//   npm run build -- --check   fail if the page does not match src/ and vendor/
//
// esbuild joins the modules; the page template and the style sheet are put
// around the result. Only the lettering (Google Fonts) loads from outside,
// and the page works without it.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'),
  out = join(root, 'dist', 'clowder-city.html'),
  source = name => readFileSync(join(root, 'src', name), 'utf8');

const bundle = await esbuild.build({
  entryPoints: [join(root, 'src', 'main.js')],
  absWorkingDir: root,
  bundle: true,
  format: 'iife',
  charset: 'utf8',
  write: false,
  legalComments: 'none',
  loader: { '.mp3': 'base64' }, // the recordings go into the page as text
});
const { commit } = JSON.parse(
  readFileSync(join(root, 'vendor/cat-colony-sim/VERSION.json'), 'utf8'),
);
const page = source('index.template.html')
  .replace('/* @include styles.css */', () => source('styles.css').trim())
  .replace(
    '// @include script',
    () =>
      `// Includes cat-colony-sim (MIT, Adrian Cho) at commit ${commit.slice(0, 7)}.\n` +
      bundle.outputFiles[0].text.replaceAll('</script', '<\\/script').trim(),
  );

if (process.argv.includes('--check')) {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== page) {
    console.error('dist/clowder-city.html is out of date: run npm run build and commit it');
    process.exit(1);
  }
  console.log('dist/clowder-city.html is up to date');
} else {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page);
  console.log(`wrote dist/clowder-city.html (${Math.round(page.length / 1024)} KB)`);
}
