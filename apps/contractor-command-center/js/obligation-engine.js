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

  function subjectsFor(o, context) {
    var t = o.appliesTo.subjectType, out = [];
    var contractsById = {};
    (context.contracts || []).forEach(function (ct) { contractsById[ct.id] = ct; });
    function push(entity, contract) {
      if (entity && entity.id && matchesCondition(o, entity, contract)) out.push({ entity: entity, contract: contract || null });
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

  function makeTask(o, subject, occurrenceKey, dueT, extra) {
    var entity = subject.entity;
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
      roles: clone(o.roles),
      evidenceRequired: o.evidence.required,
      evidenceAcceptance: o.evidence.acceptance,
      drLinks: (o.evidence.drLinks || []).slice(),
      blocking: clone(o.nonCompliance && o.nonCompliance.blocking ? o.nonCompliance.blocking : { blocks: [], hard: false }),
      nonComplianceLevel: o.nonCompliance ? o.nonCompliance.level : null,
      escalation: clone((o.nonCompliance && o.nonCompliance.escalation) || []),
      authorityPending: o.authorityStatus === 'PENDING APPROVAL',
      pendingRef: o.pendingRef || null,
      source: clone(o.source),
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
    var created = [], skippedExisting = 0, skippedNoAnchor = [];

    function emit(task) {
      if (existing[task.id]) { skippedExisting++; return; }
      existing[task.id] = true;
      created.push(task);
    }

    library.obligations.forEach(function (o) {
      var subjects = subjectsFor(o, context);
      if (o.trigger.type === 'event') {
        (context.events || []).forEach(function (ev) {
          if (ev.type !== o.trigger.event) return;
          subjects.forEach(function (s) {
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
    return { created: created, skippedExisting: skippedExisting, skippedNoAnchor: skippedNoAnchor };
  }

  // ---------- Trạng thái / quá hạn / escalation ----------
  // status: VERIFIED | SUBMITTED | OVERDUE | DUE | DUE_SOON | NOT_DUE | OPEN_NO_DUE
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
    if (!evidence || !evidence.ref) return { ok: false, code: 'EVIDENCE_REQUIRED', reason: 'Thiếu tham chiếu bằng chứng (file/bản ghi).' };
    if (!evidenceStructured(evidence.ref))
      return { ok: false, code: 'EVIDENCE_UNSTRUCTURED', reason: 'Mã bằng chứng nghĩa vụ phải có cấu trúc (VD: BB-OBL-001) — ref "' + evidence.ref + '" không thay bằng chứng.' };
    task.state = 'SUBMITTED';
    task.evidence = { ref: evidence.ref, note: evidence.note || '', drCode: evidence.drCode || null, submittedBy: actor, submittedAt: at || iso(Date.now()) };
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
    var byStatus = {}, byDomain = {}, overdue = [], dueSoon = [], blocking = [], pendingAuthority = 0;
    (tasks || []).forEach(function (t) {
      var st = taskStatus(t, now);
      byStatus[st] = (byStatus[st] || 0) + 1;
      byDomain[t.domain] = byDomain[t.domain] || { total: 0, overdue: 0, verified: 0 };
      byDomain[t.domain].total++;
      if (st === 'OVERDUE') { byDomain[t.domain].overdue++; overdue.push(t.id); }
      if (st === 'VERIFIED') byDomain[t.domain].verified++;
      if (st === 'DUE_SOON' || st === 'DUE') dueSoon.push(t.id);
      if (t.authorityPending && t.state !== 'VERIFIED') pendingAuthority++;
      (t.blocking && t.blocking.blocks || []).forEach(function (a) {
        if (isBlockingNow(t, now, a)) blocking.push({ taskId: t.id, action: a, hard: !!t.blocking.hard });
      });
    });
    return {
      total: (tasks || []).length, byStatus: byStatus, byDomain: byDomain,
      overdueTaskIds: overdue, dueSoonTaskIds: dueSoon, blockingNow: blocking,
      authorityPendingOpen: pendingAuthority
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

  return {
    CLASSIFICATIONS: CLASSIFICATIONS,
    SUBJECT_TYPES: SUBJECT_TYPES,
    validateLibrary: validateLibrary,
    coverage: coverage,
    matchesCondition: matchesCondition,
    generateTasks: generateTasks,
    taskStatus: taskStatus,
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
