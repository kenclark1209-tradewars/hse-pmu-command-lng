// CDP screenshot helper: node cdp-shot.js <url> <width> <height> <outfile> [fullHeight]
// Uses built-in WebSocket (Node 22+). Chromium must be running with --remote-debugging-port=9222.
const CHROME = process.env.CHROME || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const fs = require('fs');

async function main() {
  const [url, w, h, out, full] = process.argv.slice(2);
  const width = parseInt(w, 10), height = parseInt(h, 10);
  const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  let page = list.find(t => t.type === 'page');
  if (!page) throw new Error('no page target');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id; pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id).res(m.result); pending.delete(m.id); }
  };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.navigate', { url: 'about:blank' });
  await new Promise(r => setTimeout(r, 500));
  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 2500));
  let clip = undefined;
  if (full) {
    const { result } = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true });
    const sh = result.value;
    await send('Emulation.setDeviceMetricsOverride', { width, height: Math.min(sh, 16000), deviceScaleFactor: 1, mobile: width < 600 });
    await new Promise(r => setTimeout(r, 800));
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('saved', out);
  ws.close();
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
