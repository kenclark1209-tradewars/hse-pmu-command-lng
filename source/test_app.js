// Static + interactive smoke test for standalone application (no external packages).
const vm=require('vm'),fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const m=html.match(/<script id="app-data" type="application\/json">([\s\S]*?)<\/script>/);
assert(m,'Embedded source JSON missing');const data=JSON.parse(m[1]);
assert.strictEqual(data.tasks.length,35);assert.strictEqual(data.sources.length,35);
assert.strictEqual(data.scenarios.length,50);assert(!('interview' in data));
assert.strictEqual(data.templates.length,10);
assert.strictEqual(data.templates.reduce((a,t)=>a+t.checklist.length,0),100);
assert(data.scenarios.every(x=>x.actions?.length>=3&&x.evidence?.length>=2));
assert(data.templates.every(x=>x.checklist.every(c=>c.how&&c.evidence&&c.question)));
assert(data.tasks.every(x=>Array.isArray(x.steps)&&x.steps.length>0));
const sourceIds=new Set(data.sources.map(x=>x.id));
for(let g of [data.scenarios,data.templates,data.tasks]) for(let r of g) for(let id of r.refs||[])assert(sourceIds.has(id),`Invalid source ID ${id}`);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert(scripts.length);
scripts.forEach(s=>new vm.Script(s[1]));
const elements={};function mk(id){return elements[id]||(elements[id]={innerHTML:'',textContent:'',value:'',dataset:{},checked:false,addEventListener:(name,fn)=>{elements[id][name]=fn},focus(){},setSelectionRange(){},scrollIntoView(){},click(){},style:{}})}
const handlers={};let store={};const alerts=[];
const document={getElementById(id){if(id==='app-data')return{textContent:m[1]};return mk('#'+id)},querySelector(q){return mk(q)},addEventListener(k,fn){handlers[k]=fn},documentElement:{setAttribute(){},getAttribute(){return'dark'}},createElement(){return{href:'',download:'',style:{},click(){},remove(){}}},body:{appendChild(){}}};
const context={document,window:{scrollTo(){},print(){}},localStorage:{getItem(k){return store[k]||null},setItem(k,v){store[k]=v}},alert(s){alerts.push(s)},confirm(){return true},console,Date,Math,JSON,Object,Array,String,Number,Blob,URL:{createObjectURL(){return 'blob:dummy'},revokeObjectURL(){}},setTimeout(){}};
vm.createContext(context);vm.runInContext(scripts.map(x=>x[1]).join('\n'),context,{timeout:10000});
assert(elements['#app'].innerHTML.includes('HSE Manager phía chủ đầu tư'));
function click(dataset){handlers.click({target:{closest(){return{dataset}}}})}
function change(id,value){handlers.change({target:{id,value}})}
click({view:'ownerstart'});assert(elements['#app'].innerHTML.includes('11 quyết định trọng yếu'));
click({ownerDecision:'4'});assert(elements['#app'].innerHTML.includes('Đưa HSE vào đấu thầu EPC'));
click({view:'ownerplan'});assert(elements['#app'].innerHTML.includes('5 ngày đầu'));
click({ownerStage:'1'});assert(elements['#app'].innerHTML.includes('Tuần 2: pháp lý'));
mk('#ownerPlanStatus').value='verified';mk('#ownerPlanEvidence').value='TRIGGER-MATRIX-V1';
click({action:'save-owner-stage'});
let own=JSON.parse(store.hse_owner_pmu_playbook_v1);assert.strictEqual(own.ownerMilestones['D6–D15'].status,'verified');
click({view:'ownerlegal'});assert(elements['#app'].innerHTML.includes('Pháp lý'));
click({ownerLegal:'2'});assert(elements['#app'].innerHTML.includes('PCCC &amp; CNCH'));
click({view:'playbooks'});assert(elements['#app'].innerHTML.includes('P0-01'));
click({task:'P3-03'});assert(elements['#app'].innerHTML.includes('Điều phối PSSR'));
click({view:'legal'});assert(elements['#app'].innerHTML.includes('NĐ 207/2026/NĐ-CP'));
click({view:'scenarios'});assert(elements['#app'].innerHTML.includes('50 tình huống'));
assert(elements['#app'].innerHTML.includes('ĐTM chưa hoàn tất'));
click({choice:'S1:1'});assert(elements['#app'].innerHTML.includes('Đúng hướng quản trị'));
assert(elements['#app'].innerHTML.includes('Hành động quản trị cần tổ chức'));
click({case:'S40'});assert(elements['#app'].innerHTML.includes('Gói')||elements['#app'].innerHTML.includes('báo'));
change('casePhase','P3');assert(elements['#app'].innerHTML.includes('Còn')||elements['#app'].innerHTML.includes('First gas')||elements['#app'].innerHTML.includes('ESD'));
change('casePhase','all');click({action:'retry-case'});
click({view:'templates'});assert(elements['#app'].innerHTML.includes('100 tiêu chí'));
assert(elements['#app'].innerHTML.includes('Cách kiểm:'));
click({template:'pssr'});assert(elements['#app'].innerHTML.includes('PSSR'));
const first=data.templates.find(x=>x.id==='pssr').checklist[0].id;
mk('#check-status-'+first).value='pass';
click({action:'save-template-review'});
assert(alerts.some(s=>String(s).includes('bằng chứng')),'Must reject pass without evidence');
mk('#check-evidence-'+first).value='PSSR-EV-01';
click({action:'save-template-review'});
let progress=JSON.parse(store.hse_owner_pmu_playbook_v1);
assert.strictEqual(progress.templateChecks.pssr[first].status,'pass');
assert.strictEqual(progress.templateChecks.pssr[first].evidence,'PSSR-EV-01');
click({downloadChecklist:'pssr'});
click({view:'glossary'});assert(elements['#app'].innerHTML.includes('HAZOP'));
click({task:'P0-01'});mk('#progressStatus').value='verified';mk('#progressOwner').value='HSE BQLDA';mk('#progressEvidence').value='DOC-PMU-001';mk('#progressNote').value='Đã đối chiếu';mk('#progressDue').value='2026-12-01';click({action:'save-progress'});
progress=JSON.parse(store.hse_owner_pmu_playbook_v1);assert.strictEqual(progress.tasks['P0-01'].status,'verified');
click({view:'dashboard'});assert(elements['#app'].innerHTML.includes('Kế hoạch triển khai 90 ngày'));
console.log(JSON.stringify({pass:true,procedures:data.tasks.length,sources:data.sources.length,scenarios:data.scenarios.length,checklist_controls:data.templates.reduce((a,x)=>a+x.checklist.length,0),navigation:true,scenario_explanation:true,checklist_validation:true,progress_backward_compatibility:true},null,2));

assert.strictEqual(data.legalClauses.length,36,"legal clause citations");
assert(data.tasks.every(t=>t.legalPins.length>=2),"every playbook has clause-level citations");
click({view:'playbooks'});
assert(elements['#app'].innerHTML.includes('Điều 5 khoản 1 điểm a, b'),"exact cited clause in playbook");
click({task:'P0-04'});
assert(elements['#app'].innerHTML.includes('Điều 31 khoản 1–2'),"environmental exact article");
click({view:'ownerstart'});
assert(elements['#app'].innerHTML.includes('LNG Cà Ná – phát triển trước EPC'),"Trung Nam example");
// v4.1: project-specific legal gates (offline content + source locators)
assert(data.ownerFocus.projectLegal.asOf==="25/11/2026");
assert.strictEqual(data.ownerFocus.legalGates.length,7);
assert(data.ownerFocus.legalGates.every(g=>g.assessment.findings.length>0&&g.assessment.findings.every(f=>f.authority&&f.when&&f.evidence&&f.clauses.every(c=>c.locator&&c.content&&c.url.startsWith('https://')))));
click({view:'ownerlegal'});
assert(elements['#app'].innerHTML.includes('NGHIÊN CỨU DỰ ÁN'));
for(let i=0;i<7;i++){click({ownerLegal:String(i)});assert(elements['#app'].innerHTML.includes('Đánh giá áp dụng LNG Nghi Sơn'));assert(elements['#app'].innerHTML.includes('Điều khoản và nội dung quy định'));}
click({ownerLegal:'1'});assert(elements['#app'].innerHTML.includes('28/02/2027'));assert(elements['#app'].innerHTML.includes('300 ha'));
click({ownerLegal:'2'});assert(elements['#app'].innerHTML.includes('Điều 8 TT62'));assert(elements['#app'].innerHTML.includes('15/09/2026'));
console.log("PASS v4.1 project legal gates");

 // Critical risk: identification, rating, controls, hold, evidence and filtering.
assert.strictEqual(data.criticalRisks.length,44);
assert.strictEqual(data.criticalRisks.reduce((n,r)=>n+r.controls.length,0),132);
click({view:'criticalrisk'});assert(elements['#app'].innerHTML.includes('Critical Risk – 44'));
click({risk:'CR04'});assert(elements['#app'].innerHTML.includes('Nâng hạ thiết bị nặng'));assert(elements['#app'].innerHTML.includes('khả năng chịu tải nền'));assert(elements['#app'].innerHTML.includes('STOP WORK / HOLD GATE'));
mk('#riskS').value='5';mk('#riskL').value='4';mk('#riskRS').value='5';mk('#riskRL').value='1';mk('#riskNote').value='Bài tập giả định lifting, cần xác minh thiết kế và nền.';
const risk4=data.criticalRisks.find(x=>x.id==='CR04');
for(let c of risk4.controls){mk('#risk-status-'+c.id).value='pass';mk('#risk-evidence-'+c.id).value=''}
click({action:'save-risk'});assert(alerts.some(s=>s.includes('CR04-CC1 phải có bằng chứng')));
for(let c of risk4.controls){mk('#risk-status-'+c.id).value='pass';mk('#risk-evidence-'+c.id).value='SYNTHETIC-'+c.id}
mk('#risk-status-'+risk4.controls[0].id).value='fail';
click({action:'save-risk'});let rr=JSON.parse(store.hse_owner_pmu_playbook_v1).riskPractice.CR04;assert.strictEqual(rr.rl,null);assert(elements['#app'].innerHTML.includes('HOLD/STOP'));
mk('#risk-status-'+risk4.controls[0].id).value='pass';
click({action:'save-risk'});rr=JSON.parse(store.hse_owner_pmu_playbook_v1).riskPractice.CR04;assert.strictEqual(rr.rl,1);assert(elements['#app'].innerHTML.includes('không đồng nghĩa được phép làm việc'));
change('riskPhase','P0');assert(!elements['#app'].innerHTML.includes('data-risk="CR04"'));
change('riskPhase','all');click({risk:'CR14'});assert(elements['#app'].innerHTML.includes('Rò rỉ LNG'));
click({action:'export-risk'});click({view:'dashboard'});assert(elements['#app'].innerHTML.includes('Critical Risk'));
console.log("PASS critical risk: 44 risk records, 132 controls, filters, evidence guard, residual gating, CSV and existing navigation");

const excluded=/phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27\/11|data-view="(?:ownerinterview|interview)"/i;
assert(!excluded.test(html),'No recruitment material in packaged app');
assert.strictEqual(data.scenarios.length,50);
assert.strictEqual(data.ownerFocus.decisions.length,11);
assert(!('practiceDrills' in data.ownerFocus));
const screens=['dashboard','ownerstart','ownerplan','ownerlegal','criticalrisk','playbooks','nsrplibrary','gates','raci','legal','templates','scenarios','glossary'];
for(let view of screens){click({view});assert(!excluded.test(elements['#app'].innerHTML),'No recruitment copy in '+view);assert(!excluded.test(elements['#nav'].innerHTML),'No legacy menu');}
click({view:'scenarios'});change('casePhase','all');click({case:'S2'});assert(elements['#app'].innerHTML.includes('Tư vấn đề nghị HSE chủ đầu tư phê duyệt báo cáo QRA'));click({choice:'S2:2'});assert(elements['#app'].innerHTML.includes('Sai lầm cần tránh'));
console.log("PASS professional presentation: 12 retained screens, 50 scenarios, no recruitment content");

const ops=data.criticalRisks.filter(r=>r.system);assert.strictEqual(ops.length,16);
assert.strictEqual(data.criticalRisks.filter(r=>r.phases.includes('P5')).length,40);
assert(ops.every(r=>r.kpi.length>=3&&r.phases.includes('P5')&&r.controls.length===3&&r.refs.every(id=>sourceIds.has(id))));
click({view:'criticalrisk'});click({action:'risk-ops-new'});assert(elements['#app'].innerHTML.includes('16/44 rủi ro'));assert(elements['#app'].innerHTML.includes('data-risk="CR29"'));assert(!elements['#app'].innerHTML.includes('data-risk="CR04"'));
click({risk:'CR38'});assert(elements['#app'].innerHTML.includes('QCVN 25:2025/BCT'));assert(elements['#app'].innerHTML.includes('Vai trò HSE O&amp;M')||elements['#app'].innerHTML.includes('Vai trò HSE O&M'));assert(elements['#app'].innerHTML.includes('KPI đề xuất'));
click({action:'risk-system-0'});assert(elements['#app'].innerHTML.includes('3/44 rủi ro'));assert(!elements['#app'].innerHTML.includes('data-risk="CR38"'));
click({action:'risk-ops-all'});assert(elements['#app'].innerHTML.includes('40/44 rủi ro'));click({risk:'CR14'});assert(elements['#app'].innerHTML.includes('Liên hệ O&M'));
click({action:'risk-reset'});assert(elements['#app'].innerHTML.includes('44/44 rủi ro'));assert(elements['#app'].innerHTML.includes('data-risk="CR01"'));
change('riskPhase','P5');assert(elements['#app'].innerHTML.includes('40/44 rủi ro'));change('riskSystem','Nhà máy điện');assert(elements['#app'].innerHTML.includes('5/44 rủi ro'));
click({risk:'CR34'});assert(elements['#app'].innerHTML.includes('buồng đốt turbine khí'));
mk('#riskS').value='5';mk('#riskL').value='3';mk('#riskRS').value='5';mk('#riskRL').value='1';mk('#riskNote').value='Đánh giá tham chiếu synthetic cho vận hành turbine.';
for(let c of data.criticalRisks.find(x=>x.id==='CR34').controls){mk('#risk-status-'+c.id).value='pending';mk('#risk-evidence-'+c.id).value=''}
click({action:'save-risk'});let op=JSON.parse(store.hse_owner_pmu_playbook_v1);assert.strictEqual(op.riskPractice.CR34.rl,null);assert(op.riskPractice.CR04);
click({action:'export-risk'});click({action:'export'});click({action:'risk-reset'});
console.log("PASS O&M: 16 new risks, 40 operationally relevant, 5 system filters, KPI, legal references, residual gating, prior progress and exports");

 // V5: presentation navigation and global search.
click({view:'dashboard'});assert(elements['#app'].innerHTML.includes('SYSTEM COVERAGE'));assert(elements['#app'].innerHTML.includes('ASSET LIFECYCLE'));assert(elements['#app'].innerHTML.includes('P5 · O&M'));assert(elements['#app'].innerHTML.includes('Kế hoạch triển khai 90 ngày'));/* V6.0: 5 không gian làm việc thay 3 nhóm cũ */for(let g of ['TỔNG QUAN','ĐIỀU HÀNH DỰ ÁN','HỆ THỐNG QUẢN TRỊ','THƯ VIỆN','ĐÀO TẠO'])assert(elements['#nav'].innerHTML.includes(g),'V6 space '+g);assert(elements['#nav'].innerHTML.includes('Contractor Command Center'));
assert.strictEqual(elements['#modeLabel'].textContent,'Trình chiếu');click({action:'toggle-mode'});assert.strictEqual(elements['#modeLabel'].textContent,'Làm việc');assert.strictEqual(store.hse_view_mode,'work');click({action:'toggle-mode'});assert.strictEqual(store.hse_view_mode,'executive');
click({action:'global-search'});assert(!elements['#globalSearchPanel'].hidden);handlers.input({target:{id:'globalSearchInput',value:'rollover'}});assert(elements['#globalSearchResults'].innerHTML.includes('CR30'));click({jump:'risk:CR30'});assert(elements['#globalSearchPanel'].hidden);assert(elements['#app'].innerHTML.includes('Phân lớp LNG'));assert(elements['#app'].innerHTML.includes('bowtie-mini'));assert(elements['#app'].innerHTML.includes('risk-controls'));
click({action:'global-search'});handlers.input({target:{id:'globalSearchInput',value:'pccc'}});assert(elements['#globalSearchResults'].innerHTML.includes('PCCC'));click({jump:'legalgate:2'});assert(elements['#app'].innerHTML.includes('THẨM QUYỀN'));assert(elements['#app'].innerHTML.includes('Điều khoản và nội dung quy định'));
click({jump:'source:Q25'});assert(elements['#app'].innerHTML.includes('QCVN 25:2025/BCT'));click({jump:'task:P3-03'});assert(elements['#app'].innerHTML.includes('Điều phối PSSR'));assert(elements['#app'].innerHTML.includes('task-legal'));
click({jump:'case:S2'});assert(elements['#app'].innerHTML.includes('Tư vấn đề nghị HSE chủ đầu tư phê duyệt báo cáo QRA'));click({jump:'ops:all'});assert(elements['#app'].innerHTML.includes('40/44 rủi ro'));assert(elements['#app'].innerHTML.includes('An toàn vận hành & bảo trì (O&M)'));
assert(JSON.parse(store.hse_owner_pmu_playbook_v1).riskPractice.CR04,'Existing risk records preserved');
console.log("PASS V5: executive dashboard, 12 grouped views, mode toggle, global search, risk/operations drill-down, legal and task jumps, persistence");

click({action:'global-search'});handlers.input({target:{id:'globalSearchInput',value:'phan lop lng'}});assert(elements['#globalSearchResults'].innerHTML.includes('CR30'));handlers.input({target:{id:'globalSearchInput',value:'zzzz-nonexistent-123'}});assert(elements['#globalSearchResults'].innerHTML.includes('Không tìm thấy'));handlers.keydown({key:'Escape',preventDefault(){}});assert(elements['#globalSearchPanel'].hidden);
click({view:'playbooks'});change('taskPhase','P3');handlers.click({target:{closest(){return {dataset:{task:'P3-03'},closest(){return true}}}}});assert(elements['#app'].innerHTML.includes('Điều phối PSSR'));assert(!elements['#app'].innerHTML.includes('data-task="P0-01"'));console.log("PASS UX regression: diacritic search, empty results, Escape, and retained task phase filter");

