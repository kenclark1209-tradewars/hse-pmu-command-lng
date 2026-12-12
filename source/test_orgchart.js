// Org chart V3.1 Concept C (hai cánh một trục, bố cục ngang 1240px, thẻ cô đọng):
// mọi cạnh cha–con render ra phải khớp parent_id/reports_to.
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
assert(appHtml().includes('data-org-coord="A1>EPC"')&&appHtml().includes('data-org-coord="A2>EPC"'),'EPC supervision amber dashed from A1 and A2');
assert(appHtml().includes('NGOÀI KHỐI PMU'),'EPC outside PMU block');
// Highlight A2: tuyến GĐDA-A1-A2 + trực thuộc A4/B1/B2/B3
click({orgNode:'A2'});
let hlEdges=[...appHtml().matchAll(/class="org2-edge[^"]* hl" data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
assert.deepStrictEqual(hlEdges,['A1>A2','A2>A4','A2>B1','A2>B2','A2>B3','GĐDA>A1'],'A2 highlight edges '+hlEdges);
assert(appHtml().includes('anc-direct'),'A2: direct parent A1 distinguished');
assert(appHtml().includes('direct-kid'),'A2: direct kids distinguished');
// Điều kiện 6: đếm chức danh/người trực tiếp + tổng dưới quyền
assert(appHtml().includes('↑ A1 · trực tiếp <b>4 chức danh · 4 người</b> · dưới quyền <b>4 người</b>'),'A2 foot one-line: parent + direct titles/people + total');
assert(appHtml().includes('Báo cáo trực tiếp')&&appHtml().includes('Tổng dưới quyền'),'panel count rows');
assert(appHtml().includes('org-detail-panel'),'A2 detail panel');
assert(appHtml().includes('Phó Trưởng ban HSE'),'A2 panel title');
// Highlight A6: tuyến GĐDA-A1-A6 + A9/A10
click({orgNode:'A6'});
hlEdges=[...appHtml().matchAll(/class="org2-edge[^"]* hl" data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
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
assert.strictEqual(cw,1240,'V3.1 chart width 1240 (ngang hon, the canh 204px)');
const chPA2=Number((appHtml().match(/data-chart-h="([\d.]+)"/)||[])[1]);
assert(chPA2>0&&chPA2<900,'V3.1 PA2 chart height <900 (was 1484), got '+chPA2);
assert(tpl.includes('body:has(#app[data-v6view="orgchart"][data-v6tab="chart"]) .sidebar{width:76px'),'sidebar rail on orgchart chart tab');
assert(Math.abs(org2FitScale(cw/2,cw)-0.5)<1e-9,'fit scale halves at half viewport');
assert.strictEqual(org2FitScale(cw*2,cw),1,'fit scale caps at 1');
// V3 Concept C: hai cánh một trục, SEC tách khỏi nhóm A2 (điều kiện 1,4)
click({action:'orgplan',plan:'p1'});
const nodeXY=id=>{const m=appHtml().match(new RegExp('style="left:([\\d.]+)px;top:([\\d.]+)px;width:([\\d.]+)px;height:([\\d.]+)px[^"]*" data-org-node="'+id+'"'));assert(m,'pos '+id);return{x:+m[1],y:+m[2],w:+m[3],h:+m[4],cx:+m[1]+ +m[3]/2}};
const axisCx=nodeXY('A1').cx;
assert.strictEqual(nodeXY('GĐDA').cx,axisCx,'GĐDA on axis');
assert.strictEqual(nodeXY('A2').cx,axisCx,'A2 on axis below A1');
assert(nodeXY('GĐDA').y<nodeXY('A1').y&&nodeXY('A1').y<nodeXY('A2').y,'axis GĐDA->A1->A2 vertical');
for(const id of ['A3','A6','A7','A8','A9','A10'])assert(nodeXY(id).x<444,'left wing '+id);
for(const id of ['A4','B1','B2','B3'])assert(nodeXY(id).x>=796,'right wing under A2 '+id);
const secPos=nodeXY('SEC'),a2Pos=nodeXY('A2');
assert(secPos.x-a2Pos.x>=40,'SEC offset column from A2 dx>=40: dx='+(secPos.x-a2Pos.x));
assert(secPos.x+secPos.w<=796,'SEC not in right wing/A2 group');
assert(appHtml().includes('AN NINH · BÁO CÁO A1'),'SEC zone label reports A1');
assert(appHtml().includes('SEC báo cáo trực tiếp A1'),'SEC line label reports A1');
assert(/class="org2-edge grp-slate edge-sec" data-org-edge="A1>SEC"/.test(appHtml()),'SEC edge solid slate thick class');
assert(/class="org2-edge grp-gold" data-org-edge="A1>A2"/.test(appHtml()),'A1>A2 axis edge gold class');
assert(/class="org2-edge grp-gold" data-org-edge="GĐDA>A1"/.test(appHtml()),'GĐDA>A1 axis edge gold class');
assert(tpl.includes('.org2-edge.edge-sec{stroke:#aebfd0;stroke-width:3.6}'),'SEC edge solid (no dash) slate 3.6');
assert(tpl.includes('.org2-edge.grp-gold{stroke:#e8b34b;stroke-width:3.6}'),'axis edge gold solid 3.6');
assert(appHtml().includes('Trục chỉ huy GĐDA → A1 → A2'),'legend axis entry');
assert(appHtml().includes('SEC báo cáo trực tiếp A1 (slate nét liền đậm'),'legend SEC entry');
assert(renderedEdges().includes('A1>SEC')&&!renderedEdges().includes('A2>SEC'),'SEC edge from A1 only');
// Điều kiện 6 PA1: A1 trực tiếp 6 chức danh · 5 người + SEC ngoài BC; dưới quyền 11 + SEC
assert(appHtml().includes('↑ GĐDA · trực tiếp <b>6 chức danh · 5 người + SEC ngoài BC</b>'),'A1 direct count');
assert(appHtml().includes('dưới quyền <b>11 người + SEC ngoài BC</b> (12 chức danh)'),'A1 total count');
// Điều kiện 3: nhãn nhóm + số người theo nhóm trong legend
for(const t of ['Lãnh đạo','Điều hành thi công','Chuyên môn','System & Assurance','CÁNH TRÁI','CÁNH PHẢI','TRỤC CHỈ HUY'])
 assert(appHtml().includes(t),'group/zone label '+t);
// Điều kiện 9: chọn A1 -> cấp dưới gián tiếp phân biệt, nhánh khác mờ
click({orgNode:'A1'});
assert(appHtml().includes('indirect-kid'),'A1 indirect descendants distinguished');
hlEdges=[...appHtml().matchAll(/class="org2-edge[^"]* hl" data-org-edge="([^"]+)"/g)].map(x=>x[1]).sort();
assert.deepStrictEqual(hlEdges,p1.edges,'A1 highlight = whole tree edges');
click({action:'org2-close'});
// PA2 cơ cấu riêng + đếm người (điều kiện 4,6): A2 trực tiếp 4 chức danh · 9 người, dưới quyền 15
click({action:'orgplan',plan:'p2'});
assert(appHtml().includes('data-org-coord="A13>HR"'),'PA2 A13-HR dashed coordination drawn');
assert(appHtml().includes('data-org-ext="HR"'),'PA2 HR external node drawn');
assert(appHtml().includes('phối hợp HR'),'PA2 HR label');
assert(appHtml().includes('↑ A1 · trực tiếp <b>4 chức danh · 9 người</b>'),'PA2 A2 direct 4 titles 9 people');
assert(appHtml().includes('dưới quyền <b>15 người</b> (5 chức danh)'),'PA2 A2 total 15 people');
assert(appHtml().includes('↑ A2 · trực tiếp <b>1 chức danh · 6 người</b>'),'PA2 A5 direct 1 title 6 people');
assert(nodeXY('A6').x>=796&&nodeXY('A13').x<444,'PA2 wings: A6 right, A13 left');
assert.strictEqual(nodeXY('A6').x,nodeXY('A5').x,'PA2 A6 same column under A5');
assert(!appHtml().includes('data-org-node="SEC"'),'PA2 has no SEC');
// Điều kiện 8: Presentation Mode controls + export
for(const t of ['org3-present','org3-focus','org3-level','org3-export','Tổng quan','Nhánh A2','Xuất SVG','Xuất PNG'])
 assert(appHtml().includes(t)||tpl.includes(t),'present control '+t);
assert(tpl.includes('body.org3-present .org2-node .org2-scope'),'present hides secondary text');
assert(/body\.org3-present \.org2-node b\{font-size:19px\}/.test(tpl),'present specialist title base 19px (>=16 real after fit)');
assert(/body\.org3-present \.org2-node\.mgr b\{font-size:21px\}/.test(tpl),'present manager title 21px');
// Chuẩn chữ + breakpoint iPad/mobile cây dọc (điều kiện 10), không cắt chữ ba chấm
assert(tpl.includes('MINSCALE:.89'),'fit scale floor 89% (specialist title 16px -> 14.2px, secondary 13.5px -> 12.0px real)');
assert(!/\.org2-node b\{[^}]*line-clamp/.test(tpl),'no line-clamp truncation on title');
assert(/\.org2-node b\{[^}]*font-size:16px/.test(tpl),'desktop specialist title 16px');
assert(/\.org2-node\.mgr b\{font-size:18\.5px\}/.test(tpl),'desktop manager title 18.5px');

// ===== V3.1 (Owner review 12/12/2026, Conditional Pass) =====
click({action:'orgplan',plan:'p1'});
const chPA1=Number((appHtml().match(/data-chart-h="([\d.]+)"/)||[])[1]);
assert(chPA1>0&&chPA1<850,'V3.1 PA1 chart height <850 (was 1466), got '+chPA1);
// The co dong: khong duty, khong chip hang duoi
assert(!appHtml().includes('org2-scope'),'V3.1 card has no duty/scope line');
assert(!appHtml().includes('org3-chip'),'V3.1 bottom chips removed');
for(const t of ['Quyền dừng việc','EPC / nhà thầu:'])assert(appHtml().includes(t),'chip content preserved in legend: '+t);
// Quan ly vs chuyen vien + vung System & Assurance duoi A6
const nodeCls=id=>(appHtml().match(new RegExp('class="([^"]*)"[^>]*data-org-node="'+id+'"'))||[])[1]||'';
for(const id of ['A1','A2','A6'])assert(nodeCls(id).includes('mgr'),'PA1 manager card '+id);
for(const id of ['A3','A9','B1','SEC'])assert(!nodeCls(id).includes('mgr'),'PA1 specialist card '+id);
assert(appHtml().includes('SYSTEM &amp; ASSURANCE — dưới A6'),'System & Assurance zone under A6');
assert.strictEqual(nodeXY('A9').x,nodeXY('A6').x,'A9 same column under A6');
assert.strictEqual(nodeXY('A10').x,nodeXY('A6').x,'A10 same column under A6');
// Legend thu gon mac dinh dong, nut Chu giai mo du nhom mau + kieu duong
assert(appHtml().includes('data-action="org-legend"'),'legend toggle button');
assert(appHtml().includes('Chú giải'),'legend toggle label');
assert(!appHtml().includes('org2-legend open'),'legend closed by default');
click({action:'org-legend'});
assert(appHtml().includes('org2-legend open'),'legend opens on toggle');
for(const t of ['Lãnh đạo','Trục chỉ huy GĐDA → A1 → A2','Giám sát EPC','Phối hợp chức năng','Viền nét đứt'])
 assert(appHtml().includes(t),'legend entry '+t);
click({action:'org-legend'});
assert(!appHtml().includes('org2-legend open'),'legend closes on toggle');
// Nut chon So do truc quan | Cay doc; auto: 1180 so do, <=900 cay
assert(appHtml().includes('data-action="org-view" data-mode="chart"'),'view toggle chart');
assert(appHtml().includes('data-action="org-view" data-mode="tree"'),'view toggle tree');
assert(appHtml().includes('Sơ đồ trực quan')&&appHtml().includes('Cây dọc'),'view toggle labels');
assert(appHtml().includes('data-orgview="auto"'),'default view auto');
assert(tpl.includes('@media(max-width:900px)')&&tpl.includes('.org2[data-orgview="auto"] .org2-mtree{display:block}'),'auto tree only <=900 (1180 defaults chart, 820 tree)');
assert(tpl.includes('.org2[data-orgview="tree"] .org2-mtree{display:block}'),'tree selectable at any width');
click({action:'org-view',mode:'tree'});
assert(appHtml().includes('data-orgview="tree"'),'tree mode set');
click({action:'org-view',mode:'chart'});
assert(appHtml().includes('data-orgview="chart"'),'chart mode set (820/mobile can pick chart)');
// EPC 3 hop bam duoc + panel quan tri nha thau
for(const t of ['EPC HSE Manager','Giám sát HSE khu vực EPC','Nhà thầu phụ'])
 assert(appHtml().includes(t),'EPC box '+t);
assert.strictEqual([...appHtml().matchAll(/data-org-epc="EPC\d"/g)].length>=6,true,'EPC 3 boxes in chart + 3 in mobile tree');
click({action:'org-epc',epc:'EPC1'});
assert(appHtml().includes('org-epc-panel'),'EPC panel opens');
for(const t of ['giám sát','kiểm chứng','dừng việc','Không trực thuộc','Không ký thay'])
 assert(appHtml().includes(t),'EPC panel content '+t);
click({action:'org2-close'});
// Bbox nhanh khi mo panel: ca ngang lan doc
click({orgNode:'A2'});
for(const a of ['data-sel-min-x','data-sel-max-x','data-sel-min-y','data-sel-max-y']){
 const v=(appHtml().match(new RegExp(a+'="([\\d.]+)"'))||[])[1];
 assert(v!==undefined&&v!=='','sel bbox attr '+a);}
const bbY=[...appHtml().matchAll(/data-sel-(?:min|max)-y="([\d.]+)"/g)].map(x=>Number(x[1]));
assert(bbY[1]>bbY[0],'sel bbox height positive');
assert(tpl.includes("num('selMinY')")&&tpl.includes("num('selMaxY')"),'applyView pans/zooms to bbox vertically too');
click({action:'org2-close'});
// PA2 quan ly dung phan cap rieng
click({action:'orgplan',plan:'p2'});
for(const id of ['A1','A2','A5'])assert(nodeCls(id).includes('mgr'),'PA2 manager card '+id);
assert(!nodeCls('A6').includes('mgr'),'PA2 A6 specialist (under A5)');
assert(appHtml().includes('PA2 · 23 người'),'PA2 chip info preserved in legend');
click({action:'orgplan',plan:'p1'});
console.log(JSON.stringify({pass:true,pa1_edges:p1.edges.length,pa2_edges:p2.edges.length,pa1_total:12,pa2_total:23,chartW:cw,highlight:['A2','A6','A1'],collapse:true,fit:true,concept:'C',secSeparate:true,counts:true,present:true,v31:{chartW:cw,pa1H:chPA1,pa2H:chPA2,legendToggle:true,viewToggle:true,epcBoxes:3}},null,2));
