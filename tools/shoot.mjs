// Takes the screenshots: serves game/ with serve.ts, opens each scene of shots.json in headless
// Chrome (DevTools protocol) at 1280x720 and saves a JPEG, lowering quality until it fits 250 KiB.
// Console errors from the page are printed so a broken scene is noticed.
//   node tools/shoot.mjs [--out screenshots]
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const outDir = join(root, args.includes('--out') ? args[args.indexOf('--out') + 1] : 'screenshots');
const browser = process.env.CHROME ?? 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
const PORT = 8191;
const DEBUG_PORT = 9391;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(PORT)], { stdio: 'ignore' });
const chrome = spawn(browser, [
  '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'wew-'))}`,
  '--window-size=1280,720', '--hide-scrollbars', '--mute-audio', '--no-first-run', 'about:blank',
], { stdio: 'ignore' });

async function pageSocket() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error('no DevTools port');
}

try {
  const ws = new WebSocket(await pageSocket());
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1;
  const waiting = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') console.error('page error:', msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
    else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') console.error('console error:', msg.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = nextId++;
    waiting.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  mkdirSync(outDir, { recursive: true });
  for (const shot of JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'))) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${shot.query}` });
    await sleep(1500);
    let data;
    for (const quality of [90, 84, 78, 72, 64, 56]) {
      const res = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      data = Buffer.from(res.result.data, 'base64');
      if (data.length <= 250 * 1024) break;
    }
    writeFileSync(join(outDir, shot.name), data);
    console.log(`${shot.name}: ${(data.length / 1024).toFixed(0)} KiB`);
  }
  ws.close();
} finally {
  chrome.kill();
  server.kill();
}
