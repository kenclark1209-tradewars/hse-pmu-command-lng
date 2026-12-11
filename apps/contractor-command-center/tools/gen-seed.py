#!/usr/bin/env python3
"""Build js/seed.js từ template + 2 file JSON nguồn (nhúng dữ liệu giả lập vào seed).
Chạy lại sau mỗi lần sửa template hoặc khi file JSON nguồn đổi:
    python3 tools/gen-seed.py
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path('/home/hatch/workspace/.scratch-hse-cmd/contractor-command-center')

template = (ROOT / 'tools' / 'seed-template.js').read_text(encoding='utf-8')
mock = json.loads((SRC / '10-mock-data.json').read_text(encoding='utf-8'))
tx = json.loads((SRC / '10-mock-transactions.json').read_text(encoding='utf-8'))

# JSON là object literal JS hợp lệ; kiểm tra không chứa chuỗi phá script tag.
for name, obj in (('mock', mock), ('tx', tx)):
    s = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    assert '</script' not in s.lower(), name
    assert '__MOCK_JSON__' not in s and '__TX_JSON__' not in s, name

out = template.replace('__MOCK_JSON__', json.dumps(mock, ensure_ascii=False, separators=(',', ':')))
out = out.replace('__TX_JSON__', json.dumps(tx, ensure_ascii=False, separators=(',', ':')))
assert '__MOCK_JSON__' not in out and '__TX_JSON__' not in out
dest = ROOT / 'js' / 'seed.js'
dest.write_text(out, encoding='utf-8')
print(f'wrote {dest} ({dest.stat().st_size} bytes)')
print(f"mock: {len(mock['contractors'])} contractors, {len(mock['contracts'])} contracts")
print(f"tx: {len(tx['workers'])} workers, {len(tx['workHoursRecords'])} workHours, {len(tx['ptwRecords'])} ptw")
