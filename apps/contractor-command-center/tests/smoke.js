/* CCC smoke test — headless Chromium qua CDP (WebSocket built-in Node 22+).
   Không dep ngoài. Chạy: node tests/smoke.js
   - Khởi động server local tạm (python3 -m http.server) + Chromium headless tạm.
   - Kiểm tra 6 route render, số liệu thật, EN toggle, present 7 bước,
     Reset/Export, localStorage save/load. Chụp screenshot vào tests/screenshots/.
   - In bảng PASS/FAIL/BLOCKED; exit 1 nếu có FAIL. Dọn server + browser sau khi xong. */
'use strict';
const { spawn, execFile } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DEMO_DIR = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(__dirname, 'screenshots');
const CHROME = path.join(process.env.HOME || '/home/hatch',
  '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const PORT = 8123;
const CDP_PORT = 9333;
const BASE = 'http://127.0.0.1:' + PORT + '/index.html';

const results = [];
function check(id, name, ok, detail) {
  results.push({ id, name, status: ok ? 'PASS' : 'FAIL', detail: detail || '' });
  console.log((ok ? 'PASS' : 'FAIL') + ' [' + id + '] ' + name + (detail ? ' — ' + detail : ''));
}
function block(id, name, detail) {
  results.push({ id, name, status: 'BLOCKED', detail: detail || '' });
  console.log('BLOCKED [' + id + '] ' + name + (detail ? ' — ' + detail : ''));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let d = '';
      res.on('data', (c) => { d += c; });
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

/* ---------- CDP client tối giản ---------- */
class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (m) => {
      let msg;
      try { msg = JSON.parse(m.data); } catch (e) { return; }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
        if (msg.method === 'Page.javascriptDialogOpening') {
          this.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
        }
      }
    };
  }
  send(method, params) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
      setTimeout(() => {
        if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }
      }, 15000);
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', {
      expression: expr, awaitPromise: true, returnByValue: true
    });
    if (r.exceptionDetails) {
      throw new Error('JS exception: ' + JSON.stringify(r.exceptionDetails.exception
        ? r.exceptionDetails.exception.description : r.exceptionDetails.text));
    }
    return r.result ? r.result.value : undefined;
  }
  async shot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }
  async waitFor(expr, timeoutMs) {
    const t0 = Date.now();
    for (;;) {
      try { if (await this.eval(expr)) return true; } catch (e) { /* thử lại */ }
      if (Date.now() - t0 > (timeoutMs || 8000)) return false;
      await sleep(200);
    }
  }
}

