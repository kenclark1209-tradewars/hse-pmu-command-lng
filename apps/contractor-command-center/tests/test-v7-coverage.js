// Test Phase 1.1-C — Requirement Coverage 9 nhóm tài liệu LNG.
// Chạy: node tests/test-v7-coverage.js (không dep).
// Kiểm tra: nghĩa vụ bổ sung đủ trường truy vết (điều khoản/trang/phiên bản/phân loại/
// vai trò/trigger/bằng chứng/escalation), không trùng mã, DR link không gãy trong 127 mục,
// coverage thật từng nhóm trước/sau (baseline Phase 1 ghi cứng từ báo cáo TRACEABILITY-COVERAGE).
'use strict';
const fs = require('fs');
const path = require('path');

const Library = require(path.join(__dirname, '..', 'js', 'obligation-library.js'));
const Engine = require(path.join(__dirname, '..', 'js', 'obligation-engine.js'));

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

const catalogueText = fs.readFileSync(path.join(__dirname, '..', 'js', 'register-catalogue.js'), 'utf8');
const registerCodes = new Set(catalogueText.match(/DR-\d\d-\d\d/g) || []);
check('Document Register đúng 127 mã DR', registerCodes.size === 127, 'got ' + registerCodes.size);

const obs = Library.obligations;
const ids = obs.map(o => o.id);
check('Không trùng mã nghĩa vụ', new Set(ids).size === ids.length);
check('validateLibrary ok (DR link không gãy)', Engine.validateLibrary(Library, [...registerCodes]).ok,
  Engine.validateLibrary(Library, [...registerCodes]).errors.join('; '));
check('Mọi DR link tồn tại trong 127 mục',
  obs.every(o => (o.evidence.drLinks || []).every(c => registerCodes.has(c))));

// Nghĩa vụ bổ sung Phase 1.1-C (mục M)
const NEW_IDS = ['OBL-EQ-13','OBL-SWMS-07','OBL-SWMS-08','OBL-IND-11','OBL-IND-12','OBL-IND-13',
  'OBL-EQ-14','OBL-EQ-15','OBL-EQ-16','OBL-EQ-17','OBL-EQ-18','OBL-WRK-08','OBL-WRK-09','OBL-WRK-10',
  'OBL-WRK-11','OBL-WRK-12','OBL-WRK-13','OBL-WRK-14','OBL-WRK-15','OBL-WRK-16','OBL-WRK-17','OBL-WRK-18',
  'OBL-WRK-19','OBL-EQ-19','OBL-EQ-20','OBL-EQ-21','OBL-EQ-22','OBL-SEC-08','OBL-SEC-09','OBL-SEC-10',
  'OBL-SEC-11','OBL-GOV-13'];
const byId = {}; obs.forEach(o => { byId[o.id] = o; });
check('Đủ 32 nghĩa vụ bổ sung Phase 1.1-C', NEW_IDS.every(id => byId[id]),
  NEW_IDS.filter(id => !byId[id]).join(','));
NEW_IDS.forEach(id => {
  const o = byId[id]; if (!o) return;
  const ok = o.source.clauseVerified === true
    && /§|Phụ lục/.test(o.source.clause)
    && (o.source.page === 'chưa xác định trang' || /^tr\./.test(o.source.page))
    && /Rev\./.test(o.source.version)
    && ['LAW','CONTRACT','PROJECT STANDARD','PROPOSED'].includes(o.classification)
    && o.appliesTo && o.appliesTo.description
    && o.roles.perform && o.roles.verify && o.roles.approve
    && o.trigger && o.trigger.type && o.trigger.dueRule
    && o.evidence.required && o.evidence.acceptance && o.evidence.drLinks.length > 0
    && o.nonCompliance && o.nonCompliance.level && o.nonCompliance.escalation.length > 0
    && o.nonCompliance.blocking && Array.isArray(o.nonCompliance.blocking.blocks);
  check(id + ' đủ trường truy vết', ok, JSON.stringify(o.source));
});
check('Nghĩa vụ PENDING mới đều có pendingRef',
  NEW_IDS.map(id => byId[id]).filter(o => o && o.authorityStatus === 'PENDING APPROVAL')
    .every(o => /^P\d+$/.test(o.pendingRef || '')));
check('Không nghĩa vụ mới nào tự phong thẩm quyền (PROPOSED phải PENDING)',
  NEW_IDS.map(id => byId[id]).every(o => !o || o.classification !== 'PROPOSED' || o.authorityStatus === 'PENDING APPROVAL'));

