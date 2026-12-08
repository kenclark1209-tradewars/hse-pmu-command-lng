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
assert all(x['url'].startswith('https://thu-vien-rieng-nsrp.gi-c-vi-n-5872.chatgpt.site/') and x['pages']>0 and x['group'] in L['groups'] for x in L['items'])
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
assert len(T["notes"])==15 and len(D["glossary"])==45
unique(T["notes"],"id")
risk_ids={r["id"] for r in R}
for n in T["notes"]:
    assert all(n[k] for k in ("title","section","pages","mechanism","signals","assurance","evidence","limit","terms"))
    assert n["risks"] and set(n["risks"]).issubset(risk_ids)
    assert n["tasks"] and set(n["tasks"]).issubset(task_ids)
assert len({g[0] for g in D["glossary"]})==len(D["glossary"])
print("PASS 15 educational LNG topics, glossary and references")

# v5.5: detail view data — reader forms, flowcharts, PMU forms, Toolkit ZIP.
from pathlib import Path as _P
_ROOT=_P(__file__).resolve().parent.parent
assert len(D['nsrpFormLinks'])==24
assert sum(len(v.get('forms',[])) for v in D['nsrpFormLinks'].values())==59
for _id,_v in D['nsrpFormLinks'].items():
    assert _id in lib_ids, _id
    for _f in _v.get('forms',[]):
        assert _f['url'].startswith('https://thu-vien-rieng-nsrp.gi-c-vi-n-5872.chatgpt.site/') and _f['file'].endswith('.html') and _f['viewPage'].startswith('p'), _f
assert len(D['nsrpFlowcharts'])==12
for _id,_v in D['nsrpFlowcharts'].items():
    assert _id in lib_ids, _id
    assert (_ROOT/_v['image']).exists(), _v['image']
    assert _v['caption'] and (_v['page'] is None or _v['page']>0)
assert len(D['hsseForms'])==49 and len({f['code'] for f in D['hsseForms']})==49
assert len(D['procForms'])==56 and sum(len(v) for v in D['procForms'].values())==123
_hsse={f['code'] for f in D['hsseForms']}
assert all(c in _hsse for v in D['procForms'].values() for c in v)
assert {x['code'] for x in L['items']} <= set(D['procForms'])
assert (_ROOT/'assets'/'HSSE-PMU-Toolkit.zip').stat().st_size>1000000
def _walk(o,path=''):
    if isinstance(o,dict):
        for k,v in o.items(): _walk(v,path+'/'+k)
    elif isinstance(o,list):
        for i,v in enumerate(o): _walk(v,path+'/'+str(i))
    elif isinstance(o,str) and 'NSRP' in o:
        assert path.endswith('/id') or path.endswith('/url') or 'nsrpLink' in path, (path,o[:80])
_walk(D)
print('PASS v5.5 detail data: 59 downloadable source forms, 12 flowcharts, 49 PMU forms / 56 mappings, Toolkit ZIP present, LNG display labels')
