/* Ảnh giao diện V7 Giai đoạn 1 (phần C): Daily Command Center, Contractor
   360, Nghĩa vụ/nhiệm vụ, PTW mô phỏng — PC 1440 + iPad 1180/820.
   Dữ liệu QA tự tạo trong profile Chromium tạm; không sửa workspace mặc định,
   không dữ liệu nhạy cảm. Chạy: V7_SHOTS=<dir> node tests/shots-v7.js */
'use strict';
const { spawn } = require('child_process');
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os');
const REPO = path.resolve(__dirname, '..', '..', '..');
const SHOTS = process.env.V7_SHOTS || path.join(__dirname, 'screenshots-v7');
fs.mkdirSync(SHOTS, { recursive: true });
const CHROME = path.join(process.env.HOME || '/home/hatch',
  '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const PORT = 8137, CDP_PORT = 9347;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function getJSON(url) { return new Promise((res, rej) => { http.get(url, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej); }); }
class CDP {
  constructor(wsUrl) { this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map();
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = m => { let msg; try { msg = JSON.parse(m.data); } catch (e) { return; }
      if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); } }; }
  send(method, params) { const id = ++this.id; return new Promise((resolve, reject) => {
    this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('CDP timeout ' + method)); } }, 30000); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result ? r.result.value : undefined; }
  async waitFor(expr, timeout) { const t0 = Date.now();
    while (Date.now() - t0 < (timeout || 15000)) { try { if (await this.eval(expr)) return true; } catch (e) {} await sleep(300); }
    return false; }
  async shot(file) { const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, file), Buffer.from(r.data, 'base64')); }
}

