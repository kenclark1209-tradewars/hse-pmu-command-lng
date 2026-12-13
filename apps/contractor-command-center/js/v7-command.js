/* CCC.V7Command — tích hợp V7 Giai đoạn 1 (phần C): nối Obligation Engine
   vào workspace thật, Daily Command Center (9 câu Trưởng ban HSSE) và
   Contractor 360 điều hành trong giao diện hiện có (ws-home + Passport).
   - Nhiệm vụ nghĩa vụ lưu ở st.obligationTasks (mảng riêng trong cùng
     workspace/IndexedDB — KHÔNG trộn với st.tasks là nhiệm vụ công việc
     của Present/workspace cũ, tránh đổi ngữ nghĩa báo cáo/giao việc).
   - Workspace mặc định vẫn trống: không hợp đồng thì không sinh nhiệm vụ,
     không dữ liệu giả. Present Mode fixture tách biệt: sync từ chối khi
     state không phải workspace.
   - Thẩm quyền chưa duyệt giữ cờ PENDING APPROVAL; PTW chỉ mô phỏng.
   Module dùng được cả node (test vertical slice) lẫn trình duyệt. */
(function (root, factory) {
  'use strict';
  var deps = {};
  if (typeof module !== 'undefined' && module.exports) {
    deps.Library = require('./obligation-library.js');
    deps.Engine = require('./obligation-engine.js');
    module.exports = factory(deps);
  }
  root.CCC = root.CCC || {};
  root.CCC.V7Command = factory({
    Library: root.CCC.ObligationLibrary, Engine: root.CCC.ObligationEngine
  });
})(typeof window !== 'undefined' ? window : globalThis, function (deps) {
  'use strict';
  var Library = deps.Library, Engine = deps.Engine;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD')
      .replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function isDateStr(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function dateOf(v) {
    if (!v) return '';
    var s = String(v);
    if (isDateStr(s.slice(0, 10))) return s.slice(0, 10);
    var t = Date.parse(s);
    return isNaN(t) ? '' : new Date(t).toISOString().slice(0, 10);
  }
  function addDays(dateStr, n) {
    var t = Date.parse(dateStr + 'T00:00:00Z') + n * 86400000;
    return new Date(t).toISOString().slice(0, 10);
  }
  function todayStr(now) {
    if (now && isDateStr(String(now).slice(0, 10)) && String(now).length <= 10) return String(now);
    var t = now ? Date.parse(now) : Date.now();
    if (isNaN(t)) t = Date.now();
    return new Date(t + 7 * 3600000).toISOString().slice(0, 10); /* Asia/Ho_Chi_Minh */
  }

  /* ===== Ánh xạ trường workspace thật -> ngữ cảnh engine =====
     Chỉ dùng ngày/trường người dùng đã nhập hoặc ngày tạo bản ghi thật;
     thiếu mốc thì engine báo skippedNoAnchor, không bịa ngày. Ánh xạ
     loại việc/chức danh/thiết bị từ chữ người dùng nhập là heuristic
     hiển thị/sinh nhiệm vụ, không phải thẩm quyền. */
  var WORK_TYPE_MAP = [
    ['hot-work', ['hot work', 'lam nong', 'han cat', 'han dien', 'cat khi', 'mai tia lua']],
    ['confined-space', ['confined', 'khong gian kin', 'khong gian han che', 'bon kin', 'ham kin']],
    ['electrical-isolation', ['electrical isolation', 'co lap dien', 'loto', 'khoa nguon']],
    ['electrical-work', ['electrical', 'dien luc', 'tu dien', 'cap dien']],
    ['excavation-deep', ['excavation', 'dao sau', 'dao ho mong', 'dao dat']],
    ['height-work', ['height', 'tren cao', 'gian giao', 'leo cao']],
    ['critical-lift', ['critical lift', 'nang ha trong yeu', 'nang tai nang']],
    ['lifting-study', ['lifting', 'nang ha', 'cau chuyen', 'cau hang']],
    ['radiography', ['radiography', 'chup phong xa', 'nguon phong xa']],
    ['explosives', ['explosive', 'chat no', 'no min']],
    ['pressure-test', ['pressure test', 'thu ap luc', 'thuy luc']],
    ['marine', ['marine', 'bien', 'tau', 'cang']],
    ['diving', ['diving', 'lan bien', 'tho lan']],
    ['over-water', ['over water', 'tren mat nuoc']],
    ['abrasive-blasting', ['blasting', 'phun cat', 'ban cat']],
    ['railing-removal', ['railing', 'thao lan can']],
    ['parallel-lifting', ['parallel lift', 'nang song song']]
  ];
  var ROLE_MAP = [
    ['permit-receiver', ['permit receiver', 'nguoi nhan giay phep', 'nhan ptw']],
    ['banksman', ['banksman', 'tin hieu cau', 'nguoi ra tin hieu']],
    ['fire-watcher', ['fire watcher', 'canh lua', 'gac lua']],
    ['standby-man', ['standby', 'nguoi truc', 'truc khong gian kin']],
    ['electrical-switching', ['switching', 'dong cat dien', 'thao tac dien']],
    ['crane-operator', ['crane operator', 'lai cau', 'van hanh cau', 'tho cau']],
    ['equipment-operator', ['operator', 'van hanh', 'lai may']],
    ['driver', ['driver', 'lai xe', 'tai xe']]
  ];
  var EQUIP_MAP = [
    ['crane', ['crane', 'cau truc', 'cau banh', 'cau thap', 'cau']],
    ['lifting-accessory', ['lifting accessory', 'cap treo', 'ma ni', 'day cap']],
    ['scaffold', ['scaffold', 'gian giao']],
    ['vehicle', ['vehicle', 'xe tai', 'xe ben', 'o to', 'xe']],
    ['vessel', ['vessel', 'tau', 'sa lan']],
    ['gas-detector', ['gas detector', 'may do khi', 'do khi']],
    ['measuring-device', ['measuring', 'thiet bi do', 'dong ho do']],
    ['power-tool', ['power tool', 'dung cu dien', 'may khoan', 'may mai']],
    ['hand-tool', ['hand tool', 'dung cu cam tay', 'dung cu thu cong']]
  ];
  function mapCodes(text, table) {
    var n = ' ' + norm(text) + ' ', out = [];
    table.forEach(function (pair) {
      if (pair[1].some(function (k) { return n.indexOf(k) >= 0; })) out.push(pair[0]);
    });
    return out;
  }
  function workTypesOf(texts) {
    var out = [];
    (texts || []).forEach(function (t) {
      mapCodes(t, WORK_TYPE_MAP).forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); });
      /* Người dùng khai thẳng mã engine (hot-work…) cũng nhận. */
      WORK_TYPE_MAP.forEach(function (p) {
        if (norm(t).replace(/ /g, '-') === p[0] && out.indexOf(p[0]) < 0) out.push(p[0]);
      });
    });
    return out;
  }

  function buildContext(st) {
    var contracts = (st.contracts || []).filter(function (c) { return !c.archived; });
    var contractById = {};
    contracts.forEach(function (c) { contractById[c.id] = c; });
    var pkgById = {};
    (st.packages || []).forEach(function (p) { pkgById[p.id] = p; });
    var starts = contracts.map(function (c) { return dateOf(c.startDate); }).filter(Boolean).sort();
    var ctx = {
      project: {
        id: 'PROJECT',
        phase: /commission|chay thu|van hanh thu/.test(norm((st.project || {}).phase))
          ? 'commissioning' : 'construction',
        constructionStart: starts[0] || '',
        commissioningStart: dateOf((st.project || {}).commissioningStart)
      },
      contracts: contracts.map(function (c) {
        var pkg = pkgById[c.packageId] || {};
        var prof = c.profile || {};
        return {
          id: c.id, contractorId: c.contractorId,
          phase: 'construction',
          scope: c.mode === 'Mode 2' ? 'epc' : 'direct',
          tenderDate: dateOf(c.tenderDate || pkg.tenderDate),
          awardDate: dateOf(c.awardedDate),
          mobilizationDate: dateOf(c.mobilizationDate || c.startDate || c.awardedDate),
          startDate: dateOf(c.startDate || c.awardedDate),
          workTypes: workTypesOf([].concat(prof.workTypes || [], [c.scope, c.package, c.name])),
          riskLevel: /life|tu vong|nguy hiem cao/.test(norm((prof.risks || []).join(' ')))
            ? 'life-critical' : 'high'
        };
      }),
      workers: (st.workers || []).filter(function (w) { return contractById[w.contractId]; })
        .map(function (w) {
          return {
            id: w.id, contractId: w.contractId, contractorId: w.contractorId,
            startDate: dateOf(w.startDate || w.mobilizationDate || w.inductionDate || w.createdAt),
            roles: mapCodes([w.role, w.workType, w.position].join(' '), ROLE_MAP)
          };
        }),
      equipment: (st.equipment || []).filter(function (e) { return contractById[e.contractId]; })
        .map(function (e) {
          var types = mapCodes([e.type, e.name].join(' '), EQUIP_MAP);
          return {
            id: e.id, contractId: e.contractId, contractorId: e.contractorId,
            arrivalDate: dateOf(e.arrivalDate || e.mobilizationDate || e.createdAt),
            equipmentType: types[0] || ''
          };
        }),
      workPackages: (st.workPlans || []).filter(function (w) { return contractById[w.contractId]; })
        .map(function (w) {
          var c = contractById[w.contractId];
          return {
            id: w.id, contractId: w.contractId, contractorId: c.contractorId,
            plannedStart: dateOf(w.plannedStartDate || w.plannedStart),
            workTypes: workTypesOf([w.workType, w.scope, w.name]),
            riskLevel: w.riskLevel || 'high'
          };
        }),
      events: buildEvents(st, contractById)
    };
    return ctx;
  }

  function buildEvents(st, contractById) {
    var ev = [];
    function push(id, type, at, subjectId, contractId) {
      var d = dateOf(at);
      if (id && d) ev.push({ id: String(id), type: type, occurredAt: d + 'T07:00:00+07:00',
        subjectId: subjectId || null, contractId: contractId || null });
    }
    (st.contracts || []).forEach(function (c) {
      if (contractById[c.id]) push('AWARD-' + c.id, 'CONTRACT_AWARDED', c.awardedDate || c.createdAt, c.id, c.id);
    });
    (st.relationships || []).forEach(function (r) {
      push('SUB-' + r.id, 'SUBCONTRACTOR_ADDED', r.createdAt || r.declaredAt, r.subcontractorId, r.contractId);
    });
    (st.swms || []).forEach(function (s) {
      push('SWMS-' + s.id, 'SWMS_SUBMITTED', s.createdAt || s.submittedDate, s.workPlanId || null, s.contractId);
    });
    (st.ptw || []).forEach(function (p) {
      push('PTW-' + p.id, 'PTW_ISSUED', p.issuedDate || p.date || p.createdAt, p.workPlanId || null, p.contractId);
      if (/het han|expired/.test(norm(p.status))) push('PTWX-' + p.id, 'PTW_EXPIRED', p.expiryDate || p.date, p.workPlanId || null, p.contractId);
    });
    (st.stopWorks || []).forEach(function (s) {
      push('SW-' + s.id, 'STOP_WORK_ISSUED', s.date || s.createdAt, null, s.contractId);
    });
    (st.incidents || []).forEach(function (i) {
      var major = /fat|lti|tu vong|nghiem trong|major/.test(norm([i.type, i.classification, i.level].join(' ')));
      push('INC-' + i.id, major ? 'MAJOR_INCIDENT' : 'INCIDENT_OCCURRED',
        i.date || i.occurredDate || i.createdAt, null, i.contractId);
      if (/tran|spill/.test(norm(i.type))) push('SPILL-' + i.id, 'SPILL_OCCURRED', i.date || i.createdAt, null, i.contractId);
    });
    (st.ncrs || []).forEach(function (n) {
      push('NCR-' + n.id, 'FINDING_RAISED', n.date || n.createdAt, null, n.contractId);
    });
    (st.capas || []).forEach(function (n) {
      push('CAPA-' + n.id, 'CAPA_ASSIGNED', n.date || n.createdAt, null, n.contractId);
    });
    (st.inspections || []).forEach(function (n) {
      if (/khong dat|fail|phat hien/.test(norm([n.result, n.status, n.finding].join(' '))))
        push('INS-' + n.id, 'INSPECTION_FINDING', n.completedDate || n.date || n.createdAt, null, n.contractId);
    });
    (st.documents || []).forEach(function (d) {
      if (d.expiryDate && /dat/.test(norm(d.status)) && !/khong/.test(norm(d.status)))
        push('DOCEXP-' + d.id, 'DOCUMENT_EXPIRY', d.expiryDate, null, d.contractId);
    });
    return ev;
  }

  /* Sinh/cập nhật nhiệm vụ nghĩa vụ vào st.obligationTasks (idempotent).
     Không sinh khi workspace trống hoặc state không phải workspace
     (Present fixture tách biệt — không ghi nhiệm vụ vào fixture). */
  function syncObligationTasks(st, opts) {
    opts = opts || {};
    if (!st || (st.mode && st.mode !== 'workspace') || st.scale === 'fixture')
      return { ok: false, error: 'Chỉ sinh nhiệm vụ nghĩa vụ trong workspace thật — Present Mode fixture tách biệt.', created: 0 };
    if (!Array.isArray(st.obligationTasks)) st.obligationTasks = [];
    if (!(st.contracts || []).length)
      return { ok: true, created: 0, total: st.obligationTasks.length, skippedNoAnchor: [],
        note: 'Workspace trống — chưa có hợp đồng nên chưa sinh nhiệm vụ (không dữ liệu giả).' };
    var gen = Engine.generateTasks(Library, buildContext(st), {
      now: opts.now || new Date().toISOString(),
      horizonDays: opts.horizonDays != null ? opts.horizonDays : 90,
      existingTasks: st.obligationTasks
    });
    gen.created.forEach(function (t) { st.obligationTasks.push(t); });
    if (gen.created.length && Array.isArray(st.auditLog)) {
      st.auditLog.push({ ts: new Date().toISOString(), actor: st.currentRole || 'A1',
        action: 'obligation-tasks-generated',
        detail: 'Sinh ' + gen.created.length + ' nhiệm vụ nghĩa vụ từ thư viện V7 (tổng '
          + st.obligationTasks.length + '); thiếu mốc ngày chưa sinh: ' + gen.skippedNoAnchor.length + '.' });
    }
    return { ok: true, created: gen.created.length, total: st.obligationTasks.length,
      skippedExisting: gen.skippedExisting, skippedNoAnchor: gen.skippedNoAnchor };
  }

  function tasksOf(st, contractorId) {
    return (st.obligationTasks || []).filter(function (t) {
      return !contractorId || t.contractorId === contractorId;
    });
  }
  function submitTaskEvidence(st, taskId, evidenceRef, actor) {
    actor = actor || st.currentRole || 'A1';
    if (actor === 'GUEST') return { ok: false, error: 'Khách xem (GUEST) chỉ đọc — không nộp bằng chứng nghĩa vụ.' };
    var t = tasksOf(st).find(function (x) { return x.id === taskId; });
    if (!t) return { ok: false, error: 'Không tìm thấy nhiệm vụ nghĩa vụ ' + taskId };
    var r = Engine.submitEvidence(t, { ref: String(evidenceRef || '').trim() }, actor);
    if (r.ok && Array.isArray(st.auditLog)) st.auditLog.push({ ts: new Date().toISOString(), actor: actor,
      action: 'obligation-evidence-submitted', detail: t.id + ' · bằng chứng ' + evidenceRef });
    return r.ok ? { ok: true, task: t } : r;
  }
  function verifyTaskEvidence(st, taskId, decision, actor) {
    actor = actor || st.currentRole || 'A1';
    if (actor === 'GUEST') return { ok: false, error: 'Khách xem (GUEST) chỉ đọc — không xác minh nghĩa vụ.' };
    var t = tasksOf(st).find(function (x) { return x.id === taskId; });
    if (!t) return { ok: false, error: 'Không tìm thấy nhiệm vụ nghĩa vụ ' + taskId };
    var r = Engine.verifyTask(t, decision, actor);
    if (r.ok && Array.isArray(st.auditLog)) st.auditLog.push({ ts: new Date().toISOString(), actor: actor,
      action: 'obligation-task-' + decision, detail: t.id + (t.verificationAuthority ? ' · ' + t.verificationAuthority : '') });
    return r.ok ? { ok: true, task: t } : r;
  }

  /* ===== Daily Command Center — 9 câu ===== */
  function isOpenStatus(s) { return !/da dong|hoan thanh|closed|da go|het han/.test(norm(s)); }
  function dailyCommand(st, W, now) {
    var today = todayStr(now), tomorrow = addDays(today, 1);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var contracts = (st.contracts || []).filter(function (c) { return !c.archived; });
    var nameOf = function (cid) {
      var c = (st.contractors || []).find(function (x) { return x.id === cid; });
      return c ? c.name : cid;
    };
    var activeWorkers = (st.workers || []).filter(function (w) {
      return W && W.isWorkerActive ? W.isWorkerActive(w) : isOpenStatus(w.status);
    });
    var workToday = (st.workPlans || []).filter(function (w) {
      var s = dateOf(w.plannedStartDate), e = dateOf(w.plannedEndDate);
      return /dang thuc hien|da cho phep/.test(norm(w.status))
        || (s && s <= today && (!e || e >= today));
    });
    var ptwOpen = (st.ptw || []).filter(function (p) { return isOpenStatus(p.status); });
    var highRisk = workToday.filter(function (w) {
      return workTypesOf([w.workType, w.scope, w.name]).length > 0 || /high|cao/.test(norm(w.riskLevel));
    }).concat((st.workPlans || []).filter(function (w) {
      var s = dateOf(w.plannedStartDate);
      return s && s > today && s <= addDays(today, 7) && workTypesOf([w.workType, w.scope]).length > 0
        && workToday.indexOf(w) < 0;
    }));
    var ineligible = contracts.map(function (c) {
      var e = W ? W.operatingEligibility(st, c, nowIso) : null;
      return e && e.downgrade ? { contract: c, eligibility: e } : null;
    }).filter(Boolean);
    var simopsOpen = ((st.simops || {}).scenarios || []).filter(function (s) {
      return !/da giai quyet|da dong|resolved|closed/.test(norm(s.status));
    });
    var ccUnverified = (st.criticalControls || []).filter(function (x) {
      return W && W.canonicalCcStatus
        ? W.canonicalCcStatus(x.status) !== 'Có hiệu lực' && !x.supersededBy
        : norm(x.status) !== 'co hieu luc';
    });
    var suspensions = (st.stopWorks || []).filter(function (s) {
      return W && W.isStopWorkOpen ? W.isStopWorkOpen(s) : isOpenStatus(s.status);
    }).map(function (s) {
      return { id: s.id, contractId: s.contractId, zone: s.zone || '',
        reason: s.reason || s.title || '', status: s.status };
    }).concat(contracts.filter(function (c) {
      return /tam dinh chi|tam dung/.test(norm(c.lifecycleState));
    }).map(function (c) {
      return { id: c.id, contractId: c.id, zone: c.zone || '',
        reason: 'Vòng đời hợp đồng: ' + c.lifecycleState, status: c.lifecycleState };
    }));
    var tasks = tasksOf(st);
    var sum = Engine.summarize(tasks, nowIso);
    var taskById = {}; tasks.forEach(function (t) { taskById[t.id] = t; });
    var docsWaiting = (st.documents || []).filter(function (d) {
      return /da nop|dang xem xet|nop lai/.test(norm(d.status));
    });
    var pending = docsWaiting.map(function (d) {
      return { label: 'Hồ sơ ' + d.id + ' (' + (d.catalogueCode || '') + ') — ' + d.status,
        sub: d.contractId, href: '#/ws-register?contract=' + encodeURIComponent(d.contractId || '') };
    }).concat(tasks.filter(function (t) { return t.state === 'SUBMITTED'; }).map(function (t) {
      return { label: 'Nghĩa vụ chờ xác minh: ' + t.title, sub: t.id,
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations' };
    })).concat(sum.overdueTaskIds.map(function (id) {
      var t = taskById[id];
      return { label: 'Nghĩa vụ quá hạn: ' + t.title, sub: 'Hạn ' + dateOf(t.dueAt) + ' · ' + (t.contractId || ''),
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations' };
    }));
    var owners = tasks.filter(function (t) {
      var s = Engine.taskStatus(t, nowIso);
      return s === 'OVERDUE' || s === 'DUE' || s === 'DUE_SOON' || t.state === 'SUBMITTED';
    }).map(function (t) {
      return { label: t.title,
        sub: 'Thực hiện: ' + (t.roles.perform || '—') + ' · Xác minh: ' + (t.roles.verify || '—')
          + ' · Hạn ' + (dateOf(t.dueAt) || 'theo sự kiện')
          + (t.authorityPending ? ' · PENDING APPROVAL ' + (t.pendingRef || '') : ''),
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations' };
    }).concat((st.ncrs || []).filter(function (n) { return isOpenStatus(n.status); }).map(function (n) {
      return { label: 'NCR ' + n.id + ': ' + (n.title || ''),
        sub: 'Phụ trách: ' + (n.owner || n.assignee || 'chưa ghi') + ' · Hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi'),
        href: '#/ws-ops' };
    }));
    var tomorrowItems = (st.workPlans || []).filter(function (w) {
      return dateOf(w.plannedStartDate) === tomorrow;
    }).map(function (w) {
      return { label: 'Việc bắt đầu ngày mai: ' + w.id + ' · ' + w.name,
        sub: (w.zone || '') + ' · ' + w.contractId, href: '#/ws-register?contract=' + encodeURIComponent(w.contractId) };
    }).concat(tasks.filter(function (t) { return dateOf(t.dueAt) === tomorrow && t.state !== 'VERIFIED'; })
      .map(function (t) {
        return { label: 'Nghĩa vụ tới hạn ngày mai: ' + t.title, sub: t.contractId || '',
          href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations' };
      })).concat((st.workers || []).filter(function (w) {
        return dateOf(w.startDate || w.mobilizationDate) === tomorrow;
      }).map(function (w) {
        return { label: 'Huy động lao động ngày mai: ' + w.id + ' ' + (w.name || ''), sub: w.contractId, href: '#/ws-ops' };
      })).concat((st.documents || []).filter(function (d) { return dateOf(d.expiryDate) === tomorrow; })
        .map(function (d) {
          return { label: 'Hồ sơ hết hiệu lực ngày mai: ' + d.id, sub: d.contractId || '',
            href: '#/ws-register?contract=' + encodeURIComponent(d.contractId || '') };
        }));

    function item(label, sub, href) { return { label: label, sub: sub || '', href: href || '#/ws-home' }; }
    var questions = [
      { n: 1, q: 'Hôm nay nhà thầu / nhân lực / thiết bị / công việc nào đang hoạt động?',
        count: workToday.length + ptwOpen.length,
        headline: contracts.length + ' hợp đồng · ' + activeWorkers.length + ' lao động đang huy động · '
          + (st.equipment || []).length + ' thiết bị · ' + workToday.length + ' việc hôm nay · '
          + ptwOpen.length + ' PTW đang mở (mô phỏng/ghi nhận)',
        items: workToday.map(function (w) {
          return item(w.id + ' · ' + w.name + ' — ' + w.status,
            nameOf((contracts.find(function (c) { return c.id === w.contractId; }) || {}).contractorId)
              + ' · ' + (w.zone || ''), '#/ws-register?contract=' + encodeURIComponent(w.contractId));
        }).concat(ptwOpen.map(function (p) {
          return item('PTW ' + p.id + ' · ' + (p.title || '') + ' — ' + p.status + ' [MÔ PHỎNG · PENDING APPROVAL]',
            (p.zone || '') + ' · ' + p.contractId, '#/ws-ops');
        })) },
      { n: 2, q: 'Việc rủi ro cao nào đang / sắp diễn ra?',
        count: highRisk.length, alert: highRisk.length > 0,
        headline: highRisk.length ? highRisk.length + ' việc rủi ro cao hôm nay/7 ngày tới' : 'Chưa ghi nhận việc rủi ro cao hôm nay/7 ngày tới',
        items: highRisk.map(function (w) {
          return item(w.id + ' · ' + w.name + ' (' + (w.workType || workTypesOf([w.scope]).join(', ')) + ')',
            'Bắt đầu ' + (dateOf(w.plannedStartDate) || '—') + ' · ' + (w.zone || '') + ' · ' + w.status,
            '#/ws-register?contract=' + encodeURIComponent(w.contractId));
        }) },
      { n: 3, q: 'Nhà thầu nào không đủ điều kiện?',
        count: ineligible.length, alert: ineligible.length > 0,
        headline: ineligible.length ? ineligible.length + ' hợp đồng bị hạ cấp Operating Eligibility'
          : 'Không hợp đồng nào bị hạ cấp eligibility',
        items: ineligible.map(function (x) {
          return item(x.contract.id + ' · ' + nameOf(x.contract.contractorId) + ' — ' + x.eligibility.status,
            x.eligibility.reason,
            '#/ws-contractors?c=' + encodeURIComponent(x.contract.contractorId) + '&tab=command360');
        }) },
      { n: 4, q: 'Xung đột SIMOPS nào chưa giải quyết?',
        count: simopsOpen.length, alert: simopsOpen.length > 0,
        headline: simopsOpen.length ? simopsOpen.length + ' kịch bản SIMOPS chưa đóng (Ban thi công điều phối, Ban HSSE quản trị điều kiện an toàn)'
          : 'Không có xung đột SIMOPS đang mở được ghi nhận',
        items: simopsOpen.map(function (s) {
          return item(s.id + ' · ' + s.title + ' — ' + s.status,
            (s.zone || '') + ' · ' + (s.conflict || s.control || ''), '#/ws-ops');
        }) },
      { n: 5, q: 'Critical Control nào chưa xác minh?',
        count: ccUnverified.length, alert: ccUnverified.length > 0,
        headline: ccUnverified.length ? ccUnverified.length + ' CC chưa Có hiệu lực (chặn việc trong phạm vi)'
          : 'Mọi CC đã đăng ký đều Có hiệu lực',
        items: ccUnverified.map(function (x) {
          return item(x.id + ' · ' + (x.name || x.title || '') + ' — ' + x.status,
            (x.zone || '') + ' · ' + x.contractId, '#/ws-ops');
        }) },
      { n: 6, q: 'Việc nào đang đình chỉ, vì sao?',
        count: suspensions.length, alert: suspensions.length > 0,
        headline: suspensions.length ? suspensions.length + ' đình chỉ/Stop Work đang mở' : 'Không có đình chỉ đang mở',
        items: suspensions.map(function (s) {
          return item(s.id + ' — ' + s.status, (s.zone ? s.zone + ' · ' : '') + s.reason, '#/ws-ops');
        }) },
      { n: 7, q: 'Phê duyệt / hành động / nghĩa vụ nào đang chờ?',
        count: pending.length, alert: sum.overdueTaskIds.length > 0,
        headline: docsWaiting.length + ' hồ sơ chờ kiểm tra · ' + sum.overdueTaskIds.length
          + ' nghĩa vụ quá hạn · ' + sum.dueSoonTaskIds.length + ' nghĩa vụ sắp tới hạn · '
          + sum.authorityPendingOpen + ' nghĩa vụ thẩm quyền PENDING APPROVAL',
        items: pending },
      { n: 8, q: 'Ai chịu trách nhiệm, hạn nào?',
        count: owners.length,
        headline: owners.length ? owners.length + ' đầu việc tới hạn/quá hạn/chờ xác minh kèm người thực hiện + người xác minh'
          : 'Không có đầu việc tới hạn cần xử lý ngay',
        items: owners },
      { n: 9, q: 'Ngày mai rủi ro / huy động gì?',
        count: tomorrowItems.length,
        headline: tomorrowItems.length ? tomorrowItems.length + ' mốc ngày mai (' + tomorrow + ')'
          : 'Chưa ghi nhận mốc huy động/tới hạn ngày mai (' + tomorrow + ')',
        items: tomorrowItems }
    ];
    return { today: today, tomorrow: tomorrow, questions: questions,
      obligationSummary: sum, contracts: contracts.length,
      activeWorkers: activeWorkers.length, equipment: (st.equipment || []).length };
  }

  /* ===== Contractor 360 điều hành ===== */
  function contractor360Model(st, W, contractorId, now) {
    var today = todayStr(now);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var c = (st.contractors || []).find(function (x) { return x.id === contractorId; }) || null;
    if (!c) return null;
    var contracts = (st.contracts || []).filter(function (x) { return x.contractorId === contractorId; });
    var cids = contracts.map(function (x) { return x.id; });
    var inScope = function (r) { return cids.indexOf(r.contractId) >= 0 || r.contractorId === contractorId; };
    var workers = (st.workers || []).filter(inScope);
    var equipment = (st.equipment || []).filter(inScope);
    var workPlans = (st.workPlans || []).filter(inScope);
    var tasks = tasksOf(st, contractorId);
    var obl = Engine.contractor360(tasks, { contractorId: contractorId }, nowIso);
    var subs = (st.relationships || []).filter(function (r) { return cids.indexOf(r.contractId) >= 0; });
    return {
      contractor: c, today: today,
      identity: { type: c.type, taxCode: c.taxCode, address: c.address,
        contact: [c.contactName, c.contactEmail, c.contactPhone].filter(Boolean).join(' · '),
        status: W ? W.effectiveContractorStatus(st, c, nowIso) : c.status },
      contracts: contracts.map(function (ct) {
        var pkg = (st.packages || []).find(function (p) { return p.id === ct.packageId; });
        var elig = W ? W.operatingEligibility(st, ct, nowIso) : null;
        var sc = W ? W.scorecard(st, ct.id, nowIso) : null;
        return { contract: ct, packageName: pkg ? pkg.id + ' · ' + pkg.name : (ct.package || ''),
          stageGate: W ? W.effectiveStageGateState(st, ct, nowIso) : ct.stageGateState,
          lifecycle: W ? W.effectiveLifecycleState(st, ct, nowIso) : ct.lifecycleState,
          eligibility: elig, scorecard: sc,
          register: W ? W.registerSummary(st, ct.id, nowIso) : null,
          mobilization: W ? W.mobilizationSummary(st, ct.id, nowIso) : null };
      }),
      subcontractors: subs,
      organization: {
        representatives: c.representatives || [],
        keyPersonnel: workers.filter(function (w) {
          return /giam sat|supervisor|hse|an toan|chi huy|truong/.test(norm([w.role, w.position].join(' ')));
        }),
        hseStaff: workers.filter(function (w) { return /hse|an toan/.test(norm([w.role, w.position].join(' '))); }),
        supervisors: workers.filter(function (w) { return /giam sat|supervisor/.test(norm([w.role, w.position].join(' '))); }),
        plannedWorkers: contracts.reduce(function (a, x) { return a + (Number(x.plannedWorkers) || 0); }, 0),
        ratioNote: '1:50 (HSSE nhà thầu) và 1:10 (giám sát) là tham số cấu hình tham chiếu — chưa phải định mức (PENDING APPROVAL).'
      },
      mobilization: { workers: workers, equipment: equipment,
        training: (st.trainingRecords || []).filter(inScope) },
      obligations: obl,
      work: { plans: workPlans,
        ptw: (st.ptw || []).filter(inScope),
        simops: ((st.simops || {}).scenarios || []).filter(function (s) {
          return (s.contractIds || []).some(function (id) { return cids.indexOf(id) >= 0; });
        }),
        swms: (st.swms || []).filter(inScope) },
      assurance: {
        criticalControls: (st.criticalControls || []).filter(inScope),
        inspections: (st.inspections || []).filter(inScope),
        ncrs: (st.ncrs || []).filter(inScope),
        capas: (st.capas || []).filter(inScope),
        incidents: (st.incidents || []).filter(inScope),
        stopWorks: (st.stopWorks || []).filter(inScope)
      },
      decisions: {
        authorizations: (st.executionAuthorizations || []).filter(inScope),
        audit: (st.auditLog || []).filter(function (a) {
          return cids.some(function (id) { return String(a.detail || '').indexOf(id) >= 0; })
            || String(a.detail || '').indexOf(contractorId) >= 0;
        }).slice(-15).reverse(),
        history: c.history || []
      }
    };
  }

  /* ===== Render (dùng class hiện có: panel/grid/stat/chip/table-wrap) ===== */
  function chip(text, cls) { return '<span class="chip ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function taskChip(t, nowIso) {
    var s = Engine.taskStatus(t, nowIso);
    var map = { VERIFIED: ['Đã xác minh', 'st-ok'], SUBMITTED: ['Chờ xác minh', 'st-missing'],
      OVERDUE: ['Quá hạn', 'st-fail'], DUE: ['Tới hạn', 'st-fail'],
      DUE_SOON: ['Sắp tới hạn', 'st-expiring'], NOT_DUE: ['Chưa tới hạn', 'st-notyet'],
      OPEN_NO_DUE: ['Theo sự kiện', 'st-notyet'] };
    var m = map[s] || [s, ''];
    return chip(m[0], m[1]);
  }
  function itemsHtml(items, cap) {
    if (!items.length) return '<p class="muted small">Không có mục nào.</p>';
    return '<ul class="v7-items">' + items.slice(0, cap || 6).map(function (i) {
      return '<li><a href="' + esc(i.href) + '">' + esc(i.label) + '</a>'
        + (i.sub ? '<br><span class="muted small">' + esc(i.sub) + '</span>' : '') + '</li>';
    }).join('') + '</ul>'
      + (items.length > (cap || 6) ? '<p class="muted small">… và ' + (items.length - (cap || 6)) + ' mục nữa — mở hồ sơ nguồn để xử lý.</p>' : '');
  }

  function renderDaily(st, W, now) {
    var d = dailyCommand(st, W, now);
    if (!d.contracts) {
      return '<section class="panel" id="dailyCommand"><h3>Daily Command Center — điều hành ngày</h3>'
        + '<div class="empty">Chưa có hợp đồng nào nên chưa có tình hình ngày để điều hành. '
        + 'Đăng ký nhà thầu → tạo hợp đồng; nghĩa vụ V7 sẽ tự sinh từ hợp đồng/giai đoạn/nhân lực/thiết bị/công việc thật.</div></section>';
    }
    var cards = d.questions.map(function (q) {
      return '<section class="panel v7-q' + (q.alert ? ' v7-alert' : '') + '">'
        + '<h3><span class="v7-qn">' + q.n + '</span> ' + esc(q.q) + '</h3>'
        + '<p class="progress-note"><b>' + esc(q.headline) + '</b></p>'
        + itemsHtml(q.items, 5) + '</section>';
    }).join('');
    return '<section id="dailyCommand"><div class="view-head"><div>'
      + '<h2>Daily Command Center — ' + esc(d.today) + '</h2>'
      + '<p class="lede">9 câu của Trưởng ban HSSE, tính từ dữ liệu workspace thật. '
      + 'Bấm từng mục để tới hồ sơ nguồn xử lý (≤3 thao tác). PTW là mô phỏng/ghi nhận — phân cấp cấp phép PENDING APPROVAL.</p></div>'
      + '<button type="button" class="btn" data-v7-act="sync-obligations">Sinh/cập nhật nhiệm vụ nghĩa vụ</button></div>'
      + '<div class="grid g3">' + cards + '</div></section>';
  }

  function renderObligations(st, W, contractorId, now) {
    var today = todayStr(now);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var tasks = tasksOf(st, contractorId || null);
    var sum = Engine.summarize(tasks, nowIso);
    var order = { OVERDUE: 0, DUE: 1, DUE_SOON: 2, SUBMITTED: 3, OPEN_NO_DUE: 4, NOT_DUE: 5, VERIFIED: 6 };
    var sorted = tasks.slice().sort(function (a, b) {
      var d = (order[Engine.taskStatus(a, nowIso)] || 9) - (order[Engine.taskStatus(b, nowIso)] || 9);
      return d || String(a.dueAt || '').localeCompare(String(b.dueAt || ''));
    });
    var head = '<h4>Nghĩa vụ &amp; nhiệm vụ (Obligation Engine V7)</h4>'
      + '<p class="progress-note">Tổng <b>' + sum.total + '</b> nhiệm vụ sinh từ thư viện 107 nghĩa vụ · '
      + 'Quá hạn <b>' + sum.overdueTaskIds.length + '</b> · Sắp tới hạn <b>' + sum.dueSoonTaskIds.length + '</b> · '
      + 'Đã xác minh <b>' + (sum.byStatus.VERIFIED || 0) + '</b> · Chờ xác minh <b>' + (sum.byStatus.SUBMITTED || 0) + '</b> · '
      + 'Thẩm quyền PENDING APPROVAL đang mở <b>' + sum.authorityPendingOpen + '</b>. '
      + 'Người nộp bằng chứng khác người xác minh; vai mô phỏng hiện tại: <b>' + esc(st.currentRole || 'A1') + '</b>.</p>'
      + '<p><button type="button" class="btn btn-sm" data-v7-act="sync-obligations">Sinh/cập nhật nhiệm vụ từ dữ liệu thật</button></p>';
    if (!tasks.length) return head + '<div class="empty">Chưa có nhiệm vụ nghĩa vụ — cần hợp đồng có mốc ngày (trao thầu/bắt đầu) để engine sinh nhiệm vụ.</div>';
    var rows = sorted.slice(0, 60).map(function (t, i) {
      var act = '';
      if (t.state === 'OPEN' || t.state === 'REJECTED') {
        act = '<input id="v7ev' + i + '" placeholder="Mã bằng chứng" aria-label="Mã bằng chứng"> '
          + '<button type="button" class="btn btn-sm" data-v7-act="submit-evidence" data-id="'
          + esc(t.id) + '" data-ev="v7ev' + i + '">Nộp bằng chứng</button>';
      } else if (t.state === 'SUBMITTED') {
        act = '<span class="muted small">Bằng chứng: ' + esc(t.evidence && t.evidence.ref) + ' · nộp bởi '
          + esc(t.evidence && t.evidence.submittedBy) + '</span><br>'
          + '<button type="button" class="btn btn-sm" data-v7-act="verify-task" data-id="' + esc(t.id) + '">Xác minh đạt</button> '
          + '<button type="button" class="btn btn-sm" data-v7-act="reject-task" data-id="' + esc(t.id) + '">Không đạt</button>';
      } else if (t.state === 'VERIFIED') {
        act = '<span class="muted small">Xác minh bởi ' + esc(t.verifiedBy || '')
          + (t.verificationAuthority ? ' · ' + esc(t.verificationAuthority) : '') + '</span>';
      }
      return '<tr><td><b>' + esc(t.obligationId) + '</b><br>' + esc(t.title)
        + '<br><span class="muted small">' + esc(t.domain) + ' · ' + esc(t.classification)
        + ' · nguồn ' + esc((t.source.docs || []).join(', ')) + ' ' + esc(t.source.clause || '')
        + (t.drLinks.length ? ' · ' + esc(t.drLinks.join(', ')) : '') + '</span></td>'
        + '<td>' + esc(t.subjectType) + ': ' + esc(t.subjectId) + '<br><span class="muted small">'
        + esc(t.contractId || '') + '</span></td>'
        + '<td>' + (dateOf(t.dueAt) || 'theo sự kiện') + '<br>' + taskChip(t, nowIso)
        + (t.authorityPending ? '<br>' + chip('PENDING APPROVAL ' + (t.pendingRef || ''), 'st-missing') : '') + '</td>'
        + '<td><span class="muted small">Thực hiện: ' + esc(t.roles.perform || '—')
        + '<br>Xác minh: ' + esc(t.roles.verify || '—') + '</span></td>'
        + '<td>' + act + '</td></tr>';
    }).join('');
    return head + '<div class="table-wrap"><table><thead><tr><th>Nghĩa vụ</th><th>Đối tượng</th>'
      + '<th>Hạn / trạng thái</th><th>Trách nhiệm</th><th>Bằng chứng → xác minh</th></tr></thead><tbody>'
      + rows + '</tbody></table></div>'
      + (sorted.length > 60 ? '<p class="muted small">Hiển thị 60 nhiệm vụ ưu tiên (quá hạn/tới hạn trước) trong tổng ' + sorted.length + '.</p>' : '');
  }

  function block(title, inner) {
    return '<section class="panel"><h3>' + esc(title) + '</h3>' + inner + '</section>';
  }
  function listOrEmpty(rows, emptyText) {
    return rows.length ? '<ul class="v7-items">' + rows.join('') + '</ul>'
      : '<p class="muted small">' + esc(emptyText) + '</p>';
  }
  function li(label, sub, href) {
    return '<li>' + (href ? '<a href="' + esc(href) + '">' + esc(label) + '</a>' : esc(label))
      + (sub ? '<br><span class="muted small">' + esc(sub) + '</span>' : '') + '</li>';
  }

  function render360(st, W, contractorId, now) {
    var m = contractor360Model(st, W, contractorId, now);
    if (!m) return '<div class="empty">Không tìm thấy nhà thầu.</div>';
    var c = m.contractor;
    var verdict = m.contracts.map(function (x) {
      return x.contract.id + ': ' + (x.eligibility ? x.eligibility.status : '—');
    }).join(' · ') || 'Chưa có hợp đồng — chưa đủ điều kiện làm việc';
    var html = '<h4>Contractor 360 điều hành — ' + esc(c.id) + ' · ' + esc(c.name) + '</h4>'
      + '<p class="progress-note"><b>Đủ điều kiện không?</b> ' + esc(verdict)
      + ' · <b>Đang làm gì/ở đâu?</b> ' + m.work.plans.length + ' kế hoạch việc, '
      + m.work.ptw.filter(function (p) { return isOpenStatus(p.status); }).length + ' PTW đang mở (mô phỏng), '
      + m.mobilization.workers.length + ' lao động, ' + m.mobilization.equipment.length + ' thiết bị'
      + ' · <b>Vi phạm/chặn?</b> ' + m.obligations.overdueTaskIds.length + ' nghĩa vụ quá hạn, '
      + m.assurance.ncrs.filter(function (n) { return isOpenStatus(n.status); }).length + ' NCR mở, '
      + m.assurance.stopWorks.filter(function (s) { return isOpenStatus(s.status); }).length + ' Stop Work mở.</p>';

    html += block('1 · Pháp nhân / hợp đồng / gói / thầu phụ',
      '<p>' + esc(m.identity.type) + ' · MST/đăng ký: ' + esc(m.identity.taxCode || '—')
      + ' · ' + esc(m.identity.address || '') + '<br>Liên hệ: ' + esc(m.identity.contact || '—')
      + ' · Trạng thái: <b>' + esc(m.identity.status) + '</b></p>'
      + listOrEmpty(m.contracts.map(function (x) {
          return li(x.contract.id + ' · ' + (x.packageName || x.contract.name) + ' · ' + x.contract.mode
            + ' · ' + (x.contract.zone || ''),
            'Vòng đời ' + x.lifecycle + ' · Stage-Gate ' + x.stageGate + ' · Eligibility: '
              + (x.eligibility ? x.eligibility.status : '—')
              + (x.register ? ' · Hồ sơ bắt buộc đạt ' + x.register.mandatorySatisfied + '/' + x.register.mandatory : ''),
            '#/ws-register?contract=' + encodeURIComponent(x.contract.id));
        }), 'Chưa có hợp đồng.')
      + (m.subcontractors.length ? '<p class="muted small">Thầu phụ: ' + m.subcontractors.map(function (r) {
          return esc(r.subcontractorId + ' (' + r.status + ')');
        }).join(' · ') + '</p>' : '<p class="muted small">Chưa khai thầu phụ.</p>'));

    html += block('2 · Tổ chức / nhân sự chủ chốt / định biên HSE / giám sát',
      '<p>Nhân sự chủ chốt ghi nhận: <b>' + m.organization.keyPersonnel.length + '</b> · '
      + 'HSSE nhà thầu: <b>' + m.organization.hseStaff.length + '</b> · Giám sát trực tiếp: <b>'
      + m.organization.supervisors.length + '</b> · Lao động kế hoạch: ' + (m.organization.plannedWorkers || 'chưa khai')
      + '<br><span class="muted small">' + esc(m.organization.ratioNote) + '</span></p>'
      + listOrEmpty(m.organization.keyPersonnel.map(function (w) {
          return li(w.id + ' · ' + (w.name || '') + ' — ' + (w.role || ''),
            'Induction: ' + (w.inductionCompleted ? 'đã xác nhận' : 'chưa xác nhận') + ' · ' + w.contractId, '#/ws-ops');
        }), 'Chưa ghi nhận nhân sự chủ chốt (giám sát/HSSE/chỉ huy) trong danh sách lao động.'));

    html += block('3 · Huy động người / thiết bị / năng lực / chứng chỉ',
      m.contracts.map(function (x) {
        var mob = x.mobilization;
        return mob ? '<p><b>' + esc(x.contract.id) + '</b>: lao động đủ điều kiện '
          + mob.workers.eligible + '/' + mob.workers.total + ' · thiết bị đủ điều kiện '
          + mob.equipment.eligible + '/' + mob.equipment.total
          + ' · hồ sơ thiếu bắt buộc ' + mob.mandatoryGaps.length + '</p>' : '';
      }).join('')
      + '<p class="muted small">Chứng chỉ đào tạo ghi nhận: ' + m.mobilization.training.length
      + ' (chờ xác minh không tính còn hiệu lực). Chi tiết từng người/thiết bị ở tab Tổ chức/Thiết bị.</p>');

    html += block('4 · Nghĩa vụ / hồ sơ / hạn / tuân thủ (Obligation Engine)',
      '<p>Tổng ' + m.obligations.total + ' nhiệm vụ · quá hạn <b>' + m.obligations.overdueTaskIds.length
      + '</b> · sắp tới hạn ' + m.obligations.dueSoonTaskIds.length + ' · đã xác minh '
      + (m.obligations.byStatus.VERIFIED || 0) + ' · PENDING APPROVAL đang mở '
      + m.obligations.authorityPendingOpen + '.</p>'
      + '<p><a class="btn btn-sm" href="#/ws-contractors?c=' + encodeURIComponent(c.id)
      + '&tab=obligations">Mở danh sách nghĩa vụ + nộp/xác minh bằng chứng</a></p>'
      + listOrEmpty(m.obligations.escalations.slice(0, 6).map(function (e) {
          return li(e.taskId, 'Escalation ' + e.level + ' · quá hạn ' + e.overdueDays
            + ' ngày · báo ' + e.notify,
            '#/ws-contractors?c=' + encodeURIComponent(c.id) + '&tab=obligations');
        }), 'Không có escalation quá hạn.'));

    html += block('5 · Kế hoạch thi công / việc rủi ro cao / PTW / SIMOPS',
      listOrEmpty(m.work.plans.map(function (w) {
          var hr = workTypesOf([w.workType, w.scope]).length > 0;
          return li(w.id + ' · ' + w.name + ' — ' + w.status + (hr ? ' [RỦI RO CAO: '
              + workTypesOf([w.workType, w.scope]).join(', ') + ']' : ''),
            (w.zone || '') + ' · ' + (dateOf(w.plannedStartDate) || '—') + ' → '
              + (dateOf(w.plannedEndDate) || '—') + ' · giám sát ' + (w.supervisorId || 'chưa khai'),
            '#/ws-register?contract=' + encodeURIComponent(w.contractId));
        }), 'Chưa có kế hoạch công việc.')
      + listOrEmpty(m.work.ptw.map(function (p) {
          return li('PTW ' + p.id + ' · ' + (p.title || '') + ' — ' + p.status
            + ' [MÔ PHỎNG · PENDING APPROVAL]',
            (p.zone || '') + ' · SWMS ' + (p.swmsId || '—') + ' · bằng chứng ' + (p.evidenceRef || '—'), '#/ws-ops');
        }), 'Chưa ghi nhận PTW (mô phỏng).')
      + (m.work.simops.length ? '<p class="muted small">SIMOPS liên quan: ' + m.work.simops.map(function (s) {
          return esc(s.id + ' ' + s.status);
        }).join(' · ') + '</p>' : ''));

    html += block('6 · Critical Control / inspection / NCR / CAPA / sự cố',
      listOrEmpty(m.assurance.criticalControls.map(function (x) {
          return li('CC ' + x.id + ' · ' + (x.name || '') + ' — ' + x.status,
            (x.zone || '') + (x.verificationEvidenceRef ? ' · bằng chứng ' + x.verificationEvidenceRef : ' · chưa có mã bằng chứng xác minh'),
            '#/ws-ops');
        }), 'Chưa đăng ký Critical Control.')
      + '<p class="muted small">Inspection: ' + m.assurance.inspections.length
      + ' · NCR mở: ' + m.assurance.ncrs.filter(function (n) { return isOpenStatus(n.status); }).length
      + '/' + m.assurance.ncrs.length + ' · CAPA: ' + m.assurance.capas.length
      + ' · Sự cố: ' + m.assurance.incidents.length + ' · Stop Work mở: '
      + m.assurance.stopWorks.filter(function (s) { return isOpenStatus(s.status); }).length + '</p>'
      + listOrEmpty(m.assurance.ncrs.filter(function (n) { return isOpenStatus(n.status); }).map(function (n) {
          return li('NCR ' + n.id + ': ' + (n.title || '') + ' — ' + n.status,
            'Phụ trách ' + (n.owner || n.assignee || 'chưa ghi') + ' · hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi'),
            '#/ws-ops');
        }), 'Không có NCR đang mở.'));

    html += block('7 · Báo cáo / Scorecard / eligibility',
      m.contracts.map(function (x) {
        var sc = x.scorecard;
        return '<p><b>' + esc(x.contract.id) + '</b> · Eligibility: <b>'
          + esc(x.eligibility ? x.eligibility.status : '—') + '</b>'
          + (x.eligibility && x.eligibility.reason ? '<br><span class="muted small">'
            + esc(x.eligibility.reason) + '</span>' : '')
          + '<br>Scorecard (tách Operational KPI; thang điểm/hệ quả PENDING APPROVAL): '
          + (sc && sc.performanceRating && sc.performanceRating.score != null
            ? sc.performanceRating.score + ' (hạng ' + sc.performanceRating.grade + ')'
            : 'N/A — Chưa đủ dữ liệu')
          + ' · <a href="#/ws-reports">Xuất báo cáo</a></p>';
      }).join('') || '<p class="muted small">Chưa có hợp đồng để đánh giá.</p>');

    html += block('8 · Quyết định / lịch sử bằng chứng',
      listOrEmpty(m.decisions.authorizations.map(function (a) {
          return li('EA ' + a.id + ' · ' + a.workPlanId + ' — ' + a.status,
            'Cấp bởi ' + (a.issuedBy || '') + ' · ' + dateOf(a.issuedAt) + ' · phạm vi: ' + (a.scope || ''),
            '#/ws-register?contract=' + encodeURIComponent(a.contractId));
        }), 'Chưa có Execution Authorization (EA phạm vi).')
      + listOrEmpty(m.decisions.audit.slice(0, 8).map(function (a) {
          return li(a.action + ' — ' + (a.actor || ''), String(a.detail || '').slice(0, 220), null);
        }), 'Chưa có nhật ký quyết định liên quan.'));
    return html;
  }

  return {
    buildContext: buildContext, syncObligationTasks: syncObligationTasks,
    submitTaskEvidence: submitTaskEvidence, verifyTaskEvidence: verifyTaskEvidence,
    dailyCommand: dailyCommand, contractor360Model: contractor360Model,
    renderDaily: renderDaily, render360: render360, renderObligations: renderObligations,
    workTypesOf: workTypesOf, todayStr: todayStr
  };
});
