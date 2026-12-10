// Builds the browser app into packages/app/dist. With --serve, also serves it on localhost
// together with the design pictures (for the gallery's side-by-side view).
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const dist = join(here, 'dist');
const designs = join(here, '..', '..', 'docs', 'design');

const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dustline</title>
<style>
  html, body { margin: 0; height: 100%; background: #2b1b12; color: #f4e4c1; font: 14px/1.3 Georgia, serif; }
  body { display: flex; }
  #list { flex: 0 0 170px; display: flex; flex-direction: column; gap: 2px; padding: 10px; overflow: auto; }
  #list button { all: unset; cursor: pointer; padding: 6px 8px; border-radius: 3px; }
  #list button:hover { background: #4a3020; }
  #list button.on { background: #2ba79c; color: #fff; }
  #views { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 10px; }
  #stage svg, #design { display: block; width: 100%; height: auto; max-height: calc(100vh - 20px); object-fit: contain; }
  #design:not([hidden]) ~ #stage svg, #design:not([hidden]) { max-height: calc(50vh - 14px); }
</style>
<nav id="list"></nav>
<main id="views"><img id="design" alt="design" hidden><div id="stage"></div></main>
<script type="module" src="app.js"></script>
</html>
`;

mkdirSync(dist, { recursive: true });
await build({ entryPoints: [join(here, 'src', 'main.ts')], bundle: true, format: 'esm', target: 'es2022', outfile: join(dist, 'app.js'), logLevel: 'info' });
writeFileSync(join(dist, 'index.html'), page);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
  const port = Number(process.env.PORT ?? 5173);
  createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = path.startsWith('/design/') ? join(designs, path.slice(8)) : join(dist, path === '/' ? 'index.html' : path);
    if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log(`Dustline screen gallery: http://localhost:${port}`));
}