const SEED = `(function(){
  var st=CCC.Store.get(), W=CCC.WsCore, V7=CCC.V7Command;
  var TODAY=new Date().toISOString().slice(0,10), NOW=TODAY+'T07:00:00+07:00';
  function rev(req){var r=W.checkerRolesFor(req);return r.find(function(x){return x!=='A1'&&x!=='A2';})||'A1';}
  function acc(req){var prev=st.currentRole;st.currentRole='EPC';
    var s=W.submitDocument(st,{requirementId:req.id,expiryDate:'2028-12-31'});st.currentRole=prev;
    if(s.ok){W.transitionDocument(st,s.document.id,'startReview',{reviewer:rev(req)});
      W.transitionDocument(st,s.document.id,'accept',{reviewer:rev(req),expiryDate:'2028-12-31',externalConfirmationRef:'VB-QA-EXT-001'});}}
  function gate(g){W.gateEvaluation(st,'HD-V7QA',g).blockers.forEach(function(b){
    var r=st.requirements.find(function(x){return x.id===b.requirementId;});if(r)acc(r);});}
  function subj(t,id){W.subjectRequirements(st,t,id).forEach(acc);}
  st.currentRole='A1';
  W.addContractor(st,{code:'NT-V7QA',name:'Công ty QA V7 (dữ liệu test)',type:'Nhà thầu phụ',taxCode:'0999V7'});
  W.addPackage(st,{code:'GT-V7QA',name:'Gói cơ khí trực tiếp QA',zone:'Khu A',mode:'Mode 1',profile:{workTypes:['hot-work','lifting']}});
  W.addContract(st,{code:'HD-V7QA',contractorId:'NT-V7QA',packageId:'GT-V7QA',name:'Gói cơ khí trực tiếp QA',
    zone:'Khu A',mode:'Mode 1',scope:'Lắp đặt cơ khí + hàn cắt (hot work) Khu A',
    awardedDate:'2026-11-01',startDate:'2026-12-01',plannedWorkers:20,plannedEquipment:3});
  W.createWorkPlan(st,{code:'WP-V7QA',contractId:'HD-V7QA',name:'Hàn cắt kết cấu Khu A',
    scope:'Hàn cắt kết cấu thép Khu A',zone:'Khu A',workType:'hot-work',plannedStartDate:TODAY,plannedEndDate:TODAY});
  gate('G1'); W.evaluatePrequalification(st,'HD-V7QA','Đạt'); gate('G3');
  W.confirmReadiness(st,'HD-V7QA',{now:NOW});
  W.addOperational(st,'workers',{code:'LD-V7-01',contractId:'HD-V7QA',name:'Giám sát QA',role:'Giám sát thi công',zone:'Khu A',inductionDate:'2026-12-01',inductionCompleted:true,insuranceCovered:true,healthExpiry:'2028-12-31',certExpiry:'2028-12-31'});
  W.addOperational(st,'workers',{code:'LD-V7-02',contractId:'HD-V7QA',name:'Thợ hàn QA',role:'Thợ hàn — người nhận giấy phép (permit receiver)',zone:'Khu A',inductionDate:'2026-12-01',inductionCompleted:true,insuranceCovered:true,healthExpiry:'2028-12-31',certExpiry:'2028-12-31'});
  subj('worker','LD-V7-01'); subj('worker','LD-V7-02');
  W.addOperational(st,'equipment',{code:'TB-V7-01',contractId:'HD-V7QA',name:'Máy hàn QA',type:'Máy hàn',zone:'Khu A',inspectionExpiry:'2028-12-31',evidenceRef:'KD-V7-001'});
  subj('equipment','TB-V7-01');
  W.addOperational(st,'criticalControls',{code:'CC-V7-01',contractId:'HD-V7QA',name:'Canh lửa + bình chữa cháy tại điểm hàn',zone:'Khu A',status:'Có hiệu lực',verificationEvidenceRef:'CC-BB-V7-001'});
  W.addOperational(st,'swms',{code:'SWMS-V7-01',contractId:'HD-V7QA',title:'SWMS hàn cắt Khu A',status:'Đã phê duyệt',zone:'Khu A',constructionLockBy:'Ban thi công — Chỉ huy trưởng QA',hsseLockBy:'A2'});
  gate('G4');
  var wp=st.workPlans.find(function(w){return w.id==='WP-V7QA';});
  wp.workerIds=['LD-V7-01','LD-V7-02'];wp.supervisorId='LD-V7-01';
  wp.equipmentIds=['TB-V7-01'];wp.criticalControlIds=['CC-V7-01'];
  /* Phase 1.2: cổng nghĩa vụ WORK_START/PTW_ISSUE xác minh bằng bằng
     chứng đúng đối tượng (hồ sơ tập thể có danh sách đối tượng). */
  function evFor(task){
    var doc=(st.documents||[]).find(function(d){
      return (task.drLinks||[]).indexOf(d.catalogueCode)>=0
        && d.contractId===task.contractId && /Đạt/.test(d.status) && !/Không/.test(d.status)
        && V7.validateEvidenceRecord(st,task,d.id,NOW).ok;});
    if(doc)return doc.id;
    var ev={id:'EVQA-SHOT-'+(++evFor.seq),contractId:task.contractId||null,
      catalogueCode:(task.drLinks||[])[0]||'EV-QA',status:'Đạt',version:1,
      expiryDate:'2028-12-31',validFrom:'2026-01-01',validTo:'2028-12-31',
      subjectType:task.subjectType,subjectId:task.subjectId,
      coveredSubjectIds:[task.subjectId],zone:'Khu A',
      submittedByRole:'EPC',reviewer:'A4'};
    st.documents.push(ev);return ev.id;}
  evFor.seq=0;
  function verifyGate(action,scope){
    for(var round=0;round<6;round++){
      var blockers=W.obligationGateBlockers(st,action,'HD-V7QA',NOW,scope);
      if(!blockers.length)return true;
      var progressed=false;
      blockers.forEach(function(t){if(t.synthetic)return;
        var vCode=(t.verifyRoleCodes||[])[0]||'A4';
        var verifier=(t.evidence&&t.evidence.submittedBy===vCode)
          ? vCode+' — người xác minh độc lập' : vCode;
        if(t.state!=='SUBMITTED'){
          var pCode=(t.performRoleCodes||[]).filter(function(r){return r!==vCode;})[0]
            || (t.performRoleCodes||[])[0] || 'EPC';
          var performer=pCode===vCode ? pCode+' — người thực hiện' : pCode;
          if(!V7.submitTaskEvidence(st,t.id,evFor(t),performer,{now:NOW}).ok)return;}
        if(V7.verifyTaskEvidence(st,t.id,'approve',verifier,{now:NOW}).ok)progressed=true;});
      if(!progressed)return false;}
    return W.obligationGateBlockers(st,action,'HD-V7QA',NOW,scope).length===0;}
  var gateScope={workPlanId:'WP-V7QA',workerIds:['LD-V7-01','LD-V7-02'],
    equipmentIds:['TB-V7-01'],zone:'Khu A',swmsId:'SWMS-V7-01'};
  verifyGate('WORK_START',gateScope);
  verifyGate('PTW_ISSUE',gateScope);
  var ea=W.authorizeExecution(st,'WP-V7QA',{now:NOW});
  var ptw=W.addOperational(st,'ptw',{code:'PTW-V7-01',contractId:'HD-V7QA',title:'PTW hàn cắt WP-V7QA',zone:'Khu A',swmsId:'SWMS-V7-01',evidenceRef:'PTW-V7-001',status:'Đang thực hiện',workerIds:['LD-V7-01','LD-V7-02'],equipmentIds:['TB-V7-01']},{now:NOW});
  W.addOperational(st,'criticalControls',{code:'CC-V7-02',contractId:'HD-V7QA',name:'Che chắn tia lửa khu vực hàn',zone:'Khu A',status:'Chưa xác minh'});
  W.addOperational(st,'inspections',{code:'INS-V7-01',contractId:'HD-V7QA',title:'Kiểm tra điểm hàn Khu A',result:'Không đạt — phát hiện thiếu che chắn tia lửa',completedDate:TODAY});
  W.addOperational(st,'ncrs',{code:'NCR-V7-01',contractId:'HD-V7QA',title:'Thiếu che chắn tia lửa khi hàn cắt',level:'Minor',owner:'LD-V7-01',dueDate:TODAY});
  W.addOperational(st,'capas',{code:'CAPA-V7-01',contractId:'HD-V7QA',title:'Bổ sung màn che + đào tạo lại tổ hàn',linkedTo:'NCR-V7-01',owner:'LD-V7-01'});
  W.addSimopsScenario(st,{code:'SIMOPS-V7-01',title:'Hàn cắt gần khu vực nâng hạ Khu A',zone:'Khu A',contractIds:['HD-V7QA'],conflict:'Tia lửa hàn vs nâng hạ đồng thời',control:'Chờ Ban thi công điều phối ca',status:'Đang đánh giá'});
  var sync=V7.syncObligationTasks(st,{now:NOW});
  CCC.Store.save();
  return {ea:ea.ok,ptw:ptw.ok,tasks:st.obligationTasks.length,sync:sync.created};
})()`;

