// Turns an SVG file into a PNG with headless Google Chrome. Used only to look at drawings.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = [
  process.env.CHROME_PATH ?? '',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

export function chromePath(): string | null {
  return CHROME.find((p) => existsSync(p)) ?? null;
}

/** Renders the SVG text to `pngPath` at the given pixel size. */
export function shoot(svg: string, pngPath: string, width: number, height: number): void {
  const chrome = chromePath();
  if (!chrome) throw new Error('Google Chrome was not found; set CHROME_PATH');
  const dir = mkdtempSync(join(tmpdir(), 'dustline-'));
  const html = join(dir, 'page.html');
  const sized = svg.replace(/width="\d+" height="\d+"/, `width="${width}" height="${height}"`);
  writeFileSync(html, `<!doctype html><html><body style="margin:0;background:#000;overflow:hidden">${sized}</body></html>`);
  try {
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      `--window-size=${width},${height}`, `--user-data-dir=${join(dir, 'profile')}`,
      `--screenshot=${resolve(pngPath)}`, `file://${html}`], { stdio: 'ignore', timeout: 60000 });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