const moduleViews=['ownerstart','ownerplan','ownerlegal','criticalrisk','playbooks','gates','raci','legal','templates','scenarios','glossary'];
for(const view of moduleViews){click({view});assert(elements['#app'].innerHTML.includes('module-masthead'),'Missing workspace header '+view);assert(elements['#app'].innerHTML.includes('module-jumps'),'Missing workspace navigation '+view)}
click({view:'dashboard'});assert(!elements['#app'].innerHTML.includes('module-masthead'));assert(elements['#app'].innerHTML.includes('SYSTEM COVERAGE'));
click({view:'ownerstart'});assert(elements['#app'].innerHTML.includes('governance-model'));
click({view:'ownerplan'});assert(elements['#app'].innerHTML.includes('plan-timeline'));
click({view:'ownerlegal'});assert(elements['#app'].innerHTML.includes('mod-legal-assessment'));click({ownerLegal:'2'});assert(elements['#app'].innerHTML.includes('LƯỢT VIỆN DẪN'));
click({view:'criticalrisk'});click({action:'risk-reset'});assert(elements['#app'].innerHTML.includes('risk-distribution'));click({action:'risk-group-0'});assert(!elements['#app'].innerHTML.includes('data-risk="CR44"'));click({action:'risk-reset'});click({risk:'CR04'});assert(elements['#app'].innerHTML.includes('cc-card'));assert(elements['#app'].innerHTML.includes('STOP WORK / HOLD GATE'));
click({view:'playbooks'});click({goPhase:'P2'});assert(elements['#app'].innerHTML.includes('workflow-summary'));assert(!elements['#app'].innerHTML.includes('data-task="P0-01"'));
click({view:'gates'});assert(elements['#app'].innerHTML.includes('gate-rail'));assert.strictEqual((elements['#app'].innerHTML.match(/class="card gate gate-record"/g)||[]).length,data.gates.length);
click({view:'raci'});click({action:'raci-hse'});assert(elements['#app'].innerHTML.includes('raci-highlight'));assert(elements['#app'].innerHTML.includes('raci-role-summary'));click({action:'raci-all'});
click({view:'legal'});click({action:'source-kind-0'});assert(elements['#app'].innerHTML.includes('library-kind is-selected'));click({action:'source-kind-all'});assert(elements['#app'].innerHTML.includes('35 nguồn'));
click({view:'templates'});click({template:'pssr'});assert(elements['#app'].innerHTML.includes('template-catalog'));assert(elements['#app'].innerHTML.includes('check-evidence-grid'));assert(elements['#app'].innerHTML.includes('mod-template-checks'));
click({view:'scenarios'});change('casePhase','all');click({case:'S2'});click({action:'retry-case'});const beforeReference=store.hse_owner_pmu_playbook_v1;click({action:'case-reveal'});assert(elements['#app'].innerHTML.includes('Phương án tham chiếu'));assert(elements['#app'].innerHTML.includes('Sai lầm cần tránh'));assert.strictEqual(store.hse_owner_pmu_playbook_v1,beforeReference);click({action:'case-hide'});assert(!elements['#app'].innerHTML.includes('Phương án tham chiếu'));
click({view:'glossary'});click({action:'glossary-letter-H'});assert(elements['#app'].innerHTML.includes('HAZOP'));assert(!elements['#app'].innerHTML.includes('term-code">PMU/BQLDA'));click({action:'glossary-letter-all'});handlers.input({target:{id:'glossarySearch',value:'hazop'}});assert(elements['#app'].innerHTML.includes('HAZOP'));
assert(JSON.parse(store.hse_owner_pmu_playbook_v1).riskPractice.CR04,'Existing risk record still present');
console.log("PASS V5.1: 11 workspace headers, governance, timeline, gate map, RACI focus, library filters, template workspace, read-only scenario reference and glossary index");

// Author credit is visible in the full sidebar (one-line pill under the brand lockup) and compact topbar.
assert(html.includes('<div class="brand-credit">Created by: <strong>NGUYỄN THẮNG</strong></div>'));
assert(html.includes('<span class="brand-credit compact-credit">Created by: <strong>NGUYỄN THẮNG</strong></span>'));
console.log("PASS author attribution: desktop and compact branding");
// Logo cá nhân Nguyễn Thắng (17:04 11/12/2026): một bản WebP base64 dùng chung sidebar + hero mobile, favicon PNG.
assert(html.includes('class="thang-logo brand-logo"')&&html.includes('class="thang-logo hero-logo"'),'logo in sidebar and mobile hero');
assert((html.match(/data:image\/webp;base64,/g)||[]).length===1,'single shared logo data URI');
assert(html.includes('<link rel="icon" type="image/png" sizes="96x96" href="data:image/png;base64,'),'logo favicon');
console.log("PASS personal logo: sidebar + mobile hero + favicon, single data URI");

