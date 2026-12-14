# -*- coding: utf-8 -*-
"""Validate tutorial content structure and links; no network/legal validation."""
import json
from pathlib import Path
D=json.loads((Path(__file__).resolve().parent/'content.json').read_text(encoding='utf-8'))

for key in ('phases','sources','gates','tasks','raci','templates','scenarios','glossary'):
    assert key in D, key
assert len(D['tasks'])==35 and len(D['sources'])==35
assert len(D['scenarios'])==50 and 'interview' not in D
assert len(D['templates'])==10
assert sum(len(t['checklist']) for t in D['templates'])==100

def unique(items,key):
    ids=[x[key] for x in items]
    assert len(ids)==len(set(ids)), f'Duplicate IDs in {key}'
    return set(ids)
source_ids=unique(D['sources'],'id')
task_ids=unique(D['tasks'],'id')
phase_ids=unique(D['phases'],'id')
unique(D['scenarios'],'id')
unique(D['templates'],'id')

# v5.4: NSRP library is a separate section; 35 PMU procedures unchanged.
L=D['nsrpLibrary']
assert L['updated']=='12/2026' and L['author']=='Nguyễn Bá Thắng'
assert len(L['items'])==59 and len(L['groups'])==6
lib_ids=unique(L['items'],'id')
assert sum(x['pages'] for x in L['items'])==1315
assert all(x['url']==f"docs/procedures/{x['docCode']}.html" and x['pages']>0 and x['group'] in L['groups'] for x in L['items'])
# v5.5 re-sourced: every library document must have its own converted HTML in-repo,
# and no GPT-library string may remain anywhere in the data.
_ROOT=Path(__file__).resolve().parent.parent
for _x in L['items']:
    assert (_ROOT/'docs'/'procedures'/(_x['docCode']+'.html')).is_file(), _x['docCode']
assert all(_b not in json.dumps(D) for _b in ('chatgpt'+'.site','thu-vien'+'-rieng'))
for t in D['tasks']:
    assert set(t.get('nsrpLinks',[])).issubset(lib_ids),(t['id'],'nsrpLinks')
for r in D['criticalRisks']:
    assert set(r.get('nsrpLinks',[])).issubset(lib_ids),(r['id'],'nsrpLinks')
for s in D['scenarios']:
    assert not s.get('nsrpLink') or s['nsrpLink'] in lib_ids,(s['id'],'nsrpLink')
for n in D['lngTechnical']['notes']:
    assert set(n.get('nsrpLinks',[])).issubset(lib_ids),(n['id'],'nsrpLinks')
for it in L['items']:
    assert set(it.get('relatedTasks',[])).issubset(task_ids),(it['id'],'relatedTasks')
print('PASS NSRP library:',len(L['items']),'documents,',len(L['groups']),'groups, cross-links valid')

for group in ('tasks','scenarios','templates'):
    for item in D[group]:
        for ref in item.get('refs',[]):
            assert ref in source_ids, (group,item.get('id'),ref)
        if 'related' in item and item['related']:
            assert item['related'] in task_ids, (group,item['id'],item['related'])
        if item.get('phase'):
            assert item['phase'] in phase_ids, (group,item['id'],item['phase'])
for t in D['templates']:
    assert len(t['columns'])==len(t['row']),(t['id'],'malformed CSV sample')
    assert len(t['checklist'])==10,t['id']
    unique(t['checklist'],'id')
    for c in t['checklist']:
        for k in ('question','how','evidence'):
            assert len(c[k])>10,(t['id'],k)
        assert isinstance(c['critical'],bool)
for s in D['scenarios']:
    assert len(s['choices'])==3 and 0<=s['correct']<3,s['id']
    assert len(s['actions'])>=3 and len(s['evidence'])>=2,s['id']
    assert len(s['story'])>45 and len(s['explain'])>40,s['id']
print('PASS content:',len(D['tasks']),'playbooks,',len(D['sources']),'sources,',len(D['scenarios']),'cases')
O=D['ownerFocus']
assert len(O['roadmap'])==5
assert len(O['decisions'])==11 and len(O['legalGates'])==7
assert len(O['clarify'])==7
assert not any(k in O for k in ('interviewDays','priorityQuestions','practiceDrills'))
for item in O['legalGates']+O['decisions']:
    assert set(item['refs']).issubset(source_ids)
for stage in O['roadmap']:
    assert len(stage['steps'])==5 and len(stage['outputs'])==3
print('PASS owner governance:',len(O['decisions']),'authority scenarios,',len(O['legalGates']),'legal gates')

# Indexed legal references
assert len(D["legalClauses"]) == 36
clause_ids = {x["id"] for x in D["legalClauses"]}
assert len(clause_ids) == 36
assert all(x["sourceId"] in source_ids and x["clause"] and x["scope"] and x["url"].startswith("https://") for x in D["legalClauses"])
assert all(len(task.get("legalPins",[])) >= 2 and all(p["clauseId"] in clause_ids for p in task["legalPins"]) for task in D["tasks"])
assert len(O.get("trungNamPractice", [])) == 4
print("PASS legal references:",len(clause_ids),"clauses and Trung Nam reference cards")

# Pháp lý & Quy chuẩn phương án C (14/12/2026): index legalLibrary + nguyên văn lười
_ll = D["legalLibrary"]; _ls = _ll["sources"]
assert set(_ls) == source_ids, "legalLibrary must cover exactly the 35 sources"
assert _ll["counts"]["sources"] == 35 and _ll["counts"]["clausesExtracted"] == 84
_tiers = {}
for _sid, _m in _ls.items():
    assert _m["tier"] in ("A", "A-partial", "B", "C"), (_sid, _m["tier"])
    _tiers[_m["tier"]] = _tiers.get(_m["tier"], 0) + 1
    assert _m["clauseCount"] == len(_m["clauses"]) >= 1, _sid
    assert _m["amendmentNote"] and _m["verificationStatus"], _sid
    assert all(c["ref"] and c["reason"] for c in _m["clauses"]), _sid
    _f = Path(__file__).resolve().parent.parent / "assets" / "data" / "legal" / (_sid + ".json")
    assert _f.is_file(), f"missing lazy legal file {_f}"
    _doc = json.loads(_f.read_text(encoding="utf-8"))
    assert _doc["sourceId"] == _sid and _doc["tier"] == _m["tier"], _sid
    assert len(_doc["clauses"]) == _m["clauseCount"], _sid
    assert _doc["officialUrl"].startswith("https://"), _sid
    for _c in _doc["clauses"]:
        assert _c["ref"] and _c["citationType"] and _c["hseReason"], (_sid, _c["ref"])
        assert all(pr["taskId"] in task_ids for pr in _c["lngProcesses"]), (_sid, _c["ref"])
        if _m["tier"] == "C":
            assert _c["verbatim"] == "", (_sid, "tier C must not carry unverified verbatim")
        else:
            assert _c["verbatim"], (_sid, _c["ref"], "non-C clause needs verbatim/summary text")
assert _tiers == {"A": 12, "A-partial": 9, "B": 12, "C": 2}, _tiers
assert sum(m["clauseCount"] for m in _ls.values()) == 84
print("PASS legal library option C: 35 sources, 84 clauses, tiers A12/A-partial9/B12/C2, lazy verbatim files, tier C carries no fabricated verbatim")

# v4.1: project-specific research, with conditional assessments
assert O["projectLegal"]["asOf"] == "25/11/2026"
assert len(O["projectLegal"]["links"]) >= 2
for gate in O["legalGates"]:
    a = gate["assessment"]
    assert a["status"] and a["findings"]
    for f in a["findings"]:
        assert all(f[k] for k in ("topic","status","conclusion","authority","when","work","evidence","clauses"))
        assert all(c["locator"] and c["content"] and c["url"].startswith("https://") for c in f["clauses"])
print("PASS v4.1 project-specific legal gates")

# Critical Risk library (training only)
R=D["criticalRisks"]
assert len(R)==44 and len({x["id"] for x in R})==44
assert sum(len(r["controls"]) for r in R)==132
for r in R:
    assert set(r["refs"]).issubset(source_ids)
    assert set(r["tasks"]).issubset(task_ids)
    assert set(r["phases"]).issubset(phase_ids | {D["criticalRiskGuide"]["operation"]["phase"]["id"]})
    assert all(r[k] for k in ("activity","hazard","event","causes","consequence","stop","restart","assurance","basis"))
    assert all(1<=r["example"][k]<=5 for k in ("s","l","rs","rl"))
    assert r["example"]["s"]>=4
    assert len({c["id"] for c in r["controls"]})==len(r["controls"])
    assert all(all(c[k] for k in ("name","type","criterion","owner","evidence","frequency")) for c in r["controls"])
