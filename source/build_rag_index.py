#!/usr/bin/env python3
"""Build server-side RAG index from 59 procedures + legal clauses + forms.
Reads the owner's working copy; writes api/rag-index.json into it.
Chunks by heading section, ~1100 chars, keeps doc code + section for citation."""
import json, re, html, os, glob, unicodedata

REPO = os.path.expanduser('~/workspace/.scratch-hse-cmd/v61/repo')
content = json.load(open(os.path.join(REPO, 'source/content.json'), encoding='utf-8'))
items = content['nsrpLibrary']['items']
by_doccode = {it['url'].split('/')[-1]: it for it in items}

def clean(s):
    s = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|tr|li|h[1-6]|div|table)>', '\n', s, flags=re.I)
    s = re.sub(r'</t[dh]>', ' | ', s, flags=re.I)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    s = s.replace('\xa0', ' ')
    lines = [re.sub(r'[ \t]+', ' ', ln).strip(' |') for ln in s.split('\n')]
    return '\n'.join(ln for ln in lines if ln)

def sections(raw):
    """Split HTML by h1-h4 headings -> [(heading, text)]"""
    parts = re.split(r'(<h[1-4][^>]*>.*?</h[1-4]>)', raw, flags=re.S | re.I)
    out, cur_h, cur = [], 'Mở đầu', []
    for p in parts:
        m = re.match(r'<h[1-4][^>]*>(.*?)</h[1-4]>', p, flags=re.S | re.I)
        if m:
            if cur:
                out.append((cur_h, clean(''.join(cur)))); cur = []
            cur_h = clean(m.group(1)).replace('\n', ' ')[:140] or cur_h
        else:
            cur.append(p)
    if cur:
        out.append((cur_h, clean(''.join(cur))))
    return [(h, t) for h, t in out if len(t) > 40]

def chunk_text(text, size=1100, overlap=150):
    if len(text) <= size:
        return [text]
    chunks, i = [], 0
    while i < len(text):
        end = min(i + size, len(text))
        if end < len(text):
            cut = text.rfind('\n', i + size // 2, end)
            if cut > i:
                end = cut
        chunks.append(text[i:end].strip())
        if end >= len(text):
            break
        i = max(end - overlap, i + 1)
    return [c for c in chunks if len(c) > 40]

chunks = []
for f in sorted(glob.glob(os.path.join(REPO, 'docs/procedures/*.html'))):
    it = by_doccode.get(os.path.basename(f))
    if not it:
        print('NO META', f); continue
    code = 'LNG-' + it['code']
    raw = open(f, encoding='utf-8', errors='ignore').read()
    for h, t in sections(raw):
        if re.match(r'(mục lục|lịch sử sửa đổi)', h, re.I):
            continue
        for c in chunk_text(t):
            chunks.append({'d': it['id'], 'c': code, 't': it['title'], 's': h, 'x': c, 'k': 'proc'})

# Legal clauses: 84 clause items from assets/data/legal/*.json (35 sources, main 62443445)
# + 36 clause groups + 35 source summaries from content.json
nlegal = 0
for f in sorted(glob.glob(os.path.join(REPO, 'assets/data/legal/*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    meta = (d.get('verificationStatus', '') + ' ' + d.get('effectiveAndAmendmentNote', '')).strip()
    for cl in d.get('clauses', []):
        txt = ' '.join(x for x in [cl.get('verbatim', ''), cl.get('hseReason', ''),
                                   cl.get('citationType', ''), meta] if x).strip()
        if len(txt) < 40:
            continue
        nlegal += 1
        chunks.append({'d': '', 'c': d['code'], 't': d['code'] + ' · ' + d['title'],
                       's': cl.get('ref', '') + ' ' + cl.get('title', ''), 'x': txt, 'k': 'legal'})
print('legal clause items', nlegal)
for c in content.get('legalClauses', []):
    txt = ' '.join(str(c.get(k, '')) for k in ('summary', 'application', 'scope', 'proof'))
    chunks.append({'d': '', 'c': c['code'], 't': c['code'] + ' — ' + c['clause'],
                   's': c['clause'], 'x': txt.strip(), 'k': 'legal'})
for s in content.get('sources', []):
    txt = (s.get('use', '') + ' ' + s.get('note', '')).strip()
    chunks.append({'d': '', 'c': s['code'], 't': s['code'] + ' · ' + s['title'],
                   's': s.get('domain', ''), 'x': txt, 'k': 'legal'})

# Forms (63 html)
man = {}
mp = os.path.join(REPO, 'assets/forms-html/manifest.json')
if os.path.exists(mp):
    try:
        m = json.load(open(mp, encoding='utf-8'))
        entries = m if isinstance(m, list) else m.get('forms', [])
        for e in entries:
            if isinstance(e, dict):
                man[e.get('file', '')] = e
    except Exception as ex:
        print('manifest err', ex)
nforms = 0
for f in sorted(glob.glob(os.path.join(REPO, 'assets/forms-html/*.html'))):
    name = os.path.basename(f)
    e = man.get(name, {})
    title = e.get('title') or name.replace('-', ' ').replace('.html', '')
    txt = clean(open(f, encoding='utf-8', errors='ignore').read())
    if len(txt) < 40:
        continue
    nforms += 1
    for c in chunk_text(txt, 900, 100)[:4]:
        chunks.append({'d': e.get('docId', ''), 'c': e.get('code', 'Biểu mẫu'),
                       't': title, 's': 'Biểu mẫu', 'x': c, 'k': 'form'})

out = {'v': 1, 'built': '2026-12-15', 'chunks': chunks}
path = os.path.join(REPO, 'api/rag-index.json')
with open(path, 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('chunks', len(chunks), Counter(c['k'] for c in chunks))
print('docs', len(set(c['d'] for c in chunks if c['k'] == 'proc')), 'forms', nforms)
print('index MB', round(os.path.getsize(path) / 1e6, 2))
print('total chars', sum(len(c['x']) for c in chunks))