async function main() {
  if (!fs.existsSync(CHROME)) {
    console.log('BLOCKED: không tìm thấy Chromium tại ' + CHROME);
    process.exit(2);
  }
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  // 1. Server local tạm.
  const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: DEMO_DIR, stdio: 'ignore' });
  // 2. Chromium headless tạm (profile riêng trong /tmp, xóa sau).
  const profile = '/tmp/ccc-smoke-profile-' + process.pid;
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + profile,
    '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });

  const cleanup = () => {
    try { chrome.kill('SIGKILL'); } catch (e) {}
    try { server.kill('SIGKILL'); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  };
  process.on('exit', cleanup);

  try {
    // Chờ CDP sẵn sàng.
    let targets = null;
    for (let i = 0; i < 40; i++) {
      try { targets = await getJSON('http://127.0.0.1:' + CDP_PORT + '/json/list'); break; }
      catch (e) { await sleep(250); }
    }
    if (!targets) throw new Error('Chromium không mở được cổng CDP ' + CDP_PORT);
    const page = targets.find((t) => t.type === 'page');
    const cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const viewText = () => cdp.eval('document.getElementById("view").innerText');
    const bodyText = () => cdp.eval('document.body.innerText');
    async function go(route) {
      await cdp.eval('location.hash = "#/' + route + '"');
      await sleep(400);
    }
    async function setSize(w, h) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 });
      await sleep(300);
    }

    // Mở app.
    await cdp.send('Page.navigate', { url: BASE });
    const loaded = await cdp.waitFor(
      'document.getElementById("view") && document.getElementById("view").innerText.length > 50', 10000);
    check('S01', 'App load: #view render nội dung', loaded,
      loaded ? '' : 'view trống sau 10s');
    check('S02', 'Không có "Lỗi render" ở my-work', loaded && !(await viewText()).includes('Lỗi render'));

    // S03–S08: 6 route render + số liệu thật.
    const routeChecks = [
      ['my-work', 'S03', ['45', '85', 'SW-014']],
      ['contractors', 'S04', ['EPC-02', '45', 'HĐ-EPC-02-2026']],
      ['readiness', 'S05', ['G0', 'G7', '46']],
      ['field', 'S06', ['PTW-1042', 'CC-10', 'Mất hiệu lực']],
      ['remediation', 'S07', ['NCR-118', 'SW-014', 'CC-07']],
      ['evaluation', 'S08', ['62.5', 'TRIR', '0.25']],
    ];
    for (const [route, id, needles] of routeChecks) {
      await go(route);
      const txt = await viewText();
      const missing = needles.filter((n) => !txt.includes(n));
      const noErr = !txt.includes('Lỗi render');
      check(id, 'Route #/' + route + ' render + số liệu thật',
        noErr && missing.length === 0,
        noErr ? (missing.length ? 'thiếu: ' + missing.join(', ') : 'đủ: ' + needles.join(', '))
              : 'có "Lỗi render"');
    }

    // S09: EN toggle đổi nhãn + re-render đúng mọi view.
    await go('my-work');
    await cdp.eval('document.getElementById("btnLangEn").click()');
    await sleep(300);
    let navEn = await cdp.eval('document.body.innerText.includes("My Work") && document.body.innerText.includes("Contractors")');
    let viewOkEn = !(await viewText()).includes('Lỗi render');
    await go('evaluation');
    await sleep(300);
    viewOkEn = viewOkEn && !(await viewText()).includes('Lỗi render');
    await cdp.eval('document.getElementById("btnLangVi").click()');
    await sleep(300);
    let navVi = await cdp.eval('document.body.innerText.includes("Việc của tôi")');
    check('S09', 'EN toggle đổi nhãn (My Work/Contractors) + re-render không lỗi; VI toggle về được',
      navEn && viewOkEn && navVi, 'EN=' + navEn + ' viewOK=' + viewOkEn + ' VI=' + navVi);

    // S10: Export JSON sạch (không có state.lang).
    const exp = await cdp.eval('CCC.Store.exportJSON()');
    let expObj = null;
    try { expObj = JSON.parse(exp); } catch (e) {}
    check('S10', 'Export JSON: đúng version, không có khóa lang trong state',
      !!expObj && expObj.version === 'ccc-demo-v1' && !('lang' in expObj) && (expObj.contracts || []).length === 46,
      expObj ? ('version=' + expObj.version + ' contracts=' + (expObj.contracts || []).length + ' hasLang=' + ('lang' in expObj)) : 'exportJSON parse lỗi');
    // Nút Export bấm được, không throw.
    try {
      await cdp.eval('document.getElementById("btnExport").click(); "ok"');
      check('S11', 'Nút Export bấm được (không throw)', true);
    } catch (e) { check('S11', 'Nút Export bấm được (không throw)', false, e.message); }

    // S12: Present mode — 7 bước render đủ.
    await go('present');
    await sleep(500);
    const overlayOk = await cdp.eval('!!document.querySelector(".present-overlay")');
    const dots = await cdp.eval('document.querySelectorAll(".present-dot").length');
    const step1 = await cdp.eval('document.querySelector(".present-inner").innerText');
    check('S12', 'Present mode mở overlay, đủ 7 chấm bước, bước 1 có số liệu thật',
      overlayOk && dots === 7 && step1.includes('45') && step1.includes('0.25'),
      'overlay=' + overlayOk + ' dots=' + dots);
    // Sang bước 2, 3.
    await cdp.eval('document.getElementById("btnPresentNext").click()');
    await sleep(300);
    let t2 = await cdp.eval('document.querySelector(".present-inner").innerText');
    check('S13', 'Present bước 2 (Stage-Gate) render', t2.includes('G0') && t2.includes('G7'), '');
    await cdp.eval('CCC.Present.goTo(3)');
    await sleep(300);
    // Bước 4: bấm qua 3 bước phát hiện.
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(200);
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(200);
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(300);
    let t4 = await cdp.eval('document.querySelector(".present-inner").innerText');
    check('S14', 'Present bước 4: bấm qua 3 bước phát hiện, hiện đủ CC-10/CC-07/CC-03',
      t4.includes('CC-10') && t4.includes('CC-07') && t4.includes('CC-03') && t4.includes('Mất hiệu lực'),
      '');

    // S15: Bước 5 — Rules thật: chặn B1 ca đêm, khôi phục CC-07, 4 bước gỡ SW-014.
    await cdp.eval('CCC.Present.goTo(4)');
    await sleep(300);
    await cdp.eval('document.querySelector(\'[data-act="block-night"]\').click()'); await sleep(300);
    let log1 = await cdp.eval('document.getElementById("presentLog").innerText');
    const blockedNight = /BỊ CHẶN/.test(log1) && /ca đêm/.test(log1);
    await cdp.eval('document.querySelector(\'[data-act="restore-cc07"]\').click()'); await sleep(300);
    let log2 = await cdp.eval('document.getElementById("presentLog").innerText');
    const restored = /Khôi phục CC-07/.test(log2) && !/BỊ CHẶN.*Khôi phục CC-07/.test(log2);
    const cc07Now = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-07").status');
    const cc10Now = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-10").status');
    const swStillOpen = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    await cdp.eval('document.querySelector(\'[data-act="lift-flow"]\').click()'); await sleep(400);
    const swAfter = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    const ptwRe = await cdp.eval('(CCC.Store.get().ptw||[]).map(p=>p.id).filter(id=>id.indexOf("PTW-SW-014-RE")===0).join(",")');
    check('S15', 'Bước 5: B1 ca đêm bị chặn; khôi phục CC-07 OK; SW-014 vẫn dừng sau khôi phục; 4 bước gỡ xong + cấp lại PTW',
      blockedNight && restored && cc07Now === 'Có hiệu lực' && cc10Now === 'Mất hiệu lực'
      && swStillOpen === 'Đang dừng' && swAfter === 'Đã gỡ' && ptwRe.length > 0,
      'blockedNight=' + blockedNight + ' restored=' + restored + ' CC-07=' + cc07Now
      + ' CC-10=' + cc10Now + ' SW sau khôi phục=' + swStillOpen + ' SW sau 4 bước=' + swAfter + ' PTW cấp lại=' + ptwRe);

    // S16: Bước 6 — scorecard tính lại sau thay đổi (62,5 C → 92,5 A).
    await cdp.eval('CCC.Present.goTo(5)');
    await sleep(400);
    let t6 = await cdp.eval('document.querySelector(".present-inner").innerText');
    check('S16', 'Present bước 6: scorecard tính lại 92.5 hạng A (hiện tại) vs 62.5 hạng C (lúc mở đầu)',
      t6.includes('92.5') && t6.includes('62.5'), '');

    // S17: Nút Reset trong present (Bắt đầu từ dữ liệu gốc) + localStorage save/load.
    await cdp.eval('document.getElementById("btnPresentResetSeed").click()');
    await sleep(400);
    const swReset = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    const cc07Reset = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-07").status');
    const lsHas = await cdp.eval('!!localStorage.getItem("ccc-demo-v1")');
    await cdp.eval('location.reload()');
    await sleep(800);
    await cdp.waitFor('document.getElementById("view") && document.getElementById("view").innerText.length > 50', 8000);
    const lsAfterReload = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    check('S17', 'Reset present về seed (SW-014 Đang dừng, CC-07 Mất hiệu lực) + localStorage lưu/tải lại sau reload',
      swReset === 'Đang dừng' && cc07Reset === 'Mất hiệu lực' && lsHas && lsAfterReload === 'Đang dừng',
      'SW=' + swReset + ' CC-07=' + cc07Reset + ' ls=' + lsHas + ' sau reload SW=' + lsAfterReload);

    // S18: Nút Reset Demo trên topbar (confirm tự chấp nhận qua CDP).
    await go('my-work');
    await cdp.eval('document.getElementById("btnReset").click()');
    await sleep(500);
    const swTopReset = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    check('S18', 'Nút Reset Demo topbar hoạt động (confirm chấp nhận, state về seed)',
      swTopReset === 'Đang dừng', 'SW=' + swTopReset);

    // S19: Kết thúc trình diễn về dashboard.
    await go('present');
    await sleep(400);
    await cdp.eval('document.getElementById("btnPresentEnd").click()');
    await sleep(400);
    const backOk = await cdp.eval('location.hash === "#/my-work" && !document.querySelector(".present-overlay")');
    check('S19', 'Kết thúc trình diễn: về #/my-work, overlay đóng', backOk, '');

    // ---------- Screenshots ----------
    async function shotRoute(route, file, w, h) {
      await setSize(w, h);
      await go(route);
      await sleep(500);
      await cdp.shot(path.join(SHOT_DIR, file));
    }
    await setSize(1440, 900);
    const shots1440 = [
      ['my-work', '1440-my-work.png'], ['contractors', '1440-contractors.png'],
      ['readiness', '1440-readiness.png'], ['field', '1440-field.png'],
      ['remediation', '1440-remediation.png'], ['evaluation', '1440-evaluation.png'],
    ];
    for (const [r, f] of shots1440) await shotRoute(r, f, 1440, 900);
    // 3 bước present ở 1440.
    await go('present'); await sleep(500);
    await cdp.shot(path.join(SHOT_DIR, '1440-present-step1.png'));
    await cdp.eval('CCC.Present.goTo(3)'); await sleep(300);
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(200);
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(200);
    await cdp.eval('document.getElementById("btnDetectNext").click()'); await sleep(300);
    await cdp.shot(path.join(SHOT_DIR, '1440-present-step4.png'));
    await cdp.eval('CCC.Present.goTo(5)'); await sleep(400);
    await cdp.shot(path.join(SHOT_DIR, '1440-present-step6.png'));
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(300);
    // 768 + 1024.
    await shotRoute('my-work', '768-my-work.png', 768, 1024);
    await shotRoute('field', '768-field.png', 768, 1024);
    await shotRoute('my-work', '1024-my-work.png', 1024, 768);
    const expectedShots = ['1440-my-work.png', '1440-contractors.png', '1440-readiness.png',
      '1440-field.png', '1440-remediation.png', '1440-evaluation.png',
      '1440-present-step1.png', '1440-present-step4.png', '1440-present-step6.png',
      '768-my-work.png', '768-field.png', '1024-my-work.png'];
    const haveShots = expectedShots.filter((f) => fs.existsSync(path.join(SHOT_DIR, f)));
    check('S20', 'Chụp đủ 12 screenshot kỳ vọng (6 route 1440 + 3 present + 768×2 + 1024×1)',
      haveShots.length === expectedShots.length,
      haveShots.length === expectedShots.length
        ? 'đủ 12/12 (+ ảnh phụ ngoài danh sách: ' + fs.readdirSync(SHOT_DIR).filter((f) => f.endsWith('.png') && expectedShots.indexOf(f) === -1).join(', ') + ')'
        : 'thiếu: ' + expectedShots.filter((f) => haveShots.indexOf(f) === -1).join(', '));

    // Lỗi console JS trong phiên (nếu có).
    const errs = cdp.events.filter((e) =>
      (e.method === 'Runtime.exceptionThrown') ||
      (e.method === 'Runtime.consoleAPICalled' && e.params && e.params.type === 'error'));
    check('S21', 'Không có JS exception / console.error trong phiên smoke',
      errs.length === 0, errs.length ? JSON.stringify(errs.slice(0, 2)) : '');

    cdp.ws.close();
  } catch (e) {
    console.error('SMOKE ERROR: ' + (e && e.stack || e));
    results.push({ id: 'FATAL', name: 'Smoke chạy tới cùng', status: 'FAIL', detail: String(e && e.message || e) });
  } finally {
    cleanup();
  }
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  console.log('\n=== SMOKE SUMMARY: PASS ' + pass + ' / FAIL ' + fail + ' / BLOCKED ' + blocked + ' ===');
  process.exit(fail ? 1 : 0);
}

main();