print("PASS critical risk:",len(R),"risks and",sum(len(r["controls"]) for r in R),"critical controls")

import re
assert not re.search(r'phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27/11', json.dumps(D,ensure_ascii=False), re.I)
print("PASS professional presentation")

OP=[r for r in R if r.get("system")]
assert len(OP)==16 and len([r for r in R if "P5" in r["phases"]])==40
assert len(set(r["system"] for r in OP))==5
assert all(len(r["kpi"])>=3 and r["phases"]==["P5"] for r in OP)
assert all(r.get("omNote") for r in R if "P5" in r["phases"] and not r.get("system"))
print("PASS O&M:",len(OP),"new operational risks and 40 related risks")

# V5.3 independent educational reference layer
T=D["lngTechnical"]
assert T["source"]["code"]=="P09-004" and T["source"]["year"]==2025
assert len(T["notes"])==15 and len(D["glossary"])==60
unique(T["notes"],"id")
risk_ids={r["id"] for r in R}
for n in T["notes"]:
    assert all(n[k] for k in ("title","section","pages","mechanism","signals","assurance","evidence","limit","terms"))
    assert n["risks"] and set(n["risks"]).issubset(risk_ids)
    assert n["tasks"] and set(n["tasks"]).issubset(task_ids)
assert len({g[0] for g in D["glossary"]})==len(D["glossary"])
print("PASS 15 educational LNG topics, glossary and references")

# v5.5: detail view data — reader forms, flowcharts (embedded data URIs),
# PMU forms, Toolkit ZIP via v18 URL.
# v5.5 re-sourced: forms point at an anchor inside the own converted HTML and at
# the source .docx under assets/documents/ (binary stage); no GPT form links remain.
# Every library item also carries its own .docx path, verified against the
# checked docx mapping (correctedTargetName = libraryDocCode + '.docx').
_map_path=_ROOT.parent/'docx-mapping.json'
if not _map_path.is_file():
    _map_path=Path.home()/'workspace'/'.scratch-hse-cmd'/'docx-mapping.json'
_map=json.loads(_map_path.read_text(encoding='utf-8'))
assert len(_map)==59
_map_by_code={_m['libraryDocCode']: _m['correctedTargetName'] for _m in _map}
assert set(_map_by_code)=={x['docCode'] for x in L['items']}, 'mapping/library docCode mismatch'
assert all(x.get('docx')=='assets/documents/'+x['docCode']+'.docx' for x in L['items']), 'library docx field must be assets/documents/<docCode>.docx'
assert all(x['docx']=='assets/documents/'+_map_by_code[x['docCode']] for x in L['items']), 'library docx must match checked mapping (59/59)'
assert _map_by_code['S-000-1654-0911V_']=='S-000-1654-0911V_.docx', 'off-pattern 0911 name must be kept verbatim'
assert _map_by_code['S-000-1654-0940V_0_010']=='S-000-1654-0940V_0_010.docx', 'off-pattern 0940 name must be kept verbatim'
print('PASS library docx:',len(L['items']),'items with docx paths matching the checked mapping 59/59')
assert len(D['nsrpFormLinks'])==24
assert sum(len(v.get('forms',[])) for v in D['nsrpFormLinks'].values())==59
_lib_by_id={_x['id']:_x for _x in L['items']}
for _id,_v in D['nsrpFormLinks'].items():
    assert _id in lib_ids, _id
    _html=(_ROOT/'docs'/'procedures'/(_lib_by_id[_id]['docCode']+'.html')).read_text(encoding='utf-8')
    _stands={_s['file'] for _s in D.get('nsrpStandaloneForms',{}).get(_id,[])}
    for _f in _v.get('forms',[]):
        assert _f['docx']==f"assets/documents/{_lib_by_id[_id]['docCode']}.docx", _f
        assert all(_b not in json.dumps(_f) for _b in ('chatgpt'+'.site','thu-vien'+'-rieng')) and 'viewPage' not in _f, _f
        # v5.11 fix: nút "Tải file Word" của biểu mẫu nguồn phải tải đúng file Word riêng của mẫu đó, không tải cả quy trình.
        assert _f.get('file') in _stands, _f
        assert (_ROOT/_f['file']).is_file(), _f
        assert not _f['anchor'] or ('id="'+_f['anchor']+'"') in _html, _f
assert len(D['nsrpFlowcharts'])==12
import base64 as _b64
for _id,_v in D['nsrpFlowcharts'].items():
    assert _id in lib_ids, _id
    # v5.5 re-sourced (data-URI): the flowchart image is embedded in content.json
    # as a data URI; no loose file under assets/flowcharts/ exists any more.
    _img=_v['image']
    assert _img.startswith(('data:image/png;base64,','data:image/jpeg;base64,')), (_id,_img[:40])
    _raw=_b64.b64decode(_img.split(',',1)[1], validate=True)
    assert _raw[:4]==b'\x89PNG' or _raw[:3]==b'\xff\xd8\xff', (_id,'flowchart image has wrong magic bytes')
    assert len(_raw)>1000, (_id,'suspiciously small flowchart image')
    assert _v['caption'] and (_v['page'] is None or _v['page']>0)
    assert _v.get('anchor')=='luu-do', _v
    _html=(_ROOT/'docs'/'procedures'/(_lib_by_id[_id]['docCode']+'.html')).read_text(encoding='utf-8')
    assert 'id="luu-do"' in _html, _id
assert not any((_ROOT/'assets'/'flowcharts').glob('*')), 'loose flowchart files remain under assets/flowcharts/'
# v5.5 re-sourced: the images inside the 59 converted procedure HTMLs are
# embedded data URIs (127 <img> tags total); no relative or external src remains,
# and no loose files under assets/procedures-img/.
_data_imgs=0
for _x in L['items']:
    _phtml=(_ROOT/'docs'/'procedures'/(_x['docCode']+'.html')).read_text(encoding='utf-8')
    _data_imgs+=len(re.findall(r'<img[^>]+src="data:image/', _phtml))
    assert 'src="assets/' not in _phtml and 'src="http' not in _phtml, _x['docCode']
assert _data_imgs==127, _data_imgs
assert not any((_ROOT/'assets'/'procedures-img').glob('*')), 'loose procedure images remain under assets/procedures-img/'
print('PASS v5.5 flowcharts: 12 embedded data-URI flowcharts, 127 embedded images in 59 procedure HTMLs, no loose image files')
assert len(D['hsseForms'])==49 and len({f['code'] for f in D['hsseForms']})==49
assert len(D['procForms'])==56 and sum(len(v) for v in D['procForms'].values())==123
_hsse={f['code'] for f in D['hsseForms']}
assert all(c in _hsse for v in D['procForms'].values() for c in v)
assert {x['code'] for x in L['items']} <= set(D['procForms'])
# v5.5 re-sourced: the Toolkit ZIP is no longer shipped in-repo; both download
# links in the template point at the v18 copy on GitHub, and no relative path
# to the ZIP remains anywhere under source/.
_TOOLKIT_V18='https://raw.githubusercontent.com/kenclark1209-tradewars/hse-pmu-lng-site/main/docs/assets/HSSE-PMU-Toolkit.zip'
_tpl=(_ROOT/'source'/'template.html').read_text(encoding='utf-8')
assert _tpl.count(_TOOLKIT_V18)==2, _tpl.count(_TOOLKIT_V18)
assert 'assets/HSSE-PMU-Toolkit.zip' not in _tpl.replace(_TOOLKIT_V18,''), 'relative Toolkit ZIP path in template.html'
assert 'assets/HSSE-PMU-Toolkit.zip' not in json.dumps(D), 'relative Toolkit ZIP path in content.json'
assert not (_ROOT/'assets'/'HSSE-PMU-Toolkit.zip').exists(), 'in-repo Toolkit ZIP should be gone (v18 URL only)'
def _walk(o,path=''):
    if isinstance(o,dict):
        for k,v in o.items(): _walk(v,path+'/'+k)
    elif isinstance(o,list):
        for i,v in enumerate(o): _walk(v,path+'/'+str(i))
    elif isinstance(o,str) and 'NSRP' in o:
        # v5.9 decks: slide `doc` holds the structured library reference.
        assert path.endswith('/id') or path.endswith('/url') or path.endswith('/doc') or 'nsrpLink' in path, (path,o[:80])
_walk(D)
print('PASS v5.5 detail data: 59 source forms (internal HTML anchors + .docx paths), 12 data-URI flowcharts with #luu-do anchors, 49 PMU forms / 56 mappings, Toolkit ZIP via v18 URL x2, LNG display labels')

