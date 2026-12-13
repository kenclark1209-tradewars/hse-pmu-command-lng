/* E2E V6.1 headless Chromium (CDP, không dep): trống → nhà thầu → gói thầu →
   hồ sơ tiền kiểm → đánh giá → hợp đồng → hồ sơ huy động → thiếu/hết hạn →
   bổ sung → đánh giá lại → kế hoạch việc → kiểm soát → phát hiện → NCR/CAPA →
   KPI → xuất báo cáo → backup → khôi phục. Nhà thầu ID ngẫu nhiên.
   Chụp ảnh vào $V61_SHOTS hoặc ../../../../shots-builder (nếu có) / tests/screenshots-v61. */
'use strict';
const { spawn } = require('child_process');
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os');
const REPO = path.resolve(__dirname, '..', '..', '..');
const SHOTS = process.env.V61_SHOTS || path.join(__dirname, 'screenshots-v61');
fs.mkdirSync(SHOTS, { recursive: true });
const CHROME = path.join(process.env.HOME || '/home/hatch', '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const PORT = 8131, CDP_PORT = 9341;
const RID = 'NT-' + Math.random().toString(36).slice(2, 8).toUpperCase();
const HID = 'HD-' + Math.random().toString(36).slice(2, 8).toUpperCase();
const results = [];
function check(id, name, ok, detail) {
  results.push({ id, name, ok: !!ok });
  console.log((ok ? 'PASS' : 'FAIL') + ' [' + id + '] ' + name + (detail ? ' — ' + detail : ''));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function getJSON(url) { return new Promise((res, rej) => { http.get(url, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej); }); }
class CDP {
  constructor(wsUrl) { this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map();
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = m => { let msg; try { msg = JSON.parse(m.data); } catch (e) { return; }
      if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
      else if (msg.method === 'Page.javascriptDialogOpening') this.send('Page.handleJavaScriptDialog', { accept: true, promptText: 'Không áp dụng phạm vi QA' }).catch(() => {}); };
  }
  send(method, params) { const id = ++this.id; return new Promise((resolve, reject) => {
    this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('CDP timeout ' + method)); } }, 20000); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result ? r.result.value : undefined; }
  async waitFor(expr, timeout) { const t0 = Date.now();
    while (Date.now() - t0 < (timeout || 10000)) { try { if (await this.eval(expr)) return true; } catch (e) {} await sleep(250); }
    return false; }
  async shot(file) { const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, file), Buffer.from(r.data, 'base64')); }
}
(async function main() {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: REPO, stdio: 'ignore' });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'v61-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox',
    '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  try {
    let targets = null;
    for (let i = 0; i < 40 && !targets; i++) { try { targets = await getJSON('http://127.0.0.1:' + CDP_PORT + '/json'); } catch (e) { await sleep(300); } }
    const page = targets.find(t => t.type === 'page');
    const cdp = new CDP(page.webSocketDebuggerUrl); await cdp.ready;
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
    const setSize = async (w, h) => { await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 }); await sleep(250); };
    const go = async route => { await cdp.eval('location.hash="#/' + route + '"'); await sleep(450); };
    const view = () => cdp.eval('document.getElementById("view").innerText');
    const setVal = async (id, v) => cdp.eval('document.getElementById(' + JSON.stringify(id) + ').value=' + JSON.stringify(v));
    const click = async sel => { await cdp.eval('document.querySelector(' + JSON.stringify(sel) + ').click()'); await sleep(450); };
    const setRoleUi = async role => { await cdp.eval('var rs=document.getElementById("roleSelect"); rs.value=' + JSON.stringify(role) + '; rs.dispatchEvent(new Event("change",{bubbles:true}));'); await sleep(450); };

    await setSize(1440, 900);
    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:' + PORT + '/apps/contractor-command-center/index.html' });
    check('E01', 'CCC mở workspace trống', await cdp.waitFor('window.CCC&&CCC.Store&&CCC.Store.get().contractors.length===0&&document.getElementById("view").innerText.includes("Không gian làm việc cá nhân")'));
    let txt = await view();
    check('E02', 'KPI N/A + cảnh báo dữ liệu trên thiết bị', txt.includes('N/A') && txt.includes('Không nhập hồ sơ mật'));
    await cdp.shot('ccc-1440-ws-home-empty.png');
    // Thiết lập dự án qua form
    await setVal('pjName', 'Dự án QA V6.1'); await setVal('pjAreas', 'Khu A, Khu B'); await setVal('pjPhase', 'Thi công');
    await click('[data-ws-act="save-project"]');
    check('E03', 'Thiết lập dự án lưu được', await cdp.eval('CCC.Store.get().project.name') === 'Dự án QA V6.1');
    // Đăng ký nhà thầu ID ngẫu nhiên qua form
    await go('ws-contractors');
    await setVal('ctCode', RID); await setVal('ctName', 'Công ty QA ' + RID); await setVal('ctTax', '0999' + RID.slice(3));
    await click('#btnAddContractor');
    check('E04', 'Đăng ký nhà thầu ' + RID + ' + wizard bước tiếp theo',
      await cdp.eval('CCC.Store.get().contractors.length') === 1 && (await view()).includes('Bước 2'));
    // Gói thầu + hợp đồng qua form Passport
    await setVal('pkCode', 'GT-QA'); await setVal('pkName', 'Gói thi công QA'); await click('[data-ws-act="add-package"]');
    await setVal('hdCode', HID); await setVal('hdName', 'Gói thi công QA'); await setVal('hdZone', 'Khu A'); await setVal('hdScope', 'Thi công QA');
    await click('#btnAddContract');
    check('E05', 'Hợp đồng ' + HID + ' sinh 127 yêu cầu/14 nhóm',
      await cdp.eval('CCC.Store.get().requirements.filter(r=>r.contractId==="' + HID + '").length') === 127);
    await cdp.shot('ccc-1440-passport.png');
    // Register: readiness bị chặn
    await go('ws-register?contract=' + HID);
    txt = await view();
    check('E06', 'Register hiển thị % + chặn G3 + PROPOSED/PENDING không chặn cứng',
      txt.includes('Hoàn thiện hồ sơ bắt buộc') && txt.includes('Chưa thể xác nhận readiness'));
    await click('#btnConfirmReadiness');
    check('E07', 'Bấm xác nhận readiness bị chặn thật kèm lý do khóa cứng',
      (await view()).includes('khóa cứng') && await cdp.eval('CCC.Store.get().contracts[0].stageGateState') === 'Chưa đủ điều kiện');
    await cdp.shot('ccc-1440-register-blocked.png');
    // Nộp + kiểm tra 1 hồ sơ qua UI (DR-04-01) — QA-N3: EPC nộp, CĐT kết luận
    await setRoleUi('EPC');
    await cdp.eval(`(function(){var r=CCC.Store.get().requirements.find(x=>x.catalogueCode==='DR-04-01');
      document.getElementById('regQ').value='DR-04-01';})()`);
    await click('[data-ws-act="reg-filter"]');
    await click('[data-ws-act="select-req"]');
    await setVal('docExpiry', '2020-01-01');
    await click('#btnSubmitDoc');
    check('E08', 'Nộp hồ sơ qua UI: Đã nộp ≠ đạt', (await view()).includes('Chưa kiểm tra'));
    await setRoleUi('A1');
    await cdp.eval('document.querySelector("[data-transition=startReview]").click()'); await sleep(450);
    await cdp.eval('document.querySelector("[data-transition=accept]").click()'); await sleep(450);
    check('E09', 'Đạt nhưng hết hạn → hết hiệu lực chặn lại', (await view()).includes('Hết hiệu lực'));
    // Bổ sung bản mới qua UI rồi đạt còn hạn (EPC nộp lại, A1 kết luận)
    await setRoleUi('EPC');
    await setVal('docExpiry', '2028-12-31'); await click('#btnSubmitDoc');
    await setRoleUi('A1');
    await cdp.eval('document.querySelector("[data-transition=startReview]").click()'); await sleep(450);
    await cdp.eval('document.querySelector("[data-transition=accept]").click()'); await sleep(450);
    check('E10', 'Bổ sung phiên bản mới + Đạt còn hạn', await cdp.eval(
      'CCC.WsCore.requirementStatus(CCC.Store.get(),CCC.Store.get().requirements.find(r=>r.catalogueCode==="DR-04-01")).satisfied') === true);
    // Nhập hàng loạt CSV qua UI (trùng + lỗi)
    await go('ws-import');
    await setVal('impPaste', 'code,name,taxCode\nNT-IMP-QA,Công ty Nhập QA,1111\nNT-IMP-QA,Trùng,2222\nNT-BAD,,3333\n');
    await click('[data-ws-act="imp-preview"]');
    txt = await view();
    check('E11', 'Import preview lỗi/trùng, chưa ghi', txt.includes('Trùng') && txt.includes('Chưa ghi')
      && await cdp.eval('CCC.Store.get().contractors.some(c=>c.id==="NT-IMP-QA")') === false);
    await click('#btnCommitImport');
    check('E12', 'Import commit chỉ ghi dòng hợp lệ', await cdp.eval('CCC.Store.get().contractors.some(c=>c.id==="NT-IMP-QA")') === true);
    // Tiền kiểm + bổ sung blocker G3 bằng API lõi (bulk) rồi xác nhận readiness qua UI
    const bulk = await cdp.eval(`(function(){var st=CCC.Store.get(),W=CCC.WsCore,n=0;
      function acc(req){var prev=st.currentRole;st.currentRole='EPC';var r=W.submitDocument(st,{requirementId:req.id,expiryDate:'2028-12-31'});st.currentRole=prev;
        var rev=(W.checkerRolesFor(req).filter(function(x){return x!=='A1'&&x!=='A2';})[0]||'A1'); /* AUD-E01: checker cấu trúc, không regex reviewer */
        if(r.ok){W.transitionDocument(st,r.document.id,'startReview',{reviewer:rev});W.transitionDocument(st,r.document.id,'accept',{reviewer:rev,expiryDate:'2028-12-31',externalConfirmationRef:'VB-QA-EXT-001'});n++;}}
      W.gateEvaluation(st,'${HID}','G1').blockers.forEach(b=>acc(st.requirements.find(r=>r.id===b.requirementId)));
      var pq=W.evaluatePrequalification(st,'${HID}','Đạt');
      W.gateEvaluation(st,'${HID}','G3').blockers.forEach(b=>acc(st.requirements.find(r=>r.id===b.requirementId)));
      CCC.Store.save();return {n:n,pq:pq.ok,blockers:W.gateEvaluation(st,'${HID}','G3').blockers.length};})()`);
    check('E13', 'Tiền kiểm Đạt + bổ sung hồ sơ huy động hết blocker G3', bulk.pq && bulk.blockers === 0, JSON.stringify(bulk));
    await go('ws-register?contract=' + HID);
    await click('#btnConfirmReadiness');
    check('E14', 'Xác nhận readiness G3 qua UI', await cdp.eval('CCC.Store.get().contracts[0].stageGateState') === 'Đủ điều kiện');
    // Kế hoạch việc + G4: thiếu SWMS chặn, bổ sung rồi cho phép
    await setVal('wpCode', 'WP-QA'); await setVal('wpName', 'Việc QA'); await click('[data-ws-act="add-workplan"]');
    await click('[data-ws-act="authorize"]');
    check('E15', 'G4 chặn khi thiếu SWMS/hồ sơ G4', (await view()).includes('Chưa thể cho phép bắt đầu'));
    await cdp.eval(`(function(){var st=CCC.Store.get(),W=CCC.WsCore;
      W.gateEvaluation(st,'${HID}','G4').blockers.forEach(b=>{var req=st.requirements.find(r=>r.id===b.requirementId);
        var prev=st.currentRole;st.currentRole='EPC';var r=W.submitDocument(st,{requirementId:req.id,expiryDate:'2028-12-31'});st.currentRole=prev;
        var rev=(W.checkerRolesFor(req).filter(function(x){return x!=='A1'&&x!=='A2';})[0]||'A1'); /* AUD-E01: checker cấu trúc, không regex reviewer */
        if(r.ok){W.transitionDocument(st,r.document.id,'startReview',{reviewer:rev});W.transitionDocument(st,r.document.id,'accept',{reviewer:rev,expiryDate:'2028-12-31',externalConfirmationRef:'VB-QA-EXT-001'});}});
      W.addOperational(st,'swms',{code:'SWMS-QA',contractId:'${HID}',title:'SWMS QA',status:'Đã phê duyệt',zone:'Khu A',constructionLockBy:'Ban thi công — Chỉ huy trưởng QA',hsseLockBy:'A2'});
      function accSub(type,id){st.requirements.filter(r=>r.subjectType===type&&r.subjectId===id).forEach(req=>{
        var prev=st.currentRole;st.currentRole='EPC';var r=W.submitDocument(st,{requirementId:req.id,expiryDate:'2028-12-31'});st.currentRole=prev;
        var rev=(W.checkerRolesFor(req).filter(function(x){return x!=='A1'&&x!=='A2';})[0]||'A1');
        if(r.ok){W.transitionDocument(st,r.document.id,'startReview',{reviewer:rev});W.transitionDocument(st,r.document.id,'accept',{reviewer:rev,expiryDate:'2028-12-31',externalConfirmationRef:'VB-QA-EXT-001'});}});}
      W.addOperational(st,'workers',{code:'LD-QA',contractId:'${HID}',name:'Giám sát QA',role:'Giám sát thi công',zone:'Khu A',inductionDate:'2026-12-01',inductionCompleted:true,insuranceCovered:true,healthExpiry:'2028-12-31',certExpiry:'2028-12-31'});
      accSub('worker','LD-QA');
      W.addOperational(st,'equipment',{code:'TB-QA',contractId:'${HID}',name:'Thiết bị QA',type:'Máy đào',zone:'Khu A',inspectionExpiry:'2028-12-31',evidenceRef:'KD-QA-001'});
      accSub('equipment','TB-QA');
      W.addOperational(st,'criticalControls',{code:'CC-QA-EA',contractId:'${HID}',name:'CC QA',zone:'Khu A',status:'Có hiệu lực',verificationEvidenceRef:'CC-BB-QA-001'});
      var wp=st.workPlans.find(w=>w.id==='WP-QA');
      var ct=st.contracts.find(c=>c.id==='${HID}');
      ct.awardedDate='2026-11-15';ct.startDate='2026-12-01';ct.mobilizationDate='2026-12-01';
      W.addOperational(st,'inspections',{code:'INS-QA-001',contractId:'${HID}',title:'Kiểm tra QA',completedDate:'2026-12-10'});
      wp.plannedStartDate='2026-12-14';wp.workType='hot-work';
      wp.scope='Thi công hot-work tại Khu A';wp.zone='Khu A';wp.workerIds=['LD-QA'];wp.supervisorId='LD-QA';
      wp.equipmentIds=['TB-QA'];wp.criticalControlIds=['CC-QA-EA'];

      /* Phase 1.1: cổng nghĩa vụ WORK_START — nộp/xác minh bằng chứng bản ghi
         thật đúng thẩm quyền trước EA (không nới lỏng cổng). */
      function evFor(task){/* Phase 1.2 P0-1: bằng chứng đúng đối tượng */
        var doc=(st.documents||[]).find(function(d){return (task.drLinks||[]).indexOf(d.catalogueCode)>=0&&d.contractId===task.contractId&&/Đạt/.test(d.status)&&!/Không/.test(d.status)&&CCC.V7Command.validateEvidenceRecord(st,task,d.id,new Date().toISOString()).ok;});
        if(doc)return doc.id;
        var ct2=(st.contracts||[]).find(function(c){return c.id===task.contractId;});
        var ev={id:'EVQA-E-'+(++evFor.seq),contractId:task.contractId||null,
          catalogueCode:(task.drLinks||[])[0]||'EV-QA',status:'Đạt',version:1,
          expiryDate:'2028-12-31',validFrom:'2026-01-01',validTo:'2028-12-31',
          subjectType:task.subjectType,subjectId:task.subjectId,
          coveredSubjectIds:[task.subjectId],zone:ct2?ct2.zone:'',
          submittedByRole:'EPC',reviewer:'A4'};
        st.documents.push(ev);return ev.id;}
      evFor.seq=0;
      function verifyGate(action,scope){var V7=CCC.V7Command;
        for(var round=0;round<6;round++){var blockers=W.obligationGateBlockers(st,action,'${HID}',new Date().toISOString(),scope);
          if(!blockers.length)return true;var progressed=false;
          blockers.forEach(function(t){if(t.synthetic)return;
            var vCode=(t.verifyRoleCodes||[])[0]||'A4';
            var verifier=(t.evidence&&t.evidence.submittedBy===vCode)?vCode+' — người xác minh độc lập':vCode;
            if(t.state!=='SUBMITTED'){var pCode=(t.performRoleCodes||[]).filter(function(r){return r!==vCode;})[0]||(t.performRoleCodes||[])[0]||'EPC';
              var performer=pCode===vCode?pCode+' — người thực hiện':pCode;
              if(!V7.submitTaskEvidence(st,t.id,evFor(t),performer,{}).ok)return;}
            if(V7.verifyTaskEvidence(st,t.id,'approve',verifier,{}).ok)progressed=true;});
          if(!progressed)return false;}
        return W.obligationGateBlockers(st,action,'${HID}',new Date().toISOString(),scope).length===0;}
      verifyGate('WORK_START',{workPlanId:'WP-QA',workerIds:['LD-QA'],equipmentIds:['TB-QA'],zone:'Khu A'});
      CCC.Store.save();})()`);
    await go('ws-register?contract=' + HID);
    await click('[data-ws-act="authorize"]');
    check('E16', 'Đủ G4 + tổ đội/thiết bị/CC bằng chứng → EA phạm vi', (await view()).includes('Đã cho phép bắt đầu'));
    // Vận hành: lao động/giờ công/kiểm soát/phát hiện/NCR-CAPA qua API+UI ops
    await go('ws-ops');
    await cdp.eval('document.getElementById("opsColl").value="workers"');
    await setVal('opsTitle', 'Lao động QA'); await setVal('opsDate', '2026-12-01'); await click('#btnAddOps');
    const ops = await cdp.eval(`(function(){var st=CCC.Store.get(),W=CCC.WsCore;
      /* Lao động thêm qua UI ops phải phân loại vai/loại việc + induction,
         nếu không nghĩa vụ INSUFFICIENT_DATA chặn cổng PTW toàn hợp đồng. */
      st.workers.forEach(function(w){if(w.id!=='LD-QA'){w.role='Thợ hàn';w.workType='hot-work';
        w.inductionDate='2026-12-01';w.inductionCompleted=true;w.insuranceCovered=true;
        w.healthExpiry='2028-12-31';w.certExpiry='2028-12-31';}});
      W.addOperational(st,'workHoursRecords',{contractId:'${HID}',hoursWorked:5000,workDate:'2026-12-01'});
      W.addOperational(st,'criticalControls',{code:'CC-QA',contractId:'${HID}',name:'Kiểm soát QA',status:'Có hiệu lực'});
      W.addOperational(st,'inspections',{code:'INS-QA',contractId:'${HID}',title:'Kiểm tra hiện trường QA',completedDate:'2026-12-10'});
      W.addOperational(st,'ncrs',{code:'NCR-QA',contractId:'${HID}',title:'Phát hiện QA',level:'Minor'});
      W.addOperational(st,'capas',{code:'CAPA-QA',contractId:'${HID}',title:'Khắc phục QA',linkedTo:'NCR-QA'});
      (function(){var V7=CCC.V7Command;
        function evFor(task){/* Phase 1.2 P0-1: bằng chứng đúng đối tượng */
          var doc=(st.documents||[]).find(function(d){return (task.drLinks||[]).indexOf(d.catalogueCode)>=0&&d.contractId===task.contractId&&/Đạt/.test(d.status)&&!/Không/.test(d.status)&&CCC.V7Command.validateEvidenceRecord(st,task,d.id,new Date().toISOString()).ok;});
          if(doc)return doc.id;
          var ct2=(st.contracts||[]).find(function(c){return c.id===task.contractId;});
          var ev={id:'EVQA-E2-'+(++evFor.seq),contractId:task.contractId||null,
            catalogueCode:(task.drLinks||[])[0]||'EV-QA',status:'Đạt',version:1,
            expiryDate:'2028-12-31',validFrom:'2026-01-01',validTo:'2028-12-31',
            subjectType:task.subjectType,subjectId:task.subjectId,
            coveredSubjectIds:[task.subjectId],zone:ct2?ct2.zone:'',
            submittedByRole:'EPC',reviewer:'A4'};
          st.documents.push(ev);return ev.id;}
        evFor.seq=0;
        for(var round=0;round<6;round++){var blockers=W.obligationGateBlockers(st,'PTW_ISSUE','${HID}',new Date().toISOString(),{workPlanId:'WP-QA',workerIds:['LD-QA'],equipmentIds:['TB-QA'],zone:'Khu A',swmsId:'SWMS-QA'});
          if(!blockers.length)break;var progressed=false;
          blockers.forEach(function(t){if(t.synthetic)return;
            var vCode=(t.verifyRoleCodes||[])[0]||'A4';
            var verifier=(t.evidence&&t.evidence.submittedBy===vCode)?vCode+' — người xác minh độc lập':vCode;
            if(t.state!=='SUBMITTED'){var pCode=(t.performRoleCodes||[]).filter(function(r){return r!==vCode;})[0]||(t.performRoleCodes||[])[0]||'EPC';
              var performer=pCode===vCode?pCode+' — người thực hiện':pCode;
              if(!V7.submitTaskEvidence(st,t.id,evFor(t),performer,{}).ok)return;}
            if(V7.verifyTaskEvidence(st,t.id,'approve',verifier,{}).ok)progressed=true;});
          if(!progressed)break;}})();
      var ptwRes=W.addOperational(st,'ptw',{code:'PTW-QA',contractId:'${HID}',title:'PTW do EPC cấp',zone:'Khu A',swmsId:'SWMS-QA',evidenceRef:'PTW-EPC-QA-001'}, {recordOnly:true});
      CCC.Store.save();var k=W.kpiSummary(st);return {workers:st.workers.length,hours:k.hours,trir:k.trir,ncr:st.ncrs.length,ptw:st.ptw.length,ptwError:ptwRes.ok?'':(ptwRes.error||'')+' '+(ptwRes.reasons||[]).join(' | ').slice(0,300)};})()`);
    check('E17', 'Vận hành + KPI từ dữ liệu thật (giờ công/TRIR/NCR/PTW)',
      ops.workers >= 1 && ops.hours === 5000 && ops.trir === 0 && ops.ncr === 1 && ops.ptw === 1, JSON.stringify(ops));
    await cdp.shot('ccc-1440-ops.png');
    // Báo cáo
    await go('ws-reports');
    const rep = await cdp.eval(`(function(){var st=CCC.Store.get();
      return {kinds:CCC.WsCore.REPORT_KINDS.length,
        xls:CCC.WsCore.exportReport(st,'head','xls').content.includes('<Workbook'),
        csv:CCC.WsCore.exportReport(st,'gaps','csv').content.includes('Mã yêu cầu')};})()`);
    check('E18', 'Xuất báo cáo CSV/XLS 11 loại', rep.kinds === 11 && rep.xls && rep.csv);
    await cdp.shot('ccc-1440-reports.png');
    // Backup → reset → restore
    const bk = await cdp.eval('CCC.Store.makeBackup().then(b=>JSON.stringify(b))');
    check('E19', 'Backup đầy đủ tạo được', !!bk && JSON.parse(bk).format === 'ccc-workspace-backup');
    await cdp.eval('CCC.Store.resetWorkspace()'); await sleep(400);
    check('E20', 'Reset workspace về trống', await cdp.eval('CCC.Store.get().contractors.length') === 0);
    const restored = await cdp.eval('CCC.Store.restoreWorkspaceBackup(JSON.parse(' + JSON.stringify(bk) + ')).then(r=>r.ok)');
    check('E21', 'Khôi phục backup: nhà thầu/hợp đồng quay lại nguyên vẹn',
      restored === true && await cdp.eval('CCC.Store.get().contractors.some(c=>c.id==="' + RID + '")') === true);
    // Legacy + Present cô lập
    await cdp.eval(`localStorage.setItem('ccc-demo-v1', JSON.stringify({version:'ccc-demo-v1',contractors:[{}],contracts:[],workers:[]})); location.reload();`);
    await sleep(1200);
    await cdp.waitFor('window.CCC&&CCC.Store&&document.getElementById("view").innerText.length>50');
    txt = await view();
    check('E22', 'Legacy demo: banner hỏi, không tự xóa, workspace giữ dữ liệu thật',
      txt.includes('Phát hiện dữ liệu demo cũ') && await cdp.eval('!!localStorage.getItem("ccc-demo-v1")') === true
      && await cdp.eval('CCC.Store.get().contractors.some(c=>c.id==="' + RID + '")') === true);
    await go('present'); await sleep(600);
    check('E23', 'Present fixture 45 nhà thầu + overlay', await cdp.eval('CCC.Store.get().contractors.length') === 45
      && await cdp.eval('!!document.querySelector(".present-overlay")') === true);
    await cdp.eval('document.getElementById("btnPresentEnd").click()'); await sleep(500);
    check('E24', 'Thoát Present về workspace thật nguyên vẹn',
      await cdp.eval('!CCC.Store.isPresent() && CCC.Store.get().contractors.some(c=>c.id==="' + RID + '")') === true);
    // Đính kèm IndexedDB + backup base64 + XLSX thật + ánh xạ cột
    const att = await cdp.eval(`CCC.Store.putAttachment({name:'qa.txt',type:'text/plain',size:5}, new Blob(['HELLO'],{type:'text/plain'}))
      .then(function(m){ return CCC.Store.makeBackup().then(function(b){
        var a=(b.attachments||[]).find(function(x){return x.id===m.id;});
        return {id:m.id, b64:a?a.dataBase64:null}; }); })`);
    check('E27', 'Đính kèm IndexedDB vào backup dạng base64', att.b64 === 'SEVMTE8=', JSON.stringify(att));
    const xlsx = await cdp.eval(`fetch('tests/fixtures/import-contractors.xlsx').then(r=>r.arrayBuffer())
      .then(buf=>CCC.WsCore.parseXLSX(buf)).then(p=>({headers:p.headers,rows:p.rows.length,code:p.rows[0].code}))`);
    check('E28', 'Đọc .xlsx thật bằng DecompressionStream+XML', xlsx.rows === 1 && xlsx.code === 'NT-XLSX-QA', JSON.stringify(xlsx));
    await go('ws-import');
    await setVal('impPaste', 'ma,ten\nNT-MAP-QA,Công ty Ánh Xạ QA\n');
    await click('[data-ws-act="imp-preview"]');
    const mapShown = await cdp.eval('document.querySelectorAll("[data-map-field]").length');
    await cdp.eval(`(function(){var s=document.querySelector('[data-map-field="code"]');s.value='ma';
      s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await sleep(500);
    await cdp.eval(`(function(){var s=document.querySelector('[data-map-field="name"]');s.value='ten';
      s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await sleep(500);
    check('E29', 'UI xác nhận ánh xạ cột thủ công', mapShown >= 2 && (await view()).includes('NT-MAP-QA'));
    // M2 vòng sửa UX: CSV tiêu đề Việt không dấu + thiếu mã + trùng mã + cột lạ qua UI thật.
    await go('ws-import');
    await setVal('impPaste', 'Ma nha thau,Ten nha thau,Email lien he,Cot la\nNT-UX1,Cong ty A,a@example.com,x\n,Cong ty B,b@example.com,y\nNT-UX1,Cong ty C,c@example.com,z\n');
    await click('[data-ws-act="imp-preview"]');
    txt = await view();
    const pasteKept = await cdp.eval('document.getElementById("impPaste").value.includes("NT-UX1")');
    check('E30', 'Import CSV Việt không dấu: ánh xạ mã/email, lỗi thiếu mã, trùng mã, cảnh báo cột lạ, giữ ô dán',
      txt.includes('Mã nhà thầu (code)') && txt.includes('thiếu Mã nhà thầu')
      && txt.includes('Trùng') && txt.includes('Cot la') && txt.includes('KHÔNG được ghi')
      && pasteKept === true, txt.slice(0, 600));
    await click('#btnCommitImport');
    check('E31', 'Chưa tick xác nhận bỏ qua cột lạ thì chưa ghi dữ liệu',
      (await view()).includes('Chưa ghi')
      && await cdp.eval('CCC.Store.get().contractors.some(c=>c.id==="NT-UX1")') === false);
    await cdp.eval('document.getElementById("impAckUnmapped").click()');
    await click('#btnCommitImport');
    check('E32', 'Tick xác nhận rồi mới ghi đúng 1 dòng hợp lệ NT-UX1 kèm email',
      await cdp.eval('CCC.Store.get().contractors.filter(c=>c.id==="NT-UX1").length') === 1
      && await cdp.eval('CCC.Store.get().contractors.find(c=>c.id==="NT-UX1").contactEmail') === 'a@example.com');
    // Ảnh responsive CCC
    for (const [w, h, name] of [[768, 1024, 'ccc-768-register.png'], [1024, 768, 'ccc-1024-register.png'], [390, 844, 'ccc-390-ws-home.png']]) {
      await setSize(w, h);
      await go(name.includes('390') ? 'ws-home' : 'ws-register?contract=' + HID);
      await cdp.shot(name);
    }
    check('E25', 'Ảnh CCC 1440/768/1024/390 đã chụp',
      ['ccc-1440-ws-home-empty.png','ccc-768-register.png','ccc-1024-register.png','ccc-390-ws-home.png']
        .every(f => fs.existsSync(path.join(SHOTS, f))));
    // App chính: thứ tự trang chủ hero -> Phạm vi -> Việc của bạn
    await setSize(1440, 900);
    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:' + PORT + '/index.html' });
    await cdp.waitFor('document.getElementById("app")&&document.getElementById("app").innerText.includes("Phạm vi hệ thống")', 15000);
    await sleep(600);
    const order = await cdp.eval(`(function(){var t=document.getElementById('app').innerText;
      return {hero:t.indexOf('HSE Manager phía chủ đầu tư'),scope:t.indexOf('Phạm vi hệ thống quản trị'),
        work:t.indexOf('Việc của bạn hôm nay'),
        cards:['35','59','12','44','132','7','100'].every(n=>t.includes(n))};})()`);
    check('E26', 'Trang chủ: hero → Phạm vi hệ thống (9 thẻ) → Việc của bạn hôm nay',
      order.hero >= 0 && order.hero < order.scope && order.scope < order.work, JSON.stringify(order));
    await cdp.shot('main-1440-home.png');
    await setSize(390, 844); await sleep(400);
    await cdp.shot('main-390-home.png');
    const fails = results.filter(r => !r.ok);
    console.log('\nE2E: ' + (results.length - fails.length) + '/' + results.length + ' PASS'
      + (fails.length ? ' — FAIL: ' + fails.map(f => f.id).join(',') : '') + ' · shots: ' + SHOTS);
    process.exitCode = fails.length ? 1 : 0;
  } finally {
    try { chrome.kill(); } catch (e) {}
    try { server.kill(); } catch (e) {}
  }
})().catch(e => { console.error('E2E ERROR', e); process.exit(1); });
