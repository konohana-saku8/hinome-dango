import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const result = await build({
  entryPoints: ['demo.js'], bundle: true, minify: true, write: false,
  target: 'es2022', legalComments: 'inline'
});
const html = await readFile('index.html', 'utf8');
const license = await readFile('THREE-LICENSE.txt', 'utf8');
const marker = '<script type="module" src="./demo.js"></script>';
if (!html.includes(marker)) throw Error('Missing demo entry point');
await mkdir('dist', { recursive: true });
await writeFile('dist/hinome-dango.html', html.replace(marker, () =>
  '<!-- Three.js\n' + license + '-->\n<script>' + result.outputFiles[0].text + '</script>'
));