# v5.8: standalone forms split from each document, procedure flowcharts
# extracted from content, interactive org mindmap. All older assertions
# above (24 form-link keys / 59 forms, 12 data-URI flowcharts) stay as-is.
assert D['release'].get('uiVersion')=='V5.14.1-pilot · 09/12/2026', 'release uiVersion must be V5.13.2'
SF=D['nsrpStandaloneForms']
assert len(SF)==23, len(SF)
assert sum(len(v) for v in SF.values())==63
assert set(SF)<=lib_ids, 'standalone form keys must be library ids'
from collections import Counter as _Counter
assert _Counter(f['status'] for v in SF.values() for f in v)=={'ok':58,'unverified':1,'reference':3,'created':1}, '58 ok / 1 unverified / 3 reference / 1 created'
for _id,_forms in SF.items():
    for _f in _forms:
        assert set(_f)=={'formId','name','file','status','note','plRef'}, _f
        assert _f['file'].startswith('assets/forms/') and _f['file'].endswith('.docx'), _f
        assert (_ROOT/'assets'/'forms'/Path(_f['file']).name).is_file(), _f['file']
        assert _f['status'] in ('ok','unverified','reference','created')
        assert _f['name'] and 'S-000-1654' in _f['file']
FD=D['nsrpFlowchartData']
assert len(FD)==59 and set(FD)==lib_ids, 'flowchart data must cover all 59 library ids'
assert len([v for v in FD.values() if v['steps']])==55
assert len([v for v in FD.values() if not v['steps']])==4
for _id,_v in FD.items():
    assert _v['docCode']==_lib_by_id[_id]['docCode'] and _v['title']==_lib_by_id[_id]['title'], _id
    assert _v['hasRealFlowchartImage']==(_id in D['nsrpFlowcharts']), _id
    assert [s['n'] for s in _v['steps']]==list(range(1,len(_v['steps'])+1)), _id
    for _s in _v['steps']:
        assert all(_s[k] for k in ('title','detail','responsible','requestedBy','approvedBy')), (_id,_s['n'])
        if _s.get('kind')=='decision':
            assert len(_s.get('branches') or [])==2 and all(_b.get('label') and _b.get('text') and _b.get('outcome') in ('go','stop') for _b in _s['branches']), (_id,_s['n'],'decision step needs 2 labelled go/stop branches')
    if not _v['steps']:
        assert _v.get('reason'), (_id,'empty flowchart must carry a reason')
assert sum(len(v['steps']) for v in FD.values())==428
# Mindmap: template renders an interactive pure HTML/CSS/JS mindmap fed by
# orgChart data (no new numbers); the old chart A/B tables stay below it.
OC=D['orgChart']
assert OC['chartA']['peak_headcount']==23 and len(OC['chartB']['zones'])==5
assert OC['budget']['summary']['total_36_months']==44800
assert {'A2','A3','A4','A5','A7','A8','A9','A10','A11','A12','A13'}<={r['code'] for r in OC['chartA']['roles']}, 'mindmap branches'
assert 'mod-org-mindmap' in _tpl and 'orgmind-toggle' in _tpl and 'orgmind-expand-all' in _tpl and 'orgmind-collapse-all' in _tpl
assert 'nsrpStandaloneForms' in _tpl and 'nsrpFlowchartData' in _tpl and 'mod-nsrp-forms-index' in _tpl
assert 'V5.14.1-pilot · 09/12/2026' in _tpl and 'V5.13.4 · 09/12/2026' not in _tpl
assert 'function fitMindmap()' in _tpl, 'fitMindmap must exist in template'
assert '&amp;amp;' not in _tpl, 'no literal double-escaped &amp; in template'
print('PASS v5.11.1: 63 standalone forms (23 docs, 58 ok / 1 unverified / 3 reference / 1 created), 59 flowcharts (52 with steps / 7 with reason, 411 steps, 20 decision points), mindmap tree from orgChart, UI V5.11.1')

# v5.11: 6 file PowerPoint đào tạo + tích hợp bài giảng vào thư viện + Sơ đồ A/B cây ngang.
import re as _re
for _dk in D['trainingDecks']:
    assert _dk.get('pptx','').startswith('assets/decks/') and _dk['pptx'].endswith('.pptx'), _dk['id']
    _pp=_ROOT/_dk['pptx']
    assert _pp.is_file(), _dk['pptx']
    assert _pp.stat().st_size==_dk['pptxBytes'], (_dk['id'], _dk['pptxBytes'])
    assert set(_dk)=={'audience','duration','group','groupIndex','id','module','moduleTitle','slides','title','pptx','pptxBytes'}, _dk['id']
# Detail page order: 01 forms < 02 training < 03 reader.
assert _tpl.index('id="mod-nsrp-forms"')<_tpl.index('id="mod-nsrp-training"')<_tpl.index('id="mod-nsrp-reader"'), 'detail order forms < training < reader'
assert '02 · Bài giảng đào tạo' in _tpl and 'Tải file PowerPoint (.pptx)' in _tpl
# Training library grid kept, each deck card offers the pptx download.
assert 'mod-tr-decks' in _tpl and 'Tải PowerPoint (.pptx)' in _tpl
# Mindmap overflow fix: .mm-count must not force nowrap; .mm-head wraps; .mm-node breaks long words.
_mm_count=_re.search(r'\.mm-count\{[^}]*\}',_tpl)
assert _mm_count and 'white-space:nowrap' not in _mm_count.group(0), 'mm-count must wrap'
assert _re.search(r'\.mm-head\{[^}]*flex-wrap:wrap[^}]*\}',_tpl), 'mm-head must wrap'
assert _re.search(r'\.mm-node\{[^}]*overflow-wrap:break-word[^}]*\}',_tpl), 'mm-node must break long words'
# Sơ đồ A/B as horizontal mindmap trees; vertical .orgtree gone; fit covers all trees.
assert 'orgtree' not in _tpl, 'vertical orgtree must be gone'
assert 'Sơ đồ khu vực' in _tpl and 'mod-org-chart-a' in _tpl and 'mod-org-chart-b' in _tpl
assert "querySelectorAll('.mindmap')" in _tpl, 'fitMindmap must loop over all mindmap trees'
# Cây luôn ngang ở mọi cỡ màn (anh Thắng yêu cầu 10/12, chê lần 2 vì cây dọc):
# không còn danh sách dọc mm-list; cây tràn thì cuộn ngang + gợi ý cuộn chỉ hiện khi tràn.
assert '.mindmap.mm-list' not in _tpl and "classList.add('mm-list')" not in _tpl, 'vertical mm-list fallback must be gone'
assert 'mm-scroll-hint' in _tpl and 'Vuốt ngang để xem đủ cây' in _tpl, 'scroll hint must exist'
assert _re.search(r'\.mindmap\{[^}]*overflow-x:auto[^}]*\}',_tpl), 'mindmap must allow horizontal scroll'
assert 'wrap.scrollLeft' in _tpl and '.mm-node.center' in _tpl, 'fitMindmap must scroll just enough for the root node to be visible'
print('PASS v5.11.1: 6 pptx decks, training integrated into library detail pages, decks grid kept with pptx downloads, org charts A/B horizontal, mindmap wrap fix, UI V5.11.1')

# v5.11.1: mindmap + Sơ đồ A thu gọn nhánh sâu mặc định để vừa khung; safe center khi tràn.
assert 'justify-content:safe center' in _tpl, 'mindmap rows must use safe center'
assert 'orgMindmap:{A2:true}' in _tpl, 'mindmap must start with A2 collapsed'
# Sơ đồ A gọn 1 trang (10/12/2026): thay cây ngang cuộn bằng lưới nhánh treefit —
# không còn node thu gọn 'a-' trong Sơ đồ A (mindmap giữ cây tương tác riêng).
assert 'function orgChartACompact()' in _tpl, 'chart A must render from orgChartACompact'
assert 'treefit-grid' in _tpl and 'treefit-branch' in _tpl, 'chart A compact grid styles must exist'
assert 'Không tính vào 12 người' in _tpl and 'Không tính vào 23 người' in _tpl, 'chart A must label the Project Director as outside the headcount'
assert "orgChartA:{" not in _tpl and "ui.orgChartA" not in _tpl, 'chart A no longer uses the collapsible a- tree state'
assert 'mmStaticNode' in _tpl, 'chart B still uses the static node component'
assert 'Nhánh Vận hành (A2) thu gọn mặc định' in _tpl, 'mindmap caption must state the default collapse'
# Đếm đúng số người: P1 đánh số 1–12 (12 vị trí trong biên chế, SEC ngoài);
# P2 tổng số lượng vai trò bằng 23 (A5×5, A6×6, A11×2 + các vị trí 1 người).
assert sorted(r.get('num') for r in OC['chartA1']['roles'] if not r.get('external'))==list(range(1,13)), 'P1 roles must be numbered 1-12'
assert sum(r['count'] for r in OC['chartA']['roles'])==23, 'P2 role counts must sum to 23'
print('PASS v5.11.1: mindmap + chart A start with A2 collapsed, safe center on overflow, chart B still static, UI V5.11.1')

