// Org hierarchy v2: mọi cạnh cha–con render ra phải khớp parent_id/reports_to.
// Chạy: node source/test_orgchart.js  (sau python3 source/build.py)
const vm=require('vm'),fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const tpl=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
const m=html.match(/<script id="app-data" type="application\/json">([\s\S]*?)<\/script>/);
assert(m,'embedded data missing');const data=JSON.parse(m[1]);

function parentOf(r){return r.parent_id}
function checkPlan(key,expectedTotal){
 const roles=data.orgChart[key].roles,ids=new Set(roles.map(r=>r.code));
 assert.strictEqual(ids.size,roles.length,key+': duplicate role code');
 let total=0;
 for(const r of roles){
  assert(r.parent_id,key+' '+r.code+': parent_id missing');
  const fromText=String(r.reports_to).startsWith('Giám đốc')?'GĐDA':String(r.reports_to).split(' ')[0];
  assert.strictEqual(r.parent_id,fromText,key+' '+r.code+': parent_id != reports_to');
  assert(r.parent_id==='GĐDA'||ids.has(r.parent_id),key+' '+r.code+': orphan parent '+r.parent_id);
  assert.strictEqual(typeof r.in_establishment,'boolean',key+' '+r.code+': in_establishment');
  if(r.in_establishment)total+=r.count;
  // cycle + level
  let cur=r,seen=new Set(),lv=0;
  while(cur){assert(!seen.has(cur.code),key+': cycle at '+cur.code);seen.add(cur.code);
   if(cur.parent_id==='GĐDA'){lv++;break}
   cur=roles.find(x=>x.code===cur.parent_id);lv++;assert(lv<20,key+': loop')}
  r._level=lv;
 }
 assert.strictEqual(total,expectedTotal,key+': in-establishment total '+total+' != '+expectedTotal);
 const edges=roles.map(r=>r.parent_id+'>'+r.code).sort();
 return {roles,edges,total};
}
const p1=checkPlan('chartA1',12),p2=checkPlan('chartA',23);
// Quan hệ bắt buộc PA1 (lệnh Owner 12/12/2026)
const kids=(plan,id)=>plan.roles.filter(r=>r.parent_id===id).map(r=>r.code).sort();
assert.deepStrictEqual(kids(p1,'GĐDA'),['A1'],'PA1 GĐDA -> A1');
assert.deepStrictEqual(kids(p1,'A1'),['A2','A3','A6','A7','A8','SEC'],'PA1 A1 direct reports');
assert.deepStrictEqual(kids(p1,'A2'),['A4','B1','B2','B3'],'PA1 A2 direct reports');
assert.deepStrictEqual(kids(p1,'A6'),['A10','A9'],'PA1 A6 direct reports');
const sec=p1.roles.find(r=>r.code==='SEC');
assert(sec.parent_id==='A1'&&sec.in_establishment===false&&sec.count===0,'SEC outside establishment, reports A1');
assert.strictEqual(p1.roles.filter(r=>r.in_establishment).length,12,'PA1 exactly 12 in establishment');
// PA2 parent-child riêng, không dàn ngang dưới A1
assert.deepStrictEqual(kids(p2,'A1'),['A10','A13','A2','A3','A7','A8','A9'],'PA2 A1 direct reports');
assert.deepStrictEqual(kids(p2,'A2'),['A11','A12','A4','A5'],'PA2 A2 direct reports');
assert.deepStrictEqual(kids(p2,'A5'),['A6'],'PA2 A6 reports A5');
// PA1/PA2 phân biệt hệ mã
assert(p1.roles.some(r=>r.code==='B1')&&!p2.roles.some(r=>r.code==='B1'),'B codes PA1 only');
assert(p2.roles.some(r=>r.code==='A5')&&!p1.roles.some(r=>r.code==='A5'),'A5 PA2 only');
assert.strictEqual(p1.roles.find(r=>r.code==='A6').parent_id,'A1');
assert.strictEqual(p2.roles.find(r=>r.code==='A6').parent_id,'A5');
// Không còn renderer Grid/trang trí bị reject
for(const bad of ['ent-tier','ent-node','treefit','tf-node','orgChartACompact'])
 assert(!tpl.includes(bad),'rejected renderer remains: '+bad);
