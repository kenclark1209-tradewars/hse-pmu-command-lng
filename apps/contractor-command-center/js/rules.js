// CCC.Rules — luật workflow MÔ PHỎNG nghiệp vụ (RR-03/RR-04), theo OWNER DECISION V1.1.
// Nguồn: file 06 §3.2 (G3/G4), §3.4 (Stop Work), §3.6.2 (Do Not Use), §3.7 (SWMS Q11);
// file 07 RACI; file 09 §3.3–§3.5 (4 đầu ra, Do Not Use, CC 6 trạng thái Q-KT5);
// decision-register Q3 (P-A sửa đổi), Q11, Q-KT5, Q-KT7, (b).
// Vai trò/thẩm quyền/luồng phê duyệt chỉ là MÔ PHỎNG — không phải phân quyền thật.
// Mọi hàm chặn đều trả {ok:false, reason, code} rõ ràng để UI hiển thị lý do.
// Các hàm *thực thi* (lift/restore/...) mutate state + ghi state.auditLog (actor =
// vai trò mô phỏng); caller lưu bền qua CCC.Store.save(). Không tự gọi Store.
(function () {
  'use strict';

  var SNAPSHOT_DEFAULT = '2026-12-11T07:00:00+07:00';

  // Tần suất xác minh theo từng loại kiểm soát/công việc — KHÔNG áp chung 30 ngày
  // (RR-04). Tất cả là DEMO PARAMETER / PROPOSED: 30 ngày trong file 09 §3.5 chỉ
  // là chu kỳ tối đa (CC_KIEM_CHUNG_DINH_KY_NGAY), không phải tần suất cho mọi loại.
  var VERIFICATION_FREQUENCY_DAYS = {
    'gas-detection':      { days: 7,  label: 'Giám sát khí (hiệu chuẩn máy đo)', basis: 'Hiệu chuẩn là tiêu chí bắt buộc — máy hết hạn hiệu chuẩn = CC Mất hiệu lực (CC-10).' },
    'fall-protection':    { days: 7,  label: 'Chống rơi — làm việc trên cao', basis: 'Suy giảm tối đa 7 ngày (CC_SUY_GIAM_TOI_DA_NGAY); kiểm chứng đầu ca + định kỳ 7 ngày.' },
    'confined-space':     { days: 7,  label: 'Không gian hạn chế (standby + đo khí)', basis: 'Việc rủi ro cao, kiểm chứng theo ca/tuần.' },
    'loto':               { days: 14, label: 'Cô lập năng lượng (LOTO)', basis: 'Kiểm tra lấy mẫu 2 tuần/lần; CC-07 suy giảm → mất hiệu lực trong 14 ngày.' },
    'lifting':            { days: 14, label: 'Nâng hạ (cẩu lớn)', basis: 'Kế hoạch nâng hạ + kiểm định thiết bị theo chu kỳ 2 tuần.' },
    'fire-protection':    { days: 30, label: 'PCCC cố định', basis: 'Hệ thống cố định — chu kỳ tối đa 30 ngày (file 09 §3.5).' },
    'cryogenic':          { days: 30, label: 'Kiểm soát nhiệt độ thấp (lạnh sâu)', basis: 'Hệ thống cố định — chu kỳ tối đa 30 ngày.' },
    'traffic':            { days: 30, label: 'Kiểm soát giao thông nội bộ', basis: 'Kiểm tra định kỳ hằng tháng.' },
    'spill-response':     { days: 30, label: 'Ứng phó tràn đổ', basis: 'Kiểm tra định kỳ hằng tháng.' },
    'access-control':     { days: 30, label: 'Kiểm soát ra vào', basis: 'Kiểm tra định kỳ hằng tháng.' },
    'default':            { days: 30, label: 'Loại khác (mặc định)', basis: 'Trần tối đa 30 ngày (CC_KIEM_CHUNG_DINH_KY_NGAY — PROPOSED).' }
  };

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0110\u0111]/g, 'd')
      .toLowerCase().trim().replace(/\s+/g, ' ');
  }
  function parseTime(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date) return v;
    var s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + 'T00:00:00+07:00');
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return new Date(s + '+07:00');
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  function nowOf(opts, state) {
    if (opts && opts.now) { var d = parseTime(opts.now); if (d) return d; }
    if (state && state.snapshotDatetime) { var s = parseTime(state.snapshotDatetime); if (s) return s; }
    return parseTime(SNAPSHOT_DEFAULT);
  }
  function roleCode(role, opts) {
    if (typeof role === 'string') return role;
    if (role && role.code) return role.code;
    if (opts && opts.actor) return opts.actor;
    return null;
  }
  function shiftOf(role, opts) {
    if (opts && opts.shift) return opts.shift;
    if (role && typeof role === 'object' && role.shift) return role.shift;
    return 'day';
  }
  function audit(state, actor, action, detail) {
    if (!state) return;
    if (!Array.isArray(state.auditLog)) state.auditLog = [];
    state.auditLog.push({ ts: new Date().toISOString(), actor: actor || state.currentRole || 'A1', action: action, detail: detail || '' });
  }
  function findStopWork(state, id) {
    return (state.stopWorks || []).find(function (s) { return s.id === id; }) || null;
  }
  function findControl(state, id) {
    return (state.criticalControls || []).find(function (c) { return c.id === id; }) || null;
  }
  function linkedControlIds(state, sw) {
    if (Array.isArray(sw.linkedCriticalControlIds) && sw.linkedCriticalControlIds.length) return sw.linkedCriticalControlIds.slice();
    // Suy ra từ lý do (VD: "liên quan CC-07/NCR-118").
    var m = String(sw.reason || '').match(/CC-\d+/g);
    return m ? m.slice() : [];
  }
  function hasValidLiftDelegation(state, delegatee, stopWorkId, now) {
    return (state.delegations || []).some(function (d) {
      if (!d || d.delegatee !== delegatee) return false;
      if (norm(d.status) !== 'co hieu luc') return false;
      if (d.scope !== 'lift-stopwork' && d.scope !== 'all') return false;
      if (d.stopWorkId && d.stopWorkId !== stopWorkId) return false;
      var from = parseTime(d.validFrom), until = parseTime(d.validUntil);
      if (from && now.getTime() < from.getTime()) return false;
      if (until && now.getTime() > until.getTime()) return false;
      return true;
    });
  }

  // ---------- Tần suất xác minh theo loại kiểm soát (RR-04) ----------
  function verificationFrequency(controlTypeOrId, state) {
    var key = 'default';
    var input = '';
    var control = null;
    if (controlTypeOrId && typeof controlTypeOrId === 'object') {
      control = controlTypeOrId;
      input = (control.name || '') + ' ' + (control.type || '');
    } else if (typeof controlTypeOrId === 'string') {
      input = controlTypeOrId;
      if (state) control = findControl(state, controlTypeOrId);
      if (control) input = (control.name || '') + ' ' + (control.type || '') + ' ' + input;
    }
    var n = norm(input);
    if (/khi|gas/.test(n)) key = 'gas-detection';
    else if (/chong roi|chong roi|fall|diem neo/.test(n)) key = 'fall-protection';
    else if (/khong gian han che|confined|standby/.test(n)) key = 'confined-space';
    else if (/loto|co lap/.test(n)) key = 'loto';
    else if (/nang ha|cau lon|lifting|crane/.test(n)) key = 'lifting';
    else if (/pccc|phong chay|chua chay/.test(n)) key = 'fire-protection';
    else if (/lanh sau|nhiet do thap|cryogenic/.test(n)) key = 'cryogenic';
    else if (/giao thong|traffic/.test(n)) key = 'traffic';
    else if (/tran do|spill/.test(n)) key = 'spill-response';
    else if (/ra vao|access/.test(n)) key = 'access-control';
    var cfg = VERIFICATION_FREQUENCY_DAYS[key];
    return {
      controlType: key, label: cfg.label, days: cfg.days, basis: cfg.basis,
      controlId: control ? control.id : null,
      note: 'DEMO PARAMETER / PROPOSED — tần suất theo loại, KHÔNG áp chung 30 ngày cho mọi kiểm soát (RR-04).'
    };
  }

  // ---------- Gỡ lệnh dừng của chủ đầu tư (RR-03) ----------
  // Chỉ A1, hoặc người được A1 ủy quyền hợp lệ bằng văn bản, SAU KHI đủ xác minh
  // (mọi CC liên quan đã Có hiệu lực trở lại) mới được gỡ.
  // B1/B2/B3 KHÔNG được gỡ — kể cả trực ca đêm, kể cả "gỡ tạm" (xóa mâu thuẫn cũ:
  // ghi chú ca đêm trong file 06 §3.4 cho phép gỡ tạm đã bị bãi bỏ ở V1.1 demo).
  // EPC không bao giờ tự gỡ lệnh dừng của CĐT.
  function canLiftStopWork(state, role, stopWorkId, opts) {
    opts = opts || {};
    var now = nowOf(opts, state);
    var code = roleCode(role, opts);
    var shift = shiftOf(role, opts);
    var checks = [];
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    if (norm(sw.status) === 'da go') {
      return { ok: false, code: 'ALREADY_LIFTED', reason: 'Lệnh ' + stopWorkId + ' đã được gỡ trước đó' + (sw.releasedBy ? (' bởi ' + sw.releasedBy) : '') + '.' };
    }
    if (!code) return { ok: false, code: 'ROLE_REQUIRED', reason: 'Chưa xác định vai trò người gỡ (mô phỏng).' };
    if (code === 'B1' || code === 'B2' || code === 'B3') {
      return {
        ok: false, code: 'ROLE_NOT_AUTHORIZED',
        reason: code + ' không được gỡ lệnh dừng của chủ đầu tư' +
          (shift === 'night' ? ' — kể cả khi trực ca đêm (RR-03: đã xóa quy tắc "gỡ tạm ca đêm" cũ trong file 06 §3.4).' : '.') +
          ' Chỉ A1 hoặc người được A1 ủy quyền bằng văn bản, sau khi đủ xác minh, mới được gỡ.'
      };
    }
    if (code === 'A2') {
      if (!hasValidLiftDelegation(state, 'A2', stopWorkId, now)) {
        return { ok: false, code: 'DELEGATION_REQUIRED', reason: 'A2 chỉ được gỡ khi có ủy quyền hợp lệ bằng văn bản của A1 cho lệnh ' + stopWorkId + ' (Q3 P-A sửa đổi). Không tìm thấy ủy quyền còn hiệu lực.' };
      }
      checks.push('A2 có ủy quyền hợp lệ của A1.');
    } else if (code === 'A1') {
      checks.push('A1 — người có thẩm quyền gỡ (Q3).');
    } else {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: code + ' không có thẩm quyền gỡ lệnh dừng của chủ đầu tư. Chỉ A1 hoặc người được A1 ủy quyền bằng văn bản.' };
    }
    // Đủ xác minh: mọi CC liên quan phải Có hiệu lực trở lại.
    var ccIds = linkedControlIds(state, sw);
    var notEffective = [];
    ccIds.forEach(function (id) {
      var c = findControl(state, id);
      if (!c) notEffective.push(id + ' (không tìm thấy)');
      else if (norm(c.status) !== 'co hieu luc') notEffective.push(id + ' (' + c.status + ')');
    });
    if (notEffective.length) {
      return {
        ok: false, code: 'VERIFICATION_INCOMPLETE',
        reason: 'Chưa đủ xác minh để gỡ ' + stopWorkId + ': ' + notEffective.join(', ') + '. Khôi phục CC về Có hiệu lực (xác minh lại) trước khi gỡ.',
        checks: checks, pendingControls: notEffective
      };
    }
    checks.push(ccIds.length ? ('CC liên quan đã Có hiệu lực: ' + ccIds.join(', ') + '.') : 'Không có CC liên quan — xác minh hiện trường đã đủ.');
    return { ok: true, code: 'OK', reason: 'Đủ điều kiện gỡ: thẩm quyền hợp lệ + xác minh đủ.', checks: checks };
  }

  // 4 bước tách biệt — mỗi bước kiểm tra điều kiện riêng + ghi auditLog.
  // (1) về trạng thái an toàn → (2) gỡ Stop Work → (3) cấp lại PTW → (4) cho phép thực hiện lại.
  function returnToSafeState(state, stopWorkId, opts) {
    opts = opts || {};
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    if (sw.safeStateConfirmed === true) return { ok: true, code: 'OK', reason: 'Khu vực đã về trạng thái an toàn (đã xác nhận trước đó).', step: 1 };
    var ccIds = linkedControlIds(state, sw);
    var bad = ccIds.map(function (id) { return findControl(state, id); })
      .filter(function (c) { return c && norm(c.status) !== 'co hieu luc'; });
    if (bad.length) {
      return { ok: false, code: 'SAFE_STATE_NOT_CONFIRMED', step: 1, reason: 'Chưa về trạng thái an toàn: ' + bad.map(function (c) { return c.id + ' (' + c.status + ')'; }).join(', ') + '. Khôi phục CC trước.' };
    }
    sw.safeStateConfirmed = true;
    sw.safeStateConfirmedAt = nowOf(opts, state).toISOString();
    sw.safeStateConfirmedBy = roleCode(opts.actor || opts.role, opts) || state.currentRole || 'A1';
    if (!Array.isArray(sw.steps)) sw.steps = [];
    sw.steps.push('safe-state');
    audit(state, sw.safeStateConfirmedBy, 'stopwork-safe-state', stopWorkId + ': khu vực đã về trạng thái an toàn (bước 1/4).');
    return { ok: true, code: 'OK', reason: 'Khu vực đã về trạng thái an toàn.', step: 1 };
  }

  function liftStopWork(state, role, stopWorkId, opts) {
    opts = opts || {};
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    if (sw.safeStateConfirmed !== true && !(Array.isArray(sw.steps) && sw.steps.indexOf('safe-state') >= 0)) {
      return { ok: false, code: 'STEP_ORDER', reason: 'Chưa thực hiện bước 1 (về trạng thái an toàn) — không được gỡ Stop Work trước khi khu vực an toàn.' };
    }
    var can = canLiftStopWork(state, role, stopWorkId, opts);
    if (!can.ok) return can;
    var now = nowOf(opts, state);
    sw.status = 'Đã gỡ';
    sw.releasedBy = roleCode(role, opts);
    sw.releasedAt = now.toISOString();
    if (!Array.isArray(sw.steps)) sw.steps = [];
    sw.steps.push('lifted');
    audit(state, sw.releasedBy, 'stopwork-lifted', stopWorkId + ': đã gỡ lệnh dừng (bước 2/4) bởi ' + sw.releasedBy + ' sau khi đủ xác minh.');
    return { ok: true, code: 'OK', reason: 'Đã gỡ lệnh dừng ' + stopWorkId + '.', step: 2 };
  }

  function reissuePTW(state, role, stopWorkId, opts) {
    opts = opts || {};
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    if (norm(sw.status) !== 'da go') {
      return { ok: false, code: 'STEP_ORDER', reason: 'Chưa gỡ Stop Work (bước 2) — không được cấp lại PTW trước.' };
    }
    if (opts.swmsApproved !== true) {
      return { ok: false, code: 'SWMS_NOT_APPROVED', reason: 'Không cấp lại PTW khi SWMS chưa được phê duyệt (EPC phê duyệt ở Mode 2 — Q11; G4-1).' };
    }
    var now = nowOf(opts, state);
    var seq = (state.ptw || []).filter(function (p) { return String(p.id || '').indexOf('PTW-' + stopWorkId + '-RE') === 0; }).length + 1;
    var ptw = {
      id: 'PTW-' + stopWorkId + '-RE' + seq,
      contractor: sw.contractor || null, contractId: sw.contractId || null, zone: sw.zone || null,
      type: 'Cấp lại sau gỡ dừng (' + stopWorkId + ')', status: 'Đã cấp',
      swmsApproved: true, swmsId: opts.swmsId || null,
      issued: now.toISOString(), expiry: new Date(now.getTime() + 12 * 3600000).toISOString(),
      recordedByRole: roleCode(role, opts) || state.currentRole || 'A1',
      reissuedAfterStopWork: stopWorkId
    };
    if (!Array.isArray(state.ptw)) state.ptw = [];
    state.ptw.push(ptw);
    if (!Array.isArray(sw.steps)) sw.steps = [];
    sw.steps.push('ptw-reissued');
    sw.reissuedPtwId = ptw.id;
    audit(state, ptw.recordedByRole, 'ptw-reissued', ptw.id + ': cấp lại PTW sau khi gỡ ' + stopWorkId + ' (bước 3/4).');
    return { ok: true, code: 'OK', reason: 'Đã cấp lại PTW ' + ptw.id + '.', step: 3, ptwId: ptw.id };
  }

  function resumeWork(state, role, stopWorkId, opts) {
    opts = opts || {};
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    var steps = Array.isArray(sw.steps) ? sw.steps : [];
    if (steps.indexOf('safe-state') < 0 || steps.indexOf('lifted') < 0 || steps.indexOf('ptw-reissued') < 0) {
      return { ok: false, code: 'STEP_ORDER', reason: 'Chưa đủ 3 bước trước (an toàn → gỡ dừng → cấp lại PTW) — không cho phép thực hiện lại.' };
    }
    var now = nowOf(opts, state);
    sw.resumed = true;
    sw.resumedAt = now.toISOString();
    sw.resumedBy = roleCode(role, opts) || state.currentRole || 'A1';
    steps.push('resumed');
    audit(state, sw.resumedBy, 'work-resumed', stopWorkId + ': cho phép thực hiện lại (bước 4/4).');
    return { ok: true, code: 'OK', reason: 'Đã cho phép thực hiện lại sau ' + stopWorkId + '.', step: 4 };
  }

  function liftStopWorkFlow(state, role, stopWorkId, opts) {
    opts = opts || {};
    var done = [];
    var s1 = returnToSafeState(state, stopWorkId, opts);
    done.push({ step: 1, name: 'return-to-safe-state', ok: s1.ok, reason: s1.reason });
    if (!s1.ok) return { ok: false, code: s1.code, reason: s1.reason, steps: done };
    var s2 = liftStopWork(state, role, stopWorkId, opts);
    done.push({ step: 2, name: 'lift-stop-work', ok: s2.ok, reason: s2.reason });
    if (!s2.ok) return { ok: false, code: s2.code, reason: s2.reason, steps: done };
    var s3 = reissuePTW(state, role, stopWorkId, opts);
    done.push({ step: 3, name: 'reissue-ptw', ok: s3.ok, reason: s3.reason });
    if (!s3.ok) return { ok: false, code: s3.code, reason: s3.reason, steps: done };
    var s4 = resumeWork(state, role, stopWorkId, opts);
    done.push({ step: 4, name: 'resume-work', ok: s4.ok, reason: s4.reason });
    if (!s4.ok) return { ok: false, code: s4.code, reason: s4.reason, steps: done };
    return { ok: true, code: 'OK', reason: 'Hoàn thành 4 bước: an toàn → gỡ dừng → cấp lại PTW → thực hiện lại.', steps: done };
  }

  // ---------- Khôi phục một kiểm soát trọng yếu (Q-KT5) ----------
  // Mất hiệu lực / Suy giảm / Chờ xác minh lại → Có hiệu lực (qua xác minh lại có
  // bằng chứng). KHÔNG tự gỡ bất kỳ lệnh dừng nào — gỡ dừng là bước riêng do
  // người có thẩm quyền quyết (canLiftStopWork / liftStopWorkFlow).
  function restoreCriticalControl(state, controlId, opts) {
    opts = opts || {};
    var c = findControl(state, controlId);
    if (!c) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy kiểm soát trọng yếu ' + controlId + '.' };
    if (norm(c.status) === 'het hieu luc') {
      return { ok: false, code: 'TERMINAL_STATE', reason: controlId + ' đang Hết hiệu lực (trạng thái cuối — T-15: không kích hoạt lại; muốn dùng lại phải đăng ký CC mới).' };
    }
    if (norm(c.status) === 'co hieu luc') {
      return { ok: true, code: 'OK', reason: controlId + ' đã Có hiệu lực — không cần khôi phục.', changed: false, stopWorksUnchanged: true };
    }
    if (!opts.verifiedBy) return { ok: false, code: 'VERIFIER_REQUIRED', reason: 'Khôi phục CC cần người xác minh (verifiedBy) — không khôi phục bằng lời nói.' };
    if (!opts.evidence) return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Khôi phục CC cần bằng chứng xác minh lại (evidence: biên bản kiểm chứng / mã CVR).' };
    var now = nowOf(opts, state);
    var from = c.status;
    c.status = 'Có hiệu lực';
    c.lastVerified = now.toISOString().slice(0, 10);
    c.verifiedBy = opts.verifiedBy;
    if (!Array.isArray(c.history)) c.history = [];
    c.history.push({ at: now.toISOString(), by: opts.verifiedBy, from: from, to: 'Có hiệu lực', note: opts.note || 'Xác minh lại đạt — khôi phục hiệu lực.', evidence: opts.evidence });
    if (!Array.isArray(state.controlVerifications)) state.controlVerifications = [];
    state.controlVerifications.push({
      id: 'CVR-' + controlId + '-RESTORE-' + now.toISOString().slice(0, 10),
      criticalControlId: controlId, verificationCheckId: null,
      verifiedBy: opts.verifiedBy, verifiedAt: now.toISOString(), result: 'Có hiệu lực',
      evidenceDocId: opts.evidence, nextVerificationDate: null,
      note: 'Khôi phục sau ' + from + ' (mô phỏng). Tần suất xác minh tiếp theo: ' + verificationFrequency(c).days + ' ngày.',
      transition: 'T-11 (Chờ xác minh lại → Có hiệu lực)'
    });
    audit(state, opts.verifiedBy, 'critical-control-restored', controlId + ': ' + from + ' → Có hiệu lực (bằng chứng: ' + opts.evidence + '). KHÔNG tự gỡ lệnh dừng nào.');
    return { ok: true, code: 'OK', reason: controlId + ' đã khôi phục về Có hiệu lực. Lưu ý: không có lệnh dừng nào được tự gỡ theo.', changed: true, control: c, stopWorksUnchanged: true };
  }

  // ---------- Do Not Use: 3 mức phân biệt (file 09 §3.4, Q3) ----------
  // - "hạn chế xét thầu tạm thời": hạng D 1 kỳ → Operating Eligibility "Không được
  //   xét thầu mới", hoặc tiền kiểm hết hạn (Q-KT7) chặn mời thầu mới — TẠM THỜI,
  //   không phải Do Not Use.
  // - "đề xuất Do Not Use": đủ điều kiện §3.4 (FAT / TRIR > 0,50 kèm NCR Major quá
  //   hạn / hạng D 2 kỳ liên tiếp / 23 lỗi nghiêm trọng lặp lại) — mới là ĐỀ XUẤT.
  // - "Do Not Use chính thức": chỉ khi cấp có thẩm quyền hợp đồng/GĐDA quyết bằng
  //   văn bản (A6 đánh giá, A1 ý kiến HSE). Scorecard KHÔNG tự quyết mức này.
  function classifyDoNotUse(state, contractorId, nowInput) {
    var now = nowInput ? parseTime(nowInput) : null;
    var contractor = (state.contractors || []).find(function (c) { return c.id === contractorId; }) || null;
    var contracts = (state.contracts || []).filter(function (c) { return c.contractorId === contractorId; });
    var contractIds = contracts.map(function (c) { return c.id; });
    var triggers = [];
    var hours = 0;
    (state.contractHoursYTD || []).forEach(function (r) {
      if (contractIds.indexOf(r.contractId) >= 0) hours += (r.hoursWorkedYTD || 0);
    });
    var recs = (state.incidents || []).filter(function (i) {
      return contractIds.indexOf(i.contractId) >= 0 && ['FAT', 'LTI', 'MTC', 'RWDC'].indexOf(String(i.type).toUpperCase()) >= 0;
    });
    var hasFAT = recs.some(function (i) { return String(i.type).toUpperCase() === 'FAT'; });
    if (hasFAT) triggers.push('FAT trong kỳ');
    var trir = hours > 0 ? recs.length * 200000 / hours : null;
    var kpi = (typeof window !== 'undefined' && window.CCC && window.CCC.KPI) ? window.CCC.KPI : null;
    var ncrOver = kpi ? kpi.overdueNCR(state, now || SNAPSHOT_DEFAULT) : { items: [] };
    var majorOverdue = ncrOver.items.filter(function (i) {
      return contractIds.indexOf(i.contractId) >= 0 && norm(i.level) === 'major';
    }).length;
    if (trir != null && trir > 0.50 && majorOverdue > 0) triggers.push('TRIR ' + trir.toFixed(2) + ' > 0,50 kèm ' + majorOverdue + ' NCR Major quá hạn');
    var gradesD = [];
    contracts.forEach(function (c) {
      if (!kpi) return;
      var sc = kpi.scorecard(state, c.id, now || SNAPSHOT_DEFAULT);
      if (sc && sc.performanceRating && sc.performanceRating.grade === 'D') gradesD.push(c.id);
    });
    if (gradesD.length) triggers.push('Hạng D 1 kỳ (' + gradesD.join(', ') + ') — hạn chế xét thầu tạm thời, chưa đủ đề xuất Do Not Use nếu chỉ 1 kỳ');
    var prequalExpired = (state.prequalifications || []).some(function (p) {
      return p.contractorId === contractorId && norm(p.status) === 'het han';
    });
    if (contractor && contractor.doNotUse === true) {
      return { contractorId: contractorId, stage: 'formal', label: 'Do Not Use (chính thức)', triggers: triggers, decidedBy: 'Cấp có thẩm quyền hợp đồng/GĐDA (quyết định đã có trong hồ sơ)', note: 'Đã có quyết định Do Not Use chính thức — khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp.' };
    }
    if (hasFAT || (trir != null && trir > 0.50 && majorOverdue > 0)) {
      return { contractorId: contractorId, stage: 'proposed', label: 'Đề xuất Do Not Use', triggers: triggers, decidedBy: null, note: 'Đủ điều kiện ĐỀ XUẤT (§3.4). Quyết định cuối thuộc cấp có thẩm quyền hợp đồng/GĐDA, sau khi A6 đánh giá + A1 đưa ý kiến HSE — scorecard không tự quyết.' };
    }
    if (gradesD.length || prequalExpired) {
      return { contractorId: contractorId, stage: 'temporary-restriction', label: 'Hạn chế xét thầu tạm thời', triggers: triggers, decidedBy: null, note: 'Chưa phải Do Not Use: chỉ hạn chế xét thầu mới / huy động mới tạm thời (hạng D 1 kỳ, hoặc tiền kiểm hết hạn — Q-KT7).' };
    }
    return { contractorId: contractorId, stage: 'none', label: 'Không có hạn chế', triggers: triggers, decidedBy: null, note: 'Chưa đủ điều kiện đề xuất Do Not Use; scorecard không tự đình chỉ hợp đồng.' };
  }

  function proposeDoNotUse(state, role, contractorId, grounds) {
    var code = roleCode(role, {});
    if (code !== 'A6' && code !== 'A1') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A6 (đánh giá) hoặc A1 (ý kiến HSE) được đề xuất Do Not Use (Q3). ' + (code || '(không rõ vai trò)') + ' không có thẩm quyền đề xuất.' };
    }
    if (!grounds) return { ok: false, code: 'GROUNDS_REQUIRED', reason: 'Đề xuất Do Not Use cần nêu căn cứ (§3.4: FAT / TRIR / NCR Major quá hạn / hạng D 2 kỳ / 23 lỗi nghiêm trọng).' };
    if (!Array.isArray(state.doNotUseProposals)) state.doNotUseProposals = [];
    var proposal = {
      id: 'DNU-PROP-' + String(state.doNotUseProposals.length + 1).padStart(3, '0'),
      contractorId: contractorId, proposedBy: code, grounds: grounds,
      status: 'Chờ quyết định', proposedAt: new Date().toISOString()
    };
    state.doNotUseProposals.push(proposal);
    audit(state, code, 'donotuse-proposed', contractorId + ': đề xuất Do Not Use (' + grounds + ') — chờ cấp có thẩm quyền hợp đồng/GĐDA quyết.');
    return { ok: true, code: 'OK', reason: 'Đã ghi đề xuất Do Not Use cho ' + contractorId + ' — chờ quyết định chính thức.', proposal: proposal };
  }

  function decideDoNotUse(state, role, contractorId, decision, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    if (code !== 'contract-authority' && code !== 'GĐDA' && code !== 'GDDA') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ cấp có thẩm quyền hợp đồng / Giám đốc Dự án mới được quyết Do Not Use (Q3). ' + (code || '(không rõ vai trò)') + ' không có thẩm quyền quyết — A1 chỉ đưa ý kiến HSE, A6 chỉ đánh giá.' };
    }
    var contractor = (state.contractors || []).find(function (c) { return c.id === contractorId; });
    if (!contractor) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy nhà thầu ' + contractorId + '.' };
    if (!Array.isArray(state.doNotUseDecisions)) state.doNotUseDecisions = [];
    var rec = {
      contractorId: contractorId, decidedBy: code, decision: decision,
      basis: opts.basis || '', decidedAt: new Date().toISOString()
    };
    state.doNotUseDecisions.push(rec);
    if (decision === 'approve') {
      contractor.doNotUse = true;
      audit(state, code, 'donotuse-decided', contractorId + ': Do Not Use CHÍNH THỨC (quyết định bằng văn bản — ' + (opts.basis || 'không ghi căn cứ') + ').');
      return { ok: true, code: 'OK', reason: contractorId + ' đã bị Do Not Use chính thức.', decision: rec };
    }
    if (decision === 'reject') {
      audit(state, code, 'donotuse-rejected', contractorId + ': đề xuất Do Not Use bị từ chối.');
      return { ok: true, code: 'OK', reason: 'Đề xuất Do Not Use cho ' + contractorId + ' đã bị từ chối.', decision: rec };
    }
    return { ok: false, code: 'DECISION_INVALID', reason: 'decision phải là "approve" hoặc "reject".' };
  }

  // Sự cố tử vong / nghiêm trọng: kích hoạt ứng phó + điều tra + xem xét chế tài
  // theo thẩm quyền (mô phỏng). KHÔNG tự quyết Do Not Use, KHÔNG tự đình chỉ
  // vĩnh viễn — chỉ giữ Tạm đình chỉ toàn bộ chờ điều tra + quyết định A1.
  function handleFatalIncident(state, incidentId, opts) {
    opts = opts || {};
    var inc = (state.incidents || []).find(function (i) { return i.id === incidentId; }) || null;
    if (!inc) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy sự cố ' + incidentId + '.' };
    var type = String(inc.type || '').toUpperCase();
    var serious = type === 'FAT' || norm(inc.severity || '') === 'nghiem trong' || opts.serious === true;
    if (!serious) {
      return { ok: false, code: 'NOT_FATAL_OR_SERIOUS', reason: inc.id + ' (' + inc.type + ') không phải sự cố tử vong/nghiêm trọng — xử lý theo luồng sự cố thông thường (§3.8), không kích hoạt quy trình này.' };
    }
    var actions = [
      'Ứng phó khẩn cấp theo ERP (A8 chủ trì; kênh liên lạc hiện trường độc lập — điện thoại/bộ đàm).',
      'Bảo vệ hiện trường + dừng việc phạm vi liên quan (Stop Work).',
      'Điều tra sự cố theo mốc 4h (báo ban đầu) – 5d (báo cáo tạm thời) – 20d – 60d (báo cáo cuối cùng).',
      'Xem xét chế tài theo thẩm quyền: A6 đánh giá, A1 đưa ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết (mô phỏng) — chưa phải quyết định Do Not Use.',
      'Contractual Status → Đề xuất Do Not Use (chưa phải quyết định chính thức).'
    ];
    var contract = (state.contracts || []).find(function (c) { return c.id === inc.contractId; });
    if (contract) {
      contract.incidentHold = { incidentId: incidentId, status: 'Tạm đình chỉ toàn bộ — chờ điều tra + quyết định A1', at: new Date().toISOString() };
    }
    if (!Array.isArray(state.incidentResponses)) state.incidentResponses = [];
    state.incidentResponses.push({ incidentId: incidentId, type: inc.type, actions: actions, at: new Date().toISOString(), status: 'Đang điều tra' });
    audit(state, opts.actor || state.currentRole || 'A1', 'fatal-incident-response', incidentId + ' (' + inc.type + '): đã kích hoạt ứng phó + điều tra + xem xét chế tài theo thẩm quyền.');
    return { ok: true, code: 'OK', reason: 'Đã kích hoạt ứng phó + điều tra cho ' + incidentId + '.', actions: actions, requiresDecisionBy: 'A1 (quyết đình chỉ/tiếp tục sau điều tra) + cấp có thẩm quyền hợp đồng/GĐDA (quyết Do Not Use, nếu đề xuất).', contractHold: !!contract };
  }

  // ---------- RR-01: WorkPlan tách khỏi ExecutionAuthorization ----------
  // Tạo WorkPlan được ngay cả khi gate chưa đạt; chỉ ExecutionAuthorization
  // (cho phép thực hiện — G3/G4) mới bị chặn khi gate chưa đạt.
  function createWorkPlan(state, workPlan) {
    if (!workPlan || !workPlan.id || !workPlan.contractId) {
      return { ok: false, code: 'INVALID', reason: 'WorkPlan cần ít nhất id + contractId.' };
    }
    if ((state.workPlans || []).some(function (w) { return w.id === workPlan.id; })) {
      return { ok: false, code: 'DUPLICATE', reason: 'Đã có WorkPlan ' + workPlan.id + '.' };
    }
    var wp = JSON.parse(JSON.stringify(workPlan));
    wp.executionAuthorizationId = null;
    if (!Array.isArray(state.workPlans)) state.workPlans = [];
    state.workPlans.push(wp);
    audit(state, state.currentRole || 'A1', 'workplan-created', wp.id + ': đã tạo WorkPlan cho ' + wp.contractId + ' (tạo được ngay cả khi gate chưa đạt — RR-01; chưa phải giấy phép thực hiện).');
    return { ok: true, code: 'OK', reason: 'Đã tạo WorkPlan ' + wp.id + ' (chưa có ExecutionAuthorization).', workPlan: wp };
  }

  function gateG3For(state, contractId) {
    return (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G3'; }) || null;
  }

  function requestExecutionAuthorization(state, role, workPlanId, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    var wp = (state.workPlans || []).find(function (w) { return w.id === workPlanId; });
    if (!wp) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy WorkPlan ' + workPlanId + '.' };
    if (wp.executionAuthorizationId) {
      return { ok: false, code: 'ALREADY_AUTHORIZED', reason: 'WorkPlan ' + workPlanId + ' đã có ExecutionAuthorization ' + wp.executionAuthorizationId + '.' };
    }
    var gate = gateG3For(state, wp.contractId);
    if (!gate) return { ok: false, code: 'GATE_NOT_FOUND', reason: 'Không tìm thấy gate G3 cho hợp đồng ' + wp.contractId + ' — chưa thể cấp ExecutionAuthorization.' };
    if (norm(gate.status) === 'dat co dieu kien') {
      if (code !== 'A1') {
        return { ok: false, code: 'GATE_CONDITIONAL_A1_ONLY', reason: 'Gate G3 của ' + wp.contractId + ' chỉ Đạt có điều kiện — chỉ A1 mới quyết cho phép làm việc có điều kiện (Q3 P-A sửa đổi). ' + (code || '') + ' không đủ thẩm quyền.' };
      }
    } else if (norm(gate.status) === 'dat') {
      if (code !== 'A2' && code !== 'A1') {
        return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A2 (thường) hoặc A1 mới bấm cho phép làm việc ở G3 (Q3). ' + (code || '') + ' không đủ thẩm quyền.' };
      }
    } else {
      return { ok: false, code: 'GATE_NOT_PASSED', reason: 'Gate G3 của ' + wp.contractId + ' đang "' + gate.status + '" — chưa đạt nên KHÔNG cấp ExecutionAuthorization (RR-01). WorkPlan vẫn tồn tại, chỉ chưa được thực hiện.' };
    }
    var auth = {
      id: 'EA-' + workPlanId, workPlanId: workPlanId, contractId: wp.contractId,
      gateCode: 'G3', gateId: gate.id, gateStatus: gate.status,
      status: 'Đã cấp', issuedBy: code, issuedAt: nowOf(opts, state).toISOString(),
      scope: gate.scope || wp.scope || null
    };
    if (!Array.isArray(state.executionAuthorizations)) state.executionAuthorizations = [];
    state.executionAuthorizations.push(auth);
    wp.executionAuthorizationId = auth.id;
    audit(state, code, 'execution-authorized', auth.id + ': cấp ExecutionAuthorization cho ' + workPlanId + ' (G3: ' + gate.status + ') bởi ' + code + '.');
    return { ok: true, code: 'OK', reason: 'Đã cấp ExecutionAuthorization ' + auth.id + ' cho ' + workPlanId + '.', authorization: auth };
  }

  window.CCC = window.CCC || {};
  window.CCC.Rules = {
    VERIFICATION_FREQUENCY_DAYS: VERIFICATION_FREQUENCY_DAYS,
    verificationFrequency: verificationFrequency,
    canLiftStopWork: canLiftStopWork,
    returnToSafeState: returnToSafeState,
    liftStopWork: liftStopWork,
    reissuePTW: reissuePTW,
    resumeWork: resumeWork,
    liftStopWorkFlow: liftStopWorkFlow,
    restoreCriticalControl: restoreCriticalControl,
    classifyDoNotUse: classifyDoNotUse,
    proposeDoNotUse: proposeDoNotUse,
    decideDoNotUse: decideDoNotUse,
    handleFatalIncident: handleFatalIncident,
    createWorkPlan: createWorkPlan,
    requestExecutionAuthorization: requestExecutionAuthorization,
    gateG3For: gateG3For
  };
})();
