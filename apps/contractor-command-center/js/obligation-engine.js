// CCC.ObligationEngine — Requirement & Obligation Engine (V7 Giai đoạn 1, phần B).
// Module JS thuần, offline, không backend, không DOM. Không sửa/không phụ thuộc
// ws-core.js / rules.js / ws-views.js (luồng A đang chạm các file đó).
// Dữ liệu nghĩa vụ: js/obligation-library.js (CCC.ObligationLibrary).
// Kiến trúc + API tích hợp: docs/v7-obligation-engine/ARCHITECTURE.md
//
// Nguyên tắc:
//  - Nghĩa vụ (obligation) là yêu cầu truy vết nguồn; nhiệm vụ (task instance)
//    là một lần phải thực hiện nghĩa vụ cho một đối tượng cụ thể.
//  - id nhiệm vụ xác định (deterministic) => sinh lại không trùng (idempotent).
//  - Thẩm quyền/thông số chưa duyệt giữ nguyên cờ authorityPending trên nhiệm vụ;
//    engine không tự biến PENDING APPROVAL thành quy định.
//  - Engine không tự lưu trữ: caller giữ tasks[] (IndexedDB/backup hiện có)
//    và truyền existingTasks vào để chống trùng.
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CCC = root.CCC || {};
  root.CCC.ObligationEngine = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var CLASSIFICATIONS = ['LAW', 'CONTRACT', 'PROJECT STANDARD', 'PROPOSED'];
  var SUBJECT_TYPES = ['project', 'contract', 'worker', 'equipment', 'workPackage'];
  var TRIGGER_TYPES = ['once', 'periodic', 'event'];
  var DAY_MS = 24 * 60 * 60 * 1000;
  var MAX_OCCURRENCES_PER_OBLIGATION_SUBJECT = 120; // chặn sinh vô hạn khi tần suất nhỏ

  function isArr(x) { return Array.isArray(x); }
  function parseTime(v) {
    if (v == null) return null;
    var t = (typeof v === 'number') ? v : Date.parse(v);
    return isNaN(t) ? null : t;
  }
  function iso(t) { return t == null ? null : new Date(t).toISOString(); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* ===== Mã vai có cấu trúc từ mô tả vai của nghĩa vụ (Phase 1.1 A3) =====
     roles.perform/verify trong thư viện là văn bản truy vết; thẩm quyền
     vận hành suy ra mã vai chuẩn (A1..A10/B1..B3/SEC/EPC) từ chính văn
     bản đó, không nới thẩm quyền: 'B trưởng khu' = B1/B2/B3 (trưởng khu
     theo PA1), phía nhà thầu (Chỉ huy trưởng/HSE/giám sát/tổ đội nhà
     thầu) = EPC, 'Issuer PTW' chưa phân cấp duyệt = không mã (PENDING
     APPROVAL — xác minh vận hành ghi rõ, không tự phong issuer). */
  function roleCodesFor(text) {
    var t = String(text || '');
    var codes = [];
    function add(c) { if (codes.indexOf(c) < 0) codes.push(c); }
    var m = t.match(/\bA(10|[1-9])\b/g) || [];
    m.forEach(add);
    (t.match(/\bB[123]\b/g) || []).forEach(add);
    if (/B trưởng khu|B\/A|trưởng khu/.test(t)) ['B1','B2','B3'].forEach(add);
    if (/Giám sát HSE/.test(t)) ['B1','B2','B3'].forEach(add); // xác minh hiện trường theo khu vực PA1
    if (/\bSEC\b/.test(t)) add('SEC');
    if (/nhà thầu|Chỉ huy trưởng|HSE Manager|Giám sát nhà thầu|Tổ đội|người lao động|nhà thầu phụ/i.test(t)
        && !/Ban HSSE|Ban thi công/.test(t.split(/nhà thầu/i)[0].slice(-12))) add('EPC');
    if (/HSE Manager nhà thầu|HSE nhà thầu|Chỉ huy trưởng nhà thầu|Giám sát nhà thầu/.test(t)) add('EPC');
    return codes;
  }
  function actorRoleCode(actor) {
    var t = String(actor == null ? '' : actor).trim();
    var m = /^(A10|A[1-9]|B[123]|SEC|EPC|GUEST|GĐDA|contract-authority)(\b|\s|—|-|·|:)/.exec(t + ' ');
    if (m) return m[1];
    if (/^(NT|GS-NT|HSE-NT)(-|\/|\s|$)/.test(t)) return 'EPC'; // phía nhà thầu khai danh
    return '';
  }

  // ---------- Kiểm tra tính hợp lệ của thư viện ----------
  // registerCodes (tuỳ chọn): mảng mã DR-xx-xx đọc từ register-catalogue.js.
  // Nếu truyền vào, mọi drLinks phải tồn tại trong 127 mục hiện có — nghĩa vụ
  // liên kết tới Document Register, không nhân bản mục hồ sơ.
  function validateLibrary(library, registerCodes) {
    var errors = [], warnings = [];
    if (!library || !isArr(library.obligations)) return { ok: false, errors: ['library.obligations missing'], warnings: warnings };
    var reg = null;
    if (isArr(registerCodes)) { reg = {}; registerCodes.forEach(function (c) { reg[c] = true; }); }
    var docIds = {};
    (library.documents || []).forEach(function (d) { docIds[d.id] = true; });
    var seen = {};
    library.obligations.forEach(function (o) {
      var p = o && o.id ? o.id : '(no id)';
      if (!o.id) errors.push(p + ': missing id');
      else if (seen[o.id]) errors.push(p + ': duplicate obligation id');
      seen[o.id] = true;
      if (!o.title) errors.push(p + ': missing title');
      if (CLASSIFICATIONS.indexOf(o.classification) < 0) errors.push(p + ': bad classification ' + o.classification);
      if (!o.source || !isArr(o.source.docs) || !o.source.docs.length) errors.push(p + ': missing source.docs');
      else o.source.docs.forEach(function (d) {
        if (library.documents && !docIds[d]) errors.push(p + ': source doc not in documents[]: ' + d);
      });
      if (!o.source || !o.source.clause) errors.push(p + ': missing source.clause (ghi rõ chưa xác định nếu thiếu)');
      if (!o.source || !o.source.page) errors.push(p + ': missing source.page (ghi rõ chưa xác định trang nếu thiếu)');
      if (!o.appliesTo || SUBJECT_TYPES.indexOf(o.appliesTo.subjectType) < 0) errors.push(p + ': bad appliesTo.subjectType');
      if (!o.trigger || TRIGGER_TYPES.indexOf(o.trigger.type) < 0) errors.push(p + ': bad trigger.type');
      else {
        if (o.trigger.type === 'periodic' && !(o.trigger.frequencyDays > 0)) errors.push(p + ': periodic needs frequencyDays>0');
        if (o.trigger.type === 'event' && !o.trigger.event) errors.push(p + ': event trigger needs event name');
        if (o.trigger.type !== 'event' && !o.trigger.anchor) errors.push(p + ': once/periodic needs anchor field');
      }
      if (!o.roles || !o.roles.perform || !o.roles.verify) errors.push(p + ': roles.perform/verify required');
      if (!o.evidence || !o.evidence.required || !o.evidence.acceptance) errors.push(p + ': evidence.required/acceptance required');
      var dr = (o.evidence && o.evidence.drLinks) || [];
      var drSeen = {};
      dr.forEach(function (c) {
        if (!/^DR-\d\d-\d\d$/.test(c)) errors.push(p + ': bad DR code ' + c);
        if (drSeen[c]) errors.push(p + ': duplicate DR link ' + c);
        drSeen[c] = true;
        if (reg && !reg[c]) errors.push(p + ': DR link not in Document Register: ' + c);
      });
      if (o.authorityStatus === 'PENDING APPROVAL' && !o.pendingRef) {
        warnings.push(p + ': PENDING APPROVAL without pendingRef (P1..P20)');
      }
    });
    return { ok: errors.length === 0, errors: errors, warnings: warnings };
  }

  // ---------- Độ bao phủ truy vết ----------
  function coverage(library) {
    var docs = library.documents || [];
    var traced = {}, clauseVerified = {}, byClass = {}, byDomain = {}, drLinked = {}, pending = 0;
    library.obligations.forEach(function (o) {
      byClass[o.classification] = (byClass[o.classification] || 0) + 1;
      byDomain[o.domain] = (byDomain[o.domain] || 0) + 1;
      if (o.authorityStatus === 'PENDING APPROVAL') pending++;
      (o.source.docs || []).forEach(function (d) {
        traced[d] = true;
        if (o.source.clauseVerified) clauseVerified[d] = true;
      });
      ((o.evidence && o.evidence.drLinks) || []).forEach(function (c) { drLinked[c] = true; });
    });
    var untraced = docs.filter(function (d) { return !traced[d.id]; }).map(function (d) { return d.id; });
    var docLevelOnly = docs.filter(function (d) { return traced[d.id] && !clauseVerified[d.id]; }).map(function (d) { return d.id; });
    return {
      documentsTotal: docs.length,
      documentsTraced: docs.length - untraced.length,
      documentsClauseVerified: Object.keys(clauseVerified).length,
      documentsDocLevelOnly: docLevelOnly,
      documentsUntraced: untraced,
      obligationsTotal: library.obligations.length,
      byClassification: byClass,
      byDomain: byDomain,
      drLinksDistinct: Object.keys(drLinked).length,
      authorityPending: pending
    };
  }

  // ---------- Điều kiện áp dụng ----------
  // entity: đối tượng (contract/worker/equipment/workPackage/project).
  // contract: hợp đồng chứa đối tượng (để xét phase/scope/workTypes của gói).
  function matchesCondition(o, entity, contract) {
    var c = (o.appliesTo && o.appliesTo.condition) || {};
    var ctx = contract || entity || {};
    if (isArr(c.phases) && c.phases.length && c.phases.indexOf(ctx.phase) < 0) return false;
    if (isArr(c.scopes) && c.scopes.length && c.scopes.indexOf(ctx.scope) < 0) return false;
    if (isArr(c.workTypesAny) && c.workTypesAny.length) {
      var wt = entity.workTypes || ctx.workTypes || [];
      if (!c.workTypesAny.some(function (w) { return wt.indexOf(w) >= 0; })) return false;
    }
    if (isArr(c.rolesAny) && c.rolesAny.length) {
      var roles = entity.roles || [];
      if (!c.rolesAny.some(function (r) { return roles.indexOf(r) >= 0; })) return false;
    }
    if (isArr(c.equipmentTypesAny) && c.equipmentTypesAny.length) {
      if (c.equipmentTypesAny.indexOf(entity.equipmentType) < 0) return false;
    }
    if (c.riskMin) {
      var order = { low: 1, medium: 2, high: 3, 'life-critical': 4 };
      var have = order[entity.riskLevel || ctx.riskLevel] || 0;
      if (have < (order[c.riskMin] || 0)) return false;
    }
    if (c.requiresFlag && !entity[c.requiresFlag] && !ctx[c.requiresFlag]) return false;
    return true;
  }

  /* Đánh giá điều kiện áp dụng 3 trị: 'applies' | 'not-applicable' |
     'insufficient-data' (thiếu trường để xác định — KHÔNG mặc định
     không áp dụng, Phase 1.1 A1). */
  function conditionState(o, entity, contract) {
    var c = (o.appliesTo && o.appliesTo.condition) || {};
    var ctx = contract || entity || {};
    entity = entity || {};
    if (isArr(c.phases) && c.phases.length) {
      if (!ctx.phase) return 'insufficient-data';
      if (c.phases.indexOf(ctx.phase) < 0) return 'not-applicable';
    }
    if (isArr(c.scopes) && c.scopes.length) {
      if (!ctx.scope) return 'insufficient-data';
      if (c.scopes.indexOf(ctx.scope) < 0) return 'not-applicable';
    }
    if (isArr(c.workTypesAny) && c.workTypesAny.length) {
      var wt = entity.workTypes || ctx.workTypes;
      if (!isArr(wt) || !wt.length) return 'insufficient-data';
      if (!c.workTypesAny.some(function (w) { return wt.indexOf(w) >= 0; })) return 'not-applicable';
    }
    if (isArr(c.rolesAny) && c.rolesAny.length) {
      if (!isArr(entity.roles)) return 'insufficient-data';
      if (!c.rolesAny.some(function (r) { return entity.roles.indexOf(r) >= 0; })) return 'not-applicable';
    }
    if (isArr(c.equipmentTypesAny) && c.equipmentTypesAny.length) {
      if (!entity.equipmentType) return 'insufficient-data';
      if (c.equipmentTypesAny.indexOf(entity.equipmentType) < 0) return 'not-applicable';
    }
    if (c.riskMin) {
      var order = { low: 1, medium: 2, high: 3, 'life-critical': 4 };
      var have = order[entity.riskLevel || ctx.riskLevel] || 0;
      if (!have) return 'insufficient-data';
      if (have < (order[c.riskMin] || 0)) return 'not-applicable';
    }
    if (c.requiresFlag && entity[c.requiresFlag] === undefined && ctx[c.requiresFlag] === undefined)
      return 'insufficient-data';
    if (c.requiresFlag && !entity[c.requiresFlag] && !ctx[c.requiresFlag]) return 'not-applicable';
    return 'applies';
  }

  function subjectsFor(o, context) {
    var t = o.appliesTo.subjectType, out = [];
    var contractsById = {};
    (context.contracts || []).forEach(function (ct) { contractsById[ct.id] = ct; });
    function push(entity, contract) {
      if (!entity || !entity.id) return;
      var cs = conditionState(o, entity, contract);
      if (cs !== 'not-applicable')
        out.push({ entity: entity, contract: contract || null, conditionState: cs });
    }
    if (t === 'project') push(context.project || { id: 'PROJECT' }, null);
    else if (t === 'contract') (context.contracts || []).forEach(function (ct) { push(ct, ct); });
    else if (t === 'worker') (context.workers || []).forEach(function (w) { push(w, contractsById[w.contractId]); });
    else if (t === 'equipment') (context.equipment || []).forEach(function (e) { push(e, contractsById[e.contractId]); });
    else if (t === 'workPackage') (context.workPackages || []).forEach(function (w) { push(w, contractsById[w.contractId]); });
    return out;
  }

  function anchorTime(o, entity, contract) {
    var a = o.trigger.anchor;
    var v = entity[a];
    if (v == null && contract) v = contract[a];
    return parseTime(v);
  }

  /* Cache mã vai theo đối tượng nghĩa vụ (Phase 1.1-D scale): makeTask chạy
     hàng chục nghìn lần ở quy mô 30 nhà thầu/3.000 lao động, regex vai trò
     không được tính lại cho từng nhiệm vụ. WeakMap không ghi vào thư viện. */
  var roleCodeCache = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  function roleCodesCached(o) {
    if (roleCodeCache && o && typeof o === 'object') {
      var hit = roleCodeCache.get(o);
      if (hit) return hit;
      var made = { perform: roleCodesFor(o.roles && o.roles.perform),
        verify: roleCodesFor(o.roles && o.roles.verify) };
      roleCodeCache.set(o, made);
      return made;
    }
    return { perform: roleCodesFor(o.roles && o.roles.perform),
      verify: roleCodesFor(o.roles && o.roles.verify) };
  }
  function shallowCopy(obj) {
    var out = {};
    if (obj) Object.keys(obj).forEach(function (k) {
      out[k] = Array.isArray(obj[k]) ? obj[k].slice() : obj[k];
    });
    return out;
  }

  function makeTask(o, subject, occurrenceKey, dueT, extra) {
    var entity = subject.entity;
    var codes = roleCodesCached(o);
    var task = {
      id: o.id + '@' + o.appliesTo.subjectType + ':' + entity.id + '#' + occurrenceKey,
      obligationId: o.id,
      title: o.title,
      domain: o.domain,
      classification: o.classification,
      subjectType: o.appliesTo.subjectType,
      subjectId: entity.id,
      contractId: subject.contract ? subject.contract.id : (entity.contractId || null),
      contractorId: entity.contractorId || (subject.contract ? subject.contract.contractorId : null) || null,
      occurrenceKey: occurrenceKey,
      dueAt: iso(dueT),
      leadDays: o.trigger.leadDays != null ? o.trigger.leadDays : 3,
      roles: shallowCopy(o.roles),
      performRoleCodes: codes.perform.slice(),
      verifyRoleCodes: codes.verify.slice(),
      obligationVersion: o.version || null,
      evidenceRequired: o.evidence.required,
      evidenceAcceptance: o.evidence.acceptance,
      drLinks: (o.evidence.drLinks || []).slice(),
      blocking: shallowCopy(o.nonCompliance && o.nonCompliance.blocking ? o.nonCompliance.blocking : { blocks: [], hard: false }),
      nonComplianceLevel: o.nonCompliance ? o.nonCompliance.level : null,
      escalation: ((o.nonCompliance && o.nonCompliance.escalation) || []).map(shallowCopy),
      authorityPending: o.authorityStatus === 'PENDING APPROVAL',
      pendingRef: o.pendingRef || null,
      source: shallowCopy(o.source),
      state: 'OPEN',           // OPEN | SUBMITTED | VERIFIED | REJECTED
      evidence: null,
      history: []
    };
    if (extra) Object.keys(extra).forEach(function (k) { task[k] = extra[k]; });
    return task;
  }

  // ---------- Sinh nhiệm vụ ----------
  // context: { project, contracts[], workers[], equipment[], workPackages[], events[] }
  // events[]: { id, type, occurredAt, subjectType?, subjectId?, contractId? }
  // options: { now, horizonDays=90, existingTasks=[] }
  // Trả { created[], skippedExisting, skippedNoAnchor[] } — không mutate existingTasks.
  function generateTasks(library, context, options) {
    options = options || {};
    context = context || {};
    var now = parseTime(options.now) != null ? parseTime(options.now) : Date.now();
    var horizon = now + (options.horizonDays != null ? options.horizonDays : 90) * DAY_MS;
    var existing = {};
    (options.existingTasks || []).forEach(function (t) { existing[t.id] = true; });
    var created = [], skippedExisting = 0, skippedNoAnchor = [], skippedInsufficient = [];

    function emit(task) {
      if (!task.obligationVersion && library.meta && library.meta.version)
        task.obligationVersion = library.meta.version;
      if (existing[task.id]) { skippedExisting++; return; }
      existing[task.id] = true;
      created.push(task);
    }

    library.obligations.forEach(function (o) {
      var subjects = subjectsFor(o, context).filter(function (s) {
        if (s.conditionState === 'insufficient-data') {
          skippedInsufficient.push(o.id + '@' + s.entity.id); return false;
        }
        return true;
      });
      if (o.trigger.type === 'event') {
        /* Phase 1.1-D scale: sự kiện gắn đối tượng cụ thể chỉ xét đúng đối
           tượng đó (index theo entity id) thay vì quét events × subjects
           (3.000 lao động × hàng trăm sự kiện hết hạn). Nghĩa vụ project
           vẫn phản ứng mọi sự kiện cùng loại như trước. */
        var subjectsByEntityId = null;
        if (o.appliesTo.subjectType !== 'project') {
          subjectsByEntityId = {};
          subjects.forEach(function (s) {
            (subjectsByEntityId[s.entity.id] = subjectsByEntityId[s.entity.id] || []).push(s);
          });
        }
        (context.events || []).forEach(function (ev) {
          if (ev.type !== o.trigger.event) return;
          var candidates = (subjectsByEntityId && ev.subjectId)
            ? (subjectsByEntityId[ev.subjectId] || []) : subjects;
          candidates.forEach(function (s) {
            // Sự kiện gắn đối tượng cụ thể thì chỉ sinh cho đối tượng đó;
            // ngoại lệ: nghĩa vụ cấp project (vd issuer PTW) phản ứng với mọi
            // sự kiện cùng loại bất kể đối tượng gắn kèm.
            if (ev.subjectId && o.appliesTo.subjectType !== 'project' && ev.subjectId !== s.entity.id) return;
            if (ev.contractId && s.contract && ev.contractId !== s.contract.id) return;
            var occ = parseTime(ev.occurredAt);
            if (occ == null) return;
            var due = null;
            if (o.trigger.dueOffsetHours != null) due = occ + o.trigger.dueOffsetHours * 3600000;
            else if (o.trigger.dueOffsetDays != null) due = occ + o.trigger.dueOffsetDays * DAY_MS;
            emit(makeTask(o, s, 'ev:' + ev.id, due, {
              eventId: ev.id, eventType: ev.type, triggeredAt: iso(occ),
              contractId: (s.contract && s.contract.id) || ev.contractId || s.entity.contractId || null,
              eventSubjectId: ev.subjectId || null
            }));
          });
        });
        return;
      }
      subjects.forEach(function (s) {
        var anchor = anchorTime(o, s.entity, s.contract);
        if (anchor == null) { skippedNoAnchor.push(o.id + '@' + s.entity.id); return; }
        var offsetMs = (o.trigger.dueOffsetDays || 0) * DAY_MS;
        if (o.trigger.type === 'once') {
          emit(makeTask(o, s, 'once', anchor + offsetMs));
        } else { // periodic
          var freqMs = o.trigger.frequencyDays * DAY_MS;
          var firstDue = anchor + offsetMs;
          // Bắt đầu từ kỳ đầu tiên chưa quá cũ: vẫn sinh kỳ quá hạn gần nhất
          // để Daily Command Center thấy việc quá hạn, không sinh toàn bộ lịch sử.
          var k = 0;
          if (firstDue + freqMs < now) k = Math.floor((now - firstDue) / freqMs);
          for (var i = 0; i < MAX_OCCURRENCES_PER_OBLIGATION_SUBJECT; i++, k++) {
            var due = firstDue + k * freqMs;
            if (due > horizon) break;
            emit(makeTask(o, s, 'p' + k, due, { periodIndex: k }));
          }
        }
      });
    });
    return { created: created, skippedExisting: skippedExisting,
      skippedNoAnchor: skippedNoAnchor, skippedInsufficientData: skippedInsufficient };
  }

  // ---------- Trạng thái / quá hạn / escalation ----------
  // status: VERIFIED | SUBMITTED | OVERDUE | DUE | DUE_SOON | NOT_DUE | OPEN_NO_DUE
  /* Phase 1.2 P1: MỘT định nghĩa quá hạn dùng chung Daily/Obligation Center/
     360/báo cáo — nhiệm vụ chưa xác minh (kể cả SUBMITTED chờ xác minh),
     còn áp dụng, hạn dueAt đã qua thời điểm xét. Chỉ số con (chưa nộp/
     chờ xác minh) ghi rõ thành phần, không dùng định nghĩa khác. */
  function isOverdue(task, now) {
    if (!task || task.state === 'VERIFIED'
        || task.lifecycleStatus === 'NOT_APPLICABLE') return false;
    var t = parseTime(now) != null ? parseTime(now) : Date.now();
    var due = parseTime(task.dueAt);
    return due != null && t > due;
  }
  function taskStatus(task, now) {
    if (task.state === 'VERIFIED') return 'VERIFIED';
    if (task.state === 'SUBMITTED') return 'SUBMITTED';
    var t = parseTime(now) != null ? parseTime(now) : Date.now();
    var due = parseTime(task.dueAt);
    if (due == null) return 'OPEN_NO_DUE';
    if (t > due) return 'OVERDUE';
    if (t >= due - (task.leadDays || 0) * DAY_MS && t < due) return 'DUE_SOON';
    if (t >= due) return 'DUE';
    return 'NOT_DUE';
  }

  function overdueDays(task, now) {
    var due = parseTime(task.dueAt);
    if (due == null || task.state === 'VERIFIED') return 0;
    var t = parseTime(now) != null ? parseTime(now) : Date.now();
    return t > due ? Math.floor((t - due) / DAY_MS) : 0;
  }

  // Mức escalation hiện tại theo thang trong nghĩa vụ:
  // escalation: [{ afterDays, level, notify }] tăng dần.
  function escalationLevel(task, now) {
    if (task.state === 'VERIFIED') return null;
    var od = overdueDays(task, now);
    var due = parseTime(task.dueAt);
    var t = parseTime(now) != null ? parseTime(now) : Date.now();
    if (due == null || t <= due) return null;
    var current = null;
    (task.escalation || []).forEach(function (e) {
      if (od >= e.afterDays) current = e;
    });
    return current; // {afterDays, level, notify} hoặc null nếu chưa tới ngưỡng đầu
  }

  function isBlockingNow(task, now, action, opts) {
    opts = opts || {};
    if (task.state === 'VERIFIED') return false;
    if (!task.blocking || (task.blocking.blocks || []).indexOf(action) < 0) return false;
    if (opts.strictGate) return true; // cổng cứng: chưa xác minh là chặn, không chờ tới hạn
    var due = parseTime(task.dueAt);
    if (due == null) return !!task.blocking.hard;
    var t = parseTime(now) != null ? parseTime(now) : Date.now();
    return t >= due;
  }

  // Danh sách nhiệm vụ đang chặn một hành động (PTW_ISSUE, SITE_ACCESS, ...).
  function blockingFor(tasks, action, now, opts) {
    return (tasks || []).filter(function (t) { return isBlockingNow(t, now, action, opts); });
  }

  // ---------- Vòng đời bằng chứng → xác minh ----------
  // Tách người thực hiện / người xác minh: verify actor phải khác submit actor.
  // Bằng chứng phải là mã biên bản có cấu trúc như chuẩn P0
  // (WsCore.evidenceStructured / Rules.evidenceOk): ref 'x'/chuỗi tự do
  // không thay bằng chứng (QA Acceptance Gate vòng 1, lỗ 4).
  function evidenceStructured(v) {
    var t = String(v == null ? '' : v).trim();
    return t.length >= 5 && /^[A-Za-z0-9][A-Za-z0-9\-_\/.]*$/.test(t) && /[0-9]/.test(t) && /[-_\/]/.test(t);
  }
  function submitEvidence(task, evidence, actor, at) {
    if (task.state === 'VERIFIED') return { ok: false, code: 'ALREADY_VERIFIED', reason: 'Nhiệm vụ đã xác minh đạt.' };
    if (task.lifecycleStatus === 'NOT_APPLICABLE')
      return { ok: false, code: 'NOT_APPLICABLE', reason: 'Nghĩa vụ không còn áp dụng cho đối tượng này — giữ lịch sử, không nộp tiếp.' };
    var performCodes = task.performRoleCodes || roleCodesFor(task.roles && task.roles.perform);
    var actorCode = actorRoleCode(actor);
    if (!actorCode || actorCode === 'GUEST')
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Người nộp bằng chứng phải khai mã vai chuẩn (vd EPC, A6) — GUEST/chuỗi tự do không nộp được.' };
    if (performCodes.length && performCodes.indexOf(actorCode) < 0)
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED',
        reason: 'Vai ' + actorCode + ' không phải vai thực hiện của nghĩa vụ ' + task.obligationId
          + ' (thực hiện: ' + (task.roles.perform || performCodes.join('/')) + ' — mã vai ' + performCodes.join('/') + ').' };
    if (!evidence || !evidence.ref) return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Thiếu tham chiếu bằng chứng (file/bản ghi).' };
    if (!evidenceStructured(evidence.ref))
      return { ok: false, code: 'EVIDENCE_UNSTRUCTURED', reason: 'Mã bằng chứng nghĩa vụ phải có cấu trúc (VD: BB-OBL-001) — ref "' + evidence.ref + '" không thay bằng chứng.' };
    task.state = 'SUBMITTED';
    task.evidence = { ref: evidence.ref, recordId: evidence.recordId || null,
      recordType: evidence.recordType || null, drCode: evidence.drCode || null,
      version: evidence.version != null ? evidence.version : null,
      expiryDate: evidence.expiryDate || null,
      note: evidence.note || '', submittedBy: actor, submittedAt: at || iso(Date.now()) };
    task.history.push({ action: 'SUBMIT', actor: actor, at: task.evidence.submittedAt });
    return { ok: true, task: task };
  }

  function verifyTask(task, decision, actor, at, note) {
    if (task.state !== 'SUBMITTED') return { ok: false, code: 'NOT_SUBMITTED', reason: 'Chưa có bằng chứng chờ xác minh.' };
    if (decision === 'approve' && !evidenceStructured(task.evidence && task.evidence.ref))
      return { ok: false, code: 'EVIDENCE_UNSTRUCTURED', reason: 'Không xác minh đạt khi mã bằng chứng không có cấu trúc — nộp lại mã biên bản (VD: BB-OBL-001).' };
    if (task.evidence && task.evidence.submittedBy === actor) {
      return { ok: false, code: 'SELF_VERIFY_FORBIDDEN', reason: 'Người xác minh phải khác người nộp bằng chứng.' };
    }
    var verifyCodes = task.verifyRoleCodes || roleCodesFor(task.roles && task.roles.verify);
    var verifierCode = actorRoleCode(actor);
    if (!verifierCode || verifierCode === 'GUEST')
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED', reason: 'Người xác minh phải khai mã vai chuẩn — GUEST/chuỗi tự do không xác minh được.' };
    if (verifyCodes.length && verifyCodes.indexOf(verifierCode) < 0)
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED',
        reason: 'Vai ' + verifierCode + ' không có thẩm quyền xác minh nghĩa vụ ' + task.obligationId
          + ' (xác minh: ' + (task.roles.verify || verifyCodes.join('/')) + ' — mã vai ' + verifyCodes.join('/') + ').' };
    if (!verifyCodes.length && task.authorityPending
        && ['A1','A2','A3','A4','B1','B2','B3'].indexOf(verifierCode) < 0)
      return { ok: false, code: 'ROLE_NOT_AUTHORIZED',
        reason: 'Thẩm quyền xác minh nghĩa vụ ' + task.obligationId + ' còn PENDING APPROVAL ('
          + (task.pendingRef || '') + ') — chỉ vai CĐT A1/A2/A3/A4/B-khu vực ghi nhận xác minh vận hành, nhà thầu không tự xác minh.' };
    if (!verifyCodes.length && !task.authorityPending)
      return { ok: false, code: 'AUTHORITY_UNDEFINED',
        reason: 'Nghĩa vụ ' + task.obligationId + ' chưa xác định được vai xác minh chuẩn — không tự phong thẩm quyền.' };
    var when = at || iso(Date.now());
    if (decision === 'approve') {
      task.state = 'VERIFIED';
      task.verifiedBy = actor; task.verifiedAt = when;
      // Thẩm quyền phê duyệt còn PENDING thì ghi rõ: xác minh vận hành,
      // không phải phê duyệt thẩm quyền cuối.
      task.verificationAuthority = task.authorityPending ? 'PENDING APPROVAL (' + (task.pendingRef || 'chưa rõ P') + ')' : 'VERIFIED';
    } else if (decision === 'reject') {
      task.state = 'REJECTED';
      task.rejectedBy = actor; task.rejectedAt = when; task.rejectNote = note || '';
    } else {
      return { ok: false, code: 'BAD_DECISION', reason: 'decision phải là approve|reject.' };
    }
    task.history.push({ action: decision.toUpperCase(), actor: actor, at: when, note: note || '' });
    return { ok: true, task: task };
  }

  function reopenTask(task, actor, at, reason) {
    if (task.state === 'OPEN') return { ok: false, code: 'ALREADY_OPEN', reason: 'Nhiệm vụ đang mở.' };
    task.state = 'OPEN';
    task.history.push({ action: 'REOPEN', actor: actor, at: at || iso(Date.now()), note: reason || '' });
    return { ok: true, task: task };
  }

  // ---------- Tổng hợp cho Daily Command Center / Contractor 360 ----------
  function summarize(tasks, now) {
    var byStatus = {}, byDomain = {}, overdue = [], overdueUnsubmitted = [],
      overdueSubmitted = [], dueSoon = [], blocking = [], pendingAuthority = 0,
      notYetDue = 0, notApplicable = 0, verified = 0, applicable = 0;
    (tasks || []).forEach(function (t) {
      var st = taskStatus(t, now);
      byStatus[st] = (byStatus[st] || 0) + 1;
      byDomain[t.domain] = byDomain[t.domain] || { total: 0, overdue: 0, verified: 0 };
      byDomain[t.domain].total++;
      if (t.lifecycleStatus === 'NOT_APPLICABLE') notApplicable++;
      else applicable++;
      if (isOverdue(t, now)) {
        byDomain[t.domain].overdue++; overdue.push(t.id);
        if (t.state === 'SUBMITTED') overdueSubmitted.push(t.id);
        else overdueUnsubmitted.push(t.id);
      } else if (t.state !== 'VERIFIED' && t.lifecycleStatus !== 'NOT_APPLICABLE') notYetDue++;
      if (st === 'VERIFIED') { byDomain[t.domain].verified++; verified++; }
      if (st === 'DUE_SOON' || st === 'DUE') dueSoon.push(t.id);
      if (t.authorityPending && t.state !== 'VERIFIED') pendingAuthority++;
      (t.blocking && t.blocking.blocks || []).forEach(function (a) {
        if (isBlockingNow(t, now, a)) blocking.push({ taskId: t.id, action: a, hard: !!t.blocking.hard });
      });
    });
    return {
      total: (tasks || []).length, byStatus: byStatus, byDomain: byDomain,
      overdueTaskIds: overdue, overdueUnsubmittedTaskIds: overdueUnsubmitted,
      overdueSubmittedTaskIds: overdueSubmitted,
      dueSoonTaskIds: dueSoon, blockingNow: blocking,
      authorityPendingOpen: pendingAuthority,
      /* Mẫu số tuân thủ tách rõ (Phase 1.2 P1 360): denominator = nhiệm vụ
         còn áp dụng; quá hạn/chưa đến hạn/không áp dụng/chờ phê duyệt tách
         khỏi chỉ số tuân thủ, không gộp vào mẫu số một cách im lặng. */
      denominator: applicable, verified: verified,
      complianceRate: applicable ? verified / applicable : null,
      notYetDue: notYetDue, notApplicable: notApplicable,
      pendingApproval: pendingAuthority,
      overdueDefinition: 'Chưa xác minh (kể cả chờ xác minh), còn áp dụng, dueAt < thời điểm xét'
    };
  }

  function contractor360(tasks, filter, now) {
    filter = filter || {};
    var mine = (tasks || []).filter(function (t) {
      if (filter.contractId && t.contractId !== filter.contractId) return false;
      if (filter.contractorId && t.contractorId !== filter.contractorId) return false;
      return true;
    });
    var s = summarize(mine, now);
    s.tasks = mine;
    s.escalations = mine.map(function (t) {
      var e = escalationLevel(t, now);
      return e ? { taskId: t.id, level: e.level, notify: e.notify, overdueDays: overdueDays(t, now) } : null;
    }).filter(Boolean);
    return s;
  }

  /* ===== Cổng nghĩa vụ 7 trạng thái (Phase 1.1 A1) =====
     Xác định nghĩa vụ áp dụng NGAY tại cổng từ thư viện + ngữ cảnh hiện
     tại, đối chiếu nhiệm vụ đã sinh: chưa sinh ≠ tuân thủ. Trạng thái:
     NOT_APPLICABLE | INSUFFICIENT_DATA | NOT_GENERATED | NOT_DUE |
     NON_COMPLIANT | VERIFIED | AUTHORITY_PENDING (đã xác minh vận hành
     nhưng thẩm quyền phê duyệt còn PENDING — không phải phê duyệt
     chính thức, không chặn cổng mô phỏng nhưng giữ nhãn).
     scope: { contractId, workPlanId, workerIds, equipmentIds, zone } —
     khi khai phạm vi người/thiết bị/gói việc thì chỉ nghĩa vụ thuộc
     phạm vi đó + cấp hợp đồng/project mới chặn; nghĩa vụ không liên
     quan không chặn oan toàn hợp đồng. Nghĩa vụ kích hoạt PTW_REQUESTED
     không chặn EA/WORK_START (chặn đúng bước cấp PTW/bắt đầu việc). */
  var GATE_STATES = ['NOT_APPLICABLE','INSUFFICIENT_DATA','NOT_GENERATED','NOT_DUE',
    'NON_COMPLIANT','VERIFIED','AUTHORITY_PENDING'];
  function evaluateGate(library, context, tasks, action, scope, now) {
    scope = scope || {}; context = context || {};
    var nowMs = parseTime(now) != null ? parseTime(now) : Date.now();
    var byState = {}; GATE_STATES.forEach(function (k) { byState[k] = []; });
    var entries = [];
    /* Phase 1.1-D scale: index nhiệm vụ theo nghĩa vụ+đối tượng và sự kiện
       theo loại trước vòng lặp — trước đây mỗi đối tượng trong phạm vi quét
       toàn bộ obligationTasks (hàng chục nghìn ở quy mô thật) cho từng
       nghĩa vụ chặn cổng. Chỉ đổi cách tra cứu, không đổi trạng thái/chặn. */
    /* Phase 1.2 scale: caller refresh nhiều EA/PTW truyền index dùng
       chung trong một lượt (scope._tasksByOblSubject) — không dựng lại
       index 66k nhiệm vụ cho từng bản ghi. */
    var tasksByOblSubject = scope._tasksByOblSubject || null;
    if (!tasksByOblSubject) {
      tasksByOblSubject = {};
      (tasks || []).forEach(function (t) {
        if (!t) return;
        var k = t.obligationId + '|' + t.subjectType + '|' + t.subjectId;
        (tasksByOblSubject[k] = tasksByOblSubject[k] || []).push(t);
      });
    }
    var eventsByType = {};
    (context.events || []).forEach(function (ev) {
      (eventsByType[ev.type] = eventsByType[ev.type] || []).push(ev);
    });
    function inScope(o, subject) {
      var t = o.appliesTo.subjectType, id = subject.entity.id;
      var cid = subject.contract ? subject.contract.id : (subject.entity.contractId || null);
      if (scope.contractId && cid && cid !== scope.contractId) return false;
      if (t === 'worker' && isArr(scope.workerIds) && scope.workerIds.indexOf(id) < 0) return false;
      if (t === 'equipment' && isArr(scope.equipmentIds) && scope.equipmentIds.indexOf(id) < 0) return false;
      if (t === 'workPackage' && scope.workPlanId && id !== scope.workPlanId) return false;
      return true;
    }
    (library.obligations || []).forEach(function (o) {
      if (!o.nonCompliance || !o.nonCompliance.blocking
          || (o.nonCompliance.blocking.blocks || []).indexOf(action) < 0) return;
      subjectsFor(o, context).forEach(function (subject) {
        if (!inScope(o, subject)) return;
        var base = { obligationId: o.id, title: o.title,
          subjectType: o.appliesTo.subjectType, subjectId: subject.entity.id,
          contractId: subject.contract ? subject.contract.id : (subject.entity.contractId || null),
          authorityPending: o.authorityStatus === 'PENDING APPROVAL',
          pendingRef: o.pendingRef || null, action: action };
        function put(state, task, reason, blocking) {
          var e = clone(base); e.state = state; e.taskId = task ? task.id : null;
          e.reason = reason || ''; e.blocking = !!blocking;
          e.task = task || null;
          entries.push(e); byState[state].push(e); return e;
        }
        if (subject.conditionState === 'insufficient-data')
          return put('INSUFFICIENT_DATA', null,
            'Chưa đủ dữ liệu xác định nghĩa vụ có áp dụng hay không (thiếu phân loại phạm vi/loại việc/loại thiết bị/vai) — bổ sung dữ liệu, không mặc định không áp dụng.', true);
        if (o.trigger.type === 'event' && o.trigger.event === 'PTW_REQUESTED' && action === 'WORK_START')
          return put('NOT_DUE', null,
            'Nghĩa vụ kiểm tra tại yêu cầu PTW — chặn ở bước cấp PTW/bắt đầu việc cụ thể, không chặn EA sẵn sàng phạm vi.', false);
        var mine = (tasksByOblSubject[o.id + '|' + o.appliesTo.subjectType + '|' + subject.entity.id] || [])
          .filter(function (t) {
            return !scope.contractId || !t.contractId || t.contractId === scope.contractId
              || t.subjectType === 'project';
          });
        var applicable = mine.filter(function (t) { return t.lifecycleStatus !== 'NOT_APPLICABLE'; });
        if (!applicable.length) {
          if (o.trigger.type === 'event') {
            var evs = (eventsByType[o.trigger.event] || []).filter(function (ev) {
              return (!ev.subjectId || o.appliesTo.subjectType === 'project' || ev.subjectId === subject.entity.id)
                && (!ev.contractId || !base.contractId || ev.contractId === base.contractId);
            });
            if (!evs.length)
              return put('NOT_DUE', null, 'Sự kiện kích hoạt ' + o.trigger.event + ' chưa xảy ra trong phạm vi này.', false);
            return put('NOT_GENERATED', null,
              'Sự kiện ' + o.trigger.event + ' đã xảy ra nhưng nhiệm vụ nghĩa vụ chưa được sinh/đồng bộ — chưa sinh không phải tuân thủ.', true);
          }
          var anchor = anchorTime(o, subject.entity, subject.contract);
          if (anchor == null)
            return put('INSUFFICIENT_DATA', null,
              'Thiếu mốc ngày ' + o.trigger.anchor + ' để xác định hạn nghĩa vụ — bổ sung dữ liệu kế hoạch/huy động.', true);
          var dueMs = anchor + (o.trigger.dueOffsetDays || 0) * DAY_MS;
          if (dueMs > nowMs)
            return put('NOT_DUE', null, 'Nghĩa vụ chưa tới hạn (' + iso(dueMs).slice(0, 10) + ') và chưa sinh nhiệm vụ.', false);
          return put('NOT_GENERATED', null,
            'Nghĩa vụ đã tới hạn nhưng nhiệm vụ chưa được sinh/đồng bộ — chưa sinh không phải tuân thủ.', true);
        }
        applicable.forEach(function (t) {
          var due = parseTime(t.dueAt);
          if (t.state === 'VERIFIED')
            return put(t.authorityPending ? 'AUTHORITY_PENDING' : 'VERIFIED', t,
              t.authorityPending
                ? 'Đã xác minh vận hành; thẩm quyền phê duyệt còn PENDING APPROVAL (' + (t.pendingRef || '') + ') — không phải phê duyệt chính thức.'
                : 'Đã xác minh đạt.', false);
          if (due != null && due > nowMs && t.state !== 'REJECTED')
            return put('NOT_DUE', t, 'Nhiệm vụ chưa tới hạn (' + String(t.dueAt).slice(0, 10) + ').', false);
          return put('NON_COMPLIANT', t,
            'Nhiệm vụ đã tới hạn/theo sự kiện nhưng chưa xác minh (trạng thái ' + t.state + ').', true);
        });
      });
    });
    /* Nhiệm vụ đã sinh ngoài thư viện hiện hành (legacy/chế tác/thủ công)
       vẫn chặn cổng theo phạm vi — không lọt vì không có trong library. */
    var entered = {};
    entries.forEach(function (e) { if (e.taskId) entered[e.taskId] = true; });
    (tasks || []).forEach(function (t) {
      if (!t || entered[t.id] || t.state === 'VERIFIED'
          || t.lifecycleStatus === 'NOT_APPLICABLE') return;
      if (!t.blocking || (t.blocking.blocks || []).indexOf(action) < 0) return;
      if (t.eventType === 'PTW_REQUESTED' && action === 'WORK_START') return;
      if (scope.contractId && t.contractId && t.contractId !== scope.contractId
          && t.subjectType !== 'project') return;
      if (t.subjectType === 'worker' && isArr(scope.workerIds)
          && scope.workerIds.indexOf(t.subjectId) < 0) return;
      if (t.subjectType === 'equipment' && isArr(scope.equipmentIds)
          && scope.equipmentIds.indexOf(t.subjectId) < 0) return;
      if (t.subjectType === 'workPackage' && scope.workPlanId
          && t.subjectId !== scope.workPlanId) return;
      var due = parseTime(t.dueAt);
      var e = { obligationId: t.obligationId, title: t.title,
        subjectType: t.subjectType, subjectId: t.subjectId,
        contractId: t.contractId || null, authorityPending: !!t.authorityPending,
        pendingRef: t.pendingRef || null, action: action, taskId: t.id, task: t,
        state: (due != null && due > nowMs && t.state !== 'REJECTED') ? 'NOT_DUE' : 'NON_COMPLIANT',
        reason: 'Nhiệm vụ nghĩa vụ đã sinh chưa xác minh (trạng thái ' + t.state + ').' };
      e.blocking = e.state === 'NON_COMPLIANT';
      entries.push(e); byState[e.state].push(e);
    });
    return { action: action, entries: entries, byState: byState,
      blockers: entries.filter(function (e) { return e.blocking; }) };
  }

  return {
    CLASSIFICATIONS: CLASSIFICATIONS,
    GATE_STATES: GATE_STATES,
    roleCodesFor: roleCodesFor,
    actorRoleCode: actorRoleCode,
    conditionState: conditionState,
    evaluateGate: evaluateGate,
    SUBJECT_TYPES: SUBJECT_TYPES,
    validateLibrary: validateLibrary,
    coverage: coverage,
    matchesCondition: matchesCondition,
    generateTasks: generateTasks,
    taskStatus: taskStatus,
    isOverdue: isOverdue,
    overdueDays: overdueDays,
    escalationLevel: escalationLevel,
    isBlockingNow: isBlockingNow,
    blockingFor: blockingFor,
    evidenceStructured: evidenceStructured,
    submitEvidence: submitEvidence,
    verifyTask: verifyTask,
    reopenTask: reopenTask,
    summarize: summarize,
    contractor360: contractor360
  };
});