// Danh mục chức danh chuẩn PA1 đồng bộ CCC (chỉ nhãn, không đổi mã/quyền)
const cccFiles=['apps/contractor-command-center/index.html','apps/contractor-command-center/js/ws-core.js','apps/contractor-command-center/js/app.js']
 .map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
for(const r of p1.roles){
 const title=r.code==='SEC'?'Security Coordinator':r.title_vi;
 assert(cccFiles.includes(title),'CCC missing canonical title '+r.code+' '+title);
}
for(const bad of ['Quản lý xây dựng','Trưởng khu vực 1','Trưởng khu vực 2','Trưởng khu vực 3'])
 assert(!cccFiles.includes(bad),'CCC stale label remains: '+bad);

// Render thật trong vm: cạnh vẽ ra = cạnh dữ liệu, cả hai phương án
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const elements={};function mk(id){return elements[id]||(elements[id]={innerHTML:'',textContent:'',value:'',dataset:{},checked:false,addEventListener:(n,fn)=>{elements[id][n]=fn},focus(){},setSelectionRange(){},scrollIntoView(){},click(){},style:{},classList:{toggle(){},add(){},remove(){}}})}
const handlers={};let store={};
const document={getElementById(id){if(id==='app-data')return{textContent:m[1]};return mk('#'+id)},
 querySelector(q){return mk(q)},querySelectorAll(){return[]},addEventListener(k,fn){handlers[k]=fn},
 documentElement:{setAttribute(){},getAttribute(){return'dark'},style:{}},
 createElement(){return{href:'',download:'',style:{},click(){},remove(){},classList:{toggle(){}}}},body:{appendChild(){},classList:{toggle(){},add(){},remove(){}}}};
const context={document,window:{scrollTo(){},print(){},addEventListener(){}},localStorage:{getItem(k){return store[k]||null},setItem(k,v){store[k]=v}},
 alert(){},confirm(){return true},console,Date,Math,JSON,Object,Array,String,Number,Blob,URL:{createObjectURL(){return'blob:x'},revokeObjectURL(){}},setTimeout(){},clearTimeout(){}};