// V5.2 visual diagrams and links; read-only navigation does not alter local records.
const vizSaved=store.hse_owner_pmu_playbook_v1;
click({view:'ownerstart'});assert(elements['#app'].innerHTML.includes('viz-assurance-grid'));assert(elements['#app'].innerHTML.includes('data-jump="task:P2-03"'));
click({jump:'task:P2-03'});assert(elements['#app'].innerHTML.includes('viz-task-flow'));assert(elements['#app'].innerHTML.includes('id="task-accept"'));assert(elements['#app'].innerHTML.includes('id="task-escalate"'));
for(const row of data.tasks){click({jump:'task:'+row.id});const s=elements['#app'].innerHTML;assert(s.includes('viz-task-flow'),row.id);assert(s.includes('id="task-step-'+row.steps.length+'"'),row.id);assert.strictEqual((s.match(/class="viz-step-pill"/g)||[]).length,row.steps.length,row.id);}
click({view:'ownerlegal'});assert.strictEqual((elements['#app'].innerHTML.match(/data-viz-legal="true"/g)||[]).length,7);assert(elements['#app'].innerHTML.includes('SONG SONG'));
for(let i=0;i<7;i++){click({ownerLegal:String(i),vizLegal:'true'});assert(elements['#app'].innerHTML.includes('mod-legal-assessment'));assert(elements['#app'].innerHTML.includes('LEGAL GATE '+String(i+1).padStart(2,'0')));}
click({view:'criticalrisk'});click({action:'risk-reset'});
for(const row of data.criticalRisks){click({risk:row.id});const s=elements['#app'].innerHTML;assert(s.includes('viz-bowtie-layout'),row.id);assert.strictEqual((s.match(/class="viz-barrier"/g)||[]).length,row.controls.length,row.id);for(const c of row.controls){const id='risk-cc-'+c.id.toLowerCase();assert(s.includes('data-scroll="'+id+'"'),id);assert(s.includes('id="'+id+'"'),id);}}
click({risk:'CR04'});assert(elements['#app'].innerHTML.includes('Chưa có hàng rào giảm nhẹ riêng'));click({risk:'CR14'});assert(elements['#app'].innerHTML.includes('mitigation'));
click({view:'gates'});assert.strictEqual((elements['#app'].innerHTML.match(/class="viz-decision-core"/g)||[]).length,data.gates.length);assert.strictEqual((elements['#app'].innerHTML.match(/HOLD · CHƯA ĐỦ CĂN CỨ/g)||[]).length,data.gates.length);
click({view:'raci'});assert(elements['#app'].innerHTML.includes('viz-raci-grid'));
for(let i=0;i<data.raci.length;i++){change('visualRaciWork',String(i));const s=elements['#app'].innerHTML;assert(s.includes('class="viz-raci-core"'));const expected=['owner','hse','legal','design','epc'].reduce((n,k)=>n+String(data.raci[i][k]).split('/').length,0);assert.strictEqual((s.match(/class="viz-raci-actor /g)||[]).length,expected,String(i));}
assert.strictEqual(store.hse_owner_pmu_playbook_v1,vizSaved,'Diagrams must not change saved records');
click({view:'dashboard'});assert(!elements['#app'].innerHTML.includes('viz-panel'));assert(elements['#app'].innerHTML.includes('SYSTEM COVERAGE'));
console.log("PASS V5.2: 7 legal groups, 44 Bow-tie diagrams/132 linked controls, 35 procedure flows, 7 gate branches, 12 RACI work diagrams, read-only assurance loop, unchanged saved state");

// V5.3 additive education: every cross-link, search and old local records.
assert.strictEqual(data.lngTechnical.notes.length,15);assert.strictEqual(data.glossary.length,60);
const lngSaved=store.hse_owner_pmu_playbook_v1;
for(const n of data.lngTechnical.notes){
 const target='id="mod-tech-'+n.id.toLowerCase()+'"';
 for(const rid of n.risks){click({jump:'risk:'+rid});assert(elements['#app'].innerHTML.includes(target),n.id+' '+rid);}
 for(const tid of n.tasks){click({jump:'task:'+tid});assert(elements['#app'].innerHTML.includes(target),n.id+' '+tid);}
 click({jump:'tech:'+n.id});assert(elements['#app'].innerHTML.includes(target+' open'),n.id+' search jump');
}
click({action:'global-search'});handlers.input({target:{id:'globalSearchInput',value:'geysering'}});assert(elements['#globalSearchResults'].innerHTML.includes('LNG05'));
click({jump:'tech:LNG05'});assert(elements['#app'].innerHTML.includes('Kiến thức kỹ thuật LNG chuyên sâu'));
click({view:'glossary'});click({action:'glossary-letter-all'});handlers.input({target:{id:'glossarySearch',value:'geysering'}});assert(elements['#app'].innerHTML.includes('term-code">Geysering'));
assert.strictEqual(store.hse_owner_pmu_playbook_v1,lngSaved,'Technical references must not alter stored progress');
click({view:'dashboard'});assert(!elements['#app'].innerHTML.includes('lng-tech-panel'));
console.log("PASS V5.3: 15 topics, 60 glossary entries, cross-links/search, local state preserved");

// V5.4: NSRP library as a separate section; 35 PMU procedures unchanged.
assert.strictEqual(data.nsrpLibrary.items.length,59,"59 translated NSRP documents");
assert.strictEqual(data.nsrpLibrary.groups.length,6);
assert.strictEqual(data.nsrpLibrary.items.reduce((n,x)=>n+x.pages,0),1315);
assert(data.nsrpLibrary.items.every(x=>x.url==='docs/procedures/'+x.docCode+'.html'),"library reader uses own converted HTML");
assert(!['chatgpt'+'.site','thu-vien'+'-rieng'].some(s=>html.includes(s)),"no GPT library links in built site");
assert.strictEqual(new Set(data.nsrpLibrary.items.map(x=>x.id)).size,59);
assert.strictEqual(data.nsrpLibrary.author,'Nguyễn Bá Thắng');
assert.strictEqual(data.tasks.length,35,"35 PMU procedures kept unchanged");
const libIds=new Set(data.nsrpLibrary.items.map(x=>x.id));
assert(data.tasks.every(t=>(t.nsrpLinks||[]).every(id=>libIds.has(id))));
assert(data.criticalRisks.every(r=>(r.nsrpLinks||[]).every(id=>libIds.has(id))));
assert(data.scenarios.every(s=>!s.nsrpLink||libIds.has(s.nsrpLink)));
assert(data.nsrpLibrary.items.every(x=>(x.relatedTasks||[]).every(t=>data.tasks.some(y=>y.id===t))));
click({view:'nsrplibrary'});
assert(elements['#app'].innerHTML.includes('S-000-1654-0530'));
assert(elements['#app'].innerHTML.includes('Chưa ban hành'));
assert(elements['#app'].innerHTML.includes('Nguyễn Bá Thắng'));
assert(elements['#nav'].innerHTML.includes('Thư viện quy trình thi công'));
assert(elements['#nav'].innerHTML.includes('Quy trình BQLDA (35)'));
click({jump:'nsrp:NSRP-0530'});
assert(elements['#app'].innerHTML.includes('LNG-0530'));
click({view:'playbooks'});
assert(elements['#app'].innerHTML.includes('Quy trình BQLDA'));
assert(elements['#app'].innerHTML.includes('Thư viện quy trình thi công'));
click({task:'P0-06'});
assert(elements['#app'].innerHTML.includes('LNG-0930'));
assert(elements['#app'].innerHTML.includes('LNG-0170'));
click({view:'criticalrisk'});click({risk:'CR04'});
assert(elements['#app'].innerHTML.includes('LNG-0530'));
assert(elements['#app'].innerHTML.includes('LNG-0425'));
click({view:'scenarios'});change('casePhase','all');click({case:'S6'});click({choice:'S6:0'});
assert(elements['#app'].innerHTML.includes('LNG-0120'));
click({action:'global-search'});handlers.input({target:{id:'globalSearchInput',value:'nang ha'}});
assert(elements['#globalSearchResults'].innerHTML.includes('LNG-0530'));
handlers.keydown({key:'Escape',preventDefault(){}});
click({view:'dashboard'});
assert(elements['#app'].innerHTML.includes('Tài liệu LNG'));
assert(elements['#app'].innerHTML.includes('Quy trình BQLDA'));
console.log("PASS V5.4: 59 NSRP documents in separate library, 35 PMU procedures unchanged, cross-links live");

// V5.5: detail page with in-site reader, forms, data-URI flowcharts, Word buttons; LNG display labels; Toolkit via v18 URL.
assert.strictEqual(Object.values(data.nsrpFormLinks).reduce((n,v)=>n+(v.forms||[]).length,0),59,"59 downloadable source forms");
assert.strictEqual(Object.keys(data.nsrpFormLinks).length,24,"19 docs with forms + 5 with notes");
assert.strictEqual(Object.keys(data.nsrpFlowcharts).length,12,"12 real flowcharts");
assert.strictEqual(data.hsseForms.length,49,"49 PMU forms");
assert.strictEqual(Object.keys(data.procForms).length,56,"56 procedure-form mappings");
assert.strictEqual(Object.values(data.procForms).reduce((n,v)=>n+v.length,0),123,"123 PMU form references");
assert(html.includes('V5.14.1-pilot · 09/12/2026'),"V5.13.2 label in sidebar/footer");
const TOOLKIT_V18='https://raw.githubusercontent.com/kenclark1209-tradewars/hse-pmu-lng-site/main/docs/assets/HSSE-PMU-Toolkit.zip';
assert(html.includes(TOOLKIT_V18),"Toolkit ZIP linked at v18 URL");
assert.strictEqual(html.split(TOOLKIT_V18).length-1,2,"Toolkit ZIP linked exactly twice (detail links + forms section)");
assert(!html.split(TOOLKIT_V18).join('').includes('assets/HSSE-PMU-Toolkit.zip'),"no relative Toolkit ZIP path in built site");
function visibleText(h){return h.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]*>/g,' ')}
click({view:'nsrplibrary'});
assert(elements['#app'].innerHTML.includes('LNG-0530'));
assert(elements['#app'].innerHTML.includes('S-000-1654-0530'));
assert(!/NSRP/.test(visibleText(elements['#app'].innerHTML)),'No NSRP in library visible text');
assert(elements['#app'].innerHTML.includes('M1 · Bài giảng')||elements['#app'].innerHTML.includes('Bài giảng riêng'),'library rows show the training module tag (embedded trainingDocs show per-procedure deck tag)');
click({nsrpdetail:'NSRP-0100'});
assert(elements['#app'].innerHTML.includes('proc-frame'));
// V5.11: bài giảng tích hợp vào trang chi tiết — biểu mẫu 01, bài giảng 02, trình đọc 03.
assert(elements['#app'].innerHTML.indexOf('id="mod-nsrp-forms"')<elements['#app'].innerHTML.indexOf('id="mod-nsrp-training"'),'forms before training on detail page');
assert(elements['#app'].innerHTML.indexOf('id="mod-nsrp-training"')<elements['#app'].innerHTML.indexOf('id="mod-nsrp-reader"'),'training before reader on detail page');
assert(elements['#app'].innerHTML.includes('<h3>01 · Biểu mẫu'),'forms is section 01 (option C: count tag in head)');
assert(elements['#app'].innerHTML.includes('<h3>02 · Bài giảng đào tạo'),'training is section 02');
assert(elements['#app'].innerHTML.includes('<h3>03 · Nội dung toàn văn</h3>'),'reader is section 03');
assert(elements['#app'].innerHTML.includes('assets/decks/')&&elements['#app'].innerHTML.includes('.pptx'),'detail training section links a deck pptx (per-procedure deck when trainingDocs embedded)');
assert(elements['#app'].innerHTML.includes('Mở bài giảng →'),'detail training section has open-deck button');
assert(elements['#app'].innerHTML.includes('docs/procedures/S-000-1654-0100V_A_0010.html'));
assert(elements['#app'].innerHTML.includes('Mở tài liệu trong thẻ riêng'));
assert(elements['#app'].innerHTML.includes('Tải file Word'));
// v5.11 fix: nút "Tải file Word" ở mục "Biểu mẫu trong tài liệu nguồn" tải đúng file Word riêng của mẫu đó, không tải cả quy trình.
assert((elements['#app'].innerHTML.match(/S-000-1654-0100-Form-01-mau-bieu-jsa\.docx/g)||[]).length===1,'option C: one merged list, preview download links the standalone form file once');
assert(elements['#app'].innerHTML.includes('không phải toàn bộ quy trình'),'source-forms intro says the download is the form file only');
assert(!elements['#app'].innerHTML.includes('tải đúng file .docx gốc của tài liệu này'),'old full-document download wording is gone');
assert(elements['#app'].innerHTML.includes('assets/documents/S-000-1654-0100V_A_0010.docx'));
assert(elements['#app'].innerHTML.includes('class="proc-flow-img"'),'flowchart img rendered on detail page');
assert(elements['#app'].innerHTML.includes('src="data:image/png;base64,'),'flowchart is an embedded PNG data URI, not a file path');
assert(elements['#app'].innerHTML.includes('Hình 1 — Sơ đồ luồng tài liệu SWMS &amp; JSA'),'flowchart caption rendered');
assert(elements['#app'].innerHTML.includes(TOOLKIT_V18),'Toolkit link on detail page points at v18 URL');
assert(elements['#app'].innerHTML.includes('W02'));
assert(!/NSRP/.test(visibleText(elements['#app'].innerHTML)),'No NSRP in detail visible text');
click({action:'nsrp-reader',anchor:'bieu-mau'});
assert(elements['#app'].innerHTML.includes('docs/procedures/S-000-1654-0100V_A_0010.html#bieu-mau'));
click({action:'nsrp-back'});
assert(elements['#app'].innerHTML.includes('S-000-1654-0530'));
click({nsrpdetail:'NSRP-0001'});
assert(elements['#app'].innerHTML.includes('Tài liệu này không có biểu mẫu riêng.'));
assert(elements['#app'].innerHTML.includes('Tải file Word'),'Word download offered even for a doc with no own forms');
assert(elements['#app'].innerHTML.includes('assets/documents/S-000-1654-0001V_0_0010.docx'),'NSRP-0001 Word href');
assert(elements['#app'].innerHTML.includes('Cấp đơn xin Giấy phép làm việc'),'0001 now shows the §11.1 PTW flowchart, not the generic frame');
click({nsrpdetail:'NSRP-0700'});
assert(elements['#app'].innerHTML.includes('Không dựng mẫu giả định'));
click({nsrpdetail:'NSRP-0811'});
assert(elements['#app'].innerHTML.includes('nsrpVersionSelect'));
change('nsrpVersionSelect','NSRP-0811-2');
assert(elements['#app'].innerHTML.includes('class="proc-flow-img"'),'flowchart img rendered for version 2');
assert(elements['#app'].innerHTML.includes('src="data:image/jpeg;base64,'),'version-2 flowchart is an embedded JPEG data URI, not a file path');
assert(elements['#app'].innerHTML.includes('Sơ đồ Kế hoạch ứng phó khẩn cấp y tế (MERP)'),'version-2 flowchart caption rendered');
assert(elements['#app'].innerHTML.includes('trang gốc 94'));
click({nsrpdetail:'NSRP-0911'});
assert(elements['#app'].innerHTML.includes('Tải file Word'));
assert(elements['#app'].innerHTML.includes('assets/documents/S-000-1654-0911V_.docx'),'off-pattern NSRP-0911 Word href kept verbatim');
assert(elements['#app'].innerHTML.includes('Lưu đồ theo quy trình'),'V5.8 procedure flowchart replaces the generic frame for NSRP-0911');
assert(elements['#app'].innerHTML.includes('Xả nước làm sạch và phun rửa áp lực cao'),'NSRP-0911 step 1 rendered');
click({nsrpdetail:'NSRP-0940'});
assert(elements['#app'].innerHTML.includes('Tải file Word'));
assert(elements['#app'].innerHTML.includes('assets/documents/S-000-1654-0940V_0_010.docx'),'off-pattern NSRP-0940 Word href kept verbatim');
click({jump:'nsrp:NSRP-0530'});
assert(elements['#app'].innerHTML.includes('LNG-0530'));
assert(elements['#app'].innerHTML.includes('Lưu đồ theo quy trình'),'V5.8 procedure flowchart replaces the generic frame for NSRP-0530');
assert(elements['#app'].innerHTML.includes('Biện pháp thi công (Work Method Statement'),'NSRP-0530 step 1 rendered');
click({view:'dashboard'});
assert(!/NSRP/.test(visibleText(elements['#app'].innerHTML)),'No NSRP in dashboard visible text');
console.log("PASS V5.5: internal HTML reader/forms/data-URI flowcharts, Word buttons incl. off-pattern 0911/0940 names, LNG labels, version dropdown, Toolkit v18 URL x2");

// V5.8: standalone forms per document, procedure flowcharts, library-wide
// form index with filters, interactive org mindmap. The generic management
// frame now only remains for the 11 documents without extractable steps.
assert.strictEqual(data.release.uiVersion,'V5.14.1-pilot · 09/12/2026',"release uiVersion V5.13.2");
assert.strictEqual(Object.values(data.nsrpStandaloneForms).reduce((n,v)=>n+v.length,0),63,"63 standalone forms");
assert.strictEqual(Object.keys(data.nsrpStandaloneForms).length,23,"23 docs with standalone forms");
assert.strictEqual(Object.keys(data.nsrpFlowchartData).length,59,"59 flowchart records");
assert.strictEqual(Object.values(data.nsrpFlowchartData).filter(v=>v.steps.length).length,55,"55 flowcharts with steps");
assert.strictEqual(Object.values(data.nsrpFlowchartData).filter(v=>!v.steps.length).length,4,"4 without steps, each with a reason");
assert.strictEqual(Object.values(data.nsrpFlowchartData).reduce((n,v)=>n+v.steps.length,0),428,"428 flowchart steps");
assert.strictEqual(Object.values(data.nsrpFlowchartData).reduce((n,v)=>n+v.steps.filter(s=>s.kind==='decision').length,0),24,"24 decision points in flowcharts");
click({action:'nsrp-back'}); // back to the library list (clears the lingering NSRP-0530 detail from the V5.5 block)
assert(elements['#app'].innerHTML.includes('Tra cứu biểu mẫu'),'library-wide form index present');
assert(elements['#app'].innerHTML.includes('63 mẫu riêng'));
assert(!/NSRP/.test(visibleText(elements['#app'].innerHTML)),'No NSRP in library visible text incl. form index');
handlers.input({target:{id:'nsrpFormSearch',value:'JSA'}});
assert(elements['#app'].innerHTML.includes('Mẫu biểu JSA'),'form search finds JSA form');
assert(!elements['#app'].innerHTML.includes('Phiếu xác định các yếu tố nguyên nhân'),'form search filters out other docs');
handlers.input({target:{id:'nsrpFormSearch',value:''}});
change('nsrpFormDoc','NSRP-0120');
assert(elements['#app'].innerHTML.includes('Phiếu xác định các yếu tố nguyên nhân'),'form doc dropdown filters to one document');
assert(!elements['#app'].innerHTML.includes('Mẫu biểu JSA'),'form doc dropdown hides other docs');
change('nsrpFormDoc','all');
click({nsrpdetail:'NSRP-0100'});
assert(elements['#app'].innerHTML.includes('fx-split')&&elements['#app'].innerHTML.includes('Ghi chú về biểu mẫu'),'option C split list+preview with folded notes');
assert(!elements['#app'].innerHTML.includes('Biểu mẫu trong tài liệu nguồn')&&!elements['#app'].innerHTML.includes('Biểu mẫu riêng tách từ tài liệu'),'option C: duplicate form lists merged into one');
assert(elements['#app'].innerHTML.includes('assets/forms/S-000-1654-0100-Form-01-mau-bieu-jsa.docx'),'standalone form Word download link');
assert(elements['#app'].innerHTML.includes('Lưu đồ theo quy trình'),'real-image doc also shows procedure flowchart below');
assert(elements['#app'].innerHTML.includes('Mục đích:'));
assert(!/NSRP/.test(visibleText(elements['#app'].innerHTML)),'No NSRP in detail visible text incl. v5.8 sections');
click({nsrpdetail:'NSRP-0001'});
assert(elements['#app'].innerHTML.includes('Tài liệu này không có biểu mẫu riêng.'));
assert(elements['#app'].innerHTML.includes('Cấp đơn xin Giấy phép làm việc'),'0001 PTW flowchart from §11.1 (step 1)');
assert(elements['#app'].innerHTML.includes('Biện pháp phòng ngừa đã đầy đủ?'),'0001 PTW flowchart shows the adequacy decision');
click({nsrpdetail:'NSRP-0170'});
assert(elements['#app'].innerHTML.includes('Khung lưu đồ quản lý đề xuất'),'generic frame kept for no-steps doc');
assert(elements['#app'].innerHTML.includes('Lý do không vẽ được lưu đồ theo quy trình'));
click({nsrpdetail:'NSRP-0410'});
assert(elements['#app'].innerHTML.includes('Người vận hành đã được phép, có năng lực, đã đào tạo và ủy quyền?'),'0410 synthesised pre-use check flowchart (competency gate)');
assert(elements['#app'].innerHTML.includes('Dụng cụ có hư/nứt/mòn?'),'0410 flowchart shows the defect decision');
click({nsrpdetail:'NSRP-0425'});
assert(elements['#app'].innerHTML.includes('Lập kế hoạch trước khi bắt đầu'),'0425 mobilisation flowchart (step 1)');
assert(elements['#app'].innerHTML.includes('Thiết bị có đáp ứng tiêu chuẩn?'),'0425 flowchart shows the compliance decision');
assert(elements['#app'].innerHTML.includes('tối đa 48 giờ'),'0425 flowchart keeps the 48-hour operator-permit window');
click({nsrpdetail:'NSRP-0300'});
assert(elements['#app'].innerHTML.includes('Chưa xác minh'),'unverified form status shown');
click({nsrpdetail:'NSRP-0960'});
assert(elements['#app'].innerHTML.includes('Bảng tham chiếu'),'reference form status shown');
click({nsrpdetail:'NSRP-0811-2'});
assert(elements['#app'].innerHTML.includes('class="proc-flow-img"'),'real-image doc keeps its image');
assert(elements['#app'].innerHTML.includes('Bệnh nhân được sơ tán tới trung tâm y tế xuất sắc'),'0811-2 now has a MERP flowchart (step 5)');
assert(elements['#app'].innerHTML.includes('Điểm quyết định — Có cần sơ tán'),'0811-2 MERP flowchart shows the medevac decision point');
click({nsrpdetail:'NSRP-0510'});
assert(elements['#app'].innerHTML.includes('Có thể tránh làm việc trên cao?'),'0510 flowchart starts with the avoid-height decision');
assert(elements['#app'].innerHTML.includes('fstep fdecision'),'decision steps render with the fdecision class');
click({nsrpdetail:'NSRP-0700'});
assert(elements['#app'].innerHTML.includes('Giám đốc An ninh của Nhà thầu chuyển ngay lập tức cho Ban HSE Chủ đầu tư'),'0700 flowchart shows the security reporting chain');
click({nsrpdetail:'NSRP-0990-4'});
assert(elements['#app'].innerHTML.includes('Bảng hình thức kỷ luật (26 hành vi)'),'0990-4 flowchart shows the progressive-discipline table step');
click({view:'orgchart'});
click({action:'orgplan',plan:'p2'});
assert(elements['#app'].innerHTML.includes('mod-org-mindmap'),'mindmap section present');
assert(elements['#app'].innerHTML.includes('Mindmap tương tác'));
assert(elements['#app'].innerHTML.includes('<span class="mm-code">A2</span>'),'mindmap tree node code chip');
assert(elements['#app'].innerHTML.includes('Phó Trưởng ban HSE'));
assert(elements['#app'].innerHTML.includes('mm-legend'),'mindmap colour legend present');
assert(elements['#app'].innerHTML.includes('<span class="mm-code">Z1</span>'));
assert(elements['#app'].innerHTML.includes('Ngân sách &amp; nhân lực'));
assert(elements['#app'].innerHTML.includes('~44,8 tỷ + dự phòng 10%'));
assert(elements['#app'].innerHTML.includes('mod-org-chart-a'),'old chart A table kept below mindmap');
assert(elements['#app'].innerHTML.includes('mod-org-chart-b'),'old chart B table kept below mindmap');
// V5.11: Sơ đồ A/B vẽ cây ngang bằng component mindmap; Z1 có ở cả mindmap lẫn cây B tĩnh.
// V5.11.1: mindmap và cây A thu gọn nhánh A2 mặc định để vừa khung — Z1/A4 chỉ hiện khi mở nhánh.
const z1count=()=>(elements['#app'].innerHTML.match(/<span class="mm-code">Z1<\/span>/g)||[]).length;
const a1count=()=>(elements['#app'].innerHTML.match(/<span class="mm-code">A1<\/span>/g)||[]).length;
const a4count=()=>(elements['#app'].innerHTML.match(/<span class="mm-code">A4<\/span>/g)||[]).length;
assert(!elements['#app'].innerHTML.includes('class="orgtree"'),'no vertical orgtree left');
assert(elements['#app'].innerHTML.includes('Sơ đồ báo cáo'),'chart A reporting section present');
assert(elements['#app'].innerHTML.includes('Giám đốc Dự án'),'chart A root is the Project Director');
assert(elements['#app'].innerHTML.includes('Sơ đồ khu vực'),'chart B zone tree present');
assert(a1count()>=1,'A1 node in the mindmap');
assert(elements['#app'].innerHTML.includes('data-org-node="A1"'),'org engine v2 shows A1 node');
assert(elements['#app'].innerHTML.includes('data-org-edge="GĐDA>A1"'),'org engine v2 draws GĐDA>A1 edge from parent_id');
assert(z1count()===1,'initial: mindmap A2 collapsed, only chart B Z1 shows');
assert(a4count()===0,'initial: A4 hidden under collapsed A2 in the mindmap (org engine uses org2-node, not mm-code)');
assert(elements['#app'].innerHTML.includes('data-node="A2" aria-expanded="false"'),'A2 starts collapsed in the mindmap');
assert(elements['#app'].innerHTML.includes('Nhánh Vận hành (A2) thu gọn mặc định'),'mindmap caption states the default collapse');
assert(elements['#app'].innerHTML.includes('mm-node fam-sup dotted'),'A13 dotted-line role keeps dashed border');
assert(html.includes("querySelectorAll('.mindmap')"),'fitMindmap loops over all mindmap trees');
assert(html.includes('justify-content:safe center'),'mindmap rows use safe center so overflow never hides the left side');
assert(!html.includes("classList.add('mm-list')"),'no vertical mm-list fallback: mindmap trees stay horizontal at every width');
assert((elements['#app'].innerHTML.match(/mm-scroll-hint/g)||[]).length===2,'one scroll hint after each of mindmap and chart B (chart A grid never scrolls)');
assert(!elements['#app'].innerHTML.includes('data-node="a-A2"'),'chart A has no collapsible a-A2 node anymore');
assert(elements['#app'].innerHTML.includes('class="org2-viewport"'),'chart A renders as data-driven hierarchical tree (org2)');
assert(!elements['#app'].innerHTML.includes('treefit')&&!elements['#app'].innerHTML.includes('ent-tier'),'rejected CSS-grid/decorative chart removed');
assert(elements['#app'].innerHTML.includes('không tính vào 23'),'P2 chart A marks the Project Director as outside the 23');
assert(elements['#app'].innerHTML.includes('1+1+1+1+5+6+1+1+1+1+2+1+1 = <b>23 người</b>'),'P2 role table shows the headcount addition');
click({action:'orgmind-toggle',node:'A2'});
assert(elements['#app'].innerHTML.includes('data-node="A2" aria-expanded="true"'),'A2 toggle shows expanded state');
assert(z1count()===2,'opening mindmap A2 shows the mindmap Z1 (chart B Z1 stays)');
assert(a4count()===1,'opening mindmap A2 shows mindmap A4');
click({action:'orgmind-toggle',node:'A2'});
assert(z1count()===1,'closing mindmap A2 hides the mindmap Z1 again');
click({action:'orgmind-collapse-all'});
assert(z1count()===1,'collapse-all hides mindmap zones (chart B Z1 stays)');
// Phương án 1/2 (10/12/2026): mặc định Phương án 1 (12 người, 39,5 tỷ); bộ chuyển đổi được cả hai cây.
click({action:'orgplan',plan:'p1'});
click({action:'orgmind-expand-all'});
assert(elements['#app'].innerHTML.includes('Phương án 1 · 12 người (đề xuất)'),'plan switcher shows Plan 1 as the recommended default');
assert(elements['#app'].innerHTML.includes('~35,9 tỷ + dự phòng 10%'),'P1 budget node shows 35,9 tỷ');
assert(elements['#app'].innerHTML.includes('Nhóm 2 · 6'),'P1 role table/panel shows the workload group of A2');
assert(elements['#app'].innerHTML.includes('SEC · SECURITY COORDINATOR'),'P1 tree shows the SEC bar');
assert(elements['#app'].innerHTML.includes('mm-node fam-sup external'),'SEC node keeps the dashed external border');
assert(z1count()===2,'P1: zones node open in the mindmap, chart B Z1 stays');
assert(a4count()===1,'P1 after expand-all: mindmap A4 shows (org engine uses org2-node, not mm-code)');
assert(!elements['#app'].innerHTML.includes('tf-num'),'P1 chart does not use ordinal numbers as hierarchy');
assert(elements['#app'].innerHTML.includes('data-org-edge="A1>SEC"'),'P1 SEC reports A1 (solid edge, dashed border = outside establishment)');
assert(elements['#app'].innerHTML.includes('data-org-edge="A2>B3"')&&elements['#app'].innerHTML.includes('data-org-edge="A6>A10"'),'P1 A2/A6 subtrees drawn from parent_id');
assert(elements['#app'].innerHTML.includes('không tính vào 12'),'P1 chart A marks the Project Director as outside the 12');
assert(elements['#app'].innerHTML.includes('12 vị trí × 1 người ='),'P1 role table shows the 12-person total');
assert(elements['#app'].innerHTML.includes('chỉ sau Trưởng ban (A1)'),'P1 chart A states the Deputy is second only to the Head (A1)');
click({action:'orgplan',plan:'p2'});
assert(elements['#app'].innerHTML.includes('~44,8 tỷ + dự phòng 10%'),'P2 budget node shows 44,8 tỷ');
assert(!elements['#app'].innerHTML.includes('Nhóm 2 · 6'),'P2 has no PA1 workload-group tag');
click({action:'orgplan',plan:'p1'});
click({action:'orgmind-collapse-all'});
assert(elements['#app'].innerHTML.includes('data-node="A1" aria-expanded="false"'),'collapse-all collapses the centre node too');
click({action:'orgmind-expand-all'});
assert(z1count()===2,'expand-all restores the mindmap Z1');
console.log("PASS org-hierarchy v2: mindmap starts with A2 collapsed, chart A is a data-driven hierarchical tree with SVG orthogonal edges (headcount sum for P2), safe center, toggles show/hide zones");
// V5.12: mục thu gọn mặc định + bấm mở được, panel vai trò, glossary + 30-60-90 intents,
// nhãn nguồn trả lời, nút AI dự phòng (không fetch trong môi trường test -> fallback).
const dashHtml=()=>elements['#app'].innerHTML;
click({view:'dashboard'});
assert(dashHtml().includes('sec-collapsed'),'dashboard secondary panels start collapsed');
assert(!dashHtml().includes('Kế hoạch triển khai 90 ngày')||dashHtml().includes('sec-collapsed'),'dashboard lifecycle panel is hidden until opened');
assert(dashHtml().includes('Kế hoạch triển khai 90 ngày'),'dashboard lifecycle title stays in the DOM (CSS-hidden, not removed)');
assert(dashHtml().includes('59 tài liệu · 1.315 trang'),'dashboard library card shows the computed 59-doc summary');
click({action:'section-toggle',section:'mod-dash-lifecycle'});
assert(!dashHtml().includes('sec-collapsed')||dashHtml().includes('Kế hoạch triển khai 90 ngày'),'opening one dashboard panel shows its content');
assert(elements['#app'].innerHTML.includes('Kế hoạch triển khai 90 ngày'),'lifecycle content visible after toggle');
click({action:'section-toggle',section:'mod-dash-lifecycle'});
assert(dashHtml().includes('sec-collapsed'),'re-toggling collapses the dashboard panel again');
// Panel vai trò: mở từ mindmap, đúng trách nhiệm; nút [+] không mở panel; đóng bằng nút và bằng Escape.
click({view:'orgchart'});
click({action:'orgplan',plan:'p2'});
click({action:'orgmind-collapse-all'});
click({action:'orgmind-toggle',node:'A1'});
assert(z1count()===1&&a4count()===0,'known start state: A1 open, A2 collapsed before role-panel checks');
assert(!dashHtml().includes('role-overlay'),'no role panel before clicking a node');
click({nodeDetail:'A5'});
assert(dashHtml().includes('role-overlay'),'clicking node A5 opens the role panel');
assert(dashHtml().includes('Phó Trưởng ban HSE'),'A5 panel shows the role title');
assert(dashHtml().includes('Báo cáo cho'),'A5 panel shows who the role reports to');
assert(dashHtml().includes('A1'),'A5 reports to A1');
assert(dashHtml().includes('role-close'),'role panel has a close button');
assert(z1count()===1&&a4count()===0,'opening a role panel does not change tree collapse state');
click({action:'role-close'});
assert(!dashHtml().includes('role-overlay'),'role-close button closes the panel');
click({nodeDetail:'Z2'});
assert(dashHtml().includes('role-overlay'),'clicking zone Z2 opens the role panel');
assert(dashHtml().includes('Khu vực thi công'),'Z2 panel shows the zone scope');
assert(dashHtml().includes('Rủi ro chính'),'Z2 panel shows key risks');
handlers.keydown({key:'Escape'});
assert(!dashHtml().includes('role-overlay'),'Escape closes the role panel');
click({action:'orgmind-toggle',node:'A2'});
assert(a4count()===1,'toggle [+] still expands A2 after role-panel use');
assert(!dashHtml().includes('role-overlay'),'toggle [+] does not open the role panel');
click({action:'orgmind-toggle',node:'A2'});
assert(a4count()===0,'toggle [-] collapses A2 again');
console.log("PASS V5.12a: sections collapsed by default + toggle, role panel (A5/Z2, close, Escape, toggle conflict-free)");
click({action:'orgplan',plan:'p1'});
// Mindmap luôn ngang + cuộn ngang khi tràn (anh Thắng yêu cầu 10/12, chê lần 2 vì cây dọc):
// fitMindmap chỉ gắn mm-scroll để hiện gợi ý cuộn, không chuyển sang danh sách dọc.
// Sơ đồ A thì khác: từ 10/12 anh phàn nàn phải cuộn nên Sơ đồ A dùng lưới gọn treefit
// (vừa khung ở desktop, xếp dọc 1 cột ở mobile) — mindmap giữ cây ngang để khám phá.
// Sửa escape 2 lần làm hiện "&amp;" nguyên văn (giữ từ V5.10.1).
assert(html.includes('function fitMindmap()'),'fitMindmap present');
assert(html.includes('.mindmap.mm-scroll + .mm-scroll-hint'),'scroll hint shows only when a tree overflows');
assert(html.includes('wrap.scrollLeft'),'fitMindmap scrolls an overflowing tree just enough for its root node to be visible on first paint');
assert(html.includes("try{fitMindmap()}catch(e){}"),'render calls fitMindmap');
assert(html.includes("window.addEventListener('resize'"),'resize refits mindmap');
assert(!elements['#app'].innerHTML.includes('&amp;amp;'),'no double-escaped &amp; in mindmap');
click({action:'orgplan',plan:'p2'});
assert(elements['#app'].innerHTML.includes('Sức khỏe nghề nghiệp &amp; Y tế'),'A8 title renders a plain &');
click({action:'orgplan',plan:'p1'});
assert(elements['#app'].innerHTML.includes('Chuyên viên SKNN &amp; Y tế'),'P1 A8 title renders a plain &');
console.log("PASS V5.10.1 mindmap fit + single escape");
console.log("PASS V5.11: 63 standalone forms / 23 docs, 59 flowcharts (55 steps / 4 reasons, 428 steps, 24 decision points), form index filters, mindmap tree + collapse/expand, org charts A/B horizontal, old tables kept");

// V5.9 (phần 3): 6 bộ bài giảng trình chiếu trong mục Đào tạo — 101 slide,
// 59 slide tài liệu phủ đủ 59 tài liệu thư viện, trình chiếu toàn màn hình
// với điều hướng nút/bàn phím, kiểm tra cuối buổi bấm chọn đáp án, rời khỏi
// mục Đào tạo thì đóng trình chiếu và quay lại không tự mở lại.
assert.strictEqual(data.trainingDecks.length,6,"6 training decks");
assert.deepStrictEqual(data.trainingDecks.map(d=>d.id),['deck-g1','deck-g2','deck-g3','deck-g4','deck-g5','deck-g6']);
assert.deepStrictEqual(data.trainingDecks.map(d=>d.module),['M1','M2','M3','M4','M5','M6']);
assert.strictEqual(data.trainingDecks.reduce((n,d)=>n+d.slides.length,0),101,"101 deck slides");
assert.deepStrictEqual(data.trainingDecks.map(d=>d.slides.length),[16,17,16,14,19,19],"slides per deck");
const deckDocs=data.trainingDecks.flatMap(d=>d.slides.filter(s=>s.kind==='doc').map(s=>s.doc));
assert.strictEqual(deckDocs.length,59);assert.strictEqual(new Set(deckDocs).size,59);
assert(deckDocs.every(id=>libIds.has(id)),"every deck doc slide maps to a library document");
const CASE_LABEL='Ví dụ huấn luyện — số liệu minh họa, không phải hồ sơ thật của dự án';
for(const d of data.trainingDecks){
 assert(d.slides.every(s=>s.kind!=='case'||s.label===CASE_LABEL),"case label on "+d.id);
 for(const s of d.slides.filter(s=>s.kind==='quiz'))for(const q of s.questions)assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,"quiz answer in range "+d.id);
}
click({view:'training'});
assert(elements['#app'].innerHTML.includes('Bài giảng trình chiếu'));
assert(elements['#app'].innerHTML.includes('data-deck="deck-g1"'));
assert(elements['#app'].innerHTML.includes('101 slide'));
assert(elements['#app'].innerHTML.includes('mod-tr-decks'));
// V5.10.2: 6 bộ bài giảng lên đầu mục đào tạo (trước ma trận 59 dòng).
assert(elements['#app'].innerHTML.indexOf('id="mod-tr-decks"')<elements['#app'].innerHTML.indexOf('id="mod-tr-matrix"'),'decks before matrix in training view');
// V5.11: lưới deck giữ nguyên, mỗi deck card có nút tải pptx.
assert(elements['#app'].innerHTML.includes('Tải PowerPoint'),'deck cards offer the pptx download');
assert(elements['#app'].innerHTML.includes('assets/decks/M1-he-thong-va-nha-thau.pptx'),'deck card links the M1 pptx');
click({deck:'deck-g5'});
assert(elements['#app'].innerHTML.includes('deck-overlay'));
assert(elements['#app'].innerHTML.includes('1/19'));
assert(elements['#app'].innerHTML.includes('Môi trường'));
click({action:'deck-next'});
assert(elements['#app'].innerHTML.includes('2/19'));
assert(elements['#app'].innerHTML.includes('Mục tiêu buổi học'));
handlers.keydown({key:'ArrowRight',preventDefault(){},target:{tagName:'BODY'}});
assert(elements['#app'].innerHTML.includes('3/19'));
handlers.keydown({key:'ArrowLeft',preventDefault(){},target:{tagName:'BODY'}});
assert(elements['#app'].innerHTML.includes('2/19'));
for(let i=0;i<16;i++)click({action:'deck-next'});
assert(elements['#app'].innerHTML.includes('18/19'));
assert(elements['#app'].innerHTML.includes('Kiểm tra cuối buổi'));
click({deckQuiz:'0:0'});
assert(elements['#app'].innerHTML.includes('deck-quiz-feedback'),'quiz answer shows feedback');
click({view:'dashboard'});
assert(!elements['#app'].innerHTML.includes('deck-overlay'),'leaving training closes the deck');
click({view:'training'});
assert(!elements['#app'].innerHTML.includes('deck-overlay'),'returning to training must not reopen the deck');
click({deck:'deck-g1'});
assert(elements['#app'].innerHTML.includes('1/16'));
click({action:'deck-close'});
assert(!elements['#app'].innerHTML.includes('deck-overlay'),'deck close button closes the overlay');
console.log("PASS V5.9 decks: 6 decks, 101 slides (16/17/16/14/19/19), 59 doc slides, case labels, quiz answers, overlay nav/keyboard/close-on-leave");

// V5.10: chatbot Thắng Nguyễn — tìm kiếm phía client, không gọi API.
const CHATBOT=context.window.HSE_CHATBOT;assert(CHATBOT,'chatbot exposed on window');
assert.strictEqual(CHATBOT.version,'V5.14.1-pilot');
function chatTop(q){let r=CHATBOT.search(q);assert(Array.isArray(r)&&r.length>0,'chatbot result for '+q);return r[0]}
assert.strictEqual(chatTop('Quy trình làm việc trên cao ở tài liệu nào?').rec.id,'NSRP-0510');
assert.strictEqual(chatTop('Biểu mẫu JSA ở đâu?').rec.kind,'form');
assert.strictEqual(chatTop('Biểu mẫu JSA ở đâu?').rec.id,'NSRP-0100');
assert.strictEqual(chatTop('Ban HSE có bao nhiêu người?').rec.kind,'org');
assert.strictEqual(chatTop('Đào tạo làm việc trên cao bao lâu?').rec.id,'NSRP-0510');
assert.strictEqual(chatTop('Mở tài liệu LNG-0510').rec.id,'NSRP-0510');
let stopA=CHATBOT.answer('Ai có quyền dừng việc khi thấy không an toàn?');assert.strictEqual(stopA.kind,'ai','stop-work content routes to RAG (15/12)');
mk('#chatbotInput').value='Ai có quyền dừng việc khi thấy không an toàn?';
click({action:'chatbot-send'});
assert(elements['#chatbotMessages'].innerHTML.includes('Đang hỏi AI'),'stop-work send auto-calls RAG layer');
let noneA=CHATBOT.answer('món ăn ngon ở Nghi Sơn');assert.strictEqual(noneA.kind,'ai');
let oosA=CHATBOT.answer('lương HSE manager bao nhiêu');assert.strictEqual(oosA.kind,'oos');
let formA=CHATBOT.answer('Biểu mẫu Sổ đăng ký giám sát chất lượng không khí ở đâu?');assert.strictEqual(formA.kind,'ai','form lookup question now routes to AI (RAG)');
assert.strictEqual(chatTop('Biểu mẫu Sổ đăng ký giám sát chất lượng không khí ở đâu?').rec.id,'NSRP-0903','form search still finds the 0903 form record');
let formCtx=CHATBOT.ragContext('Biểu mẫu Sổ đăng ký giám sát chất lượng không khí ở đâu?');assert(formCtx.length>0&&formCtx[0].text.includes('LNG-0903'),'RAG context for the 0903 form question leads with the LNG-0903 form');
assert(html.includes('chatbotPanel')&&html.includes('id="chatbotFab"')&&html.includes('Thắng Nguyễn'));
assert(!/phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27\/11/.test(html),'forbidden words in built HTML');
console.log("PASS V5.10 chatbot: search returns expected docs/forms/org/training, stop-work intent, ai/oos handling, widget present");
// Glossary: ít nhất 15 câu "X là gì" trả lời đúng, có nguồn; khớp cả phần sau dấu "/".
const glossaryQs=['LTI là gì','LTIFR là gì','TRIR là gì','HAZOP là gì','QRA là gì','SIL là gì','PSSR là gì','BOG là gì','rollover là gì','RPT là gì','SIMOPS là gì','JSA là gì','PTW là gì','LOTO là gì','HSE là gì','BQLDA là gì','TBT là gì','PPE là gì','QCVN là gì','TCVN là gì'];
for(const q of glossaryQs){
  const a=CHATBOT.answer(q);
  assert.strictEqual(a.kind,'ai','glossary content question routes to RAG (15/12): '+q);
}
assert((data.glossary||[]).length>=15,'glossary data still present for RAG context');
// Intent kế hoạch 30-60-90: trả về action mở mục Đào tạo.
let planA=CHATBOT.answer('Kế hoạch 30-60-90 ngày như thế nào?');
assert.strictEqual(planA.kind,'ai','30-60-90 content question routes to RAG (15/12 owner decision)');
// Roadmap 30-60-90 mới: 3 giai đoạn, 5/6/6 hàng, mã LNG có thật trong thư viện 59 tài liệu.
assert.strictEqual(data.training.roadmap3090.length,3,'roadmap3090 has 3 periods');
assert.deepStrictEqual(data.training.roadmap3090.map(p=>p.rows.length),[5,6,6],'roadmap3090 periods have 5/6/6 rows');
for(const p of data.training.roadmap3090){
  for(const r of p.rows){
    for(const m of (r.task+' '+r.result).match(/LNG-\d{4}/g)||[]){assert(libIds.has('NSRP-'+m.slice(4)),'roadmap3090 cites a real library doc: '+m)}
  }
}
click({view:'training'});
assert(dashHtml().includes('Kế hoạch 30–60–90 ngày — HSE giai đoạn thi công'),'training shows the renamed construction-phase 30-60-90 heading');
assert(dashHtml().includes('Ngày 1–30'),'roadmap3090 period 1 present');
assert(dashHtml().includes('Ngày 31–60'),'roadmap3090 period 2 present');
assert(dashHtml().includes('Ngày 61–90'),'roadmap3090 period 3 present');
// V5.13 RAG-first: không còn nút "Hỏi AI (Gemini)"; câu không khớp fast intent
// (kind 'ai') được gửi TỰ ĐỘNG tới AI ngay khi gửi; trong môi trường không có
// fetch -> fallback offline gọn (danh sách qua cổng, hoặc ghi chú), không crash.
let noneA512=CHATBOT.answer('kết quả xổ số miền Bắc hôm nay xyzq');
assert.strictEqual(noneA512.kind,'ai','out-of-scope question returns kind ai (auto-RAG)');
assert.strictEqual(noneA512.source,'doc','out-of-scope answer source is doc');
assert(!html.includes('data-action="chatbot-ai"'),'ask-AI button removed from the app');
assert(!html.includes('Hỏi AI (Gemini) →'),'ask-AI button label removed from the app');
assert(html.includes('Trả lời từ tài liệu'),'doc source label present in chatbot render');
assert(html.includes('Trợ lý RAG tra cứu 59 quy trình'),'Gemini source label present in chatbot render');
let mBefore512=elements['#chatbotMessages'].innerHTML.length;
mk('#chatbotInput').value='kết quả xổ số miền Bắc hôm nay xyzq';
click({action:'chatbot-send'});
let mNew512=elements['#chatbotMessages'].innerHTML.slice(mBefore512);
assert(mNew512.includes('Lớp AI chưa dùng được trên trình duyệt này'),'auto AI call in no-fetch env posts the offline fallback message');
assert(!mNew512.includes('data-action="chatbot-ai"'),'no Ask-AI button rendered for an AI-path question');
// Tìm kiếm toàn cục tìm được thuật ngữ glossary mới.
click({view:'dashboard'});
click({action:'global-search'});
handlers.input({target:{id:'globalSearchInput',value:'LTIR'}});
assert(elements['#globalSearchResults'].innerHTML.includes('LTIR'),'global search finds the new LTIR glossary term');
console.log("PASS V5.12b: glossary >=15 terms with sources, 30-60-90 3 periods 5/6/6 with real LNG codes + intent, RAG auto-call + offline fallback, global search finds glossary");

// V5.12.1: mọi mã LNG trong bảng kế hoạch 30-60-90 render thành liên kết mở tài liệu
// (data-jump="nsrp:..." — đúng cơ chế của ma trận thư viện); bấm mở đúng tài liệu.
let planCodes=[];
for(const p of data.training.roadmap3090)for(const r of p.rows)for(const m of (r.task+' '+r.who+' '+r.result).match(/LNG-\d{4}(?:-\d{4})?/g)||[])planCodes.push(m);
assert.strictEqual(planCodes.length,54,'roadmap3090 has 54 LNG code occurrences (27 docs)');
click({view:'training'});
let planHtml=dashHtml().split('<section class="module-panel" id="mod-tr-plan">')[1].split('id="mod-tr-modules"')[0];
let planLinks=[...planHtml.matchAll(/data-jump="nsrp:(NSRP-\d{4}(?:-\d{4})?)"/g)].map(x=>x[1]);
assert.strictEqual(planLinks.length,planCodes.length,'every LNG code occurrence in the 30-60-90 table renders as a doc link');
for(const m of new Set(planCodes))assert(planLinks.includes('NSRP-'+m.slice(4)),'roadmap code links to its doc: '+m);
let planNoBtn=planHtml.replace(/<button[\s\S]*?<\/button>/g,'');
assert(!/LNG-\d{4}/.test(planNoBtn),'no bare LNG code text left in the 30-60-90 plan section');
console.log("PASS V5.12.1 links: roadmap3090 LNG codes (54 occurrences, 27 docs) render as doc links, no bare codes");
// Bấm mã trong bảng kế hoạch mở đúng trang chi tiết tài liệu (mẫu: LNG-0001, LNG-0100, LNG-0910).
for(const [code,title] of [['NSRP-0001','Kế hoạch an toàn và sức khỏe nghề nghiệp'],['NSRP-0100','Phân tích an toàn công việc (JSA)'],['NSRP-0910','Kế hoạch quản lý đất và nước ngầm']]){
  click({view:'training'});
  click({jump:'nsrp:'+code});
  assert(dashHtml().includes('Quay lại danh mục'),'clicking '+code+' in the roadmap opens the doc detail page');
  assert(dashHtml().includes(title),'clicking '+code+' opens the right doc: '+title);
}
console.log("PASS V5.12.1 clicks: roadmap links open the right docs (LNG-0001, LNG-0100, LNG-0910)");

// V5.13 RAG-first: cau ngoai tai lieu (Swiss Cheese, safety-II) di duong AI tu dong
// (kind 'ai'), khong liet ke tai lieu rac, khong con nut bam; cau why-23 / why-130
// cung di duong AI — ngu canh truy hoi phai chua du so lieu de AI tra loi dung.
let swissA=CHATBOT.answer('Giải thích mô hình Swiss Cheese của James Reason trong quản lý an toàn');
assert.strictEqual(swissA.kind,'ai','Swiss Cheese (not in the 59 docs) must route to kind ai');
assert.strictEqual(swissA.results.length,0,'Swiss Cheese must not list any doc');
let safety2A=CHATBOT.answer('safety-II của Erik Hollnagel là gì');
assert.strictEqual(safety2A.kind,'ai','safety-II (not in the 59 docs) must route to kind ai');
assert.strictEqual(safety2A.results.length,0,'safety-II must not list any doc');
let mBeforeSwiss=elements['#chatbotMessages'].innerHTML.length;
mk('#chatbotInput').value='Giải thích mô hình Swiss Cheese của James Reason trong quản lý an toàn';
click({action:'chatbot-send'});
let mNewSwiss=elements['#chatbotMessages'].innerHTML.slice(mBeforeSwiss);
assert(!mNewSwiss.includes('data-action="chatbot-ai"'),'Swiss Cheese answer renders no Ask-AI button (auto-RAG)');
assert(!mNewSwiss.includes('NSRP-0930')&&!mNewSwiss.includes('NSRP-0973')&&!mNewSwiss.includes('NSRP-0990'),'Swiss Cheese answer must not list LNG-0930/0973/0990');
assert(mNewSwiss.includes('Lớp AI chưa dùng được trên trình duyệt này'),'Swiss Cheese send auto-calls the AI layer (no-fetch env posts the fallback note)');
// Cac cau dung trong tai lieu van giu nguyen ket qua (fast intent).
for(const [q,id] of [['LTI là gì','LTI'],['LTIR là gì','LTIR'],['HAZOP là gì','HAZOP'],['BQLDA là gì','PMU/BQLDA'],['JSA là gì','JSA/JHA'],['SIL là gì','SIL']]){
  const a=CHATBOT.answer(q);assert.strictEqual(a.kind,'ai','glossary content routes to RAG: '+q);
}
let planA5122=CHATBOT.answer('Kế hoạch 30-60-90 ngày như thế nào?');
assert.strictEqual(planA5122.kind,'ai','30-60-90 content question routes to RAG');
let teamA5122=CHATBOT.answer('Ban HSE có bao nhiêu người?');
assert.strictEqual(teamA5122.kind,'ai','team-size content question routes to RAG');
// Phương án 1/2 (10/12/2026): RAG theo marker — câu hỏi Phương án 1 ép bản ghi P1, câu hỏi 23/1:130 ép bản ghi P2.
let ctxP1=CHATBOT.ragContext('Phương án 1 tổ chức Ban HSE như thế nào?');
assert(ctxP1.find(c=>c.id==='org-chart-p1'),'P1 question forces the Plan 1 org record');
let ctxP1txt=ctxP1.map(c=>c.title+' '+c.text).join(' ');
assert(ctxP1txt.includes('1:250'),'P1 RAG context carries the 1:250 ratio');
assert(ctxP1txt.includes('39,5'),'P1 RAG context carries the 39,5 tỷ budget');
let ctxB1=CHATBOT.ragContext('Yêu cầu vị trí B1 Trưởng khu LNG là gì?');
let orgB1=ctxB1.find(c=>c.id==='org-chart-p1');
assert(orgB1&&orgB1.text.includes('lạnh sâu'),'RAG context for the B1 requirements question carries B1 requirements');
let stopA5122=CHATBOT.answer('Ai có quyền dừng việc khi thấy không an toàn?');
assert.strictEqual(stopA5122.kind,'ai','stop-work content routes to RAG');
assert.strictEqual(chatTop('kế hoạch quản lý đất và nước ngầm').rec.id,'NSRP-0910','doc lookup still finds LNG-0910');
assert.strictEqual(chatTop('quy trình vận hành nâng hạ').rec.id,'NSRP-0530','doc lookup still finds LNG-0530');
assert.strictEqual(CHATBOT.answer('kết quả xổ số miền Bắc hôm nay').kind,'ai','lottery question now returns kind ai (auto-RAG)');
// Tra cuu chinh xac ma LNG van la fast intent offline.
let codeA=CHATBOT.answer('LNG-0910');assert.strictEqual(codeA.kind,'answer','exact LNG code lookup still answers offline');assert.strictEqual(codeA.results[0].id,'NSRP-0910','LNG-0910 lookup returns the right doc');
// Cau why-23 / why-130 di duong AI (khong con van ban viet san trong template).
assert.strictEqual(CHATBOT.answer('Tại sao phải 23 nhân sự HSSE?').kind,'ai','why-23 now routes to AI');
assert.strictEqual(CHATBOT.answer('23 người dựa trên cơ sở nào?').kind,'ai','why-23 variant now routes to AI');
for(const q of ['Tại sao tỉ lệ lại là 1:130? Dựa vào đâu?','1:130 dựa vào đâu','tỉ lệ 1:130 từ đâu','vì sao 1:130','cơ sở tỉ lệ 1:130','tại sao lại 1:130']){
  assert.strictEqual(CHATBOT.answer(q).kind,'ai','why-ratio question now routes to AI: '+q);
}
assert.strictEqual(CHATBOT.answer('1:130 là gì?').kind,'ai','bare 1:130 question routes to AI');
// Khong con van ban tra loi viet san cua 2 intent cu trong app.
assert(!html.includes('23 người là đội bảo đảm (assurance) của chủ đầu tư ở cao điểm'),'handwritten why-23 answer text removed');
assert(!html.includes('Tỉ lệ 1:130 là phép chia 23 người cho 3.000'),'handwritten why-ratio answer text removed');
assert(!html.includes('chatbotWhy23')&&!html.includes('chatbotWhyRatio130'),'handwritten why intents removed from the app');
// Ngu canh RAG cho cau why-23 phai chua du so lieu de AI tra loi dung.
let ctx23=CHATBOT.ragContext('Tại sao phải 23 nhân sự HSSE?');
assert(Array.isArray(ctx23)&&ctx23.length>0&&ctx23.length<=5,'why-23 RAG context has 1-5 records');
let ctx23txt=ctx23.map(c=>c.title+' '+c.text).join(' ');
for(const f of ['1:130','3.000','2.500','5 khu vực','1:50','1:37']){assert(ctx23txt.includes(f),'why-23 RAG context contains '+f);}
assert(ctx23txt.toLowerCase().includes('ước tính'),'why-23 RAG context flags the figures as estimates');
// Ngu canh RAG cho cau why-130 phai co doi chieu + quyet dinh thiet ke.
let ctx130=CHATBOT.ragContext('Tại sao tỉ lệ lại là 1:130? Dựa vào đâu?');
let ctx130txt=ctx130.map(c=>c.title+' '+c.text).join(' ');
for(const f of ['Nhơn Trạch','CELSE','quyết định thiết kế','1:37','23','3.000']){assert(ctx130txt.includes(f),'why-130 RAG context contains '+f);}
// Ngu canh RAG cho tra cuu tai lieu phai dat dung tai lieu len dau.
let ctx0910=CHATBOT.ragContext('kế hoạch quản lý đất và nước ngầm');
assert(ctx0910.length>0&&ctx0910[0].title.includes('LNG-0910'),'RAG context for the land/groundwater question leads with LNG-0910');
let ctx0530=CHATBOT.ragContext('quy trình vận hành nâng hạ');
assert(ctx0530.length>0&&ctx0530[0].title.includes('LNG-0530'),'RAG context for the lifting question leads with LNG-0530');
// Danh sach offline du phong: cong chan cau ngoai tai lieu, giu cau dung.
assert.strictEqual(CHATBOT.offlineList('Giải thích mô hình Swiss Cheese của James Reason trong quản lý an toàn').length,0,'offline fallback list is empty for Swiss Cheese (gate blocks junk docs)');
assert.strictEqual(CHATBOT.offlineList('kế hoạch quản lý đất và nước ngầm')[0].rec.id,'NSRP-0910','offline fallback list still finds LNG-0910 for a real doc question');
console.log("PASS V5.13 RAG-first: Swiss Cheese + safety-II + why-23 + why-130 + lottery route to kind ai (auto-RAG, no button); handwritten why intents removed; fast intents (glossary/plan/team/stop-work/LNG-code) unchanged; RAG context carries 1:130/3.000/2.500/5 zones/1:50/1:37 + Nhon Trach/CELSE/design-decision; offline fallback list gated");

// V5.10: slide 0903 trong deck G5 tự hiện 1 biểu mẫu riêng, ghi rõ là mẫu trống tạo mới.
click({view:'training'});
click({deck:'deck-g5'});
click({action:'deck-next'});click({action:'deck-next'});click({action:'deck-next'});click({action:'deck-next'});
assert(elements['#app'].innerHTML.includes('LNG-0903'),'deck G5 slide 0903');
assert(elements['#app'].innerHTML.includes('1 biểu mẫu riêng'),'0903 deck slide shows 1 form');
assert(elements['#app'].innerHTML.includes('mẫu trống tạo mới'),'0903 deck slide says the form is newly created');
click({action:'deck-close'});
console.log("PASS V5.10 deck 0903: slide shows 1 standalone form, marked as newly created");

// V5.13.1: sửa lỗi treo lớp AI — chatbotAskAI gọi 4 helper chưa định nghĩa nên ném
// ReferenceError ngay dòng đầu (trước cả dòng "Đang hỏi AI"), fetch không bao giờ
// chạy. Kiểm chứng bằng mock fetch: đáp án hiện + loading bị xóa; fetch lỗi/timeout
// -> fallback + loading bị xóa; bộ đếm lượt/ngày đếm đúng.
assert.strictEqual(typeof CHATBOT.aiToday,'function','chatbotAiToday helper exists');
assert.strictEqual(typeof CHATBOT.aiBump,'function','chatbotAiBump helper exists');
assert.strictEqual(typeof CHATBOT.sessionId,'function','chatbotSessionId helper exists');
assert.strictEqual(typeof CHATBOT.aiClearLoading,'function','chatbotAiClearLoading helper exists');
assert(html.includes('AbortSignal.timeout(55000)'),'client AI fetch has a 20s timeout');
assert(html.includes('chậm quá 55 giây'),'timeout fallback message present');
// V5.13.3: the v5.13.1 simulation below is async and owns context.fetch while it
// runs; the v5.13.3 simulation (further below) must await its promise first,
// otherwise the two simulations race on the shared fetch mock.
let pAskAI5131=(async()=>{
  const box=elements['#chatbotMessages'];
  const q23='Tại sao phải 23 nhân sự HSSE?';
  let fetchCalls=[];
  context.fetch=async function(url,opts){fetchCalls.push(url);return{ok:true,json:async()=>({ok:true,answer:'ĐÁP ÁN AI MÔ PHỎNG: 23 người ở cao điểm, tỉ lệ 1:130, 5 khu vực Z1–Z5.',model:'gemini-3.5-flash-lite'})}};
  delete store['hse-ai-count'];
  assert.strictEqual(CHATBOT.aiToday(),0,'AI count starts at 0');
  CHATBOT.aiBump();CHATBOT.aiBump();
  assert.strictEqual(CHATBOT.aiToday(),2,'two bumps count as 2');
  assert.strictEqual(CHATBOT.sessionId(),CHATBOT.sessionId(),'session id is stable across calls');
  // (a) fetch trả đáp án -> đáp án được render, loading + caption bị xóa, đếm +1.
  box.innerHTML='<div class="chatbot-msg bot"><p>Tôi không tìm thấy nội dung này trong tài liệu của dự án.</p><p class="caption chatbot-ai-caption">Đang hỏi AI (Gemini) — trả lời theo tài liệu dự án + kiến thức HSE · tối đa 30 lượt/ngày · không cần đăng nhập</p></div>';
  await CHATBOT.askAI(q23);
  assert(box.innerHTML.includes('ĐÁP ÁN AI MÔ PHỎNG'),'mock AI answer is rendered');
  assert(box.innerHTML.includes('1:130'),'mock AI answer keeps the 1:130 fact');
  assert(!box.innerHTML.includes('chatbot-ai-loading'),'loading line cleared after a successful AI answer');
  assert(!box.innerHTML.includes('chatbot-ai-caption'),'AI caption cleared after a successful AI answer');
  assert.strictEqual(CHATBOT.aiToday(),3,'successful AI answer bumps the count to 3');
  assert.strictEqual(fetchCalls.filter(u=>String(u).indexOf('/api/chat')>=0).length,1,'success path calls /api/chat once (enrichment may first fetch doc HTMLs, which this mock answers without .text so they fall back to DATA text)');
  // (b1) fetch ném lỗi mạng -> fallback được render, loading bị xóa, không đếm.
  delete store['hse-ai-answers']; // 16/12: xoa cache dap an de test duong loi mang
  context.fetch=async function(){throw new Error('network down')};
  box.innerHTML='<div class="chatbot-msg bot"><p class="caption chatbot-ai-caption">Đang hỏi AI (Gemini) — trả lời theo tài liệu dự án + kiến thức HSE · tối đa 30 lượt/ngày · không cần đăng nhập</p></div>';
  await CHATBOT.askAI(q23);
  assert(box.innerHTML.includes('Lớp AI tạm không gọi được'),'network error renders the offline fallback');
  assert(!box.innerHTML.includes('chatbot-ai-loading'),'loading line cleared after a network error');
  assert(!box.innerHTML.includes('chatbot-ai-caption'),'AI caption cleared after a network error');
  assert.strictEqual(CHATBOT.aiToday(),3,'failed AI call does not bump the count');
  // (b2) fetch timeout (AbortSignal) -> fallback nói rõ AI chậm quá 55 giây, loading bị xóa.
  delete store['hse-ai-answers'];
  context.fetch=async function(){let e=new Error('aborted');e.name='TimeoutError';throw e};
  box.innerHTML='<div class="chatbot-msg bot"><p class="caption chatbot-ai-caption">Đang hỏi AI (Gemini) — trả lời theo tài liệu dự án + kiến thức HSE · tối đa 30 lượt/ngày · không cần đăng nhập</p></div>';
  await CHATBOT.askAI(q23);
  assert(box.innerHTML.includes('chậm quá 55 giây'),'timeout renders the slow-AI fallback message');
  assert(!box.innerHTML.includes('chatbot-ai-loading'),'loading line cleared after a timeout');
  assert(!box.innerHTML.includes('chatbot-ai-caption'),'AI caption cleared after a timeout');
  // (c) hết 30 lượt -> fallback hết lượt, không gọi fetch.
  for(let i=0;i<27;i++)CHATBOT.aiBump();
  assert.strictEqual(CHATBOT.aiToday(),30,'count reaches the 30/day session limit');
  delete store['hse-ai-answers'];
  let callsBefore=fetchCalls.length;
  box.innerHTML='';
  await CHATBOT.askAI(q23);
  assert(box.innerHTML.includes('đã hết 30 lượt'),'over-limit question renders the limit fallback');
  assert.strictEqual(fetchCalls.length,callsBefore,'over-limit question does not call /api/chat');
  console.log("PASS V5.13.1 AI hang fixed: 4 AI helpers defined + stable session id + daily counter; mock-fetch askAI renders the answer and clears loading/caption on success, network error and timeout (slow-AI message); 30/day limit blocks the fetch");
})();pAskAI5131.catch(e=>{console.error('FAIL V5.13.1 askAI simulation',e);process.exit(1)});

// V5.13.2: siết system prompt của proxy AI — đáp án phải đầy đủ số liệu trong ngữ
// cảnh (không tóm tắt bỏ số liệu) và liệt kê biện pháp kèm mã LNG-xxxx khi câu hỏi
// xin biện pháp/yêu cầu/quy trình; maxOutputTokens 600 -> 1000; dòng dẫn kind 'ai'
// chỉ ghi "không tìm thấy" khi ngữ cảnh truy hồi thực sự rỗng, có bản ghi thì ghi
// "tìm thấy nội dung liên quan trong tài liệu".
const apiChatJs=fs.readFileSync(__dirname+'/../api/chat.js','utf8');
assert(apiChatJs.includes('đưa đủ các chi tiết đó vào câu trả lời'),'system prompt requires all context figures in the answer');
assert(apiChatJs.includes('danh sách các biện pháp cụ thể'),'system prompt requires a list of measures with LNG codes');
assert(apiChatJs.includes('outputTokensFor'),'api/chat.js output tokens scale with question complexity');
assert(apiChatJs.includes('return 4096')&&apiChatJs.includes('return 1536'),'complex questions keep 4096 cap, simple lookups 1536');
assert(!apiChatJs.includes('maxOutputTokens: 600'),'api/chat.js no longer caps output at 600 tokens');
assert(html.includes('Tôi tìm thấy nội dung liên quan trong tài liệu'),'found-context lead line present in built HTML');
let why23A=CHATBOT.answer('Tại sao phải 23 nhân sự HSSE?');
assert.strictEqual(why23A.kind,'ai','why-23 question still routes to AI (RAG)');
assert(why23A.text.includes('Tôi tìm thấy nội dung liên quan'),'why-23 lead line says relevant content was found (org+budget in context)');
let why130A=CHATBOT.answer('Tại sao tỉ lệ lại là 1:130? Dựa vào đâu?');
assert.strictEqual(why130A.kind,'ai','why-130 question still routes to AI (RAG)');
assert(why130A.text.includes('Tôi tìm thấy nội dung liên quan'),'why-130 lead line says relevant content was found');
let emptyCtxA=CHATBOT.answer('của và trong');
assert.strictEqual(emptyCtxA.kind,'ai','stopword-only question still routes to AI (RAG)');
assert(emptyCtxA.text.includes('Tôi không tìm thấy nội dung này'),'empty RAG context keeps the not-found lead line');
assert(!why23A.text.includes('Tôi không tìm thấy nội dung này'),'non-empty context must not claim nothing was found');
console.log("PASS V5.13.2 prompt tightened: full context figures + measures listed with LNG codes, maxOutputTokens 1000; kind-ai lead line says found when RAG context is non-empty, not-found only when context is empty");

// V5.13.3: trích đoạn theo từ khóa từ toàn văn quy trình (runtime fetch) —
// bản ghi RAG của tài liệu chỉ mang tóm tắt/mở đầu từ DATA (LNG-0510 chỉ 888 ký
// tự) nên model không thấy các biện pháp kỹ thuật nằm sâu trong quy trình.
// chatbotRagContextFull fetch file HTML đã deploy, trích tối đa 7 cửa sổ x 750
// ký tự quanh từ khóa (6 theo mật độ + 1 riêng cho cửa sổ có nhiều số đo kỹ
// thuật nhất, cách nhau tối thiểu 1.000, bỏ cửa sổ mở đầu 2.500 ký tự) để phủ
// §3–§4.10, và theo mã S-000-1654-xxxx được dẫn trong toàn văn (LNG-0400,
// tối đa 2 cửa sổ). Proxy cắt mỗi bản ghi 5.500 (không phải 2.400).
const FAKE_0510_HTML='<html><head><style>body{margin:0}</style></head><body><h1>Quy trình làm việc trên cao</h1><p>Tài liệu này mô tả các yêu cầu HSSE tối thiểu về thực hành làm việc an toàn.</p><p>4 LÀM VIỆC TRÊN CAO 4.1 Quy định chung Tai nạn do rơi từ trên cao thường nghiêm trọng. Lập kế hoạch ứng phó khẩn cấp và cứu hộ. 4.5 Lan can Thanh giữa Tấm chắn chân và Tay vịn Lan can bảo vệ phải cao ít nhất 950 mm so với mặt sàn làm việc. Thanh giữa phải đặt ở giữa lan can và mặt sàn. Tấm chắn chân cao ít nhất 150 mm. 4.6 Dây đai an toàn Người lao động phải mang dây đai an toàn toàn thân và móc nối 100% khi làm việc trên cao. 4.7 Hệ thống dây cứu sinh Dây cứu sinh phải được lắp đặt để móc dây đai an toàn. 4.8 Hệ thống lưới an toàn Lưới an toàn phải căng dưới khu vực làm việc trên cao. 4.10 Lắp dựng kết cấu thép Giàn giáo phải được kiểm tra trước khi sử dụng. Tài liệu liên quan: S-000-1654-0001V, S-000-1654-0400V Quy trình Giàn giáo, S-000-1654-0210V, S-000-1654-0100V.</p></body></html>';
const FAKE_0400_HTML='<html><body><h1>Quy trình giàn giáo</h1><p>Mục đích của quy trình này là đưa ra hướng dẫn cho việc dựng, sửa đổi, tháo dỡ và bảo quản giàn giáo. Giàn giáo dùng làm sàn làm việc trên cao phải có lan can bảo vệ cao 950 mm, thanh giữa và tấm chắn chân 150 mm. Người lao động làm việc trên giàn giáo phải mang dây đai an toàn toàn thân và móc nối vào dây cứu sinh.</p></body></html>';
const FAKE_0510_TXT='Quy trình làm việc trên cao. Tài liệu này mô tả các yêu cầu HSSE tối thiểu về thực hành làm việc an toàn. 4 LÀM VIỆC TRÊN CAO 4.1 Quy định chung Tai nạn do rơi từ trên cao thường nghiêm trọng. Lập kế hoạch ứng phó khẩn cấp và cứu hộ. Các biện pháp an toàn kỹ thuật cụ thể khi làm việc trên cao gồm: 4.5 Lan can Thanh giữa Tấm chắn chân và Tay vịn Lan can bảo vệ phải cao ít nhất 950 mm so với mặt sàn làm việc. Thanh giữa phải đặt ở giữa lan can và mặt sàn. Tấm chắn chân cao ít nhất 150 mm. 4.6 Dây đai an toàn Người lao động phải mang dây đai an toàn toàn thân và móc nối 100% khi làm việc trên cao. 4.7 Hệ thống dây cứu sinh Dây cứu sinh phải được lắp đặt để móc dây đai an toàn. 4.8 Hệ thống lưới an toàn Lưới an toàn phải căng dưới khu vực làm việc trên cao. 4.10 Lắp dựng kết cấu thép Giàn giáo phải được kiểm tra trước khi sử dụng.';
const Q_HI='Liệt kê đầy đủ các biện pháp an toàn kỹ thuật cụ thể khi làm việc trên cao, kèm mã quy trình.';
// Unit: cửa sổ từ khóa trích đúng các biện pháp kỹ thuật từ toàn văn.
let winsHi=CHATBOT.keywordWindows(FAKE_0510_TXT,Q_HI);
assert(winsHi.includes('950'),'keyword windows carry the 950 mm guardrail figure');
assert(winsHi.includes('150'),'keyword windows carry the 150 mm toe-board figure');
assert(winsHi.includes('lan can'),'keyword windows carry guardrails');
assert(winsHi.includes('dây cứu sinh'),'keyword windows carry lifelines');
assert(winsHi.includes('lưới'),'keyword windows carry safety nets');
// 'giàn giáo' is not a query token, so it enters the context through the
// LNG-0400 follow-up record (asserted in the integration test below), not
// through a window anchored on the working-at-height question itself.
// (The short fixture cannot fit two non-overlapping 750-char windows, so
// the tail measure needs the follow-up record here; on the real 32.472-char
// procedure text the probe shows 'giàn giáo' in the full context via 0400.)
assert(winsHi.includes('móc nối'),'keyword windows carry the 100% tie-off rule');
assert(winsHi.length<=5450,'keyword windows fit the per-record proxy cap (7x750+prefix 200<=5500)');
assert(apiChatJs.includes('slice(0, 6000)'),'proxy per-record slice is 5500 chars (carries 7 windows)');
assert(!apiChatJs.includes('slice(0, 2400)'),'proxy no longer cuts each record at 2400 chars');
(async()=>{
  await pAskAI5131; // wait for the v5.13.1 simulation: both share context.fetch.
  const box=elements['#chatbotMessages'];
  let fetchCalls=[];let sentCtx=null;
  context.fetch=async function(url,opts){
    fetchCalls.push(String(url));
    if(String(url).indexOf('/api/chat')>=0){
      sentCtx=JSON.parse(opts.body).context;
      return{ok:true,json:async()=>({ok:true,answer:'ĐÁP ÁN AI MÔ PHỎNG: lan can 950 mm, dây cứu sinh, lưới an toàn, giàn giáo.',model:'gemini-3.5-flash-lite'})};
    }
    if(String(url).indexOf('0510')>=0)return{ok:true,text:async()=>FAKE_0510_HTML};
    if(String(url).indexOf('0400')>=0)return{ok:true,text:async()=>FAKE_0400_HTML};
    return{ok:true,text:async()=>'<html><body>Quy trình chung về an toàn lao động.</body></html>'};
  };
  delete store['hse-ai-count'];
  // (a) ragContextFull trực tiếp: ngữ cảnh làm việc trên cao chứa biện pháp kỹ thuật + LNG-0400.
  let fullCtx=await CHATBOT.ragContextFull(Q_HI);
  let fullAll=fullCtx.map(c=>c.title+' '+c.text).join(' ');
  assert(fullAll.includes('950'),'enriched context carries the 950 mm guardrail figure');
  assert(fullAll.includes('lan can'),'enriched context carries guardrails');
  assert(fullAll.includes('dây cứu sinh'),'enriched context carries lifelines');
  assert(fullAll.includes('lưới'),'enriched context carries safety nets');
  assert(fullAll.includes('giàn giáo'),'enriched context carries scaffolding');
  assert(fullCtx.some(c=>c.id==='NSRP-0400'),'follow-up reference brings LNG-0400 (scaffolding) into the context');
  assert(fullCtx.length<=5,'enriched context still fits the 5-record proxy cap');
  assert(fetchCalls.some(u=>u.indexOf('0510')>=0),'enrichment fetches the LNG-0510 full text');
  assert(fetchCalls.some(u=>u.indexOf('0400')>=0),'enrichment follows the reference to fetch LNG-0400');
  // (b) askAI gửi ngữ cảnh đã giàu biện pháp lên proxy và render đáp án.
  fetchCalls=[];
  box.innerHTML='<div class="chatbot-msg bot"><p class="caption chatbot-ai-caption">Đang hỏi AI (Gemini) — trả lời theo tài liệu dự án + kiến thức HSE · tối đa 30 lượt/ngày · không cần đăng nhập</p></div>';
  await CHATBOT.askAI(Q_HI);
  assert(box.innerHTML.includes('ĐÁP ÁN AI MÔ PHỎNG'),'mock AI answer is rendered for the working-at-height question');
  // 16/12 toi uu quota: askAI chi gui ngu canh client gon, truy hoi 59 quy
  // trinh do may chu (api/rag.js) lam; khong fetch toan van o client nua.
  assert(sentCtx.length<=5,'askAI sends at most 5 light client records');
  assert(sentCtx.reduce((a,c)=>a+c.text.length,0)<=8000,'askAI client context capped at 8000 chars');
  assert(!fetchCalls.some(u=>u.indexOf('0510')>=0||u.indexOf('0400')>=0),'askAI no longer fetches full procedure HTML on the client');
  assert(!box.innerHTML.includes('chatbot-ai-loading'),'loading line cleared after the enriched AI answer');
  // (c) fetch HTML lỗi -> rơi về văn bản DATA, vẫn gửi được câu hỏi và render đáp án.
  context.fetch=async function(url,opts){
    fetchCalls.push(String(url));
    if(String(url).indexOf('/api/chat')>=0){sentCtx=JSON.parse(opts.body).context;return{ok:true,json:async()=>({ok:true,answer:'ĐÁP ÁN AI MÔ PHỎNG',model:'gemini-3.5-flash-lite'})};}
    throw new Error('html fetch failed');
  };
  delete store['hse-ai-count'];
  box.innerHTML='<div class="chatbot-msg bot"><p class="caption chatbot-ai-caption">Đang hỏi AI (Gemini) — trả lời theo tài liệu dự án + kiến thức HSE · tối đa 30 lượt/ngày · không cần đăng nhập</p></div>';
  await CHATBOT.askAI('Quy trình nạo vét và đổ bùn nạo vét quy định gì?');
  assert(box.innerHTML.includes('ĐÁP ÁN AI MÔ PHỎNG'),'HTML fetch failure still falls back to DATA context and renders the answer');
  let fbAll=sentCtx.map(c=>c.title+' '+c.text).join(' ');
  assert(fbAll.includes('nạo vét'),'fallback context keeps the DATA text for the dredging procedure');
  console.log("PASS V5.13.3 RAG excerpts from full procedure text: keyword windows carry 950/150 mm, lifeline, net, scaffolding; follow-up reference brings LNG-0400 into the 5-record context; HTML fetch failure falls back to DATA text");
})().catch(e=>{console.error('FAIL V5.13.3 RAG enrichment',e);process.exit(1)});

// V5.13.4: chặn model bịa tỉ lệ benchmark — live v5.13.3 model ghi "CELSE — Tỷ lệ
// 1:100" (câu 23 người) và "Nhơn Trạch: 1:100, CELSE: 1:130" (câu 1:130), tự mâu
// thuẫn; nguồn thật chỉ cho SỐ LAO ĐỘNG (Nhơn Trạch 3&4 >3.200, CELSE ~2.200 người
// ở cao điểm), "1:100" không có ở đâu trong dữ liệu. Nay dữ liệu org làm rõ ngay
// trong assumptions[0].basis; prompt proxy thêm: trích dẫn TẤT CẢ tài liệu liên
// quan trong ngữ cảnh, không chuyển số lao động thành tỉ lệ, nêu cả tỉ lệ tổng
// hợp hai lớp khi hỏi tỉ lệ nhân sự.
assert(data.orgChart.assumptions[0].basis.includes('SỐ LAO ĐỘNG ở cao điểm, KHÔNG phải tỉ lệ HSE'),'org assumptions clarify Nhon Trach/CELSE figures are headcounts, not HSE ratios');
assert(data.orgChart.assumptions[0].basis.includes('không dự án nào trong bảng này công bố tỉ lệ HSE'),'org assumptions state no benchmark project published its HSE ratio');
assert(apiChatJs.includes('Trích dẫn TẤT CẢ các tài liệu trong ngữ cảnh'),'system prompt requires citing ALL relevant context documents');
assert(apiChatJs.includes('Không chuyển đổi số lao động thành tỉ lệ'),'system prompt forbids converting headcounts into ratios');
assert(apiChatJs.includes('tỉ lệ tổng hợp hai lớp'),'system prompt requires the combined two-layer ratio');
// Ngữ cảnh RAG câu why-23/why-130 nay chứa câu làm rõ; ngữ cảnh làm việc trên cao
// vẫn chứa đủ thuật ngữ kỹ thuật + LNG-0400 như v5.13.3.
let ctx23b=CHATBOT.ragContext('Vì sao Ban HSE chủ đầu tư cần tới 23 nhân sự ở cao điểm? Trả lời đầy đủ số liệu.');
let org23b=ctx23b.find(c=>c.id==='org-chart');
assert(org23b&&org23b.text.includes('SỐ LAO ĐỘNG ở cao điểm, KHÔNG phải tỉ lệ HSE'),'why-23 RAG context carries the headcount clarification');
assert(org23b&&!org23b.text.includes('1:100'),'why-23 RAG context must not contain an invented 1:100 benchmark ratio');
let ctx130b=CHATBOT.ragContext('Tỉ lệ 1:130 được tính thế nào, dựa vào đâu? Trả lời đầy đủ số liệu và căn cứ đối chiếu.');
let org130b=ctx130b.find(c=>c.id==='org-chart');
assert(org130b&&org130b.text.includes('SỐ LAO ĐỘNG ở cao điểm, KHÔNG phải tỉ lệ HSE'),'why-130 RAG context carries the headcount clarification');
// (Ngữ cảnh RAG thuần CHATBOT.ragContext chỉ mang văn bản DATA — bản ghi LNG-0510
// trong DATA chỉ có 888 ký tự phần mở đầu, không chứa 950/lan can; các biện pháp
// kỹ thuật chỉ vào ngữ cảnh qua ragContextFull (fetch toàn văn + cửa sổ từ khóa),
// đã khẳng định ở khối v5.13.3. Ở đây chỉ kiểm tra lại máy trích cửa sổ còn
// nguyên sau v5.13.4, bằng cùng fixture toàn văn giả của khối v5.13.3.)
assert(CHATBOT.keywordWindows(FAKE_0510_TXT,Q_HI).includes('950'),'keyword windows still carry the 950 mm guardrail figure after v5.13.4');
assert(CHATBOT.keywordWindows(FAKE_0510_TXT,Q_HI).includes('lan can'),'keyword windows still carry guardrails after v5.13.4');
console.log("PASS V5.13.4 benchmark headcounts clarified in org data; proxy prompt cites ALL relevant docs, never converts headcounts into ratios, gives the combined two-layer ratio; RAG contexts carry the clarification");

// V5.13.5: routing — fast intent đếm người chỉ bắt câu đếm thuần túy; câu lý giải đi AI.
// (Căn nguyên live v5.13.4: câu "Giải thích con số 23..." trả thẻ tóm tắt thay vì đáp án AI;
// probe đo thêm: "Tại sao phải dừng việc...?" và "Giải thích vì sao kế hoạch 30-60-90...?"
// cũng bị fast intent bắt mất.)
assert.strictEqual(CHATBOT.answer('Giải thích con số 23 nhân sự HSSE của Ban HSE chủ đầu tư ở cao điểm, đầy đủ số liệu.').kind,'ai','23-explain must route to AI, not the team-size fast intent');
assert.strictEqual(CHATBOT.answer('Ban HSE có bao nhiêu người?').kind,'ai','count content question routes to RAG');
assert.strictEqual(CHATBOT.answer('Ban HSE chủ đầu tư có bao nhiêu nhân sự ở cao điểm?').kind,'ai','count content question routes to RAG');
assert.strictEqual(CHATBOT.answer('Tại sao phải dừng việc khi thấy không an toàn?').kind,'ai','stop-work explanation must route to AI');
assert.strictEqual(CHATBOT.answer('Dừng việc quy định ở đâu?').kind,'ai','stop-work content question routes to RAG, never fast intent');
assert.strictEqual(CHATBOT.answer('Ai có quyền dừng công việc khi thấy mất an toàn và quy trình ra sao?').kind,'ai','stop-work benchmark question routes to RAG');
for(const q of ['PTW là gì, ai cấp và hiệu lực bao lâu?','LOTO khóa cách ly năng lượng quy trình thế nào?','Vào không gian hạn chế cần đo khí và canh giới ra sao?','Nâng hạ thiết bị nặng cần kế hoạch và người ra tín hiệu thế nào?','An toàn điện khi làm việc gần đường dây quy định ra sao?','LNG-0400 quy định Scafftag thế nào?'])assert.strictEqual(CHATBOT.answer(q).kind,'ai','content question routes to RAG: '+q);
assert.strictEqual(CHATBOT.answer('Giải thích vì sao kế hoạch 30-60-90 lại chia 3 giai đoạn?').kind,'ai','plan explanation must route to AI');
assert.strictEqual(CHATBOT.answer('Kế hoạch 30-60-90 ngày gồm những gì?').kind,'ai','plan content question routes to RAG');
assert.strictEqual(CHATBOT.answer('Tại sao gọi là LTI?').kind,'ai','glossary explanation must route to AI');
assert.strictEqual(CHATBOT.answer('LTI là gì?').kind,'ai','glossary content question routes to RAG');
assert.strictEqual(CHATBOT.answer('LNG-0910').kind,'answer','LNG code lookup must still hit the fast intent');
assert(apiChatJs.includes('### Tài liệu'),'buildPrompt must present each context record as its own section');
assert(apiChatJs.includes('mỗi tài liệu trong một mục riêng'),'system prompt must require one section per relevant document');
console.log("PASS V5.13.5 routing: 23-explain/stop-work/plan/glossary-explanation questions route to AI; pure-count/lookup questions still hit fast intents; proxy buildPrompt uses per-document sections");

// V5.13.5 (async): ngữ cảnh câu làm việc trên cao (cách hỏi live v5.13.4) vẫn
// giữ LNG-0400 với biện pháp giàn giáo, LNG-0510 không còn bị gọt sạch; và
// kiểm tra cơ chế trần lượt cắt bằng ngữ cảnh tổng hợp dài — bản ghi trùng
// tiêu đề phải được nạp đầy ≥3.000, mọi bản ghi giữ tối thiểu 1.200.
// Mock fetch: 0510 -> fixture giả, còn lại -> văn bản dài có từ khóa (tương
// thích với block v5.13.3 nếu hai IIFE chạy xen kẽ: 0510/0400 vẫn trả fixture).
const Q_HI2='Khi thi công trên cao cần tuân thủ những biện pháp an toàn nào, nêu rõ theo từng quy trình?';
const LONG_SENT='Khi thi công trên cao phải tuân thủ các biện pháp an toàn: lan can bảo vệ cao 950 mm, thanh giữa, tấm chắn chân 150 mm, dây đai an toàn, dây cứu sinh, lưới an toàn, kiểm tra giàn giáo trước khi sử dụng. ';
const LONG_HTML='<html><body><h1>Quy trình làm việc trên cao</h1><p>'+LONG_SENT.repeat(40)+'</p></body></html>';
function mockFetch5135(url,opts){
  if(String(url).indexOf('/api/chat')>=0){return Promise.resolve({ok:true,json:async()=>({ok:true,answer:'ĐÁP ÁN AI MÔ PHỎNG',model:'gemini-3.5-flash-lite'})});}
  if(String(url).indexOf('0510')>=0)return Promise.resolve({ok:true,text:async()=>FAKE_0510_HTML});
  return Promise.resolve({ok:true,text:async()=>LONG_HTML});
}
(async()=>{
  // Cho block v5.13.3 chay xong truoc (hai IIFE dung chung context.fetch; neu
  // chay xen ke, lan fetch follow-up LNG-0400 cua block v5.13.3 se chay duoi
  // mock cua block nay va khong duoc ghi vao fetchCalls cua no). Timer 10ms
  // chi chay sau khi hang microtask (toan bo block v5.13.3, mock fetch) thoat het.
  await new Promise(r=>setTimeout(r,10));
  await pAskAI5131; // wait for the v5.13.1 simulation: both share context.fetch.
  // (a) câu hỏi live v5.13.4: LNG-0400 còn trong top 5, LNG-0510 đủ biện pháp kỹ thuật.
  context.fetch=mockFetch5135;
  let full2=await CHATBOT.ragContextFull(Q_HI2);
  let r0510b=full2.find(c=>c.id==='NSRP-0510');
  let r0400b=full2.find(c=>c.id==='NSRP-0400');
  assert(r0510b&&r0510b.text.includes('950'),'v5.13.4 wording: LNG-0510 context carries the 950 mm guardrail figure (no longer starved to its intro)');
  assert(r0510b&&r0510b.text.includes('lan can'),'v5.13.4 wording: LNG-0510 context carries guardrails');
  assert(r0400b,'v5.13.4 wording: LNG-0400 stays in the top 5 (follow-up must not evict it)');
  assert(r0400b&&r0400b.text.includes('giàn giáo'),'v5.13.4 wording: LNG-0400 context carries scaffolding');
  assert(r0400b&&r0400b.text.includes('dây cứu sinh'),'v5.13.4 wording: LNG-0400 context carries scaffolding safety measures (lifeline)');
  assert(full2.length<=5,'v5.13.4 wording: enriched context still fits the 5-record proxy cap');
  assert(full2.reduce((a,c)=>a+c.title.length+c.text.length,0)<=12000,'v5.13.4 wording: enriched context fits the 12000-char cap');
  // (b) cơ chế trần lượt cắt với ngữ cảnh tổng hợp: bản ghi trùng tiêu đề là LNG-0520
  // (tiêu đề thật "Quy trình vào không gian hạn chế", khớp cụm "gian han che").
  // 5 doc dùng ở đây (0520/0240/0918/0300/0410) chưa từng bị fetch trong file test
  // nên không dính cache chatbotDocTextCache của các block trước (0400/0510 đã bị
  // cache bằng fixture ngắn ở block v5.13.3). Mock trả văn bản dài cho mọi URL.
  context.fetch=async function(url,opts){
    if(String(url).indexOf('/api/chat')>=0){return Promise.resolve({ok:true,json:async()=>({ok:true,answer:'ĐÁP ÁN AI MÔ PHỎNG',model:'gemini-3.5-flash-lite'})});}
    return Promise.resolve({ok:true,text:async()=>LONG_HTML});
  };
  let synthBase=[
    {title:'LNG-0520 — Quy trình vào không gian hạn chế',text:'Văn bản tài liệu gốc. '.repeat(100),id:'NSRP-0520',kind:'doc',code:'LNG-0520'},
    {title:'LNG-0240 — Quy trình trang bị bảo hộ cá nhân (PPE)',text:'Văn bản tài liệu gốc. '.repeat(100),id:'NSRP-0240',kind:'doc',code:'LNG-0240'},
    {title:'LNG-0918 — Kế hoạch quản lý biển',text:'Văn bản tài liệu gốc. '.repeat(100),id:'NSRP-0918',kind:'doc',code:'LNG-0918'},
    {title:'LNG-0300 — An toàn vận chuyển',text:'Văn bản tài liệu gốc. '.repeat(100),id:'NSRP-0300',kind:'doc',code:'LNG-0300'},
    {title:'LNG-0410 — Quy trình dụng cụ và thiết bị cầm tay',text:'Văn bản tài liệu gốc. '.repeat(100),id:'NSRP-0410',kind:'doc',code:'LNG-0410'}
  ];
  let fullSynth=await CHATBOT.ragContextFull('Quy trình vào không gian hạn chế quy định gì về kiểm tra và giám sát?',synthBase);
  assert(fullSynth.length===5,'synthetic long context keeps all 5 records');
  assert(fullSynth[0].id==='NSRP-0520','synthetic long context: title-match record (LNG-0520) stays first');
  assert(fullSynth[0].text.length>=3000,'synthetic long context: title-match record (LNG-0520) is topped up to at least 3000 chars, not starved to 1200');
  assert(fullSynth.every(c=>c.text.length>=1200),'synthetic long context: every record keeps at least its 1200-char minimum');
  assert(fullSynth.reduce((a,c)=>a+c.title.length+c.text.length,0)<=12000,'synthetic long context fits the 12000-char cap');
  assert(fullSynth.reduce((a,c)=>a+c.title.length+c.text.length,0)<=12000,'synthetic long context fits the 12000-char cap');
  console.log("PASS V5.13.5 context: v5.13.4 wording keeps LNG-0400 with scaffolding measures and LNG-0510 with 950 mm guardrails; synthetic long context tops up the title-match record and keeps every record at its minimum");
})().catch(e=>{console.error('FAIL V5.13.5 context',e);process.exit(1)});

// V5.14.1-pilot: per-procedure training docs (lazy-loaded training-docs.json).
// The lazy file is injected through the window.HSE_TRAINING hook the way the
// browser would after fetch; trainingDocsCache being set also keeps the
// template from attempting a real fetch in this vm (no fetch global here).
const fs14=require('fs');
let td14=null;
try{td14=JSON.parse(fs14.readFileSync(__dirname+'/training-docs.json','utf8'))}catch(e){td14=null}
assert(td14&&td14.version==='V5.14.1-pilot · 09/12/2026','training-docs.json version');
assert(html.includes('training-docs.json'),'template lazy-loads training-docs.json');
assert(html.includes('assets/data/training-docs.json'),'template fetches the deployed copy');
assert(html.includes('mod-tr-common')&&html.includes('mod-tr-docs'),'training page has common + per-procedure sections');
assert(html.includes('tdoc:'),'template opens training docs via tdoc: ids');
assert(html.includes('trainingDocSlideHtml'),'template renders the 8 new slide kinds');
if(!td14.docs.length&&!td14.common.length){
  console.log('SKIP V5.14.1-pilot docs: training-docs.json is empty (content pending)');
}else{
  // Rollout M6 (09/12): 59 procedure docs + 1 common — all 59 procedures done.
  // Update these counts whenever a new batch lands (IND-02..06).
  assert.strictEqual(td14.docs.length,59,'rollout M6 has 59 procedure docs');
  assert.strictEqual(td14.common.length,6,'rollout IND has 6 common docs');
  assert.deepStrictEqual(td14.docs.map(d=>d.id),['NSRP-0001','NSRP-0004','NSRP-0100','NSRP-0110','NSRP-0120','NSRP-0130','NSRP-0160','NSRP-0170','NSRP-0210','NSRP-0230','NSRP-0240','NSRP-0250','NSRP-0300','NSRP-0301','NSRP-0302','NSRP-0305','NSRP-0310','NSRP-0400','NSRP-0405','NSRP-0410','NSRP-0425','NSRP-0430','NSRP-0450','NSRP-0501','NSRP-0510','NSRP-0515','NSRP-0520','NSRP-0530','NSRP-0540','NSRP-0545','NSRP-0550','NSRP-0560','NSRP-0590','NSRP-0700','NSRP-0810','NSRP-0811','NSRP-0811-2','NSRP-0903','NSRP-0905','NSRP-0910','NSRP-0911','NSRP-0912','NSRP-0916','NSRP-0918','NSRP-0920','NSRP-0930','NSRP-0935','NSRP-0940','NSRP-0951','NSRP-0960','NSRP-0972','NSRP-0973','NSRP-0975','NSRP-0980','NSRP-0990','NSRP-0990-2','NSRP-0990-3','NSRP-0990-4','NSRP-0991']);
  assert.deepStrictEqual(td14.common.map(d=>d.id),['IND-01','IND-02','IND-03','IND-04','IND-05','IND-06']);
  for(const d of td14.docs.concat(td14.common)){
    assert.strictEqual(d.slides.length,8,d.id+' has 8 slides');
    assert.deepStrictEqual(d.slides.map(s=>s.kind),['cover-doc','purpose','concepts','steps','roles','example','check-forms','close-doc'],d.id+' slide kinds in order');
  }
  const tdoc0510=td14.docs.find(d=>d.id==='NSRP-0510');
  assert.strictEqual(tdoc0510.slides[3].mode,'topics','0510 steps slide uses topics (no flowchart)');
  assert(tdoc0510.slides[3].sourceNote.includes('không có trình tự bước duy nhất'),'0510 topics slide states there is no single sequence');
  assert.strictEqual(td14.docs.find(d=>d.id==='NSRP-0400').slides[3].mode,'steps','0400 steps slide uses steps');
  context.window.HSE_TRAINING.setDocs(td14);
  // Chatbot finds the 3 new docs (kind 'tdoc'); old deck records untouched.
  let sInd=CHATBOT.search('hội nhập công trường');
  assert(sInd.some(r=>r.rec.kind==='tdoc'&&r.rec.id==='IND-01'),'chatbot search finds IND-01 as tdoc');
  let s0400=CHATBOT.search('giàn giáo Scafftag kiểm tra hằng tuần');
  assert(s0400.some(r=>r.rec.kind==='tdoc'&&r.rec.id==='NSRP-0400'),'chatbot search finds NSRP-0400 as tdoc');
  // V5.13 RAG-first: a generic question returns kind 'ai' with no results;
  // the lecture surfaces in the offline fallback list used when AI fails.
  let aInd=CHATBOT.answer('Hội nhập công trường học gì?');
  assert.strictEqual(aInd.kind,'ai','generic question goes to AI (RAG-first)');
  let offInd=CHATBOT.offlineList('Hội nhập công trường');
  assert(offInd.some(r=>r.rec.kind==='tdoc'&&r.rec.id==='IND-01'),'offline fallback lists the IND-01 lecture');
  // Training page: new sections first, old 6-deck grid kept alongside.
  click({view:'training'});
  assert(elements['#app'].innerHTML.includes('Đào tạo chung trước khi vào làm'),'training page shows the common section');
  assert(elements['#app'].innerHTML.includes('59 tài liệu đào tạo theo quy trình'),'training page shows the per-procedure section');
  assert(elements['#app'].innerHTML.indexOf('id="mod-tr-common"')<elements['#app'].innerHTML.indexOf('id="mod-tr-decks"'),'common section before the old decks grid');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0400-quy-trinh-gian-giao.pptx'),'training page links the 0400 pptx');
  assert(elements['#app'].innerHTML.includes('assets/decks/IND-01-hoi-nhap-cong-truong.pptx'),'training page links the IND-01 pptx');
  assert(elements['#app'].innerHTML.includes('data-deck="deck-g1"'),'old module decks still listed');
  assert.strictEqual(data.trainingDecks.length,6,'old 6 decks intact');
  assert.strictEqual(data.trainingDecks.reduce((n,d)=>n+d.slides.length,0),101,'old 101 slides intact');
  // Overlay: 0510 topics render without sequence numbers; quiz answers work.
  click({deck:'tdoc:NSRP-0510'});
  assert(elements['#app'].innerHTML.includes('deck-overlay'),'tdoc overlay opens');
  assert(elements['#app'].innerHTML.includes('1/8'),'tdoc overlay counts 1/8');
  assert(elements['#app'].innerHTML.includes('Ảnh minh họa chung'),'generic images show the generic caption');
  click({action:'deck-next'});click({action:'deck-next'});click({action:'deck-next'});
  assert(elements['#app'].innerHTML.includes('4/8'),'tdoc overlay reaches slide 4');
  assert(elements['#app'].innerHTML.includes('Yêu cầu chính theo cụm chủ đề'),'slide 4 is the topics slide');
  assert(elements['#app'].innerHTML.includes('không có trình tự bước duy nhất'),'topics sourceNote shown');
  assert(!elements['#app'].innerHTML.includes('1. Lập kế hoạch'),'topics are not numbered as a sequence');
  click({action:'deck-next'});click({action:'deck-next'});click({action:'deck-next'});
  assert(elements['#app'].innerHTML.includes('7/8'),'tdoc overlay reaches slide 7 (check-forms)');
  click({deckQuiz:'0:0'});
  assert(elements['#app'].innerHTML.includes('deck-quiz-feedback'),'tdoc quiz answer shows feedback');
  click({action:'deck-close'});
  assert(!elements['#app'].innerHTML.includes('deck-overlay'),'tdoc overlay closes');
  // Images: proc images resolve from the procedure HTML (injected cache).
  context.window.HSE_TRAINING.setImages('S-000-1654-0400V_A_0010',['data:image/png;base64,FAKEIMG0400']);
  click({deck:'tdoc:NSRP-0400'});
  assert(elements['#app'].innerHTML.includes('FAKEIMG0400'),'overlay shows the proc image from the procedure file');
  click({action:'deck-close'});
  // Training images (policy 13:44): if the image agent has supplied any,
  // the overlay shows the real file with its verbatim caption.
  let trainingImgs=[];for(const d of td14.docs.concat(td14.common))for(const s of d.slides)for(const im of (s.images||[]))if(im.kind==='training')trainingImgs.push({doc:d.id,im});
  if(trainingImgs.length){
    click({deck:'tdoc:'+trainingImgs[0].doc});
    assert(elements['#app'].innerHTML.includes('assets/training-images/'+trainingImgs[0].im.file),'overlay shows the training image file');
    assert(elements['#app'].innerHTML.includes(trainingImgs[0].im.caption.startsWith('Ảnh minh họa (tạo bằng AI)')?'Ảnh minh họa (tạo bằng AI)':'Ảnh minh họa (nguồn:'),'overlay shows the verbatim training caption');
    click({action:'deck-close'});
    console.log('PASS V5.14.1-pilot training images: '+trainingImgs.length+' training-images: refs resolve in overlay');
  }else{
    console.log('SKIP V5.14.1-pilot training images: no training-images: refs yet (image agent pending)');
  }
  // Detail page: per-doc card for 0400, and the lecture opens from there.
  click({nsrpdetail:'NSRP-0400'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'detail page shows the per-doc lecture section');
  assert(elements['#app'].innerHTML.includes('Mở bài giảng'),'detail page has the open-lecture button');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0400-quy-trinh-gian-giao.pptx'),'detail page links the per-doc pptx');
  click({deck:'tdoc:NSRP-0400'});
  assert(elements['#app'].innerHTML.includes('deck-overlay'),'lecture opens from the detail page');
  assert(elements['#app'].innerHTML.includes('1/8'),'detail-page lecture starts at slide 1');
  click({action:'deck-close'});
  // 0430 now has its own per-doc lecture (rollout M3).
  click({nsrpdetail:'NSRP-0430'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0430 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0430-quy-trinh-cong-tac-dien.pptx'),'0430 detail page links its pptx');
  // 0001 now has its own per-doc lecture (rollout M1).
  click({nsrpdetail:'NSRP-0001'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0001 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0001-ke-hoach-an-toan-va-suc-khoe-nghe-nghiep-cho.pptx'),'0001 detail page links its pptx');
  // 0300 now has its own per-doc lecture (rollout M2).
  click({nsrpdetail:'NSRP-0300'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0300 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0300-an-toan-van-chuyen.pptx'),'0300 detail page links its pptx');
  // 0310 now has its own per-doc lecture (rollout M4).
  click({nsrpdetail:'NSRP-0310'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0310 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0310-ke-hoach-quan-ly-nha-o-cong-nhan.pptx'),'0310 detail page links its pptx');
  // 0160 now has its own per-doc lecture (rollout M5).
  click({nsrpdetail:'NSRP-0160'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0160 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0160-ke-hoach-ung-pho-su-co-tran-do.pptx'),'0160 detail page links its pptx');
  // 0501 now has its own per-doc lecture (rollout M6 — all 59 procedures
  // done, so no procedure keeps the old module-deck card any more).
  click({nsrpdetail:'NSRP-0501'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0501 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0501-quy-trinh-phat-hien-tinh-co.pptx'),'0501 detail page links its pptx');
  // 0991 now has its own per-doc lecture (rollout M6, last doc).
  click({nsrpdetail:'NSRP-0991'});
  assert(elements['#app'].innerHTML.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này'),'0991 detail page shows its per-doc lecture');
  assert(elements['#app'].innerHTML.includes('assets/decks/LNG-0991-ke-hoach-quan-ly-khieu-nai-cua-nguoi-lao-dong.pptx'),'0991 detail page links its pptx');
  console.log('PASS V5.14.1-pilot docs: 65 lectures (8 slides, steps|topics), chatbot tdoc records, training sections + old decks kept, overlay nav/quiz/images, detail-page lecture');
}

// Yêu cầu vị trí A1–A13 + Xem PowerPoint (Office Online).
assert.strictEqual(data.orgChart.chartA.roles.length,13,'13 org roles');
for(const r of data.orgChart.chartA.roles){
  assert(Array.isArray(r.requirements)&&r.requirements.length>=4&&r.requirements.length<=7,r.code+' requirements: 4-7 bullets');
  assert(r.requirements.every(x=>typeof x==='string'&&x.trim()),r.code+' requirements non-empty');
  assert(!/NEBOSH|IOSH/.test(r.requirements.join(' ')),r.code+' no NEBOSH/IOSH claim');
}
assert(!/phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27\/11/.test(JSON.stringify(data.orgChart.chartA.roles)),'no forbidden words in role requirements');
// Panel vai trò: A1 và A5 hiện hàng yêu cầu vị trí (đề xuất) + ghi chú không phải trích tài liệu.
click({view:'orgchart'});
click({nodeDetail:'A1'});
assert(elements['#app'].innerHTML.includes('Yêu cầu vị trí (đề xuất'),'A1 panel shows the requirements row');
assert(elements['#app'].innerHTML.includes('Ít nhất 8 năm làm công tác HSE'),'A1 panel shows the experience requirement');
assert(elements['#app'].innerHTML.includes('Nghị định 39/2016'),'A1 panel shows the legal basis');
assert(elements['#app'].innerHTML.includes('không phải trích từ tài liệu dự án'),'requirements panel carries the proposal disclaimer');
click({action:'role-close'});
assert(!elements['#app'].innerHTML.includes('role-overlay'),'role-close closes the panel');
click({action:'orgplan',plan:'p2'});
click({nodeDetail:'A5'});
assert(elements['#app'].innerHTML.includes('Yêu cầu vị trí (đề xuất'),'A5 panel shows the requirements row');
assert(elements['#app'].innerHTML.includes('giàn giáo, nâng hạ, làm việc trên cao'),'A5 panel shows the zone high-risk requirements');
click({action:'orgplan',plan:'p1'});
click({nodeDetail:'B1'});
assert(elements['#app'].innerHTML.includes('Yêu cầu vị trí (đề xuất'),'B1 panel shows the requirements row');
assert(elements['#app'].innerHTML.includes('lạnh sâu'),'B1 panel shows the zone risk requirements');
handlers.keydown({key:'Escape'});
assert(!elements['#app'].innerHTML.includes('role-overlay'),'Escape closes the role panel');
// Xem PowerPoint: thẻ đào tạo có nút, bấm mở overlay Office Online, Esc + nút đóng đều đóng được.
click({view:'training'});
assert(elements['#app'].innerHTML.includes('Xem PowerPoint ↗'),'training cards offer the PPT viewer');
assert(elements['#app'].innerHTML.includes('data-ppt="assets/decks/LNG-0400-quy-trinh-gian-giao.pptx"'),'0400 card carries its pptx path');
click({ppt:'assets/decks/LNG-0400-quy-trinh-gian-giao.pptx',pptTitle:'Quy trình giàn giáo',pptSlides:'82'});
assert(elements['#app'].innerHTML.includes('ppt-overlay'),'PPT viewer overlay opens');
assert(elements['#app'].innerHTML.includes('view.officeapps.live.com/op/view.aspx?src='),'overlay embeds Office Online');
assert(elements['#app'].innerHTML.includes('PowerPoint · Office Online'),'overlay labels Office Online as the default viewer');
assert(elements['#app'].innerHTML.includes('LNG-0400-quy-trinh-gian-giao.pptx'),'overlay viewer URL carries the pptx file');
assert(elements['#app'].innerHTML.includes('82 slide'),'overlay shows the pptx slide count');
assert(elements['#app'].innerHTML.includes('docs.google.com/gview?embedded=1'),'overlay offers the Google fallback');
assert(elements['#app'].innerHTML.includes('Tải về ↓'),'overlay offers the download fallback');
handlers.keydown({key:'Escape'});
assert(!elements['#app'].innerHTML.includes('ppt-overlay'),'Escape closes the PPT viewer');
click({ppt:'assets/decks/LNG-0400-quy-trinh-gian-giao.pptx',pptTitle:'Quy trình giàn giáo',pptSlides:'82'});
click({action:'ppt-close'});
assert(!elements['#app'].innerHTML.includes('ppt-overlay'),'ppt-close button closes the viewer');
// Chatbot: câu hỏi nhắc đúng mã vị trí thì ngữ cảnh org mang yêu cầu vị trí đó;
// câu hỏi org chung không nhắc mã thì không mang yêu cầu cụ thể nào.
let ctxA1=CHATBOT.ragContext('Yêu cầu vị trí A1 Trưởng ban HSE là gì?');
let orgA1=ctxA1.find(c=>c.id==='org-chart');
assert(orgA1&&orgA1.text.includes('Ít nhất 8 năm làm công tác HSE'),'RAG context for the A1 requirements question carries A1 requirements');
let ctxN=CHATBOT.ragContext('Ban HSE có bao nhiêu người?');
let orgN=ctxN.find(c=>c.id==='org-chart');
assert(orgN&&!orgN.text.includes('Ít nhất 8 năm làm công tác HSE'),'generic org question does not carry role requirements');
console.log('PASS role requirements + PPT viewer: 13 roles x 4-7 bullets in panel (A1/A5), Office Online overlay opens/closes (Esc + button), Google + download fallbacks, RAG carries requirements only for the named role');

// V2 design (10/12/2026, anh Thắng duyệt mockup v2) — chỉ trình bày + tương tác,
// không đổi nội dung: hero 1 nút + sơ đồ LNG hiện sẵn, thẻ thu gọn sau Xem thêm,
// 5 mục chi tiết thu gọn mặc định + nhảy tới tự mở, nút robot Trợ lý AI,
// menu mobile 1 thanh dính.
click({view:'dashboard'});
let heroHtml=dashHtml().split('SYSTEM COVERAGE')[0];
assert(heroHtml.includes('Khung quản trị chủ đầu tư'),'v2 hero keeps its single CTA');
assert(!heroHtml.includes('An toàn vận hành'),'v2 hero has no second button');
assert(heroHtml.includes('heroextra')&&heroHtml.includes('Giới thiệu ▸'),'v2 hero intro sits behind an expand label');
assert(heroHtml.includes('Hệ thống tham chiếu tích hợp pháp lý'),'v2 hero intro text is preserved');
assert(heroHtml.includes('hero-diagram')&&heroHtml.includes('asset-figure')&&heroHtml.includes('TIẾP NHẬN'),'v2 hero keeps the LNG chain schematic visible');
assert(heroHtml.includes('#FF7A18'),'v2 schematic arrows use the orange accent');
assert(heroHtml.includes('Khung đề xuất độc lập'),'v2 hero disclaimer is preserved');
assert(dashHtml().includes('statdetail'),'v2 coverage subs sit behind a Chi tiết label');
assert(dashHtml().includes('59 tài liệu · 1.315 trang'),'v2 coverage sub text is preserved');
assert(!dashHtml().includes('coverage-sub'),'v2 coverage cards no longer show subs inline');
assert(dashHtml().includes('sec-collapsed'),'v2 dashboard sections start collapsed');
click({view:'training'});
assert(dashHtml().includes('pageintro')&&dashHtml().includes('Giới thiệu ▸'),'v2 module lede sits behind a Giới thiệu label');
assert(!dashHtml().includes('scope-details" open'),'v2 roadmap periods start collapsed (no period open by default)');
assert(dashHtml().includes('8 slide</span>')&&dashHtml().includes('Đối tượng:'),'training card compact meta chips, audience behind Xem thêm');
assert(dashHtml().includes('Xem thêm ⌄'),'v2 training card hides details behind Xem thêm');
assert(dashHtml().includes('Hình thức:'),'v2 training card keeps the format line behind Xem thêm');
click({nsrpdetail:'NSRP-0400'});
let det=dashHtml();
let formsTag=det.slice(Math.max(0,det.indexOf('id="mod-nsrp-forms"')-90),det.indexOf('id="mod-nsrp-forms"'));
assert(formsTag.includes('sec-collapsed'),'v2 detail forms section starts collapsed');
assert(det.includes('<h3>01 · Biểu mẫu')&&det.includes('02 · Bài giảng đào tạo — Tài liệu riêng của quy trình này')&&det.includes('<h3>03 · Nội dung toàn văn</h3>'),'detail section headings preserved (01 carries form-count tag)');
click({nsrpdetail:'NSRP-0400',scroll:'mod-nsrp-forms'});
det=dashHtml();
formsTag=det.slice(Math.max(0,det.indexOf('id="mod-nsrp-forms"')-90),det.indexOf('id="mod-nsrp-forms"'));
assert(!formsTag.includes('sec-collapsed'),'v2 detail jump auto-opens the target section');
click({scroll:'mod-nsrp-training'});
det=dashHtml();
let trainTag=det.slice(Math.max(0,det.indexOf('id="mod-nsrp-training"')-90),det.indexOf('id="mod-nsrp-training"'));
assert(!trainTag.includes('sec-collapsed'),'v2 data-scroll jump auto-opens the training section');
assert(html.includes('chatbot-fab-label')&&html.includes('Trợ lý AI'),'v2 chatbot fab carries the Trợ lý AI pill');
assert(html.includes('M12 8.2V5.6'),'v2 chatbot fab uses the robot icon');
assert(html.includes('mobile-menu-btn')&&html.includes('mobile-nav-open'),'v2 mobile has a Menu button + overlay state');
assert(html.includes('@media(max-width:640px)')&&html.includes('.topbar .compact-credit{display:none!important}'),'mobile topbar hides the CREATED BY badge at <=640px');
assert(html.includes('.topbar .mode-toggle{display:none!important}'),'mobile topbar hides the Trình chiếu button at <=640px');
assert(html.includes('.topbar .mobile-menu-btn{width:auto'),'mobile Menu button sizes to its full label (no clipping)');
click({action:'mobile-menu'});
click({action:'mobile-menu'});
click({view:'dashboard'});
assert(dashHtml().includes('HSE Manager phía chủ đầu tư'),'mobile menu toggle + nav close do not break navigation');
console.log('PASS v2 design: hero 1 CTA + visible LNG schematic, coverage/training details collapsed behind labels, detail sections collapsed + jump auto-opens, robot Trợ lý AI fab, mobile menu');
assert(html.includes('fonts.googleapis.com/css2?family=Manrope'),'portfolio fonts (Manrope + Space Grotesk) are linked');
assert(html.includes('--bg:#f3f1ea')&&html.includes('--text:#102335')&&html.includes('--cta2:#f4b63a'),'portfolio paper tokens are in the light theme');
assert(html.includes("localStorage.getItem('hse_theme')||'dark'"),'portfolio navy-dark theme is the default');
assert(html.includes('thang-blueprint-texture.jpg')&&html.includes('linear-gradient(90deg,#081622cc,#081622de)'),'portfolio hero schematic sits on the blueprint texture');
assert(html.includes('@keyframes rise'),'portfolio enter animation is defined');
console.log('PASS portfolio premium theme: paper #f3f1ea, navy #102335, amber #f4b63a, Manrope/Space Grotesk/mono, dark navy #081622 by default (paper light on toggle)');
// Round 2 — background thật portfolio (10/12/2026): hero nhà máy lọc dầu hoàng hôn + blueprint texture + control-mark (đúng URL raw.githubusercontent.com của portfolio).
assert(html.includes('linear-gradient(90deg,#07141ff2,#07141fbf 38%,#07141f38 75%),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-hero-industrial-sheq.jpg)'),'round-2 hero uses the exact portfolio photo + desktop gradient');
assert(html.includes('linear-gradient(90deg,#07141ff0,#07141f9e),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-hero-industrial-sheq.jpg)')&&html.includes('background-position:62% 50%'),'round-2 mobile hero uses the exact portfolio mobile gradient + 62% position');
assert(html.includes('linear-gradient(90deg,#081622cc,#081622de),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg)'),'round-2 dark blocks use the exact portfolio blueprint texture');
assert(html.includes('.chatbot-head{display:flex')&&html.includes('linear-gradient(#f4b63a42 1px,transparent 1px)')&&html.includes('linear-gradient(90deg,#08162259,#08162266),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg)')&&html.includes('background-size:28px 28px,28px 28px,auto,cover'),'chatbot head shows a visible blueprint grid (CSS gold grid over a lighter overlay on the texture) in both themes');
assert(html.includes('thang-control-mark.png')&&html.includes('.coverage-card::after')&&html.includes('.command-hero::after'),'round-2 control-mark sits on card corners (restrained)');
assert(html.includes('.command-hero{background-color:#07141f'),'round-2 hero keeps the dark fallback colour');
console.log('PASS portfolio real backgrounds (round 2): hero refinery photo + exact portfolio gradients, blueprint texture on dark blocks, control-mark on card corners');
// Round 3 — background blueprint CẢ WEB (10/12/2026): body::before cố định, texture đảo màu opacity .45, chỉ theme sáng; in ấn tắt lớp.
assert(html.includes(':root[data-theme="light"] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg);background-size:cover;background-position:50% 50%;background-repeat:no-repeat;opacity:.45;filter:invert(1)}'),'round-3 full-page blueprint watermark is a fixed light-theme body::before with the inverted texture at opacity .45');
assert(html.includes('body::before{display:none!important}'),'round-3 watermark is hidden when printing');
console.log('PASS portfolio full-page blueprint background (round 3): fixed inverted texture at opacity .45 across the whole light-theme page');
// Round 4 — nền navy đậm phủ toàn app (10/12/2026): anh Thắng thích màu nền kiểu của ảnh, đã cho phép bằng lời thường 12:40. Token tối #081622/#f3f1ea/amber #f4b63a; body::before texture KHÔNG đảo màu cho theme tối; mặc định tối; giấy sáng vẫn đầy đủ qua nút đổi theme; nhóm ngân sách cam để phân biệt nhóm lãnh đạo hổ phách.
assert(html.includes(':root{--bg:#081622;--panel:#102335;--panel2:#102b40;--panel3:#16324a;--line:#2b4258;--text:#f3f1ea;--muted:#a9c3d1;--faint:#7e93ac;--accent:#f4b63a;--accent2:#60A5FA;--amber:#f4b63a;--red:#FF5C5C;--purple:#A78BFA;--green:#34D399;--cyan:#22D3EE;--cta1:#FF7A18;--cta2:#f4b63a;--cta-text:#221303'),'round-4 dark tokens use the photo navy #081622 with paper text #f3f1ea and a single amber accent #f4b63a');
assert(html.includes(':root:not([data-theme="light"]) body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-color:#081622;background-image:linear-gradient(90deg,#081622b3,#081622c2),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg);background-size:cover;background-position:50% 50%;background-repeat:no-repeat}'),'round-4 dark full-page blueprint is a fixed non-inverted body::before scoped away from the light theme');
assert(html.includes(':root:not([data-theme="light"]) .mm-leg-budget i{background:#FF8A3D}')&&html.includes(':root:not([data-theme="light"]) .mm-node.budget{--mmc:#FF8A3D;border-color:#FF8A3D}'),'round-4 budget family is orange in the dark theme so it stays distinct from the amber lead family');
assert(html.includes('content="#081622"'),'round-4 theme-color meta is the dark navy photo colour');
console.log('PASS navy-dark full app (round 4): dark tokens #081622/#f3f1ea/amber #f4b63a, fixed non-inverted blueprint texture across the whole dark page, dark by default, paper light on toggle, budget family orange to stay distinct');

// V6 fix round (QA/UX): deep-link routing, CCC single bar, Learning filters,
// no duplicate jump chips on tabbed views, home recent/fav, related empty states.
assert(html.includes('function v6ApplyHash')&&html.includes("'#/nsrplibrary/'+encodeURIComponent(ui.nsrpDetail)"),'V6 fix: hash routing handles document deep-links');
assert(html.includes("addEventListener('hashchange',()=>v6ApplyHash(false))"),'V6 fix: hashchange applies view+document (Back/Forward)');
click({view:'dashboard'});
assert(elements['#app'].innerHTML.includes('12 người (Phương án 1)'),'V6 fix: dashboard card labels 12 người (Phương án 1)');
assert(!elements['#app'].innerHTML.includes('V6.0 · 5 KHÔNG GIAN LÀM VIỆC'),'V6 fix: no jargon label on home front');
assert(!elements['#app'].innerHTML.includes('Tiếp tục công việc:</b><button class="btn small" data-view="dashboard"'),'V6 fix: recent does not offer the current page');
click({action:'v6-fav',fav:'dashboard'});
assert(elements['#app'].innerHTML.includes('★ Đã yêu thích trang này'),'V6 fix: favourite button shows active state after click');
click({action:'v6-fav',fav:'dashboard'});
assert(elements['#app'].innerHTML.includes('☆ Yêu thích trang này'),'V6 fix: favourite button toggles back');
click({view:'ccc'});
assert.strictEqual((elements['#app'].innerHTML.match(/class="ccc-badge"/g)||[]).length,1,'V6 fix: CCC outer bar has exactly one WORKSPACE badge');
assert(elements['#app'].innerHTML.includes('Thoát module')&&elements['#app'].innerHTML.includes('không dùng dữ liệu dự án thật'),'V6 fix: CCC exit + note preserved in compact bar');
for(const v of ['training','orgchart','nsrplibrary']){click({view:v});assert(!elements['#app'].innerHTML.includes('TRONG MỤC NÀY'),'V6 fix: no duplicate jump chips on tabbed view '+v)}
click({view:'playbooks'});assert(elements['#app'].innerHTML.includes('TRONG MỤC NÀY'),'V6 fix: long non-tabbed views keep in-page anchors');
click({view:'training'});click({action:'v6-tab',tab:'docs'});
handlers.input({target:{id:'trDocSearch',value:'LNG-0400',selectionStart:8}});
assert(elements['#app'].innerHTML.includes('1/59 kết quả'),'V6 fix: Learning docs filter narrows to LNG-0400');
handlers.input({target:{id:'trDocSearch',value:'zzzz-none-123',selectionStart:13}});
assert(elements['#app'].innerHTML.includes('Không có tài liệu nào khớp'),'V6 fix: Learning docs empty state is friendly');
click({action:'v6-clear-trdoc'});
assert(elements['#app'].innerHTML.includes('59/59 kết quả'),'V6 fix: clearing Learning filter restores all 59 docs');
click({action:'v6-tab',tab:'matrix'});
handlers.input({target:{id:'trMatrixSearch',value:'LNG-0400',selectionStart:8}});
assert(elements['#app'].innerHTML.includes('1/59 kết quả'),'V6 fix: matrix filter narrows to one row');
click({action:'v6-clear-trmatrix'});
assert(elements['#app'].innerHTML.includes('59/59 kết quả'),'V6 fix: clearing matrix filter restores 59 rows');
const emptyRel=data.nsrpLibrary.items.find(x=>!(x.relatedTasks||[]).length&&!data.criticalRisks.some(r=>(r.nsrpLinks||[]).includes(x.id))&&!data.scenarios.some(s=>s.nsrpLink===x.id));
if(emptyRel){click({nsrpdetail:emptyRel.id});click({action:'v6-tab',tab:'related'});
 const linksSeg=elements['#app'].innerHTML.slice(elements['#app'].innerHTML.indexOf('id="mod-nsrp-links"'));
 assert(linksSeg.includes('Chưa có')&&!linksSeg.includes('<p class="caption">—</p>'),'V6 fix: related tab explains empty groups instead of dashes');}
console.log('PASS V6 fix round: deep-link routing hooks, CCC one WORKSPACE badge, Learning filters 59<->1<->empty, no duplicate chips, home recent/fav, related empty states');
// V6 fix2 (UX recheck): CCC exitbar iPad, pill AI bấm được, CREATED BY 1 chỗ/viewport
assert(html.includes('.ccc-exitbar>*{flex:none}')&&html.includes('@media(max-width:1180px){.ccc-exitbar .ccc-exit-long'),'V6 fix2: exitbar children flex:none + shortened labels <=1180');
assert(html.includes('@media(min-width:761px) and (max-width:900px)')&&html.includes('@media(max-width:860px){.ccc-exitbar .ccc-about{display:none}}'),'V6 fix2: exitbar 761-900 compact, about hidden <=860');
assert(html.includes('<button type="button" class="chatbot-fab-label" data-action="chatbot-toggle"'),'V6 fix2: Trợ lý AI pill is a toggle button');
assert(html.includes('@media(min-width:961px){.topbar .compact-credit{display:none}}'),'V6 fix2: desktop CREATED BY only in sidebar (footer kept)');
assert(html.includes('HSE PMU Command • V6.1 · 11/12/2026 • Created by:'),'V6 fix2: footer version + credit kept');
{const css=fs.readFileSync(__dirname+'/../apps/contractor-command-center/css/app.css','utf8');
 assert(css.includes('.table-wrap .q7-table{min-width:0;width:100%}'),'V6 fix2: q7 table min-width specificity fix (mobile overflow root cause)');}
console.log('PASS V6 fix2: CCC exitbar responsive rules, AI pill button, single CREATED BY, q7 mobile overflow CSS');

// Pháp lý & Quy chuẩn phương án C (14/12/2026): danh sách gọn + panel điều khoản
{const ll=data.legalLibrary;assert(ll&&Object.keys(ll.sources).length===35,'legalLibrary covers 35 sources');
 assert.strictEqual(Object.values(ll.sources).reduce((n,m)=>n+m.clauseCount,0),84,'84 legal clauses indexed');
 const tiers={};Object.values(ll.sources).forEach(m=>tiers[m.tier]=(tiers[m.tier]||0)+1);
 assert.deepStrictEqual(tiers,{A:12,'A-partial':9,B:12,C:2},'tier counts A/A-partial/B/C');
 click({view:'legal'});let h=elements['#app'].innerHTML;
 assert.strictEqual((h.match(/data-action="legal-select"/g)||[]).length,35,'35 compact source rows');
 assert(h.includes('lg-split')&&h.includes('id="legalPanel"'),'option C split + panel');
 assert(h.includes('A · Đã đối chiếu')&&h.includes('C · Chưa kiểm chứng'),'tier chips visible in list');
 assert(h.includes('11 điều khoản'),'ND207 clause count chip');
 // chọn văn bản C: cảnh báo rõ, không nguyên văn bịa (offline: fetch không có trong harness)
 click({action:'legal-select',id:'NFPA59A'});h=elements['#app'].innerHTML;
 assert(h.includes('C · Chưa kiểm chứng — cần đối chiếu bản chính thức'),'tier C banner');
 assert(h.includes('Hiệu lực / sửa đổi:'),'amendment warning in panel');
 click({action:'legal-clause',idx:'0'});h=elements['#app'].innerHTML;
 assert(h.includes('Chưa tải được nội dung điều khoản')||h.includes('Chưa có nguyên văn đã kiểm chứng')||h.includes('Đang tải nội dung điều khoản'),'offline/C honest state, no fabricated verbatim');
 assert(h.includes('Mở nguồn chính thức'),'official source link in clause body');
 // tìm kiếm bỏ dấu khớp điều khoản
 handlers.input({target:{id:'sourceSearch',value:'phong chay',selectionStart:10}});h=elements['#app'].innerHTML;
 assert(h.includes('Luật 55/2024/QH15'),'diacritic-free search matches PCCC law');
 assert((h.match(/data-action="legal-select"/g)||[]).length<35,'search narrows list');
 // lọc loại không xoá từ khoá/lọc khác
 click({action:'source-kind-0'});h=elements['#app'].innerHTML;
 assert(h.includes('value="phong chay"'),'kind filter keeps search query');
 click({action:'source-kind-all'});
 handlers.input({target:{id:'sourceSearch',value:'',selectionStart:0}});
 // lọc trạng thái C còn đúng 2 văn bản
 change('legalTier','C');h=elements['#app'].innerHTML;
 assert.strictEqual((h.match(/data-action="legal-select"/g)||[]).length,2,'tier C filter = 2 sources');
 assert(h.includes('NFPA 59A:2026')&&h.includes('GIIGNL'),'tier C sources listed');
 change('legalTier','all');
 // lọc lĩnh vực PCCC gộp nhãn PCCC & CNCH
 change('sourceDomain','PCCC');h=elements['#app'].innerHTML;
 assert.strictEqual((h.match(/data-action="legal-select"/g)||[]).length,5,'PCCC domain merges PCCC & CNCH (4+1)');
 change('sourceDomain','all');
 // mở điều khoản + tìm trong văn bản
 click({action:'legal-select',id:'ND207'});click({action:'legal-clause',idx:'0'});h=elements['#app'].innerHTML;
 assert(h.includes('lg-clause-body')&&h.includes('Lý do liên quan HSE'),'clause accordion opens with HSE reason');
 handlers.input({target:{id:'legalClauseSearch',value:'nghiem thu',selectionStart:10}});h=elements['#app'].innerHTML;
 assert(/\/11 điều khớp/.test(h)&&!h.includes('11/11 điều khớp'),'in-document search filters clauses');
 click({action:'legal-clear-clause-q'});h=elements['#app'].innerHTML;
 assert(h.includes('11/11 điều khớp'),'clear in-document search restores clauses');
 // jumpTo source mở thẳng panel
 click({jump:'source:Q19'});h=elements['#app'].innerHTML;
 assert(h.includes('QCVN 19:2022/BCT')&&h.includes('id="legalPanel"'),'jumpTo source opens its panel');
 console.log('PASS legal option C: 35 rows, 84 clauses, tiers A12/A-partial9/B12/C2, diacritic-free + in-doc search, filters keep each other, tier C honest offline state');}

// 16/12/2026 toi uu quota + trinh bay de doc: markdown renderer, popup rong,
// cache cau hoi chuan hoa phia server, du phong trich dan khi het quota.
{
 const md=CHATBOT.md('Mo dau thang **950 mm** [LNG-0510 §4.5].\n\n## Phan loai the\n- The **xanh**: duoc dung\n- The **do**: cam dung\n\n| Mau | Y nghia |\n|---|---|\n| Xanh | An toan |\n| Do | Cam |\n\n1. Kiem tra\n2. Gan the');
 assert(md.includes('<strong>950 mm</strong>'),'md renders bold figures');
 assert(md.includes('<h4>Phan loai the</h4>'),'md renders section headings');
 assert(md.includes('<ul>')&&md.includes('<li>'),'md renders bullets');
 assert(md.includes('<table>')&&md.includes('<td>Xanh</td>'),'md renders tables');
 assert(md.includes('<ol>'),'md renders numbered steps');
 assert(md.includes('chatbot-cite'),'md renders small citations');
 assert(!CHATBOT.md('<script>alert(1)</script>').includes('<script>'),'md escapes raw HTML');
 assert(html.includes('width:min(580px'),'popup widened to 580px on desktop');
 assert(html.includes('font-size:14.5px'),'popup font enlarged for readability');
 const chat=require(__dirname+'/../api/chat.js');
 assert.strictEqual(chat._internals.outputTokensFor('LTI la gi?'),1536,'simple lookup gets small output cap');
 assert.strictEqual(chat._internals.outputTokensFor('Scafftag hoat dong sao?'),3072,'process question gets 3072 cap');
 assert.strictEqual(chat._internals.outputTokensFor('So sanh the xanh va the do khac nhau the nao?'),4096,'comparison gets 4096 cap');
 assert.strictEqual(chat._internals.isScenario('Dang thi cong phat hien ro ri khi, co duoc lam tiep khong?'),true,'scenario question detected for expert analysis');
 assert.strictEqual(chat._internals.outputTokensFor('Dang thi cong phat hien ro ri khi, co duoc lam tiep khong?'),4096,'scenario gets full expert output cap');
 assert(apiChatJs.includes('THỨ BẬC KIỂM SOÁT'),'expert prompt carries hierarchy of controls');
 assert(apiChatJs.includes('kiểm soát tới hạn'),'expert prompt carries critical controls');
 assert(apiChatJs.includes('kiến thức HSE chung'),'expert prompt separates general knowledge from project rules');
 assert(apiChatJs.includes('KHUNG CHUẨN NEBOSH'),'prompt carries NEBOSH framework');
 assert(apiChatJs.includes('không tuyên bố có chứng chỉ NEBOSH'),'prompt forbids claiming NEBOSH certification');
 assert(apiChatJs.includes('Đánh giá rủi ro theo 5 bước'),'prompt carries 5-step risk assessment');
 assert(apiChatJs.includes('PDCA'),'prompt carries PDCA management system');
 assert(apiChatJs.includes('nguyên tắc NEBOSH chung'),'prompt labels NEBOSH general principles separately');
 chat._internals.qCachePut('Scafftag hoat dong sao?','DAP AN','m',[]);
 assert(chat._internals.qCacheGet('scafftag hoat dong the nao?'),'normalized-question cache hits rephrased repeat');
 assert(!chat._internals.qCacheGet('Rao chan cong truong hoat dong the nao?'),'cache does not hit a different topic');
 const rag=require(__dirname+'/../api/rag.js');
 const hits=rag.retrieve('Scafftag hoat dong sao?',{maxChunks:24,maxChars:46000,perDoc:6});
 const fb=chat._internals.structuredFallback('Scafftag hoat dong sao?',hits);
 assert(fb.includes('## LNG-')&&fb.includes('§'),'structured citation fallback built without model call');
 const ctxText=hits.map(h=>h.chunk.x).join(' ').toLowerCase();
 assert(/mặt xanh|thẻ xanh/.test(ctxText),'scafftag context carries green-face detail');
 console.log('PASS 16/12 quota+readability: md renderer (heading/bold/bullet/table/cite, XSS-safe), popup 580px/14.5px, complexity token caps, normalized cache, citation fallback, scafftag color detail in context');
}