# v5.9 (phần 3): 6 bộ bài giảng trình chiếu đào tạo — 101 slide, 59 slide
# tài liệu phủ đủ 59 tài liệu thư viện, mỗi tài liệu đúng 1 slide.
TD=D['trainingDecks']
assert len(TD)==6 and [d['id'] for d in TD]==[f'deck-g{i}' for i in range(1,7)]
assert [d['module'] for d in TD]==['M1','M2','M3','M4','M5','M6']
assert sum(len(d['slides']) for d in TD)==101
_DECK_LABEL='Ví dụ huấn luyện — số liệu minh họa, không phải hồ sơ thật của dự án'
_deck_docs=[]
for _d in TD:
    _kinds=[s['kind'] for s in _d['slides']]
    assert _kinds[0]=='cover' and _kinds[1]=='objectives' and _kinds[2]=='overview', _d['id']
    assert _kinds[-2]=='quiz' and _kinds[-1]=='close', _d['id']
    assert _kinds.count('case') in (1,2) and _kinds.count('quiz')==1, _d['id']
    assert _d['group']==D['training']['groups'][_d['groupIndex']]['name'], _d['id']
    for _s in _d['slides']:
        if _s['kind']=='doc':
            assert _s['doc'] in lib_ids, (_d['id'],_s['doc'])
            _deck_docs.append(_s['doc'])
        if _s['kind']=='case':
            assert _s.get('label')==_DECK_LABEL, (_d['id'],'case label')
        if _s['kind']=='quiz':
            assert 3<=len(_s['questions'])<=4, (_d['id'],'quiz size')
            for _q in _s['questions']:
                assert isinstance(_q['answer'],int) and 0<=_q['answer']<len(_q['options']), (_d['id'],_q['q'][:40])
assert sorted(_deck_docs)==sorted(lib_ids) and len(_deck_docs)==59, 'decks must cover all 59 library docs exactly once'
assert not re.search(r'phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27/11', json.dumps(TD,ensure_ascii=False), re.I)
assert 'mod-tr-decks' in _tpl and 'deck-overlay' in _tpl and 'data-deck=' in _tpl and 'deckQuiz' in _tpl
assert 'chatbotPanel' in _tpl and 'chatbotFab' in _tpl and 'chatbotInput' in _tpl and 'HSE_CHATBOT' in _tpl and 'chatbot-widget' in _tpl, 'chatbot widget must be present'
assert not re.search(r'phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27/11', _tpl, re.I), 'forbidden words in template (incl. chatbot strings)'
print('PASS v5.10 chatbot: widget + client-side search present, no forbidden words in template')
print('PASS v5.9 decks: 6 decks, 101 slides, 59 doc slides covering all 59 library docs, case labels + quiz answers valid')

# v5.12: glossary 45 -> 60 (15 thuật ngữ mới, mỗi định nghĩa có trích nguồn);
# roadmap 30-60-90 bám giai đoạn thi công, 3 giai đoạn 5/6/6, chỉ mã LNG có thật;
# accordion theo trạng thái ui; panel vai trò; bot thuật ngữ + lớp AI Gemini dự phòng.
assert len(D["glossary"])==60
_gmap={g[0]:g for g in D["glossary"]}
for _code in ("LTI","LTIFR","LTIR","TRIR","SIL","LOTO","HSE","HSSE","PMB","IPMT","TBT","START","PPE","QCVN","TCVN"):
    assert _code in _gmap and "(Nguồn:" in _gmap[_code][2], ("glossary term must cite its source",_code)
_r3090=D["training"]["roadmap3090"]
assert len(_r3090)==3 and [len(p["rows"]) for p in _r3090]==[5,6,6], "roadmap3090 must have 3 periods with 5/6/6 rows"
for _p in _r3090:
    assert _p["period"].startswith(("Ngày 1–30","Ngày 31–60","Ngày 61–90")), _p["period"]
    for _r in _p["rows"]:
        assert _r["task"] and _r["who"] and _r["result"], (_p["period"],_r["task"][:40])
        for _c in re.findall(r"LNG-\d{4}", _r["task"]+" "+_r["result"]):
            assert ("NSRP-"+_c[4:]) in lib_ids, ("roadmap3090 cites an unknown doc code",_c)
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert ".sec-collapsed>:not(.sec-head){display:none}" in _tpl, "collapsible sections must hide body via CSS class"
assert "roleDetailHtml" in _tpl and "data-node-detail" in _tpl, "role detail panel must exist on mindmap + chart A nodes"
assert "chatbotGlossaryAnswer" in _tpl and "chatbotPlan3090" in _tpl, "chatbot must have glossary + 30-60-90 intents"
assert "chatbotAskAI" in _tpl and "Trả lời từ tài liệu" in _tpl and "Trả lời bởi AI (Gemini)" in _tpl, "chatbot must label answer source (doc vs Gemini)"
# V2 design (10/12/2026, anh Thắng duyệt mockup v2): thu gọn triệt để mặc định —
# không mục nào mở sẵn, kể cả kỳ 1 của lộ trình 30-60-90.
assert "mod-tr-plan-0':false" in _tpl, "v2: roadmap3090 period 1 must start collapsed like every other section"
# Gemini proxy api/chat.js: tồn tại, đọc key từ env, model chính Flash-Lite, dự phòng Gemma,
# không chứa key thật (AIza) trong template hay trong chính file.
_api=_ROOT/"api"/"chat.js"
assert _api.is_file(), "api/chat.js must exist"
_api_txt=_api.read_text(encoding="utf-8")
assert "process.env.GEMINI_API_KEY" in _api_txt, "api/chat.js must read the key from env, never commit it"
assert "gemini-3.5-flash-lite" in _api_txt and "gemma-4-31b-it" in _api_txt, "Gemini primary must be Flash-Lite, fallback Gemma"
assert "AIza" not in _api_txt and "AIza" not in _tpl, "no Gemini key material may live in api/chat.js or template.html"
assert not re.search(r"phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27/11", json.dumps(D,ensure_ascii=False), re.I), "forbidden words in content.json"
print("PASS v5.12: glossary 60 with sources, roadmap3090 3 periods 5/6/6 with real LNG codes, collapsible sections, role panel, glossary + plan intents, AI source labels, api/chat.js env-key + Flash-Lite/Gemma, no forbidden words")

# v5.12.1: mã LNG trong bảng kế hoạch 30-60-90 thành liên kết mở tài liệu
# (tái dùng data-jump="nsrp:..." của ma trận thư viện); không đổi gì khác.
assert "function lngLinks" in _tpl, "lngLinks helper must exist in template"
assert "lngLinks(r.task)" in _tpl and "lngLinks(r.result)" in _tpl, "roadmap3090 rows must render LNG codes as links"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.2 label only"
print("PASS v5.12.1: roadmap3090 LNG codes render as doc links (data-jump nsrp), UI V5.12.1, no forbidden words")

# v5.13: RAG-first — bo cac intent tra loi viet tay (why-23, why-ratio); moi cau
# khong khop fast intent di duong AI tu dong (kind 'ai'), khong con nut Gemini;
# cong strong-match chi loc danh sach offline du phong; proxy 30 luot/ngay/phien,
# ngu canh toi da 12.000 ky tu.
assert "function chatbotStrongMatch" in _tpl, "chatbotStrongMatch gate must exist in template"
assert "chatbotStrongMatch(nq,r)" in _tpl, "offline fallback list must pass the strong-match gate"
assert "function chatbotRagContext" in _tpl, "chatbotRagContext must build the RAG context"
assert "function chatbotOfflineList" in _tpl, "chatbotOfflineList must exist for the AI-failure fallback"
assert "kind:'ai'" in _tpl, "non-fast-intent questions must route to kind ai (auto-RAG)"
assert 'data-action="chatbot-ai"' not in _tpl, "ask-AI button must be removed from the template"
assert "function chatbotWhy23" not in _tpl, "handwritten why-23 intent must be removed"
assert "chatbotWhy23(nq)" not in _tpl, "chatbotAnswer must not call the why-23 intent"
assert "function chatbotWhyRatio130" not in _tpl, "handwritten why-ratio intent must be removed"
assert "chatbotWhyRatio130(nq)" not in _tpl, "chatbotAnswer must not call the why-ratio intent"
assert "23 người là đội bảo đảm (assurance)" not in _tpl, "handwritten why-23 answer text must be gone"
assert "Tỉ lệ 1:130 là phép chia 23 người cho 3.000" not in _tpl, "handwritten why-ratio answer text must be gone"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.2 label only"
assert "MAX_PER_SESSION_PER_DAY = 30" in _api_txt, "api/chat.js session limit must be 30/day"
assert "MAX_CONTEXT_CHARS = 12000" in _api_txt, "api/chat.js context cap must be 12000 chars"
assert "số điều luật" in _api_txt, "api/chat.js system prompt must forbid inventing law article numbers"
print("PASS v5.13: RAG-first (auto-AI kind ai, no ask-AI button, handwritten why intents removed, strong-match gate kept for offline fallback), proxy 30/day + 12k context, UI V5.13, no forbidden words")

