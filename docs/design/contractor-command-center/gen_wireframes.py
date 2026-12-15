#!/usr/bin/env python3
"""Generate 08-wireframes.html for Contractor Command Center from 10-mock-data.json.
All numbers are read from the JSON — nothing invented. Run: python3 gen_wireframes.py

V1.1 wave 2 (11/12/2026): generator reads the NEW mock structure (contracts[] /
contractRelationships[] / scorecardCompany[] — contractors[] is now legal entities only);
a contractor VIEW is derived from contracts[] (see shared data). S11 rewritten to the
4-output scorecard; G-1/G-2/G-3 deleted; CC-07 + CC-10 ineffective, CC-03 degraded;
NTP-31 Do Not Use rests on prequal Không đạt (58) + Contractual Status.
"""
import json, html, collections, re

D = json.load(open('10-mock-data.json'))
C = D['contractors']
BY = {c['id']: c for c in C}

def esc(s): return html.escape(str(s))

def badge(txt, kind=''):
    return f'<span class="bd {kind}">{esc(txt)}</span>'

def lc_badge(s):
    m = {'Đang thi công':'ok','Tiền kiểm':'mut','Đang huy động':'warn','Đang rút quân':'warn',
         'Tạm đình chỉ':'bad','Đã đóng hợp đồng':'mut','Đã trao thầu':'mut'}
    return badge(s, m.get(s,''))
def pq_badge(s):
    m = {'Đạt':'ok','Đạt có điều kiện (HSEIP)':'warn','Không đạt':'bad','Hết hạn':'bad'}
    return badge(s, m.get(s,''))
def gate_badge(s):
    m = {'Đủ điều kiện':'ok','Đạt có điều kiện':'warn','Chưa đủ điều kiện':'warn','Từ chối':'bad'}
    return badge(s, m.get(s,''))
def grade_badge(g):
    return badge(g, {'A':'ok','B':'ok','C':'warn','D':'bad'}.get(g,'mut'))
DISPLAY = {'Da phe duyet':'Đã phê duyệt','Het han':'Hết hạn','Tam dinh chi':'Tạm đình chỉ',
 'Dang ap dung':'Đang áp dụng','Con hieu luc':'Còn hiệu lực','Sap het han':'Sắp hết hạn',
 'Dang danh gia':'Đang đánh giá','Da thuc hien':'Đã thực hiện','De xuat':'Đề xuất','Tu choi':'Từ chối',
 'Cho hanh dong khac phuc':'Chờ hành động khắc phục',
 'Da dong':'Đã đóng',
 'Dang dieu tra':'Đang điều tra','Cho xac minh hieu qua':'Chờ xác minh hiệu quả',
 'Dang thuc hien':'Đang thực hiện','Dang khac phuc':'Đang khắc phục','Cho xac minh':'Chờ xác minh',
 'Dong':'Đóng','Qua han':'Quá hạn','Hieu luc':'Hiệu lực','Mat hieu luc':'Mất hiệu lực','Suy giam':'Suy giảm','Mo':'Mở'}
