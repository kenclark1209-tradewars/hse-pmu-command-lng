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
    // V6.1: mở lần đầu workspace TRỐNG (không nạp fixture), rồi vào Present cho kiểm tra demo cũ.
    const wsEmpty = await cdp.eval('CCC.Store.get().contractors.length===0 && CCC.Store.get().contracts.length===0 && !CCC.Store.isPresent()');
    const wsTxt = await viewText();
    check('S02b', 'V6.1 workspace trống + nhãn dữ liệu trên thiết bị', wsEmpty && wsTxt.includes('Không gian làm việc cá nhân'), 'empty=' + wsEmpty);
    await cdp.eval('CCC.Store.enterPresent(); location.hash="#/my-work";'); await sleep(600); await cdp.eval('CCC.App.render()'); await sleep(300);

    // S03–S08: 6 route render + số liệu thật.
    const routeChecks = [
      ['my-work', 'S03', ['45', '85', 'SW-014']],
      ['contractors', 'S04', ['EPC-02', '45', 'HĐ-EPC-02-2026']],
      ['readiness', 'S05', ['G0', 'G7', '46']],
      ['field', 'S06', ['PTW-1042', 'CC-10', 'Mất hiệu lực']],
      ['remediation', 'S07', ['NCR-118', 'SW-014', 'CC-07']],
      ['evaluation', 'S08', ['50', 'TRIR', '0,25']], // UX-018: số vi-VN
    ];
    for (const [route, id, needles] of routeChecks) {
      await go(route);
      const txt = await viewText();
      const missing = needles.filter((n) => !txt.includes(n));
      const noErr = !txt.includes('Lỗi render');
      check(id, 'Route #/' + route + ' render + số liệu thật',
        noErr && missing.length === 0,
        noErr ? (missing.length ? 'thiếu: ' + missing.join(', ') + ' | đầu trang: ' + txt.slice(0,180).replace(/\n/g,' ') : 'đủ: ' + needles.join(', '))
              : 'có "Lỗi render"');
    }

    // S09: EN toggle đổi nhãn + re-render đúng mọi view.
    await go('my-work');
    await cdp.eval('document.getElementById("btnLangEn").click()');
    await sleep(300);
    let navEnParts = await cdp.eval('[document.body.innerText.includes("My Work"),document.body.innerText.includes("Contractors"),document.body.innerText.includes("30-second command board")]'); let navEn = navEnParts.every(Boolean);
    let viewOkEn = !(await viewText()).includes('Lỗi render');
    await go('evaluation');
    await sleep(300);
    viewOkEn = viewOkEn && !(await viewText()).includes('Lỗi render');
    await cdp.eval('document.getElementById("btnLangVi").click()');
    await sleep(300);
    let navVi = await cdp.eval('document.body.innerText.includes("Việc của tôi")');
    check('S09', 'EN toggle: nav + thân trang chính tiếng Anh (UX-006) + re-render không lỗi; VI toggle về được',
      navEn && viewOkEn && navVi, 'EN=' + navEn + ' parts=' + navEnParts.join(',') + ' viewOK=' + viewOkEn + ' VI=' + navVi);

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
      overlayOk && dots === 7 && step1.includes('45') && step1.includes('0,25') && step1.includes('Created by Nguyễn Bá Thắng'),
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
    const blockedNight = /Bị chặn/.test(log1) && /ca đêm/.test(log1);
    await cdp.eval('document.querySelector(\'[data-act="restore-cc07"]\').click()'); await sleep(300);
    let log2 = await cdp.eval('document.getElementById("presentLog").innerText');
    const restored = /Khôi phục CC-07/.test(log2);
    const cc07Now = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-07").status');
    const cc10Now = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-10").status');
    const swStillOpen = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    // HSE-001: người trình diễn tự chọn SWMS thật + xác nhận JSA/LOTO (không hard-code).
    await cdp.eval('document.getElementById("presentSwmsSel").value = "SWMS-EPC02-118"; document.getElementById("presentJsa").value = "JSA-BB-001"; document.getElementById("presentLoto").value = "LOTO-BB-001";');
    await cdp.eval('document.querySelector(\'[data-act="lift-flow"]\').click()'); await sleep(400);
    const swAfter = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    const ptwRe = await cdp.eval('(CCC.Store.get().ptw||[]).map(p=>p.id).filter(id=>id.indexOf("PTW-SW-014-RE")===0).join(",")');
    check('S15', 'Bước 5: B1 ca đêm bị chặn; khôi phục CC-07 OK; SW-014 vẫn dừng sau khôi phục; 4 bước gỡ xong + cấp lại PTW',
      blockedNight && restored && cc07Now === 'Có hiệu lực' && cc10Now === 'Mất hiệu lực'
      && swStillOpen === 'Đang dừng' && swAfter === 'Đã gỡ' && ptwRe.length > 0,
      'blockedNight=' + blockedNight + ' restored=' + restored + ' CC-07=' + cc07Now
      + ' CC-10=' + cc10Now + ' SW sau khôi phục=' + swStillOpen + ' SW sau 4 bước=' + swAfter + ' PTW cấp lại=' + ptwRe);

    // S16: Bước 6 — scorecard tính lại sau thay đổi (50 D → 90 A, Phase 1.1 bỏ Assurance khỏi điểm nhà thầu).
    await cdp.eval('CCC.Present.goTo(5)');
    await sleep(400);
    let t6 = await cdp.eval('document.querySelector(".present-inner").innerText');
    check('S16', 'Present bước 6: điểm kỳ 50 D giữ dấu vết, hiện tại 90 A sau khôi phục (HSE-008/015)',
      t6.includes('90') && t6.includes('50') && t6.includes('Capability') || (t6.includes('90') && t6.includes('50') && t6.includes('Đánh giá năng lực')), '');

    // S17: Nút Reset trong present (Bắt đầu từ dữ liệu gốc) + localStorage save/load.
    await cdp.eval('document.getElementById("btnPresentResetSeed").click()');
    await sleep(400);
    const swReset = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    const cc07Reset = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-07").status');
    const lsHas = await cdp.eval('!!localStorage.getItem("ccc-present-fixture-v61")');
    await cdp.eval('location.reload()');
    await sleep(800);
    await cdp.waitFor('document.getElementById("view") && document.getElementById("view").innerText.length > 50', 8000);
    // Sau reload: workspace thật (trống) là mặc định; fixture Present còn lưu riêng, vào lại để kiểm tra.
    await cdp.eval('var b=document.getElementById("btnPresentEnd"); if(b)b.click();'); await sleep(400);
    await cdp.eval('CCC.Store.enterPresent(); location.hash="#/my-work";'); await sleep(400);
    const lsAfterReload = await cdp.eval('CCC.Store.get().stopWorks.find(s=>s.id==="SW-014").status');
    check('S17', 'Reset present về seed + fixture lưu riêng/tải lại sau reload (workspace vẫn mặc định)',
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
    const backOk = await cdp.eval('location.hash === "#/ws-home" && !document.querySelector(".present-overlay") && !CCC.Store.isPresent()');
    check('S19', 'Kết thúc trình diễn: về workspace thật #/ws-home, overlay đóng', backOk, '');
    await cdp.eval('CCC.Store.enterPresent();'); await sleep(200);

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
    await shotRoute('evaluation', '768-evaluation.png', 768, 1024);
    await shotRoute('my-work', '1024-my-work.png', 1024, 768);
    await shotRoute('evaluation', '1024-evaluation.png', 1024, 768);
    const expectedShots = ['1440-my-work.png', '1440-contractors.png', '1440-readiness.png',
      '1440-field.png', '1440-remediation.png', '1440-evaluation.png',
      '1440-present-step1.png', '1440-present-step4.png', '1440-present-step6.png',
      '768-my-work.png', '768-field.png', '768-evaluation.png', '1024-my-work.png', '1024-evaluation.png'];
    const haveShots = expectedShots.filter((f) => fs.existsSync(path.join(SHOT_DIR, f)));
    check('S20', 'Chụp đủ screenshot kỳ vọng (6 route 1440 + 3 present + 768×3 + 1024×2)',
      haveShots.length === expectedShots.length,
      haveShots.length === expectedShots.length
        ? 'đủ ' + expectedShots.length + '/' + expectedShots.length
        : 'thiếu: ' + expectedShots.filter((f) => haveShots.indexOf(f) === -1).join(', '));

    // S22–S27: UI mới FINAL MASTER TASK (simulator, sơ đồ khu vực, Q&A, EN present, quy mô).
    await cdp.eval('CCC.Store.enterPresent();');
    await setSize(1440, 900);
    await go('my-work'); await sleep(400);
    const dash30 = await viewText();
    check('S22', 'Bảng điều hành 30 giây ở đầu trang + sơ đồ 5 khu vực (GIẢ ĐỊNH) + SW-014 (UX-002/004)',
      dash30.includes('Bảng điều hành 30 giây') && dash30.includes('Tổng quan rủi ro dự án (GIẢ ĐỊNH)') && dash30.includes('SW-014')
      && dash30.includes('27,67') && !dash30.includes('17,5 giờ'),
      '');
    const simBefore = await cdp.eval('document.getElementById("simResult") ? document.getElementById("simResult").textContent : ""');
    await cdp.eval('var el=document.getElementById("simAbsence"); el.value=1; el.dispatchEvent(new Event("change",{bubbles:true}));');
    await sleep(300);
    const simAfter = await cdp.eval('document.getElementById("simResult") ? document.getElementById("simResult").textContent : ""');
    check('S23', 'Mô phỏng khối lượng tương tác: 1 người vắng → hiện trường ~141% (tính lại thật)',
      simBefore.includes('94%') && simAfter.includes('141'), 'before~94% after~141%');
    await cdp.eval('var b=document.getElementById("btnSimReset"); if(b) b.click();');
    await sleep(300);
    await go('evaluation'); await sleep(400);
    // QA-008: thay đổi phiên (khôi phục CC-07) phải sống sót qua chuyển quy mô.
    await cdp.eval('CCC.Rules.restoreCriticalControl(CCC.Store.get(), "CC-07", { verifiedBy: CCC.Store.get().currentRole, evidence: "CVR-CC-07-2026-12-11" }); CCC.Store.save();');
    await cdp.eval('var b=document.getElementById("btnScaleFull"); if(b) b.click();');
    await sleep(500);
    const scaleTxt = await viewText();
    const workers = await cdp.eval('CCC.Store.get().workers ? CCC.Store.get().workers.length : -1');
    const cc07Scale = await cdp.eval('CCC.Store.get().criticalControls.find(c=>c.id==="CC-07").status');
    check('S24', 'Chuyển đủ quy mô: 3.000 lao động, TRIR 0,25, thay đổi phiên giữ nguyên (QA-008)',
      workers === 3000 && scaleTxt.includes('0,25') && cc07Scale === 'Có hiệu lực', 'workers=' + workers + ' CC-07=' + cc07Scale);
    await cdp.eval('var b=document.getElementById("btnScaleFixture"); if(b) b.click();');
    await sleep(500);
    await go('present'); await sleep(500);
    const qaHidden = await bodyText();
    await cdp.eval('var b=document.getElementById("btnToggleQa"); if(b) b.click();'); await sleep(300);
    const qaTxt = await bodyText();
    check('S25', 'Q&A mặc định ẩn trên màn hình chiếu, bấm hiện được (UX-007)',
      !qaHidden.includes('Gợi ý trả lời') && qaTxt.includes('Câu hỏi phản biện') && qaTxt.includes('Gợi ý trả lời'), '');
    await cdp.eval('CCC.Present.goTo(4)'); await sleep(400);
    await cdp.shot(path.join(SHOT_DIR, '1440-present-step5.png'));
    await cdp.eval('CCC.Present.goTo(6)'); await sleep(400);
    await cdp.shot(path.join(SHOT_DIR, '1440-present-step7.png'));
    await cdp.eval('CCC.Present.goTo(1)'); await sleep(300);
    const step2 = await bodyText();
    check('S26', 'Present bước 2 nhãn đúng 359 + 9 = 368 (AUD-016)',
      step2.includes('359 gắn hợp đồng + 9 gate G0–G2'), '');
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(300);
    await cdp.eval('document.getElementById("btnLangEn").click()'); await sleep(300);
    await go('present'); await sleep(500);
    const enTxt = await bodyText();
    check('S27', 'EN present: chrome + tiêu đề + nút tạm dừng tiếng Anh (UX-006)',
      enTxt.includes('Project overview') && enTxt.includes('Pause presentation') && enTxt.includes('counter-questions'), '');
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(300);
    await cdp.eval('document.getElementById("btnLangVi").click()'); await sleep(300);
    await go('my-work'); await sleep(300);


    // ---------- S28–S38: hồi quy vòng sửa sau review ----------
    async function setRole(role) {
      await cdp.eval('var rs=document.getElementById("roleSelect"); rs.value=' + JSON.stringify(role) + '; rs.dispatchEvent(new Event("change",{bubbles:true}));');
      await sleep(350);
    }
    async function submitModal(fields) {
      await cdp.eval('(function(){var f=document.getElementById("modalForm"); if(!f) return;'
        + 'var vals=' + JSON.stringify(fields) + ';'
        + 'Object.keys(vals).forEach(function(k){var el=f.querySelector("[name=\\""+k+"\\"]"); if(!el) return;'
        + 'if(el.type==="checkbox") el.checked=!!vals[k]; else el.value=vals[k];});'
        + 'f.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));})()');
      await sleep(400);
    }
    await cdp.eval('CCC.Store.reset(); CCC.App.render();');
    await sleep(300);
    // S28 QA-001: bấm thật 4 nút Khắc phục (CAPA EPC → A6 → A1 đóng Major; fatal INC-021 bị chặn rõ).
    await go('remediation?ncr=NCR-118'); await sleep(400);
    await setRole('EPC');
    await cdp.eval('document.querySelector("[data-capa-complete]").click()'); await sleep(400);
    const capaAfterComplete = await cdp.eval('CCC.Store.get().capas.find(c=>c.id==="CAPA-094").status');
    await setRole('A6');
    await cdp.eval('document.querySelector("[data-capa-verify]").click()'); await sleep(300);
    await submitModal({ evidence: 'CVR-CAPA-094-2026-12-11' });
    const capaAfterVerify = await cdp.eval('CCC.Store.get().capas.find(c=>c.id==="CAPA-094").status');
    await setRole('A1');
    await cdp.eval('document.getElementById("btnCloseNCR").click()'); await sleep(300);
    await submitModal({ evidence: 'CVR-NCR-118-2026-12-11', confirm: true });
    const ncrAfterClose = await cdp.eval('CCC.Store.get().ncrs.find(n=>n.id==="NCR-118").status');
    await go('remediation?inc=INC-021'); await sleep(400);
    await cdp.eval('document.getElementById("btnFatalResp").click()'); await sleep(400);
    const fatalMsg = await cdp.eval('document.getElementById("fatalMsg") ? document.getElementById("fatalMsg").innerText : ""');
    check('S28', 'QA-001 bấm thật 4 nút Khắc phục: EPC→A6→A1 đóng NCR-118; ứng phó INC-021 bị chặn rõ',
      capaAfterComplete === 'Chờ xác minh hiệu quả' && capaAfterVerify === 'Đóng'
      && (ncrAfterClose === 'Đóng' || ncrAfterClose === 'Đã đóng') && /Bị chặn/.test(fatalMsg),
      'CAPA=' + capaAfterComplete + '→' + capaAfterVerify + ' NCR=' + ncrAfterClose + ' fatal=' + fatalMsg.slice(0, 60));

    // S29 QA-002/UX-001: nút giao nhiệm vụ Present bước 5 chạy thật.
    await cdp.eval('CCC.Store.reset();');
    await go('present'); await sleep(500);
    await cdp.eval('CCC.Present.goTo(4)'); await sleep(400);
    await cdp.eval('document.getElementById("presentAssignSel").value = "B2"; document.querySelector("[data-act=\\"assign-task\\"]").click();');
    await sleep(400);
    const assignee = await cdp.eval('(CCC.Store.get().tasks.find(t=>t.id==="TASK-WP-01-001")||{}).assignee');
    const assignLog = await cdp.eval('document.getElementById("presentLog").innerText');
    check('S29', 'QA-002 giao nhiệm vụ Present bước 5 thành công, người nhận đổi thật',
      assignee === 'B2' && /Giao nhiệm vụ/.test(assignLog) && !/Bị chặn/.test(assignLog),
      'assignee=' + assignee);
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(300);

    // S30 QA-007: không tràn ngang 6 route × 3 viewport.
    await cdp.eval('CCC.Store.enterPresent(); CCC.Store.reset();');
    const overflowFails = [];
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024]]) {
      await setSize(w, h);
      for (const route of ['my-work', 'contractors', 'readiness', 'field', 'remediation', 'evaluation']) {
        await go(route); await sleep(250);
        const over = await cdp.eval('document.documentElement.scrollWidth - document.documentElement.clientWidth');
        if (over > 1) overflowFails.push(route + '@' + w + 'x' + h + ' +' + over + 'px');
      }
    }
    await setSize(1440, 900);
    check('S30', 'QA-007 không tràn ngang: 6 route × 1440/1024×768/768×1024',
      overflowFails.length === 0, overflowFails.join('; ') || '18/18 vừa khung');

    // S31 QA-009: import hỏng bị từ chối, dữ liệu nguyên, render không lỗi.
    const importRes = await cdp.eval(`(function(){
      var before = CCC.Store.get().contracts.length;
      var o = JSON.parse(CCC.Store.exportJSON()); o.contractors[0] = null;
      var r1 = CCC.Store.importJSON(JSON.stringify(o));
      var o2 = JSON.parse(CCC.Store.exportJSON()); o2.snapshotDatetime = '2027-06-01T07:00:00+07:00';
      var r2 = CCC.Store.importJSON(JSON.stringify(o2));
      CCC.App.render();
      return { r1: r1.ok, r2: r2.ok, contracts: CCC.Store.get().contracts.length, before: before,
        err: document.getElementById('view').innerText.includes('Lỗi render') };
    })()`);
    check('S31', 'QA-009 import bản ghi null/snapshot tương lai bị từ chối, dữ liệu nguyên',
      importRes.r1 === false && importRes.r2 === false && importRes.contracts === importRes.before && !importRes.err,
      JSON.stringify(importRes));

    // S32 UX-011: modal lỗi giữ dữ liệu đã nhập.
    await go('contractors'); await sleep(400);
    await cdp.eval('document.getElementById("btnAddContractor").click()'); await sleep(300);
    await submitModal({ id: 'EPC-02', name: 'Trùng mã kiểm thử' });
    const modalState = await cdp.eval(`(function(){
      var f = document.getElementById('modalForm');
      var err = document.getElementById('modalError');
      return { open: !!f, idVal: f ? f.querySelector('[name="id"]').value : '',
        err: err && !err.hidden ? err.innerText : '' };
    })()`);
    await cdp.eval('document.getElementById("modalCancel").click()'); await sleep(200);
    check('S32', 'UX-011 modal trùng mã: lỗi inline, hộp thoại giữ nguyên dữ liệu',
      modalState.open && modalState.idVal === 'EPC-02' && /trùng mã/i.test(modalState.err),
      JSON.stringify(modalState));

    // S33 UX-003: thẻ KPI bấm drill-down.
    await go('my-work'); await sleep(400);
    await cdp.eval('document.querySelector("a.stat-link[href=\\"#/field\\"]").click()'); await sleep(400);
    const hashAfterCard = await cdp.eval('location.hash');
    check('S33', 'UX-003 thẻ KPI PTW bấm tới Hiện trường', hashAfterCard === '#/field', hashAfterCard);

    // S34 UX-010: simulator nghỉ 99 không ra null%/NaN.
    await go('my-work'); await sleep(400);
    await cdp.eval('var el=document.getElementById("simAbsence"); el.value=99; el.dispatchEvent(new Event("change",{bubbles:true}));');
    await sleep(300);
    const simBad = await cdp.eval('document.getElementById("simResult").textContent');
    check('S34', 'UX-010 simulator nghỉ 99: báo ngoài miền, không null%/NaN',
      /ngoài miền/.test(simBad) && !/null%|NaN/.test(simBad), simBad.slice(0, 80));
    await cdp.eval('var b=document.getElementById("btnSimReset"); if(b) b.click();'); await sleep(300);

    // S35 UX-012: lọc trống + xóa lọc.
    await go('contractors'); await sleep(400);
    await cdp.eval('var q=document.getElementById("qContractor"); q.value="khong-co-ket-qua-nay"; q.dispatchEvent(new Event("input",{bubbles:true}));');
    await sleep(300);
    const emptyShown = await cdp.eval('document.body.innerText.includes("Không có kết quả phù hợp")');
    await cdp.eval('Array.prototype.find.call(document.querySelectorAll("button"),function(b){return b.textContent==="Xóa bộ lọc";}).click();');
    await sleep(300);
    const rowsBack = await cdp.eval('Array.prototype.filter.call(document.querySelectorAll("#tblContractor tbody tr"),function(tr){return tr.style.display!=="none";}).length');
    check('S35', 'UX-012 lọc không kết quả có trạng thái trống + xóa lọc khôi phục danh sách',
      emptyShown && rowsBack >= 45, 'empty=' + emptyShown + ' rows=' + rowsBack);

    // S36 QA-015/UX-011: khách xem bị chặn ngay ở nút thêm.
    await setRole('GUEST');
    await cdp.eval('document.getElementById("btnAddContractor").click()'); await sleep(300);
    const guestModal = await cdp.eval('!!document.getElementById("modalForm")');
    check('S36', 'Khách xem bấm Thêm bị chặn ngay, không mở form', guestModal === false, '');
    await setRole('A1');

    // S37 UX-007/QA-013: Esc tạm dừng, vào lại đúng bước.
    await go('present'); await sleep(500);
    await cdp.eval('CCC.Present.goTo(2)'); await sleep(300);
    await cdp.eval('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));');
    await sleep(400);
    const pausedState = await cdp.eval('({ hash: location.hash, overlay: !!document.querySelector(".present-overlay"), step: CCC.Present._state().step })');
    await go('present'); await sleep(500);
    const resumedStep = await cdp.eval('CCC.Present._state().step');
    check('S37', 'Esc tạm dừng giữ bước; vào lại đúng bước 3',
      pausedState.hash === '#/ws-home' && !pausedState.overlay && pausedState.step === 2 && resumedStep === 2,
      JSON.stringify(pausedState) + ' resumed=' + resumedStep);
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(300);

    // S38 HSE-004/005: PTW/EA hợp đồng đình chỉ bị chặn trong trình duyệt (fixture Present).
    await cdp.eval('CCC.Store.enterPresent()'); await sleep(200);
    const blockRes = await cdp.eval(`(function(){
      var st = CCC.Store.get();
      var susp = st.contracts.find(function(c){ return c.lifecycleState === 'Tạm đình chỉ'; });
      var swms = st.swms.find(function(w){ return w.contractId === susp.id; });
      var ptw = CCC.Rules.issuePTW(st, 'EPC', { id: 'PTW-S38', contractId: susp.id, zone: susp.zone,
        type: 'Việc thường quy', swmsId: swms ? swms.id : 'x',
        jsaStartConfirmed: true, crewCertifiedConfirmed: true, equipmentConfirmed: true }, {});
      CCC.Rules.createWorkPlan(st, { id: 'WP-S38', contractId: susp.id, zone: susp.zone }, { actor: 'A1' });
      var ea = CCC.Rules.requestExecutionAuthorization(st, 'A1', 'WP-S38', {});
      return { ptw: ptw.code, ea: ea.code, susp: susp.id };
    })()`);
    check('S38', 'PTW + EA cho hợp đồng tạm đình chỉ đều bị chặn',
      blockRes.ptw === 'CONTRACT_SUSPENDED' && blockRes.ea === 'CONTRACT_SUSPENDED',
      JSON.stringify(blockRes));
    await cdp.eval('CCC.Store.reset(); CCC.App.render();'); await sleep(300);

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