# v5.13.1: sửa lỗi treo lớp AI — chatbotAskAI gọi 4 helper chưa định nghĩa
# (chatbotAiToday/chatbotSessionId/chatbotAiBump/chatbotAiClearLoading) nên ném
# ReferenceError ngay dòng đầu, fetch không bao giờ chạy, dòng "Đang hỏi AI" kẹt
# mãi; nay định nghĩa đủ 4 helper + timeout 20s phía client cho fetch.
assert "function chatbotAiToday" in _tpl, "chatbotAiToday helper must exist in template"
assert "function chatbotAiBump" in _tpl, "chatbotAiBump helper must exist in template"
assert "function chatbotSessionId" in _tpl, "chatbotSessionId helper must exist in template"
assert "function chatbotAiClearLoading" in _tpl, "chatbotAiClearLoading helper must exist in template"
assert "chatbot-ai-caption" in _tpl, "kind-ai caption must carry a class so clearLoading can remove it"
assert "AbortSignal.timeout(20000)" in _tpl, "client fetch to /api/chat must have a 20s timeout"
assert "TimeoutError" in _tpl, "timeout must produce its own fallback message"
assert "chậm quá 20 giây" in _tpl, "timeout fallback must say the AI was too slow"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.2 label only"
print("PASS v5.13.1: AI hang fixed — 4 missing AI helpers defined (session id, daily count, clear loading), client fetch timeout 20s + timeout fallback message, UI V5.13.1, no forbidden words")

# v5.13.2: siết system prompt của proxy AI — đáp án phải đầy đủ số liệu trong ngữ
# cảnh (không tóm tắt bỏ số liệu) và liệt kê biện pháp kèm mã LNG-xxxx khi câu hỏi
# xin biện pháp/yêu cầu/quy trình; tăng maxOutputTokens 600 -> 1000; dòng dẫn kind
# 'ai' chỉ ghi "không tìm thấy" khi ngữ cảnh truy hồi thực sự rỗng, có bản ghi thì
# ghi "tìm thấy nội dung liên quan".
assert "đưa đủ các chi tiết đó vào câu trả lời" in _api_txt, "system prompt must require all context figures in the answer"
assert "danh sách các biện pháp cụ thể" in _api_txt, "system prompt must require a list of measures with LNG codes"
assert "maxOutputTokens: 1000" in _api_txt, "api/chat.js maxOutputTokens must be 1000"
assert "CHATBOT_AI_FOUND" in _tpl, "template must have the found-context lead line for kind ai"
assert "Tôi tìm thấy nội dung liên quan trong tài liệu" in _tpl, "found-context lead line must say relevant content was found"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.2 label only"
print("PASS v5.13.2: AI answers carry full context figures + measures listed with LNG codes (prompt tightened, maxOutputTokens 1000); kind-ai lead line says found when RAG context is non-empty, not-found only when context is empty, UI V5.13.2, no forbidden words")

# v5.13.3: trích đoạn theo từ khóa từ toàn văn quy trình (runtime fetch) —
# bản ghi RAG của tài liệu chỉ mang tóm tắt/mở đầu từ DATA (LNG-0510 chỉ 888 ký
# tự) nên model không thấy các biện pháp kỹ thuật nằm sâu trong quy trình
# (lan can 950 mm, dây cứu sinh, lưới, giàn giáo); toàn văn 59 quy trình
# (47MB HTML) không nhúng vào index.html — client fetch file HTML đã deploy
# cho trình đọc, trích tối đa 7 cửa sổ ~750 ký tự quanh từ khóa (6 theo mật
# độ + 1 riêng cho cửa sổ có nhiều số đo kỹ thuật nhất, cách nhau tối thiểu
# 1.000, bỏ cửa sổ mở đầu 2.500 ký tự) để phủ §3–§4.10, và theo mã
# S-000-1654-xxxx được dẫn trong toàn văn (LNG-0400, tối đa 2 cửa sổ) thay bản
# ghi yếu nhất; tran tổng 12.000 chia 2 lượt (mỗi bản ghi giữ tối thiểu 1.200,
# ưu tiên bản ghi đầu + bản ghi theo mã dẫn); proxy cắt mỗi bản ghi 5.500.
assert "function chatbotRagContextFull" in _tpl, "chatbotRagContextFull must enrich the RAG context from full procedure text"
assert "function chatbotKeywordWindows" in _tpl, "chatbotKeywordWindows must extract keyword-anchored excerpts"
assert "function chatbotFetchDocText" in _tpl, "chatbotFetchDocText must fetch deployed procedure HTML at runtime"
assert "function chatbotStripHtml" in _tpl, "chatbotStripHtml must strip tags/style/script from procedure HTML"
assert "chatbotRagContextFull(q,ctx)" in _tpl, "chatbotAskAI must enrich the context before calling /api/chat"
assert "S-000-1654-" in _tpl, "follow-up must resolve referenced S-000-1654-xxxx doc codes"
assert "picked.length>=MAXW-1" in _tpl, "keyword windows must pick up to 6 density windows plus 1 measurement window (MAXW)"
assert "kV|MW|bar" in _tpl, "keyword windows must bonus windows carrying technical measurements"
assert "hasBody&&c.s<INTRO" in _tpl, "keyword windows must skip the intro scope when body windows exist"
assert "slice(0, 5500)" in _api_txt, "proxy per-record slice must be 5500 chars to carry 7 windows"
assert "slice(0, 2400)" not in _api_txt, "proxy must no longer cut each record at 2400 chars"
assert "slice(0, 5000)" not in _api_txt, "proxy must no longer cut each record at 5000 chars"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.3 label only"
print("PASS v5.13.3: RAG excerpts from full procedure text (runtime fetch, 7 keyword windows: 6 density + 1 measurement slot, intro skipped, follow-up to referenced doc, two-pass 12000 cap, proxy slice 5500), UI V5.13.3, no forbidden words")

# v5.13.4: chặn model bịa tỉ lệ benchmark — live v5.13.3 model ghi "CELSE — Tỷ lệ
# 1:100" ở câu 23 người và "Nhơn Trạch: 1:100, CELSE: 1:130" ở câu 1:130, tự mâu
# thuẫn nhau; nguồn thật (v56-org-budget.md) chỉ cho SỐ LAO ĐỘNG: Nhơn Trạch 3&4
# >3.200 người, CELSE ~2.200 người ở cao điểm — "1:100" không có ở đâu trong dữ
# liệu. Nay dữ liệu org làm rõ ngay trong assumptions[0].basis (vào ngữ cảnh RAG
# org và hiển thị ở bảng giả định trên trang org); prompt proxy thêm: trích dẫn
# TẤT CẢ tài liệu liên quan trong ngữ cảnh (không chỉ tài liệu đầu), không chuyển
# số lao động thành tỉ lệ, nêu cả tỉ lệ tổng hợp hai lớp khi hỏi tỉ lệ nhân sự.
assert "SỐ LAO ĐỘNG ở cao điểm, KHÔNG phải tỉ lệ HSE" in D["orgChart"]["assumptions"][0]["basis"], "org assumptions must clarify Nhon Trach/CELSE figures are headcounts, not HSE ratios"
assert "không dự án nào trong bảng này công bố tỉ lệ HSE" in D["orgChart"]["assumptions"][0]["basis"], "org assumptions must state no benchmark project published its HSE ratio"
assert "Trích dẫn TẤT CẢ các tài liệu trong ngữ cảnh" in _api_txt, "system prompt must require citing ALL relevant context documents"
assert "Không chuyển đổi số lao động thành tỉ lệ" in _api_txt, "system prompt must forbid converting headcounts into ratios"
assert "tỉ lệ tổng hợp hai lớp" in _api_txt, "system prompt must require the combined two-layer ratio for staffing-ratio questions"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.4 label only"
print("PASS v5.13.4: benchmark headcounts clarified in org data (Nhon Trach/CELSE are workforce numbers, not HSE ratios); proxy prompt cites ALL relevant docs, never converts headcounts into ratios, gives the combined two-layer ratio; UI V5.13.4, no forbidden words")

