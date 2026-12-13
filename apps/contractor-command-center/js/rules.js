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
    'fall-protection':    { days: 7,  label: 'Chống rơi / rào chắn sinh mạng — làm việc trên cao', basis: 'Kiểm soát sinh mạng mép sàn: kiểm chứng đầu ca + định kỳ 7 ngày; suy giảm tối đa 7 ngày.' },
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
  // AUD-001: audit log ghi cả snapshotTs (giờ mô phỏng) và machineTs (giờ máy)
  // riêng. ts = snapshotTs để mọi mốc nghiệp vụ nhất quán với snapshot.
  function audit(state, actor, action, detail) {
    if (!state) return;
    if (!Array.isArray(state.auditLog)) state.auditLog = [];
    var snap = nowOf({}, state).toISOString();
    /* AUD-E12: A1 ghi nhận thay vai khác — actor trong audit là vai THẬT đang
       mô phỏng (A1), vai được ghi thay nằm ở onBehalfOf + ghi rõ trong detail.
       Không ghi hành động dưới tên vai khác một cách mờ vết. */
    var claimed = actor || state.currentRole || 'A1';
    var onBehalf = state.currentRole === 'A1' && claimed !== 'A1';
    var entry = { ts: snap, snapshotTs: snap, machineTs: new Date().toISOString(),
      actor: onBehalf ? 'A1' : claimed, action: action,
      detail: (onBehalf
        ? '[Ghi nhận thay vai ' + claimed + ' bởi A1 — vai thật đang mô phỏng: A1] ' : '')
        + (detail || '') };
    if (onBehalf) { entry.recordedBy = 'A1'; entry.simulatedRole = 'A1'; entry.onBehalfOf = claimed; }
    state.auditLog.push(entry);
  }
  /* I2: Stop Work đang mở = mọi trạng thái chưa "Đã gỡ" (whitelist chuẩn
     Đang dừng/Đang khắc phục/Chờ gỡ/Đã gỡ ở WsCore) — chỉ nguyên văn "Đã gỡ" mới đóng. */
  function isStopWorkOpen(sw) { return !!sw && sw.status !== 'Đã gỡ'; }
  /* J1/J2/U09: một định nghĩa với WsCore — CC chặn việc = Mất/Hết hiệu lực;
     induction fail-closed (chỉ true); FAT chuẩn hoá biến thể type/classification. */
  function wsCore() { return (typeof window !== 'undefined' && window.CCC && window.CCC.WsCore) || null; }
  function isCcBlocking(c) {
    var core = wsCore();
    if (core && core.isCcBlocking) return core.isCcBlocking(c);
    var n = norm(c && c.status); return n === 'mat hieu luc' || n === 'het hieu luc';
  }
  /* K1: CC chặn việc trong state — CC cũ đã thay thế hợp lệ không còn chặn. */
  function blockingCcs(state, list) {
    var core = wsCore();
    if (core && core.blockingCriticalControls) return core.blockingCriticalControls(state, list);
    return (list || []).filter(isCcBlocking);
  }
  function incidentType(i) {
    var core = wsCore();
    if (core && core.canonicalIncidentType) return core.canonicalIncidentType(i);
    return String((i && i.type) || '').trim().toUpperCase();
  }
  /* Thẩm quyền mô phỏng một nguồn với WsCore: GUEST chỉ đọc (khai role khác
     không nâng quyền); vai thường khai role khác vai mô phỏng là spoof; chỉ
     A1 quản trị workspace được ghi nhận thay vai. */
  function actorGuard(state, role, actionLabel) {
    var current = (state && state.currentRole) || '';
    if (!current)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        reason: 'Chưa xác định vai trò mô phỏng — không thực hiện ' + (actionLabel || 'thao tác') + ' (deny-by-default).' };
    if (current === 'GUEST')
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        reason: 'Khách xem (GUEST) chỉ đọc — không được ' + (actionLabel || 'thực hiện thao tác')
          + (role && role !== 'GUEST' ? ' (khai vai "' + role + '" không nâng quyền được)' : '') + '.' };
    if (role && current && role !== current && current !== 'A1')
      return { ok: false, blocked: true, code: 'ACTOR_SPOOF',
        reason: 'Vai khai "' + role + '" không trùng vai đang mô phỏng "' + current + '" — không thao tác thay vai khác.' };
    if (role && current === 'A1' && role !== 'A1') {
      /* AUD-E12: dấu vết ghi-thay tường minh, chống trùng trong cùng thao tác. */
      if (!Array.isArray(state.auditLog)) state.auditLog = [];
      var last = state.auditLog[state.auditLog.length - 1];
      var nowMs = Date.now();
      if (!(last && last.action === 'actor-on-behalf' && last.onBehalfOf === role
          && last.detail.indexOf(actionLabel || '') >= 0 && nowMs - (last._ms || 0) < 2000)) {
        var snap2 = nowOf({}, state).toISOString();
        state.auditLog.push({ ts: snap2, snapshotTs: snap2, machineTs: new Date(nowMs).toISOString(),
          _ms: nowMs, actor: 'A1', recordedBy: 'A1', simulatedRole: 'A1', onBehalfOf: role,
          action: 'actor-on-behalf',
          detail: 'Ghi nhận thay vai ' + role + ' bởi A1 (vai thật đang mô phỏng: A1) — '
            + (actionLabel || 'thao tác') + '. Mô phỏng single-user: đây là ghi nhận thay, không phải '
            + role + ' tự thực hiện.' });
      }
    }
    return null;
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
    // HSE-017: loại kiểm soát khai báo (controlType) quyết định tần suất;
    // khớp từ khóa tên chỉ là fallback cho bản ghi cũ chưa khai báo.
    if (control && control.controlType && VERIFICATION_FREQUENCY_DAYS[control.controlType]) {
      key = control.controlType;
      var cfg0 = VERIFICATION_FREQUENCY_DAYS[key];
      return { controlType: key, label: cfg0.label, days: cfg0.days, basis: cfg0.basis,
        controlId: control.id || null,
        note: 'DEMO PARAMETER — tần suất theo loại kiểm soát khai báo, không áp chung 30 ngày.' };
    }
    if (typeof controlTypeOrId === 'string' && VERIFICATION_FREQUENCY_DAYS[controlTypeOrId]) key = controlTypeOrId;
    var n = norm(input);
    if (key !== 'default') { /* đã xác định theo mã loại */ }
    else if (/khi|gas/.test(n)) key = 'gas-detection';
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
      note: 'DEMO PARAMETER — tần suất theo loại kiểm soát, không áp chung 30 ngày.'
    };
  }

  // ---------- Helpers dùng chung cho Stop Work / PTW (AUD-006, AUD-022, T-16) ----------
  var RESTORE_ROLES = ['A1', 'A2', 'B1', 'B2', 'B3']; // RACI: chỉ các vai này được khôi phục CC
  function otherActiveStopWorks(state, exceptId, zone, contractId) {
    return (state.stopWorks || []).filter(function (s) {
      if (s.id === exceptId) return false;
      if (!isStopWorkOpen(s)) return false;
      if (zone && s.zone !== zone) return false;
      // QA-005: phạm vi dừng là KHU VỰC — lệnh dừng của hợp đồng khác cùng khu
      // vực vẫn chặn gỡ/nối lại việc (nhất quán với issuePTW).
      return true;
    });
  }
  function canActOnStopWork(state, role, stopWorkId, opts) {
    var code = roleCode(role, opts);
    if (code === 'A1') return { ok: true };
    if (code === 'A2' && hasValidLiftDelegation(state, 'A2', stopWorkId, nowOf(opts, state))) return { ok: true };
    return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: (code || '(không rõ vai trò)') + ' không có thẩm quyền thao tác Stop Work ' + stopWorkId + ' (chỉ A1, hoặc A2 có ủy quyền bằng văn bản của A1).' };
  }
  // G3/G4 chặn "xác nhận thực hiện" (T-16): G3 phải Đạt/Đạt có điều kiện và chưa
  // hết hiệu lực (validUntil); G4 không được ở trạng thái từ chối/chưa đạt.
  // Lưu ý ngữ nghĩa seed: G4 "Đang thực hiện" là trạng thái thi công bình thường
  // (37/46 hợp đồng) — KHÔNG phải chặn; chỉ "Từ chối"/"Chưa đạt" mới chặn.
  function gateBlocking(state, contractId, opts) {
    var now = nowOf(opts, state);
    var g3 = (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G3'; });
    var g4 = (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G4'; });
    if (g3 && ['dat', 'dat co dieu kien', 'du dieu kien'].indexOf(norm(g3.status)) < 0) {
      return { blocked: true, code: 'GATE_NOT_PASSED', reason: 'Gate G3 của ' + contractId + ' đang "' + g3.status + '" — chưa đạt nên không xác nhận thực hiện.' };
    }
    if (g3 && g3.validUntil) {
      var vu = parseTime(g3.validUntil);
      if (vu && vu.getTime() < now.getTime()) {
        return { blocked: true, code: 'GATE_EXPIRED', reason: 'Gate G3 của ' + contractId + ' đã hết hiệu lực (' + g3.validUntil + ') — cần đánh giá lại trước khi xác nhận thực hiện.' };
      }
    }
    /* Workspace thật: trạng thái cổng G4 tính từ hồ sơ bắt buộc thật
       (gateEvaluation), không đọc bản ghi cổng G4 cũ chưa đồng bộ.
       Present fixture/seed giữ ngữ nghĩa bản ghi cổng như cũ. */
    var coreGate = wsCore();
    if (coreGate && coreGate.gateEvaluation
        && (state.mode === 'workspace' || state.version === 'ccc-workspace-v61')) {
      try {
        var evG4 = coreGate.gateEvaluation(state, contractId, 'G4', opts && opts.now);
        if (evG4.blockers.length)
          return { blocked: true, code: 'GATE_NOT_PASSED', reason: 'Gate G4 của ' + contractId
            + ' chưa đủ hồ sơ bắt buộc: ' + evG4.blockers.slice(0, 3).map(function (b) { return b.reason; }).join('; ') };
        return { blocked: false };
      } catch (e) { /* fallback bản ghi cổng bên dưới */ }
    }
    if (g4 && (/tu choi|chua dat|chua du|chua ap dung/.test(norm(g4.status || '')))) {
      return { blocked: true, code: 'GATE_NOT_PASSED', reason: 'Gate G4 của ' + contractId + ' đang "' + g4.status + '" — chưa đạt nên không xác nhận thực hiện.' };
    }
    return { blocked: false };
  }

  // ---------- Helpers kiểm tra dùng chung (vòng sửa sau review) ----------
  function trimStr(v) { return String(v == null ? '' : v).trim(); }
  // Bằng chứng phải là mã biên bản có cấu trúc (chữ+số/gạch), không phải chuỗi
  // tự do/khoảng trắng/"xxx" (HSE-006/017, QA-014).
  function evidenceOk(v) {
    var t = trimStr(v);
    return t.length >= 5 && /^[A-Za-z0-9][A-Za-z0-9\-_\/.]*$/.test(t) && /[0-9]/.test(t) && /[-_\/]/.test(t);
  }
  function findContract(state, id) {
    return (state.contracts || []).find(function (c) { return c.id === id; }) || null;
  }
  // Hợp đồng không được bắt đầu/cấp phép việc mới (HSE-004/005, QA-003/004).
  function contractBlock(state, contract) {
    if (!contract) return { blocked: true, code: 'CONTRACT_NOT_FOUND', reason: 'Không tìm thấy hợp đồng.' };
    var contractor = (state.contractors || []).find(function (c) { return c.id === contract.contractorId; });
    if (contractor && contractor.doNotUse === true) return { blocked: true, code: 'DO_NOT_USE', reason: 'Nhà thầu ' + contractor.id + ' đang Do Not Use chính thức — không cấp PTW/EA.' };
    var lc = norm(contract.lifecycleState || '');
    if (lc === 'tam dinh chi') return { blocked: true, code: 'CONTRACT_SUSPENDED', reason: 'Hợp đồng ' + contract.id + ' đang Tạm đình chỉ — không cấp PTW/EA việc mới.' };
    if (lc === 'da dong hop dong' || lc === 'da dong' || lc === 'da hoan thanh' || contract.archived)
      return { blocked: true, code: 'CONTRACT_CLOSED', reason: 'Hợp đồng ' + contract.id + ' đã đóng/hoàn thành/lưu trữ — không cấp PTW/EA việc mới.' };
    var openFat = (state.incidents || []).filter(function (i) {
      return i && i.contractId === contract.id && incidentType(i) === 'FAT'
        && !/da dong|hoan thanh|closed/.test(norm(i.status || '')) && i.responseClosed !== true && !i.closedAt;
    });
    if (openFat.length) return { blocked: true, code: 'FAT_RESPONSE_OPEN',
      reason: 'Sự cố tử vong đang mở/đang ứng phó (' + openFat.map(function (i) { return i.id; }).join(', ')
        + ') — giữ phạm vi liên quan chờ điều tra + quyết định cấp có thẩm quyền; FAT lịch sử đã đóng không tự đình chỉ toàn bộ.' };
    if (lc === 'dang rut quan') return { blocked: true, code: 'CONTRACT_DEMOBILISING', reason: 'Hợp đồng ' + contract.id + ' đang rút quân — không cấp PTW/EA việc mới ngoài phạm vi rút quân đã duyệt.' };
    if (contract.incidentHold) return { blocked: true, code: 'INCIDENT_HOLD', reason: 'Hợp đồng ' + contract.id + ' đang bị giữ phạm vi do sự cố nghiêm trọng — chờ quyết định A1.' };
    return { blocked: false };
  }
  /* Cổng nghĩa vụ PTW_ISSUE (Phase 1.1 A1/A2): một nguồn quy tắc ở
     WsCore.obligationGateReasons — xác định nghĩa vụ áp dụng ngay tại
     cổng theo phạm vi việc, chưa sinh nhiệm vụ không phải tuân thủ.
     Fallback khi Rules chạy độc lập không có WsCore/V7: lọc nhiệm vụ
     đã sinh (giới hạn đã ghi trong báo cáo Phase 1.1). */
  function obligationGate(state, action, contractId, opts, scope) {
    var core = wsCore();
    if (core && core.obligationGateReasons)
      return core.obligationGateReasons(state, action, contractId, opts && opts.now, scope || {});
    var tasks = state.obligationTasks || [];
    var nowMs = nowOf(opts, state).getTime();
    return tasks.filter(function (t) {
      if (!t || t.state === 'VERIFIED') return false;
      if (!t.blocking || (t.blocking.blocks || []).indexOf(action) < 0) return false;
      if (contractId && t.contractId !== contractId && t.subjectType !== 'project'
          && (t.contractId || t.subjectType)) return false;
      var dueMs = t.dueAt ? new Date(t.dueAt).getTime() : NaN;
      return isNaN(dueMs) || dueMs <= nowMs;
    }).map(function (t) {
      return 'Nghĩa vụ chặn cổng ' + action + ' chưa xác minh: ' + t.id
        + (t.title ? ' · ' + t.title : '') + ' (trạng thái ' + (t.state || 'OPEN') + ').';
    });
  }
  // SWMS phải đúng hợp đồng/khu vực/phạm vi + còn hiệu lực (HSE-004).
  // Gói quản lý trực tiếp: thêm hai khóa Ban thi công + Ban HSSE (D6).
  function swmsCheck(state, swmsId, contractId, zone, opts) {
    var now = nowOf(opts, state);
    var swms = (state.swms || []).find(function (w) { return w.id === swmsId; }) || null;
    if (!swmsId || !swms) return { ok: false, code: 'SWMS_NOT_FOUND', reason: 'SWMS ' + (swmsId || '(chưa chọn)') + ' không có trong sổ đăng ký SWMS — phải chọn SWMS thật, không mặc định "đã duyệt".' };
    var contract = contractId ? findContract(state, contractId) : null;
    var direct = !!contract && contract.mode !== 'Mode 2';
    var approved = swms.approved === true || /da phe duyet|^da duyet$/.test(norm(swms.status || ''));
    if (!approved) return { ok: false, code: 'SWMS_NOT_APPROVED', reason: 'SWMS ' + swms.id + ' đang "' + swms.status + '" — chưa phê duyệt nên không cấp phép.' };
    if (contractId && swms.contractId && swms.contractId !== contractId) {
      return { ok: false, code: 'SWMS_CONTRACT_MISMATCH', reason: 'SWMS ' + swms.id + ' thuộc hợp đồng ' + swms.contractId + ', không dùng cho ' + contractId + ' được.' };
    }
    if (zone && swms.zone && swms.zone !== zone) {
      return { ok: false, code: 'SWMS_ZONE_MISMATCH', reason: 'SWMS ' + swms.id + ' áp dụng cho khu vực ' + swms.zone + ', không phải ' + zone + '.' };
    }
    var swExpiry = swms.validUntil || swms.expiryDate;
    if (swExpiry && parseTime(swExpiry) && parseTime(swExpiry).getTime() < now.getTime()) {
      return { ok: false, code: 'SWMS_EXPIRED', reason: 'SWMS ' + swms.id + ' đã hết hiệu lực (' + swExpiry + ').' };
    }
    if (direct && !(trimStr(swms.constructionLockBy) && trimStr(swms.hsseLockBy)
        && norm(swms.constructionLockBy) !== norm(swms.hsseLockBy))) {
      return { ok: false, code: 'SWMS_TWO_LOCK_REQUIRED', reason: 'SWMS ' + swms.id
        + ' gói quản lý trực tiếp chưa đủ hai khóa Ban thi công + Ban HSSE (hai khóa khác nhau) — khóa HSSE/khóa thi công còn thiếu, không cấp PTW.' };
    }
    return { ok: true, swms: swms };
  }
  // Hạn chế ứng cứu (ERW) theo khu vực/ca/loại việc (HSE-004/011).
  function erwRestriction(state, zone, type, shift) {
    var erw = state.emergencyReadiness || {};
    var isNight = shift === 'night' || /dem|night/.test(norm(shift || ''));
    var isWater = /mat nuoc|water/.test(norm(type || ''));
    var gaps = (erw.gaps || []).filter(function (g) {
      if (g.zone !== zone) return false;
      if (norm(g.status) === 'da bo sung du' || norm(g.status) === 'da dong') return false;
      if (g.appliesTo === 'night-work') return isNight;
      if (g.appliesTo === 'water-work') return isWater;
      return true;
    });
    if (gaps.length) {
      return { blocked: true, code: 'ERW_GAP', gaps: gaps.map(function (g) { return g.id; }),
        reason: 'Khu vực ' + zone + ' đang thiếu nguồn lực ứng cứu bắt buộc (' + gaps.map(function (g) { return g.id + ': ' + g.item + ' — ' + g.status; }).join('; ') + ') — không cấp phép việc liên quan tới khi A8 xác nhận đủ nguồn lực.' };
    }
    if (isNight) {
      var cov = (erw.coverage || []).find(function (c) { return c.zone === zone && /dem/.test(norm(c.shift)); });
      if (cov && cov.firstAiders < cov.requiredFirstAiders) {
        return { blocked: true, code: 'ERW_COVERAGE', reason: 'Ca đêm ' + zone + ' chỉ có ' + cov.firstAiders + '/' + cov.requiredFirstAiders + ' sơ cứu viên — không mở việc ca đêm mới tới khi đủ bao phủ ứng cứu.' };
      }
    }
    return { blocked: false };
  }
  // CC suy giảm trong khu vực: chỉ cấp phép khi có biện pháp bù đã xác minh (HSE-004).
  function degradedBlock(state, zone, opts) {
    opts = opts || {};
    var deg = (state.criticalControls || []).filter(function (c) {
      return c.zone === zone && norm(c.status) === 'suy giam';
    });
    if (!deg.length) return { blocked: false };
    var doc = trimStr(opts.compensatingMeasureDoc);
    var verifier = trimStr(opts.compensatingVerifiedBy);
    if (evidenceOk(doc) && ['A1', 'A2', 'A4', 'B1', 'B2', 'B3'].indexOf(verifier) >= 0) return { blocked: false, degraded: deg.map(function (c) { return c.id; }) };
    return { blocked: true, code: 'CC_DEGRADED_NO_COMPENSATION',
      reason: 'Khu vực ' + zone + ' có kiểm soát trọng yếu Suy giảm (' + deg.map(function (c) { return c.id; }).join(', ') + ') — chỉ cấp phép khi có biện pháp bù đã xác minh (mã văn bản + người xác minh A4/B trưởng khu/A1).' };
  }
  // Xung đột SIMOPS mức cao phải xử lý TRƯỚC khi cấp (HSE-004).
  function simopsBlock(state, cand, opts) {
    opts = opts || {};
    var kpi = (typeof window !== 'undefined' && window.CCC && window.CCC.KPI) ? window.CCC.KPI : null;
    if (!kpi || !kpi.typesIncompatible) return { blocked: false };
    var now = nowOf(opts, state);
    var from = now, to = cand.expiry ? parseTime(cand.expiry) : new Date(now.getTime() + 12 * 3600000);
    var hits = (state.ptw || []).filter(function (p) {
      if (p.zone !== cand.zone) return false;
      if (['da cap', 'dang thuc hien', 'qua han'].indexOf(norm(p.status)) < 0) return false;
      if (!kpi.typesIncompatible(cand.type, p.type)) return false;
      var pf = parseTime(p.issued), pt = parseTime(p.expiry);
      if (!pf || !pt || !to) return false;
      return pf.getTime() < to.getTime() && from.getTime() < pt.getTime();
    });
    if (!hits.length) return { blocked: false };
    if (evidenceOk(opts.simopsSeparationDoc) && trimStr(opts.a4VerifiedBy) === 'A4') {
      return { blocked: false, conflicts: hits.map(function (p) { return p.id; }) };
    }
    return { blocked: true, code: 'SIMOPS_CONFLICT', conflicts: hits.map(function (p) { return p.id; }),
      reason: 'Xung đột SIMOPS với ' + hits.length + ' PTW đang mở cùng khu vực ' + cand.zone + ' (' + hits.slice(0, 5).map(function (p) { return p.id + ' ' + (p.type || ''); }).join(', ') + ') — phải dời việc hoặc có biện pháp tách biệt bằng văn bản được A4 xác nhận TRƯỚC khi cấp.' };
  }
  // 7 điều kiện bắt đầu từng công việc của G4 (HSE-005) — V7 P0-B: mọi điều
  // kiện phải có BẰNG CHỨNG kiểm chứng được (mã biên bản có cấu trúc, bản ghi
  // thật trong sổ, tổ đội/thiết bị khai danh sách thuộc đúng hợp đồng).
  // Checkbox xác nhận (jsaStartConfirmed/crewCertifiedConfirmed/
  // equipmentConfirmed/ptwConfirmed/scopeConfirmed) và PTW ID đơn thuần
  // KHÔNG còn thay bằng chứng. EA = sẵn sàng phạm vi; PTW = kiểm soát việc
  // cụ thể — G4-3 đạt bằng PTW thật đang hiệu lực đúng hợp đồng/khu vực/SWMS
  // hoặc mã kế hoạch PTW (khi xin EA), không phê duyệt trùng lặp.
  function g4JobCheck(state, job, opts) {
    opts = opts || {}; job = job || {};
    var checks = [], failures = [];
    function add(name, ok, detail) {
      checks.push({ name: name, ok: !!ok, detail: detail || '' });
      if (!ok) failures.push(name + (detail ? ' (' + detail + ')' : ''));
    }
    var sw = swmsCheck(state, job.swmsId || opts.swmsId, job.contractId, job.zone, opts);
    add('G4-1 SWMS đúng phạm vi, đã duyệt, còn hiệu lực', sw.ok, sw.ok ? sw.swms.id : sw.reason);
    var jsaRef = trimStr(opts.jsaEvidenceRef || job.jsaEvidenceRef);
    add('G4-2 JSA/START đã thực hiện', evidenceOk(jsaRef),
      evidenceOk(jsaRef) ? jsaRef : 'cần mã bằng chứng JSA/START (jsaEvidenceRef) — checkbox xác nhận không thay biên bản');
    var nowG4 = nowOf(opts, state);
    var ptwReal = (state.ptw || []).find(function (x) {
      if (!job.ptwId || x.id !== job.ptwId) return false;
      if (x.contractId !== job.contractId || x.zone !== job.zone) return false;
      if (job.swmsId && x.swmsId && x.swmsId !== job.swmsId) return false;
      if (/da dong|dong|het han/.test(norm(x.status || ''))) return false;
      var exp = parseTime(x.expiry || x.expiryDate);
      return !exp || exp.getTime() > nowG4.getTime();
    });
    var ptwPlanRef = trimStr(opts.ptwPlanEvidenceRef || job.ptwPlanEvidenceRef);
    add('G4-3 PTW', !!ptwReal || evidenceOk(ptwPlanRef) || opts.ptwIssuance === true,
      ptwReal ? ('PTW thật ' + ptwReal.id)
        : (evidenceOk(ptwPlanRef) ? ('kế hoạch PTW ' + ptwPlanRef)
          : 'cần PTW thật đang hiệu lực đúng hợp đồng/khu vực/SWMS hoặc mã kế hoạch PTW — PTW ID/checkbox đơn thuần không đủ'));
    var ccBad = blockingCcs(state, (state.criticalControls || []).filter(function (c) {
      return c.zone === job.zone;
    }));
    var swZone = (state.stopWorks || []).filter(function (x) {
      return x.zone === job.zone && isStopWorkOpen(x);
    });
    var degB = degradedBlock(state, job.zone, opts);
    var coreCc = wsCore();
    var ccUnverified = coreCc && coreCc.ccWorkBlockers
      ? coreCc.ccWorkBlockers(state, (state.criticalControls || []).filter(function (c) { return c.zone === job.zone; }))
          .filter(function (c) { return !isCcBlocking(c); })
      : [];
    add('G4-4 Kiểm soát trọng yếu hiệu lực trong khu vực', !ccBad.length && !degB.blocked && !swZone.length && !ccUnverified.length,
      ccBad.length ? ('mất hiệu lực: ' + ccBad.map(function (c) { return c.id; }).join(', '))
        : (swZone.length ? ('còn Stop Work đang mở: ' + swZone.map(function (x) { return x.id; }).join(', '))
        : (degB.blocked ? degB.reason
        : (ccUnverified.length ? ('CC bắt buộc chưa xác minh/suy giảm: ' + ccUnverified.map(function (c) { return c.id + ' (' + c.status + ')'; }).join(', ')) : ''))));
    /* G4-5: tổ đội khai danh sách, từng người thuộc đúng hợp đồng + induction;
       có checklist huy động thì workerCompliance phải đạt; kèm mã bằng chứng
       tổ đội/chứng chỉ. Không khai tổ đội = không đạt. */
    var crewIds = Array.isArray(job.workerIds) ? job.workerIds : (Array.isArray(opts.workerIds) ? opts.workerIds : []);
    var crewRef = trimStr(opts.crewEvidenceRef || job.crewEvidenceRef);
    var crewProblems = [];
    if (!crewIds.length) crewProblems.push('chưa khai danh sách tổ đội (workerIds)');
    crewIds.forEach(function (wid) {
      var wk = (state.workers || []).find(function (x) { return x.id === wid; });
      if (!wk) { crewProblems.push(wid + ' không tồn tại'); return; }
      if (wk.contractId !== job.contractId) { crewProblems.push(wid + ' thuộc hợp đồng ' + (wk.contractId || '(chưa gắn)')); return; }
      var coreInd = wsCore();
      var inducted = coreInd && coreInd.workerInducted ? coreInd.workerInducted(wk) : wk.inductionCompleted === true;
      if (!inducted) { crewProblems.push(wid + ' chưa induction'); return; }
      if (coreInd && coreInd.workerCompliance) {
        var comp = coreInd.workerCompliance(state, wk, opts.now);
        if (comp.hasChecklist && !comp.eligible)
          crewProblems.push(wid + ' chưa đủ workerCompliance: ' + comp.missing.map(function (m) { return m.title; }).join(', '));
      }
    });
    var supId = job.supervisorId || opts.supervisorId;
    if (supId) {
      if (crewIds.indexOf(supId) < 0) crewProblems.push('giám sát ' + supId + ' không thuộc tổ đội');
      else {
        var supWorker = (state.workers || []).find(function (x) { return x.id === supId; });
        var coreSup = wsCore();
        if (coreSup && coreSup.supervisorCompetence) {
          var supComp = coreSup.supervisorCompetence(state, supWorker, opts.now);
          if (!supComp.ok) crewProblems.push('giám sát ' + supId + ' thiếu căn cứ năng lực giám sát: '
            + supComp.reasons.join('; '));
        }
      }
    }
    add('G4-5 Induction/chứng chỉ của người được phân công',
      crewIds.length > 0 && !crewProblems.length && evidenceOk(crewRef),
      crewProblems.length ? crewProblems.join('; ')
        : (evidenceOk(crewRef) ? crewRef : 'cần mã bằng chứng tổ đội/chứng chỉ (crewEvidenceRef) — checkbox không thay bằng chứng'));
    /* G4-6: thiết bị khai danh sách thuộc đúng hợp đồng + equipmentCompliance
       (khi có checklist) + không hết hạn/chờ xác minh; hoặc khai tường minh
       không dùng thiết bị kèm mã bằng chứng kiểm tra thiết bị. */
    var equipIds = Array.isArray(job.equipmentIds) ? job.equipmentIds : (Array.isArray(opts.equipmentIds) ? opts.equipmentIds : []);
    var equipRef = trimStr(opts.equipmentEvidenceRef || job.equipmentEvidenceRef);
    var equipProblems = [];
    equipIds.forEach(function (eid) {
      var eq = (state.equipment || []).find(function (x) { return x.id === eid; });
      if (!eq) { equipProblems.push(eid + ' không tồn tại'); return; }
      if (eq.contractId !== job.contractId) { equipProblems.push(eid + ' thuộc hợp đồng ' + (eq.contractId || '(chưa gắn)')); return; }
      if (eq.inspectionVerificationStatus === 'pending') equipProblems.push(eid + ' chờ xác minh kiểm định');
      var coreEq = wsCore();
      if (coreEq && coreEq.equipmentCompliance) {
        var ecomp = coreEq.equipmentCompliance(state, eq, opts.now);
        if (ecomp.hasChecklist && !ecomp.eligible)
          equipProblems.push(eid + ' chưa đủ equipmentCompliance: ' + ecomp.missing.map(function (m) { return m.title; }).join(', '));
      }
    });
    var expiredInZone = (state.equipment || []).filter(function (x) {
      return x.contractId === job.contractId && x.zone === job.zone
        && x.inspectionExpiry && parseTime(x.inspectionExpiry) && parseTime(x.inspectionExpiry).getTime() < nowG4.getTime();
    });
    if (expiredInZone.length) equipProblems.push('thiết bị hết hạn kiểm định trong khu vực: ' + expiredInZone.map(function (x) { return x.id; }).join(', '));
    add('G4-6 Thiết bị đăng ký/kiểm định còn hiệu lực',
      !equipProblems.length && evidenceOk(equipRef) && (equipIds.length > 0 || job.noEquipment === true || opts.noEquipment === true),
      equipProblems.length ? equipProblems.join('; ')
        : (evidenceOk(equipRef) ? equipRef : 'cần mã bằng chứng kiểm tra thiết bị (equipmentEvidenceRef) và danh sách thiết bị/khai không dùng thiết bị — checkbox không thay bằng chứng'));
    var contract = findContract(state, job.contractId);
    var gate = gateBlocking(state, job.contractId, opts);
    var inScope = !!contract && (!job.zone || !contract.zone || job.zone === contract.zone);
    add('G4-7 Trong phạm vi G3/Mode đã duyệt', inScope && !gate.blocked,
      gate.blocked ? gate.reason : (inScope ? '' : 'khu vực công việc ngoài phạm vi hợp đồng/G3 — checkbox scopeConfirmed không mở phạm vi'));
    return { ok: failures.length === 0, checks: checks, failures: failures,
      code: failures.length ? 'G4_CONDITIONS_NOT_MET' : 'OK',
      reason: failures.length ? ('Chưa đủ điều kiện bắt đầu từng công việc (G4): ' + failures.join('; ') + '.') : 'Đủ 7 điều kiện bắt đầu từng công việc (G4) kèm bằng chứng.' };
  }
  function degradedStatus(state, controlId, opts) {
    var c = findControl(state, controlId);
    if (!c) return null;
    var now = nowOf(opts, state);
    var since = c.degradedSince ? parseTime(c.degradedSince) : null;
    var days = since ? Math.floor((now.getTime() - since.getTime()) / 86400000) : null;
    var max = c.degradedMaxDays || 7;
    return { controlId: controlId, status: c.status, degraded: norm(c.status) === 'suy giam', degradedSince: c.degradedSince || null,
      daysDegraded: days, maxDays: max, overdue: days !== null && days > max,
      minimumCriterion: c.minimumCriterion || null, compensatingMeasure: c.compensatingMeasure || null,
      compensatingMeasureDoc: c.compensatingMeasureDoc || null, compensatingVerifiedBy: c.compensatingVerifiedBy || null,
      restoreDueDate: c.restoreDueDate || null };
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
    if (sw.status === 'Đã gỡ') {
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
    if (!ccIds.length && !evidenceOk(opts.verificationEvidence)) {
      return { ok: false, code: 'VERIFICATION_EVIDENCE_REQUIRED', checks: checks,
        reason: 'Lệnh ' + stopWorkId + ' không có CC liên quan — gỡ lệnh cần bằng chứng xác minh hiện trường (mã biên bản), không gỡ bằng lời nói.' };
    }
    checks.push(ccIds.length ? ('CC liên quan đã Có hiệu lực: ' + ccIds.join(', ') + '.') : ('Xác minh hiện trường bằng biên bản ' + trimStr(opts.verificationEvidence) + '.'));
    return { ok: true, code: 'OK', reason: 'Đủ điều kiện gỡ: thẩm quyền hợp lệ + xác minh đủ.', checks: checks };
  }

  // 4 bước tách biệt — mỗi bước kiểm tra điều kiện riêng + ghi auditLog.
  // (1) về trạng thái an toàn → (2) gỡ Stop Work → (3) cấp lại PTW → (4) cho phép thực hiện lại.
  function returnToSafeState(state, stopWorkId, opts) {
    opts = opts || {};
    var actor = roleCode(opts.actor || opts.role, opts) || state.currentRole;
    var _ag0 = actorGuard(state, actor, 'xác nhận trạng thái an toàn'); if (_ag0) return _ag0;
    if (['A1', 'A2', 'B1', 'B2', 'B3'].indexOf(actor) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', step: 1, reason: (actor || '(không rõ vai trò)') + ' không có thẩm quyền xác nhận trạng thái an toàn (A1/A2/B1/B2/B3). Vai "Khách xem" chỉ đọc.' };
    }
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    if (sw.safeStateConfirmed === true) return { ok: true, code: 'OK', reason: 'Khu vực đã về trạng thái an toàn (đã xác nhận trước đó).', step: 1 };
    var ccIds = linkedControlIds(state, sw);
    var missing = ccIds.filter(function (id) { return !findControl(state, id); });
    if (missing.length) {
      return { ok: false, code: 'SAFE_STATE_NOT_CONFIRMED', step: 1, reason: 'Chưa về trạng thái an toàn: không tìm thấy CC liên quan ' + missing.join(', ') + ' trong sổ kiểm soát — không xác nhận an toàn khi thiếu dữ liệu.' };
    }
    var bad = ccIds.map(function (id) { return findControl(state, id); })
      .filter(function (c) { return c && norm(c.status) !== 'co hieu luc'; });
    if (bad.length) {
      return { ok: false, code: 'SAFE_STATE_NOT_CONFIRMED', step: 1, reason: 'Chưa về trạng thái an toàn: ' + bad.map(function (c) { return c.id + ' (' + c.status + ')'; }).join(', ') + '. Khôi phục CC trước.' };
    }
    sw.safeStateConfirmed = true;
    sw.safeStateConfirmedAt = nowOf(opts, state).toISOString();
    sw.safeStateConfirmedBy = actor;
    if (!Array.isArray(sw.steps)) sw.steps = [];
    sw.steps.push('safe-state');
    audit(state, sw.safeStateConfirmedBy, 'stopwork-safe-state', stopWorkId + ': khu vực đã về trạng thái an toàn (bước 1/4).');
    return { ok: true, code: 'OK', reason: 'Khu vực đã về trạng thái an toàn.', step: 1 };
  }

  function liftStopWork(state, role, stopWorkId, opts) {
    var _ag = actorGuard(state, role, 'gỡ Stop Work'); if (_ag) return _ag;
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
    var _agx = actorGuard(state, roleCode(role, opts) || state.currentRole, 'cấp lại PTW'); if (_agx) return _agx;
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    // QA-014: idempotent — gọi lặp không tạo PTW-RE2/RE3.
    if (sw.reissuedPtwId && Array.isArray(sw.steps) && sw.steps.indexOf('ptw-reissued') >= 0) {
      return { ok: true, code: 'OK', changed: false, step: 3, ptwId: sw.reissuedPtwId,
        reason: 'PTW cấp lại ' + sw.reissuedPtwId + ' đã tồn tại — không cấp trùng.' };
    }
    if (sw.status !== 'Đã gỡ') {
      return { ok: false, code: 'STEP_ORDER', reason: 'Chưa gỡ Stop Work (bước 2) — không được cấp lại PTW trước.' };
    }
    var roleChk = canActOnStopWork(state, role, stopWorkId, opts);
    if (!roleChk.ok) return roleChk;
    var others = otherActiveStopWorks(state, stopWorkId, sw.zone, sw.contractId);
    if (others.length) {
      return { ok: false, code: 'OTHER_STOPWORK_ACTIVE', reason: 'Không cấp lại PTW: còn ' + others.length + ' lệnh Stop Work đang dừng cùng khu vực ' + (sw.zone || '') + ' (' + others.map(function (x) { return x.id; }).join(', ') + '). Gỡ hết các lệnh cùng phạm vi trước.', otherStopWorks: others.map(function (x) { return x.id; }) };
    }
    var contract = findContract(state, sw.contractId);
    var cb = contractBlock(state, contract);
    if (cb.blocked) return { ok: false, code: cb.code, reason: cb.reason };
    var gateChk = gateBlocking(state, sw.contractId, opts);
    if (gateChk.blocked) return { ok: false, code: gateChk.code, reason: gateChk.reason };
    var oblRe = obligationGate(state, 'PTW_ISSUE', sw.contractId, opts,
      { zone: sw.zone, swmsId: opts.swmsId });
    if (oblRe.length) return { ok: false, code: 'OBLIGATION_BLOCKING', reasons: oblRe,
      reason: 'Không cấp lại PTW: còn nghĩa vụ chặn cổng PTW_ISSUE chưa xác minh. ' + oblRe.join(' ') };
    // HSE-001: không hard-code SWMS đã duyệt — chọn SWMS thật trong sổ, đúng
    // hợp đồng/khu vực/hiệu lực + xác nhận JSA/START + cô lập năng lượng (LOTO).
    var swChk = swmsCheck(state, opts.swmsId, sw.contractId, sw.zone, opts);
    if (!swChk.ok) return { ok: false, code: swChk.code, reason: 'Không cấp lại PTW: ' + swChk.reason };
    if (!evidenceOk(opts.jsaEvidenceRef) || !evidenceOk(opts.lotoEvidenceRef)) {
      return { ok: false, code: 'RESTART_CHECKS_REQUIRED', reason: 'Không cấp lại PTW khi chưa có mã bằng chứng JSA/START (jsaEvidenceRef) và cô lập năng lượng LOTO (lotoEvidenceRef) sau khi gỡ dừng — checkbox xác nhận không thay bằng chứng.' };
    }
    var erwB = erwRestriction(state, sw.zone, opts.type || 'Việc thường quy', opts.shift);
    if (erwB.blocked) return { ok: false, code: erwB.code, reason: erwB.reason };
    var degB = degradedBlock(state, sw.zone, opts);
    if (degB.blocked) return { ok: false, code: degB.code, reason: degB.reason };
    var now = nowOf(opts, state);
    var seq = (state.ptw || []).filter(function (x) { return String(x.id || '').indexOf('PTW-' + stopWorkId + '-RE') === 0; }).length + 1;
    // Mode 2: EPC (PTW Coordinator) cấp PTW; A1/A2 chỉ quyết gỡ dừng/cho phép
    // thực hiện lại và ghi nhận — không ký giấy phép thay EPC (HSE-001).
    var ptw = {
      id: 'PTW-' + stopWorkId + '-RE' + seq,
      contractor: sw.contractor || null, contractId: sw.contractId || null, zone: sw.zone || null,
      type: 'Cấp lại sau gỡ dừng (' + stopWorkId + ')', status: 'Đã cấp',
      swmsApproved: true, swmsId: swChk.swms.id,
      issued: now.toISOString(), expiry: new Date(now.getTime() + 12 * 3600000).toISOString(),
      issuedBy: (contract && contract.mode !== 'Mode 2')
        ? ((roleCode(role, opts) || state.currentRole || 'A1') + ' (PTW tập trung mô phỏng — phân cấp PENDING APPROVAL)')
        : 'EPC (PTW Coordinator)',
      issuerTier: (contract && contract.mode !== 'Mode 2')
        ? 'PENDING APPROVAL — phân cấp issuer PTW tập trung chưa duyệt; cấp lại mô phỏng, không phải giấy phép thật'
        : 'Mode 2: EPC PTW Coordinator cấp; chủ đầu tư kiểm chứng',
      authorizedBy: roleCode(role, opts) || state.currentRole || 'A1',
      recordedByRole: roleCode(role, opts) || state.currentRole || 'A1',
      jsaEvidenceRef: trimStr(opts.jsaEvidenceRef), lotoEvidenceRef: trimStr(opts.lotoEvidenceRef),
      simulation: true,
      authorityStatus: 'PENDING APPROVAL — PTW cấp lại mô phỏng, không phải giấy phép thật',
      reissuedAfterStopWork: stopWorkId
    };
    if (!Array.isArray(state.ptw)) state.ptw = [];
    state.ptw.push(ptw);
    if (!Array.isArray(sw.steps)) sw.steps = [];
    sw.steps.push('ptw-reissued');
    sw.reissuedPtwId = ptw.id;
    audit(state, ptw.authorizedBy, 'ptw-reissued', ptw.id + ': EPC cấp lại PTW sau khi gỡ ' + stopWorkId + ' (bước 3/4; SWMS ' + ptw.swmsId + ', JSA/START + LOTO đã xác nhận; ' + ptw.authorizedBy + ' ghi nhận, không ký thay EPC).');
    return { ok: true, code: 'OK', changed: true, reason: 'EPC đã cấp lại PTW ' + ptw.id + ' (SWMS ' + ptw.swmsId + ').', step: 3, ptwId: ptw.id };
  }

  function resumeWork(state, role, stopWorkId, opts) {
    opts = opts || {};
    var _agx = actorGuard(state, roleCode(role, opts) || state.currentRole, 'cho phép thực hiện lại'); if (_agx) return _agx;
    var sw = findStopWork(state, stopWorkId);
    if (!sw) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy lệnh Stop Work ' + stopWorkId + '.' };
    var steps = Array.isArray(sw.steps) ? sw.steps : [];
    if (steps.indexOf('safe-state') < 0 || steps.indexOf('lifted') < 0 || steps.indexOf('ptw-reissued') < 0) {
      return { ok: false, code: 'STEP_ORDER', reason: 'Chưa đủ 3 bước trước (an toàn → gỡ dừng → cấp lại PTW) — không cho phép thực hiện lại.' };
    }
    var roleChk = canActOnStopWork(state, role, stopWorkId, opts); // AUD-022
    if (!roleChk.ok) return roleChk;
    var others = otherActiveStopWorks(state, stopWorkId, sw.zone, sw.contractId); // AUD-006
    if (others.length) {
      return { ok: false, code: 'OTHER_STOPWORK_ACTIVE', reason: 'Không cho thực hiện lại: còn ' + others.length + ' lệnh Stop Work đang dừng cùng khu vực ' + (sw.zone || '') + ' (' + others.map(function (s) { return s.id; }).join(', ') + ').', otherStopWorks: others.map(function (s) { return s.id; }) };
    }
    var gateChk = gateBlocking(state, sw.contractId, opts); // T-16
    if (gateChk.blocked) return { ok: false, code: gateChk.code, reason: gateChk.reason };
    if (sw.resumed === true) {
      return { ok: true, code: 'OK', changed: false, step: 4, reason: 'Đã cho phép thực hiện lại sau ' + stopWorkId + ' từ trước — không ghi thêm.' };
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
    var _ag = actorGuard(state, role, 'gỡ Stop Work'); if (_ag) return _ag;
    opts = opts || {};
    var done = [];
    // Kiểm tra tiên quyết của bước 3/4 TRƯỚC khi đổi bất kỳ trạng thái nào:
    // còn Stop Work khác cùng phạm vi / gate chặn / SWMS chưa duyệt thì dừng
    // ngay tại đây — không gỡ lệnh rồi mới phát hiện không cấp lại được PTW.
    var swPre = findStopWork(state, stopWorkId);
    if (swPre && isStopWorkOpen(swPre)) {
      var othersPre = otherActiveStopWorks(state, stopWorkId, swPre.zone, swPre.contractId);
      if (othersPre.length) {
        return { ok: false, code: 'OTHER_STOPWORK_ACTIVE', steps: done,
          reason: 'Không gỡ ' + stopWorkId + ': còn ' + othersPre.length + ' lệnh Stop Work đang dừng cùng khu vực ' + (swPre.zone || '') + ' (' + othersPre.map(function (s) { return s.id; }).join(', ') + '). Gỡ hết các lệnh cùng phạm vi trước — trạng thái chưa thay đổi.',
          otherStopWorks: othersPre.map(function (s) { return s.id; }) };
      }
      var cbPre = contractBlock(state, findContract(state, swPre.contractId));
      if (cbPre.blocked) return { ok: false, code: cbPre.code, reason: cbPre.reason + ' Trạng thái chưa thay đổi.', steps: done };
      var gatePre = gateBlocking(state, swPre.contractId, opts);
      if (gatePre.blocked) return { ok: false, code: gatePre.code, reason: gatePre.reason + ' Trạng thái chưa thay đổi.', steps: done };
      var swPreChk = swmsCheck(state, opts.swmsId, swPre.contractId, swPre.zone, opts);
      if (!swPreChk.ok) {
        return { ok: false, code: swPreChk.code, steps: done,
          reason: 'Không gỡ ' + stopWorkId + ': ' + swPreChk.reason + ' Trạng thái chưa thay đổi.' };
      }
      if (!evidenceOk(opts.jsaEvidenceRef) || !evidenceOk(opts.lotoEvidenceRef)) {
        return { ok: false, code: 'RESTART_CHECKS_REQUIRED', steps: done,
          reason: 'Không gỡ ' + stopWorkId + ' khi chưa có mã bằng chứng JSA/START (jsaEvidenceRef) và LOTO (lotoEvidenceRef) để cấp lại PTW — checkbox không thay bằng chứng, trạng thái chưa thay đổi.' };
      }
    }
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
    return { ok: true, code: 'OK', ptwId: s3.ptwId, reason: 'Hoàn thành 4 bước: an toàn → gỡ dừng → EPC cấp lại PTW ' + s3.ptwId + ' → thực hiện lại.', steps: done };
  }

  // ---------- Khôi phục một kiểm soát trọng yếu (Q-KT5) ----------
  // Mất hiệu lực / Suy giảm / Chờ xác minh lại → Có hiệu lực (qua xác minh lại có
  // bằng chứng). KHÔNG tự gỡ bất kỳ lệnh dừng nào — gỡ dừng là bước riêng do
  // người có thẩm quyền quyết (canLiftStopWork / liftStopWorkFlow).
  function restoreCriticalControl(state, controlId, opts) {
    opts = opts || {};
    var c = findControl(state, controlId);
    if (!c) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy kiểm soát trọng yếu ' + controlId + '.' };
    var coreCc = wsCore();
    if ((coreCc && coreCc.canonicalCcStatus ? coreCc.canonicalCcStatus(c.status) : c.status) === 'Hết hiệu lực') {
      return { ok: false, code: 'TERMINAL_STATE', reason: controlId + ' đang Hết hiệu lực (trạng thái cuối — T-15: không kích hoạt lại; muốn dùng lại phải đăng ký CC mới).' };
    }
    // AUD-004: chỉ A1/A2/B1/B2/B3 theo RACI; verifiedBy phải trùng vai trò đang
    // mô phỏng (state.currentRole). GUEST và mọi vai ngoài RACI đều bị chặn.
    var verifier = opts.verifiedBy || state.currentRole;
    if (RESTORE_ROLES.indexOf(verifier) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: (verifier || '(không rõ vai trò)') + ' không có thẩm quyền khôi phục kiểm soát trọng yếu (RACI: chỉ A1/A2/B1/B2/B3). Vai "Khách xem" (GUEST) chỉ đọc.' };
    }
    if (opts.verifiedBy && state.currentRole && opts.verifiedBy !== state.currentRole) {
      return { ok: false, code: 'VERIFIER_MISMATCH', reason: 'Người xác minh (verifiedBy=' + opts.verifiedBy + ') phải trùng vai trò đang mô phỏng (' + state.currentRole + ') — không xác minh thay cho vai khác trong demo.' };
    }
    if ((coreCc && coreCc.canonicalCcStatus ? coreCc.canonicalCcStatus(c.status) : c.status) === 'Có hiệu lực') {
      return { ok: true, code: 'OK', reason: controlId + ' đã Có hiệu lực từ trước — không ghi thêm (AUD-023).', changed: false, stopWorksUnchanged: true };
    }
    /* QA-N1 vòng 2: một khu vực/B theo sơ đồ PA1 (B1=Z2, B2=Z3, B3=Z1),
       khớp WsCore.ccZoneGuard cho xoá/sửa/tạo CC. Zone trống/không xác định
       được mã Z duy nhất = fail-closed với B. A1/A2 toàn dự án. */
    var zoneOfRole = { B1: 'Z2', B2: 'Z3', B3: 'Z1' };
    if (zoneOfRole[verifier]) {
      var zm = String(c.zone == null ? '' : c.zone).toUpperCase().match(/\bZ\s*-?\s*(\d+)\b/g);
      var zCode = (zm && zm.length === 1) ? 'Z' + zm[0].replace(/[^0-9]/g, '') : '';
      if (zCode !== zoneOfRole[verifier]) {
        return { ok: false, code: 'ZONE_NOT_RESPONSIBLE', reason: verifier + ' phụ trách khu vực ' + zoneOfRole[verifier] + ' (sơ đồ PA1) — không khôi phục ' + controlId + ' ở ' + (c.zone || '(chưa xác định khu vực)') + ' thay trưởng khu phụ trách.' };
      }
    }
    if (!opts.verifiedBy) return { ok: false, code: 'VERIFIER_REQUIRED', reason: 'Khôi phục CC cần người xác minh (verifiedBy) — không khôi phục bằng lời nói.' };
    if (!evidenceOk(opts.evidence)) return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Khôi phục CC cần mã biên bản xác minh lại có cấu trúc (VD: CVR-CC-07-2026-12-11) — chuỗi tự do/khoảng trắng không được chấp nhận.' };
    var now = nowOf(opts, state);
    var from = c.status;
    c.status = 'Có hiệu lực';
    delete c.degradedSince; delete c.restoreDueDate;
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

  // ---------- Cấp PTW mới (HSE-001/004 + OWNER DECISION V2.0 D5) ----------
  // Mode 2 (gói EPC độc lập): chỉ PTW Coordinator của EPC cấp, CĐT kiểm
  // chứng — giữ nguyên. Gói quản lý trực tiếp: PTW TẬP TRUNG phía chủ đầu
  // tư kiêm tổng thầu, hiện chỉ MÔ PHỎNG vì phân cấp issuer theo loại
  // việc/rủi ro/khu vực/ca/custody chưa duyệt (PENDING APPROVAL, ghi rõ
  // issuerTier trên bản ghi, không mặc định A1 ký mọi thứ như thẩm quyền
  // thật). Nhà thầu/EPC là phía nhận việc, không tự cấp PTW tập trung.
  // Mọi điều kiện chặn kiểm tra TRƯỚC khi cấp: hợp đồng/vòng đời/Do Not
  // Use, nghĩa vụ PTW_ISSUE, SWMS đúng hợp đồng/khu vực/hiệu lực (+ hai
  // khóa gói trực tiếp), Stop Work mở, CC, ERW, gate G3/G4, SIMOPS, 7
  // điều kiện G4; gói trực tiếp thêm giám sát đủ năng lực + CC bằng chứng.
  function issuePTW(state, role, ptw, opts) {
    var _ag = actorGuard(state, role, 'cấp PTW'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    if (!ptw || !trimStr(ptw.id)) return { ok: false, code: 'INVALID', reason: 'PTW cần mã (id).' };
    if ((state.ptw || []).some(function (x) { return x.id === ptw.id; })) {
      return { ok: false, code: 'DUPLICATE', reason: 'Đã có PTW ' + ptw.id + ' — không cấp trùng mã.' };
    }
    if (!ptw.contractId) return { ok: false, code: 'CONTRACT_REQUIRED', reason: 'PTW bắt buộc gắn hợp đồng — không cấp PTW không hợp đồng.' };
    var contract = findContract(state, ptw.contractId);
    if (!contract) return { ok: false, code: 'CONTRACT_NOT_FOUND', reason: 'Không tìm thấy hợp đồng ' + ptw.contractId + '.' };
    var direct = contract.mode !== 'Mode 2';
    if (direct && ['A1', 'A2', 'A4', 'B1', 'B2', 'B3'].indexOf(code) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Gói quản lý trực tiếp: PTW tập trung do phía chủ đầu tư kiêm tổng thầu cấp mô phỏng (phân cấp issuer PENDING APPROVAL); nhà thầu/EPC là phía nhận việc, không tự cấp. '
        + (code || '(không rõ vai trò)') + ' không cấp PTW tập trung được.' };
    }
    if (!direct && code !== 'EPC') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Mode 2: PTW do PTW Coordinator của EPC cấp; A4 kiểm chứng/điều phối SIMOPS, A1 quyết ngoại lệ — chủ đầu tư không ký giấy phép thường quy thay EPC. ' + (code || '(không rõ vai trò)') + ' không cấp PTW được (đổi vai mô phỏng sang EPC để diễn phía nhà thầu).' };
    }
    var cb = contractBlock(state, contract);
    if (cb.blocked) return { ok: false, code: cb.code, reason: cb.reason };
    var oblReasons = obligationGate(state, 'PTW_ISSUE', ptw.contractId, opts,
      { workPlanId: ptw.workPlanId || null, workerIds: ptw.workerIds,
        equipmentIds: ptw.equipmentIds, zone: ptw.zone, swmsId: ptw.swmsId });
    if (oblReasons.length) return { ok: false, code: 'OBLIGATION_BLOCKING', reasons: oblReasons,
      reason: 'Chặn cấp PTW: còn nghĩa vụ chặn cổng PTW_ISSUE chưa xác minh. ' + oblReasons.join(' ') };
    if (!ptw.zone) return { ok: false, code: 'INVALID', reason: 'PTW cần khu vực (zone).' };
    var now = nowOf(opts, state);
    var expiry = null;
    if (ptw.expiry) {
      expiry = parseTime(ptw.expiry);
      if (!expiry) return { ok: false, code: 'EXPIRY_INVALID', reason: 'Hạn hiệu lực PTW "' + ptw.expiry + '" không phải thời gian hợp lệ.' };
      if (expiry.getTime() <= now.getTime()) return { ok: false, code: 'EXPIRY_IN_PAST', reason: 'Hạn hiệu lực PTW phải sau thời điểm cấp (snapshot) — không cấp PTW đã quá hạn.' };
      if (expiry.getTime() - now.getTime() > 24 * 3600000) return { ok: false, code: 'EXPIRY_TOO_LONG', reason: 'PTW thường quy tối đa 24 giờ trong mô phỏng — chia ca/cấp lại theo ca.' };
    } else {
      expiry = new Date(now.getTime() + 12 * 3600000);
    }
    var swOpen = (state.stopWorks || []).filter(function (x) {
      return isStopWorkOpen(x) && x.zone === ptw.zone;
    });
    if (swOpen.length) {
      return { ok: false, code: 'STOPWORK_ACTIVE', reason: 'Khu vực ' + ptw.zone + ' đang có Stop Work mở (' + swOpen.map(function (x) { return x.id; }).join(', ') + ') — không cấp PTW mới cùng khu vực/phạm vi.', stopWorks: swOpen.map(function (x) { return x.id; }) };
    }
    var ccBad = blockingCcs(state, (state.criticalControls || []).filter(function (c) {
      return c.zone === ptw.zone;
    }));
    if (ccBad.length) {
      return { ok: false, code: 'CC_INEFFECTIVE', reason: 'Khu vực ' + ptw.zone + ' đang có kiểm soát trọng yếu Mất hiệu lực (' + ccBad.map(function (c) { return c.id; }).join(', ') + ') — khôi phục CC trước khi cấp PTW.', controls: ccBad.map(function (c) { return c.id; }) };
    }
    var swChk = swmsCheck(state, ptw.swmsId, ptw.contractId, ptw.zone, opts);
    if (!swChk.ok) return { ok: false, code: swChk.code, reason: swChk.reason };
    var degB = degradedBlock(state, ptw.zone, opts);
    if (degB.blocked) return { ok: false, code: degB.code, reason: degB.reason };
    var erwB = erwRestriction(state, ptw.zone, ptw.type, ptw.shift || opts.shift);
    if (erwB.blocked) return { ok: false, code: erwB.code, reason: erwB.reason };
    var gateChk = gateBlocking(state, ptw.contractId, opts);
    if (gateChk.blocked) return { ok: false, code: gateChk.code, reason: gateChk.reason };
    var simB = simopsBlock(state, { zone: ptw.zone, type: ptw.type, expiry: expiry.toISOString() }, opts);
    if (simB.blocked) return { ok: false, code: simB.code, reason: simB.reason, conflicts: simB.conflicts };
    if (direct) {
      var supId = ptw.supervisorId || opts.supervisorId;
      if (!trimStr(supId)) return { ok: false, code: 'SUPERVISOR_REQUIRED',
        reason: 'PTW tập trung gói trực tiếp bắt buộc khai giám sát trực tiếp (supervisorId) thuộc tổ đội, đủ căn cứ năng lực giám sát.' };
      var ccIds = Array.isArray(ptw.criticalControlIds) ? ptw.criticalControlIds
        : (Array.isArray(opts.criticalControlIds) ? opts.criticalControlIds : []);
      function ccEvidenceOk(x) {
        return evidenceOk(x.verificationEvidenceRef || x.evidenceRef || x.evidence || '');
      }
      var ccProblems = [];
      if (ccIds.length) {
        ccIds.forEach(function (cid) {
          var cc = (state.criticalControls || []).find(function (x) { return x.id === cid; });
          if (!cc) ccProblems.push('Critical Control khai báo ' + cid + ' không tồn tại');
          else if (cc.contractId !== ptw.contractId) ccProblems.push('Critical Control ' + cid + ' thuộc hợp đồng ' + (cc.contractId || '(chưa gắn)'));
          else if (norm(cc.status) !== 'co hieu luc') ccProblems.push('Critical Control bắt buộc ' + cid + ' đang ' + cc.status + ' — chưa Có hiệu lực');
          else if (!ccEvidenceOk(cc)) ccProblems.push('Critical Control ' + cid + ' thiếu mã bằng chứng xác minh');
        });
      } else if (!(state.criticalControls || []).some(function (x) {
          return x.contractId === ptw.contractId && x.zone === ptw.zone
            && norm(x.status) === 'co hieu luc' && ccEvidenceOk(x);
        })) {
        ccProblems.push('chưa có bằng chứng Critical Control Có hiệu lực trong phạm vi hợp đồng/khu vực kèm mã bằng chứng xác minh');
      }
      if (ccProblems.length) return { ok: false, code: 'CC_EVIDENCE_REQUIRED',
        reason: 'Không cấp PTW tập trung: ' + ccProblems.join('; ') + '.' };
    }
    var g4 = g4JobCheck(state, { contractId: ptw.contractId, zone: ptw.zone, swmsId: ptw.swmsId,
        workerIds: ptw.workerIds || opts.workerIds, equipmentIds: ptw.equipmentIds || opts.equipmentIds,
        supervisorId: ptw.supervisorId || opts.supervisorId,
        noEquipment: ptw.noEquipment === true || opts.noEquipment === true },
      { now: opts.now, ptwIssuance: true,
        jsaEvidenceRef: ptw.jsaEvidenceRef || opts.jsaEvidenceRef,
        crewEvidenceRef: ptw.crewEvidenceRef || opts.crewEvidenceRef,
        equipmentEvidenceRef: ptw.equipmentEvidenceRef || opts.equipmentEvidenceRef,
        compensatingMeasureDoc: opts.compensatingMeasureDoc, compensatingVerifiedBy: opts.compensatingVerifiedBy });
    if (!g4.ok) return { ok: false, code: g4.code, reason: g4.reason, checks: g4.checks };
    var rec = {
      id: ptw.id, contractor: ptw.contractor || contract.contractorId,
      contractId: ptw.contractId, zone: ptw.zone, type: ptw.type || null,
      swmsId: ptw.swmsId, swmsApproved: true, status: 'Đã cấp',
      issued: now.toISOString(), expiry: expiry.toISOString(),
      issuedBy: direct ? (code + ' (PTW tập trung mô phỏng)') : 'EPC (PTW Coordinator)',
      issuerRole: code,
      issuerTier: direct
        ? 'PENDING APPROVAL — phân cấp issuer PTW tập trung theo loại việc/rủi ro/khu vực/ca/custody chưa duyệt; cấp mô phỏng, không phải giấy phép thật'
        : 'Mode 2: EPC PTW Coordinator cấp; chủ đầu tư kiểm chứng/điều phối SIMOPS',
      recordedByRole: code,
      supervisorId: ptw.supervisorId || opts.supervisorId || null,
      workPlanId: ptw.workPlanId || opts.workPlanId || null,
      /* QA Phase 1.2: ghi phạm vi việc vào bản ghi PTW để refresh hiệu
         lực tính lại đúng phạm vi kể cả PTW không gắn workPlan. */
      scope: trimStr(ptw.scope || opts.scope)
        || ((ptw.type || 'Công việc') + ' tại ' + ptw.zone + ' theo SWMS ' + ptw.swmsId),
      equipmentIds: Array.isArray(ptw.equipmentIds) ? ptw.equipmentIds : [],
      criticalControlIds: Array.isArray(ptw.criticalControlIds) ? ptw.criticalControlIds : [],
      a4SimopsVerifiedBy: trimStr(opts.a4VerifiedBy) || null,
      simopsSeparationDoc: trimStr(opts.simopsSeparationDoc) || null,
      shift: ptw.shift || opts.shift || 'day',
      workerIds: Array.isArray(ptw.workerIds) ? ptw.workerIds : [],
      jsaEvidenceRef: trimStr(ptw.jsaEvidenceRef || opts.jsaEvidenceRef),
      crewEvidenceRef: trimStr(ptw.crewEvidenceRef || opts.crewEvidenceRef),
      equipmentEvidenceRef: trimStr(ptw.equipmentEvidenceRef || opts.equipmentEvidenceRef),
      simulation: true,
      authorityStatus: direct
        ? 'PENDING APPROVAL — PTW tập trung mô phỏng gói quản lý trực tiếp; phân cấp cấp phép chưa duyệt, không phải giấy phép thật'
        : 'PENDING APPROVAL — PTW mô phỏng theo chính sách đã duyệt (Mode 2: EPC cấp); phân cấp PTW tập trung gói trực tiếp chờ phê duyệt, không phải giấy phép thật'
    };
    if (!Array.isArray(state.ptw)) state.ptw = [];
    state.ptw.push(rec);
    audit(state, code, 'ptw-issued', rec.id + ': ' + (direct ? 'PTW tập trung mô phỏng gói trực tiếp do ' + code + ' cấp' : 'EPC cấp PTW')
      + ' (' + (rec.type || '') + ', ' + rec.zone + ', SWMS ' + rec.swmsId + ')'
      + (rec.a4SimopsVerifiedBy ? '; A4 đã xác nhận tách biệt SIMOPS (' + rec.simopsSeparationDoc + ')' : '')
      + '; ' + rec.authorityStatus + '.');
    return { ok: true, code: 'OK', reason: (direct
      ? 'Đã cấp PTW tập trung MÔ PHỎNG ' + rec.id + ' cho gói quản lý trực tiếp (issuer ' + code
        + '; phân cấp cấp phép PENDING APPROVAL — không phải giấy phép thật; hết hạn '
      : 'EPC đã cấp PTW mô phỏng ' + rec.id + ' (hết hạn ')
      + rec.expiry.slice(0, 16).replace('T', ' ') + ').'
      + (direct ? '' : ' A4 kiểm chứng/điều phối SIMOPS.'), ptw: rec, checks: g4.checks };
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
      return contractIds.indexOf(i.contractId) >= 0 && ['FAT', 'LTI', 'MTC', 'RWDC'].indexOf(incidentType(i)) >= 0;
    });
    var hasFAT = recs.some(function (i) { return incidentType(i) === 'FAT'; });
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
    if (gradesD.length) triggers.push('Hạng D 1 kỳ (' + gradesD.join(', ') + ') — đề xuất hạn chế xét thầu/HSEIP chờ phê duyệt, chưa đủ đề xuất Do Not Use nếu chỉ 1 kỳ');
    var prequalExpired = (state.prequalifications || []).some(function (p) {
      return p.contractorId === contractorId && norm(p.status) === 'het han';
    });
    if (contractor && contractor.doNotUse === true) {
      return { contractorId: contractorId, stage: 'formal', label: 'Do Not Use (chính thức)', triggers: triggers, decidedBy: 'Cấp có thẩm quyền hợp đồng/GĐDA (quyết định đã có trong hồ sơ)', note: 'Đã có quyết định Do Not Use chính thức — khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp.' };
    }
    if (hasFAT || (trir != null && trir > 0.50 && majorOverdue > 0)) {
      return { contractorId: contractorId, stage: 'proposed', label: 'Đề xuất Do Not Use', triggers: triggers, decidedBy: null, note: 'Đủ điều kiện ĐỀ XUẤT (§3.4). Quyết định cuối thuộc cấp có thẩm quyền hợp đồng/GĐDA, sau khi A6 đánh giá + A1 đưa ý kiến HSE — scorecard không tự quyết.' };
    }
    if (prequalExpired) {
      return { contractorId: contractorId, stage: 'temporary-restriction', label: 'Hạn chế xét thầu tạm thời', triggers: triggers, decidedBy: null, note: 'Tiền kiểm hết hạn (Q-KT7) — chưa đủ điều kiện mời thầu mới tới khi tiền kiểm lại; đây là điều kiện hồ sơ, không phải chế tài từ điểm.' };
    }
    if (gradesD.length) {
      /* Phase 1.1 A4: hạng D không tự động chế tài — chỉ đề xuất. */
      return { contractorId: contractorId, stage: 'proposed-restriction', label: 'Đề xuất hạn chế xét thầu (PROPOSED)', triggers: triggers, decidedBy: null, note: 'Hạng D 1 kỳ: ĐỀ XUẤT hạn chế xét thầu mới/HSEIP (PROPOSED — chờ cấp có thẩm quyền phê duyệt; scorecard không tự áp chế tài, chưa phải Do Not Use).' };
    }
    return { contractorId: contractorId, stage: 'none', label: 'Không có hạn chế', triggers: triggers, decidedBy: null, note: 'Chưa đủ điều kiện đề xuất Do Not Use; scorecard không tự đình chỉ hợp đồng.' };
  }

  function proposeDoNotUse(state, role, contractorId, grounds, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    var _agp = actorGuard(state, code, 'đề xuất Do Not Use'); if (_agp) return _agp;
    if (code !== 'A6' && code !== 'A1') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A6 (đánh giá) hoặc A1 (ý kiến HSE) được đề xuất Do Not Use. ' + (code || '(không rõ vai trò)') + ' không có thẩm quyền đề xuất.' };
    }
    if (!trimStr(grounds) || trimStr(grounds).length < 10) return { ok: false, code: 'GROUNDS_REQUIRED', reason: 'Đề xuất Do Not Use cần nêu căn cứ cụ thể theo tiêu chí (FAT / TRIR > 0,50 kèm NCR Major quá hạn / hạng D 2 kỳ / lỗi nghiêm trọng lặp lại).' };
    var contractor = (state.contractors || []).find(function (c) { return c.id === contractorId; });
    if (!contractor) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy nhà thầu ' + contractorId + '.' };
    // HSE-007: phải có trigger kiểm chứng được, hoặc ngoại lệ có thẩm quyền
    // ghi bằng văn bản (chỉ A1 đề xuất ngoại lệ, mã văn bản có cấu trúc).
    var cls = classifyDoNotUse(state, contractorId);
    var hasTrigger = cls.stage === 'proposed';
    var exception = evidenceOk(opts.exceptionBasis);
    if (!hasTrigger && !exception) {
      return { ok: false, code: 'NO_TRIGGER', reason: contractorId + ' chưa đủ điều kiện đề xuất Do Not Use (phân loại hiện tại: ' + cls.label + '). Không đề xuất khi chưa có trigger kiểm chứng được; ngoại lệ phải có văn bản của cấp có thẩm quyền (mã văn bản) và do A1 đề xuất.' };
    }
    if (!hasTrigger && exception && code !== 'A1') {
      return { ok: false, code: 'EXCEPTION_A1_ONLY', reason: 'Đề xuất ngoại lệ (chưa có trigger) chỉ A1 được đưa ra kèm văn bản căn cứ.' };
    }
    if (!Array.isArray(state.doNotUseProposals)) state.doNotUseProposals = [];
    var proposal = {
      id: 'DNU-PROP-' + String(state.doNotUseProposals.length + 1).padStart(3, '0'),
      contractorId: contractorId, proposedBy: code, grounds: trimStr(grounds),
      triggers: cls.triggers || [], exceptionBasis: exception ? trimStr(opts.exceptionBasis) : null,
      a1Opinion: trimStr(opts.a1Opinion) || (code === 'A1' ? trimStr(grounds) : null),
      status: 'Chờ quyết định', proposedAt: nowOf(opts, state).toISOString()
    };
    state.doNotUseProposals.push(proposal);
    audit(state, code, 'donotuse-proposed', contractorId + ': đề xuất Do Not Use (' + proposal.grounds + (proposal.exceptionBasis ? '; ngoại lệ theo văn bản ' + proposal.exceptionBasis : '') + ') — chờ cấp có thẩm quyền hợp đồng/GĐDA quyết.');
    return { ok: true, code: 'OK', reason: 'Đã ghi đề xuất Do Not Use cho ' + contractorId + ' — chờ quyết định chính thức.', proposal: proposal };
  }

  function decideDoNotUse(state, role, contractorId, decision, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    var _agd = actorGuard(state, code, 'quyết định Do Not Use'); if (_agd) return _agd;
    if (decision !== 'approve' && decision !== 'reject') {
      return { ok: false, code: 'DECISION_INVALID', reason: 'Quyết định phải là phê duyệt (approve) hoặc từ chối (reject) — không ghi hồ sơ cho giá trị khác.' };
    }
    if (code !== 'contract-authority' && code !== 'GĐDA' && code !== 'GDDA') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ cấp có thẩm quyền hợp đồng / Giám đốc Dự án mới được quyết Do Not Use. ' + (code || '(không rõ vai trò)') + ' không có thẩm quyền quyết — A1 chỉ đưa ý kiến HSE, A6 chỉ đánh giá.' };
    }
    var contractor = (state.contractors || []).find(function (c) { return c.id === contractorId; });
    if (!contractor) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy nhà thầu ' + contractorId + '.' };
    var pending = (state.doNotUseProposals || []).filter(function (x) {
      return x.contractorId === contractorId && norm(x.status) === 'cho quyet dinh';
    });
    // QA-006/HSE-007: quyết phải có đề xuất đang chờ + căn cứ văn bản + ý kiến A1.
    if (decision === 'approve' && !pending.length) {
      return { ok: false, code: 'NO_PENDING_PROPOSAL', reason: 'Chưa có đề xuất Do Not Use đang chờ cho ' + contractorId + ' (A6 đánh giá/A1 ý kiến trước) — cấp có thẩm quyền không tự quyết khi chưa có hồ sơ đề xuất.' };
    }
    if (decision === 'approve' && trimStr(opts.basis).length < 10) {
      return { ok: false, code: 'BASIS_REQUIRED', reason: 'Quyết Do Not Use chính thức cần căn cứ bằng văn bản ghi trong hồ sơ — không quyết khi để trống căn cứ.' };
    }
    var proposal = pending[pending.length - 1] || null;
    if (decision === 'approve' && proposal && !proposal.a1Opinion && !trimStr(opts.a1Opinion)) {
      return { ok: false, code: 'A1_OPINION_REQUIRED', reason: 'Hồ sơ đề xuất chưa có ý kiến HSE của A1 — bổ sung ý kiến A1 trước khi quyết.' };
    }
    if (!Array.isArray(state.doNotUseDecisions)) state.doNotUseDecisions = [];
    var rec = {
      contractorId: contractorId, decidedBy: code, decision: decision,
      basis: trimStr(opts.basis), proposalId: proposal ? proposal.id : null,
      decidedAt: nowOf(opts, state).toISOString()
    };
    state.doNotUseDecisions.push(rec);
    if (proposal) proposal.status = decision === 'approve' ? 'Đã quyết Do Not Use' : 'Đã từ chối';
    if (decision === 'approve') {
      contractor.doNotUse = true;
      audit(state, code, 'donotuse-decided', contractorId + ': Do Not Use CHÍNH THỨC theo đề xuất ' + (proposal ? proposal.id : '') + ' (căn cứ: ' + rec.basis + ').');
      return { ok: true, code: 'OK', reason: contractorId + ' đã bị Do Not Use chính thức.', decision: rec };
    }
    var wasDnu = contractor.doNotUse === true;
    if (wasDnu) contractor.doNotUse = false;
    audit(state, code, 'donotuse-rejected', contractorId + ': đề xuất Do Not Use bị từ chối' + (wasDnu ? '; cờ Do Not Use đã gỡ theo quyết định từ chối' : '') + '.');
    return { ok: true, code: 'OK', reason: 'Đề xuất Do Not Use cho ' + contractorId + ' đã bị từ chối' + (wasDnu ? ' và cờ Do Not Use đã được gỡ.' : '.'), decision: rec };
  }

  // Sự cố tử vong / nghiêm trọng: kích hoạt ứng phó + điều tra + giữ PHẠM VI
  // liên quan (Stop Work theo phạm vi). KHÔNG tự đình chỉ toàn bộ hợp đồng,
  // KHÔNG tự quyết Do Not Use — đình chỉ toàn bộ là quyết định riêng của A1
  // sau đánh giá ban đầu (HSE-012).
  function handleFatalIncident(state, incidentId, opts) {
    opts = opts || {};
    var _agf = actorGuard(state, opts.actor || opts.role, 'xử lý sự cố tử vong'); if (_agf) return _agf;
    opts = opts || {};
    var actor = roleCode(opts.actor || opts.role, opts) || state.currentRole;
    if (['A1', 'A2', 'A8'].indexOf(actor) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: (actor || '(không rõ vai trò)') + ' không có thẩm quyền kích hoạt ứng phó sự cố nghiêm trọng (A1/A2/A8 theo phân công ứng cứu). Vai "Khách xem" chỉ đọc.' };
    }
    var inc = (state.incidents || []).find(function (i) { return i.id === incidentId; }) || null;
    if (!inc) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy sự cố ' + incidentId + '.' };
    var type = incidentType(inc);
    var serious = type === 'FAT' || norm(inc.severity || '') === 'nghiem trong';
    if (!serious) {
      return { ok: false, code: 'NOT_FATAL_OR_SERIOUS', reason: inc.id + ' (' + inc.type + ') không phải sự cố tử vong/nghiêm trọng — xử lý theo luồng sự cố thông thường, không kích hoạt quy trình này.' };
    }
    if (!Array.isArray(state.incidentResponses)) state.incidentResponses = [];
    var existing = state.incidentResponses.find(function (r) { return r.incidentId === incidentId; });
    if (existing) {
      return { ok: true, code: 'OK', changed: false, reason: 'Ứng phó cho ' + incidentId + ' đã kích hoạt trước đó — không ghi trùng.', actions: existing.actions };
    }
    var actions = [
      'Ứng phó khẩn cấp theo kế hoạch ứng cứu (A8 chủ trì; kênh liên lạc hiện trường độc lập).',
      'Bảo vệ hiện trường + dừng việc phạm vi liên quan (Stop Work theo phạm vi, không tự đình chỉ toàn bộ hợp đồng).',
      'Điều tra sự cố theo mốc báo ban đầu – báo cáo tạm thời – báo cáo cuối cùng theo quy trình dự án.',
      'A1 đánh giá ban đầu rồi mới quyết đình chỉ toàn bộ hay tiếp tục phạm vi còn lại.',
      'Xem xét chế tài theo thẩm quyền: A6 đánh giá, A1 ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết — chưa tự đổi trạng thái hợp đồng/Do Not Use.'
    ];
    var contract = findContract(state, inc.contractId);
    var stopWorkId = null;
    if (contract) {
      contract.incidentHold = { incidentId: incidentId, scope: 'related-scope',
        status: 'Giữ phạm vi liên quan — chờ đánh giá ban đầu + quyết định A1', at: nowOf(opts, state).toISOString() };
      stopWorkId = 'SW-INC-' + incidentId;
      if (!Array.isArray(state.stopWorks)) state.stopWorks = [];
      if (!state.stopWorks.some(function (x) { return x.id === stopWorkId; })) {
        state.stopWorks.push({ id: stopWorkId, contractor: inc.contractor || contract.contractorId,
          contractId: contract.id, zone: inc.zone || contract.zone || null,
          reason: 'Dừng phạm vi liên quan sự cố ' + incidentId + ' (' + inc.type + ') — bảo vệ hiện trường, chờ điều tra',
          issuedBy: actor, issuedAt: nowOf(opts, state).toISOString(), status: 'Đang dừng',
          releasedBy: null, linkedCriticalControlIds: [], linkedNcrIds: [],
          safeStateConfirmed: false, steps: [], resumed: false });
      }
    }
    state.incidentResponses.push({ incidentId: incidentId, type: inc.type, actions: actions, at: nowOf(opts, state).toISOString(), status: 'Đang điều tra', activatedBy: actor, stopWorkId: stopWorkId });
    audit(state, actor, 'fatal-incident-response', incidentId + ' (' + inc.type + '): kích hoạt ứng phó + điều tra + giữ phạm vi liên quan' + (stopWorkId ? ' (' + stopWorkId + ')' : '') + '; chưa đình chỉ toàn bộ, chưa quyết Do Not Use.');
    return { ok: true, code: 'OK', changed: true, reason: 'Đã kích hoạt ứng phó + điều tra cho ' + incidentId + ' và giữ phạm vi liên quan.', actions: actions,
      requiresDecisionBy: 'A1 (quyết đình chỉ toàn bộ/tiếp tục sau đánh giá ban đầu) + cấp có thẩm quyền hợp đồng/GĐDA (quyết Do Not Use nếu có đề xuất).',
      contractHold: !!contract, stopWorkId: stopWorkId };
  }

  // ---------- NCR/CAPA: đóng NCR chỉ sau khi A6 xác minh hiệu quả (AUD-012, T-19) ----------
  function markCapaComplete(state, role, capaId, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    var _agc = actorGuard(state, code, 'đánh dấu CAPA hoàn thành'); if (_agc) return _agc;
    if (code !== 'EPC') return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ phía EPC (nhà thầu thực hiện khắc phục) đánh dấu CAPA hoàn thành; chủ đầu tư xác minh độc lập sau đó. ' + (code || '(không rõ vai trò)') + ' không đóng vai EPC được (đổi vai mô phỏng sang EPC).' };
    var c = (state.capas || []).find(function (x) { return x.id === capaId; }) || null;
    if (!c) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy CAPA ' + capaId + '.' };
    if (norm(c.status) === 'dong') return { ok: true, code: 'OK', reason: capaId + ' đã đóng — không cần đánh dấu lại.', changed: false };
    if (norm(c.status) !== 'mo' && norm(c.status) !== 'dang thuc hien' && norm(c.status) !== 'qua han') {
      return { ok: false, code: 'INVALID_STATE', reason: 'CAPA ' + capaId + ' đang "' + c.status + '" — chỉ đánh dấu hoàn thành từ Mở/Đang thực hiện/Quá hạn.' };
    }
    c.status = 'Chờ xác minh hiệu quả';
    c.completedBy = 'EPC';
    c.completedAt = nowOf(opts, state).toISOString();
    audit(state, code, 'capa-completed', capaId + ': EPC đánh dấu hoàn thành khắc phục — chờ A6 xác minh hiệu quả độc lập.');
    return { ok: true, code: 'OK', reason: capaId + ' đã chuyển sang "Chờ xác minh hiệu quả" — chờ A6 xác minh mới được đóng.', changed: true };
  }
  function verifyCapa(state, role, capaId, opts) {
    var _ag = actorGuard(state, role, 'xác minh CAPA'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    if (code !== 'A6' && code !== 'A1') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A6 (Assurance Lead) hoặc A1 mới được xác minh hiệu quả CAPA. ' + (code || '') + ' không có thẩm quyền xác minh.' };
    }
    var c = (state.capas || []).find(function (x) { return x.id === capaId; }) || null;
    if (!c) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy CAPA ' + capaId + '.' };
    if (norm(c.status) === 'dong') return { ok: true, code: 'OK', reason: capaId + ' đã được xác minh và đóng trước đó.', changed: false };
    if (norm(c.status) !== 'cho xac minh hieu qua') {
      return { ok: false, code: 'INVALID_STATE', reason: 'CAPA ' + capaId + ' đang "' + c.status + '" — chỉ xác minh khi ở "Chờ xác minh hiệu quả" (EPC phải đánh dấu hoàn thành trước).' };
    }
    if (c.completedBy && c.completedBy === code) return { ok: false, code: 'SELF_VERIFICATION', reason: code + ' đã đánh dấu hoàn thành ' + capaId + ' — không tự xác minh hiệu quả của chính mình; cần người xác minh độc lập.' };
    if (!evidenceOk(opts.evidence)) return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Xác minh CAPA cần mã biên bản xác minh có cấu trúc (VD: CVR-CAPA-094-2026-12-11) — không xác minh bằng lời nói/chuỗi tự do.' };
    var now = nowOf(opts, state);
    c.status = 'Đóng';
    c.closedDate = now.toISOString().slice(0, 10);
    c.closedOnTime = c.dueDate ? (c.closedDate <= c.dueDate) : null;
    c.verifiedBy = code;
    c.verificationEvidence = opts.evidence;
    audit(state, code, 'capa-verified', capaId + ': A6 xác minh hiệu quả khắc phục — đóng CAPA (bằng chứng: ' + opts.evidence + ').');
    return { ok: true, code: 'OK', reason: capaId + ' đã được xác minh hiệu quả và đóng.', changed: true };
  }
  function closeNCR(state, role, ncrId, opts) {
    var _ag = actorGuard(state, role, 'đóng NCR'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    if (code !== 'A6' && code !== 'A1') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A6 (NCR thường) hoặc A1 mới được đóng NCR sau xác minh độc lập. ' + (code || '') + ' không có thẩm quyền đóng.' };
    }
    var n = (state.ncrs || []).find(function (x) { return x.id === ncrId; }) || null;
    if (!n) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy NCR ' + ncrId + '.' };
    if (n.officiallyClosed === true || norm(n.status) === 'da dong' || norm(n.status) === 'dong') {
      return { ok: false, code: 'ALREADY_CLOSED', reason: 'NCR ' + ncrId + ' đã đóng chính thức trước đó.' };
    }
    var linked = (state.capas || []).filter(function (c) { return c.linkedTo === ncrId || c.linkedNCR === ncrId; });
    var notVerified = linked.filter(function (c) { return norm(c.status) !== 'dong'; });
    if (notVerified.length) {
      return { ok: false, code: 'CAPA_NOT_VERIFIED', reason: 'Không đóng NCR ' + ncrId + ': còn CAPA chưa xác minh hiệu quả (' + notVerified.map(function (c) { return c.id + ' "' + c.status + '"'; }).join(', ') + '). Luồng: CAPA → A6 xác minh → mới đóng.', capas: notVerified.map(function (c) { return c.id; }) };
    }
    if (norm(n.level) === 'major' && code !== 'A1') {
      return { ok: false, code: 'MAJOR_REQUIRES_A1', reason: 'NCR Major ' + ncrId + ' đóng cần A1 (hoặc người được A1 ủy quyền) phê duyệt sau xác minh của A6 — A6 không tự đóng NCR Major.' };
    }
    if (!evidenceOk(opts.evidence)) {
      return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Đóng NCR cần mã biên bản xác minh có cấu trúc (VD: CVR-NCR-118-2026-12-11)' + (linked.length ? '.' : ' — NCR không có CAPA liên quan càng không đóng bằng chuỗi tự do.') };
    }
    var now = nowOf(opts, state);
    var closedDate = now.toISOString().slice(0, 10);
    var due = n.remediationDueDate || n.dueDate;
    n.status = 'Đã đóng';
    n.officiallyClosed = true;
    n.closedDate = closedDate;
    n.closedOnTime = due ? (closedDate <= due) : null;
    n.closedBy = code;
    n.closeEvidence = opts.evidence || null;
    if (!Array.isArray(state.ncrsClosed)) state.ncrsClosed = [];
    state.ncrsClosed.push({ id: n.id, contractor: n.contractor || null, contractId: n.contractId || null, level: n.level || null,
      title: n.title || null, status: 'Đóng', opened: n.opened || null, dueDate: due || null, closedDate: closedDate,
      closedOnTime: n.closedOnTime, recordedByRole: code, note: 'Đóng trong demo qua Rules.closeNCR (GIẢ ĐỊNH).' });
    audit(state, code, 'ncr-closed', ncrId + ': đóng NCR sau khi A6 xác minh hiệu quả CAPA (bằng chứng: ' + (opts.evidence || 'CAPA đã xác minh') + ').');
    return { ok: true, code: 'OK', reason: 'Đã đóng NCR ' + ncrId + ' (đóng ' + (n.closedOnTime ? 'đúng hạn' : 'trễ hạn') + ').', closedOnTime: n.closedOnTime };
  }

  // ---------- Giao nhiệm vụ thật (AUD-013) ----------
  function assignTask(state, role, taskId, opts) {
    opts = opts || {};
    var code = roleCode(role, opts);
    var _aga = actorGuard(state, code, 'giao nhiệm vụ'); if (_aga) return _aga;
    if (['A1', 'A2', 'A4', 'A6', 'B1', 'B2', 'B3'].indexOf(code) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: (code || '(không rõ vai trò)') + ' không giao nhiệm vụ khắc phục trong mô phỏng (A1/A2 điều phối, A4/A6 chuyên môn, B1/B2/B3 trưởng khu). Vai quyết định cấp cao/khách xem không làm thay việc vận hành.' };
    }
    var t = (state.tasks || []).find(function (x) { return x.id === taskId; }) || null;
    if (!t) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy nhiệm vụ ' + taskId + '.' };
    if (!opts.assignee) return { ok: false, code: 'ASSIGNEE_REQUIRED', reason: 'Giao nhiệm vụ cần chọn người phụ trách (mã vai trong Ban HSSE).' };
    var member = (state.hsseTeam || []).find(function (m) { return m.code === opts.assignee; }) || null;
    if (!member) return { ok: false, code: 'ASSIGNEE_NOT_FOUND', reason: 'Không có thành viên Ban HSSE mã ' + opts.assignee + '.' };
    var statuses = ['Chưa bắt đầu', 'Đang thực hiện', 'Hoàn thành', 'Tạm dừng'];
    if (opts.status && statuses.indexOf(opts.status) < 0) {
      return { ok: false, code: 'STATUS_INVALID', reason: 'Trạng thái nhiệm vụ phải là một trong: ' + statuses.join(' / ') + '.' };
    }
    if (opts.dueDate) {
      var due = parseTime(opts.dueDate);
      if (!due) return { ok: false, code: 'DUE_DATE_INVALID', reason: 'Hạn nhiệm vụ "' + opts.dueDate + '" không phải ngày hợp lệ.' };
      var snapDay = nowOf(opts, state).toISOString().slice(0, 10);
      if (String(opts.dueDate).slice(0, 10) < snapDay) {
        return { ok: false, code: 'DUE_DATE_IN_PAST', reason: 'Hạn nhiệm vụ ' + opts.dueDate + ' đã qua so với ngày mô phỏng ' + snapDay + ' — chọn hạn mới.' };
      }
    }
    var from = t.assignee || '(chưa giao)';
    var newDue = opts.dueDate || t.dueDate || null;
    var newStatus = opts.status || t.status || null;
    if (from === opts.assignee && (t.dueDate || null) === newDue && (t.status || null) === newStatus) {
      return { ok: true, code: 'OK', changed: false, reason: taskId + ' không thay đổi (vẫn ' + from + ') — không ghi audit trùng.', task: t };
    }
    t.assignee = opts.assignee;
    if (opts.dueDate) t.dueDate = opts.dueDate;
    if (opts.status) t.status = opts.status;
    audit(state, code, 'task-assigned', taskId + ': giao ' + from + ' → ' + opts.assignee + (opts.dueDate ? ' (hạn ' + opts.dueDate + ')' : '') + (opts.status ? ' · trạng thái "' + opts.status + '"' : '') + '.');
    return { ok: true, code: 'OK', changed: true, reason: 'Đã giao ' + taskId + ' cho ' + opts.assignee + (opts.dueDate ? ' (hạn ' + opts.dueDate + ')' : '') + '.', task: t };
  }

  // ---------- Xử lý tình huống SIMOPS / điểm thiếu hụt ERW (Giai đoạn 2) ----------
  function resolveSimopsScenario(state, role, scenarioId, resolution, opts) {
    var _ag = actorGuard(state, role, 'xử lý SIMOPS'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    if (code !== 'A4' && code !== 'A2') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A4 (Control of Work/SIMOPS) quyết xử lý tình huống SIMOPS (A2 kiêm khi A4 vắng). ' + (code || '(không rõ vai trò)') + ' không quyết thay A4 được.' };
    }
    var sc = (state.simops && state.simops.scenarios) ? state.simops.scenarios.find(function (x) { return x.id === scenarioId; }) : null;
    if (!sc) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy tình huống SIMOPS ' + scenarioId + '.' };
    if (sc.status !== 'Đang mở') return { ok: false, code: 'ALREADY_RESOLVED', reason: 'Tình huống ' + scenarioId + ' đã ở trạng thái "' + sc.status + '".' };
    if (!resolution || sc.resolutionOptions.indexOf(resolution) < 0) {
      return { ok: false, code: 'RESOLUTION_INVALID', reason: 'Chọn một phương án xử lý trong danh sách của tình huống ' + scenarioId + '.' };
    }
    var kpi = (typeof window !== 'undefined' && window.CCC && window.CCC.KPI) ? window.CCC.KPI : null;
    var conflictsBefore = kpi && kpi.simopsConflicts ? kpi.simopsConflicts(state, nowOf(opts, state)).count : null;
    var workEntries = (sc.works || []).map(function (w) {
      var ptw = (state.ptw || []).find(function (x) { return x.id === w.ptwId; }) || null;
      return ptw ? { ptw: ptw, scenarioType: w.type || ptw.type || '' } : null;
    }).filter(Boolean);
    var works = workEntries.map(function (e) { return e.ptw; });
    function worksOfType(re) {
      return workEntries.filter(function (e) { return re.test(norm(e.scenarioType)); }).map(function (e) { return e.ptw; });
    }
    var r = norm(resolution);
    var affected = [];
    function suspend(ptw, why) {
      if (!ptw) return;
      ptw.status = 'Tạm dừng (SIMOPS)';
      ptw.simopsNote = why + ' — quyết bởi ' + code + ' tại snapshot mô phỏng.';
      affected.push(ptw.id);
    }
    if (/giu nguyen/.test(r)) {
      if (!evidenceOk(opts.separationDoc)) {
        return { ok: false, code: 'SEPARATION_DOC_REQUIRED', reason: 'Giữ nguyên cả hai việc chỉ được khi có biện pháp tách biệt bằng văn bản (mã văn bản) được A4 xác nhận — không đóng tình huống bằng lời nói.' };
      }
      sc.separationDoc = trimStr(opts.separationDoc);
    } else if (/bo sung xuong|bo sung.*cuu ho/.test(r)) {
      if (!evidenceOk(opts.evidence)) {
        return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Phương án bổ sung nguồn lực cứu hộ cần mã xác nhận của A8 (VD: ERW-Z1-2026-12-11) trước khi đóng tình huống.' };
      }
      sc.evidence = trimStr(opts.evidence);
    } else if (/dong\/gia han|gia han/.test(r)) {
      works.forEach(function (ptw) {
        var exp = parseTime(ptw.expiry);
        if (exp && exp.getTime() < nowOf(opts, state).getTime()) {
          ptw.expiry = new Date(nowOf(opts, state).getTime() + 12 * 3600000).toISOString();
          ptw.status = 'Đang thực hiện';
          ptw.simopsNote = 'Gia hạn đúng quy trình sau xử lý SIMOPS — quyết bởi ' + code + '.';
          affected.push(ptw.id);
        }
      });
    } else if (/tam dung ca hai/.test(r)) {
      works.forEach(function (ptw) { suspend(ptw, 'Tạm dừng cả hai việc tới khi A4 phối hợp xong'); });
    } else if (/tam dung ptw nang ha|tam dung.*nang ha/.test(r)) {
      worksOfType(/nang ha/).forEach(function (x) { suspend(x, 'Tạm dừng nâng hạ trong lúc hàn cắt'); });
    } else if (/tam dung viec tren mat nuoc/.test(r)) {
      worksOfType(/mat nuoc/).forEach(function (x) { suspend(x, 'Tạm dừng việc trên mặt nước tới khi đủ cứu hộ'); });
    } else if (/doi viec han cat/.test(r)) {
      worksOfType(/han cat/).forEach(function (x) { suspend(x, 'Dời hàn cắt sang ca sau'); });
    } else if (/doi viec tren cao/.test(r)) {
      worksOfType(/tren cao/).forEach(function (x) { suspend(x, 'Dời việc trên cao sang khu vực/ca khác'); });
    } else if (/doi viec nang ha/.test(r)) {
      worksOfType(/nang ha/).forEach(function (x) { suspend(x, 'Dời nâng hạ sang ca sau'); });
    } else {
      works.slice(0, 1).forEach(function (x) { suspend(x, resolution); });
    }
    sc.status = 'Đã xử lý';
    sc.resolution = resolution;
    sc.resolvedBy = code;
    sc.resolvedAt = nowOf(opts, state).toISOString();
    sc.affectedPtw = affected;
    var conflictsAfter = kpi && kpi.simopsConflicts ? kpi.simopsConflicts(state, nowOf(opts, state)).count : null;
    audit(state, code, 'simops-resolved', scenarioId + ' (' + sc.zone + '): ' + resolution + (affected.length ? ' — PTW bị tác động: ' + affected.join(', ') : '') + (conflictsBefore !== null ? '; cặp xung đột ' + conflictsBefore + ' → ' + conflictsAfter : '') + '.');
    return { ok: true, code: 'OK', affectedPtw: affected, conflictsBefore: conflictsBefore, conflictsAfter: conflictsAfter,
      reason: 'Đã xử lý ' + scenarioId + ': ' + resolution + (affected.length ? ' (PTW tác động: ' + affected.join(', ') + ')' : '') + (conflictsBefore !== null ? '. Cặp xung đột tính lại: ' + conflictsBefore + ' → ' + conflictsAfter + '.' : '.') };
  }
  function resolveErwGap(state, role, gapId, opts) {
    var _ag = actorGuard(state, role, 'đóng khoảng trống ứng cứu'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    if (code !== 'A8' && code !== 'A1') {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Chỉ A8 (ứng cứu) hoặc A1 mới được quyết hành động khắc phục điểm thiếu hụt ứng cứu. ' + (code || '') + ' không có thẩm quyền.' };
    }
    var erw = state.emergencyReadiness || {};
    var g = (erw.gaps || []).find(function (x) { return x.id === gapId; }) || null;
    if (!g) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy điểm thiếu hụt ' + gapId + '.' };
    if (norm(g.status) === 'da bo sung du' || norm(g.status) === 'da dong') {
      return { ok: false, code: 'ALREADY_RESOLVED', reason: 'Điểm thiếu hụt ' + gapId + ' đã bổ sung đủ.' };
    }
    if (g.status === 'Đang bổ sung') {
      // Bước 2: chỉ hết hạn chế khi nguồn lực đủ THẬT + bằng chứng + coverage khớp.
      if (opts.confirmResources !== true || !evidenceOk(opts.evidence)) {
        return { ok: false, code: 'RESOURCE_CONFIRMATION_REQUIRED', reason: gapId + ' đang "Đang bổ sung" — vẫn hạn chế công việc liên quan. Chỉ đóng khi A8 xác nhận nguồn lực đã đủ thật kèm mã biên bản (VD: ERW-' + g.zone + '-2026-12-11).' };
      }
      g.status = 'Đã bổ sung đủ';
      g.available = g.required;
      g.confirmedBy = code;
      g.confirmedAt = nowOf(opts, state).toISOString();
      g.evidence = trimStr(opts.evidence);
      (erw.coverage || []).forEach(function (c) {
        if (c.zone === g.zone && norm(c.shift) === norm(g.shift) && g.appliesTo === 'night-work') {
          c.firstAiders = c.requiredFirstAiders;
          c.status = 'Đủ';
        }
      });
      (erw.equipment || []).forEach(function (e) {
        if (g.appliesTo === 'water-work' && e.zone === g.zone && /xuong/.test(norm(e.name))) e.status = 'Sẵn sàng';
      });
      audit(state, code, 'erw-gap-closed', gapId + ' (' + g.zone + ' ' + g.shift + '): A8 xác nhận đủ nguồn lực (' + g.evidence + ') — hết hạn chế công việc liên quan, bảng bao phủ đã tính lại khớp.');
      return { ok: true, code: 'OK', restrictionActive: false, reason: gapId + ' đã bổ sung đủ nguồn lực — hết hạn chế, bao phủ ứng cứu đã cập nhật khớp.' };
    }
    g.status = 'Đang bổ sung';
    g.actionTaken = opts.action || g.action;
    g.actionBy = code;
    g.actionAt = nowOf(opts, state).toISOString();
    audit(state, code, 'erw-gap-action', gapId + ' (' + g.zone + ' ' + g.shift + '): ' + (opts.action || g.action) + ' — do ' + code + ' quyết. Công việc liên quan VẪN bị hạn chế tới khi xác nhận đủ nguồn lực.');
    return { ok: true, code: 'OK', restrictionActive: true, reason: 'Đã ghi hành động khắc phục ' + gapId + ' — "Đang bổ sung" vẫn tính là chưa đủ: công việc liên quan vẫn bị hạn chế tới khi A8 xác nhận đủ nguồn lực.' };
  }

  // ---------- RR-01: WorkPlan tách khỏi ExecutionAuthorization ----------
  // Tạo WorkPlan được ngay cả khi gate chưa đạt; chỉ ExecutionAuthorization
  // (cho phép thực hiện — G3/G4) mới bị chặn khi gate chưa đạt.
  function createWorkPlan(state, workPlan, opts) {
    opts = opts || {};
    var actor = roleCode(opts.actor || opts.role, opts) || state.currentRole;
    var _agw = actorGuard(state, actor, 'lập gói việc'); if (_agw) return _agw;
    if (['A1', 'A2', 'A4', 'A6', 'B1', 'B2', 'B3', 'EPC'].indexOf(actor) < 0) {
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: (actor || '(không rõ vai trò)') + ' không lập gói việc trong mô phỏng (A1/A2/A4/A6/B trưởng khu/EPC lập kế hoạch). Vai "Khách xem" chỉ đọc.' };
    }
    if (!workPlan || !trimStr(workPlan.id) || !workPlan.contractId) {
      return { ok: false, code: 'INVALID', reason: 'Gói việc cần ít nhất mã + hợp đồng.' };
    }
    if (!findContract(state, workPlan.contractId)) {
      return { ok: false, code: 'CONTRACT_NOT_FOUND', reason: 'Không tìm thấy hợp đồng ' + workPlan.contractId + ' — không lập gói việc cho hợp đồng không tồn tại.' };
    }
    if ((state.workPlans || []).some(function (w) { return w.id === workPlan.id; })) {
      return { ok: false, code: 'DUPLICATE', reason: 'Đã có gói việc ' + workPlan.id + '.' };
    }
    var wp = JSON.parse(JSON.stringify(workPlan));
    wp.executionAuthorizationId = null;
    // HSE-005: gói việc mới chỉ ở trạng thái lập kế hoạch; "Đang thực hiện"
    // chỉ qua ExecutionAuthorization.
    var planning = ['Đang lập kế hoạch', 'Đã lập', 'Đã lập — chờ G3', 'Tạm dừng'];
    var forced = false;
    if (planning.indexOf(wp.status) < 0) { wp.status = 'Đang lập kế hoạch'; forced = true; }
    if (!Array.isArray(state.workPlans)) state.workPlans = [];
    state.workPlans.push(wp);
    audit(state, actor, 'workplan-created', wp.id + ': lập kế hoạch gói việc cho ' + wp.contractId + ' (tạo được ngay cả khi gate chưa đạt; chưa phải giấy phép thực hiện' + (forced ? '; trạng thái đã đưa về "Đang lập kế hoạch"' : '') + ').');
    return { ok: true, code: 'OK', reason: 'Đã tạo gói việc ' + wp.id + ' ở trạng thái lập kế hoạch (chưa có ExecutionAuthorization).', workPlan: wp };
  }

  function gateG3For(state, contractId) {
    return (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G3'; }) || null;
  }

  function requestExecutionAuthorization(state, role, workPlanId, opts) {
    var _ag = actorGuard(state, role, 'cho phép bắt đầu công việc'); if (_ag) return _ag;
    opts = opts || {};
    var code = roleCode(role, opts);
    var wp = (state.workPlans || []).find(function (w) { return w.id === workPlanId; });
    if (!wp) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy WorkPlan ' + workPlanId + '.' };
    if (wp.executionAuthorizationId) {
      return { ok: false, code: 'ALREADY_AUTHORIZED', reason: 'WorkPlan ' + workPlanId + ' đã có ExecutionAuthorization ' + wp.executionAuthorizationId + '.' };
    }
    var contract = findContract(state, wp.contractId);
    var cb = contractBlock(state, contract);
    if (cb.blocked) return { ok: false, code: cb.code, reason: cb.reason + ' Không cấp ExecutionAuthorization.' };
    var gateChk = gateBlocking(state, wp.contractId, opts);
    if (gateChk.blocked) return { ok: false, code: gateChk.code, reason: gateChk.reason + ' Không cấp ExecutionAuthorization.' };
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
    var g4 = g4JobCheck(state, { contractId: wp.contractId, zone: wp.zone, swmsId: opts.swmsId || wp.swmsId,
        ptwId: opts.ptwId || wp.ptwId, workerIds: opts.workerIds || wp.workerIds,
        equipmentIds: opts.equipmentIds || wp.equipmentIds, noEquipment: opts.noEquipment === true || wp.noEquipment === true },
      { now: opts.now, jsaEvidenceRef: opts.jsaEvidenceRef, ptwPlanEvidenceRef: opts.ptwPlanEvidenceRef,
        crewEvidenceRef: opts.crewEvidenceRef, equipmentEvidenceRef: opts.equipmentEvidenceRef,
        compensatingMeasureDoc: opts.compensatingMeasureDoc, compensatingVerifiedBy: opts.compensatingVerifiedBy });
    if (!g4.ok) return { ok: false, code: g4.code, reason: g4.reason + ' Không cấp ExecutionAuthorization.', checks: g4.checks };
    var auth = {
      id: 'EA-' + workPlanId, workPlanId: workPlanId, contractId: wp.contractId,
      gateCode: 'G3', gateId: gate.id, gateStatus: gate.status,
      status: 'Đã cấp', issuedBy: code, issuedAt: nowOf(opts, state).toISOString(),
      scope: gate.scope || wp.scope || null
    };
    if (!Array.isArray(state.executionAuthorizations)) state.executionAuthorizations = [];
    state.executionAuthorizations.push(auth);
    wp.executionAuthorizationId = auth.id;
    wp.status = 'Đã cấp EA — được phép bắt đầu';
    audit(state, code, 'execution-authorized', auth.id + ': cấp ExecutionAuthorization cho ' + workPlanId + ' (G3: ' + gate.status + ') bởi ' + code + '.');
    return { ok: true, code: 'OK', reason: 'Đã cấp ExecutionAuthorization ' + auth.id + ' cho ' + workPlanId + ' (đủ G3 + 7 điều kiện G4 của gói việc).', authorization: auth, checks: g4.checks };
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
    issuePTW: issuePTW,
    closeNCR: closeNCR,
    markCapaComplete: markCapaComplete,
    verifyCapa: verifyCapa,
    assignTask: assignTask,
    resolveSimopsScenario: resolveSimopsScenario,
    resolveErwGap: resolveErwGap,
    gateBlocking: gateBlocking,
    g4JobCheck: g4JobCheck,
    swmsCheck: swmsCheck,
    erwRestriction: erwRestriction,
    degradedStatus: degradedStatus,
    evidenceOk: evidenceOk,
    otherActiveStopWorks: otherActiveStopWorks,
    createWorkPlan: createWorkPlan,
    requestExecutionAuthorization: requestExecutionAuthorization,
    gateG3For: gateG3For
  };
})();