(async function main() {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: REPO, stdio: 'ignore' });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'v7-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox',
    '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  try {
    let targets = null;
    for (let i = 0; i < 40 && !targets; i++) { try { targets = await getJSON('http://127.0.0.1:' + CDP_PORT + '/json'); } catch (e) { await sleep(300); } }
    const page = targets.find(t => t.type === 'page');
    const cdp = new CDP(page.webSocketDebuggerUrl); await cdp.ready;
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
    const setSize = async (w, h) => { await cdp.send('Emulation.setDeviceMetricsOverride',
      { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 820 }); await sleep(300); };
    const go = async route => { await cdp.eval('location.hash="#/' + route + '"'); await sleep(700);
      await cdp.eval('if(window.CCC&&CCC.App&&CCC.App.render)CCC.App.render()'); await sleep(500);
      await cdp.eval('window.scrollTo(0,0)'); await sleep(200); };
    const scrollTo = async sel => { await cdp.eval(
      'var n=document.querySelector(' + JSON.stringify(sel) + '); if(n)n.scrollIntoView({block:"start"})');
      await sleep(350); };

    await setSize(1440, 1000);
    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:' + PORT + '/apps/contractor-command-center/index.html' });
    const ready = await cdp.waitFor('window.CCC&&CCC.Store&&CCC.V7Command&&CCC.Store.get().contractors.length===0');
    if (!ready) throw new Error('CCC workspace trống không mở được');
    const seed = await cdp.eval(SEED);
    console.log('SEED', JSON.stringify(seed));
    if (!seed.ea || !seed.ptw || seed.tasks < 30) throw new Error('Seed QA V7 không đạt EA/PTW/tasks');

    const screens = [
      ['daily', 'ws-home'],
      ['contractor360', 'ws-contractors?c=NT-V7QA&tab=command360'],
      ['obligations', 'ws-contractors?c=NT-V7QA&tab=obligations'],
      ['ptw-simulation', 'ws-ops']
    ];
    for (const [w, h, tag] of [[1440, 1000, 'pc1440'], [1180, 820, 'ipad1180'], [820, 1180, 'ipad820']]) {
      await setSize(w, h);
      for (const [name, route] of screens) {
        await go(route);
        if (name === 'daily') await scrollTo('#dailyCommand');
        if (name === 'contractor360' || name === 'obligations') await scrollTo('#passport');
        if (name === 'ptw-simulation') {
          await cdp.eval('var s=document.getElementById("opsColl"); if(s){s.value="ptw"; s.dispatchEvent(new Event("change",{bubbles:true}));}');
          await sleep(700);
          await cdp.eval('var t=[...document.querySelectorAll("h3")].find(function(x){return x.innerText.includes("Bản ghi gần nhất")}); if(t)t.scrollIntoView({block:"start"})');
          await sleep(350);
        }
        const txt = await cdp.eval('document.getElementById("view").innerText.slice(0,400)');
        console.log(tag, name, JSON.stringify(txt.slice(0, 120)));
        await cdp.shot('v7-' + tag + '-' + name + '.png');
      }
    }
    const files = fs.readdirSync(SHOTS).filter(f => f.endsWith('.png'));
    console.log('SHOTS ' + files.length + ' -> ' + SHOTS);
    if (files.length < 12) process.exitCode = 1;
  } finally {
    try { chrome.kill(); } catch (e) {}
    try { server.kill(); } catch (e) {}
  }
})().catch(e => { console.error('SHOTS ERROR', e); process.exit(1); });