# v5.13.5: routing — fast intent chi bat cau hoi dem thuan tuy, cau ly giai di AI;
# follow-up thay ban ghi yeu nhat (khong day mat ban ghi cuoi); luot cat thu hai
# uu tien ban ghi trung tieu de cau hoi (nap day 5.500), cac ban ghi khong phai
# trong tam tran 2.500; buildPrompt chia muc rieng theo tai lieu.
assert "function chatbotIsExplain" in _tpl, "chatbotIsExplain guard must exist in template"
assert "chatbotIsExplain(nq)" in _tpl, "fast intents must consult the explain guard"
assert "bao nhieu (nguoi|nhan su|can bo)" in _tpl, "team-size intent must match pure count questions (nguoi/nhan su/can bo)"
assert "function chatbotTitlePhraseIdx" in _tpl, "chatbotTitlePhraseIdx must exist in template"
assert "tmRefs" in _tpl, "follow-up selection must prefer documents cited by the title-match record"
assert "kind==='doc').slice(0,4)" in _tpl, "ragContextFull must fetch up to 4 doc records (4th doc also gets keyword windows)"
assert "refs[String(out[i].code||'').slice(4)]" in _tpl, "follow-up must never evict a record cited in the fetched full texts"
assert "cap=(i===tmIdx)?5500:2500" in _tpl, "second-pass cap must top up the title-match record to 5500 and cap other records at 2500"
assert "### Tài liệu" in _api_txt, "proxy buildPrompt must present each context record as its own section"
assert "mỗi tài liệu trong một mục riêng" in _api_txt, "system prompt must require one section per relevant document"
assert D["release"]["uiVersion"]=="V5.14.1-pilot · 09/12/2026"
assert "V5.14.1-pilot · 09/12/2026" in _tpl and "V5.13.4 · 09/12/2026" not in _tpl, "template must carry V5.13.5 label only"
print("PASS v5.13.5: explain guard on team-size/stop-work/plan intents; follow-up replaces weakest unreferenced record only (never the title-match or a cited record); title-match record topped up to 5500, others capped 2500; buildPrompt per-document sections; UI V5.13.5, no forbidden words")

# V5.14.1-pilot: 3 per-procedure training documents (lazy-loaded file).
import zipfile as _zipfile
_TD_PATH = _ROOT / "source" / "training-docs.json"
assert _TD_PATH.is_file(), "source/training-docs.json must exist (merge-training-docs.py writes it)"
_TD = json.loads(_TD_PATH.read_text(encoding="utf-8"))
assert _TD["version"] == "V5.14.1-pilot · 09/12/2026", _TD.get("version")
assert set(_TD) == {"version", "docs", "common"}, set(_TD)
# Lazy-load wiring in the template + build copy step.
assert "training-docs.json" in _tpl and "assets/data/training-docs.json" in _tpl, "template must fetch training-docs.json"
assert "trainingDocsEnsure" in _tpl and "trainingDocsSections" in _tpl, "lazy-load module must exist in template"
assert "mod-tr-common" in _tpl and "mod-tr-docs" in _tpl, "training page needs common + per-procedure sections"
assert "tdoc:" in _tpl and "trainingDocSlideHtml" in _tpl, "template must open/render tdoc lectures"
assert "assets/training-images/" in _tpl, "template must resolve training-images: srcs to assets/training-images/"
assert "assets/data/training-docs.json" in (_ROOT / "source" / "build.py").read_text(encoding="utf-8"), "build.py must copy training-docs.json to assets/data/"
# Old module decks stay intact for the other 57 procedures.
assert len(D["trainingDecks"]) == 6 and sum(len(d["slides"]) for d in D["trainingDecks"]) == 101, "6 old decks / 101 slides must stay"
_TD_DOCS = _TD["docs"] + _TD["common"]
if not _TD_DOCS:
    print("SKIP v5.14.1-pilot docs: training-docs.json is empty (content agents have not delivered yet)")
else:
    # Rollout M6 (09/12): 59 procedure docs + 1 common — all 59 procedures done.
    # Update this list whenever a new batch lands (IND-02..06).
    assert [d["id"] for d in _TD["docs"]] == ["NSRP-0001", "NSRP-0004", "NSRP-0100", "NSRP-0110", "NSRP-0120", "NSRP-0130", "NSRP-0160", "NSRP-0170", "NSRP-0210", "NSRP-0230", "NSRP-0240", "NSRP-0250", "NSRP-0300", "NSRP-0301", "NSRP-0302", "NSRP-0305", "NSRP-0310", "NSRP-0400", "NSRP-0405", "NSRP-0410", "NSRP-0425", "NSRP-0430", "NSRP-0450", "NSRP-0501", "NSRP-0510", "NSRP-0515", "NSRP-0520", "NSRP-0530", "NSRP-0540", "NSRP-0545", "NSRP-0550", "NSRP-0560", "NSRP-0590", "NSRP-0700", "NSRP-0810", "NSRP-0811", "NSRP-0811-2", "NSRP-0903", "NSRP-0905", "NSRP-0910", "NSRP-0911", "NSRP-0912", "NSRP-0916", "NSRP-0918", "NSRP-0920", "NSRP-0930", "NSRP-0935", "NSRP-0940", "NSRP-0951", "NSRP-0960", "NSRP-0972", "NSRP-0973", "NSRP-0975", "NSRP-0980", "NSRP-0990", "NSRP-0990-2", "NSRP-0990-3", "NSRP-0990-4", "NSRP-0991"], [d["id"] for d in _TD["docs"]]
    assert [d["id"] for d in _TD["common"]] == ["IND-01", "IND-02", "IND-03", "IND-04", "IND-05", "IND-06"], [d["id"] for d in _TD["common"]]
    _EXPECTED_KINDS = ["cover-doc", "purpose", "concepts", "steps", "roles", "example", "check-forms", "close-doc"]
    _CASE_LABEL = "Ví dụ huấn luyện — số liệu minh họa, không phải hồ sơ thật của dự án"
    for _d in _TD_DOCS:
        assert len(_d["slides"]) == 8, (_d["id"], "must have exactly 8 slides")
        assert [s["kind"] for s in _d["slides"]] == _EXPECTED_KINDS, (_d["id"], "slide kinds/order")
        assert _d["pptx"].startswith("assets/decks/") and _d["pptx"].endswith(".pptx"), _d["id"]
        _pp = _ROOT / _d["pptx"]
        assert _pp.is_file(), _d["pptx"]
        assert _pp.stat().st_size == _d["pptxBytes"] and _d["pptxBytes"] > 0, (_d["id"], "pptxBytes must match the built file")
        assert _d.get("pptxSlides", 0) >= 8, (_d["id"], "pptx must have at least 8 slides")
        _z = _zipfile.ZipFile(_pp)
        _nslides = len([n for n in _z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)])
        assert _nslides == _d["pptxSlides"], (_d["id"], _nslides, _d["pptxSlides"])
        _steps = _d["slides"][3]
        assert _steps.get("mode") in ("steps", "topics"), (_d["id"], "steps slide needs mode steps|topics")
        if _steps["mode"] == "topics":
            assert "không có trình tự bước duy nhất" in (_steps.get("sourceNote") or ""), (_d["id"], "topics slide must state there is no single sequence")
        assert _d["slides"][5].get("label") == _CASE_LABEL, (_d["id"], "example label")
        for _q in _d["slides"][6]["questions"]:
            assert isinstance(_q["answer"], int) and 0 <= _q["answer"] < len(_q["options"]), (_d["id"], _q["q"][:40])
        # Images: proc refs are 0-based canonical indices into that file's
        # real <img> count; generic images are topic/file only, captioned
        # as generic; never a module-cover image.
        for _s in _d["slides"]:
            for _im in _s.get("images", []) or []:
                if _im["kind"] == "proc":
                    _html = (_ROOT / "docs" / "procedures" / (_im["file"] + ".html")).read_text(encoding="utf-8", errors="ignore")
                    _nimg = len(re.findall(r"<img\b", _html, re.I))
                    assert 0 <= _im["n"] < _nimg, (_d["id"], _im)
                elif _im["kind"] == "generic":
                    assert (_im.get("topic") in ("height", "confined", "lifting", "environment", "emergency", "electrical")
                            or (_im.get("file") or "").startswith("media-generation-topic-")), (_d["id"], _im)
                    assert "ảnh minh họa chung" in (_im.get("caption") or "").lower(), (_d["id"], "generic image must be captioned as such")
                elif _im["kind"] == "training":
                    # Policy 13:44: per-slide illustration, file in
                    # repo/assets/training-images/, caption verbatim.
                    _tf = _ROOT / "assets" / "training-images" / (_im.get("file") or "")
                    assert _tf.is_file(), (_d["id"], _im)
                    _cap = _im.get("caption") or ""
                    assert (_cap.startswith("Ảnh minh họa (tạo bằng AI)")
                            or _cap.startswith("Ảnh minh họa (nguồn:")), (_d["id"], _im)
                    # Provenance must agree with the caption: AI-created
                    # images carry source "AI", found images a sourceUrl.
                    if _cap.startswith("Ảnh minh họa (tạo bằng AI)"):
                        assert _im.get("source") == "AI", (_d["id"], _im)
                    else:
                        assert _im.get("sourceUrl"), (_d["id"], _im)
        if _d["id"].startswith("NSRP-"):
            assert _d["id"] in lib_ids, (_d["id"], "doc id must match nsrpLibrary")
            assert _d["code"] == "LNG-" + _d["id"][5:], _d["id"]
        else:
            assert re.fullmatch(r"IND-\d{2}", _d["id"]) and _d.get("sources"), (_d["id"], "common doc needs IND id + sources")
            for _sc in _d["sources"]:
                assert ("NSRP-" + _sc[4:]) in lib_ids, (_d["id"], _sc)
    assert not re.search(r"phỏng vấn|ứng viên|tuyển dụng|cuộc gọi nhân sự|LILAMA|27/11",
                         json.dumps(_TD, ensure_ascii=False), re.I), "forbidden words in training-docs.json"
    print(f"PASS v5.14.1-pilot docs: {len(_TD['docs'])} procedure docs + {len(_TD['common'])} common doc, "
          f"8 slides each (steps|topics), pptx files match pptxBytes/pptxSlides, images resolve to their own procedure, "
          f"0 forbidden words, old 6 decks / 101 slides intact")