def st_badge(s):
    s = DISPLAY.get(s, s)
    m = {'Mở':'bad','Đang khắc phục':'warn','Chờ xác minh':'warn','Đóng':'ok','Quá hạn':'bad',
         'Hiệu lực':'ok','Mất hiệu lực':'bad','Suy giam':'warn','Suy giảm':'warn','Đang dừng':'bad','Đã gỡ':'ok',
         'Đang thực hiện':'warn','Đang điều tra':'warn','Chờ hành động khắc phục':'warn',
         'Đã đóng':'ok','Dự thảo':'mut','Đã cấp':'ok','Đã phê duyệt':'ok','Hết hạn':'bad',
         'Tạm đình chỉ':'bad','Đề xuất':'mut','Đang đánh giá':'warn','Đã thực hiện':'ok',
         'Từ chối':'bad','Cho xac minh hieu qua':'warn','Chờ xác minh hiệu quả':'warn',
         'Cho hanh dong khac phuc':'warn',
         'Da dong':'ok','Dang dieu tra':'warn',
         'Con hieu luc':'ok','Sap het han':'warn','Het han':'bad'}
    return badge(s, m.get(s,'mut'))

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{background:#081622;color:#f3f1ea;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5}
a{color:#60A5FA}
.topbar{background:#0a1a2b;border-bottom:2px solid #f4b63a;padding:12px 20px;position:sticky;top:0;z-index:50}
.topbar h1{font-size:20px;color:#f4b63a}
.topbar p{color:#a9c3d1;font-size:13px}
.assump{background:#7a1f1f;color:#fff;padding:8px 20px;font-weight:bold;font-size:14px;text-align:center}
.demo-wm{position:fixed;top:70px;right:16px;z-index:200;background:#7f1d1d;color:#fff;border:2px solid #ff6b6b;border-radius:6px;padding:6px 12px;font-weight:bold;font-size:14px;letter-spacing:1px;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.layout{display:flex;align-items:flex-start}
nav.side{width:250px;flex:0 0 250px;background:#0a1a2b;min-height:100vh;padding:14px 10px;position:sticky;top:0}
nav.side h2{font-size:12px;color:#a9c3d1;text-transform:uppercase;letter-spacing:1px;margin:6px 8px 10px}
nav.side button{display:block;width:100%;text-align:left;background:none;border:1px solid transparent;color:#f3f1ea;padding:9px 10px;border-radius:6px;cursor:pointer;font-size:14px;margin-bottom:3px}
nav.side button:hover{background:#102335}
nav.side button.active{background:#f4b63a;color:#081622;font-weight:bold}
nav.side button .n{color:#60A5FA;font-weight:bold;margin-right:6px}
nav.side button.active .n{color:#081622}
main{flex:1;min-width:0;padding:20px 22px 60px}
.screen{display:none}
.screen.active{display:block}
.screen>h2{font-size:22px;color:#f4b63a;margin-bottom:4px}
.screen>.sub{color:#a9c3d1;margin-bottom:16px;font-size:14px}
.card{background:#102335;border:1px solid #1d3a52;border-radius:10px;padding:16px 18px;margin-bottom:16px}
.card h3{font-size:16px;color:#f4b63a;margin-bottom:10px}
.card h4{font-size:14px;color:#f3f1ea;margin:12px 0 6px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:#102b40;border:1px solid #1d3a52;border-radius:10px;padding:14px}
.kpi .v{font-size:28px;font-weight:bold;color:#f3f1ea}
.kpi .v.red{color:#ff6b6b}.kpi .v.amber{color:#f4b63a}.kpi .v.green{color:#4ade80}
.kpi .l{color:#a9c3d1;font-size:13px}
.kpi .s{font-size:12px;color:#a9c3d1;margin-top:4px}
.alert{border-radius:10px;padding:14px 16px;margin-bottom:16px;font-size:14px}
.alert.red{background:#4a1414;border:2px solid #ff6b6b}
.alert.amber{background:#4a3410;border:2px solid #f4b63a}
.alert.blue{background:#102b40;border:1px solid #60A5FA}
.alert b{color:#fff}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{border-bottom:1px solid #1d3a52;padding:8px 10px;text-align:left;vertical-align:top}
th{color:#f4b63a;font-size:13px;text-transform:uppercase;letter-spacing:.4px;background:#0d1f31}
tr.hl td{background:#3d1a1a}
tr.hl2 td{background:#3d2f10}
.tblwrap{overflow-x:auto}
.bd{display:inline-block;padding:2px 8px;border-radius:20px;font-size:12px;font-weight:bold;white-space:nowrap;background:#334155;color:#fff}
.bd.ok{background:#14532d}.bd.warn{background:#713f12}.bd.bad{background:#7f1d1d}.bd.mut{background:#334155}
.btn{display:inline-block;background:#f4b63a;color:#081622;border:none;border-radius:6px;padding:9px 16px;font-weight:bold;cursor:pointer;font-size:14px;margin:2px 4px 2px 0}
.btn.ghost{background:none;color:#60A5FA;border:1px solid #60A5FA}
.btn.danger{background:#b91c1c;color:#fff}
.btn:disabled,.btn.dis{background:#334155;color:#94a3b8;cursor:not-allowed}
.note{border-top:1px dashed #1d3a52;margin-top:18px;padding-top:10px;color:#a9c3d1;font-size:13px}
.note b{color:#f4b63a}
.small{font-size:13px;color:#a9c3d1}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
select,input[type=text]{background:#0d1f31;color:#f3f1ea;border:1px solid #1d3a52;border-radius:6px;padding:9px 10px;font-size:14px;max-width:100%}
label{font-size:13px;color:#a9c3d1;display:block;margin-bottom:4px}
.roletabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.roletabs button{background:#102b40;color:#f3f1ea;border:1px solid #1d3a52;border-radius:20px;padding:7px 14px;cursor:pointer;font-size:14px}
.roletabs button.active{background:#f4b63a;color:#081622;font-weight:bold}
.rolepane{display:none}.rolepane.active{display:block}
.steps{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}
.steps .st{background:#102b40;border:1px solid #1d3a52;border-radius:6px;padding:6px 10px;font-size:13px}
.steps .st.on{background:#f4b63a;color:#081622;font-weight:bold}
.steps .arr{color:#a9c3d1}
ul.tight{margin-left:20px}
ul.tight li{margin-bottom:4px}
details{background:#0d1f31;border:1px solid #1d3a52;border-radius:8px;padding:10px 12px;margin-bottom:8px}
details summary{cursor:pointer;font-weight:bold;color:#f4b63a}
.tag{display:inline-block;background:#102b40;border:1px solid #60A5FA;color:#60A5FA;border-radius:4px;padding:1px 7px;font-size:12px;margin-right:4px}
footer{color:#a9c3d1;font-size:13px;padding:20px;text-align:center}
@media(max-width:900px){
 .layout{flex-direction:column;align-items:stretch}
 main{width:100%}
 nav.side{width:100%;flex:none;min-height:0;position:static;padding:10px}
 nav.side button{display:inline-block;width:auto;margin:0 4px 6px 0}
 .grid2,.grid3{grid-template-columns:1fr}
 main{padding:14px 12px 40px}
 .topbar h1{font-size:17px}
 .screen>h2{font-size:19px}
 table{font-size:13px}
 th,td{padding:6px 7px}
}
.spaces{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#0a1a2b;border-bottom:1px solid #1d3a52;padding:8px 20px;font-size:13px}
.spaces .sp{background:#102b40;border:1px solid #1d3a52;border-radius:20px;padding:5px 12px;color:#f3f1ea}
.spaces .sp.on{background:#f4b63a;color:#081622;font-weight:bold;border-color:#f4b63a}
.spaces .sp-title{color:#a9c3d1;font-weight:bold}
.spaces .sp-note{color:#a9c3d1}
.ver{background:#12351f;border-bottom:1px solid #4ade80;color:#d9f7e3;padding:8px 20px;font-size:13px}
.verdetails{background:#0d1f31;border-bottom:1px solid #1d3a52;padding:10px 20px;font-size:13px;color:#f3f1ea}
.verdetails summary{cursor:pointer;font-weight:bold;color:#4ade80}
.verdetails ul{margin:8px 0 0 20px}
.verdetails li{margin-bottom:4px}
.tiers{background:#102b40;border:1px solid #60A5FA;border-radius:8px;padding:8px 12px;margin-bottom:14px;font-size:13px;color:#a9c3d1}
.tiers b{color:#60A5FA}
.lang{position:absolute;top:12px;right:16px;display:flex;border:1px solid #f4b63a;border-radius:6px;overflow:hidden}
.lang button{background:none;border:none;color:#f4b63a;padding:6px 12px;cursor:pointer;font-weight:bold;font-size:13px}
.lang button.on{background:#f4b63a;color:#081622}
.grp{margin-bottom:4px}
.grp button.grphdr{display:block;width:100%;text-align:left;background:#0d1f31;border:1px solid #1d3a52;color:#f3f1ea;padding:9px 10px;border-radius:6px;cursor:pointer;font-size:14px;font-weight:bold}
.grp button.grphdr:hover{background:#102335}
.grp button.grphdr .cnt{float:right;color:#60A5FA;font-size:12px;font-weight:normal}
.grp .grpitems{display:none;padding:4px 0 4px 10px}
.grp.open .grpitems{display:block}
.grp .grpitems button{font-size:13px;padding:7px 9px}
.homebtn{margin-bottom:8px}
.hpdetail{background:#0d1f31;border:1px solid #f4b63a;border-radius:10px;padding:14px 16px;margin-bottom:16px}
.hpdetail h3{color:#f4b63a;font-size:15px;margin-bottom:6px}
.wgcard{background:#102b40;border:1px solid #1d3a52;border-radius:10px;padding:12px 14px;margin-bottom:10px}
.wgcard h4{color:#f3f1ea;font-size:14px;margin-bottom:4px}
.wgcard p{font-size:13px;color:#a9c3d1;margin-bottom:8px}
@media(max-width:900px){ .lang{position:static;margin-top:8px} .spaces{padding:8px 12px} }
"""

# ---------- shared data (V1.1 wave 2) ----------
# contractors[] trong mock V1.1 chỉ còn là pháp nhân thuần — mọi trường vận hành
# (zone/headcountPeak/lifecycle/stageGate/scorecard/suspended/doNotUse/prequalification)
# đã chuyển sang contracts[] / prequalifications[] / scorecardCompany[].
# VIEW dưới đây dẫn xuất từ contracts[] để wireframe hiển thị đúng mà không bịa số.
K = D['kpis']; LAG = K['lagging']; LEAD = K['leading']
CONTRACTS = D['contracts']
RELS = D['contractRelationships']
PQ_BY = {p['contractorId']: p for p in D['prequalifications']}
SC_BY = {x['contractorId']: x['scorecard'] for x in D['scorecardCompany']}
KIDS_BY = {}
for _r in RELS:
    if _r['status'] == 'Đã phê duyệt':
        KIDS_BY.setdefault(_r['parentContractorId'], []).append(_r['subcontractorId'])

def _main_contract(cid):
    xs = [c for c in CONTRACTS if c['contractorId'] == cid]
    xs.sort(key=lambda c: (c.get('awardedDate') or '', c['id']))
    return xs[0] if xs else None

VIEW = []
for _c in C:
    _cs = [x for x in CONTRACTS if x['contractorId'] == _c['id']]
    _main = _main_contract(_c['id'])
    _sc = SC_BY.get(_c['id'])
    _pq = PQ_BY.get(_c['id'], {'status': '—', 'score': '—'})
    VIEW.append({
        'id': _c['id'], 'type': _c.get('type', ''), 'name': _c['name'],
        'contactName': _c.get('contactName', ''), 'contactEmail': _c.get('contactEmail', ''),
        'package': _main['package'] if _main else '—',
        'zones': sorted({_x['zone'] for _x in _cs}),
        'modes': sorted({_x['mode'] for _x in _cs}),
        'lifecycle': _main['lifecycleState'] if _main else '—',
        'stageGate': _main['stageGateState'] if _main else '—',
        'suspended': any(_x['lifecycleState'] == 'Tạm đình chỉ' for _x in _cs),
        'prequalification': _pq,
        'headcountPeak': sum(_x['headcountPeak'] for _x in _cs),
        'ptwOpen': sum(_x['ptwOpen'] for _x in _cs),
        'ptwOverdue': sum(_x['ptwOverdue'] for _x in _cs),
        'ncrOpen': sum(_x['ncrOpen'] for _x in _cs),
        'ncrMajorOpen': sum(_x['ncrMajorOpen'] for _x in _cs),
        'recordableIncidentsYTD': sum(_x['recordableIncidentsYTD'] for _x in _cs),
        'scorecard': _sc,
        'doNotUse': bool(_sc and _sc.get('contractualStatus') == 'Do Not Use'),
        'contracts': [_x['id'] for _x in _cs],
        'kids': KIDS_BY.get(_c['id'], []),
    })
VIEW_BY = {v['id']: v for v in VIEW}
ZONE_NAMES = {'Z1':'Cảng & công trình biển','Z2':'Kho chứa & tái hóa khí LNG','Z3':'Khối nhà máy điện',
              'Z4':'Hạ tầng / bãi tập kết / văn phòng','Z5':'Khu lưu trú & cộng đồng'}
ZONE_ROWS = []
for z in ['Z1','Z2','Z3','Z4','Z5']:
    xs = [x for x in CONTRACTS if x['zone'] == z]
    ZONE_ROWS.append((z, ZONE_NAMES[z], len({x['contractorId'] for x in xs}), sum(x['headcountPeak'] for x in xs),
                      sum(x['ptwOpen'] for x in xs), sum(x['ptwOverdue'] for x in xs),
                      sum(x['ncrOpen'] for x in xs)))
LC = collections.Counter(x['lifecycleState'] for x in CONTRACTS)
LC_ORDER = ['Đang thi công','Đang huy động','Đã trao thầu','Đang rút quân','Tạm đình chỉ','Đã đóng hợp đồng']
LC_LINE = 'Hợp đồng: ' + ' · '.join(f"{k} {LC.get(k, 0)}" for k in LC_ORDER)
CC_OK = [c for c in D['criticalControls'] if c['status'] == 'Hieu luc']
CC_BAD = [c for c in D['criticalControls'] if c['status'] == 'Mat hieu luc']
CC_DEG = [c for c in D['criticalControls'] if c['status'] == 'Suy giam']

def note(fr, actor):
    return (f'<div class="note"><b>Ghi chú thiết kế:</b> {fr} · Actor chính: {actor}. '
            'Mọi số liệu trên màn hình này là GIẢ ĐỊNH từ <code>10-mock-data.json</code> '
            '(snapshot tháng T18, Giai đoạn 2 cao điểm) — chưa phải dữ liệu thật.</div>')

def contractor_rows(sort_key=None):
    rows = sorted(VIEW, key=lambda x: x['id'])
    out = []
    for x in rows:
        pr = (x['scorecard'] or {}).get('performanceRating') or {}
        grade = pr.get('grade', '—')
        score = pr.get('score')
        hl = ' class="hl"' if x['id'] == 'EPC-02' else (' class="hl2"' if x['suspended'] or x['doNotUse'] else '')
        out.append(f"<tr{hl}><td><b>{x['id']}</b></td><td>{esc(x['name'])}</td><td>{', '.join(x['zones'])}</td>"
                   f"<td>{', '.join(x['modes'])}</td><td>{lc_badge(x['lifecycle'])}</td>"
                   f"<td>{pq_badge(x['prequalification']['status'])} {x['prequalification']['score']}</td>"
                   f"<td>{gate_badge(x['stageGate'])}</td><td>{x['headcountPeak']}</td>"
                   f"<td>{x['ptwOpen']} ({x['ptwOverdue']} quá hạn)</td><td>{x['ncrOpen']} ({x['ncrMajorOpen']} Major)</td>"
                   f"<td>{grade_badge(grade)} {fmt_num(score) if score else 'CHỜ TÍNH LẠI'}"
                   f"{' <span class=bd bad>Do Not Use</span>' if x['doNotUse'] else ''}"
                   f"{' <span class=bd bad>Tạm đình chỉ</span>' if x['suspended'] else ''}</td></tr>")
    return '\n'.join(out)

# ---------- Home V1.1: 4 persona (theo prototype V6.0) ----------
HOME_WG = {
 "shift": ("🌅","Bắt đầu ca làm việc","START, JSA, họp SIMOPS 07:00 — kiểm tra trước khi vào việc.","s5","Mở SIMOPS / PTW →"),
 "find": ("🔍","Tìm quy trình & tra cứu","Tra cứu tài liệu HSE, yêu cầu & ngưỡng (Requirement Register).","s10","Mở Tài liệu & Tuân thủ →"),
 "org": ("🧑‍🤝‍🧑","Sơ đồ tổ chức & nhân sự","Ban HSSE 12 người (V4-A), 5 khu vực Z1–Z5, tải công việc từng vai trò. Sơ đồ tổ chức xem trong app V6.0 (chờ quyết Q1: cây ngang vs 5 thẻ).","s13","Xem nhân sự & tải công việc →"),
 "train": ("🎓","Đào tạo & năng lực","Ma trận đào tạo 2.987 lao động, chứng chỉ, lao động mới <6 tháng.","s9","Mở Đào tạo →"),
}
HOME_PERSONAS = [
 ("leader","👔","Trưởng ban / Quản lý","Quyết định, ngoại lệ, toàn cảnh",["org","find","shift","train"],
  ["Quyết ngoại lệ Do Not Use — NTP-31 (tiền kiểm Không đạt 58 + Contractual Status Do Not Use) — cấp có thẩm quyền hợp đồng/GĐDA (A6 đánh giá, A1 cho ý kiến HSE — Q3), bằng văn bản.",
   "Rà soát Stop Work SW-014 (mở từ 10/12 10:30) — quá 24h/lần: gia hạn / đình chỉ phạm vi / leo thang (E3).",
   "Duyệt báo cáo tháng + KPI (TRIR 0,25 vượt mục tiêu 0,18 PROPOSED) — chỉ đọc bản tổng hợp, không đối chiếu tay."]),
 ("field","🦺","Kỹ sư HSE hiện trường","Bắt đầu ca, kiểm tra, tra cứu nhanh",["shift","find","train","org"],
  ["Xác minh lại CC-07 sau khắc phục (LOTO điện tạm Z2) — cùng A6 xác nhận để CC-07 trở lại Hiệu lực và xét lại Operating Eligibility (hết Tạm dừng có điều kiện điện tạm Z2).",
   "Theo dõi SW-014 (đang dừng, Z2) — rà soát 24h/lần; chỉ A1/A2 được gỡ.",
   "Chứng kiến việc rủi ro cao Z2: thử áp (PTW-1048 quá hạn) + cẩu lớn 250T (CC-04)."]),
 ("learner","🎓","Người học / Tra cứu","Học theo module, tìm quy trình",["train","find","org","shift"],
  ["Xử lý W-0005 (NTP-07): chứng chỉ làm việc trên cao HẾT HẠN 05/12 — giữ ở cổng + đào tạo lại.",
   "Xử lý W-0008 (EPC-04): chưa induction — không cấp thẻ ID.",
   "Rà soát kế hoạch hỗ trợ HSE cho 412 lao động mới <6 tháng (G10)."]),
 ("guest","👁️","Lãnh đạo / Khách tham quan","Tổng quan, tổ chức, ngân sách",["org","find","train","shift"],[]),
]
HOME_TABS = '\n'.join(
    f"<button class=\"{'active' if i==0 else ''}\" onclick=\"roleTab('p-{pid}',this)\">{icon} {name}</button>"
    for i,(pid,icon,name,_,_,_) in enumerate(HOME_PERSONAS))
_Q1_BANNER = """<div class="alert blue"><b>⚠ Sơ đồ tổ chức — CHỜ QUYẾT Q1 (không tự chọn phe):</b> bản local hiện tại của Sơ đồ B đã là <b>5 thẻ theo khu vực (Z1–Z5)</b>, trong khi hướng V6.0 yêu cầu “giữ cây ngang theo yêu cầu đã duyệt”. Prototype V6.0 vẽ <b>cây ngang</b> theo brief và gắn banner cảnh báo mâu thuẫn; 5 khu vực Z1–Z5 vẫn hiển thị đầy đủ. Wireframe này <b>không vẽ lại</b> sơ đồ tổ chức — xem sơ đồ trong app V6.0; bảng tải công việc V4-A ở nhóm Trưởng ban/Quản lý giữ nguyên.</div>"""
def _home_pane(pid, icon, name, desc, order, tasks):
    cards = '\n'.join(
        f"<div class=\"wgcard\"><h4>{HOME_WG[k][0]} {HOME_WG[k][1]}</h4><p>{HOME_WG[k][2]}</p>"
        f"<button class=\"btn\" onclick=\"goScreen('{HOME_WG[k][3]}')\">{HOME_WG[k][4]}</button></div>"
        for k in order)
    if tasks:
        t = '\n'.join(f"<li>{x}</li>" for x in tasks)
        body = f"<h4>Việc cần làm hôm nay — top 3 (chi tiết đầy đủ ở màn hình 13)</h4><ul class=\"tight\">{t}</ul><button class=\"btn\" onclick=\"goScreen('s13')\">Mở My Work Dashboard →</button>"
    else:
        body = ("<p><b>Vai trò chỉ xem</b> — không có việc cần làm trực tiếp trong hệ thống. Xem toàn cảnh ở nhóm Trưởng ban/Quản lý; xem ngân sách/tổ chức trong app V6.0.</p>" + _Q1_BANNER)
    return (f"<div class=\"rolepane\" id=\"p-{pid}\"><div class=\"card\"><h3>{icon} {name}</h3><p>{desc} — thứ tự các nhóm công việc dưới đây đổi theo vai trò (theo prototype V6.0); không giấu nội dung nào.</p>"
            f"<div class=\"grid2\">{cards}</div>{body}</div></div>")
HOME_OTHER_PANES = '\n'.join(_home_pane(*p) for p in HOME_PERSONAS[1:])

# ---------- S1 Executive ----------
zone_tbl = '\n'.join(
    f"<tr><td><b>{z}</b></td><td>{n}</td><td>{cnt}</td><td>{hc}</td><td>{p}</td><td>{o}</td><td>{nc}</td></tr>"
    for z, n, cnt, hc, p, o, nc in ZONE_ROWS)
S1 = f"""
<section class="screen active" id="s1">
<h2>1 · Trang chủ — Trung tâm điều hành theo vai trò</h2>
<p class="sub">Trang chủ Contractor Command Center — chọn vai trò để xem đúng việc của mình (chỉ đổi thứ tự ưu tiên hiển thị, không giấu nội dung nào — theo prototype V6.0) · Persona mặc định: Trưởng ban / Quản lý — mặc định thiết kế theo prototype V6.0 (không phải giá trị owner decision; câu hỏi Q6 V6.0 không thuộc 32 quyết định OWNER DECISION V1.1) · Snapshot tháng T18 (GĐ2 cao điểm) · GIẢ ĐỊNH</p>
<div class="roletabs">
{HOME_TABS}
</div>
<div class="hpdetail" id="homePanel"><h3>📌 Panel chi tiết — Quyết định đang chờ (A1 / A2)</h3>
<p class="small">Bấm “Chi tiết …” trong cảnh báo đỏ ở nhóm Trưởng ban/Quản lý để xem chi tiết từng mục tại đây (master-detail) — không cần rời trang chủ.</p>
<ul class="tight"><li><b>A1:</b> Ngoại lệ Do Not Use — NTP-31 (tiền kiểm Không đạt 58 + Contractual Status Do Not Use).</li><li><b>A1:</b> Rà soát Stop Work SW-014 quá 24h/lần.</li><li><b>A2:</b> Điều tra INC-038 (RWDC, 02/12) và INC-040 (MTC, 06/12) — báo cáo cuối hạn 20 ngày.</li></ul></div>
<div class="rolepane active" id="p-leader">
<p class="small">Nhóm <b>Trưởng ban / Quản lý</b> — toàn cảnh điều hành ngày cho A1 / A2 (nội dung dashboard điều hành đầy đủ bên dưới; các nhóm vai trò khác xem tab tương ứng).</p>
<div class="alert red"><b>🔴 CẢNH BÁO ĐỎ — KHÔNG ĐƯỢC CHE BẰNG KPI XANH:</b> 02 kiểm soát trọng yếu <b>MẤT HIỆU LỰC</b> — <b>CC-07 (LOTO điện tạm Z2, EPC-02)</b> từ 10/12 — 2/5 khóa LOTO không có thẻ, 01 mạch chưa cô lập nhưng đã cấp PTW điện · <b>CC-10 (giám sát khí dễ cháy Z3, EPC-03)</b> từ 09/12 — 01 máy đo khí hết hạn hiệu chuẩn 02/12, dừng hàn cắt Z3.
Stop Work <b>SW-014</b> đang dừng (B1, 10/12 10:30). TRIR <b>0,25</b> vượt mục tiêu đề xuất 0,18 (PROPOSED, chờ phê duyệt). NCR Major quá hạn: <b>4</b> (ngưỡng leo thang PROPOSED: 0).<br><button class="btn" onclick="homeDetail('cc07')">Chi tiết CC-07</button> <button class="btn" onclick="homeDetail('sw014')">Chi tiết SW-014</button> <button class="btn" onclick="homeDetail('trir')">Chi tiết TRIR</button> <button class="btn" onclick="homeDetail('ncr')">Chi tiết NCR quá hạn</button></div>
<div class="kpis">
<div class="kpi"><div class="v">45</div><div class="l">Nhà thầu (5 EPC + 40 NTP)</div><div class="s">{LC_LINE}</div></div>
<div class="kpi"><div class="v">3.000</div><div class="l">Lao động cao điểm (GIẢ ĐỊNH)</div><div class="s">Hiện diện 2.987 · Đã induction 2.961 (99,1%)</div></div>
<div class="kpi"><div class="v red">0,25</div><div class="l">TRIR YTD (FAT 0 · LTI 2 · MTC 3 · RWDC 1)</div><div class="s">Mục tiêu 0,18 — PROPOSED, chờ phê duyệt · 4.800.000 giờ YTD</div></div>
<div class="kpi"><div class="v">0,0833</div><div class="l">LTIR YTD</div><div class="s">Mục tiêu LTIR 0,10 — PROPOSED, chờ phê duyệt</div></div>
<div class="kpi"><div class="v amber">85 / 7</div><div class="l">PTW đang mở / quá hạn</div><div class="s">Vi phạm PTW YTD: 9 · PTW-1050 bị chặn: SWMS chưa phê duyệt</div></div>
<div class="kpi"><div class="v amber">23 / 5 / 4</div><div class="l">NCR mở / Major mở / quá hạn</div><div class="s">Minor 12 · Observation 6 · % NCR đóng đúng hạn 76%</div></div>
<div class="kpi"><div class="v red">1</div><div class="l">Stop Work đang dừng (SW-014)</div><div class="s">EPC-02 · Z2 · LOTO điện tạm · Chỉ A1/A2 được gỡ</div></div>
<div class="kpi"><div class="v red">{len(CC_BAD)}</div><div class="l">Critical Control mất hiệu lực (CC-07 + CC-10)</div><div class="s">CC-03 suy giảm · {len(CC_OK)}/12 hiệu lực</div></div>
</div>
<div class="grid2">
<div class="card"><h3>Bản đồ 5 khu vực — trạng thái theo khu (GIẢ ĐỊNH)</h3>
<div class="tblwrap"><table><tr><th>Khu</th><th>Tên khu</th><th>Nhà thầu</th><th>Lao động</th><th>PTW mở</th><th>Quá hạn</th><th>NCR mở</th></tr>
{zone_tbl}</table></div>
<p class="small">Sơ đồ mặt bằng chi tiết (vị trí từng khu, ranh giới SIMOPS) là bản vẽ CAD — wireframe chỉ mô hình bảng trạng thái theo khu.</p></div>
<div class="card"><h3>KPI dẫn đầu — quá trình bảo đảm (GIẢ ĐỊNH)</h3>
<table>
<tr><th>KPI</th><th>Thực tế</th><th>Ngưỡng đạt</th><th>Trạng thái</th></tr>
<tr><td>% Verification hoàn thành theo kế hoạch</td><td>87,5%</td><td>90% — PROPOSED</td><td><span class="bd warn">DƯỚI NGƯỠNG</span></td></tr>
<tr><td>% Monitoring mẫu đã thực hiện</td><td>82,0%</td><td>90% — PROPOSED</td><td><span class="bd warn">DƯỚI NGƯỠNG</span></td></tr>
<tr><td>% START đúng hạn</td><td>91,0%</td><td>95% — PROPOSED</td><td><span class="bd warn">DƯỚI NGƯỠNG</span></td></tr>
<tr><td>Điểm chất lượng JSA (0–100)</td><td>78</td><td>80 — PROPOSED</td><td><span class="bd warn">DƯỚI NGƯỠNG</span></td></tr>
<tr><td>Suýt xảy ra đã báo cáo YTD</td><td>47</td><td>—</td><td><span class="bd ok">ĐANG BÁO CÁO</span></td></tr>
<tr><td>% Audit finding đóng đúng hạn</td><td>71,0%</td><td>90% — PROPOSED</td><td><span class="bd bad">THẤP</span></td></tr>
<tr><td>% Chứng chỉ còn hiệu lực</td><td>96,4%</td><td>100% — PROPOSED</td><td><span class="bd warn">DƯỚI NGƯỠNG</span></td></tr>
<tr><td>Sơ cứu YTD / tháng này · TNGT YTD · Khiếu nại YTD</td><td>58 / 14 · 3 · 6</td><td>—</td><td><span class="bd mut">THEO DÕI</span></td></tr>
</table></div>
</div>
<div class="grid2">
<div class="card"><h3>Quyết định đang chờ (A1 / A2) — có hạn xử lý</h3>
<ul class="tight">
<li><b>A1:</b> Ngoại lệ Do Not Use — NTP-31 (tiền kiểm Không đạt 58 + Contractual Status Do Not Use) · cấp có thẩm quyền hợp đồng/GĐDA quyết (A6 đánh giá, A1 cho ý kiến HSE — Q3), bằng văn bản.</li>
<li><b>A1:</b> Rà soát Stop Work SW-014 quá 24h/lần (mở từ 10/12 10:30) — gia hạn / đình chỉ phạm vi / leo thang.</li>
<li><b>A2:</b> Điều tra INC-038 (RWDC, 02/12) và INC-040 (MTC, 06/12) — báo cáo cuối hạn 20 ngày (0120 §6).</li>
<li><b>A2:</b> Quyết cho phép làm việc — NTP-33 / NTP-34 (Đang huy động, Stage-Gate “Chưa đủ điều kiện”).</li>
<li><b>A1:</b> Phê duyệt ngoại lệ Stage-Gate “Đạt có điều kiện” (nếu có) — chỉ A1, theo P-A sửa đổi (Q3 đã chốt: A1 chỉ cho phép có điều kiện với mục không trọng yếu, khắc phục được sau).</li>
</ul>
<button class="btn">Mở My Work Dashboard →</button></div>
<div class="card"><h3>Workload Ban HSSE V4-A — sau công cụ (file 12, ASSUMPTION)</h3>
<table><tr><th>Vai trò</th><th>Trước</th><th>Sau công cụ</th><th>Ghi chú</th></tr>
<tr><td>A1 Trưởng ban</td><td>48%</td><td>45%</td><td>Tải quyết định</td></tr>
<tr><td>A2 Phó ban</td><td>89%</td><td>82%</td><td>Vẫn cao — đệm 8 giờ</td></tr>
<tr><td>A4 Control of Work</td><td>92%</td><td>76%</td><td>Giảm rõ nhất nhóm điều phối</td></tr>
<tr><td>A6 System &amp; Assurance</td><td>84%</td><td>69%</td><td>—</td></tr>
<tr><td>A9 Đào tạo</td><td>88%</td><td>66%</td><td>—</td></tr>
<tr><td>A10 Hồ sơ &amp; Dữ liệu</td><td>97%</td><td>55%</td><td>Nút thắt được gỡ (có điều kiện)</td></tr>
<tr><td>B1/B2/B3 hiện trường (nhóm)</td><td>~99%</td><td>~94%</td><td>Không còn dư — phát sinh lấy từ tư vấn/dời việc</td></tr>
</table>
<p class="small">Stress test S2 (thiếu người hiện trường: 148,8% → 141,0%) KHÔNG được công cụ giải quyết — xem file 12 §5.2.</p></div>
</div>
</div>
{HOME_OTHER_PANES}
{note('FR-1.1 → FR-1.7 (dashboard điều hành, quyết định chờ, cảnh báo đỏ, workload, xem tổng hợp cho GĐDA). Trang chủ V1.1: 4 persona theo prototype V6.0 + drill-down/tab/master-detail/panel — nội dung dashboard gốc giữ nguyên trong nhóm Trưởng ban/Quản lý.', 'A1, A2; A10 vận hành dữ liệu')}
</section>
"""

# ---------- S2 Passport ----------
opts = '\n'.join(f"<option value=\"{x['id']}\" {'selected' if x['id']=='EPC-02' else ''}>{x['id']} — {esc(x['name'])}</option>" for x in sorted(C, key=lambda x: x['id']))
S2 = f"""
<section class="screen" id="s2">
<h2>2 · Contractor Digital Passport 360°</h2>
<p class="sub">Một hồ sơ duy nhất cho mỗi nhà thầu — vòng đời, Mode, liên hệ, nhân sự HSE, tài liệu, lịch sử · GIẢ ĐỊNH</p>
<div class="card"><h3>Chọn nhà thầu</h3>
<label for="ppSel">Nhà thầu (45 nhà thầu — chọn để xem hồ sơ 360°)</label>
<select id="ppSel" onchange="showPassport(this.value)">{opts}</select>
<p class="small">Mặc định hiển thị EPC-02 (nhà thầu có nhiều cờ nhất trong dữ liệu mẫu). EPC chỉ xem được hồ sơ của chính mình — xem màn hình 14 (Contractor Portal).</p></div>
<div id="ppDetail"></div>
<div class="card"><h3>Lịch sử EPC-02 — dòng thời gian (GIẢ ĐỊNH, lấy từ dữ liệu mẫu)</h3>
<ul class="tight">
<li>08/2026 — HSSE Plan Rev.3 phê duyệt (DOC-001) · Bridging Document Rev.2 ký (DOC-006) · Bảo hiểm phê duyệt, hiệu lực tới 31/12/2026 (DOC-002).</li>
<li>14/09/2026 — INC-021 (LTI, ngã giàn giáo 2,4m) · CAPA-087 đang thực hiện, hạn 20/12/2026.</li>
<li>19/11/2026 — INC-034 (MTC, bỏng nhẹ do tia lửa hàn) — đã đóng.</li>
<li>20/11/2026 — NCR-112 (Major, SWMS cẩu lớn không cập nhật) — <b>Quá hạn 7 ngày</b> · CAPA-082 quá hạn 04/12/2026.</li>
<li>27/11/2026 — DA-022: sa thải ngay 01 thợ điện (23 lỗi nghiêm trọng — tháo thẻ lockout không phép, 0230 Phụ lục 1).</li>
<li>08/12/2026 — MOC-009 đề xuất: thay HSSE Manager EPC-02 — <b>Đang đánh giá</b> (chưa phê duyệt thì nhân sự chủ chốt không được đổi).</li>
<li>10/12/2026 — CC-07 mất hiệu lực · NCR-118 (Major) mở · SW-014 dừng việc (B1, 10:30) · INC-042 suýt xảy ra (rò rỉ khí gas nhỏ) đang điều tra.</li>
<li>Tháng T18 — Scorecard 4 đầu ra (file 09 §3.3): Performance Rating <b>C 62,5</b> (nhóm 0/100/75/75/100, trọng số 30/25/15/15/15) · Critical Control Status: hiệu lực 4, mất hiệu lực [CC-07] · Operating Eligibility: <b>Tạm dừng có điều kiện</b> (điện tạm Z2 — SW-014) · Contractual Status: Bình thường + yêu cầu HSEIP (hạng C 1 kỳ) · TRIR 0,34 / LTIR 0,17 / 1.176.471 giờ.</li>
</ul></div>
{note('FR-2.1 → FR-2.7 (hồ sơ 360°, cây thầu phụ, lịch sử, cảnh báo hết hạn, xuất báo cáo).', 'A6 (sở hữu hồ sơ), A2, A10; EPC cập nhật hồ sơ của mình qua Portal')}
</section>
"""

# ---------- S3 Prequalification ----------
CRIT = [
 ("1","Hệ thống quản lý HSE (HSE-MS) & cam kết lãnh đạo","Cao","A–D (10/6/3/0)"),
 ("2","Hồ sơ an toàn quá khứ (TRIR/LTIR, FAT, vi phạm)","Cao","A–D (10/6/3/0)"),
 ("3","Nhân sự HSE chủ chốt & năng lực (tỉ lệ 1:50)","Cao","A–D (10/6/3/0)"),
 ("4","Đào tạo & chứng chỉ năng lực","Trung bình","A–D (10/6/3/0)"),
 ("5","Quy trình làm việc nguy hiểm (PTW, LOTO, không gian hạn chế)","Cao","A–D (10/6/3/0)"),
 ("6","Quản lý nhà thầu phụ (khai báo, từ chối vì HSE)","Trung bình","A–D (10/6/3/0)"),
 ("7","Thiết bị, kiểm định & bảo trì","Trung bình","A–D (10/6/3/0)"),
 ("8","Ứng phó sự cố & y tế (sơ cứu 1:50, diễn tập)","Trung bình","A–D (10/6/3/0)"),
 ("9","Môi trường & quản lý chất thải","Trung bình","A–D (10/6/3/0)"),
 ("10","Hồ sơ pháp lý, bảo hiểm & tuân thủ","Cao","A–D (10/6/3/0)"),
]
crit_rows = '\n'.join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a,b,c,d in CRIT)
pq_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if x['id']=='EPC-02' else ''}><td><b>{x['id']}</b></td><td>{esc(x['name'])}</td>"
    f"<td>{x['prequalification']['score']}</td><td>{pq_badge(x['prequalification']['status'])}</td>"
    f"<td>{'HSEIP — phải đóng đủ điều kiện trước khi xét thầu tiếp (hạn tối đa 90 ngày — PROPOSED)' if 'có điều kiện' in x['prequalification']['status'] else ('—' if x['prequalification']['status']=='Đạt' else ('Phải tái thẩm định trước khi tiếp tục (tiền kiểm hết hạn)' if x['prequalification']['status']=='Hết hạn' else 'Không được mời thầu mới; phản hồi lý do cho nhà thầu (IOGP 423 GĐ2)'))}</td>"
    f"<td>{'A6 chấm · A1 quyết' if x['prequalification']['status']!='Đạt' else 'A6'}</td></tr>"
    for x in sorted(VIEW, key=lambda x: x['id']))  # VIEW: prequalification dẫn xuất từ prequalifications[] (V1.1 wave 2)
S3 = f"""
<section class="screen" id="s3">
<h2>3 · Prequalification, Tender Assessment &amp; Contractual Obligations</h2>
<p class="sub">HSE là điều kiện loại (gate) trong đấu thầu — không phải “điểm cộng” · Bộ tiêu chí Q2 đã chốt khung 5 thành phần (tiêu chí bắt buộc/điều kiện loại trừ PENDING PROJECT APPROVAL) · GIẢ ĐỊNH</p>
<div class="alert amber"><b>⚠ BỘ TIÊU CHÍ CHƯA ĐƯỢC PHÊ DUYỆT (Q2):</b> Mẫu 423-01 dưới đây là dự thảo (10 yếu tố IOGP 510, thang A–D 10/6/3/0, trọng số Cao nhân đôi — nguồn thứ cấp, CHƯA đối chiếu bản chính thức).
Q2 đã chốt khung 5 thành phần; tiêu chí bắt buộc/điều kiện loại trừ vẫn PENDING PROJECT APPROVAL — cho tới khi chốt, hệ thống <b>chỉ cho phép nhập tiêu chí ở trạng thái PROPOSED và không dùng để chặn hay loại nhà thầu</b> (FR-3.1). Điểm tiền kiểm trong bảng kết quả là GIẢ ĐỊNH từ file mẫu.</div>
<div class="card"><h3>Bảng chấm điểm 423-01 — dự thảo (PROPOSED, chờ Q2)</h3>
<div class="tblwrap"><table><tr><th>#</th><th>Yếu tố năng lực HSE (IOGP 510)</th><th>Trọng số</th><th>Thang điểm</th></tr>
{crit_rows}</table></div>
<p class="small">Quy tắc đề xuất (Q2): điểm 0 ở bất kỳ mục nào = Không đạt · Trọng số “Cao” nhân đôi · Hiệu lực kết quả tiền kiểm 24 tháng (PROPOSED).</p>
<button class="btn">Chấm điểm nhà thầu mới</button> <button class="btn ghost">Xem Requirement Register (màn hình 10)</button></div>
<div class="card"><h3>Kết quả tiền kiểm — 45 nhà thầu (GIẢ ĐỊNH)</h3>
<p class="small">Đạt: 37 · Đạt có điều kiện (HSEIP): 5 · Không đạt: 2 · Hết hạn: 1</p>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Điểm</th><th>Trạng thái</th><th>HSEIP / hệ quả</th><th>Người quyết</th></tr>
{pq_rows}</table></div></div>
<div class="card"><h3>Nghĩa vụ hợp đồng (HSE Plan = một phần hợp đồng)</h3>
<ul class="tight">
<li>HSE Plan đã thống nhất + Bridging Document kèm phiên bản, ngày phê duyệt, người phê duyệt — mọi thay đổi sau đó qua MoC (màn hình 12).</li>
<li>Điều khoản HSE theo dõi (không soạn thảo hợp đồng tại đây): phần việc không được thầu phụ · nghĩa vụ khai báo mọi nhà thầu phụ · quyền từ chối thầu phụ vì lý do HSE · quyền đình chỉ/chấm dứt · KPI an toàn trong hợp đồng cho hoạt động hậu quả cao.</li>
<li>Nhà thầu “Không đạt” (NTP-31, NTP-38) không vào danh sách mời thầu mới; nhà thầu “Hết hạn” (NTP-27) phải tái thẩm định trước khi tiếp tục.</li>
</ul></div>
{note('FR-3.1 → FR-3.9 (tiêu chí + thang điểm, bảng hỏi 10 yếu tố, trạng thái Đạt / Đạt có điều kiện / Không đạt, phản hồi nhà thầu, danh sách đủ điều kiện).', 'A6 (chủ trì đánh giá), A1 (quyết loại / Đạt có điều kiện)')}
</section>
"""

# ---------- S4 Stage-gate ----------
R_ITEMS = [
 ("R1","HSSE Plan + Policy đã phê duyệt (nộp trong 30 ngày sau trao thầu — 0250 §8.7)","A6 nội dung + A10 hồ sơ", True),
 ("R2","Sơ đồ tổ chức HSSE đã phê duyệt + niêm yết công khai (0250 §8.1)","A2", True),
 ("R3","SWMS đã phê duyệt (≥7 ngày trước làm việc — 0250 §8.3)","EPC phê duyệt (SWMS_APPROVER = EPC_Mode2 — Q11 đã chốt)", True),
 ("R4","JSA đã rà soát (luồng 8 bước 0100 §7)","B-khu vực", True),
 ("R5","Bảo hiểm: bồi thường lao động, y tế gồm sơ tán khẩn cấp, xe/cơ giới/bên thứ ba (0250 §5.8)","A10 hồ sơ + A1 xác nhận", True),
 ("R6","Nhân sự HSE chủ chốt đã xác minh đúng cam kết thầu — tỉ lệ 1:50/ca (0250 §5.6)","A2 + A9", True),
 ("R7","Induction + thẻ ID: 100% nhân sự đã induction; danh sách + ảnh nộp 7 ngày trước (0210 §2, 0250 §8.2)","A9 + SEC", True),
 ("R8","Thiết bị đã đăng ký + hồ sơ kiểm tra/bảo trì; thẻ kiểm tra dụng cụ cầm tay hằng quý (0250 §13)","B-khu vực", True),
 ("R9","Pre-mobilisation audit đã thực hiện + finding nghiêm trọng đã đóng (IOGP 423 §4.2)","A6", True),
 ("R10","Readiness review đã thực hiện (IOGP 423 §4.6; 0250 §5.5)","A2 chủ trì + A1 phê duyệt", True),
 ("R11","Lịch nhân lực ≥2 tháng trước huy động, cập nhật hằng tháng (0250 §6)","A10", True),
 ("R12","HSEIP (nếu tiền kiểm “Đạt có điều kiện”) đã đóng đủ điều kiện","A6", True),
 ("R13","Khai báo nhà thầu phụ đầy đủ (tên, phạm vi, HSE plan đã chấp nhận) — PROPOSED, G9","A6", False),
 ("R14","Bridging document đã ký (nối HSE-MS EPC với HSE-MS CĐT) — PROPOSED, G3","A6 soạn + A1 phê duyệt", False),
]
def gate_table(selected, states):
    rows = []
    for code, name, who, hard in R_ITEMS:
        st = states.get(code, 'Đủ')
        b = {'Đủ':'ok','Thiếu':'bad','Đang thực hiện':'warn'}.get(st, 'mut')
        rows.append(f"<tr><td><b>{code}</b></td><td>{name}</td><td>{who}</td>"
                    f"<td><span class='bd {b}'>{st}</span>{' <span class=tag>KHÓA CỨNG TUYỆT ĐỐI</span>' if hard and code in ('R1','R3','R6','R7','R12') else ''}</td>"
                    f"<td>Bằng chứng đính kèm (bắt buộc — không tick miệng)</td></tr>")
    return '\n'.join(rows)
# EPC-02: conditional gate — R12 in progress; NTP-33: not eligible — R1/R3/R9/R10 missing
gate_epc02 = gate_table('EPC-02', {'R12':'Đang thực hiện'})
gate_ntp33 = gate_table('NTP-33', {'R1':'Thiếu','R3':'Thiếu','R9':'Thiếu','R10':'Thiếu','R12':'Đủ'})
S4 = f"""
<section class="screen" id="s4">
<h2>4 · Mobilization &amp; Readiness Stage-Gate</h2>
<p class="sub">Cổng kiểm soát duy nhất trước khi làm việc — khóa cứng, không đủ thì không vào công trường · GIẢ ĐỊNH</p>
<div class="alert amber"><b>⚠ AI BẤM “CHO PHÉP LÀM VIỆC” — P-A SỬA ĐỔI (Q3 ĐÃ CHỐT):</b> A2 quyết trường hợp thông thường (“Đủ điều kiện”); A1 chỉ cho phép có điều kiện với mục không trọng yếu, khắc phục được sau.
App lưu người bấm là tham số <code>GATE_APPROVER</code> — đổi tham số không đổi code workflow.
<b>5 mục KHÔNG BAO GIỜ được “có điều kiện”:</b> R1 (HSSE Plan), R3 (SWMS), R6 (nhân sự HSE 1:50), R7 (induction/thẻ ID), R12 (HSEIP).</div>
<div class="roletabs">
<button class="active" onclick="gateTab('g-epc02',this)">EPC-02 — Đạt có điều kiện</button>
<button onclick="gateTab('g-ntp33',this)">NTP-33 — Chưa đủ điều kiện (khóa cứng)</button>
</div>
<div class="rolepane active" id="g-epc02">
<div class="card"><h3>EPC-02 — Bồn chứa LNG &amp; Tái hóa khí · Z2 · Stage-Gate: <span class="bd warn">Đạt có điều kiện</span></h3>
<p class="small">Tiền kiểm: Đạt có điều kiện (74 điểm, HSEIP) · 13/14 mục đủ — R12 (HSEIP) đang thực hiện, hạn tối đa 90 ngày (PROPOSED). Quá deadline chưa đóng → tự động về “Chưa đủ điều kiện” + Stop Work phạm vi liên quan.</p>
<div class="tblwrap"><table><tr><th>Mục</th><th>Checklist R1–R14 (bằng chứng bắt buộc)</th><th>Người xác minh</th><th>Trạng thái</th><th>Bằng chứng</th></tr>
{gate_epc02}</table></div>
<button class="btn" onclick="alert('Wireframe: nút chỉ mở với vai trò A1 (Đạt có điều kiện — P-A). Quyết định ghi: người quyết, thời gian, điều kiện kèm theo, hạn khắc phục.')">✓ Cho phép làm việc (có điều kiện) — chỉ A1</button>
<button class="btn danger">Từ chối — chỉ A1</button>
<p class="small">Mọi lần “cho phép làm việc” đều ghi AuditTrailEntry (ai bấm, lúc nào, checklist đính kèm, phương án Q3 đang áp dụng). Không ai được sửa/xóa AuditTrail — kể cả A1.</p></div>
</div>
<div class="rolepane" id="g-ntp33">
<div class="card"><h3>NTP-33 — Cây xanh &amp; Cảnh quan · Z5 · Stage-Gate: <span class="bd warn">Chưa đủ điều kiện</span></h3>
<p class="small">Đang huy động · Tiền kiểm Đạt (78 điểm) · 4/14 mục thiếu — trong đó R1 và R3 là khóa cứng tuyệt đối.</p>
<div class="tblwrap"><table><tr><th>Mục</th><th>Checklist R1–R14 (bằng chứng bắt buộc)</th><th>Người xác minh</th><th>Trạng thái</th><th>Bằng chứng</th></tr>
{gate_ntp33}</table></div>
<button class="btn dis" disabled>🔒 Cho phép làm việc — BỊ KHÓA (thiếu R1, R3, R9, R10)</button>
<p class="small">Hệ thống chặn thao tác tiếp theo cho tới khi bằng chứng bắt buộc được đính kèm và người có quyền xác nhận. Khóa cứng chỉ mở bằng bằng chứng, không mở bằng lời hứa (file 06 §0.2). Trạng thái từng mục R ở đây là <b>ví dụ minh họa wireframe</b> — trạng thái thật do dữ liệu huy động quyết định, chưa có trong file mẫu.</p></div>
</div>
{note('FR-4.1 → FR-4.6 (checklist R1–R14, khóa cứng, quyết cho phép làm việc, nhắc hạn 30 ngày / 7 ngày, nhân sự mới <6 tháng).', 'A2 (thông thường), A1 (có điều kiện / ngoại lệ / từ chối); A4, A9, A10 xác minh từng mục')}
</section>
"""

# ---------- S5 CoW / PTW / SIMOPS ----------
ptw_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if p['status']=='Quá hạn' else (' class=\"hl2\"' if p['id']=='PTW-1050' else '')}>"
    f"<td><b>{p['id']}</b></td><td>{p['contractor']}</td><td>{p['zone']}</td><td>{esc(p['type'])}</td>"
    f"<td>{st_badge(p['status'])}</td><td>{p['swmsId']}<br>{'SWMS đã phê duyệt' if p['swmsApproved'] else '<span class=bd bad>SWMS CHƯA PHÊ DUYỆT — CHẶN CẤP PTW</span>'}</td>"
    f"<td>{p['issued'] or '—'} → {p['expiry'] or '—'}</td></tr>"
    for p in D['ptws'])
S5 = f"""
<section class="screen" id="s5">
<h2>5 · Control of Work, PTW, SIMOPS &amp; Interface Management</h2>
<p class="sub">Chủ đầu tư KIỂM CHỨNG hệ thống cấp phép — KHÔNG cấp PTW thường quy thay EPC (BRS X1) · GIẢ ĐỊNH</p>
<div class="alert red"><b>🔴 7 PTW QUÁ HẠN</b> (trên 85 đang mở — 8,2%, vượt ngưỡng cảnh báo PROPOSED 5%): PTW-1043, PTW-1044, PTW-1045, PTW-1046, PTW-1047, PTW-1048, PTW-TX-017.
<b>PTW-1050 (EPC-02, hàn cắt) bị chặn:</b> SWMS-EPC02-141 chưa phê duyệt — hệ thống PHẢI chặn cấp PTW (quy tắc khóa cứng). Vi phạm PTW YTD: 9.</div>
<div class="kpis">
<div class="kpi"><div class="v">85</div><div class="l">PTW đang mở</div><div class="s">Tổng từ bảng nhà thầu: khớp 85</div></div>
<div class="kpi"><div class="v red">7</div><div class="l">PTW quá hạn</div><div class="s">EPC-02: 3 · EPC-03: 2 · EPC-01: 1 · NTP-02: 1 — theo bảng nhà thầu (tổng 7)</div></div>
<div class="kpi"><div class="v">9</div><div class="l">Vi phạm PTW YTD</div><div class="s">Theo dõi hiệu quả hệ thống cấp phép</div></div>
<div class="kpi"><div class="v">1</div><div class="l">PTW bị chặn (PTW-1050)</div><div class="s">SWMS chưa phê duyệt</div></div>
</div>
<div class="card"><h3>Danh sách PTW — trạng thái kiểm chứng phía chủ đầu tư (10 PTW mẫu chi tiết)</h3>
<div class="tblwrap"><table><tr><th>Mã PTW</th><th>Nhà thầu</th><th>Khu</th><th>Loại công việc</th><th>Trạng thái</th><th>SWMS</th><th>Cấp / hết hạn</th></tr>
{ptw_rows}</table></div>
<p class="small">Trạng thái chuẩn (file 06 §0.4): Dự thảo / Đã cấp / Đang thực hiện / Quá hạn / Đóng / Vi phạm — đây là trạng thái <b>kiểm chứng</b> phía CĐT đối với giấy phép do EPC cấp theo hệ thống PTW đã được CĐT phê duyệt. Quy trình PTW chi tiết S-000-1654-0200V <b>không có trong 59 tài liệu</b> — thiết kế không bịa nội dung 0200V.</p></div>
<div class="grid2">
<div class="card"><h3>Họp SIMOPS hằng ngày — 07:00 (A4 chủ trì)</h3>
<ul class="tight">
<li><b>Hôm nay:</b> cẩu lớn 250T Z2 (NTP-02, CC-04) × thử áp Z2 (EPC-02) × làm việc trên cao Z3 (EPC-03) — 3 việc rủi ro cao trùng khung giờ.</li>
<li><b>Quy tắc:</b> việc trọng yếu không có người chứng kiến thì <b>dời lịch</b> (kiểm soát bằng lịch, không bằng thêm người — B1/B2/B3 đã ~99% tải).</li>
<li><b>Tham dự:</b> A4 + B1 (Z2) + B2 (Z3) + B3 (Z1) + PTW Coordinator các EPC liên quan.</li>
<li><b>Biên bản:</b> việc nào làm / việc nào dời + lý do — lưu AuditTrail.</li>
</ul>
<button class="btn">Mở biên bản SIMOPS hôm nay</button></div>
<div class="card"><h3>Interface Register — sổ đăng ký giao diện nhà thầu</h3>
<table><tr><th>#</th><th>Giao diện</th><th>Nhà thầu liên quan</th><th>Trạng thái</th></tr>
<tr><td>IF-01</td><td>Giao lộ Z2/Z3 — xe cẩu × xe vận chuyển nội bộ</td><td>EPC-02 × EPC-04</td><td><span class="bd warn">Đang theo dõi</span></td></tr>
<tr><td>IF-02</td><td>Cô lập năng lượng chung — điện tạm Z2 (liên quan CC-07)</td><td>EPC-02 × NTP-02</td><td><span class="bd bad">XUNG ĐỘT — SW-014</span></td></tr>
<tr><td>IF-03</td><td>Bàn giao khu vực — custody transfer (NSRP-0001 §11.2)</td><td>EPC-01 → EPC-02 (Z1→Z2)</td><td><span class="bd ok">Đã bàn giao</span></td></tr>
<tr><td>IF-04</td><td>Công việc trên mặt nước Z1 × vận chuyển biển</td><td>EPC-01 × NTP-31</td><td><span class="bd mut">Tạm ngưng — NTP-31 đã đóng HĐ</span></td></tr>
</table>
<p class="small">Các mục IF là cấu trúc wireframe minh họa luồng quản lý giao diện (G8); chỉ IF-02 gắn dữ kiện thật từ file mẫu (CC-07 / SW-014).</p></div>
</div>
{note('FR-5.x (theo dõi hiệu quả hệ thống PTW, SIMOPS hằng ngày, interface register, bàn giao khu vực). A4 kiểm chứng hệ thống, KHÔNG ký giấy phép thường quy thay EPC.', 'A4 (chủ trì SIMOPS, kiểm chứng PTW, giao diện); B1/B2/B3 chứng kiến tại khu; A2 quyết giấy phép rủi ro cao / dời việc')}
</section>
"""

# ---------- S6 Critical controls ----------
cc_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if cc['id']=='CC-07' else (' class=\"hl2\"' if cc['status'].startswith('Suy') else '')}>"
    f"<td><b>{cc['id']}</b></td><td>{esc(cc['name'])}</td><td>{cc['contractor']}</td><td>{cc['zone']}</td>"
    f"<td>{st_badge(cc['status'])}</td><td>{cc['lastVerified']} · {cc['verifiedBy']}</td>"
    f"<td>{esc(cc.get('evidence','—'))}</td></tr>"
    for cc in D['criticalControls'])
S6 = f"""
<section class="screen" id="s6">
<h2>6 · Critical Risk &amp; Critical Control Verification</h2>
<p class="sub">Hiệu lực của TỪNG biện pháp kiểm soát trọng yếu — một biện pháp mất hiệu lực thì báo ngay, dù KPI tổng thể vẫn đẹp (P7/P8) · GIẢ ĐỊNH</p>
<div class="alert red"><b>🔴 CC-07 MẤT HIỆU LỰC — Cô lập năng lượng (LOTO), hệ thống điện tạm Z2 (EPC-02)</b><br>
Bằng chứng (kiểm tra lấy mẫu 10/12, B1): 2/5 khóa LOTO không có thẻ, 01 mạch chưa cô lập nhưng đã cấp PTW điện — vi phạm kiểm soát trọng yếu.<br>
Hệ quả (4 đầu ra, file 09 §3.3): Performance Rating C 62,5 · Critical Control Status: mất hiệu lực [CC-07] · Operating Eligibility: Tạm dừng có điều kiện (điện tạm Z2 — SW-014) · NCR-118 (Major) mở · Stop Work SW-014 đang dừng.
Trạng thái trở lại bình thường chỉ khi CC-07 được xác minh lại “Hiệu lực” (B1/B2/B3 + A6 xác nhận) và Operating Eligibility được xét lại.</div>
<div class="kpis">
<div class="kpi"><div class="v">12</div><div class="l">Critical Control theo dõi</div><div class="s">{len(CC_OK)} hiệu lực · {len(CC_BAD)} mất hiệu lực · {len(CC_DEG)} suy giảm</div></div>
<div class="kpi"><div class="v red">{len(CC_BAD)}</div><div class="l">Mất hiệu lực (CC-07 + CC-10)</div><div class="s">EPC-02 · Z2 · từ 10/12/2026 · EPC-03 · Z3 · từ 09/12/2026 — dừng hàn cắt Z3</div></div>
<div class="kpi"><div class="v amber">{len(CC_DEG)}</div><div class="l">Suy giảm, cần theo dõi (CC-03)</div><div class="s">Hệ thống chống rơi Z3: dây cứu sinh dự phòng mòn — biện pháp bù trừ đang hiệu lực, tối đa 7 ngày</div></div>
<div class="kpi"><div class="v green">{len(CC_OK)}</div><div class="l">Hiệu lực</div><div class="s">Kiểm chứng lần cuối 04–10/12/2026</div></div>
</div>
<div class="card"><h3>Danh sách Critical Control theo trạng thái hiệu lực</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Biện pháp kiểm soát trọng yếu</th><th>Nhà thầu</th><th>Khu</th><th>Trạng thái</th><th>Kiểm chứng lần cuối</th><th>Bằng chứng / ghi chú</th></tr>
{cc_rows}</table></div></div>
<div class="card"><h3>Rủi ro trọng yếu LNG &amp; thi công (khung theo dõi)</h3>
<p class="small">LNG: BOG · rollover · RPT · lạnh sâu · PSSR từng gói (GĐ3 cao điểm) · HAZOP/QRA/SIL close-out (A3).
Thi công: làm việc trên cao · nâng hạ · không gian hạn chế · điện · đào sâu · công việc nóng.
Bộ quy tắc sinh mạng tối thiểu (10–12 quy tắc, từ 23 lỗi nghiêm trọng NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules Shell/IOGP) — <b>PROPOSED, chờ Q7 duyệt</b>.</p>
<button class="btn">Ghi nhận kiểm chứng CC-07 lại (B1/B2/B3 + A6 xác nhận)</button></div>
{note('FR-6.x (danh mục kiểm soát trọng yếu, trạng thái hiệu lực riêng từng biện pháp, cảnh báo mất hiệu lực, HAZOP/QRA/SIL close-out, PSSR).', 'A3 (an toàn quy trình); B1/B2/B3 (kiểm chứng hiện trường); A6 (theo dõi hệ thống)')}
</section>
"""

# ---------- S7 Verification 3 layers ----------
S7 = f"""
<section class="screen" id="s7">
<h2>7 · Verification, Monitoring, Inspection &amp; Audit — 3 lớp phân biệt rõ</h2>
<p class="sub">IOGP 423 §6.2 — không lớp nào lặp lại việc của lớp khác · GIẢ ĐỊNH</p>
<div class="grid3">
<div class="card"><h3>Lớp 1 — VERIFICATION (EPC tự xác minh)</h3>
<p><b>Ai làm:</b> EPC (R) theo Verification Plan của chính mình — đây là dòng duy nhất A = EPC (file 07, dòng 6.33).</p>
<p><b>Nội dung:</b> tần suất theo rủi ro, tên/chức danh người kiểm tra, xử lý không phù hợp.</p>
<p><b>CĐT làm gì:</b> chỉ rà soát plan (C) — không viết plan thay nhà thầu, không làm thay verification.</p>
<div class="kpi"><div class="v amber">87,5%</div><div class="l">% Verification hoàn thành theo kế hoạch (KPI-D1)</div><div class="s">Ngưỡng đạt 90% — PROPOSED · Dưới ngưỡng</div></div></div>
<div class="card"><h3>Lớp 2 — MONITORING (CĐT kiểm tra theo mẫu, theo rủi ro)</h3>
<p><b>Ai làm:</b> B1/B2/B3 hiện trường; A6 sở hữu kế hoạch monitoring; A2 rà soát plan.</p>
<p><b>Nội dung:</b> kiểm tra theo mẫu, dồn về nơi có việc trọng yếu (G-T5); tuần tra, kiểm tra chuyên đề (giàn giáo LNG-0400, rào chắn LNG-0405, dụng cụ LNG-0410, thiết bị LNG-0425, bình khí LNG-0550, vật liệu nguy hiểm LNG-0450).</p>
<p><b>Không làm:</b> không lặp lại verification của EPC.</p>
<div class="kpi"><div class="v amber">82,0%</div><div class="l">% Monitoring mẫu đã thực hiện (KPI-D2)</div><div class="s">Ngưỡng đạt 90% — PROPOSED · Dưới ngưỡng</div></div></div>
<div class="card"><h3>Lớp 3 — AUDIT (độc lập, ngẫu nhiên)</h3>
<p><b>Ai làm:</b> A6 sở hữu; tư vấn audit độc lập hằng năm (TVĐL); A2 tham gia audit EPC.</p>
<p><b>Nội dung:</b> audit EPC hằng tháng (kiểm tra theo mẫu) + audit độc lập hằng năm — PROPOSED (Q6).</p>
<p><b>Ranh giới:</b> A6 không tự audit quy trình do chính mình xây (cross-audit).</p>
<div class="kpi"><div class="v red">71,0%</div><div class="l">% Audit finding đóng đúng hạn (KPI-D7)</div><div class="s">Ngưỡng đạt 90% — PROPOSED · Thấp</div></div></div>
</div>
<div class="card"><h3>Lịch kiểm tra theo rủi ro — tuần này (minh họa cấu trúc; lịch thật do A6 + B1/B2/B3 lập)</h3>
<div class="tblwrap"><table><tr><th>Ngày</th><th>Hoạt động</th><th>Khu</th><th>Lớp</th><th>Người thực hiện</th><th>Liên quan</th></tr>
<tr><td>11/12</td><td>Kiểm chứng lại CC-07 (LOTO điện tạm) sau khắc phục</td><td>Z2</td><td>Monitoring</td><td>B1 + A6 xác nhận</td><td>NCR-118 · SW-014</td></tr>
<tr><td>11/12</td><td>Lấy mẫu PTW điện — kiểm chứng cô lập</td><td>Z2</td><td>Monitoring</td><td>A4 + B1</td><td>PTW-1044 (quá hạn)</td></tr>
<tr><td>12/12</td><td>Kiểm tra chuyên đề giàn giáo (LNG-0400)</td><td>Z3</td><td>Monitoring</td><td>B2</td><td>INC-021 (ngã giàn giáo)</td></tr>
<tr><td>12/12</td><td>Audit EPC — EPC-03 (theo mẫu tháng)</td><td>Z3</td><td>Audit</td><td>A6 + A2</td><td>NCR-105 (rào chắn sinh mạng)</td></tr>
<tr><td>13/12</td><td>Kiểm tra đêm — ca đêm Z2</td><td>Z2</td><td>Monitoring</td><td>B1</td><td>—</td></tr>
</table></div>
<p class="small">Nhập liệu hiện trường bằng mobile/iPad + offline (G-T6): tuần tra, quan sát, kiểm tra chuyên đề ghi ngay tại chỗ (ảnh + vị trí + checklist), đồng bộ khi có mạng — không ghi giấy rồi về văn phòng nhập lại. Ghi nhận nhanh hơn KHÔNG có nghĩa kiểm chứng nhanh hơn — thời gian đứng xem cẩu/giàn giáo/cô lập là không đổi (file 12).</p></div>
{note('FR-7.x (kế hoạch verification của EPC, kế hoạch monitoring theo mẫu/rủi ro, audit độc lập, KPI-D1/D2/D7).', 'A6 (sở hữu assurance/audit); B1/B2/B3 (monitoring); A2 (audit EPC); EPC (verification); TVĐL (audit độc lập)')}
</section>
"""

# ---------- S8 Incident / NCR / CAPA / Stop Work ----------
inc_rows = '\n'.join(
    f"<tr><td><b>{i['id']}</b></td><td>{i['contractor']}</td><td>{i['zone']}</td><td>{esc(i['type'])}</td>"
    f"<td>{esc(i['description'])}</td><td>{i['date']}</td>"
    f"<td>Ban đầu: {i['initialNoticeHours']}h (hạn 4h)<br>Tạm thời: {i.get('interimReportDays') or '—'} ngày (hạn 5d)<br>Cuối cùng: {i.get('finalReportDays') or '—'} ngày (hạn 20d)</td>"
    f"<td>{st_badge(i['status'])}</td></tr>"
    for i in D['incidents'])
ncr_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if n['status']=='Quá hạn' else ''}><td><b>{n['id']}</b></td><td>{n['contractor']}</td>"
    f"<td>{badge(n['level'], {'Major':'bad','Minor':'warn','Observation':'mut'}[n['level']])}</td>"
    f"<td>{esc(n['title'])}</td><td>{st_badge(n['status'])}</td><td>{n['opened']} → hạn {n['dueDate']}</td>"
    f"<td>{n['daysOverdue']} ngày</td><td>{n.get('linkedCriticalControl','—')}</td></tr>"
    for n in D['ncrs'])
capa_rows = '\n'.join(
    f"<tr><td><b>{c['id']}</b></td><td>{c['linkedTo']}</td><td>{esc(c['title'])}</td>"
    f"<td>{st_badge(c['status'])}</td><td>{c['dueDate']}</td><td>{c['owner']}</td></tr>"
    for c in D['capas'])
S8 = f"""
<section class="screen" id="s8">
<h2>8 · Incident, NCR, CAPA &amp; Stop Work Management</h2>
<p class="sub">BỐN luồng tách bạch — không trộn: (i) NCR hệ thống/CAPA · (ii) vi phạm hành vi/kỷ luật · (iii) sự cố/điều tra · (iv) chế tài cấp nhà thầu · GIẢ ĐỊNH</p>
<div class="card"><h3>Mốc thời gian sự cố — NSRP-0120 §6 (VERIFIED, lấy 0120 làm chuẩn)</h3>
<div class="steps"><span class="st on">Thông báo ban đầu — 4 giờ</span><span class="arr">→</span><span class="st">Báo cáo tạm thời — 5 ngày</span><span class="arr">→</span><span class="st">Báo cáo cuối cùng — 20 ngày</span><span class="arr">→</span><span class="st">Bắt đầu khắc phục + báo cáo tiến độ — 60 ngày</span></div>
<p class="small">Mốc 24h trong 0250 §10 đã chốt theo Q12: báo cáo sơ bộ 24h nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 — TO BE CONFIRMED trước khi vận hành. Báo cáo cho bên cho vay: tạm thời 5 ngày / tiến độ 60 ngày (0120 §6).</p></div>
<div class="kpis">
<div class="kpi"><div class="v">6</div><div class="l">Sự cố ghi nhận YTD (FAT 0 · LTI 2 · MTC 3 · RWDC 1)</div><div class="s">+ 2 suýt xảy ra đang điều tra (INC-041, INC-042) · Sơ cứu YTD 58 · Suýt xảy ra YTD 47</div></div>
<div class="kpi"><div class="v amber">23</div><div class="l">NCR mở (Major 5 · Minor 12 · Observation 6)</div><div class="s">Quá hạn 4 · % NCR đóng đúng hạn 76% (ngưỡng 90% PROPOSED)</div></div>
<div class="kpi"><div class="v red">1</div><div class="l">Stop Work đang dừng (SW-014)</div><div class="s">Rà soát 24h/lần (PROPOSED) — tránh lệnh dừng “treo” vô hạn</div></div>
<div class="kpi"><div class="v">3</div><div class="l">Hành động kỷ luật mẫu (luồng riêng 0230)</div><div class="s">Trong đó 1 sa thải ngay (23 lỗi nghiêm trọng)</div></div>
</div>
<div class="card"><h3>Sự cố &amp; suýt xảy ra — 8 hồ sơ mẫu (YTD: 6 ghi nhận + 2 suýt xảy ra)</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Khu</th><th>Loại</th><th>Mô tả</th><th>Ngày</th><th>Mốc 4h / 5d / 20d</th><th>Trạng thái</th></tr>
{inc_rows}</table></div></div>
<div class="card"><h3>NCR hệ thống — 12 NCR mẫu (tổng 23 mở / 4 quá hạn)</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Mức</th><th>Tiêu đề</th><th>Trạng thái</th><th>Mở → hạn</th><th>Quá hạn</th><th>CC liên quan</th></tr>
{ncr_rows}</table></div>
<p class="small">Phân cấp Major/Minor/Observation + hạn đóng Major 30 ngày / Minor 14 ngày / Observation 30 ngày — <b>PROPOSED</b> (chưa có quy trình NCR/CAPA — khoảng trống G5). NCR Major quá hạn &gt; 0 → leo thang E3, báo A1.</p></div>
<div class="grid2">
<div class="card"><h3>CAPA — 5 hành động mẫu</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Liên kết</th><th>Hành động</th><th>Trạng thái</th><th>Hạn</th><th>Chủ sở hữu</th></tr>
{capa_rows}</table></div>
<p class="small">Trạng thái CAPA: Mở / Đang thực hiện / Chờ xác minh hiệu quả / Đóng / Quá hạn. Hạn xác minh hiệu quả sau thực hiện: 14 ngày (PROPOSED). Không đóng sự cố bằng một CAPA; không đóng NCR bằng một quyết định kỷ luật.</p></div>
<div class="card"><h3>Stop Work — sổ dừng việc</h3>
<table><tr><th>Mã</th><th>Nhà thầu / Khu</th><th>Lý do</th><th>Người dừng</th><th>Trạng thái</th><th>Gỡ bởi</th></tr>
<tr class="hl"><td><b>SW-014</b></td><td>EPC-02 / Z2</td><td>LOTO điện tạm không đầy đủ (CC-07 / NCR-118)</td><td>B1 — 10/12 10:30</td><td><span class="bd bad">Đang dừng</span></td><td>—</td></tr>
<tr><td><b>SW-011</b></td><td>EPC-03 / Z3</td><td>Rào chắn sinh mạng bị tháo không phép</td><td>B2 — 28/11 14:00</td><td><span class="bd ok">Đã gỡ</span></td><td>A2 — 29/11 09:00</td></tr>
</table>
<button class="btn danger" onclick="alert('Wireframe: chỉ A1/A2 được gỡ dừng việc. Người dừng được bảo vệ — NSRP-0250 §5.4: không phát sinh chi phí thêm cho nhà thầu chính từ việc dừng việc.')">Gỡ dừng việc SW-014 — chỉ A1/A2</button>
<p class="small">Đường đi thẳng: hiện trường → trưởng khu → A2 → A1, không qua EPC. Mọi lần dừng/gỡ đều ghi AuditTrail.</p>
<h4>Kỷ luật hành vi cá nhân — luồng RIÊNG (NSRP-0230, VERIFIED)</h4>
<table><tr><th>Mã</th><th>Nhà thầu</th><th>Mức</th><th>Lý do</th><th>Ngày</th></tr>
<tr><td>DA-031</td><td>EPC-03 (W-0001)</td><td>Cảnh cáo bằng văn bản</td><td>Không đeo dây an toàn trên 1,8m (lần 1)</td><td>03/12/2026</td></tr>
<tr><td>DA-028</td><td>NTP-07 (W-0005)</td><td>Cảnh cáo miệng + đào tạo lại</td><td>Chứng chỉ làm việc trên cao hết hạn vẫn làm việc</td><td>05/12/2026</td></tr>
<tr><td>DA-022</td><td>EPC-02 (W-0009)</td><td><b>Sa thải ngay</b></td><td>1 trong 23 lỗi nghiêm trọng — tháo thẻ lockout không phép (0230 Phụ lục 1)</td><td>27/11/2026</td></tr>
</table>
<p class="small">Thang kỷ luật 4 bậc + quy tắc 3 lần + 23 lỗi nghiêm trọng = sa thải ngay. Quyết định cuối khi bất đồng về sa thải thuộc về Giám đốc dự án của <b>nhà thầu</b> (0230 §6) — CĐT chỉ giám sát.</p></div>
</div>
{note('FR-8.x (báo cáo/điều tra sự cố 4h/5d/20d/60d, NCR/CAPA hệ thống, sổ dừng việc, kỷ luật 0230 tách riêng, báo cáo bên cho vay).', 'A2 (chủ trì điều tra, quyết dừng việc); A6 (RCA hệ thống, NCR/CAPA); A1 (sự cố cấp 3); B1/B2/B3 (xác minh khắc phục); A10 (dữ liệu NCR/CAPA)')}
</section>
"""

# ---------- S9 Training ----------
w_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if (w['certificates'] and w['certificates'][0]['status']=='Hết hạn') or not w['induction'] else (' class=\"hl2\"' if w['certificates'] and w['certificates'][0]['status']=='Sap het han' else '')}>"
    f"<td><b>{w['id']}</b></td><td>{esc(w['name'])}</td><td>{w['contractor']}</td><td>{w['zone']}</td><td>{esc(w['role'])}</td>"
    f"<td>{'Đã induction ' + (w['inductionDate'] or '') if w['induction'] else '<span class=bd bad>CHƯA INDUCTION — KHÔNG ĐƯỢC CẤP THẺ ID</span>'}</td>"
    f"<td>{(esc(w['certificates'][0]['type']) + '<br>' + w['certificates'][0]['expiry'] + ' · ' + st_badge(w['certificates'][0]['status'])) if w['certificates'] else '—'}</td>"
    f"<td>{'Có — cần kế hoạch hỗ trợ HSE (G10)' if w['newWorkerUnder6Months'] else 'Không'}</td></tr>"
    for w in D['workersSample'])
S9 = f"""
<section class="screen" id="s9">
<h2>9 · Training, Competency, Manpower &amp; Equipment</h2>
<p class="sub">Đúng người (đủ năng lực, đủ chứng chỉ, đã induction) + đúng thiết bị mới được vào công trường · GIẢ ĐỊNH</p>
<div class="alert red"><b>🔴 CHẶN Ở CỔNG:</b> W-0005 (NTP-07, thợ sơn) — chứng chỉ làm việc trên cao <b>HẾT HẠN 05/12/2026</b> · W-0008 (EPC-04) — <b>chưa induction</b> = không thẻ ID = không vào công trường (NSRP-0210 §2).
<b>⚠ Sắp hết hạn:</b> W-0003 (chứng chỉ vận hành cần cẩu, hết 20/12/2026) · W-0012 (chứng chỉ giàn giáo, hết 28/12/2026).</div>
<div class="kpis">
<div class="kpi"><div class="v">2.987</div><div class="l">Lao động hiện diện (cao điểm 3.000)</div><div class="s">Đã induction 2.961 · Tỉ lệ 99,1% (ngưỡng 100% — VERIFIED yêu cầu)</div></div>
<div class="kpi"><div class="v">412</div><div class="l">Lao động mới &lt;6 tháng</div><div class="s">Cần kế hoạch hỗ trợ HSE (G10) — induction, kèm cặp, giám sát</div></div>
<div class="kpi"><div class="v">61 / 60</div><div class="l">Sơ cứu viên / Nhân sự HSE tầng thi hành EPC</div><div class="s">Tỉ lệ HSE 1:50 · Sơ cứu 1:50 · Tổ trưởng 1:10 · Giám sát chuyên ngành 1:200 (0250 §5.6 — VERIFIED)</div></div>
<div class="kpi"><div class="v amber">96,4%</div><div class="l">% Chứng chỉ còn hiệu lực (KPI-D9)</div><div class="s">Ngưỡng 100% — PROPOSED</div></div>
</div>
<div class="card"><h3>Ma trận đào tạo &amp; năng lực — 12 lao động mẫu (tổng 2.987 người; ma trận đầy đủ tự cập nhật từ dữ liệu huy động)</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Lao động</th><th>Nhà thầu</th><th>Khu</th><th>Vai trò</th><th>Induction</th><th>Chứng chỉ</th><th>Mới &lt;6 tháng</th></tr>
{w_rows}</table></div>
<p class="small">Yêu cầu năng lực (0250 Phụ lục 2 — VERIFIED): HSSE Manager 10 năm · Supervisor/Officer/Trainer/PTW Coordinator 5 năm · signaller/rigger/fire watcher 2 năm + chứng chỉ bên thứ ba.
11 vai trò cần thẻ ủy quyền (0250 §8.8). Huấn luyện NĐ 44/2016: Nhóm 2 ≥48 giờ, chứng chỉ 2 năm; Nhóm 5 tổng ≥56 giờ.
Ngưỡng kích hoạt (v4-review §10.2): ma trận đào tạo hoàn thành &lt;95% tại mốc huy động → <b>giữ quân số ở cổng</b>.</p></div>
<div class="grid2">
<div class="card"><h3>Sổ đăng ký thiết bị (cấu trúc)</h3>
<div class="tblwrap"><table><tr><th>Thiết bị</th><th>Nhà thầu</th><th>Đăng ký / kiểm định</th><th>Trạng thái</th></tr>
<tr><td colspan="4" class="small">— Chưa có dữ liệu mẫu thiết bị trong 10-mock-data.json — bảng này mô hình cấu trúc: thiết bị đã đăng ký + hồ sơ kiểm tra/bảo trì + thẻ kiểm tra dụng cụ cầm tay hằng quý (0250 §13). Cần dữ liệu đăng ký thiết bị thật để điền.</td></tr>
</table></div>
<p class="small">Ví dụ liên kết từ dữ liệu mẫu: cẩu lớn 250T (NTP-02, CC-04) — hồ sơ kiểm định quá hạn hiệu chuẩn là NCR-098 (EPC-01, Major, Chờ xác minh).</p></div>
<div class="card"><h3>Nhân lực huy động — lịch ≥2 tháng (0250 §6)</h3>
<p class="small">Lịch nhân lực nộp ≥2 tháng trước huy động, cập nhật hằng tháng (A10 theo dõi — R11). Lao động mới &lt;6 tháng: 412 người — danh sách + kế hoạch hỗ trợ HSE từng người do EPC nộp qua Portal; A9 rà soát (FR-4.6).</p>
<button class="btn">Xem danh sách 412 lao động mới &lt;6 tháng</button> <button class="btn ghost">Cảnh báo chứng chỉ sắp hết hạn (30 / 7 ngày — PROPOSED)</button></div>
</div>
{note('FR-9.x (ma trận đào tạo tự cập nhật, cảnh báo chứng chỉ, nhân sự mới <6 tháng G10, thẻ ủy quyền, sổ thiết bị).', 'A9 (ma trận, năng lực/chứng chỉ); A8 (sơ cứu/y tế); EPC (giảng dạy, nộp hồ sơ); A10 (hồ sơ)')}
</section>
"""

# ---------- S10 Document control ----------
doc_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if doc['status'] in ('Hết hạn','Tạm đình chỉ') else ''}><td><b>{doc['id']}</b></td><td>{doc['contractor']}</td>"
    f"<td>{esc(doc['type'])}</td><td>{esc(doc['title'])}</td><td>v{doc['version']}</td><td>{st_badge(doc['status'])}</td>"
    f"<td>{doc['effectiveFrom']} → {doc['expiry']}</td><td>{esc(doc.get('note','—'))}</td></tr>"
    for doc in D['documents'])
req_rows = '\n'.join(
    f"<tr><td><b>{r['id']}</b></td><td>{esc(r['source'])}</td><td>{esc(r['title'])}</td><td>{esc(r['appliesTo'])}</td><td>{st_badge(r['status'])}</td></tr>"
    for r in D['requirements'])
S10 = f"""
<section class="screen" id="s10">
<h2>10 · Document Control, Legal &amp; Compliance</h2>
<p class="sub">Một nơi duy nhất quản lý tài liệu HSE, yêu cầu pháp lý và tuân thủ — chỉ đọc/liên kết tới 59 quy trình, KHÔNG sửa nội dung cũ (P5) · GIẢ ĐỊNH</p>
<div class="alert amber"><b>⚠ HẾT HẠN:</b> DOC-003 — HSSE Plan NTP-27 Rev.1 hết hạn 30/11/2026 (tiền kiểm hết hạn — phải tái thẩm định trước khi tiếp tục).
DOC-007 (HSSE Plan NTP-14) tạm đình chỉ — không được dùng để huy động thêm. DOC-002 (bảo hiểm EPC-02) hết hiệu lực 31/12/2026 — cảnh báo sớm 30 ngày đã bật.</div>
<div class="card"><h3>Master Document Register — 7 tài liệu mẫu</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Loại</th><th>Tài liệu</th><th>Phiên bản</th><th>Trạng thái</th><th>Hiệu lực</th><th>Ghi chú</th></tr>
{doc_rows}</table></div>
<p class="small"><b>Phân quyền:</b> A10 quản trị hồ sơ/phiên bản (CRUDA trên Document ở nghĩa quản trị) — <b>A10 KHÔNG phê duyệt nội dung chuyên môn</b> (nội dung do A1/A6/A3/A4/A7/A8/A9 phê duyệt theo mảng). Bản ghi đã phê duyệt/đã đóng thì không ai sửa trực tiếp — muốn sửa phải mở phiên bản mới / MoC / bút toán điều chỉnh.</p></div>
<div class="card"><h3>Requirement Register — yêu cầu &amp; ngưỡng (nơi duy nhất ghi ngưỡng — P4)</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nguồn</th><th>Yêu cầu</th><th>Áp dụng</th><th>Trạng thái</th></tr>
{req_rows}</table></div>
<p class="small">Mọi ngưỡng hiển thị trong toàn bộ hệ thống đều trích từ đây, kèm trạng thái phê duyệt (đã phê duyệt / đề xuất / chờ phê duyệt / hết hiệu lực) và nguồn. Ngưỡng PROPOSED hiển thị cờ “chưa phê duyệt” và không được dùng làm căn cứ chế tài cho tới khi phê duyệt.</p></div>
<div class="card"><h3>Pháp lý &amp; tuân thủ — theo dõi cập nhật</h3>
<ul class="tight">
<li><b>7 tài liệu được viện dẫn nhưng THIẾU</b> trong 59 tài liệu (VERIFIED — GĐ0): quy trình PTW chi tiết S-000-1654-0200V · 0002V (kế hoạch kiểm tra/audit) · 0003V (Kế hoạch Quản lý Môi trường) · 0200V PTW · và 3 tài liệu khác — xem BRS §9.2. Hệ thống theo dõi trạng thái bổ sung từng tài liệu thiếu.</li>
<li><b>Viện dẫn pháp luật lỗi thời</b> trong 0210/0990/0980/0120 (M3–M6): TT 37/2005 trong NSRP-0210 §4.1 đã lỗi thời — TO BE CONFIRMED.</li>
<li><b>ĐTM / Giấy phép môi trường</b> (A7): DOC-005 — Giấy phép môi trường thi công cảng (EPC-01), hiệu lực tới 14/07/2027.</li>
<li><b>An ninh</b> (SEC, ngoài biên chế, báo cáo A1): kiểm soát ra vào — CC-12 hiệu lực, kiểm chứng 10/12/2026 bởi SEC. Cảng có thuộc ISPS không — TO BE CONFIRMED.</li>
</ul></div>
{note('FR-10.x (Master Document Register, kiểm soát phiên bản/phê duyệt/quá hạn, danh mục pháp lý + đánh giá tuân thủ, giấy phép môi trường/ĐTM).', 'A10 (quản trị MDR); A6 (danh mục pháp lý); A7 (môi trường); SEC (an ninh)')}
</section>
"""

def fmt_num(v):
    return str(v).replace('.', ',') if isinstance(v, float) else str(v)

# ---------- S11 Scorecard (V1.1 wave 2: 4 đầu ra — G-1/G-2/G-3 đã xóa) ----------
def _cc_txt(sc):
    cc = (sc or {}).get('criticalControlStatus') or {}
    eff, deg = cc.get('effective', 0), cc.get('degraded', 0)
    ineff = cc.get('ineffective') or []
    if not eff and not deg and not ineff and not cc.get('unverified') and not cc.get('pendingReverification') and not cc.get('expired'):
        return '—'
    t = f"Hiệu lực {eff} · Suy giảm {deg}"
    if ineff:
        t += f" · Mất hiệu lực [{', '.join(ineff)}]"
    return t

def _pr_cell(sc):
    pr = (sc or {}).get('performanceRating') or {}
    g = pr.get('grade', '—')
    score = pr.get('score')
    if g == 'CHỜ TÍNH LẠI' or score is None:
        return 'CHỜ TÍNH LẠI'
    return f"{grade_badge(g)} {fmt_num(score)}"

_N_COMPUTED = sum(1 for v in VIEW if ((v['scorecard'] or {}).get('performanceRating') or {}).get('grade') not in (None, 'CHỜ TÍNH LẠI'))
_SC_SORTED = sorted(VIEW, key=lambda v: (0 if ((v['scorecard'] or {}).get('performanceRating') or {}).get('grade') not in (None, 'CHỜ TÍNH LẠI') else 1, v['id']))
sc_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if x['id']=='EPC-02' else (' class=\"hl2\"' if x['doNotUse'] else '')}>"
    f"<td><b>{x['id']}</b></td><td>{esc(x['name'])}</td><td>{_pr_cell(x['scorecard'])}</td>"
    f"<td>{_cc_txt(x['scorecard'])}</td>"
    f"<td>{(x['scorecard'] or {}).get('operatingEligibility', '—')}"
    f"{('<br><span class=small>' + esc((x['scorecard'] or {}).get('operatingEligibilityScope') or '') + '</span>') if (x['scorecard'] or {}).get('operatingEligibilityScope') else ''}</td>"
    f"<td>{('<span class=bd bad>Do Not Use</span>') if x['doNotUse'] else esc((x['scorecard'] or {}).get('contractualStatus', '—'))}"
    f"{('<br><span class=small>' + esc((x['scorecard'] or {}).get('contractualNote') or '') + '</span>') if (x['scorecard'] or {}).get('contractualNote') else ''}</td></tr>"
    for x in _SC_SORTED)
S11 = f"""
<section class="screen" id="s11">
<h2>11 · Contractor Performance Scorecard</h2>
<p class="sub">Thẻ điểm theo nhà thầu, theo tháng — 4 đầu ra riêng biệt (file 09 §3.3), lưu lịch sử để dùng cho lần thầu sau (IOGP 423 GĐ8) · GIẢ ĐỊNH</p>
<div class="alert red"><b>🔴 VÍ DỤ 4 ĐẦU RA — EPC-02 (tháng T18, GIẢ ĐỊNH, đã tính lại theo band V1.1):</b><br>
<b>Performance Rating: C 62,5</b> (nhóm điểm: kiểm soát trọng yếu 0 · bảo đảm 100 · kiểm soát công việc/SIMOPS 75 · NCR/CAPA 75 · năng lực/hợp đồng 100; trọng số 30/25/15/15/15) · <b>Critical Control Status:</b> hiệu lực 4, mất hiệu lực [CC-07] · <b>Operating Eligibility: Tạm dừng có điều kiện</b> (điện tạm Z2 — SW-014) · <b>Contractual Status: Bình thường</b> + yêu cầu HSEIP (hạng C 1 kỳ).<br>
Lagging hiển thị riêng cùng mẫu số giờ (không chấm vào hạng): TRIR <b>0,34</b> / LTIR <b>0,17</b> / 1.176.471 giờ (1 LTI + 1 MTC, GIẢ ĐỊNH).<br>
<span class="small">G-1/G-2/G-3 đã xóa ở V1.1 — không còn khóa hạng. Điểm cũ 84,95 (nội suy tuyến tính V1.0) đã hết hiệu lực; chỉ EPC-02 đã tính lại, 44 nhà thầu còn lại CHỜ TÍNH LẠI theo band điểm V1.1 (file 09 §3.2).</span></div>
<div class="grid2">
<div class="card"><h3>1 · Performance Rating</h3><p>Band điểm minh bạch theo 5 nhóm (b); trọng số demo 30/25/15/15/15; không 100 điểm khi thiếu dữ liệu (N/A). Hạng (PROPOSED): A ≥ 90 · B ≥ 75 · C ≥ 60 · D &lt; 60; band mốc K-3 vẫn mở (file 09 §8).</p></div>
<div class="card"><h3>2 · Critical Control Status</h3><p>6 trạng thái CC (file 09 §3.5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực. <b>Suy giảm KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc.</b> Mất hiệu lực → xét lại Operating Eligibility.</p></div>
<div class="card"><h3>3 · Operating Eligibility</h3><p>Được phép làm việc / Tạm dừng có điều kiện (ghi rõ phạm vi) / Tạm đình chỉ toàn bộ / Không được xét thầu mới. Hiện tại: 41 được phép · 2 tạm dừng có điều kiện (EPC-02 điện tạm Z2, EPC-03 hàn cắt Z3) · 1 tạm đình chỉ toàn bộ (NTP-14) · 1 không được xét thầu mới (NTP-31).</p></div>
<div class="card"><h3>4 · Contractual Status</h3><p>Bình thường / HSEIP / Do Not Use. Do Not Use do cấp có thẩm quyền hợp đồng/GĐDA quyết (A6 đánh giá, A1 cho ý kiến HSE — Q3), không quyết bằng hạng tự động. Hiện tại: 44 Bình thường · 1 Do Not Use (NTP-31).</p></div>
</div>
<div class="card"><h3>Thành phần &amp; trọng số (DEMO PARAMETER — (b), trọng số 30/25/15/15/15)</h3>
<table><tr><th>Nhóm điểm (b)</th><th>Trường Scorecard</th><th>Trọng số</th><th>Ghi chú</th></tr>
<tr><td>Critical Control Performance</td><td><code>score_cc_performance</code></td><td>30%</td><td>CC-07 mất hiệu lực → nhóm 0 (EPC-02)</td></tr>
<tr><td>Verification, Monitoring &amp; Assurance</td><td><code>score_assurance</code></td><td>25%</td><td>—</td></tr>
<tr><td>Control of Work &amp; SIMOPS</td><td><code>score_cow</code></td><td>15%</td><td>—</td></tr>
<tr><td>NCR/CAPA &amp; Corrective Action Effectiveness</td><td><code>score_corrective_action</code></td><td>15%</td><td>—</td></tr>
<tr><td>Competency, Training &amp; Contractual Compliance</td><td><code>score_competency</code></td><td>15%</td><td>—</td></tr>
</table>
<p class="small">Điểm tổng = Σ(điểm nhóm × trọng số). Band điểm minh bạch theo file 09 §3.2; không 100 điểm khi thiếu dữ liệu (N/A).
Quy tắc 2 kỳ liên tiếp: C 2 kỳ → HSEIP mới · A 2 kỳ → nâng hạng năng lực. Do Not Use: A6 đánh giá, A1 cho ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết (Q3) — không quyết bằng hạng tự động.</p></div>
<div class="card"><h3>Thẻ điểm tháng T18 — 45 nhà thầu (đã tính lại trước, rồi theo mã)</h3>
<p class="small">Đã tính lại theo band V1.1: {_N_COMPUTED} (EPC-02 — C 62,5) · CHỜ TÍNH LẠI: {len(VIEW) - _N_COMPUTED} (điểm cũ nội suy tuyến tính V1.0 đã hết hiệu lực)</p>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Performance Rating</th><th>Critical Control Status</th><th>Operating Eligibility</th><th>Contractual Status</th></tr>
{sc_rows}</table></div></div>
{note('FR-11.x (scorecard 4 đầu ra theo tháng — file 09 §3.3; trọng số demo 30/25/15/15/15; Do Not Use theo Q3; lưu lịch sử cho lần thầu sau).', 'A6 (thẻ điểm); cấp có thẩm quyền hợp đồng/GĐDA (quyết Do Not Use / ngoại lệ); A10 (dữ liệu)')}
</section>
"""

# ---------- S12 MoC / Demob / Close-out ----------
moc_rows = '\n'.join(
    f"<tr><td><b>{m['id']}</b></td><td>{m['contractor']}</td><td>{esc(m['title'])}</td><td>{st_badge(m['status'])}</td>"
    f"<td>{m['submitted']}</td><td>{m.get('approved','—')}</td><td>{esc(m.get('note','—'))}</td></tr>"
    for m in D['mocs'])
S12 = f"""
<section class="screen" id="s12">
<h2>12 · Contractor MoC, Demobilization &amp; Close-out</h2>
<p class="sub">Mọi thay đổi điều kiện đã phê duyệt đều qua MoC (P9) · Đánh giá cuối hợp đồng → xếp hạng lại → dùng cho lần thầu sau · GIẢ ĐỊNH</p>
<div class="card"><h3>Management of Change (MoC) — 5 hồ sơ mẫu</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Nội dung thay đổi</th><th>Trạng thái</th><th>Đề xuất</th><th>Phê duyệt</th><th>Ghi chú</th></tr>
{moc_rows}</table></div>
<p class="small">Trạng thái MoC: Đề xuất / Đang đánh giá / Đã phê duyệt / Đã thực hiện / Từ chối. Hạn đánh giá MoC: 14 ngày kể từ đề xuất (PROPOSED).
MOC-013 bị từ chối vì NTP đề xuất chưa qua tiền kiểm HSE — nhà thầu phụ mới không được huy động khi chưa qua tiền kiểm.
MOC-009 (thay HSSE Manager EPC-02) đang đánh giá — nhân sự chủ chốt đã phê duyệt KHÔNG được tự đổi khi chưa qua MoC (FR-2.6).</p></div>
<div class="grid2">
<div class="card"><h3>Demobilization — checklist rút quân (NTP-36, NTP-37 đang rút quân)</h3>
<table><tr><th>#</th><th>Mục rút quân</th><th>NTP-36</th><th>NTP-37</th></tr>
<tr><td>D1</td><td>NCR/CAPA còn mở đã đóng hoặc bàn giao</td><td>— (0 NCR mở)</td><td>— (0 NCR mở)</td></tr>
<tr><td>D2</td><td>PTW đã đóng hết / bàn giao khu vực</td><td>0 PTW mở</td><td>0 PTW mở</td></tr>
<tr><td>D3</td><td>Thiết bị rút khỏi công trường + kiểm kê</td><td>Đang thực hiện</td><td>Đang thực hiện</td></tr>
<tr><td>D4</td><td>Nhân sự rút quân + thu hồi thẻ ID</td><td>Đang thực hiện</td><td>Đang thực hiện</td></tr>
<tr><td>D5</td><td>Hồ sơ bàn giao (as-built HSE, hồ sơ kiểm định)</td><td>Chưa nộp</td><td>Chưa nộp</td></tr>
<tr><td>D6</td><td>Đánh giá cuối hợp đồng + thẻ điểm cuối kỳ</td><td>Chờ D5</td><td>Chờ D5</td></tr>
</table>
<p class="small">Trạng thái từng mục D1–D6 là cấu trúc wireframe — dữ liệu mẫu chỉ cho biết NTP-36/NTP-37 đang ở trạng thái “Đang rút quân”, 0 NCR/PTW mở.</p></div>
<div class="card"><h3>Close-out &amp; Do Not Use — NTP-31 (đã đóng hợp đồng)</h3>
<p><b>NTP-31 — Vận chuyển biển &amp; Sà lan:</b> tiền kiểm <b>Không đạt (58 điểm)</b> · Contractual Status: <b>Do Not Use</b> · Operating Eligibility: Không được xét thầu mới · Performance Rating: CHỜ TÍNH LẠI (điểm cũ D/52 theo nội suy V1.0 đã hết hiệu lực — quyết Do Not Use dựa trên tiền kiểm Không đạt + quyết định theo thẩm quyền hợp đồng, không dựa trên hạng cũ) · vòng đời <b>Đã đóng hợp đồng</b>.</p>
<p><span class="bd bad">⛔ DO NOT USE</span> — bị khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp đã quyết (cấp có thẩm quyền hợp đồng/GĐDA — Q3).</p>
<p><b>Đánh giá cuối hợp đồng:</b> hồ sơ hiệu quả + xếp hạng được lưu — nhà thầu tệ không thể quay lại bằng hồ sơ trắng (F4).</p>
<p><b>Ngoại lệ Do Not Use:</b> chỉ cấp có thẩm quyền hợp đồng/GĐDA được quyết (A6 đánh giá, A1 cho ý kiến HSE — Q3), từng trường hợp, có lý do bằng văn bản + điều kiện khắc phục + thời hạn; người không có quyền bấm ngoại lệ phải bị hệ thống chặn.</p>
<button class="btn danger">Đề xuất Do Not Use — chỉ cấp có thẩm quyền hợp đồng/GĐDA (Q3)</button> <button class="btn ghost">Xem hồ sơ đóng hợp đồng NTP-31</button></div>
</div>
{note('FR-12.x (MoC nhà thầu, checklist rút quân, đánh giá cuối hợp đồng, xếp hạng lại, Do Not Use + ngoại lệ).', 'A3 (MoC kỹ thuật); A6 (đánh giá cuối, Do Not Use); cấp có thẩm quyền hợp đồng/GĐDA (quyết Do Not Use / ngoại lệ — Q3)')}
</section>
"""

# ---------- S13 My Work ----------
ROLES = [
 ("A1","Trưởng ban HSE — Nguyễn Bá Thắng","48% → 45%","Quyết định + ngoại lệ (không thấy dữ liệu thô)",
  ["Quyết ngoại lệ Do Not Use — NTP-31 (tiền kiểm Không đạt 58 + Contractual Status Do Not Use) — cấp có thẩm quyền hợp đồng/GĐDA (A6 đánh giá, A1 cho ý kiến HSE — Q3), bằng văn bản.",
   "Rà soát Stop Work SW-014 (mở từ 10/12 10:30) — quá 24h/lần: gia hạn / đình chỉ phạm vi / leo thang (E3).",
   "Quyết ngoại lệ Stage-Gate “Đạt có điều kiện” nếu A2 trình lên (P-A sửa đổi, Q3 đã chốt: A1 chỉ cho phép có điều kiện với mục không trọng yếu, khắc phục được sau).",
   "Duyệt báo cáo tháng + KPI (TRIR 0,25 vượt mục tiêu 0,18 PROPOSED) — chỉ đọc bản tổng hợp, không đối chiếu tay.",
   "Giao diện lãnh đạo EPC-02 về CC-07 mất hiệu lực + SW-014."]),
 ("A2","Phó Trưởng ban — Lê Văn Hùng (GIẢ ĐỊNH)","89% → 82%","Điều hành ngày — nút thắt vận hành; B1 là Phó ban thay thế",
  ["Điều tra INC-038 (RWDC, 02/12) + INC-040 (MTC, 06/12) — báo cáo cuối hạn 20 ngày (0120 §6).",
   "Quyết cho phép làm việc thông thường: NTP-33 / NTP-34 (Stage-Gate “Chưa đủ điều kiện” — đang chờ).",
   "Rà soát 5 PTW rủi ro cao A4 trình lên (PTW-1044, PTW-1048 quá hạn — Z2).",
   "Tham gia audit EPC-03 (12/12) + rà soát monitoring plan.",
   "Điều phối an ninh: họp tuần với SEC (CC-12 kiểm soát ra vào)."]),
 ("A4","Control of Work & Interface Coordinator — Đỗ Minh Tuấn (GIẢ ĐỊNH)","92% → 76%","SIMOPS + kiểm chứng hệ thống PTW — KHÔNG ký PTW thường quy thay EPC",
  ["Chủ trì họp SIMOPS 07:00 — cẩu 250T Z2 × thử áp Z2 × làm việc trên cao Z3 trùng giờ.",
   "Kiểm chứng hệ thống PTW: 7 PTW quá hạn (PTW-1043→1049) — báo cáo hiệu quả hệ thống cấp phép tuần.",
   "PTW-1050 bị chặn (SWMS chưa phê duyệt) — xác nhận EPC-02 không được cấp PTW hàn cắt.",
   "Kiểm chứng cô lập LOTO lấy mẫu Z2 (liên quan CC-07) cùng B1.",
   "Cập nhật Interface Register: IF-02 xung đột Z2 (CC-07 / SW-014)."]),
 ("A6","System & Assurance Lead — Hoàng Thị Lan (GIẢ ĐỊNH)","84% → 69%","Tiền kiểm, audit, NCR/CAPA hệ thống, thẻ điểm",
  ["Theo dõi NCR-118 (Major, CC-07) + NCR-112 (Major, quá hạn 7 ngày) — leo thang E3, báo A1.",
   "Xác nhận CC-07 trở lại “Hiệu lực” sau khi B1 xác minh lại — khi đó Operating Eligibility EPC-02 được xét lại (hết Tạm dừng có điều kiện điện tạm Z2).",
   "Chốt scorecard tháng T18 (45 nhà thầu) — 1 hợp đồng đã tính lại (EPC-02, C 62,5), 44 CHỜ TÍNH LẠI theo band V1.1.",
   "Rà soát DUP-001 (giờ làm việc trùng EPC-03/NTP-01, tuần 49/2026) cùng A10.",
   "Chuẩn bị audit EPC-03 (12/12) — không tự audit quy trình do chính mình xây."]),
 ("A9","Đào tạo & Năng lực — Vũ Thanh Sơn (GIẢ ĐỊNH)","88% → 66%","Ma trận đào tạo 2.987 lao động — tự cập nhật từ dữ liệu huy động",
  ["Xử lý W-0005 (NTP-07): chứng chỉ làm việc trên cao HẾT HẠN 05/12 — giữ ở cổng + đào tạo lại.",
   "Xử lý W-0008 (EPC-04): chưa induction — không cấp thẻ ID.",
   "Nhắc hạn W-0003 (cần cẩu, hết 20/12) + W-0012 (giàn giáo, hết 28/12) — cảnh báo 30/7 ngày.",
   "Rà soát kế hoạch hỗ trợ HSE cho 412 lao động mới <6 tháng (G10).",
   "Kiểm chứng năng lực/chứng chỉ lấy mẫu — HSSE Manager EPC-02 sắp thay (MOC-009)."]),
 ("A10","Hồ sơ & Dữ liệu — Đặng Ngọc Mai (GIẢ ĐỊNH)","97% → 55%","Quản trị dữ liệu/MDR/dashboard — KHÔNG phê duyệt nội dung chuyên môn",
  ["Xác nhận DUP-001 (giờ trùng EPC-03/NTP-01) + DUP-002 đã xử lý (INC-040 chỉ tính 1 lần cho NTP-07).",
   "Nhắc hạn tài liệu: DOC-002 bảo hiểm EPC-02 hết 31/12/2026 · DOC-003 NTP-27 đã hết hạn 30/11.",
   "Tổng hợp dashboard ngày + báo cáo tháng (tự sinh từ dữ liệu gốc — G-T7).",
   "Quản trị NCR/CAPA dữ liệu: 23 NCR mở (4 quá hạn) — nhắc quá hạn tự động.",
   "60 giao dịch/tuần — ngưỡng >100 giao dịch/tuần trong 2 tuần liên tiếp → DCC BQLDA hỗ trợ (v4-review §10.2)."]),
 ("B1","Trưởng khu LNG — Bùi Văn Nam (GIẢ ĐỊNH) · Z2 + Z4 Bắc","~99% → ~94% (nhóm B1/B2/B3)","Hiện trường — Phó ban thay thế được chỉ định",
  ["Xác minh lại CC-07 sau khắc phục (LOTO điện tạm Z2) — cùng A6 xác nhận để CC-07 trở lại Hiệu lực và xét lại Operating Eligibility (hết Tạm dừng có điều kiện điện tạm Z2).",
   "Theo dõi SW-014 (đang dừng, Z2) — rà soát 24h/lần; chỉ A1/A2 được gỡ.",
   "Chứng kiến việc rủi ro cao Z2: thử áp (PTW-1048 quá hạn) + cẩu lớn 250T (CC-04).",
   "Xác minh khắc phục NCR-118 (LOTO) + NCR-112 (SWMS cẩu lớn) tại hiện trường.",
   "Báo cáo ngày Z2 cho A2 — nhập mobile tại chỗ, không về văn phòng nhập lại."]),
]
role_btns = '\n'.join(f"<button class=\"{'active' if i==0 else ''}\" onclick=\"roleTab('r-{code}',this)\">{code} — {name.split('—')[0].strip()}</button>" for i,(code,name,_,_,_) in enumerate(ROLES))
role_panes = ''
for i,(code,name,load,desc,tasks) in enumerate(ROLES):
    items = '\n'.join(f"<li>{t}</li>" for t in tasks)
    role_panes += f"""
<div class="rolepane {'active' if i==0 else ''}" id="r-{code}">
<div class="card"><h3>{code} · {esc(name)}</h3>
<p><b>Tải GĐ2 cao điểm (file 12, ASSUMPTION):</b> {load} · {esc(desc)}</p>
<h4>Việc cần làm hôm nay — từ dữ liệu mẫu tháng T18 (GIẢ ĐỊNH)</h4>
<ul class="tight">{items}</ul>
<button class="btn">Đánh dấu đã xử lý (ghi AuditTrail)</button> <button class="btn ghost">Chuyển cho backup (theo ma trận backup file 07 §4)</button></div>
</div>"""
S13 = f"""
<section class="screen" id="s13">
<h2>13 · My Work Dashboard — việc cần làm hôm nay, theo vai trò V4-A</h2>
<p class="sub">Mỗi người mở app thấy đúng việc của mình — việc tới hạn, quá hạn, chờ mình phê duyệt, leo thang tới mình · GIẢ ĐỊNH</p>
<div class="alert blue"><b>Cơ chế giảm tải G-T1:</b> A2 không còn gom thông tin bằng điện thoại trước họp sáng; A1 chỉ thấy quyết định + ngoại lệ, không thấy dữ liệu thô.
Khi một vị trí vắng, hệ thống hiển thị ngay người backup được chỉ định + tải hiện tại của người đó (G-T10) — nếu backup đã quá tải thì báo A1 thay vì âm thầm dồn việc.</div>
<div class="roletabs">{role_btns}</div>
{role_panes}
{note('FR-1.2 + PF-06 (danh sách quyết định chờ có hạn xử lý; workload/bypass/backup hiển thị trực tiếp). Tải từng vai trò theo file 12 (ASSUMPTION — Tần suất × Thời lượng, năng lực 32 giờ/tuần).', 'Từng vai trò V4-A (tab chuyển vai trò để xem)')}
</section>
"""

# ---------- S14 Contractor Portal ----------
S14 = f"""
<section class="screen" id="s14">
<h2>14 · Contractor Portal — góc nhìn EPC (đăng nhập với tư cách EPC-02)</h2>
<p class="sub">EPC chỉ thấy dữ liệu của CHÍNH MÌNH + nhà thầu phụ của mình — không thấy đánh giá nội bộ, thẻ điểm nội bộ, hay dữ liệu của EPC khác · GIẢ ĐỊNH</p>
<div class="alert amber"><b>🔒 PHẠM VI XEM — EPC-02:</b> Bạn đang xem với quyền <b>EPC-02</b>. Bạn CHỈ thấy dữ liệu của EPC-02 và 10 nhà thầu phụ thuộc gói EPC-02 (NTP-02, NTP-04, NTP-07, NTP-13, NTP-17, NTP-18, NTP-19, NTP-24, NTP-26, NTP-34).
Bạn <b>KHÔNG</b> thấy: đánh giá nội bộ của chủ đầu tư về mình · thẻ điểm nội bộ · dữ liệu EPC-01/03/04/05 · kỷ luật cá nhân của nhà thầu khác. Thay đổi nhân sự chủ chốt đã phê duyệt phải qua MoC — không tự đổi.</div>
<div class="kpis">
<div class="kpi"><div class="v">22 / 3</div><div class="l">PTW của EPC-02 đang mở / quá hạn</div><div class="s">PTW-1050 bị chặn: SWMS chưa phê duyệt</div></div>
<div class="kpi"><div class="v">6</div><div class="l">NCR mở của EPC-02 (Major 2)</div><div class="s">NCR-118 (Major, CC-07) · NCR-112 (Major, quá hạn 7 ngày)</div></div>
<div class="kpi"><div class="v red">C 62,5</div><div class="l">Performance Rating tháng T18 (4 đầu ra)</div><div class="s">Critical Control Status: mất hiệu lực [CC-07] · Eligibility: Tạm dừng có điều kiện (điện tạm Z2)</div></div>
<div class="kpi"><div class="v red">1</div><div class="l">Stop Work đang dừng (SW-014)</div><div class="s">LOTO điện tạm Z2 — khắc phục rồi chờ B1 xác minh lại</div></div>
</div>
<div class="grid2">
<div class="card"><h3>Nộp hồ sơ — EPC-02 (nhập một lần, dùng nhiều nơi)</h3>
<label>Loại hồ sơ</label>
<select><option>HSSE Plan (nộp trong 30 ngày sau trao thầu — 0250 §8.7)</option><option>SWMS (nộp ≥7 ngày trước làm việc — 0250 §8.3)</option><option>JSA (luồng 8 bước 0100 §7)</option><option>Danh sách nhân sự + ảnh thẻ ID (7 ngày trước — 0250 §8.2)</option><option>Báo cáo sự cố / suýt xảy ra (mốc 4h — 0120 §6)</option><option>Báo cáo tháng (giờ công, nhân sự, NCR)</option><option>Khai báo nhà thầu phụ</option></select>
<p class="small" style="margin-top:8px">Mẫu nộp: <button class="btn">Chọn tệp…</button> <button class="btn">Nộp hồ sơ</button></p>
<p class="small">Dữ liệu gốc do EPC nhập một lần; dashboard, báo cáo tháng, thẻ điểm, hồ sơ bàn giao đều suy ra từ cùng một nguồn (O4). Chủ đầu tư không sửa được dữ liệu gốc của EPC — chỉ ghi nhận kiểm chứng / không phù hợp.</p></div>
<div class="card"><h3>Việc EPC-02 phải làm — theo hạn (GIẢ ĐỊNH)</h3>
<ul class="tight">
<li><b>Ngay:</b> khắc phục CC-07 — bổ sung thẻ LOTO + đào tạo lại 100% thợ điện Z2 (CAPA-094, hạn 17/12/2026).</li>
<li><b>17/12/2026:</b> đóng NCR-118 (Major) — hạn 7 ngày từ 10/12.</li>
<li><b>04/12/2026 (đã quá hạn):</b> CAPA-082 — cập nhật SWMS cẩu lớn theo thiết bị mới.</li>
<li><b>20/12/2026:</b> CAPA-087 — lắp lại lan can khu vực giàn giáo Z2 + kiểm tra định kỳ tuần.</li>
<li><b>31/12/2026:</b> gia hạn bảo hiểm (DOC-002 hết hiệu lực).</li>
<li><b>Chờ đánh giá:</b> MOC-009 — thay HSSE Manager (chưa phê duyệt thì chưa được đổi người).</li>
</ul>
<button class="btn ghost">Xem cây thầu phụ của EPC-02 (10 NTP)</button></div>
</div>
<div class="card"><h3>Hồ sơ của EPC-02 — trạng thái</h3>
<div class="tblwrap"><table><tr><th>Tài liệu</th><th>Phiên bản</th><th>Trạng thái</th><th>Hiệu lực</th></tr>
<tr><td>HSSE Plan EPC-02 Rev.3 (DOC-001)</td><td>3.0</td><td><span class="bd ok">Đã phê duyệt</span></td><td>01/08/2026 → 31/07/2027</td></tr>
<tr><td>Bảo hiểm bồi thường lao động + bên thứ ba (DOC-002)</td><td>1.0</td><td><span class="bd ok">Đã phê duyệt</span></td><td>01/08/2026 → <b>31/12/2026</b></td></tr>
<tr><td>Bridging Document CĐT–EPC-02 Rev.2 (DOC-006)</td><td>2.0</td><td><span class="bd ok">Đã phê duyệt</span></td><td>15/08/2026 → 14/08/2027</td></tr>
<tr><td>SWMS-EPC02-141 (hàn cắt — PTW-1050)</td><td>—</td><td><span class="bd bad">Chưa phê duyệt — PTW bị chặn</span></td><td>—</td></tr>
</table></div></div>
{note('FR-2.6 + PF-03 (EPC cập nhật hồ sơ của mình qua Portal; nộp HSSE Plan/SWMS/JSA/nhân sự/báo cáo; khai báo thầu phụ). Phân quyền file 07 §5: EPC chỉ thấy/sửa dữ liệu của chính mình + NTP của mình.', 'EPC / nhà thầu chính (đại diện EPC-02); NTP nộp qua EPC')}
</section>
"""

# ---------- S15 Emergency Readiness Workspace (V1.1, mới) ----------
ERW_OPEN_INC = [i for i in D['incidents'] if i['status'] == 'Dang dieu tra']
ERW_CC = [c for c in D['criticalControls'] if c['id'] in ('CC-03','CC-06','CC-07','CC-10','CC-11')]
erw_inc_rows = '\n'.join(
    f"<tr><td><b>{i['id']}</b></td><td>{i['contractor']}</td><td>{i['zone']}</td><td>{esc(i['type'])}</td>"
    f"<td>{esc(i['description'])}</td><td>{i['date']}</td><td>{st_badge(i['status'])}</td>"
    f"<td><button class=\"btn\" onclick=\"erwDetail('{i['id']}')\">Chi tiết</button></td></tr>"
    for i in ERW_OPEN_INC)
erw_cc_rows = '\n'.join(
    f"<tr{' class=\"hl\"' if cc['id']=='CC-07' else (' class=\"hl2\"' if cc['status'].startswith('Suy') else '')}>"
    f"<td><b>{cc['id']}</b></td><td>{esc(cc['name'])}</td><td>{cc['contractor']}</td><td>{cc['zone']}</td>"
    f"<td>{st_badge(cc['status'])}</td><td>{cc['lastVerified']} · {cc['verifiedBy']}</td>"
    f"<td>{esc(cc.get('evidence','—'))}</td></tr>"
    for cc in ERW_CC)
ERW_JSON = json.dumps(ERW_OPEN_INC, ensure_ascii=False)
S15 = f"""
<section class="screen" id="s15">
<h2>15 · Emergency Readiness Workspace — Sẵn sàng ứng cứu khẩn cấp</h2>
<p class="sub">Không gian làm việc sẵn sàng ứng cứu cho A8 (Trần Đức Anh — GIẢ ĐỊNH) · MÀN HÌNH MỚI V1.1 — gom dữ liệu DÙNG CHUNG từ màn hình 6/8/9, không tạo dữ liệu mới · GIẢ ĐỊNH</p>
<div class="alert red"><b>🔴 ẢNH HƯỞNG TRỰC TIẾP TỚI ỨNG CỨU:</b> CC-07 (LOTO điện tạm Z2) <b>MẤT HIỆU LỰC</b> — ứng cứu sự cố điện tại Z2 phải thực hiện khi mạch chưa được cô lập đầy đủ: mọi can thiệp điện Z2 chờ B1 xác minh lại cô lập. Stop Work <b>SW-014</b> đang dừng (Z2). CC-10 (giám sát khí dễ cháy Z3) <b>MẤT HIỆU LỰC</b> — 01 máy đo khí hết hạn hiệu chuẩn 02/12; dừng hàn cắt Z3. CC-03 (hệ thống chống rơi Z3) <b>suy giảm</b> — dây cứu sinh dự phòng mòn, biện pháp bù trừ đang hiệu lực.</div>
<div class="kpis">
<div class="kpi"><div class="v">4</div><div class="l">Sự cố / suýt xảy ra đang điều tra</div><div class="s">INC-038 (RWDC) · INC-040 (MTC) · INC-041 + INC-042 (suýt xảy ra) — dùng chung từ màn hình 8</div></div>
<div class="kpi"><div class="v red">2 / 1</div><div class="l">CC liên quan ứng cứu: mất hiệu lực / suy giảm</div><div class="s">CC-07 + CC-10 mất hiệu lực · CC-03 suy giảm — dùng chung từ màn hình 6</div></div>
<div class="kpi"><div class="v green">2</div><div class="l">CC ứng cứu trực tiếp còn hiệu lực</div><div class="s">CC-06 (PCCC cố định, khu bồn chứa) · CC-11 (ứng phó tràn đổ, cảng Z1)</div></div>
<div class="kpi"><div class="v">61</div><div class="l">Sơ cứu viên / 2.987 lao động (1:49)</div><div class="s">Yêu cầu 1:50 (0250 §5.6 — VERIFIED) · Nhân sự HSE tầng thi hành EPC: 60 — dùng chung từ màn hình 9</div></div>
</div>
<div class="card"><h3>Sự cố đang mở cần theo dõi ứng cứu — master-detail (bấm “Chi tiết”)</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Nhà thầu</th><th>Khu</th><th>Loại</th><th>Mô tả</th><th>Ngày</th><th>Trạng thái</th><th></th></tr>
{erw_inc_rows}</table></div></div>
<div class="hpdetail" id="erwDetail"><h3>Chi tiết sự cố</h3><p class="small">Chọn một sự cố trong bảng trên để xem chi tiết (mốc báo cáo 4h/5d/20d theo 0120 §6).</p></div>
<div class="card"><h3>Kiểm soát trọng yếu liên quan ứng cứu — dùng chung từ màn hình 6</h3>
<div class="tblwrap"><table><tr><th>Mã</th><th>Biện pháp kiểm soát trọng yếu</th><th>Nhà thầu</th><th>Khu</th><th>Trạng thái</th><th>Kiểm chứng lần cuối</th><th>Bằng chứng / ghi chú</th></tr>
{erw_cc_rows}</table></div>
<button class="btn" onclick="goScreen('s6')">Mở màn hình 6 — toàn bộ 12 Critical Control →</button> <button class="btn ghost" onclick="goScreen('s8')">Mở màn hình 8 — điều tra / NCR / CAPA →</button></div>
<div class="grid2">
<div class="card"><h3>Năng lực ứng cứu hiện có (dùng chung từ màn hình 9)</h3>
<ul class="tight">
<li><b>Sơ cứu viên:</b> 61 người (tỉ lệ 1:49 trên 2.987 lao động hiện diện) — yêu cầu 1:50 (0250 §5.6, VERIFIED).</li>
<li><b>Nhân sự HSE tầng thi hành EPC:</b> 60 người (tỉ lệ 1:50/ca).</li>
<li><b>Lao động mới &lt;6 tháng:</b> 412 người — cần kế hoạch hỗ trợ HSE, kèm cặp khi ứng cứu (G10).</li>
<li><b>Induction:</b> 2.961/2.987 (99,1%) — 26 người chưa induction không có thẻ ID, không vào công trường.</li>
<li><b>Chủ sở hữu:</b> A8 (SKNN &amp; Ứng cứu) sở hữu kế hoạch ứng phó + diễn tập; A1/A2 phối hợp cơ quan chức năng khi có sự cố (file 03 nhóm 7).</li>
</ul></div>
<div class="card"><h3>⚠ CẦN BỔ SUNG Ở TẦNG DỮ LIỆU — chưa có trong mock, không bịa số</h3>
<ul class="tight">
<li><b>Bản ghi diễn tập ứng phó</b> (diễn tập theo quý — file 03 nhóm 7.2): chưa có bản ghi diễn tập nào trong <code>10-mock-data.json</code> — chưa biết lần diễn tập gần nhất, kịch bản, tỉ lệ tham gia.</li>
<li><b>Kế hoạch ứng phó khẩn cấp NSRP-0130:</b> phiên bản / ngày hiệu lực không có trong Master Document Register mẫu (màn hình 10) — chưa đối chiếu được.</li>
<li><b>Điểm tập kết (muster points)</b> theo khu Z1–Z5: chưa có dữ liệu vị trí/sức chứa.</li>
<li><b>Đội ứng cứu + đội PCCC cơ sở:</b> chưa có danh sách thành viên, ca trực, trang bị (file 03 nhóm 7.3).</li>
<li><b>Liên hệ cơ quan chức năng + cơ sở y tế:</b> PCCC địa phương, y tế, cảng vụ, bệnh viện gần nhất — chưa có trong mock.</li>
<li><b>Ngưỡng tuyên bố “sẵn sàng ứng cứu”</b> (mức sẵn sàng tối thiểu để workspace báo XANH): <b>chưa có quyết định owner — vẫn mở</b> (không thuộc 32 quyết định OWNER DECISION V1.1).</li>
</ul></div>
</div>
{note('Màn hình mới V1.1 (verdict review mục IV) — gom nội dung ứng cứu từ PH8 (7.4 phối hợp cơ quan chức năng) · PH9 (7.2 diễn tập, 7.3 đội PCCC) · PH10 (7.1 kế hoạch ứng phó) — file 03 nhóm 7. Chỉ dùng dữ liệu đã có trong 10-mock-data.json; trường thiếu ghi rõ cần bổ sung, không bịa số.', 'A8 (sở hữu workspace); A1/A2 (phối hợp cơ quan chức năng); B1/B2/B3 (ứng cứu hiện trường)')}
</section>
"""

# ---------- Nav V1.1: Trang chủ + 6 nhóm (sidebar mặc định chỉ hiện 6 nhóm + Trang chủ) ----------
GROUP_DEFS = [
 ("g-mywork","Việc của tôi","My Work"),
 ("g-contractor","Nhà thầu","Contractors"),
 ("g-ready","Sẵn sàng","Readiness"),
 ("g-field","Hiện trường","Field"),
 ("g-fix","Khắc phục","Remediation"),
 ("g-eval","Đánh giá","Evaluation"),
]
NAV = [
 ("s1","1 · Trang chủ — theo vai trò","g-mywork"),
 ("s2","2 · Passport 360°","g-contractor"),
 ("s3","3 · Prequalification & Tender","g-contractor"),
 ("s4","4 · Mobilization Stage-Gate","g-ready"),
 ("s5","5 · Control of Work / PTW / SIMOPS","g-field"),
 ("s6","6 · Critical Control Verification","g-field"),
 ("s7","7 · Verification / Monitoring / Audit","g-field"),
 ("s8","8 · Incident / NCR / CAPA / Stop Work","g-fix"),
 ("s9","9 · Training / Manpower / Equipment","g-ready"),
 ("s10","10 · Document Control & Legal","g-eval"),
 ("s11","11 · Performance Scorecard","g-eval"),
 ("s12","12 · MoC / Demob / Close-out","g-fix"),
 ("s13","13 · My Work Dashboard","g-mywork"),
 ("s14","14 · Contractor Portal (EPC)","g-contractor"),
 ("s15","15 · Emergency Readiness Workspace","g-ready"),
]
NAV_EN = {"s1":"Home — Role-Based","s2":"Passport 360°","s3":"Prequalification & Tender","s4":"Mobilization Stage-Gate","s5":"Control of Work / PTW / SIMOPS","s6":"Critical Control Verification","s7":"Verification / Monitoring / Audit","s8":"Incident / NCR / CAPA / Stop Work","s9":"Training / Manpower / Equipment","s10":"Document Control & Legal","s11":"Performance Scorecard","s12":"MoC / Demob / Close-out","s13":"My Work Dashboard","s14":"Contractor Portal (EPC)","s15":"Emergency Readiness Workspace"}
SCREEN_EN = {"s1":"1 · Home — Role-Based Command Center","s2":"2 · Contractor Digital Passport 360°","s3":"3 · Prequalification, Tender Assessment & Contractual Obligations","s4":"4 · Mobilization & Readiness Stage-Gate","s5":"5 · Control of Work, PTW, SIMOPS & Interface Management","s6":"6 · Critical Risk & Critical Control Verification","s7":"7 · Verification, Monitoring, Inspection & Audit","s8":"8 · Incident, NCR, CAPA & Stop Work Management","s9":"9 · Training, Competency, Manpower & Equipment","s10":"10 · Document Control, Legal & Compliance","s11":"11 · Contractor Performance Scorecard","s12":"12 · Contractor MoC, Demobilization & Close-out","s13":"13 · My Work Dashboard — by Role","s14":"14 · Contractor Portal — EPC View","s15":"15 · Emergency Readiness Workspace"}
I18N_JS = json.dumps({"screens": SCREEN_EN, "nav": NAV_EN, "groups": {gid: gen for gid, _, gen in GROUP_DEFS}, "home": "Home", "topbar": "CONTRACTOR COMMAND CENTER — LNG Nghi Son (Client side)"}, ensure_ascii=False)
def _nav_items(gid):
    return '\n'.join(
      f"<button data-nav=\"{sid}\" onclick=\"showScreen('{sid}',this)\"><span class=\"n\">{int(sid[1:]):02d}</span><span class=\"lbl\" id=\"nl-{sid}\">{label.split('·',1)[1].strip()}</span></button>"
      for sid, label, g in NAV if g == gid)
nav_html = ("<button class=\"homebtn active\" data-nav=\"s1\" onclick=\"showScreen('s1',this)\">🏠 <span class=\"lbl\" id=\"nl-home\">Trang chủ</span></button>\n"
  + '\n'.join(
  f"<div class=\"grp\" id=\"{gid}\"><button class=\"grphdr\" onclick=\"toggleGroup('{gid}')\"><span class=\"lbl\" id=\"gl-{gid}\">{gvi}</span><span class=\"cnt\">{sum(1 for _,_,g in NAV if g==gid)} màn hình ▾</span></button><div class=\"grpitems\">{_nav_items(gid)}</div></div>"
  for gid, gvi, gen in GROUP_DEFS))
SCREENS = {'s1':S1,'s2':S2,'s3':S3,'s4':S4,'s5':S5,'s6':S6,'s7':S7,'s8':S8,'s9':S9,'s10':S10,'s11':S11,'s12':S12,'s13':S13,'s14':S14,'s15':S15}
screens_html = '\n'.join(SCREENS[sid] for sid, _, _ in NAV)
# Progressive disclosure 3 tầng (đồng bộ V6.0): ghi rõ trên từng màn hình, sau dòng sub.
TIERS_BAR = ('<div class="tiers"><b>Tầng 1 · Tổng quan</b> — KPI &amp; cảnh báo trên trang này · '
 '<b>Tầng 2 · Công việc</b> — bảng / tab / master-detail bên dưới · '
 '<b>Tầng 3 · Toàn văn &amp; căn cứ</b> — mở “Ghi chú thiết kế” cuối trang + tra cứu 59 quy trình trong app V6.0 (không gian Thư viện). '
 'Đồng bộ UX V6.0.</div>')
# Watermark DEMO (S-05, FRS PF-11.3 — vòng chốt V1.1, 11/12/2026): một dòng ghi chú DEMO
# sau dòng sub của MỖI màn hình (dùng lại class .assump sẵn có); badge cố định
# "DEMO — DỮ LIỆU GIẢ ĐỊNH" ở góc phải trên xem phần HTML template (.demo-wm).
DEMO_NOTE = ('<div class="assump">DEMO — DỮ LIỆU GIẢ ĐỊNH · Màn hình demo chỉ dùng dữ liệu giả định '
 '(PF-11.3) — không dùng làm báo cáo thật; mọi báo cáo xuất ra từ bản demo đều mang watermark DEMO.</div>')
screens_html = re.sub(r'<p class="sub">.*?</p>', lambda m: m.group(0) + '\n' + TIERS_BAR + '\n' + DEMO_NOTE, screens_html, flags=re.S)

JS_DATA = json.dumps(VIEW, ensure_ascii=False)  # VIEW dẫn xuất từ contracts[] (V1.1 wave 2) — xem phần shared data
JS = """
<script>
var CONTRACTORS = __DATA__;
function showScreen(id, btn){
  document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('nav.side button').forEach(function(b){ b.classList.remove('active'); });
  if(btn) btn.classList.add('active');
  var grp = btn ? btn.closest('.grp') : null;
  if(grp) grp.classList.add('open');
  window.scrollTo(0,0);
}
function goScreen(id){ var b = document.querySelector('[data-nav="'+id+'"]'); showScreen(id, b); }
function toggleGroup(gid){
  var g = document.getElementById(gid);
  if(g) g.classList.toggle('open');
}
var I18N = __I18N__;
function setLang(l){
  document.documentElement.lang = l;
  var vi = document.getElementById('langVI'), en = document.getElementById('langEN');
  if(vi) vi.classList.toggle('on', l==='vi');
  if(en) en.classList.toggle('on', l==='en');
  function swap(el, txt){
    if(!el) return;
    if(el.dataset.vi === undefined) el.dataset.vi = el.textContent;
    el.textContent = (l==='en') ? txt : el.dataset.vi;
  }
  for(var id in I18N.screens){ swap(document.querySelector('#'+id+' > h2'), I18N.screens[id]); }
  for(var sid in I18N.nav){ swap(document.getElementById('nl-'+sid), I18N.nav[sid]); }
  for(var gid in I18N.groups){ swap(document.getElementById('gl-'+gid), I18N.groups[gid]); }
  swap(document.getElementById('nl-home'), I18N.home);
  swap(document.getElementById('topTitle'), I18N.topbar);
}
var HOME_DETAILS = {
 cc07: '<h3>🔴 CC-07 — Cô lập năng lượng (LOTO), hệ thống điện tạm Z2 (EPC-02)</h3><p>Trạng thái: <b>Mất hiệu lực</b> từ 10/12/2026 — kiểm tra lấy mẫu (B1): 2/5 khóa LOTO không có thẻ, 01 mạch chưa cô lập nhưng đã cấp PTW điện.</p><p>Hệ quả (4 đầu ra): Performance Rating C 62,5 · Critical Control Status mất hiệu lực [CC-07] · Operating Eligibility Tạm dừng có điều kiện (điện tạm Z2 — SW-014) · NCR-118 (Major) mở · Stop Work SW-014 đang dừng. Trở lại bình thường chỉ khi CC-07 được xác minh lại “Hiệu lực” (B1/B2/B3 + A6 xác nhận) và Operating Eligibility được xét lại.</p><button class="btn" onclick="goScreen(\\'s6\\')">Mở màn hình 6 — Critical Control →</button> <button class="btn ghost" onclick="goScreen(\\'s8\\')">Mở màn hình 8 — NCR / Stop Work →</button>',
 sw014: '<h3>🔴 Stop Work SW-014 — đang dừng (EPC-02 / Z2)</h3><p>Lý do: LOTO điện tạm không đầy đủ (CC-07 / NCR-118). Người dừng: B1 — 10/12 10:30. Chỉ A1/A2 được gỡ. Rà soát 24h/lần (PROPOSED) — tránh lệnh dừng “treo” vô hạn.</p><p>Đường đi thẳng: hiện trường → trưởng khu → A2 → A1, không qua EPC. Người dừng được bảo vệ — NSRP-0250 §5.4.</p><button class="btn" onclick="goScreen(\\'s8\\')">Mở màn hình 8 — Sổ dừng việc →</button>',
 trir: '<h3>TRIR YTD 0,25 — vượt mục tiêu đề xuất 0,18 (PROPOSED, chờ phê duyệt)</h3><p>Ghi nhận YTD: FAT 0 · LTI 2 · MTC 3 · RWDC 1 = 6 ca · 4.800.000 giờ YTD (GIẢ ĐỊNH). LTIR 0,0833 (mục tiêu 0,10 PROPOSED).</p><button class="btn" onclick="goScreen(\\'s11\\')">Mở màn hình 11 — Scorecard →</button> <button class="btn ghost" onclick="goScreen(\\'s8\\')">Mở màn hình 8 — Sự cố →</button>',
 ncr: '<h3>NCR Major quá hạn: 4 (ngưỡng leo thang PROPOSED: 0)</h3><p>NCR mở: 23 (Major 5 · Minor 12 · Observation 6) · % NCR đóng đúng hạn 76% (ngưỡng 90% PROPOSED). NCR Major quá hạn &gt; 0 → leo thang E3, báo A1.</p><button class="btn" onclick="goScreen(\\'s8\\')">Mở màn hình 8 — NCR / CAPA →</button>'
};
function homeDetail(k){ var p = document.getElementById('homePanel'); if(p && HOME_DETAILS[k]) p.innerHTML = HOME_DETAILS[k]; }
var ERW_INCIDENTS = __ERW__;
function erwDetail(id){
  var it = null;
  for(var i=0;i<ERW_INCIDENTS.length;i++){ if(ERW_INCIDENTS[i].id===id){ it=ERW_INCIDENTS[i]; break; } }
  var p = document.getElementById('erwDetail');
  if(!it || !p) return;
  p.innerHTML = '<h3>'+it.id+' — '+it.type+' · '+it.contractor+' · '+it.zone+'</h3>'
   + '<p>'+it.description+'</p>'
   + '<p class="small">Ngày: '+it.date+' · Trạng thái: '+it.status
   + ' · Mốc 0120 §6 — Thông báo ban đầu: '+it.initialNoticeHours+'h (hạn 4h) · Tạm thời: '+(it.interimReportDays||'—')+' ngày (hạn 5d) · Cuối cùng: '+(it.finalReportDays||'—')+' ngày (hạn 20d)</p>'
   + '<button class="btn" onclick="goScreen(\\'s8\\')">Mở màn hình 8 — Điều tra / NCR / CAPA →</button>';
}
function roleTab(id, btn){
  var pane = document.getElementById(id);
  var wrap = btn.parentElement.parentElement;
  wrap.querySelectorAll('.rolepane').forEach(function(p){ p.classList.remove('active'); });
  pane.classList.add('active');
  btn.parentElement.querySelectorAll('button').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
}
function gateTab(id, btn){
  var pane = document.getElementById(id);
  var wrap = btn.parentElement.parentElement;
  wrap.querySelectorAll('.rolepane').forEach(function(p){ p.classList.remove('active'); });
  pane.classList.add('active');
  btn.parentElement.querySelectorAll('button').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
}
function badge(t, k){ return '<span class="bd '+k+'">'+t+'</span>'; }
function showPassport(id){
  var c = null; for(var i=0;i<CONTRACTORS.length;i++){ if(CONTRACTORS[i].id===id){ c=CONTRACTORS[i]; break; } }
  if(!c) return;
  var kidHtml = '<span class="small">Không có nhà thầu phụ trực thuộc trong dữ liệu mẫu.</span>';
  if(c.kids && c.kids.length){
    kidHtml = c.kids.map(function(k){
      var v = null; for(var j=0;j<CONTRACTORS.length;j++){ if(CONTRACTORS[j].id===k){ v=CONTRACTORS[j]; break; } }
      return '<span class="tag">'+k+(v?' — '+v.name:'')+'</span>';
    }).join(' ');
  }
  var lcK = {'Đang thi công':'ok','Tiền kiểm':'mut','Đang huy động':'warn','Đang rút quân':'warn','Tạm đình chỉ':'bad','Đã đóng hợp đồng':'mut','Đã trao thầu':'mut'}[c.lifecycle]||'mut';
  var pqK = c.prequalification.status==='Đạt'?'ok':(c.prequalification.status.indexOf('Không')===0||c.prequalification.status==='Hết hạn'?'bad':'warn');
  var gK = c.stageGate==='Đủ điều kiện'?'ok':(c.stageGate==='Từ chối'?'bad':'warn');
  var pr = c.scorecard ? c.scorecard.performanceRating : null;
  var grade = pr ? pr.grade : '—';
  var gK2 = grade==='A'||grade==='B'?'ok':(grade==='C'?'warn':(grade==='D'?'bad':'mut'));
  var prTxt = 'CHỜ TÍNH LẠI';
  if(pr && pr.grade!=='CHỜ TÍNH LẠI' && pr.score!=null){ prTxt = badge(pr.grade, gK2)+' '+pr.score; }
  var cc = c.scorecard ? c.scorecard.criticalControlStatus : null;
  var ccTxt = '—';
  if(cc){ ccTxt = 'Hiệu lực '+cc.effective+' · Suy giảm '+cc.degraded+(cc.ineffective&&cc.ineffective.length?' · Mất hiệu lực ['+cc.ineffective.join(', ')+']':''); }
  var elig = c.scorecard ? c.scorecard.operatingEligibility : '—';
  var eligScope = (c.scorecard && c.scorecard.operatingEligibilityScope) ? ' ('+c.scorecard.operatingEligibilityScope+')' : '';
  var contr = c.scorecard ? c.scorecard.contractualStatus : '—';
  var dnu = c.doNotUse ? ' <span class="bd bad">Do Not Use</span>' : '';
  var sus = c.suspended ? ' <span class="bd bad">Tạm đình chỉ</span>' : '';
  document.getElementById('ppDetail').innerHTML =
   '<div class="card"><h3>'+c.id+' — '+c.name+'</h3>'
   +'<div class="steps"><span class="st">Tiền kiểm</span><span class="arr">→</span><span class="st">Đã phê duyệt tiền kiểm</span><span class="arr">→</span><span class="st">Đang huy động</span><span class="arr">→</span><span class="st">Đang thi công</span><span class="arr">→</span><span class="st">Đang rút quân</span><span class="arr">→</span><span class="st">Đã đóng hợp đồng</span></div>'
   +'<table><tr><th>Gói thầu</th><th>Khu vực</th><th>Mode</th><th>Vòng đời (hợp đồng chính)</th><th>Tiền kiểm</th><th>Stage-Gate</th></tr>'
   +'<tr><td>'+c.package+'</td><td>'+c.zones.join(', ')+'</td><td>'+c.modes.join(', ')+'</td><td>'+badge(c.lifecycle,lcK)+'</td><td>'+badge(c.prequalification.status,pqK)+' '+c.prequalification.score+'</td><td>'+badge(c.stageGate,gK)+'</td></tr></table>'
   +'<h4>Nhân sự &amp; hiệu quả (GIẢ ĐỊNH — tổng hợp từ các hợp đồng của pháp nhân)</h4>'
   +'<table><tr><th>Lao động cao điểm</th><th>PTW mở (quá hạn)</th><th>NCR mở (Major)</th><th>Sự cố ghi nhận YTD</th><th>Performance Rating</th></tr>'
   +'<tr><td>'+c.headcountPeak+'</td><td>'+c.ptwOpen+' ('+c.ptwOverdue+')</td><td>'+c.ncrOpen+' ('+c.ncrMajorOpen+')</td><td>'+c.recordableIncidentsYTD+'</td><td>'+prTxt+dnu+sus+'</td></tr></table>'
   +'<h4>Scorecard 4 đầu ra (file 09 §3.3)</h4>'
   +'<table><tr><th>Critical Control Status</th><th>Operating Eligibility</th><th>Contractual Status</th></tr>'
   +'<tr><td>'+ccTxt+'</td><td>'+elig+eligScope+'</td><td>'+contr+'</td></tr></table>'
   +'<h4>Cây thầu phụ (theo contractRelationships — dữ liệu mẫu)</h4><p>'+kidHtml+'</p>'
   +'<h4>Liên hệ &amp; nhân sự HSE chủ chốt</h4><p class="small">— Chưa có trong 10-mock-data.json — wireframe giữ chỗ: Giám đốc dự án EPC · Giám đốc HSSE công trường · PTW Coordinator · nhân sự HSE theo tỉ lệ 1:50/ca (0250 §5.6). Cần dữ liệu liên hệ thật để điền.</p>'
   +'<button class="btn">Xuất hồ sơ 360° (PDF)</button> <button class="btn ghost">Mở thẻ điểm (màn hình 11)</button></div>';
}
if('scrollRestoration'  in history){ history.scrollRestoration='manual'; }
document.addEventListener('DOMContentLoaded', function(){ showPassport('EPC-02');
  if(document.getElementById('erwDetail')) erwDetail('INC-042');
  var h = location.hash.replace('#','');
  if(h && document.getElementById(h)){
    var btns = document.querySelectorAll('nav.side button');
    var btn = null;
    for(var i=0;i<btns.length;i++){ if((btns[i].getAttribute("onclick")||"").indexOf("'"+h+"'")>=0){ btn = btns[i]; break; } }
    setTimeout(function(){ showScreen(h, btn); }, 80);
  }
});
</script>
""".replace('__DATA__', JS_DATA).replace('__ERW__', ERW_JSON).replace('__I18N__', I18N_JS)

HTML = f"""<!-- Wireframe V1.1 — 11/12/2026 — Independent Design Review, mục IV — 15 màn hình (14 gốc + Emergency Readiness Workspace) — Dữ liệu GIẢ ĐỊNH từ 10-mock-data.json -->
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Contractor Command Center — Wireframes V1.1 (GIẢ ĐỊNH) — LNG Nghi Sơn</title>
<style>{CSS}</style></head>
<body>
<div class="topbar"><h1 id="topTitle">🏗️ CONTRACTOR COMMAND CENTER — LNG Nghi Sơn (phía chủ đầu tư)</h1>
<p>Wireframe giao diện (mô hình — không phải code app thật) · Ban HSSE V4-A 12 người + SEC ngoài biên chế · 5 khu vực Z1–Z5 · Quy mô GIẢ ĐỊNH: 45 nhà thầu / 3.000 lao động · Snapshot tháng T18 (GĐ2 cao điểm) · Nguồn số liệu duy nhất: <code>10-mock-data.json</code></p>
<div class="lang"><button id="langVI" class="on" onclick="setLang('vi')">VI</button><button id="langEN" onclick="setLang('en')">EN</button></div></div>
<div class="assump">⚠ DỮ LIỆU GIẢ ĐỊNH — CHƯA PHẢI DỮ LIỆU THẬT · Mọi ngưỡng hiển thị dạng tham số (VD: mục tiêu TRIR 0,18 — PROPOSED, chờ phê duyệt) · Không trình bày dữ liệu giả định như dữ liệu thật</div>
<div class="demo-wm">DEMO — DỮ LIỆU GIẢ ĐỊNH</div>
<div class="spaces"><span class="sp-title">Không gian làm việc (V6.0):</span><span class="sp">🏠 Tổng quan</span><span class="sp on">⚙️ Điều hành dự án — Contractor Command Center ở đây</span><span class="sp">🗂️ Hệ thống quản trị</span><span class="sp">📚 Thư viện</span><span class="sp">🎓 Đào tạo</span><span class="sp-note">Các không gian khác xem trong app V6.0 — wireframe này chỉ mô hình phân hệ nhà thầu.</span></div>
<div class="ver">✅ Phiên bản V1.1 — 11/12/2026 · Theo verdict Independent Design Review (mục IV) · 15 màn hình: 14 màn hình gốc (giữ đầy đủ nội dung) + 01 màn hình mới Emergency Readiness Workspace · Sidebar mặc định: Trang chủ + 6 nhóm</div>
<details class="verdetails"><summary>Thay đổi V1.1 — bấm để xem</summary>
<ul>
<li><b>Nhóm hoá sidebar:</b> 14 màn hình gốc gom thành 6 nhóm — Việc của tôi (1, 13) · Nhà thầu (2, 3, 14) · Sẵn sàng (4, 9, 15) · Hiện trường (5, 6, 7) · Khắc phục (8, 12) · Đánh giá (10, 11). Sidebar mặc định chỉ hiện Trang chủ + 6 nhóm; màn hình mở ra khi bấm vào nhóm.</li>
<li><b>Trang chủ theo vai trò (màn hình 1):</b> 4 persona như prototype V6.0 — Trưởng ban/Quản lý · Kỹ sư HSE hiện trường · Người học/Tra cứu · Lãnh đạo/Khách tham quan. Persona chỉ đổi thứ tự ưu tiên hiển thị, không giấu nội dung. Toàn bộ nội dung dashboard điều hành gốc giữ nguyên trong nhóm Trưởng ban/Quản lý. Thêm drill-down (nút mở màn hình), tab persona, master-detail (panel chi tiết CC-07/SW-014/TRIR) và panel quyết định chờ. Persona mặc định: Trưởng ban/Quản lý — mặc định thiết kế theo prototype V6.0 (không phải giá trị owner decision; câu hỏi Q6 V6.0 không thuộc 32 quyết định OWNER DECISION V1.1).</li>
<li><b>Màn hình 15 mới — Emergency Readiness Workspace (A8):</b> dùng chung dữ liệu đã có trong mock (sự cố đang điều tra, Stop Work, kiểm soát trọng yếu liên quan ứng cứu, sơ cứu viên) — không bịa dữ liệu mới; các trường còn thiếu liệt kê rõ ở mục “Cần bổ sung ở tầng dữ liệu”.</li>
<li><b>Toggle VI/EN:</b> nút VI/EN trên thanh tiêu đề — khi chuyển EN, nhãn điều hướng và tiêu đề chính chuyển sang tiếng Anh; nội dung giữ tiếng Việt, không song ngữ dài dòng. Ngôn ngữ mặc định: tiếng Việt (Q8 đã chốt — i18n từ MVP, tiếng Việt mặc định, toggle VI/EN cho toàn bộ giao diện vận hành chính).</li>
<li><b>Đồng bộ UX V6.0:</b> dải 5 không gian làm việc trên đầu trang (CCC nằm trong “Điều hành dự án”); progressive disclosure 3 tầng ghi rõ trên từng màn hình (Tầng 1 tổng quan → Tầng 2 công việc → Tầng 3 toàn văn/căn cứ). Sơ đồ tổ chức KHÔNG vẽ lại trong wireframe — xem trong app V6.0, đang chờ quyết Q1 (cây ngang vs 5 thẻ Sơ đồ B); không tự chọn phe.</li>
<li><b>Không đổi khác:</b> không xóa màn hình, không bớt nội dung, không bịa giá trị OWNER DECISION V1.1; không thêm màn hình thứ 16.</li>
<li><b>Wave 2 — hợp nhất V1.1 (11/12/2026):</b> generator đọc cấu trúc mock mới (contracts[] / contractRelationships[] / scorecardCompany[] — contractors[] chỉ còn là pháp nhân); S11 viết lại theo scorecard 4 đầu ra; G-1/G-2/G-3 đã xóa; S1/S6/S15 dùng đúng trạng thái CC (CC-07 + CC-10 mất hiệu lực, CC-03 suy giảm); NTP-31 Do Not Use theo tiền kiểm Không đạt + Contractual Status; persona mặc định và ngôn ngữ mặc định ghi đúng trạng thái quyết định (Q8 đã chốt tiếng Việt; persona mặc định là mặc định thiết kế).</li>
<li><b>Watermark DEMO (S-05, FRS PF-11.3 — vòng chốt V1.1, 11/12/2026):</b> badge cố định “DEMO — DỮ LIỆU GIẢ ĐỊNH” góc phải trên (class <code>.demo-wm</code>) + dòng ghi chú DEMO sau dòng sub của từng màn hình (dùng lại class <code>.assump</code>); tái sinh 2 lần giống hệt (md5).</li>
</ul></details>
<div class="layout">
<nav class="side"><h2>Điều hướng — Trang chủ + 6 nhóm</h2>
{nav_html}
<p class="small" style="padding:10px 8px">Bấm tên nhóm để mở danh sách màn hình trong nhóm. Tông giao diện theo app hiện tại: nền navy #081622 · panel #102335/#102b40 · chữ #f3f1ea · chữ phụ #a9c3d1 · accent amber #f4b63a · link #60A5FA.</p>
<p class="small" style="padding:0 8px">Từ vựng trạng thái chuẩn theo file 06 §0.4. Phân quyền theo file 07: EPC chỉ thấy dữ liệu của mình · A10 không phê duyệt chuyên môn · AuditTrail chỉ đọc (không ai sửa/xóa, kể cả A1).</p>
</nav>
<main>
{screens_html}
</main>
</div>
<footer>Wireframe 08 — Contractor Command Center · V1.1 (11/12/2026) · DRAFT, chờ anh duyệt · Chỉ viết file wireframe — không sửa site, không đẩy git · Số liệu GIẢ ĐỊNH từ 10-mock-data.json (snapshot T18).</footer>
{JS}
</body>
</html>
"""
open('08-wireframes.html','w',encoding='utf-8').write(HTML)
print('written 08-wireframes.html', len(HTML), 'bytes')