vm.createContext(context);vm.runInContext(scripts.map(x=>x[1]).join('\n'),context,{timeout:10000});
const click=dataset=>handlers.click({target:{closest(){return{dataset}}}});
const appHtml=()=>elements['#app'].innerHTML;
const renderedEdges=()=>[...appHtml().matchAll(/data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
const desktopNodes=()=>[...appHtml().matchAll(/class="org2-node[^"]*"[^>]*data-org-node="([^"]+)" data-parent="([^"]*)" data-level="(\d+)"/g)]
 .map(x=>({id:x[1],parent:x[2],level:Number(x[3])}));

click({view:'orgchart'});
assert.deepStrictEqual(renderedEdges(),p1.edges,'PA1 rendered edges != data edges');
let nodes=desktopNodes();
assert.strictEqual(nodes.length,14,'PA1 desktop nodes GĐDA+13 roles, got '+nodes.length);
for(const n of nodes){if(n.id==='GĐDA')continue;
 const r=p1.roles.find(x=>x.code===n.id);
 assert.strictEqual(n.parent,r.parent_id,'PA1 node parent '+n.id);
 assert.strictEqual(n.level,r._level,'PA1 node level '+n.id);}
assert(appHtml().includes('data-org-coord="PMU>EPC"'),'EPC assurance dashed connector');
assert(appHtml().includes('NGOÀI KHỐI PMU'),'EPC outside PMU block');
// Highlight A2: tuyến GĐDA-A1-A2 + trực thuộc A4/B1/B2/B3
click({orgNode:'A2'});
let hlEdges=[...appHtml().matchAll(/class="org2-edge hl" data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
assert.deepStrictEqual(hlEdges,['A1>A2','A2>A4','A2>B1','A2>B2','A2>B3','GĐDA>A1'],'A2 highlight edges '+hlEdges);
assert(appHtml().includes('org-detail-panel'),'A2 detail panel');
assert(appHtml().includes('Phó Trưởng ban HSE'),'A2 panel title');
// Highlight A6: tuyến GĐDA-A1-A6 + A9/A10
click({orgNode:'A6'});
hlEdges=[...appHtml().matchAll(/class="org2-edge hl" data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
assert.deepStrictEqual(hlEdges,['A1>A6','A6>A10','A6>A9','GĐDA>A1'],'A6 highlight edges '+hlEdges);
click({action:'org2-close'});
// Collapse A2: cạnh xuống A4/B biến mất, cạnh còn lại vẫn khớp dữ liệu con
click({action:'org2-toggle',node:'A2'});
assert(!renderedEdges().includes('A2>A4'),'collapsed A2 hides A4 edge');
assert(renderedEdges().includes('A1>A2'),'collapsed A2 keeps own edge');
click({action:'org2-expand'});
assert.deepStrictEqual(renderedEdges(),p1.edges,'expand restores PA1 edges');
// PA2
click({action:'orgplan',plan:'p2'});
assert.deepStrictEqual(renderedEdges(),p2.edges,'PA2 rendered edges != data edges');
nodes=desktopNodes();assert.strictEqual(nodes.length,14,'PA2 desktop nodes GĐDA+13 roles');
for(const n of nodes){if(n.id==='GĐDA')continue;
 const r=p2.roles.find(x=>x.code===n.id);
 assert.strictEqual(n.parent,r.parent_id,'PA2 node parent '+n.id);
 assert.strictEqual(n.level,r._level,'PA2 node level '+n.id);}
// Fit-to-screen theo kích thước thật của sơ đồ
const fitSrc=(tpl.match(/function org2FitScale\(viewportW,chartW\)\{[^}]*\}/)||[])[0];assert(fitSrc,'org2FitScale defined in template');assert(tpl.includes('fitScale=org2FitScale(vw,cw)'),'applyView uses fit from real chart width');const org2FitScale=eval('('+fitSrc.replace('function org2FitScale','function')+')');
const cw=Number((appHtml().match(/data-chart-w="([\d.]+)"/)||[])[1]);
assert(cw>1000,'chart width from layout: '+cw);
assert(Math.abs(org2FitScale(cw/2,cw)-0.5)<1e-9,'fit scale halves at half viewport');
assert.strictEqual(org2FitScale(cw*2,cw),1,'fit scale caps at 1');
// Vòng sửa 2: thứ tự trực thuộc A1 theo mã (trái->phải theo x render), HR nét đứt PA2, sàn scale + breakpoint
click({action:'orgplan',plan:'p1'});
const nodeX=id=>Number((appHtml().match(new RegExp('style="left:([\\d.]+)px;top:[\\d.]+px;width:[\\d.]+px;height:[\\d.]+px" data-org-node="'+id+'"'))||[])[1]);
const a1Kids=['A2','A3','A6','A7','A8','SEC'];
assert.deepStrictEqual([...a1Kids].sort((a,b)=>nodeX(a)-nodeX(b)),a1Kids,'PA1 A1 direct reports left->right by code');
assert(nodeX('A2')<nodeX('A3')&&nodeX('A6')>nodeX('A3'),'PA1 order positions');
click({action:'orgplan',plan:'p2'});
assert(appHtml().includes('data-org-coord="A13>HR"'),'PA2 A13-HR dashed coordination drawn');
assert(appHtml().includes('data-org-ext="HR"'),'PA2 HR external node drawn');
assert(appHtml().includes('phối hợp HR'),'PA2 HR label');
assert(tpl.includes('MINSCALE:.78'),'fit scale floor 78%');
assert(tpl.includes('@media(max-width:1000px)'),'indented tree breakpoint <=1000px (iPad portrait)');
assert(tpl.includes('white-space:nowrap;overflow:hidden;text-overflow:ellipsis'),'node scope single-line ellipsis');
console.log(JSON.stringify({pass:true,pa1_edges:p1.edges.length,pa2_edges:p2.edges.length,pa1_total:12,pa2_total:23,chartW:cw,highlight:['A2','A6'],collapse:true,fit:true},null,2));