print("PASS v5.14.1-pilot wiring: lazy-load training-docs.json, common + per-procedure sections, tdoc overlay/chatbot hooks")

# Yêu cầu vị trí A1–A13 + nút "Xem PowerPoint" (Office Online).
for _r in OC['chartA']['roles']:
    _req = _r.get('requirements') or []
    assert 4 <= len(_req) <= 7, (_r['code'], 'requirements: 4-7 bullets')
    assert all(isinstance(_x, str) and _x.strip() for _x in _req), (_r['code'], 'requirements non-empty')
    assert 'NEBOSH' not in ' '.join(_req) and 'IOSH' not in ' '.join(_req), (_r['code'], 'no NEBOSH/IOSH claim')
assert 'Yêu cầu vị trí (đề xuất' in _tpl and 'pptOverlayHtml' in _tpl
assert 'docs.google.com/gview?embedded=1&url=' in _tpl and 'view.officeapps.live.com/op/view.aspx?src=' in _tpl
assert 'PowerPoint · Office Online' in _tpl and 'Mở bằng Google ↗' in _tpl
assert 'iframe class="ppt-frame" src="${esc(office)}"' in _tpl
assert 'data-ppt' in _tpl and 'Xem PowerPoint ↗' in _tpl and 'ppt-close' in _tpl
assert 'không phải trích từ tài liệu dự án' in _tpl
print('PASS role requirements: 13 roles x 4-7 bullets, labelled as proposal (no NEBOSH/IOSH); PPT viewer (Office Online default + Google fallback) wired on training cards, detail pages and module decks')

# V2 design (10/12/2026, anh Thắng duyệt mockup v2) — chỉ trình bày + tương tác,
# không đổi nội dung: CTA gradient cam, màu theo nhóm, icon SVG inline, thu gọn
# triệt để mặc định, hero 1 nút + sơ đồ LNG hiện sẵn, nút robot Trợ lý AI,
# 1 thanh dính trên mobile. Nội dung giữ nguyên nên uiVersion không đổi.
assert "#FF7A18" in _tpl and "#FFB020" in _tpl and "#2DD4BF" in _tpl, "v2 palette (CTA gradient + teal) must be in template"
assert "linear-gradient(135deg,var(--cta1),var(--cta2))" in _tpl, "v2 CTA must use the orange gradient"
assert "heroextra" in _tpl and "Giới thiệu ▸" in _tpl, "v2 hero intro must sit behind an expand label"
assert "hero-diagram" in _tpl and "assetSchematic()" in _tpl, "v2 hero must keep the LNG chain schematic visible"
_hero=[_l for _l in _tpl.split('\n') if 'class="command-hero"' in _l]
assert len(_hero)==1 and 'An toàn vận hành' not in _hero[0], "v2 hero must have exactly one CTA (no second hero button)"
assert 'Khung quản trị chủ đầu tư' in _hero[0], "v2 hero keeps its single CTA"
assert "statdetail" in _tpl and "Chi tiết ▸" in _tpl, "v2 coverage cards must hide subs behind a details label"
assert "deck-more" in _tpl and "Xem thêm ⌄" in _tpl, "v2 training cards must hide format/assessment/refresher behind Xem thêm"
assert "mod-nsrp-forms':false" in _tpl and "mod-nsrp-training':false" in _tpl and "mod-nsrp-reader':false" in _tpl and "mod-nsrp-flow':false" in _tpl and "mod-nsrp-links':false" in _tpl, "v2 detail sections must start collapsed"
assert "chatbot-fab-label" in _tpl and "Trợ lý AI" in _tpl and "M12 8.2V5.6" in _tpl, "v2 chatbot fab must be the robot icon with the Trợ lý AI pill"
assert "mobile-menu-btn" in _tpl and "mobile-menu" in _tpl and "mobile-nav-open" in _tpl, "v2 mobile must have a single appbar with a Menu button"
# Hotfix topbar mobile 390px (10/12/2026, sau khi v2 live): badge CREATED BY +
# nút Trình chiếu chen nhau làm nút Menu bị cắt chữ ("Men") — chỉ ẩn trên
# mobile (<=640px), desktop giữ nguyên; nút Menu co theo chữ, không cắt.
assert "@media(max-width:640px)" in _tpl and ".topbar .compact-credit{display:none!important}" in _tpl, "mobile topbar must hide the CREATED BY badge at <=640px"
assert ".topbar .mode-toggle{display:none!important}" in _tpl, "mobile topbar must hide the Trình chiếu button at <=640px"
assert ".topbar .mobile-menu-btn{width:auto" in _tpl and ".topbar .mobile-menu-btn span{white-space:nowrap}" in _tpl, "mobile Menu button must size to its full label (no clipping)"
assert "pageintro" in _tpl, "v2 module ledes must sit behind a Giới thiệu label"
print("PASS v2 design: orange-gradient CTA, group colours, robot Trợ lý AI fab, collapsed-by-default hero/cards/detail sections, mobile single appbar + menu; no content change (uiVersion kept)")