// Coverage thật từng nhóm: baseline Phase 1 (nghĩa vụ / truy vết điều khoản) -> hiện tại.
// Truy vết điều khoản theo tài liệu: nghĩa vụ ghi § cho chính tài liệu đó
// (một tài liệu trong source.docs + clauseVerified, hoặc clause nhắc mã tài liệu kèm §).
function clauseTracedFor(o, doc) {
  if (!o.source.docs.includes(doc)) return false;
  if (o.source.docs.length === 1) return o.source.clauseVerified;
  const re = new RegExp(doc.replace('-', '\\-') + '[^;]*§');
  return re.test(o.source.clause);
}
const BASELINE = { // [nghĩa vụ, truy vết điều khoản] trước Phase 1.1-C
  'LNG-0250': [60, 43], 'LNG-0100': [7, 6], 'LNG-0210': [6, 4], 'LNG-0425': [4, 0],
  'LNG-0510': [1, 0], 'LNG-0520': [3, 1], 'LNG-0530': [2, 0], 'LNG-0430': [1, 0], 'LNG-0700': [4, 1]
};
console.log('\nNhóm | nghĩa vụ trước->sau | truy vết điều khoản trước->sau | có trang');
Object.keys(BASELINE).forEach(doc => {
  const list = obs.filter(o => o.source.docs.includes(doc));
  const traced = list.filter(o => clauseTracedFor(o, doc)).length;
  const paged = list.filter(o => /^tr\./.test(o.source.page)).length;
  console.log(doc + ' | ' + BASELINE[doc][0] + '->' + list.length + ' | ' +
    BASELINE[doc][1] + '->' + traced + ' | ' + paged);
  check(doc + ' nghĩa vụ không giảm', list.length >= BASELINE[doc][0]);
  check(doc + ' truy vết điều khoản tăng', traced > BASELINE[doc][1],
    BASELINE[doc][1] + '->' + traced);
  // Ngoại lệ trung thực: nghĩa vụ xây mới/không có điều khoản trong tài liệu gốc
  // (tiền kiểm, scorecard, cơ chế tự động CCC...) giữ ghi rõ chưa xác định điều khoản.
  const HONEST_UNVERIFIED = ['OBL-PQ-02','OBL-IND-08','OBL-PTW-03','OBL-PTW-07','OBL-NCR-03','OBL-GOV-05'];
  check(doc + ' nghĩa vụ đơn-tài-liệu truy vết điều khoản (trừ ngoại lệ xây mới ghi rõ)',
    list.filter(o => o.source.docs.length === 1 && !HONEST_UNVERIFIED.includes(o.id))
      .every(o => o.source.clauseVerified),
    list.filter(o => o.source.docs.length === 1 && !o.source.clauseVerified).map(o => o.id).join(','));
});

// LNG-0170 / LNG-0305: đánh giá áp dụng, không tạo nghĩa vụ cho đủ số
check('LNG-0170 giữ chưa truy vết (bối cảnh camp, không điều khoản vận hành)',
  !obs.some(o => o.source.docs.includes('LNG-0170')));
check('LNG-0305 truy vết đúng 1 nghĩa vụ gộp OBL-GOV-13',
  obs.filter(o => o.source.docs.includes('LNG-0305')).map(o => o.id).join(',') === 'OBL-GOV-13');
const cov = Engine.coverage(Library);
check('Tổng nghĩa vụ 139 (107 + 32)', obs.length === 139, 'got ' + obs.length);
check('Truy vết điều khoản toàn thư viện >= 100 (trước 58)',
  obs.filter(o => o.source.clauseVerified).length >= 100,
  'got ' + obs.filter(o => o.source.clauseVerified).length);
check('Tài liệu truy vết 58/59, chưa truy vết chỉ LNG-0170',
  cov.documentsTraced === 58 && cov.documentsUntraced.join(',') === 'LNG-0170');
check('Mâu thuẫn LEL LNG-0520 ghi rõ trong OBL-WRK-12 + giữ PENDING',
  /0% LEL/.test(byId['OBL-WRK-12'].title) && /<10% LEL/.test(byId['OBL-WRK-12'].title)
  && byId['OBL-WRK-12'].authorityStatus === 'PENDING APPROVAL');

console.log('\n=== ' + pass + ' PASS / ' + fail + ' FAIL ===');
process.exit(fail ? 1 : 0);