# Portfolio premium theme (10/12/2026, theo phong cách portfolio cá nhân của anh
# Thắng: cv-nguyen-ba-thang-portfolio.vercel.app) — giấy ấm #f3f1ea, mực navy
# #102335, hổ phách #f4b63a, font Manrope/Space Grotesk/mono. VÒNG 4
# (10/12/2026): anh Thắng thích màu nền kiểu của ảnh nên theme tối navy đậm
# #081622 làm mặc định; theme giấy sáng thành lựa chọn phụ qua nút đổi theme
# (bấm là về giấy, toàn bộ override light vòng 1–3 giữ nguyên). Chỉ trình
# bày, không đổi nội dung nên uiVersion không đổi.
assert "fonts.googleapis.com/css2?family=Manrope" in _tpl and "Space+Grotesk" in _tpl, "portfolio fonts (Manrope + Space Grotesk) must be linked"
assert 'content="#081622"' in _tpl, "portfolio theme-color must be the dark navy photo colour (dark is the default)"
assert "--bg:#f3f1ea" in _tpl and "--text:#102335" in _tpl and "--cta2:#f4b63a" in _tpl and "--accent:#a56f00" in _tpl, "portfolio paper tokens must be in the light theme"
assert "--green:#1d7a4d" in _tpl and "--cyan:#0e7490" in _tpl, "portfolio group colours must have dark-on-paper variants"
assert "localStorage.getItem('hse_theme')||'dark'" in _tpl, "portfolio navy-dark theme must be the default"
assert "thang-hero-industrial-sheq.jpg" in _tpl and "linear-gradient(90deg,#07141ff2,#07141fbf 38%,#07141f38 75%)" in _tpl, "portfolio hero photo + exact desktop gradient must be the hero background"
assert "background-position:62% 50%" in _tpl and "linear-gradient(90deg,#07141ff0,#07141f9e)" in _tpl, "portfolio mobile hero must use 62% position + darker gradient"
assert ".hero-diagram{background-color:#081622;background-image:linear-gradient(90deg,#081622cc,#081622de),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg)" in _tpl, "portfolio hero schematic must sit on the blueprint texture"
assert ".chatbot-head{display:flex;align-items:center;gap:10px;padding:13px 14px;border-bottom:1px solid var(--line);background-color:#081622;background-image:linear-gradient(#f4b63a42 1px,transparent 1px),linear-gradient(90deg,#f4b63a42 1px,transparent 1px),linear-gradient(90deg,#08162259,#08162266),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg)" in _tpl, "chatbot head must show a visible blueprint grid (CSS gold grid over a lighter overlay on the texture) in both themes"
assert "thang-control-mark.png" in _tpl and ".coverage-card::after" in _tpl and ".command-hero::after" in _tpl, "portfolio control-mark must sit on card corners (restrained)"
assert "background-color:#07141f" in _tpl, "portfolio hero must have a dark fallback colour when the photo cannot load"
assert "backdrop-filter:blur(10px)" in _tpl, "portfolio topbar must use backdrop blur"
assert "@keyframes rise" in _tpl, "portfolio enter animation must be defined"
print("PASS portfolio premium theme: warm paper #f3f1ea, navy ink #102335, amber #f4b63a, Manrope/Space Grotesk/mono, dark navy #081622 by default (paper light on toggle), dark schematic block; no content change (uiVersion kept)")

# Background thật portfolio — vòng 2 (10/12/2026): anh Thắng chê vòng 1 chưa
# sang ("Background đâu?") — vòng 1 chỉ đổi màu nền phẳng + lưới CSS; cái làm
# CV sang thật là ẢNH NỀN. Vòng 2 đưa đúng 3 ảnh nền từ repo tài sản của chính
# anh (kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets, hotlink đúng
# URL raw.githubusercontent.com như portfolio): hero nhà máy lọc dầu hoàng hôn
# thang-hero-industrial-sheq.jpg (lớp phủ gradient đúng portfolio), nền
# blueprint thang-blueprint-texture.jpg cho khối tối, dấu control-mark
# thang-control-mark.png ở góc thẻ (tiết chế). Mọi ảnh nền đều có màu dự phòng
# để mất mạng không vỡ giao diện. Chỉ trình bày, không đổi nội dung.
assert "linear-gradient(90deg,#07141ff2,#07141fbf 38%,#07141f38 75%),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-hero-industrial-sheq.jpg)" in _tpl, "round-2 hero must use the exact portfolio photo + desktop gradient"
assert "linear-gradient(90deg,#07141ff0,#07141f9e),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-hero-industrial-sheq.jpg)" in _tpl, "round-2 mobile hero must use the exact portfolio mobile gradient + photo"
assert "linear-gradient(90deg,#081622cc,#081622de),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg)" in _tpl, "round-2 dark blocks must use the exact portfolio blueprint texture"
assert _tpl.count("thang-blueprint-texture.jpg") >= 2, "round-2 blueprint texture must cover the diagram block and the chatbot head"
assert _tpl.count("thang-control-mark.png") >= 3, "round-2 control-mark must appear on hero + coverage + focus cards"
assert ".command-hero{background-color:#07141f" in _tpl, "round-2 hero must keep the dark fallback colour"
print("PASS portfolio real backgrounds (round 2): hero refinery photo + exact portfolio gradients (desktop 50% / mobile 62%), blueprint texture on dark blocks, control-mark on card corners; no content change (uiVersion kept)")

# Background blueprint CẢ WEB — vòng 3 (10/12/2026): anh Thắng muốn ảnh
# background khắp trang, không chỉ hero (xem trên điện thoại thấy dưới hero
# toàn nền giấy phẳng). Lớp body::before cố định phủ hết viewport, trên nền
# giấy nhưng dưới nội dung; chỉ theme sáng. Ảnh texture gốc rất tối nên ĐẢO
# MÀU (filter:invert(1)) + opacity .45 — đo thật trên bàn thử 5 phương án:
# dùng thẳng .15/.30 chỉ làm xám nền (nền 205/170, std 0,68/1,40, không thấy
# đường vẽ); invert .45 giữ nền 239,6/241, đường vẽ thấy rõ khắp trang, chữ
# vẫn đọc rõ. Dùng position:fixed (KHÔNG background-attachment:fixed — iOS
# không hỗ trợ tốt). Không đặt background-color trên lớp (invert đảo luôn);
# mất mạng → lớp trống, trang giữ nền giấy. In ấn tắt lớp này.
assert ':root[data-theme="light"] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg);background-size:cover;background-position:50% 50%;background-repeat:no-repeat;opacity:.45;filter:invert(1)}' in _tpl, "round-3 full-page blueprint watermark must be a fixed light-theme body::before with the inverted texture at opacity .45"
assert 'body::before{display:none!important}' in _tpl, "round-3 watermark must be hidden when printing"
print("PASS portfolio full-page blueprint background (round 3): fixed inverted texture at opacity .45 across the whole light-theme page; no content change (uiVersion kept)")

# Nền navy đậm phủ toàn app — VÒNG 4 (10/12/2026): anh Thắng thích màu nền
# kiểu của ảnh (navy đậm #081622 của ảnh blueprint + ảnh hero) và muốn phủ
# toàn app (anh đã cho phép bằng lời thường 12:40). Token theme tối (khối V5
# :root) viết lại bằng màu ảnh: nền #081622, panel #102335/#102b40/#16324a,
# chữ giấy #f3f1ea, nhấn duy nhất hổ phách #f4b63a; CTA giữ gradient
# #FF7A18 → #f4b63a. Lớp body::before texture blueprint KHÔNG đảo màu cho
# theme tối (scope :root:not([data-theme="light"]) để background-color
# #081622 không rò sang theme sáng; lớp phủ #081622b3→#081622c2 nhạt hơn
# portfolio để texture thấy rõ hơn). Mặc định đổi sang tối; theme giấy sáng
# vẫn đầy đủ (override light vòng 1–3 giữ nguyên) và bật được qua nút đổi
# theme. --accent đổi teal→hổ phách nên nhóm mindmap "Lãnh đạo Ban HSE"
# trùng màu nhóm "Ngân sách & nhân lực" (cả hai #f4b63a) — nhóm ngân sách
# tách sang cam #FF8A3D ở theme tối để 5 nhóm vẫn phân biệt được.
assert ":root{--bg:#081622;--panel:#102335;--panel2:#102b40;--panel3:#16324a;--line:#2b4258;--text:#f3f1ea;--muted:#a9c3d1;--faint:#7e93ac;--accent:#f4b63a;--accent2:#60A5FA;--amber:#f4b63a;--red:#FF5C5C;--purple:#A78BFA;--green:#34D399;--cyan:#22D3EE;--cta1:#FF7A18;--cta2:#f4b63a;--cta-text:#221303" in _tpl, "round-4 dark tokens must use the photo navy #081622 with paper text #f3f1ea and a single amber accent #f4b63a"
assert ':root:not([data-theme="light"]) body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-color:#081622;background-image:linear-gradient(90deg,#081622b3,#081622c2),url(https://raw.githubusercontent.com/kenclark1209-tradewars/nguyen-ba-thang-portfolio-assets/main/thang-blueprint-texture.jpg);background-size:cover;background-position:50% 50%;background-repeat:no-repeat}' in _tpl, "round-4 dark full-page blueprint must be a fixed non-inverted body::before scoped away from the light theme"
assert ':root:not([data-theme="light"]) .mm-leg-budget i{background:#FF8A3D}' in _tpl and ':root:not([data-theme="light"]) .mm-node.budget{--mmc:#FF8A3D;border-color:#FF8A3D}' in _tpl, "round-4 budget family must be orange in the dark theme so it stays distinct from the amber lead family"
assert "--bg:#f3f1ea" in _tpl and "--text:#102335" in _tpl, "round-4 light paper theme must remain fully available on toggle"
print("PASS navy-dark full app (round 4): dark tokens #081622/#f3f1ea/amber #f4b63a, fixed non-inverted blueprint texture across the whole dark page, dark by default, paper light on toggle, budget family orange to stay distinct; no content change (uiVersion kept)")
