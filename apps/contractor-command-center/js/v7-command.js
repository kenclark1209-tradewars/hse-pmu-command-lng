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
    ['excavation-deep', ['excavation', 'dao sau', 'dao ho mong', 'dao dat', 'dao mong']],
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
    ['crane', ['crane', 'cau truc', 'cau banh', 'cau thap', 'can truc', 'can cau', 'cau']],
    ['lifting-accessory', ['lifting accessory', 'cap treo', 'ma ni', 'day cap', 'sling', 'shackle']],
    ['scaffold', ['scaffold', 'gian giao']],
    ['mewp', ['mewp', 'san nang nguoi', 'xe nang nguoi', 'thang nang nguoi']],
    ['forklift', ['forklift', 'xe nang hang', 'xe nang']],
    ['electrical-board', ['electrical board', 'tu dien', 'bang dien phan phoi', 'tu phan phoi']],
    ['generator', ['generator', 'may phat dien', 'may phat']],
    ['compressor', ['compressor', 'may nen khi', 'may nen']],
    ['vehicle', ['vehicle', 'xe tai', 'xe ben', 'o to', 'xe']],
    ['vessel', ['vessel', 'tau', 'sa lan']],
    ['gas-detector', ['gas detector', 'may do khi', 'do khi']],
    ['measuring-device', ['measuring', 'thiet bi do', 'dong ho do']],
    ['power-tool', ['power tool', 'dung cu dien', 'may khoan', 'may mai']],
    ['excavator', ['excavator', 'may dao', 'may xuc']],
    ['welder', ['welder', 'may han']],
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
          workTypes: workTypesOf([].concat(prof.workTypes || [], (pkg.profile || {}).workTypes || [], [c.scope, c.package, c.name])),
          riskLevel: /life|tu vong|nguy hiem cao/.test(norm((prof.risks || []).join(' ')))
            ? 'life-critical' : 'high'
        };
      }),
      workers: (st.workers || []).filter(function (w) {
          return contractById[w.contractId] && !isDemobilizedWorker(w);
        })
        .map(function (w) {
          return {
            id: w.id, contractId: w.contractId, contractorId: w.contractorId,
            startDate: dateOf(w.startDate || w.mobilizationDate || w.inductionDate || w.createdAt),
            roles: [w.role, w.workType, w.position].join(' ').trim()
              ? mapCodes([w.role, w.workType, w.position].join(' '), ROLE_MAP) : null,
            zone: w.zone || ''
          };
        }),
      equipment: (st.equipment || []).filter(function (e) {
          return contractById[e.contractId]
            && !/rut|thay the|removed|demobil/.test(norm(e.status));
        })
        .map(function (e) {
          var types = mapCodes([e.type, e.name].join(' '), EQUIP_MAP);
          return {
            id: e.id, contractId: e.contractId, contractorId: e.contractorId,
            arrivalDate: dateOf(e.arrivalDate || e.mobilizationDate || e.createdAt),
            equipmentType: e.equipmentType || types[0] || '', zone: e.zone || ''
          };
        }),
      workPackages: (st.workPlans || []).filter(function (w) { return contractById[w.contractId]; })
        .map(function (w) {
          var c = contractById[w.contractId];
          return {
            id: w.id, contractId: w.contractId, contractorId: c.contractorId,
            plannedStart: dateOf(w.plannedStartDate || w.plannedStart),
            workTypes: workTypesOf([w.workType, w.scope, w.name]),
            riskLevel: w.riskLevel || 'high', zone: w.zone || ''
          };
        }),
      events: buildEvents(st, contractById)
    };
    return ctx;
  }

  /* ===== Event Registry thống nhất (Phase 1.1 A2) =====
     Mọi trigger event của Obligation Library + mốc vòng đời việc đều có
     producer thật từ bản ghi workspace; test kiểm chứng registry đủ.
     Timestamp giữ giờ thật của bản ghi (occurredAt/issuedAt/...); bản
     ghi chỉ có ngày thì precision='date' tại 00:00+07 — KHÔNG quy mọi
     sự kiện về 07:00, nhất là sự cố theo giờ. */
  var EVENT_REGISTRY = {
    CONTRACT_AWARDED: { producer: 'contracts.awardedDate/createdAt', label: 'Trao thầu' },
    SUBCONTRACTOR_ADDED: { producer: 'relationships.createdAt/declaredAt', label: 'Khai báo thầu phụ' },
    DOCUMENT_EXPIRY: { producer: 'documents/trainingRecords/equipment expiryDate', label: 'Hồ sơ/chứng chỉ/kiểm định hết hạn' },
    WORKER_ROLE_CHANGED: { producer: 'workers.roleChangedAt/history', label: 'Đổi vai trò lao động' },
    SWMS_SUBMITTED: { producer: 'swms.createdAt/submittedDate', label: 'Nộp SWMS' },
    SHIFT_STARTED: { producer: 'workHoursRecords.shiftStart/workDate + shifts', label: 'Bắt đầu ca' },
    CHANGE_OF_METHOD: { producer: 'swms.methodChangedAt/history + workPlans.methodChangedAt', label: 'Thay đổi biện pháp' },
    WORK_PLANNED: { producer: 'workPlans.createdAt/plannedStartDate', label: 'Lập kế hoạch việc' },
    EA_REQUESTED: { producer: 'executionAuthorizations.requestedAt + workPlans.eaRequestedAt', label: 'Xin EA phạm vi' },
    EA_AUTHORIZED: { producer: 'executionAuthorizations.issuedAt', label: 'EA phạm vi được cấp' },
    PTW_REQUESTED: { producer: 'workPlans.ptwRequestedAt + ptwRequests + ptw status Đã yêu cầu + cổng cấp PTW', label: 'Yêu cầu PTW' },
    PTW_ISSUED: { producer: 'ptw.issuedAt/issuedDate (status đã cấp/đang thực hiện)', label: 'PTW đã cấp (mô phỏng)' },
    WORK_STARTED: { producer: 'workPlans.startedAt/status Đang thực hiện', label: 'Bắt đầu việc thật' },
    PTW_SUSPENDED: { producer: 'ptw status Tạm dừng/suspendedAt', label: 'PTW tạm dừng' },
    PTW_EXPIRED: { producer: 'ptw.expiry/expiryDate khi hết hạn', label: 'PTW hết hạn' },
    PTW_CLOSED: { producer: 'ptw status Đã đóng/closedAt + ptwClosed', label: 'PTW đã đóng' },
    WORK_COMPLETED: { producer: 'workPlans.completedAt/status Hoàn thành', label: 'Việc hoàn thành' },
    STOP_WORK_ISSUED: { producer: 'stopWorks.issuedAt/date/createdAt', label: 'Lệnh dừng việc' },
    INSPECTION_FINDING: { producer: 'inspections result Không đạt/phát hiện', label: 'Phát hiện kiểm tra' },
    FINDING_RAISED: { producer: 'ncrs.createdAt/date', label: 'NCR/phát hiện' },
    CAPA_ASSIGNED: { producer: 'capas.createdAt/date', label: 'Giao CAPA' },
    ACTION_OVERDUE: { producer: 'capas/ncrs dueDate đã qua mà chưa đóng', label: 'Hành động quá hạn' },
    INCIDENT_OCCURRED: { producer: 'incidents.occurredAt (giờ thật)', label: 'Sự cố' },
    MAJOR_INCIDENT: { producer: 'incidents FAT/LTI/nghiêm trọng occurredAt', label: 'Sự cố nghiêm trọng' },
    EMERGENCY_DECLARED: { producer: 'incidents loại khẩn cấp + emergencies', label: 'Tuyên bố khẩn cấp' },
    EVACUATION: { producer: 'incidents/evacuations sơ tán', label: 'Sơ tán' },
    SPILL_OCCURRED: { producer: 'incidents tràn đổ occurredAt', label: 'Tràn đổ' },
    BADGE_REQUESTED: { producer: 'workers.badgeRequestedAt + accessRequests', label: 'Xin cấp thẻ' },
    MATERIAL_EXIT_REQUESTED: { producer: 'materialExits + equipment.exitRequestedAt', label: 'Xin đưa vật tư/thiết bị ra' },
    SITE_ENTRY: { producer: 'workers.siteEntryAt + accessLogs', label: 'Vào công trường' },
    WORKER_DEMOBILIZED: { producer: 'workers.demobilizedAt/status Đã rút quân', label: 'Lao động rút quân' },
    EQUIPMENT_ARRIVED: { producer: 'equipment.arrivalDate/createdAt', label: 'Thiết bị đến công trường' },
    SCAFFOLD_ERECTED: { producer: 'equipment giàn giáo erectedAt/inspectionDate', label: 'Dựng giàn giáo' },
    ROAD_CLOSURE_REQUESTED: { producer: 'roadClosures + workPlans.roadClosureRequestedAt', label: 'Xin đóng đường' },
    CHEMICAL_INTRODUCED: { producer: 'chemicals.introducedAt/createdAt', label: 'Đưa hóa chất vào' },
    CHANCE_FIND: { producer: 'incidents/findings phát hiện tình cờ', label: 'Phát hiện tình cờ (chance find)' },
    VIOLATION_RECORDED: { producer: 'violations + ncrs loại vi phạm', label: 'Ghi nhận vi phạm' },
    DEMOBILIZATION_REQUESTED: { producer: 'contracts.demobilizationRequestedAt/lifecycle', label: 'Xin rút quân' },
    COMMUNITY_COMPLAINT: { producer: 'complaints + ncrs khiếu nại cộng đồng', label: 'Khiếu nại cộng đồng' },
    STARTUP_REQUESTED: { producer: 'startupRequests + project.commissioningStart', label: 'Xin khởi động/chạy thử' }
  };
  function eventTime(v) {
    if (!v) return null;
    var s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s))
      return { occurredAt: s + 'T00:00:00+07:00', precision: 'date' };
    var t = Date.parse(s);
    if (isNaN(t)) return null;
    /* Giữ nguyên giờ địa phương đã khai (không đổi mốc giờ sự cố). */
    return { occurredAt: /T\d{2}:\d{2}/.test(s) ? s : new Date(t).toISOString(),
      precision: 'datetime' };
  }
  function buildEvents(st, contractById) {
    var ev = [];
    if (!contractById) {
      contractById = {};
      (st.contracts || []).forEach(function (c) { if (!c.archived) contractById[c.id] = c; });
    }
    function push(id, type, at, subjectId, contractId, subjectType) {
      var et = eventTime(at);
      if (id && et) ev.push({ id: String(id), type: type, occurredAt: et.occurredAt,
        precision: et.precision, subjectId: subjectId || null,
        subjectType: subjectType || null, contractId: contractId || null });
    }
    (st.contracts || []).forEach(function (c) {
      if (!contractById[c.id]) return;
      push('AWARD-' + c.id, 'CONTRACT_AWARDED', c.awardedDate || c.createdAt, c.id, c.id, 'contract');
      push('DEMOBREQ-' + c.id, 'DEMOBILIZATION_REQUESTED',
        c.demobilizationRequestedAt || (/rut quan|demobil/.test(norm(c.lifecycleState)) ? c.updatedAt : null),
        c.id, c.id, 'contract');
    });
    (st.relationships || []).forEach(function (r) {
      push('SUB-' + r.id, 'SUBCONTRACTOR_ADDED', r.createdAt || r.declaredAt, r.subcontractorId, r.contractId);
    });
    (st.swms || []).forEach(function (s) {
      push('SWMS-' + s.id, 'SWMS_SUBMITTED', s.submittedAt || s.createdAt || s.submittedDate,
        s.workPlanId || null, s.contractId, 'workPackage');
      push('CHGM-' + s.id, 'CHANGE_OF_METHOD', s.methodChangedAt,
        s.workPlanId || null, s.contractId, 'workPackage');
      (s.history || []).forEach(function (h, i) {
        if (/sua|thay doi|revise|change/.test(norm(h.action + ' ' + (h.detail || ''))))
          push('CHGM-' + s.id + '-' + i, 'CHANGE_OF_METHOD', h.at, s.workPlanId || null, s.contractId, 'workPackage');
      });
    });
    (st.workPlans || []).forEach(function (w) {
      push('PLAN-' + w.id, 'WORK_PLANNED', w.createdAt || w.plannedStartDate, w.id, w.contractId, 'workPackage');
      push('EAREQ-' + w.id, 'EA_REQUESTED', w.eaRequestedAt, w.id, w.contractId, 'workPackage');
      push('PTWREQ-' + w.id, 'PTW_REQUESTED', w.ptwRequestedAt, w.id, w.contractId, 'workPackage');
      push('CHGM-WP-' + w.id, 'CHANGE_OF_METHOD', w.methodChangedAt, w.id, w.contractId, 'workPackage');
      push('ROAD-' + w.id, 'ROAD_CLOSURE_REQUESTED', w.roadClosureRequestedAt, w.id, w.contractId, 'workPackage');
      if (/dang thuc hien/.test(norm(w.status)))
        push('WSTART-' + w.id, 'WORK_STARTED', w.startedAt || w.plannedStartDate, w.id, w.contractId, 'workPackage');
      if (/hoan thanh|da dong/.test(norm(w.status)))
        push('WDONE-' + w.id, 'WORK_COMPLETED', w.completedAt || w.plannedEndDate, w.id, w.contractId, 'workPackage');
    });
    (st.executionAuthorizations || []).forEach(function (a) {
      push('EAREQ-' + a.id, 'EA_REQUESTED', a.requestedAt, a.workPlanId || null, a.contractId, 'workPackage');
      push('EA-' + a.id, 'EA_AUTHORIZED', a.issuedAt, a.workPlanId || null, a.contractId, 'workPackage');
    });
    (st.ptwRequests || []).forEach(function (r) {
      push('PTWREQ-' + (r.workPlanId || r.id), 'PTW_REQUESTED',
        r.requestedAt || r.createdAt, r.workPlanId || null, r.contractId, 'workPackage');
    });
    (st.ptw || []).concat(st.ptwClosed || []).forEach(function (p) {
      var stt = norm(p.status);
      if (/yeu cau|requested|cho cap/.test(stt))
        push('PTWREQ-' + (p.workPlanId || p.id), 'PTW_REQUESTED',
          p.requestedAt || p.createdAt, p.workPlanId || null, p.contractId, 'workPackage');
      else if (/tam dung|suspended/.test(stt))
        push('PTWS-' + p.id, 'PTW_SUSPENDED', p.suspendedAt || p.updatedAt || p.date,
          p.workPlanId || null, p.contractId, 'workPackage');
      else if (/het han|expired/.test(stt))
        push('PTWX-' + p.id, 'PTW_EXPIRED', p.expiry || p.expiryDate || p.date,
          p.workPlanId || null, p.contractId, 'workPackage');
      else if (/da dong|closed/.test(stt))
        push('PTWC-' + p.id, 'PTW_CLOSED', p.closedAt || p.updatedAt || p.date,
          p.workPlanId || null, p.contractId, 'workPackage');
      else
        push('PTW-' + p.id, 'PTW_ISSUED', p.issuedAt || p.issuedDate || p.date || p.createdAt,
          p.workPlanId || null, p.contractId, 'workPackage');
    });
    (st.stopWorks || []).forEach(function (s) {
      push('SW-' + s.id, 'STOP_WORK_ISSUED', s.issuedAt || s.date || s.createdAt, null, s.contractId);
    });
    (st.incidents || []).forEach(function (i) {
      var at = i.occurredAt || i.occurredDateTime || i.dateTime || i.date || i.occurredDate || i.createdAt;
      var major = /fat|lti|tu vong|nghiem trong|major/.test(norm([i.type, i.classification, i.level].join(' ')));
      push('INC-' + i.id, major ? 'MAJOR_INCIDENT' : 'INCIDENT_OCCURRED', at, null, i.contractId);
      if (/tran|spill/.test(norm(i.type))) push('SPILL-' + i.id, 'SPILL_OCCURRED', at, null, i.contractId);
      if (/khan cap|emergency/.test(norm(i.type))) push('EMG-' + i.id, 'EMERGENCY_DECLARED', at, null, i.contractId);
      if (/so tan|evacuat/.test(norm(i.type))) push('EVAC-' + i.id, 'EVACUATION', at, null, i.contractId);
      if (/chance find|phat hien tinh co|di tich|vat no/.test(norm(i.type + ' ' + (i.title || ''))))
        push('CF-' + i.id, 'CHANCE_FIND', at, null, i.contractId);
    });
    (st.emergencies || []).forEach(function (e) {
      push('EMG-' + e.id, 'EMERGENCY_DECLARED', e.declaredAt || e.createdAt, null, e.contractId);
    });
    (st.evacuations || []).forEach(function (e) {
      push('EVAC-' + e.id, 'EVACUATION', e.startedAt || e.createdAt, null, e.contractId);
    });
    (st.ncrs || []).forEach(function (n) {
      push('NCR-' + n.id, 'FINDING_RAISED', n.createdAt || n.date, null, n.contractId);
      if (/vi pham|violation/.test(norm(n.type + ' ' + (n.title || ''))))
        push('VIO-' + n.id, 'VIOLATION_RECORDED', n.createdAt || n.date, null, n.contractId);
      if (/khieu nai|cong dong|complaint/.test(norm(n.type + ' ' + (n.title || ''))))
        push('COMPL-' + n.id, 'COMMUNITY_COMPLAINT', n.createdAt || n.date, null, n.contractId);
      if (n.dueDate && !/da dong|hoan thanh|closed/.test(norm(n.status)))
        push('OVERDUE-NCR-' + n.id, 'ACTION_OVERDUE', n.dueDate, null, n.contractId);
    });
    (st.capas || []).forEach(function (n) {
      push('CAPA-' + n.id, 'CAPA_ASSIGNED', n.createdAt || n.date, null, n.contractId);
      if (n.dueDate && !/da dong|hoan thanh|closed/.test(norm(n.status)))
        push('OVERDUE-CAPA-' + n.id, 'ACTION_OVERDUE', n.dueDate, null, n.contractId);
    });
    (st.inspections || []).forEach(function (n) {
      if (/khong dat|fail|phat hien/.test(norm([n.result, n.status, n.finding].join(' '))))
        push('INS-' + n.id, 'INSPECTION_FINDING', n.completedAt || n.completedDate || n.date || n.createdAt, null, n.contractId);
    });
    (st.documents || []).forEach(function (d) {
      if (d.expiryDate && /dat/.test(norm(d.status)) && !/khong/.test(norm(d.status)))
        push('DOCEXP-' + d.id, 'DOCUMENT_EXPIRY', d.expiryDate, d.subjectId || null, d.contractId, d.subjectType || null);
    });
    (st.trainingRecords || []).forEach(function (t) {
      if (t.expiryDate) push('CERTEXP-' + t.id, 'DOCUMENT_EXPIRY', t.expiryDate,
        t.workerId || null, t.contractId, 'worker');
    });
    (st.workers || []).forEach(function (w) {
      push('ROLECHG-' + w.id, 'WORKER_ROLE_CHANGED', w.roleChangedAt, w.id, w.contractId, 'worker');
      (w.history || []).forEach(function (h, i) {
        if (h.changes && (h.changes.role || h.changes.workType))
          push('ROLECHG-' + w.id + '-' + i, 'WORKER_ROLE_CHANGED', h.at, w.id, w.contractId, 'worker');
      });
      push('BADGE-' + w.id, 'BADGE_REQUESTED', w.badgeRequestedAt, w.id, w.contractId, 'worker');
      push('ENTRY-' + w.id, 'SITE_ENTRY', w.siteEntryAt || w.firstEntryAt, w.id, w.contractId, 'worker');
      if (w.demobilizedAt || /rut quan|da nghi|demobil/.test(norm(w.status)))
        push('DEMOB-' + w.id, 'WORKER_DEMOBILIZED', w.demobilizedAt || w.updatedAt, w.id, w.contractId, 'worker');
    });
    (st.accessRequests || []).forEach(function (r) {
      push('BADGE-' + r.id, 'BADGE_REQUESTED', r.requestedAt || r.createdAt,
        r.workerId || null, r.contractId, 'worker');
    });
    (st.accessLogs || []).forEach(function (r) {
      push('ENTRY-' + r.id, 'SITE_ENTRY', r.enteredAt || r.createdAt, r.workerId || null, r.contractId, 'worker');
    });
    (st.equipment || []).forEach(function (e) {
      push('EQARR-' + e.id, 'EQUIPMENT_ARRIVED', e.arrivalAt || e.arrivalDate || e.createdAt,
        e.id, e.contractId, 'equipment');
      if (e.inspectionExpiry) push('EQEXP-' + e.id, 'DOCUMENT_EXPIRY', e.inspectionExpiry,
        e.id, e.contractId, 'equipment');
      if (/gian giao|scaffold/.test(norm(e.type + ' ' + (e.name || ''))))
        push('SCAF-' + e.id, 'SCAFFOLD_ERECTED', e.erectedAt || e.inspectionDate || e.arrivalDate,
          e.id, e.contractId, 'equipment');
      push('MATEXIT-' + e.id, 'MATERIAL_EXIT_REQUESTED', e.exitRequestedAt, e.id, e.contractId, 'equipment');
    });
    (st.materialExits || []).forEach(function (r) {
      push('MATEXIT-' + r.id, 'MATERIAL_EXIT_REQUESTED', r.requestedAt || r.createdAt,
        r.equipmentId || null, r.contractId, 'equipment');
    });
    (st.chemicals || []).forEach(function (r) {
      push('CHEM-' + r.id, 'CHEMICAL_INTRODUCED', r.introducedAt || r.createdAt, null, r.contractId);
    });
    (st.roadClosures || []).forEach(function (r) {
      push('ROAD-' + r.id, 'ROAD_CLOSURE_REQUESTED', r.requestedAt || r.createdAt,
        r.workPlanId || null, r.contractId, 'workPackage');
    });
    (st.violations || []).forEach(function (r) {
      push('VIO-' + r.id, 'VIOLATION_RECORDED', r.recordedAt || r.createdAt, r.workerId || null, r.contractId, 'worker');
    });
    (st.complaints || []).forEach(function (r) {
      push('COMPL-' + r.id, 'COMMUNITY_COMPLAINT', r.receivedAt || r.createdAt, null, r.contractId);
    });
    (st.startupRequests || []).forEach(function (r) {
      push('STARTUP-' + r.id, 'STARTUP_REQUESTED', r.requestedAt || r.createdAt, null, r.contractId);
    });
    if ((st.project || {}).commissioningStart)
      push('STARTUP-PROJECT', 'STARTUP_REQUESTED', st.project.commissioningStart, null, null);
    (st.workHoursRecords || []).forEach(function (r) {
      push('SHIFT-' + r.id, 'SHIFT_STARTED', r.shiftStartAt || r.workDate,
        r.workerId || null, r.contractId, 'worker');
    });
    (st.shifts || []).forEach(function (r) {
      push('SHIFT-' + r.id, 'SHIFT_STARTED', r.startedAt || r.startAt, null, r.contractId);
    });
    return ev;
  }

  /* ===== Đồng bộ vòng đời nhiệm vụ (Phase 1.1 A5) =====
     Sinh mới theo ngữ cảnh/sự kiện hiện tại; cập nhật hạn khi mốc kế
     hoạch/huy động đổi; nhiệm vụ không còn áp dụng (rút quân/thay thiết
     bị/đổi phạm vi) đánh dấu NOT_APPLICABLE giữ lịch sử, không xóa,
     không sinh tiếp; phiên bản thư viện yêu cầu đổi thì nhiệm vụ đã
     xác minh bản cũ mở lại đánh giá; hồ sơ Document Register Đạt sẵn
     có tự liên kết làm bằng chứng tránh nộp/xác minh lặp. */
  function isDemobilizedWorker(w) {
    return !!w.demobilizedAt || /rut quan|da nghi|demobil|archived/.test(norm(w.status));
  }
  function syncObligationTasks(st, opts) {
    opts = opts || {};
    if (!st || (st.mode && st.mode !== 'workspace') || st.scale === 'fixture')
      return { ok: false, error: 'Chỉ sinh nhiệm vụ nghĩa vụ trong workspace thật — Present Mode fixture tách biệt.', created: 0 };
    if (!Array.isArray(st.obligationTasks)) st.obligationTasks = [];
    if (!(st.contracts || []).length)
      return { ok: true, created: 0, total: st.obligationTasks.length, skippedNoAnchor: [],
        note: 'Workspace trống — chưa có hợp đồng nên chưa sinh nhiệm vụ (không dữ liệu giả).' };
    var nowIso = opts.now || new Date().toISOString();
    var ctx = buildContext(st);
    if (opts.extraEvents && opts.extraEvents.length)
      ctx.events = ctx.events.concat(opts.extraEvents);
    /* Phase 1.1-D scale: sinh MỘT lần tập "mong muốn" rồi tách nhiệm vụ mới
       theo id đã có — trước đây generateTasks chạy 2 lần toàn bộ (hàng chục
       nghìn nhiệm vụ ở quy mô 30 nhà thầu/3.000 lao động) cho mỗi lần sync,
       kể cả sync tại cổng EA/PTW. Kết quả/lifecycle giữ nguyên. */
    var desiredGen = Engine.generateTasks(Library, ctx, {
      now: nowIso,
      horizonDays: opts.horizonDays != null ? opts.horizonDays : 90,
      existingTasks: []
    });
    var existingIds = {};
    st.obligationTasks.forEach(function (t) { existingIds[t.id] = true; });
    var gen = { created: [], skippedExisting: 0,
      skippedNoAnchor: desiredGen.skippedNoAnchor,
      skippedInsufficientData: desiredGen.skippedInsufficientData };
    desiredGen.created.forEach(function (t) {
      if (existingIds[t.id]) gen.skippedExisting++;
      else { gen.created.push(t); st.obligationTasks.push(t); }
    });
    var desired = desiredGen.created;
    var desiredById = {};
    desired.forEach(function (t) { desiredById[t.id] = t; });
    var libVersion = Library.meta && Library.meta.version;
    var updated = 0, superseded = 0, reopened = 0;
    st.obligationTasks.forEach(function (t) {
      if (!t.performRoleCodes) t.performRoleCodes = Engine.roleCodesFor(t.roles && t.roles.perform);
      if (!t.verifyRoleCodes) t.verifyRoleCodes = Engine.roleCodesFor(t.roles && t.roles.verify);
      var d = desiredById[t.id];
      if (d) {
        if (t.lifecycleStatus === 'NOT_APPLICABLE') {
          t.lifecycleStatus = 'APPLICABLE';
          t.history.push({ action: 'REAPPLICABLE', actor: 'system', at: nowIso,
            note: 'Đối tượng áp dụng trở lại theo dữ liệu hiện tại.' });
        }
        if ((t.dueAt || null) !== (d.dueAt || null) && t.state !== 'VERIFIED') {
          t.history.push({ action: 'DUE_UPDATED', actor: 'system', at: nowIso,
            note: 'Cập nhật hạn theo mốc kế hoạch/huy động mới: ' + (t.dueAt || '—')
              + ' → ' + (d.dueAt || '—') + ' (anchor đổi).' });
          t.dueAt = d.dueAt; updated++;
        }
        t.title = d.title; t.drLinks = d.drLinks; t.blocking = d.blocking;
        t.roles = d.roles; t.performRoleCodes = d.performRoleCodes;
        t.verifyRoleCodes = d.verifyRoleCodes;
        t.evidenceRequired = d.evidenceRequired; t.evidenceAcceptance = d.evidenceAcceptance;
      } else if (t.state !== 'VERIFIED' && t.lifecycleStatus !== 'NOT_APPLICABLE'
          && !opts.extraEvents
          && Library.obligations.some(function (o) { return o.id === t.obligationId; })) {
        /* Không còn trong tập áp dụng hiện tại: rút quân/thay thiết bị/
           đổi phạm vi/kỳ định kỳ đã qua cửa sổ. Giữ lịch sử, ngừng chặn.
           (Khi sync kèm extraEvents tại cổng PTW không kết luận vòng đời.) */
        t.lifecycleStatus = 'NOT_APPLICABLE';
        t.history.push({ action: 'NOT_APPLICABLE', actor: 'system', at: nowIso,
          note: 'Không còn áp dụng theo dữ liệu hiện tại (rút quân/thay đối tượng/đổi phạm vi) — giữ lịch sử, không sinh tiếp, không chặn cổng.' });
        superseded++;
      }
      if (t.state === 'VERIFIED' && t.obligationVersion && libVersion
          && t.obligationVersion !== libVersion) {
        t.state = 'OPEN'; t.lifecycleStatus = 'APPLICABLE';
        t.history.push({ action: 'REASSESS_VERSION', actor: 'system', at: nowIso,
          note: 'Phiên bản yêu cầu đổi ' + t.obligationVersion + ' → ' + libVersion
            + ' — mở lại đánh giá, giữ lịch sử xác minh bản cũ.' });
        t.obligationVersion = libVersion; reopened++;
      } else if (!t.obligationVersion && libVersion) t.obligationVersion = libVersion;
    });
    var scopeRepair = repairEvidenceScope(st, { now: nowIso });
    var reused = reuseVerifiedEvidence(st, nowIso);
    var autoLinked = autoLinkDocumentRegister(st, nowIso) + reused;
    if ((gen.created.length || updated || superseded || reopened || autoLinked || scopeRepair.repaired.length)
        && Array.isArray(st.auditLog)) {
      st.auditLog.push({ ts: new Date().toISOString(), actor: st.currentRole || 'A1',
        action: 'obligation-tasks-generated',
        detail: 'Đồng bộ nhiệm vụ nghĩa vụ V7: sinh ' + gen.created.length
          + ', cập nhật hạn ' + updated + ', ngừng áp dụng ' + superseded
          + ', mở lại do đổi phiên bản ' + reopened + ', tự liên kết Document Register '
          + autoLinked + ' (tổng ' + st.obligationTasks.length + '); thiếu mốc ngày: '
          + gen.skippedNoAnchor.length + '; thiếu dữ liệu xác định áp dụng: '
          + (gen.skippedInsufficientData || []).length + '.' });
    }
    return { ok: true, created: gen.created.length, total: st.obligationTasks.length,
      updated: updated, superseded: superseded, reopened: reopened, autoLinked: autoLinked,
      scopeRepaired: scopeRepair.repaired.length,
      skippedExisting: gen.skippedExisting, skippedNoAnchor: gen.skippedNoAnchor,
      skippedInsufficientData: gen.skippedInsufficientData || [] };
  }

  /* ===== Phase 1.2 P0-1: EVIDENCE SCOPE MATRIX =====
     Hồ sơ cấp hợp đồng KHÔNG mặc định chứng minh compliance cấp cá nhân/
     thiết bị/công việc. Bằng chứng tập thể phải xác định danh sách đối
     tượng thực tế (coveredSubjectIds/subjectIds/coveredSubjects); kiểm
     tiêu chí (DR/obligation), phạm vi (hợp đồng/đối tượng/khu vực/công
     việc), phiên bản, thời điểm/thời kỳ bao phủ và hiệu lực trước khi
     xác minh hoặc tái sử dụng. */
  var EVIDENCE_SCOPE_MATRIX = {
    contract: 'Bằng chứng phải thuộc đúng hợp đồng và cấp hợp đồng (subjectType=contract hoặc subjectId=mã hợp đồng hoặc không gắn đối tượng con); hồ sơ của một cá nhân/thiết bị không chứng minh nghĩa vụ toàn hợp đồng.',
    worker: 'Bằng chứng phải gắn đúng lao động (subjectId/workerId) hoặc hồ sơ tập thể có coveredSubjectIds chứa đúng lao động; hồ sơ cấp hợp đồng không có danh sách đối tượng không chứng minh nghĩa vụ cá nhân.',
    equipment: 'Bằng chứng phải gắn đúng thiết bị (subjectId/equipmentId) hoặc danh sách bao phủ chứa đúng thiết bị; hồ sơ cấp hợp đồng không chứng minh nghĩa vụ từng thiết bị.',
    workPackage: 'Bằng chứng phải gắn đúng gói việc (subjectId/workPlanId) hoặc danh sách bao phủ chứa đúng gói việc; hồ sơ cấp hợp đồng không chứng minh nghĩa vụ từng công việc.',
    zone: 'Bằng chứng có khai khu vực (zone/zones) phải khớp khu vực của đối tượng/công việc; sai khu vực bị chặn.',
    period: 'Bằng chứng có thời kỳ bao phủ (validFrom/validTo, periodStart/periodEnd, effectiveFrom) phải bao phủ hạn nghĩa vụ (dueAt) hoặc ngày xét, chưa tới ngày hiệu lực hoặc sai thời kỳ bị chặn; hết hiệu lực/phiên bản cũ bị chặn.'
  };
  function coveredSubjectsOf(rec) {
    var out = [];
    /* QA Phase 1.2: coveredWorkerIds/coveredEquipmentIds mang type cố định —
       danh sách lao động không chứng minh nghĩa vụ thiết bị và ngược lại. */
    var fieldType = { coveredWorkerIds: 'worker', coveredEquipmentIds: 'equipment' };
    ['coveredSubjectIds', 'subjectIds', 'coveredSubjects', 'coveredWorkerIds',
     'coveredEquipmentIds'].forEach(function (k) {
      (Array.isArray(rec[k]) ? rec[k] : []).forEach(function (x) {
        if (x && typeof x === 'object') out.push({ id: x.id || x.subjectId, type: x.type || x.subjectType || fieldType[k] || null });
        else if (x) out.push({ id: x, type: fieldType[k] || null });
      });
    });
    if (rec.workerId) out.push({ id: rec.workerId, type: 'worker' });
    if (rec.equipmentId) out.push({ id: rec.equipmentId, type: 'equipment' });
    if (rec.workPlanId) out.push({ id: rec.workPlanId, type: 'workPackage' });
    return out;
  }
  function taskZoneOf(st, task) {
    if (task.zone) return task.zone;
    var col = { worker: 'workers', equipment: 'equipment',
      workPackage: 'workPlans', contract: 'contracts' }[task.subjectType];
    var rec = col && (st[col] || []).find(function (x) { return x.id === task.subjectId; });
    if (rec && rec.zone) return rec.zone;
    var contract = task.contractId
      && (st.contracts || []).find(function (x) { return x.id === task.contractId; });
    return (contract && contract.zone) || '';
  }
  var _knownSubjectCache = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  function knownSubjectIds(st) {
    var cols = ['workers', 'equipment', 'workPlans', 'contracts', 'contractors',
      'participations', 'packages'];
    var sig = cols.map(function (c) { return (st[c] || []).length; }).join('/');
    if (_knownSubjectCache) {
      var hit = _knownSubjectCache.get(st);
      if (hit && hit.sig === sig) return hit.set;
    }
    var set = { PROJECT: true };
    cols.forEach(function (c) {
      (st[c] || []).forEach(function (x) { if (x && x.id) set[x.id] = true; });
    });
    if (_knownSubjectCache) _knownSubjectCache.set(st, { sig: sig, set: set });
    return set;
  }
  function evidenceScopeCheck(st, task, rec, collection, nowIso) {
    var today = todayStr(nowIso);
    function fail(code, error) { return { ok: false, code: code, error: error }; }
    /* Tiêu chí: mã DR / nghĩa vụ cụ thể nếu bằng chứng khai. */
    var recDr = rec.catalogueCode || rec.drCode || null;
    if (recDr && (task.drLinks || []).length && task.drLinks.indexOf(recDr) < 0)
      return fail('EVIDENCE_DR_MISMATCH', 'Bằng chứng ' + rec.id + ' là mục ' + recDr
        + ' — không thuộc Document Register link của nghĩa vụ (' + task.drLinks.join('/') + ').');
    if (Array.isArray(rec.obligationIds) && rec.obligationIds.length
        && rec.obligationIds.indexOf(task.obligationId) < 0)
      return fail('EVIDENCE_CRITERIA_MISMATCH', 'Bằng chứng ' + rec.id
        + ' khai cho nghĩa vụ ' + rec.obligationIds.join(', ')
        + ', không phải ' + task.obligationId + '.');
    /* Phạm vi hợp đồng. */
    var coveredContracts = rec.coveredContractIds || rec.contractIds || null;
    if (task.subjectType === 'project') {
      if (rec.contractId && !(coveredContracts && coveredContracts.indexOf('PROJECT') >= 0)
          && rec.subjectType !== 'project')
        return fail('EVIDENCE_SCOPE_MISMATCH', 'Bằng chứng ' + rec.id + ' thuộc hợp đồng '
          + rec.contractId + ' — hồ sơ một hợp đồng không chứng minh nghĩa vụ cấp dự án.');
    } else if (task.contractId) {
      var contractOk = rec.contractId === task.contractId
        || (coveredContracts && coveredContracts.indexOf(task.contractId) >= 0);
      if (!contractOk)
        return fail('EVIDENCE_SCOPE_MISMATCH', 'Bằng chứng ' + rec.id + ' thuộc hợp đồng '
          + (rec.contractId || '(chưa gắn)') + ', không thuộc phạm vi nghĩa vụ ('
          + task.contractId + ').');
    }
    /* Phạm vi đối tượng theo ma trận. Fast-path scale: candidate không
       gắn đúng đối tượng và không khai danh sách bao phủ thì loại ngay,
       không cấp phát mảng covered cho hàng triệu candidate auto-link. */
    if (['worker', 'equipment', 'workPackage'].indexOf(task.subjectType) >= 0
        && rec.subjectId !== task.subjectId
        && !rec.coveredSubjectIds && !rec.subjectIds && !rec.coveredSubjects
        && !rec.coveredWorkerIds && !rec.coveredEquipmentIds
        && rec.workerId !== task.subjectId && rec.equipmentId !== task.subjectId
        && rec.workPlanId !== task.subjectId)
      return fail('EVIDENCE_SUBJECT_NOT_COVERED', 'Bằng chứng ' + rec.id
        + ' không xác định đối tượng ' + task.subjectType + ' ' + task.subjectId
        + ' (subjectId=' + (rec.subjectId || '(không gắn)')
        + ', không có danh sách đối tượng) — hồ sơ cấp hợp đồng/tập thể thiếu '
        + 'danh sách đối tượng thực tế không chứng minh compliance cấp '
        + task.subjectType + '.');
    /* QA Phase 1.2 cross-subject: hồ sơ gắn một đối tượng con cụ thể
       (worker/equipment/workPackage) không chứng minh nghĩa vụ của loại
       đối tượng khác chỉ vì liệt kê mã của đối tượng đó trong covered —
       hồ sơ tập thể hợp lệ phải là cấp hợp đồng/dự án hoặc không gắn
       đối tượng con, kèm danh sách đối tượng thực tế. */
    if (['worker', 'equipment', 'workPackage'].indexOf(rec.subjectType) >= 0
        && rec.subjectType !== task.subjectType)
      return fail('EVIDENCE_SUBJECT_TYPE_MISMATCH', 'Bằng chứng ' + rec.id
        + ' là hồ sơ cấp ' + rec.subjectType + ' (' + (rec.subjectId || '(không gắn)')
        + ') — không chứng minh nghĩa vụ cấp ' + task.subjectType + ' ' + task.subjectId
        + ' dù danh sách bao phủ có liệt kê mã đối tượng.');
    var covered = coveredSubjectsOf(rec);
    /* Danh sách tập thể giả: mọi mã bao phủ phải là đối tượng thật trong
       workspace — danh sách chứa mã ma không đáng tin làm căn cứ xác minh. */
    if (covered.length) {
      var known = knownSubjectIds(st);
      var ghost = covered.filter(function (x) { return x.id && !known[x.id]; });
      if (ghost.length)
        return fail('EVIDENCE_COVERED_LIST_INVALID', 'Bằng chứng ' + rec.id
          + ' có danh sách bao phủ chứa đối tượng không tồn tại trong workspace: '
          + ghost.map(function (x) { return x.id; }).join(', ')
          + ' — danh sách tập thể phải là đối tượng thực tế.');
    }
    var coversSubject = covered.some(function (x) {
      return x.id === task.subjectId && (!x.type || x.type === task.subjectType);
    });
    if (['worker', 'equipment', 'workPackage'].indexOf(task.subjectType) >= 0) {
      var direct = rec.subjectId === task.subjectId
        && (!rec.subjectType || rec.subjectType === task.subjectType);
      if (!direct && !coversSubject)
        return fail('EVIDENCE_SUBJECT_NOT_COVERED', 'Bằng chứng ' + rec.id
          + ' không xác định đối tượng ' + task.subjectType + ' ' + task.subjectId
          + ' (subjectId=' + (rec.subjectId || '(không gắn)')
          + (covered.length ? ', danh sách bao phủ: '
              + covered.map(function (x) { return x.id; }).join(', ') : ', không có danh sách đối tượng')
          + ') — hồ sơ cấp hợp đồng/tập thể thiếu danh sách đối tượng thực tế '
          + 'không chứng minh compliance cấp ' + task.subjectType + '.');
    } else if (task.subjectType === 'contract') {
      var childSubject = rec.subjectId && rec.subjectId !== task.contractId
        && rec.subjectType !== 'contract';
      if (childSubject && !coversSubject && rec.subjectId !== task.subjectId)
        return fail('EVIDENCE_SCOPE_MISMATCH', 'Bằng chứng ' + rec.id + ' thuộc đối tượng '
          + rec.subjectId + ' — hồ sơ một đối tượng con không chứng minh nghĩa vụ toàn hợp đồng '
          + task.contractId + '.');
    }
    /* Khu vực. */
    var recZones = rec.zones || (rec.zone ? [rec.zone] : []);
    var tZone = taskZoneOf(st, task);
    if (recZones.length && tZone && !recZones.some(function (z) {
        return norm(z) === norm(tZone);
      }))
      return fail('EVIDENCE_ZONE_MISMATCH', 'Bằng chứng ' + rec.id + ' áp dụng khu vực '
        + recZones.join(', ') + ', không phải khu vực nghĩa vụ ' + tZone + '.');
    /* Thời kỳ bao phủ + thời điểm hiệu lực. */
    var from = dateOf(rec.validFrom || rec.periodStart || rec.effectiveFrom || '');
    var to = dateOf(rec.validTo || rec.periodEnd || '');
    if (from && from > today)
      return fail('EVIDENCE_NOT_YET_EFFECTIVE', 'Bằng chứng ' + rec.id
        + ' chưa tới ngày hiệu lực (' + from + ') — không chứng minh compliance hiện tại.');
    /* QA Phase 1.2: thời kỳ bao phủ đã kết thúc trước ngày xét thì không
       chứng minh compliance hiện tại, kể cả khi hạn nghĩa vụ nằm trong
       thời kỳ cũ (xác minh/cổng việc xét tại thời điểm hiện tại). */
    if (to && to < today)
      return fail('EVIDENCE_PERIOD_EXPIRED', 'Bằng chứng ' + rec.id
        + ' bao phủ thời kỳ tới ' + to + ' — đã kết thúc trước ngày xét ' + today
        + ', không chứng minh compliance hiện tại.');
    if (from || to) {
      var anchor = dateOf(task.dueAt) || today;
      if ((from && anchor < from) || (to && anchor > to))
        return fail('EVIDENCE_PERIOD_MISMATCH', 'Bằng chứng ' + rec.id
          + ' bao phủ thời kỳ ' + (from || '—') + ' → ' + (to || '—')
          + ', không bao phủ hạn nghĩa vụ ' + anchor + ' (sai thời kỳ).');
    }
    return { ok: true };
  }
  function evidenceIndex(st) {
    var index = {}, maxDocVersion = {};
    EVIDENCE_COLLECTIONS.forEach(function (col) {
      (st[col] || []).forEach(function (r) {
        if (r && r.id && !index[r.id]) index[r.id] = { collection: col, record: r };
      });
    });
    (st.documents || []).forEach(function (d) {
      if (d.requirementId && /dat/.test(norm(d.status)) && !/khong/.test(norm(d.status)))
        maxDocVersion[d.requirementId] = Math.max(maxDocVersion[d.requirementId] || 0, d.version || 1);
    });
    return { index: index, maxDocVersion: maxDocVersion };
  }
  /* Rà soát bản ghi đã auto-verify/xác minh thiếu căn cứ phạm vi: hạ trạng
     thái + audit trail, giữ lịch sử xác minh cũ. Chạy khi sync (load/
     restore qua normalize) — không xóa dấu vết, không tự xác minh lại. */
  function repairEvidenceScope(st, opts) {
    opts = opts || {};
    var nowIso = opts.now || new Date().toISOString();
    var repairs = opts.repairs || [];
    var repaired = [];
    if (!st || !Array.isArray(st.obligationTasks)) return { repaired: repaired, repairs: repairs };
    var ctx = evidenceIndex(st);
    st.obligationTasks.forEach(function (t) {
      if (!t || (t.state !== 'VERIFIED' && t.state !== 'SUBMITTED')) return;
      if (!t.evidence || !(t.evidence.recordId || t.evidence.ref)) return;
      var v = validateEvidenceRecord(st, t, t.evidence.recordId || t.evidence.ref, nowIso, ctx);
      if (v.ok) return;
      var prevState = t.state, prevBy = t.verifiedBy || '', ref = t.evidence.recordId || t.evidence.ref;
      t.state = 'OPEN'; t.verifiedBy = ''; t.verifiedAt = ''; t.verificationAuthority = '';
      t.evidence = null;
      if (!Array.isArray(t.history)) t.history = [];
      t.history.push({ action: 'REPAIR_EVIDENCE_SCOPE', actor: 'system', at: nowIso,
        note: 'Hạ ' + prevState + ' thiếu căn cứ phạm vi bằng chứng về OPEN: bằng chứng '
          + ref + ' — ' + (v.error || v.code)
          + (prevBy ? ' (xác minh cũ bởi ' + prevBy + ' giữ trong lịch sử)' : '')
          + ' Nộp bằng chứng đúng đối tượng/thời kỳ/khu vực và xác minh lại.' });
      repairs.push('Nhiệm vụ nghĩa vụ ' + t.id + ': hạ ' + prevState
        + ' thiếu căn cứ phạm vi bằng chứng (' + ref + ') về OPEN — ' + (v.code || ''));
      repaired.push(t.id);
    });
    if (repaired.length && Array.isArray(st.auditLog)) {
      st.auditLog.push({ ts: new Date().toISOString(), actor: 'system',
        action: 'evidence-scope-repair',
        detail: 'Rà soát Evidence Scope: hạ ' + repaired.length
          + ' nhiệm vụ xác minh thiếu căn cứ đối tượng/thời kỳ/khu vực về OPEN (giữ lịch sử): '
          + repaired.slice(0, 10).join(', ') + (repaired.length > 10 ? '…' : '') });
    }
    return { repaired: repaired, repairs: repairs };
  }

  /* Hồ sơ Document Register (127 mục) Đạt + còn hiệu lực + đúng hợp
     đồng/phạm vi đối tượng tự liên kết làm bằng chứng nghĩa vụ: người
     kiểm tra hồ sơ thuộc vai xác minh nghĩa vụ thì xác minh luôn (không
     xác minh lặp), ngược lại chuyển SUBMITTED chờ vai xác minh nghĩa vụ. */
  function autoLinkDocumentRegister(st, nowIso) {
    var today = todayStr(nowIso), linked = 0;
    /* Phase 1.1-D scale: index hồ sơ Đạt còn hiệu lực theo hợp đồng+mã DR
       một lần, thay vì lọc toàn bộ documents cho từng nhiệm vụ OPEN. */
    var docsByContractCode = {}, docOrder = {};
    (st.documents || []).forEach(function (d, i) {
      docOrder[d.id] = i;
      if (!/dat/.test(norm(d.status)) || /khong/.test(norm(d.status))) return;
      if (d.expiryDate && d.expiryDate < today) return;
      var k = (d.contractId || '') + '|' + (d.catalogueCode || '');
      (docsByContractCode[k] = docsByContractCode[k] || []).push(d);
    });
    (st.obligationTasks || []).forEach(function (t) {
      if (t.state !== 'OPEN' || t.lifecycleStatus === 'NOT_APPLICABLE'
          || !(t.drLinks || []).length) return;
      var candidates = [];
      t.drLinks.forEach(function (code) {
        if (t.contractId) {
          (docsByContractCode[t.contractId + '|' + code] || [])
            .forEach(function (d) { candidates.push(d); });
        } else {
          Object.keys(docsByContractCode).forEach(function (k) {
            if (k.slice(k.indexOf('|') + 1) === code)
              docsByContractCode[k].forEach(function (d) { candidates.push(d); });
          });
        }
      });
      /* Phase 1.2 P0-1: chỉ liên kết khi bằng chứng bao phủ đúng đối
         tượng theo Evidence Scope Matrix — hồ sơ cấp hợp đồng không
         auto-verify nhiệm vụ lao động/thiết bị/công việc. */
      var doc = candidates.filter(function (d) {
        return evidenceScopeCheck(st, t, d, 'documents', nowIso).ok;
      }).sort(function (a, b) {
        return ((b.version || 1) - (a.version || 1))
          || ((docOrder[a.id] || 0) - (docOrder[b.id] || 0));
      })[0];
      if (!doc) return;
      t.evidence = { ref: Engine.evidenceStructured(doc.id) ? doc.id : doc.id + '-DR1',
        recordId: doc.id, recordType: 'documents',
        drCode: doc.catalogueCode, version: doc.version || 1,
        expiryDate: doc.expiryDate || null,
        note: 'Tự liên kết hồ sơ Document Register Đạt sẵn có — không nộp lặp.',
        submittedBy: doc.submittedByRole || 'EPC', submittedAt: nowIso };
      var reviewerCode = Engine.actorRoleCode(doc.reviewer || '');
      var verifyCodes = t.verifyRoleCodes || [];
      if (reviewerCode && verifyCodes.indexOf(reviewerCode) >= 0
          && reviewerCode !== (doc.submittedByRole || '')) {
        t.state = 'VERIFIED'; t.verifiedBy = doc.reviewer; t.verifiedAt = nowIso;
        t.verificationAuthority = t.authorityPending
          ? 'PENDING APPROVAL (' + (t.pendingRef || 'chưa rõ P') + ')' : 'VERIFIED';
        t.history.push({ action: 'AUTO_LINK_DR_VERIFIED', actor: doc.reviewer, at: nowIso,
          note: 'Hồ sơ ' + doc.catalogueCode + ' (' + doc.id + ' v' + (doc.version || 1)
            + ') đã Đạt bởi vai xác minh nghĩa vụ — không xác minh lặp.' });
      } else {
        t.state = 'SUBMITTED';
        t.history.push({ action: 'AUTO_LINK_DR', actor: 'system', at: nowIso,
          note: 'Liên kết hồ sơ ' + doc.catalogueCode + ' (' + doc.id
            + ') Đạt sẵn có — chờ vai xác minh nghĩa vụ (' + verifyCodes.join('/') + ').' });
      }
      linked++;
    });
    return linked;
  }

  /* Một bằng chứng đã xác minh dùng lại cho nhiệm vụ tương đương cùng
     nghĩa vụ/đối tượng/hợp đồng trong cùng ngày kích hoạt (vd kiểm tra
     trước cấp PTW cho cùng việc qua các đường ghi nhận khác nhau) —
     giữ phạm vi/tiêu chí, ghi lịch sử tái sử dụng (A5). */
  function reuseVerifiedEvidence(st, nowIso) {
    var n = 0, tasks = st.obligationTasks || [];
    /* Phase 1.1-D scale: index nhiệm vụ VERIFIED theo khóa tương đương một
       lần — trước đây mỗi nhiệm vụ quét toàn bộ danh sách (O(n²), điểm nghẽn
       chính khiến sync quy mô 30/3.000 không hoàn thành trong nhiều phút).
       Nhiệm vụ vừa được tái sử dụng cũng vào index như hành vi quét cũ. */
    function sibKey(x) {
      return [x.obligationId, x.subjectType, x.subjectId, x.contractId || '',
        String(x.triggeredAt || x.dueAt || '').slice(0, 10)].join('|');
    }
    var verifiedByKey = {};
    tasks.forEach(function (x) {
      if (x.state === 'VERIFIED' && x.evidence && x.evidence.recordId
          && !verifiedByKey[sibKey(x)]) verifiedByKey[sibKey(x)] = x;
    });
    var evCtx = evidenceIndex(st);
    tasks.forEach(function (t) {
      if (t.state === 'VERIFIED' || t.lifecycleStatus === 'NOT_APPLICABLE') return;
      var sib = verifiedByKey[sibKey(t)];
      if (sib === t) sib = null;
      if (!sib) return;
      /* Tái sử dụng phải qua lại kiểm phạm vi/tiêu chí/hiệu lực/phiên bản
         tại thời điểm tái sử dụng — bằng chứng hết hạn/sai đối tượng
         không được nhân bản trạng thái VERIFIED. */
      if (!validateEvidenceRecord(st, t, sib.evidence.recordId, nowIso, evCtx).ok) return;
      t.evidence = JSON.parse(JSON.stringify(sib.evidence));
      t.state = 'VERIFIED'; t.verifiedBy = sib.verifiedBy; t.verifiedAt = sib.verifiedAt;
      t.verificationAuthority = sib.verificationAuthority;
      t.history.push({ action: 'EVIDENCE_REUSED', actor: 'system', at: nowIso,
        note: 'Tái sử dụng bằng chứng đã xác minh của nhiệm vụ tương đương ' + sib.id
          + ' (cùng nghĩa vụ/đối tượng/phạm vi/ngày) — không nộp/xác minh lặp.' });
      n++;
    });
    return n;
  }
  function tasksOf(st, contractorId) {
    return (st.obligationTasks || []).filter(function (t) {
      return !contractorId || t.contractorId === contractorId;
    });
  }

  /* ===== Bằng chứng nghĩa vụ: liên kết bản ghi thật (Phase 1.1 A3) =====
     Mã đúng định dạng ≠ hợp lệ: ref phải trỏ tới file/bản ghi/biểu mẫu/
     hồ sơ kiểm tra/Document Register thật trong workspace, đúng phạm
     vi hợp đồng/đối tượng, phiên bản mới nhất còn hiệu lực, người lập
     và người xác minh truy được. Một bằng chứng dùng cho nhiều nghĩa
     vụ tương đương cùng phạm vi + cùng tiêu chí DR (A5). */
  var EVIDENCE_COLLECTIONS = ['documents','attachments','inspections','verificationChecks',
    'audits','ncrs','capas','swms','ptw','criticalControls','trainingRecords',
    'incidents','stopWorks','workPlans','executionAuthorizations','requirements'];
  function findEvidenceRecord(st, ref, ctx) {
    if (ctx && ctx.index) return ctx.index[ref] || null;
    for (var i = 0; i < EVIDENCE_COLLECTIONS.length; i++) {
      var col = EVIDENCE_COLLECTIONS[i];
      var rec = (st[col] || []).find(function (x) { return x.id === ref; });
      if (rec) return { collection: col, record: rec };
    }
    return null;
  }
  function validateEvidenceRecord(st, task, ref, nowIso, ctx) {
    var found = findEvidenceRecord(st, ref, ctx);
    if (!found) return { ok: false, code: 'EVIDENCE_NOT_FOUND',
      error: 'Bằng chứng "' + ref + '" không tồn tại trong workspace — mã đúng định dạng không thay bản ghi thật. '
        + 'Liên kết mã hồ sơ Document Register/file đính kèm/biên bản kiểm tra thật (vd mã hồ sơ Đạt của '
        + ((task.drLinks || []).join('/') || 'nghĩa vụ này') + ').' };
    var rec = found.record, today = todayStr(nowIso);
    /* Phase 1.2 P0-1 Evidence Scope Matrix: hợp đồng/đối tượng/khu vực/
       thời kỳ/tiêu chí — hồ sơ cấp hợp đồng không chứng minh cấp cá nhân. */
    var scopeCheck = evidenceScopeCheck(st, task, rec, found.collection, nowIso);
    if (!scopeCheck.ok) return scopeCheck;
    /* QA Phase 1.2: bản ghi không phải hồ sơ kiểm chứng (attachment trần/
       requirement/kế hoạch/EA) không tự làm bằng chứng chỉ vì tồn tại +
       liệt kê đối tượng — phải khai tiêu chí khớp nghĩa vụ (mã DR thuộc
       drLinks hoặc obligationIds chứa nghĩa vụ). */
    if (['attachments', 'requirements', 'workPlans', 'executionAuthorizations']
        .indexOf(found.collection) >= 0) {
      var recDr2 = rec.catalogueCode || rec.drCode || null;
      var criteriaOk = (recDr2 && (task.drLinks || []).indexOf(recDr2) >= 0)
        || (Array.isArray(rec.obligationIds) && rec.obligationIds.indexOf(task.obligationId) >= 0);
      if (!criteriaOk)
        return { ok: false, code: 'EVIDENCE_CRITERIA_MISMATCH',
          error: 'Bản ghi ' + ref + ' (' + found.collection + ') không khai tiêu chí khớp nghĩa vụ '
            + task.obligationId + ' (mã DR ' + ((task.drLinks || []).join('/') || '—')
            + ') — file/bản ghi trần không thay hồ sơ kiểm chứng đúng tiêu chí.' };
    }
    if (found.collection === 'documents') {
      if ((task.drLinks || []).length && task.drLinks.indexOf(rec.catalogueCode) < 0)
        return { ok: false, code: 'EVIDENCE_DR_MISMATCH',
          error: 'Hồ sơ ' + ref + ' là mục ' + rec.catalogueCode
            + ' — không thuộc Document Register link của nghĩa vụ (' + task.drLinks.join('/') + ').' };
      if (!/dat/.test(norm(rec.status)) || /khong/.test(norm(rec.status)))
        return { ok: false, code: 'EVIDENCE_NOT_ACCEPTED',
          error: 'Hồ sơ ' + ref + ' đang "' + rec.status + '" — chỉ hồ sơ Đạt mới làm bằng chứng nghĩa vụ.' };
      if (rec.expiryDate && rec.expiryDate < today)
        return { ok: false, code: 'EVIDENCE_EXPIRED',
          error: 'Hồ sơ ' + ref + ' đã hết hiệu lực ' + rec.expiryDate + ' — gia hạn/nộp phiên bản mới.' };
      var newer = ctx && ctx.maxDocVersion
        ? (rec.requirementId && (ctx.maxDocVersion[rec.requirementId] || 0) > (rec.version || 1))
        : (st.documents || []).some(function (d) {
            return rec.requirementId && d.requirementId === rec.requirementId && (d.version || 1) > (rec.version || 1)
              && /dat/.test(norm(d.status)) && !/khong/.test(norm(d.status));
          });
      if (newer) return { ok: false, code: 'EVIDENCE_SUPERSEDED',
        error: 'Hồ sơ ' + ref + ' v' + (rec.version || 1)
          + ' đã có phiên bản mới Đạt — liên kết phiên bản hiện hành.' };
    }
    if (rec.expiryDate && found.collection !== 'documents' && rec.expiryDate < today
        && /training|equipment/.test(found.collection))
      return { ok: false, code: 'EVIDENCE_EXPIRED',
        error: 'Bản ghi ' + ref + ' đã hết hiệu lực ' + rec.expiryDate + '.' };
    if (/khong dat|that bai|fail/.test(norm(rec.result || '')) && found.collection === 'inspections')
      return { ok: false, code: 'EVIDENCE_NOT_ACCEPTED',
        error: 'Biên bản kiểm tra ' + ref + ' kết quả Không đạt — không làm bằng chứng tuân thủ.' };
    /* QA red-team Phase 1.1: bản ghi phi-hồ-sơ tồn tại + đúng hợp đồng chưa
       đủ làm bằng chứng — NCR đang mở/SWMS nháp/PTW hết hạn/CC chưa xác minh
       từng nộp được cho nghĩa vụ có DR link. Fail-closed theo trạng thái
       tuân thủ của chính bản ghi; hết hạn áp mọi loại bản ghi có expiryDate. */
    if (found.collection !== 'documents' && rec.expiryDate && rec.expiryDate < today)
      return { ok: false, code: 'EVIDENCE_EXPIRED',
        error: 'Bản ghi ' + ref + ' đã hết hiệu lực ' + rec.expiryDate + ' — không làm bằng chứng tuân thủ hiện hành.' };
    var stNorm = norm(rec.status || '');
    var notAccepted = null;
    if (found.collection === 'swms' && !/da phe duyet/.test(stNorm))
      notAccepted = 'SWMS ' + ref + ' đang "' + (rec.status || 'chưa rõ trạng thái') + '" — chỉ SWMS đã phê duyệt mới làm bằng chứng.';
    else if (found.collection === 'criticalControls' && stNorm !== 'co hieu luc')
      notAccepted = 'Critical Control ' + ref + ' đang "' + (rec.status || 'chưa rõ trạng thái') + '" — chỉ CC Có hiệu lực mới làm bằng chứng.';
    else if (found.collection === 'ptw' && !/da cap|con hieu luc|dang hieu luc/.test(stNorm))
      notAccepted = 'PTW ' + ref + ' đang "' + (rec.status || 'chưa rõ trạng thái') + '" — chỉ PTW đã cấp/còn hiệu lực mới làm bằng chứng.';
    else if ((found.collection === 'ncrs' || found.collection === 'capas'
        || found.collection === 'incidents' || found.collection === 'stopWorks')
        && !/da dong|hoan thanh|da go|closed/.test(stNorm))
      notAccepted = 'Bản ghi ' + ref + ' đang "' + (rec.status || 'chưa rõ trạng thái') + '" — vụ việc còn mở không chứng minh tuân thủ; chỉ bản ghi đã đóng/hoàn thành/đã gỡ mới làm bằng chứng khắc phục.';
    else if ((found.collection === 'inspections' || found.collection === 'audits'
        || found.collection === 'verificationChecks')
        && !/dat|hoan thanh|pass|closed|da dong/.test(norm((rec.result || '') + ' ' + (rec.status || '')))
        || (found.collection === 'inspections' || found.collection === 'audits'
        || found.collection === 'verificationChecks')
        && /khong dat|that bai|fail|chua/.test(norm((rec.result || '') + ' ' + (rec.status || ''))))
      notAccepted = 'Biên bản ' + ref + ' chưa có kết quả Đạt/hoàn thành rõ ràng ("'
        + (rec.result || rec.status || 'chưa ghi') + '") — không mặc định đạt.';
    else if (found.collection === 'trainingRecords'
        && (rec.verificationStatus === 'pending'
          || !/con hieu luc|sap het han|da hoan thanh/.test(stNorm)))
      notAccepted = 'Hồ sơ đào tạo ' + ref + ' đang "' + (rec.status || 'chưa rõ trạng thái')
        + '" — chỉ đào tạo còn hiệu lực/đã xác minh mới làm bằng chứng.';
    if (notAccepted) return { ok: false, code: 'EVIDENCE_NOT_ACCEPTED', error: notAccepted };
    return { ok: true, collection: found.collection, record: rec };
  }
  function submitTaskEvidence(st, taskId, evidenceRef, actor, opts) {
    opts = opts || {};
    actor = actor || st.currentRole || 'A1';
    if (Engine.actorRoleCode(actor) === 'GUEST' || actor === 'GUEST')
      return { ok: false, error: 'Khách xem (GUEST) chỉ đọc — không nộp bằng chứng nghĩa vụ.' };
    var t = tasksOf(st).find(function (x) { return x.id === taskId; });
    if (!t) return { ok: false, error: 'Không tìm thấy nhiệm vụ nghĩa vụ ' + taskId };
    var ref = String(evidenceRef || '').trim();
    var v = validateEvidenceRecord(st, t, ref, opts.now);
    if (!v.ok) return v;
    var r = Engine.submitEvidence(t, { ref: Engine.evidenceStructured(ref) ? ref : ref + '-EV1',
      recordId: v.record.id,
      recordType: v.collection, drCode: v.record.catalogueCode || null,
      version: v.record.version != null ? v.record.version : null,
      expiryDate: v.record.expiryDate || null,
      note: opts.note || '' }, actor, opts.now);
    if (r.ok && Array.isArray(st.auditLog)) st.auditLog.push({ ts: new Date().toISOString(), actor: actor,
      action: 'obligation-evidence-submitted',
      detail: t.id + ' · bằng chứng ' + ref + ' (' + v.collection + ')' });
    return r.ok ? { ok: true, task: t } : { ok: false, code: r.code, error: r.reason };
  }
  function verifyTaskEvidence(st, taskId, decision, actor, opts) {
    opts = opts || {};
    actor = actor || st.currentRole || 'A1';
    if (Engine.actorRoleCode(actor) === 'GUEST' || actor === 'GUEST')
      return { ok: false, error: 'Khách xem (GUEST) chỉ đọc — không xác minh nghĩa vụ.' };
    var t = tasksOf(st).find(function (x) { return x.id === taskId; });
    if (!t) return { ok: false, error: 'Không tìm thấy nhiệm vụ nghĩa vụ ' + taskId };
    /* Bằng chứng phải vẫn còn hiệu lực/đúng phạm vi tại thời điểm xác minh. */
    if (decision === 'approve' && t.evidence && t.evidence.recordId) {
      var v = validateEvidenceRecord(st, t, t.evidence.recordId, opts.now);
      if (!v.ok) return v;
      if (!Engine.evidenceStructured(t.evidence.ref || ''))
        t.evidence.ref = (t.evidence.ref || t.evidence.recordId) + '-EV1';
    }
    var r = Engine.verifyTask(t, decision, actor, opts.now, opts.note);
    if (r.ok && Array.isArray(st.auditLog)) st.auditLog.push({ ts: new Date().toISOString(), actor: actor,
      action: 'obligation-task-' + decision, detail: t.id + (t.verificationAuthority ? ' · ' + t.verificationAuthority : '') });
    return r.ok ? { ok: true, task: t } : { ok: false, code: r.code, error: r.reason };
  }

  /* ===== Cổng nghĩa vụ tại điểm quyết định (Phase 1.1 A1/A2) =====
     Đồng bộ nhiệm vụ theo sự kiện hiện có NGAY tại cổng rồi đánh giá 7
     trạng thái theo phạm vi. Tại cổng PTW_ISSUE, yêu cầu PTW đang xét
     là sự kiện PTW_REQUESTED thật (producer tại cổng) — sinh nhiệm vụ
     kiểm tra trước cấp, chặn đúng bước này; EA/WORK_START không bị
     nghĩa vụ PTW_REQUESTED chặn (không vòng lặp, không phê duyệt trùng). */
  function obligationGateEvaluate(st, action, contractId, now, scope) {
    scope = scope || {};
    /* Present Mode fixture tách biệt: không sinh nhiệm vụ/áp cổng nghĩa
       vụ vào fixture trình diễn (workspace thật mới là nguồn vận hành). */
    if (!st || st.scale === 'fixture' || (st.mode && st.mode !== 'workspace')) {
      var byState0 = {}; Engine.GATE_STATES.forEach(function (k) { byState0[k] = []; });
      return { action: action, entries: [], byState: byState0, blockers: [], fixture: true };
    }
    var nowIso = now || new Date().toISOString();
    var extraEvents = [];
    /* Phase 1.2: _skipSync (refresh hiệu lực EA/PTW đã cấp) không sync
       toàn bộ và không sinh lại sự kiện PTW_REQUESTED — kiểm cổng trên
       nhiệm vụ hiện có; sync đầy đủ chỉ tại điểm quyết định cấp mới. */
    if (!scope._skipSync && action === 'PTW_ISSUE'
        && (scope.workPlanId || scope.zone || scope.swmsId)) {
      var reqKey = scope.workPlanId
        || ('REQ-' + contractId + '-' + (scope.zone || '') + '-' + (scope.swmsId || ''));
      extraEvents.push({ id: 'PTWREQ-' + reqKey, type: 'PTW_REQUESTED',
        occurredAt: nowIso, precision: 'datetime',
        subjectId: scope.workPlanId || null, subjectType: 'workPackage',
        contractId: contractId || null });
    }
    if (!scope._skipSync)
      syncObligationTasks(st, { now: nowIso, extraEvents: extraEvents });
    var ctx = scope._context || buildContext(st);
    if (extraEvents.length) ctx = Object.assign({}, ctx,
      { events: (ctx.events || []).concat(extraEvents) });
    var evalScope = { contractId: contractId || null,
      workPlanId: scope.workPlanId || null,
      workerIds: scope.workerIds, equipmentIds: scope.equipmentIds,
      zone: scope.zone || null, _tasksByOblSubject: scope._tasksByOblSubject || null };
    return Engine.evaluateGate(Library, ctx, st.obligationTasks || [], action, evalScope, nowIso);
  }
  function obligationGateBlockers(st, action, contractId, now, scope) {
    var ev = obligationGateEvaluate(st, action, contractId, now, scope);
    return ev.blockers.map(function (e) {
      if (e.task) { e.task.gateState = e.state; e.task.gateReason = e.reason; return e.task; }
      return { id: e.obligationId + '@' + e.subjectType + ':' + e.subjectId,
        obligationId: e.obligationId, title: e.title, subjectType: e.subjectType,
        subjectId: e.subjectId, contractId: e.contractId, state: e.state,
        gateState: e.state, gateReason: e.reason, synthetic: true,
        authorityPending: e.authorityPending, pendingRef: e.pendingRef };
    });
  }
  function obligationGateReasons(st, action, contractId, now, scope) {
    return obligationGateBlockers(st, action, contractId, now, scope).map(function (t) {
      return 'Nghĩa vụ chặn cổng ' + action + ' chưa tuân thủ [' + (t.gateState || t.state) + ']: '
        + t.id + (t.title ? ' · ' + t.title : '')
        + (t.dueAt ? ' (hạn ' + String(t.dueAt).slice(0, 10) + ')' : '')
        + ' — ' + (t.gateReason || 'nộp bằng chứng liên kết bản ghi thật và xác minh đúng thẩm quyền nghĩa vụ trước khi qua cổng.');
    });
  }

  /* ===== Daily Command Center — 9 câu ===== */
  function isOpenStatus(s) { return !/da dong|hoan thanh|closed|da go|het han/.test(norm(s)); }
  function dailyCommand(st, W, now) {
    var today = todayStr(now), tomorrow = addDays(today, 1);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var contracts = (st.contracts || []).filter(function (c) { return !c.archived; });
    /* Phase 1.2 P0-2: tính lại hiệu lực EA/PTW khi mở Daily (điều kiện có
       thể đã đổi/hết hạn từ lần ghi cuối) — cảnh báo P1 vào Priority. */
    var validity = (W && W.refreshOperationalEligibility)
      ? W.refreshOperationalEligibility(st, { now: nowIso, skipSync: true })
      : { alerts: [] };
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
    /* Phase 1.1-D scale: eligibility tính một lần/hợp đồng cho cả Daily
       (trước đây ineligible + eligibilityOverview tính lại toàn bộ). */
    var eligCache = {};
    function eligOf(c) {
      if (!W) return null;
      if (!(c.id in eligCache)) eligCache[c.id] = W.operatingEligibility(st, c, nowIso);
      return eligCache[c.id];
    }
    var ineligible = contracts.map(function (c) {
      var e = eligOf(c);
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
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations&task=' + encodeURIComponent(t.id) };
    })).concat(sum.overdueUnsubmittedTaskIds.map(function (id) {
      var t = taskById[id];
      return { label: 'Nghĩa vụ quá hạn: ' + t.title, sub: 'Hạn ' + dateOf(t.dueAt) + ' · ' + (t.contractId || ''),
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations&task=' + encodeURIComponent(t.id) };
    }));
    var owners = tasks.filter(function (t) {
      var s = Engine.taskStatus(t, nowIso);
      return s === 'OVERDUE' || s === 'DUE' || s === 'DUE_SOON' || t.state === 'SUBMITTED';
    }).map(function (t) {
      return { label: t.title,
        sub: 'Thực hiện: ' + (t.roles.perform || '—') + ' · Xác minh: ' + (t.roles.verify || '—')
          + ' · Hạn ' + (dateOf(t.dueAt) || 'theo sự kiện')
          + (t.authorityPending ? ' · PENDING APPROVAL ' + (t.pendingRef || '') : ''),
        href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations&task=' + encodeURIComponent(t.id) };
    }).concat((st.ncrs || []).filter(function (n) { return isOpenStatus(n.status); }).map(function (n) {
      return { label: 'NCR ' + n.id + ': ' + (n.title || ''),
        sub: 'Phụ trách: ' + (n.owner || n.assignee || 'chưa ghi') + ' · Hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi'),
        href: '#/ws-ops?coll=ncrs&id=' + encodeURIComponent(n.id) + '&contract=' + encodeURIComponent(n.contractId || '') };
    }));
    var tomorrowItems = (st.workPlans || []).filter(function (w) {
      return dateOf(w.plannedStartDate) === tomorrow;
    }).map(function (w) {
      return { label: 'Việc bắt đầu ngày mai: ' + w.id + ' · ' + w.name,
        sub: (w.zone || '') + ' · ' + w.contractId, href: '#/ws-register?contract=' + encodeURIComponent(w.contractId) };
    }).concat(tasks.filter(function (t) { return dateOf(t.dueAt) === tomorrow && t.state !== 'VERIFIED'; })
      .map(function (t) {
        return { label: 'Nghĩa vụ tới hạn ngày mai: ' + t.title, sub: t.contractId || '',
          href: '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '') + '&tab=obligations&task=' + encodeURIComponent(t.id) };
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
            (p.zone || '') + ' · ' + p.contractId, '#/ws-ops?coll=ptw&id=' + encodeURIComponent(p.id) + '&contract=' + encodeURIComponent(p.contractId || ''));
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
            (s.zone || '') + ' · ' + (s.conflict || s.control || ''), '#/ws-ops?coll=simops&id=' + encodeURIComponent(s.id));
        }) },
      { n: 5, q: 'Critical Control nào chưa xác minh?',
        count: ccUnverified.length, alert: ccUnverified.length > 0,
        headline: ccUnverified.length ? ccUnverified.length + ' CC chưa Có hiệu lực (chặn việc trong phạm vi)'
          : ((st.criticalControls || []).length
            ? 'Mọi CC đã đăng ký (' + (st.criticalControls || []).length + ') đều Có hiệu lực'
            : 'UNKNOWN — chưa đăng ký Critical Control nào, chưa có dữ liệu để kết luận an toàn'),
        items: ccUnverified.map(function (x) {
          return item(x.id + ' · ' + (x.name || x.title || '') + ' — ' + x.status,
            (x.zone || '') + ' · ' + x.contractId, '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || ''));
        }) },
      { n: 6, q: 'Việc nào đang đình chỉ, vì sao?',
        count: suspensions.length, alert: suspensions.length > 0,
        headline: suspensions.length ? suspensions.length + ' đình chỉ/Stop Work đang mở' : 'Không có đình chỉ đang mở',
        items: suspensions.map(function (s) {
          return item(s.id + ' — ' + s.status, (s.zone ? s.zone + ' · ' : '') + s.reason, '#/ws-ops?coll=stopWorks&id=' + encodeURIComponent(s.id) + '&contract=' + encodeURIComponent(s.contractId || ''));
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
    /* ===== Phase 1.1 B1: model 5 lớp Daily Command =====
       Phân biệt đăng ký vs đang hoạt động; thiếu dữ liệu = UNKNOWN,
       không mặc định an toàn. Mọi cảnh báo mang href tới đúng bản ghi. */
    var registeredContractors = (st.contractors || []).filter(function (c) { return !c.archived; });
    var contractById2 = {}; contracts.forEach(function (c) { contractById2[c.id] = c; });
    var tasksByContract = {};
    tasks.forEach(function (t) {
      (tasksByContract[t.contractId] = tasksByContract[t.contractId] || []).push(t);
    });
    var eligRows = contracts.map(function (c) {
      var e = eligOf(c);
      var ctasks = tasksByContract[c.id] || [];
      var csum = Engine.summarize(ctasks, nowIso);
      return { contract: c, contractorName: nameOf(c.contractorId), eligibility: e,
        stageGate: W ? W.effectiveStageGateState(st, c, nowIso) : c.stageGateState,
        lifecycle: W ? W.effectiveLifecycleState(st, c, nowIso) : c.lifecycleState,
        overdue: csum.overdueTaskIds.length, blocking: csum.blockingNow.length,
        href: '#/ws-contractors?c=' + encodeURIComponent(c.contractorId) + '&tab=command360' };
    });
    var activeContractIds = {};
    workToday.forEach(function (w) { activeContractIds[w.contractId] = true; });
    ptwOpen.forEach(function (p) { activeContractIds[p.contractId] = true; });
    activeWorkers.forEach(function (w) { if (w.contractId) activeContractIds[w.contractId] = true; });
    var activeContractorIds = {};
    contracts.forEach(function (c) { if (activeContractIds[c.id]) activeContractorIds[c.contractorId] = true; });
    var plannedWorkers = contracts.reduce(function (a, c) { return a + (Number(c.plannedWorkers) || 0); }, 0);
    var plannedEquipment = contracts.reduce(function (a, c) { return a + (Number(c.plannedEquipment) || 0); }, 0);
    var hoursToday = (st.workHoursRecords || []).filter(function (r) {
      return dateOf(r.workDate || r.date) === today;
    });
    var presentIds = {};
    hoursToday.forEach(function (r) { if (r.workerId) presentIds[r.workerId] = true; });
    var presentKnown = hoursToday.length > 0;
    var equipmentAll = (st.equipment || []);
    var equipmentInUse = equipmentAll.filter(function (e) {
      return /dang su dung/.test(norm(e.status));
    });
    var ptwAll = (st.ptw || []);
    var ptwValid = ptwOpen.filter(function (p) {
      var exp = dateOf(p.expiryDate || p.expiry || p.validUntil);
      return exp && exp >= today;
    });
    var ptwUnknownValidity = ptwOpen.filter(function (p) {
      return !dateOf(p.expiryDate || p.expiry || p.validUntil);
    });
    var overview = {
      registeredContractors: registeredContractors.length,
      activeContractors: Object.keys(activeContractorIds).length,
      registeredContracts: contracts.length,
      activeContracts: Object.keys(activeContractIds).filter(function (id) { return contractById2[id]; }).length,
      plannedWorkers: plannedWorkers || null,
      declaredWorkers: activeWorkers.length,
      registeredWorkers: (st.workers || []).length,
      presentToday: presentKnown ? Object.keys(presentIds).length : null,
      presentKnown: presentKnown,
      plannedEquipment: plannedEquipment || null,
      registeredEquipment: equipmentAll.length,
      equipmentInUse: equipmentInUse.length,
      workToday: workToday.length,
      ptwRecorded: ptwAll.length, ptwOpen: ptwOpen.length,
      ptwValid: ptwValid.length, ptwUnknownValidity: ptwUnknownValidity.length,
      /* Một định nghĩa quá hạn dùng chung (Engine.isOverdue): kể cả
         SUBMITTED chờ xác minh; thành phần ghi rõ bên dưới. */
      overduePastDueTotal: sum.overdueTaskIds.length,
      overdueUnsubmitted: sum.overdueUnsubmittedTaskIds.length,
      overdueSubmitted: sum.overdueSubmittedTaskIds.length,
      ccRegistered: (st.criticalControls || []).length,
      ccUnverified: ccUnverified.length,
      unknowns: []
    };
    if (!presentKnown) overview.unknowns.push('Nhân lực có mặt thực tế hôm nay: UNKNOWN — chưa cập nhật giờ công/điểm danh hôm nay');
    if (!overview.ccRegistered) overview.unknowns.push('Critical Control: UNKNOWN — chưa đăng ký CC nào');
    if (ptwUnknownValidity.length) overview.unknowns.push(ptwUnknownValidity.length + ' PTW đang mở chưa ghi hạn hiệu lực: UNKNOWN');
    if (!plannedWorkers) overview.unknowns.push('Nhân lực kế hoạch: UNKNOWN — hợp đồng chưa khai plannedWorkers');

    function oblHref(t) {
      return '#/ws-contractors?c=' + encodeURIComponent(t.contractorId || '')
        + '&tab=obligations&task=' + encodeURIComponent(t.id);
    }
    var priority = [];
    (validity.alerts || []).forEach(function (a) {
      priority.push({ severity: 1, kind: 'VALIDITY_LOST',
        label: a.label + ' — P1 mất hiệu lực hiện tại',
        sub: a.requiredAction + ((a.reasons || []).length
          ? ' Lý do: ' + a.reasons.slice(0, 2).join(' | ') : ''),
        href: a.workPlanId
          ? '#/ws-register?contract=' + encodeURIComponent(a.contractId || '')
          : '#/ws-ops?coll=ptw&id=' + encodeURIComponent(a.authorizationId || '') });
    });
    suspensions.forEach(function (s) {
      priority.push({ severity: 1, kind: 'STOP_WORK', label: 'Đình chỉ/Stop Work ' + s.id + ' — ' + s.status,
        sub: (s.zone ? s.zone + ' · ' : '') + s.reason,
        href: '#/ws-ops?coll=stopWorks&id=' + encodeURIComponent(s.id) + '&contract=' + encodeURIComponent(s.contractId || '') });
    });
    eligRows.filter(function (r) { return r.eligibility && r.eligibility.downgrade; }).forEach(function (r) {
      priority.push({ severity: 1, kind: 'ELIGIBILITY',
        label: r.contract.id + ' · ' + r.contractorName + ' — ' + r.eligibility.status,
        sub: r.eligibility.reason, href: r.href });
    });
    tasks.filter(function (t) { return Engine.isOverdue(t, nowIso); })
      .sort(function (a, b) { return String(a.dueAt).localeCompare(String(b.dueAt)); })
      .forEach(function (t) {
        priority.push({ severity: (t.blocking && (t.blocking.blocks || []).length) ? 1 : 2,
          kind: 'OVERDUE', label: 'Nghĩa vụ quá hạn: ' + t.title,
          sub: 'Hạn ' + dateOf(t.dueAt) + ' · ' + (t.contractId || '') + ' · Thực hiện: '
            + (t.roles.perform || '—') + ' · Xác minh: ' + (t.roles.verify || '—'),
          href: oblHref(t) });
      });
    ccUnverified.forEach(function (x) {
      priority.push({ severity: 2, kind: 'CC', label: 'CC chưa Có hiệu lực: ' + x.id + ' · ' + (x.name || x.title || ''),
        sub: x.status + ' · ' + (x.zone || '') + ' · ' + x.contractId,
        href: '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || '') });
    });
    simopsOpen.forEach(function (s) {
      priority.push({ severity: 2, kind: 'SIMOPS', label: 'SIMOPS chưa đóng: ' + s.id + ' · ' + s.title,
        sub: s.status + ' · ' + (s.zone || '') + ' · ' + (s.conflict || s.control || ''),
        href: '#/ws-ops?coll=simops&id=' + encodeURIComponent(s.id) });
    });
    docsWaiting.forEach(function (d) {
      priority.push({ severity: 3, kind: 'DOC', label: 'Hồ sơ chờ kiểm tra: ' + d.id + ' (' + (d.catalogueCode || '') + ')',
        sub: d.status + ' · ' + (d.contractId || ''),
        href: '#/ws-register?contract=' + encodeURIComponent(d.contractId || '') + '&req=' + encodeURIComponent(d.requirementId || '') });
    });
    (st.ncrs || []).filter(function (n) { return isOpenStatus(n.status); }).forEach(function (n) {
      var od = dateOf(n.dueDate || n.date) && dateOf(n.dueDate || n.date) < today;
      priority.push({ severity: od ? 2 : 3, kind: 'NCR',
        label: 'NCR ' + n.id + ': ' + (n.title || '') + (od ? ' (quá hạn)' : ''),
        sub: 'Phụ trách: ' + (n.owner || n.assignee || 'chưa ghi — UNKNOWN') + ' · Hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi — UNKNOWN'),
        href: '#/ws-ops?coll=ncrs&id=' + encodeURIComponent(n.id) + '&contract=' + encodeURIComponent(n.contractId || '') });
    });
    /* Thứ tự trong cùng mức: Stop Work/Critical Control không bị gộp
       mất sau cảnh báo khác — đình chỉ đang mở đứng đầu P1. */
    var kindRank = { STOP_WORK: 0, VALIDITY_LOST: 1, ELIGIBILITY: 2, CC: 3,
      OBLIGATION: 4, SIMOPS: 5, NCR: 6, DOC: 7 };
    priority.sort(function (a, b) {
      return (a.severity - b.severity)
        || ((kindRank[a.kind] != null ? kindRank[a.kind] : 9)
          - (kindRank[b.kind] != null ? kindRank[b.kind] : 9));
    });

    var role = st.currentRole || 'A1';
    var myWork = tasks.filter(function (t) {
      if (t.state === 'VERIFIED') return false;
      var s = Engine.taskStatus(t, nowIso);
      if (['OVERDUE', 'DUE', 'DUE_SOON', 'SUBMITTED'].indexOf(s) < 0) return false;
      return (t.verifyRoleCodes || []).indexOf(role) >= 0
        || (t.performRoleCodes || []).indexOf(role) >= 0;
    }).map(function (t) {
      return { label: t.title, sub: Engine.taskStatus(t, nowIso) + ' · Hạn ' + (dateOf(t.dueAt) || 'theo sự kiện')
        + ' · vai ' + role, href: oblHref(t) };
    });
    var lookahead = tomorrowItems.slice();
    (st.workPlans || []).filter(function (w) {
      var s = dateOf(w.plannedStartDate);
      return s && s > tomorrow && s <= addDays(today, 7);
    }).forEach(function (w) {
      lookahead.push({ label: 'Việc bắt đầu ' + dateOf(w.plannedStartDate) + ': ' + w.id + ' · ' + w.name,
        sub: (w.zone || '') + ' · ' + w.contractId,
        href: '#/ws-register?contract=' + encodeURIComponent(w.contractId) });
    });
    tasks.filter(function (t) {
      var d = dateOf(t.dueAt);
      return d && d > tomorrow && d <= addDays(today, 7) && t.state !== 'VERIFIED';
    }).forEach(function (t) {
      lookahead.push({ label: 'Nghĩa vụ tới hạn ' + dateOf(t.dueAt) + ': ' + t.title,
        sub: t.contractId || '', href: oblHref(t) });
    });


    /* ===== Phase 1.2 P1: MANAGEMENT BY EXCEPTION =====
       Nhóm ngoại lệ theo nhà thầu/khu vực/nghĩa vụ/rủi ro/người phụ trách;
       hiển thị số đối tượng + công việc bị ảnh hưởng + hành động quản lý;
       drill-down mọi bản ghi nguồn. Critical Control/Stop Work nhóm riêng
       không gộp mất; không mọi quá hạn thành P1; tách ngay/hôm nay/
       tuần này/theo dõi. */
    var workByContractZone = {};
    (st.workPlans || []).forEach(function (w) {
      var k = w.contractId + '|' + (w.zone || '');
      workByContractZone[k] = (workByContractZone[k] || 0) + 1;
    });
    function affectedWork(contractId, zone) {
      if (!contractId) return 0;
      if (zone && workByContractZone[contractId + '|' + zone])
        return workByContractZone[contractId + '|' + zone];
      return (st.workPlans || []).filter(function (w) {
        return w.contractId === contractId;
      }).length;
    }
    var groupMap = {};
    function addGroup(kind, label, horizon, severity, meta, item) {
      var key = [kind, meta.contractorId || '', meta.zone || '',
        meta.domain || '', meta.owner || ''].join('|');
      var g = groupMap[key] || (groupMap[key] = { key: key, kind: kind,
        label: label, horizon: horizon, severity: severity,
        contractorId: meta.contractorId || null,
        contractorName: meta.contractorId ? nameOf(meta.contractorId) : null,
        contractId: meta.contractId || null, zone: meta.zone || null,
        obligationDomain: meta.domain || null, risk: meta.risk || null,
        owner: meta.owner || null, managementAction: meta.action,
        count: 0, subjects: {}, affectedWork: 0, items: [] });
      g.count++;
      if (meta.subjectId) g.subjects[meta.subjectId] = true;
      g.affectedWork = Math.max(g.affectedWork,
        affectedWork(meta.contractId, meta.zone));
      g.items.push(item);
      return g;
    }
    (validity.alerts || []).forEach(function (a) {
      var ct = contractById2[a.contractId] || {};
      addGroup('VALIDITY_LOST', 'EA/PTW mất hiệu lực hiện tại', 'now', 1,
        { contractorId: ct.contractorId, contractId: a.contractId, zone: a.zone,
          subjectId: a.workPlanId || a.authorizationId, risk: 'life-critical',
          owner: 'A1/A2/A4', action: a.requiredAction },
        { label: a.label, sub: (a.reasons || []).slice(0, 2).join(' | '),
          href: '#/ws-register?contract=' + encodeURIComponent(a.contractId || '') });
    });
    suspensions.forEach(function (x) {
      var ct = contractById2[x.contractId] || {};
      addGroup('STOP_WORK', 'Stop Work / đình chỉ đang mở', 'now', 1,
        { contractorId: ct.contractorId, contractId: x.contractId, zone: x.zone,
          subjectId: x.id, risk: 'life-critical', owner: 'A1',
          action: 'Giữ dừng phạm vi, khắc phục + xác minh, gỡ đúng thẩm quyền (A1/ủy quyền).' },
        { label: x.id + ' — ' + x.status, sub: x.reason,
          href: '#/ws-ops?coll=stopWorks&id=' + encodeURIComponent(x.id)
            + '&contract=' + encodeURIComponent(x.contractId || '') });
    });
    ccUnverified.forEach(function (x) {
      var ct = contractById2[x.contractId] || {};
      var blocking = W && W.isCcBlocking ? W.isCcBlocking(x) : false;
      addGroup('CRITICAL_CONTROL', 'Critical Control chưa Có hiệu lực',
        blocking ? 'now' : 'today', blocking ? 1 : 2,
        { contractorId: ct.contractorId || x.contractorId, contractId: x.contractId,
          zone: x.zone, subjectId: x.id, risk: 'life-critical', owner: 'A4/B-khu vực',
          action: blocking
            ? 'Đưa việc liên quan về trạng thái an toàn, khôi phục/thay thế CC + xác minh bằng chứng.'
            : 'Xác minh CC kèm mã bằng chứng trước khi bắt đầu việc trong phạm vi.' },
        { label: x.id + ' · ' + (x.name || x.title || '') + ' — ' + x.status,
          sub: (x.zone || '') + ' · ' + x.contractId,
          href: '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id)
            + '&contract=' + encodeURIComponent(x.contractId || '') });
    });
    eligRows.filter(function (r) {
      return r.eligibility && r.eligibility.downgrade;
    }).forEach(function (r) {
      addGroup('ELIGIBILITY', 'Nhà thầu/hợp đồng bị hạ cấp eligibility', 'today', 1,
        { contractorId: r.contract.contractorId, contractId: r.contract.id,
          zone: r.contract.zone, subjectId: r.contract.id, risk: 'high',
          owner: 'A1/A2', action: 'Quyết định phạm vi được phép/hạn chế huy động theo nguyên nhân hạ cấp.' },
        { label: r.contract.id + ' · ' + r.contractorName + ' — ' + r.eligibility.status,
          sub: r.eligibility.reason, href: r.href });
    });
    tasks.filter(function (t) { return Engine.isOverdue(t, nowIso); })
      .forEach(function (t) {
        var blocking = !!(t.blocking && (t.blocking.blocks || []).length);
        addGroup('OVERDUE_OBLIGATION',
          blocking ? 'Nghĩa vụ quá hạn chặn cổng' : 'Nghĩa vụ quá hạn',
          blocking ? 'today' : 'week', blocking ? 1 : 3,
          { contractorId: t.contractorId, contractId: t.contractId,
            domain: t.domain, subjectId: t.subjectId,
            risk: blocking ? 'high' : 'medium',
            owner: (t.roles && t.roles.perform) || null,
            action: blocking
              ? 'Nộp bằng chứng đúng đối tượng + xác minh trước cổng việc liên quan.'
              : 'Đôn đốc nộp/xác minh trong tuần; leo thang theo thang escalation của nghĩa vụ.' },
          { label: t.title + (t.state === 'SUBMITTED' ? ' (chờ xác minh)' : ''),
            sub: 'Hạn ' + dateOf(t.dueAt) + ' · ' + t.subjectType + ' ' + t.subjectId
              + ' · Thực hiện: ' + ((t.roles && t.roles.perform) || '—'),
            href: oblHref(t) });
      });
    simopsOpen.forEach(function (x) {
      addGroup('SIMOPS', 'SIMOPS chưa đóng', 'today', 2,
        { zone: x.zone, subjectId: x.id, risk: 'high', owner: 'A4',
          action: 'Ban thi công điều phối tách biệt/dời việc; Ban HSSE quản trị điều kiện an toàn.' },
        { label: x.id + ' · ' + x.title + ' — ' + x.status,
          sub: (x.zone || '') + ' · ' + (x.conflict || x.control || ''),
          href: '#/ws-ops?coll=simops&id=' + encodeURIComponent(x.id) });
    });
    docsWaiting.forEach(function (d) {
      var ct = contractById2[d.contractId] || {};
      addGroup('DOC_WAITING', 'Hồ sơ chờ kiểm tra', 'week', 3,
        { contractorId: ct.contractorId, contractId: d.contractId,
          subjectId: d.id, risk: 'medium', owner: d.reviewer || 'Vai kiểm tra hồ sơ',
          action: 'Kiểm tra/kết luận hồ sơ theo vai thẩm quyền của mục Document Register.' },
        { label: d.id + ' (' + (d.catalogueCode || '') + ') — ' + d.status,
          sub: d.contractId,
          href: '#/ws-register?contract=' + encodeURIComponent(d.contractId || '')
            + '&req=' + encodeURIComponent(d.requirementId || '') });
    });
    (st.ncrs || []).filter(function (n) { return isOpenStatus(n.status); })
      .forEach(function (n) {
        var ct = contractById2[n.contractId] || {};
        var od = dateOf(n.dueDate || n.date) && dateOf(n.dueDate || n.date) < today;
        addGroup('NCR', 'NCR đang mở', od ? 'today' : 'watch', od ? 2 : 3,
          { contractorId: ct.contractorId, contractId: n.contractId, zone: n.zone,
            subjectId: n.id, risk: 'medium', owner: n.owner || n.assignee || null,
            action: 'Khắc phục + CAPA đúng hạn; quá hạn leo thang A2/A1.' },
          { label: 'NCR ' + n.id + ': ' + (n.title || ''),
            sub: 'Phụ trách: ' + (n.owner || n.assignee || 'chưa ghi — UNKNOWN')
              + ' · Hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi — UNKNOWN'),
            href: '#/ws-ops?coll=ncrs&id=' + encodeURIComponent(n.id)
              + '&contract=' + encodeURIComponent(n.contractId || '') });
      });
    var horizonRank = { now: 0, today: 1, week: 2, watch: 3 };
    var exceptionGroups = Object.keys(groupMap).map(function (k) {
      var g = groupMap[k];
      g.affectedSubjects = Object.keys(g.subjects).length;
      delete g.subjects;
      return g;
    }).sort(function (a, b) {
      return (horizonRank[a.horizon] - horizonRank[b.horizon])
        || (a.severity - b.severity) || (b.count - a.count);
    });

    return { today: today, tomorrow: tomorrow, questions: questions,
      exceptionGroups: exceptionGroups, validityAlerts: validity.alerts || [],
      obligationSummary: sum, contracts: contracts.length,
      activeWorkers: activeWorkers.length, equipment: equipmentAll.length,
      overview: overview, priority: priority, eligibilityOverview: eligRows,
      highRisk: highRisk, simopsOpen: simopsOpen, ccUnverified: ccUnverified,
      suspensions: suspensions, lookahead: lookahead, myWork: myWork, role: role };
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
    if (W && W.refreshOperationalEligibility) {
      try { W.refreshOperationalEligibility(st, { now: nowIso, skipSync: true }); } catch (e) {}
    }
    var eaList = (st.executionAuthorizations || []).filter(inScope);
    /* QA Phase 1.2: chỉ EA đang mở mới tính hiệu lực — EA đã đóng/hạ
       trạng thái với currentValidity chế tác không là quyền bắt đầu việc. */
    var eaOpen = eaList.filter(function (a) {
      return norm(a.status || '') === 'da cho phep bat dau';
    });
    var eaValid = eaOpen.filter(function (a) {
      return a.currentValidity && a.currentValidity.valid === true;
    });
    var eaInvalid = eaOpen.filter(function (a) {
      return a.currentValidity && a.currentValidity.valid === false;
    });
    var ptwList = (st.ptw || []).filter(inScope);
    var ptwOpenList = ptwList.filter(function (x) { return isOpenStatus(x.status); });
    var ccList = (st.criticalControls || []).filter(inScope);
    var ccEffective = ccList.filter(function (x) {
      return W && W.canonicalCcStatus
        ? W.canonicalCcStatus(x.status) === 'Có hiệu lực' && !x.supersededBy
        : norm(x.status) === 'co hieu luc';
    });
    var plannedWorkersTotal = contracts.reduce(function (a, x) {
      return a + (Number(x.plannedWorkers) || 0);
    }, 0);
    var hseActual = workers.filter(function (w) {
      return /hse|an toan/.test(norm([w.role, w.position].join(' ')));
    }).length;
    var supActual = workers.filter(function (w) {
      return /giam sat|supervisor/.test(norm([w.role, w.position].join(' ')));
    }).length;
    /* Định biên theo phạm vi: tham số tham chiếu 1:50 HSSE / 1:10 giám
       sát (PENDING APPROVAL — chưa phải định mức); thiếu kế hoạch nhân
       lực thì nhu cầu UNKNOWN, không bịa số. */
    var staffing = plannedWorkersTotal ? {
      basis: 'plannedWorkers=' + plannedWorkersTotal + ' (phạm vi hợp đồng của nhà thầu)',
      required: Math.ceil(plannedWorkersTotal / 50), actual: hseActual,
      gap: Math.ceil(plannedWorkersTotal / 50) - hseActual,
      supervisorRequired: Math.ceil(plannedWorkersTotal / 10),
      supervisorActual: supActual,
      supervisorGap: Math.ceil(plannedWorkersTotal / 10) - supActual,
      status: 'PENDING APPROVAL — tham số cấu hình tham chiếu, chưa phải định mức'
    } : { basis: 'UNKNOWN — hợp đồng chưa khai plannedWorkers',
      required: null, actual: hseActual, gap: null,
      supervisorRequired: null, supervisorActual: supActual, supervisorGap: null,
      status: 'UNKNOWN nhu cầu; tham số 1:50/1:10 PENDING APPROVAL' };
    var mobWorkersEligible = 0, mobWorkersTotal = 0;
    contracts.forEach(function (ct) {
      var mob = W ? W.mobilizationSummary(st, ct.id, nowIso) : null;
      if (mob) { mobWorkersEligible += mob.workers.eligible; mobWorkersTotal += mob.workers.total; }
    });
    var statusSplit = {
      legalEntity: { label: (W ? W.effectiveContractorStatus(st, c, nowIso) : c.status) || 'UNKNOWN' },
      contract: { label: contracts.length ? contracts.map(function (ct) {
          return ct.id + ': ' + (W ? W.effectiveLifecycleState(st, ct, nowIso) : ct.lifecycleState)
            + ' · Stage-Gate ' + (W ? W.effectiveStageGateState(st, ct, nowIso) : ct.stageGateState);
        }).join(' | ') : 'Chưa có hợp đồng' },
      mobilization: { label: mobWorkersTotal
        ? 'Lao động đủ điều kiện huy động ' + mobWorkersEligible + '/' + mobWorkersTotal
        : 'UNKNOWN — chưa có lao động huy động được kiểm chứng' },
      workStartRight: { label: eaValid.length
        ? 'Có EA hiệu lực cho phạm vi: ' + eaValid.map(function (a) {
            return a.workPlanId + ' (' + a.id + ')';
          }).join(', ') + ' — chỉ phạm vi EA đó, không phải quyền làm việc chung'
        : (eaInvalid.length
          ? 'EA đã cấp nhưng mất hiệu lực hiện tại: ' + eaInvalid.map(function (a) {
              return a.workPlanId + ' (' + a.id + ')';
            }).join(', ') + ' — chờ khắc phục/kiểm chứng/cho phép tiếp tục'
          : 'Chưa có quyền bắt đầu việc — G3/eligibility không thay EA từng phạm vi công việc') },
      ptw: { label: ptwList.length
        ? ptwOpenList.length + '/' + ptwList.length + ' PTW đang mở (MÔ PHỎNG · PENDING APPROVAL)'
        : 'Chưa ghi nhận PTW (mô phỏng · PENDING APPROVAL)' },
      criticalControl: { label: ccList.length
        ? ccEffective.length + '/' + ccList.length + ' CC Có hiệu lực'
          + (ccList.length - ccEffective.length
            ? ' · ' + (ccList.length - ccEffective.length) + ' CC chưa hiệu lực chặn việc trong phạm vi' : '')
        : 'UNKNOWN — chưa đăng ký Critical Control' }
    };
    return {
      statusSplit: statusSplit, staffing: staffing,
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
        staffing: staffing,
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

  /* ===== Phase 1.1 B3: Obligation Center — 9 chế độ xem + tìm/lọc/sắp ===== */
  var OBLIGATION_VIEWS = [
    ['all', 'Tất cả'], ['mine', 'Của tôi'], ['overdue', 'Quá hạn'],
    ['due-soon', 'Sắp đến hạn'], ['awaiting-verify', 'Chờ xác minh'],
    ['blocking', 'Chặn công việc'], ['by-contractor', 'Theo nhà thầu'],
    ['by-type', 'Theo loại'], ['by-source', 'Theo điều khoản nguồn'],
    ['pending-approval', 'PENDING APPROVAL']
  ];
  function taskPastDue(t, nowIso) {
    /* Một định nghĩa quá hạn dùng chung (Engine.isOverdue). */
    return Engine.isOverdue(t, nowIso);
  }
  function filterObligations(tasks, opts, now) {
    opts = opts || {};
    var nowIso = (now && String(now).length > 10) ? now : todayStr(now) + 'T07:00:00+07:00';
    var view = opts.view || 'all', role = opts.role || 'A1';
    var q = norm(opts.q || '');
    var rows = (tasks || []).filter(function (t) {
      if (opts.contractorId && t.contractorId !== opts.contractorId) return false;
      if (opts.contractId && t.contractId !== opts.contractId) return false;
      if (opts.domain && t.domain !== opts.domain) return false;
      if (opts.state && t.state !== opts.state) return false;
      var s = Engine.taskStatus(t, nowIso);
      switch (view) {
        case 'mine':
          if (t.state === 'VERIFIED') return false;
          if ((t.verifyRoleCodes || []).indexOf(role) < 0
            && (t.performRoleCodes || []).indexOf(role) < 0) return false;
          break;
        case 'overdue': if (!taskPastDue(t, nowIso) && s !== 'OVERDUE') return false; break;
        case 'due-soon': if (s !== 'DUE_SOON' && s !== 'DUE') return false; break;
        case 'awaiting-verify': if (t.state !== 'SUBMITTED') return false; break;
        case 'blocking':
          if (!(t.blocking && (t.blocking.blocks || []).length) || t.state === 'VERIFIED') return false;
          break;
        case 'pending-approval':
          if (!t.authorityPending || t.state === 'VERIFIED') return false;
          break;
        default: break; /* all / by-contractor / by-type / by-source: nhóm khi render */
      }
      if (q) {
        var hay = norm([t.id, t.obligationId, t.title, t.domain, t.classification,
          t.subjectType, t.subjectId, t.contractId, t.contractorId,
          (t.source && (t.source.docs || []).join(' ')), t.source && t.source.clause,
          (t.drLinks || []).join(' ')].join(' '));
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var order = { OVERDUE: 0, DUE: 1, DUE_SOON: 2, SUBMITTED: 3, OPEN_NO_DUE: 4, NOT_DUE: 5, VERIFIED: 6 };
    var sort = opts.sort || 'priority';
    rows.sort(function (a, b) {
      if (sort === 'due-asc') return String(a.dueAt || '9999').localeCompare(String(b.dueAt || '9999'));
      if (sort === 'due-desc') return String(b.dueAt || '').localeCompare(String(a.dueAt || ''));
      if (sort === 'title') return String(a.title).localeCompare(String(b.title), 'vi');
      if (view === 'by-contractor') {
        var c = String(a.contractorId || '').localeCompare(String(b.contractorId || ''));
        if (c) return c;
      }
      if (view === 'by-type') {
        var d = String(a.domain || '').localeCompare(String(b.domain || ''));
        if (d) return d;
      }
      if (view === 'by-source') {
        var src = String(((a.source || {}).docs || []).join(',') + ((a.source || {}).clause || ''))
          .localeCompare(String(((b.source || {}).docs || []).join(',') + ((b.source || {}).clause || '')));
        if (src) return src;
      }
      var pa = taskPastDue(a, nowIso) ? 0 : (order[Engine.taskStatus(a, nowIso)] || 9);
      var pb = taskPastDue(b, nowIso) ? 0 : (order[Engine.taskStatus(b, nowIso)] || 9);
      return (pa - pb) || String(a.dueAt || '').localeCompare(String(b.dueAt || ''));
    });
    var counts = { all: 0, mine: 0, overdue: 0, 'due-soon': 0, 'awaiting-verify': 0,
      blocking: 0, 'by-contractor': 0, 'by-type': 0, 'by-source': 0, 'pending-approval': 0 };
    (tasks || []).forEach(function (t) {
      if (opts.contractorId && t.contractorId !== opts.contractorId) return;
      counts.all++; counts['by-contractor']++; counts['by-type']++; counts['by-source']++;
      var st2 = Engine.taskStatus(t, nowIso);
      if (t.state !== 'VERIFIED' && ((t.verifyRoleCodes || []).indexOf(role) >= 0
        || (t.performRoleCodes || []).indexOf(role) >= 0)) counts.mine++;
      if (Engine.isOverdue(t, nowIso)) counts.overdue++;
      if (st2 === 'DUE_SOON' || st2 === 'DUE') counts['due-soon']++;
      if (t.state === 'SUBMITTED') counts['awaiting-verify']++;
      if (t.blocking && (t.blocking.blocks || []).length && t.state !== 'VERIFIED') counts.blocking++;
      if (t.authorityPending && t.state !== 'VERIFIED') counts['pending-approval']++;
    });
    return { rows: rows, total: rows.length, view: view, counts: counts };
  }
  function filterObligationsCount(tasks, view, role, nowIso, opts) {
    /* Đếm nhẹ cho tab, không đệ quy filterObligations. */
    return (tasks || []).filter(function (t) {
      if (opts && opts.contractorId && t.contractorId !== opts.contractorId) return false;
      var s = Engine.taskStatus(t, nowIso);
      switch (view) {
        case 'mine': return t.state !== 'VERIFIED'
          && ((t.verifyRoleCodes || []).indexOf(role) >= 0 || (t.performRoleCodes || []).indexOf(role) >= 0);
        case 'overdue': return Engine.isOverdue(t, nowIso);
        case 'due-soon': return s === 'DUE_SOON' || s === 'DUE';
        case 'awaiting-verify': return t.state === 'SUBMITTED';
        case 'blocking': return !!(t.blocking && (t.blocking.blocks || []).length) && t.state !== 'VERIFIED';
        case 'pending-approval': return !!t.authorityPending && t.state !== 'VERIFIED';
        default: return true;
      }
    }).length;
  }

  /* Một bằng chứng dùng cho nhiều nghĩa vụ TƯƠNG ĐƯƠNG: cùng hợp đồng +
     cùng tiêu chí xác minh (drLinks giao nhau, hoặc cùng obligationId).
     Mỗi nhiệm vụ vẫn qua validateEvidenceRecord + submitTaskEvidence
     của Phần A riêng — không bypass, lỗi từng mục báo riêng. */
  function evidenceReuseCandidates(st, taskId, evidenceRef, now) {
    var nowIso = now || new Date().toISOString();
    var base = tasksOf(st).find(function (x) { return x.id === taskId; });
    if (!base) return { ok: false, error: 'Không tìm thấy nhiệm vụ ' + taskId, taskIds: [] };
    var v = validateEvidenceRecord(st, base, String(evidenceRef || '').trim(), nowIso);
    if (!v.ok) return { ok: false, code: v.code, error: v.error, taskIds: [] };
    var ids = tasksOf(st).filter(function (t) {
      if (t.id === base.id || t.state === 'VERIFIED' || t.state === 'SUBMITTED') return false;
      if ((t.contractId || null) !== (base.contractId || null)) return false;
      var sameCriteria = t.obligationId === base.obligationId
        || ((t.drLinks || []).length && (base.drLinks || []).length
          && t.drLinks.some(function (d) { return base.drLinks.indexOf(d) >= 0; }));
      if (!sameCriteria) return false;
      return validateEvidenceRecord(st, t, String(evidenceRef).trim(), nowIso).ok;
    }).map(function (t) { return t.id; });
    return { ok: true, taskIds: ids };
  }
  function applyEvidenceToEquivalents(st, taskId, evidenceRef, extraTaskIds, actor, opts) {
    opts = opts || {};
    var applied = [], rejected = [];
    [taskId].concat(extraTaskIds || []).forEach(function (id) {
      var r = submitTaskEvidence(st, id, evidenceRef, actor, opts);
      if (r.ok) applied.push(id);
      else rejected.push({ taskId: id, code: r.code || null, error: r.error });
    });
    return { ok: applied.length > 0 && rejected.length === 0,
      applied: applied, rejected: rejected };
  }

  /* ===== Phase 1.1 B4: PTW readiness theo luồng chọn =====
     Hợp đồng → công việc → khu vực → SWMS → tổ đội → thiết bị →
     điều kiện kiểm soát → readiness → quyết định mô phỏng.
     Nhãn theo Mode: Mode 2 phía EPC cấp/ghi nhận; gói trực tiếp
     (Mode 1/3) không dùng nhãn EPC. PTW luôn MÔ PHỎNG · PENDING APPROVAL. */
  function ptwModeLabel(contract) {
    var mode = contract && contract.mode;
    if (mode === 'Mode 2') return { mode: mode, issuer: 'EPC cấp PTW — chủ đầu tư ghi nhận/assurance',
      ownerLabel: 'PTW Coordinator phía EPC', statusIssued: 'Đã cấp (EPC)' };
    return { mode: mode || 'UNKNOWN', issuer: 'PTW tập trung phía chủ đầu tư (mô phỏng — phân cấp PENDING APPROVAL)',
      ownerLabel: 'Người điều phối PTW (mô phỏng)', statusIssued: 'Đã cấp (mô phỏng)' };
  }
  /* Phase 1.2 P0-3: UI readiness gọi ĐÚNG validator core thống nhất
     (WsCore.validateWorkAuthorization) — UI không tự suy diễn Đạt từ
     SWMS phê duyệt/induction/ngày kiểm định. Cache hiển thị khóa theo
     hash dữ liệu liên quan: đổi dữ liệu cùng ngày là đổi hash, cache
     cũ vô hiệu hóa ngay. PTW giữ nhãn MÔ PHỎNG — PENDING APPROVAL. */
  function validateWorkAuthorization(st, W, sel, opts) {
    if (!W || !W.validateWorkAuthorization)
      return { ready: false, checks: [], reasons: ['Validator core chưa nạp — UNKNOWN, không mặc định Đạt.'],
        gateBlockers: [], authorityLabel: 'PTW MÔ PHỎNG — PENDING APPROVAL' };
    return W.validateWorkAuthorization(st, sel || {}, opts || {});
  }
  function ptwReadiness(st, W, sel, now) {
    sel = sel || {};
    var today = todayStr(now);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var contract = (st.contracts || []).find(function (c) { return c.id === sel.contractId; }) || null;
    var wp = (st.workPlans || []).find(function (w) { return w.id === sel.workPlanId; }) || null;
    var zone = sel.zone || (wp && wp.zone) || (contract && contract.zone) || '';
    var workerIds = sel.workerIds || (wp && wp.workerIds) || [];
    var equipmentIds = sel.equipmentIds || (wp && wp.equipmentIds) || [];
    var coreSel = { contractId: contract && contract.id, workPlanId: wp && wp.id,
      zone: zone, swmsId: sel.swmsId || (wp && wp.swmsId) || '',
      workerIds: workerIds, equipmentIds: equipmentIds,
      criticalControlIds: sel.criticalControlIds || (wp && wp.criticalControlIds) || [],
      supervisorId: sel.supervisorId || (wp && wp.supervisorId) || '',
      noEquipment: sel.noEquipment === true || (wp && wp.noEquipment === true),
      ptwType: sel.ptwType || sel.type || (wp && wp.workType) || '' };
    var cacheKey = null, val = null;
    if (W && W.validationDataHash && contract) {
      cacheKey = W.validationDataHash(st, coreSel) + '|' + today;
      if (ptwReadiness._cache && ptwReadiness._cache.key === cacheKey)
        val = ptwReadiness._cache.val;
    }
    if (!val) {
      val = validateWorkAuthorization(st, W, coreSel,
        { now: nowIso, purpose: 'PTW_ISSUE' });
      if (cacheKey) ptwReadiness._cache = { key: cacheKey, val: val };
    }
    var swms = (st.swms || []).find(function (s) {
      return s.id === (val.selection && val.selection.swmsId);
    }) || null;
    function fixFor(key) {
      var cid = encodeURIComponent(contract ? contract.id : '');
      var map = {
        contract: ['#/ws-contractors', 'Đăng ký/chọn hợp đồng'],
        work: [contract ? '#/ws-register?contract=' + cid : '#/ws-contractors', 'Mở kế hoạch công việc'],
        zone: [contract ? '#/ws-register?contract=' + cid : null, 'Bổ sung khu vực'],
        swms: ['#/ws-ops?coll=swms&contract=' + cid, 'Bổ sung/phê duyệt SWMS'],
        crew: ['#/ws-ops?coll=workers&contract=' + cid, 'Bổ sung tổ đội/induction'],
        equipment: ['#/ws-ops?coll=equipment&contract=' + cid, 'Bổ sung thiết bị/kiểm định'],
        controls: ['#/ws-ops?coll=criticalControls&contract=' + cid, 'Xác minh Critical Control'],
        readiness: [contract ? '#/ws-contractors?c=' + encodeURIComponent(contract.contractorId)
          + '&tab=obligations&view=blocking' : null, 'Xử lý nghĩa vụ chặn']
      };
      return map[key] || [null, null];
    }
    var steps = val.checks.map(function (c) {
      var fix = fixFor(c.key);
      return { key: c.key, label: c.label, state: c.state,
        detail: c.state === 'pass' ? c.detail
          : (c.reasons.length
            ? c.reasons.slice(0, 3).join(' ')
              + (c.reasons.length > 3
                ? ' … và ' + (c.reasons.length - 3) + ' lý do nữa (danh sách đầy đủ ở nghĩa vụ chặn bên dưới).'
                : '')
            : c.detail),
        fixHref: fix[0], fixLabel: fix[1] };
    });
    steps.push({ key: 'decision', label: '9 · Quyết định mô phỏng',
      state: val.ready ? 'pass' : 'missing',
      detail: (val.ready
        ? 'Đủ điều kiện mô phỏng cấp/ghi nhận PTW. '
        : 'Chưa đủ điều kiện — bổ sung các mục Không đạt/Thiếu ở trên trước. ')
        + 'PTW là MÔ PHỎNG · PENDING APPROVAL — quyết định mô phỏng không thay cấp phép thật; '
        + ptwModeLabel(contract).issuer,
      fixHref: null, fixLabel: null });
    return { contract: contract, workPlan: wp, zone: zone, swms: swms,
      steps: steps, ready: val.ready, gateBlockers: val.gateBlockers || [],
      validation: val, dataHash: val.dataHash,
      modeLabel: ptwModeLabel(contract), today: today };
  }
  function renderPtwWizard(st, W, sel, now) {
    var r = ptwReadiness(st, W, sel, now);
    var contracts = (st.contracts || []).filter(function (c) { return !c.archived; });
    var wps = (st.workPlans || []).filter(function (w) {
      return !r.contract || w.contractId === r.contract.id;
    });
    var chipFor = { pass: ['Đạt', 'st-ok'], fail: ['Không đạt', 'st-fail'], missing: ['Thiếu/UNKNOWN', 'st-missing'] };
    var html = '<section class="panel v7-ptw" id="ptwWizard"><h3>PTW — luồng readiness '
      + '<span class="chip st-missing">MÔ PHỎNG · PENDING APPROVAL</span></h3>'
      + '<p class="progress-note">' + esc(r.modeLabel.issuer)
      + '. Chọn hợp đồng → công việc → khu vực → SWMS → tổ đội → thiết bị → '
      + 'điều kiện kiểm soát → readiness → quyết định mô phỏng.</p>'
      + '<div class="ws-form">'
      + '<label class="ws-field"><span>Hợp đồng</span><select id="ptwContract">'
      + '<option value="">— Chọn hợp đồng —</option>'
      + contracts.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (r.contract && r.contract.id === c.id ? ' selected' : '')
            + '>' + esc(c.id + ' · ' + c.mode + ' · ' + (c.zone || '')) + '</option>';
        }).join('') + '</select></label>'
      + '<label class="ws-field"><span>Công việc</span><select id="ptwWorkPlan">'
      + '<option value="">— Chọn công việc —</option>'
      + wps.map(function (w) {
          return '<option value="' + esc(w.id) + '"' + (r.workPlan && r.workPlan.id === w.id ? ' selected' : '')
            + '>' + esc(w.id + ' · ' + w.name) + '</option>';
        }).join('') + '</select></label>'
      + '<label class="ws-field"><span>Khu vực</span><input id="ptwZone" value="' + esc(r.zone) + '"></label>'
      + '</div>'
      + '<ol class="v7-steps">' + r.steps.map(function (s) {
          var m = chipFor[s.state];
          return '<li class="v7-step v7-step-' + s.state + '"><b>' + esc(s.label) + '</b> '
            + chip(m[0], m[1]) + '<br><span class="muted small">' + esc(s.detail) + '</span>'
            + (s.state !== 'pass' && s.fixHref
              ? '<br><a class="btn btn-sm" href="' + esc(s.fixHref) + '">' + esc(s.fixLabel || 'Bổ sung') + '</a>' : '')
            + '</li>';
        }).join('') + '</ol>'
      + (r.gateBlockers.length
        ? '<div class="callout red"><p><b>' + r.gateBlockers.length
          + ' nghĩa vụ chặn cổng PTW_ISSUE:</b></p><ul class="v7-items">'
          + r.gateBlockers.slice(0, 8).map(function (t) {
              return '<li><a href="#/ws-contractors?c=' + encodeURIComponent(t.contractorId || (r.contract && r.contract.contractorId) || '')
                + '&tab=obligations&task=' + encodeURIComponent(t.id) + '">' + esc(t.id + ' · ' + (t.title || ''))
                + '</a><br><span class="muted small">' + esc(t.gateReason || t.gateState || '') + '</span></li>';
            }).join('') + '</ul></div>' : '')
      + '<p class="progress-note">Kết luận mô phỏng: <b>'
      + (r.ready ? 'ĐỦ ĐIỀU KIỆN mô phỏng cấp/ghi nhận PTW' : 'CHƯA ĐỦ ĐIỀU KIỆN — không cấp/ghi nhận PTW')
      + '</b> · Người điều phối: ' + esc(r.modeLabel.ownerLabel)
      + ' · Trạng thái ghi nhận: ' + esc(r.modeLabel.statusIssued) + '</p></section>';
    return html;
  }

  /* ===== Render (dùng class hiện có: panel/grid/stat/chip/table-wrap) ===== */
  function chip(text, cls) { return '<span class="chip ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function taskChip(t, nowIso) {
    if (Engine.isOverdue(t, nowIso) && t.state === 'SUBMITTED')
      return chip('Quá hạn · chờ xác minh', 'st-fail');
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

  function kpiCard(num, label, sub, href, cls) {
    return '<a class="stat stat-link v7-kpi ' + (cls || '') + '" href="' + esc(href) + '">'
      + '<div class="num">' + esc(num) + '</div><div class="lbl">' + esc(label)
      + ' <span class="stat-go">Xem →</span></div>'
      + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</a>';
  }
  function progressBar(done, total, label) {
    if (!total) return '<p class="muted small">' + esc(label) + ': UNKNOWN — chưa có dữ liệu mẫu số.</p>';
    var pct = Math.round(done * 100 / total);
    return '<div class="v7-progress" role="progressbar" aria-valuenow="' + pct
      + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(label) + '">'
      + '<span style="width:' + pct + '%"></span></div>'
      + '<p class="muted small">' + esc(label) + ': <b>' + done + '/' + total + ' (' + pct + '%)</b></p>';
  }
  function layerHead(n, en, vi) {
    return '<h3><span class="v7-qn">' + n + '</span> ' + esc(en)
      + ' <span class="muted small">· ' + esc(vi) + '</span></h3>';
  }

  function renderDaily(st, W, now) {
    var d = dailyCommand(st, W, now);
    if (!d.contracts) {
      return '<section class="panel" id="dailyCommand"><h3>Daily Command Center — điều hành ngày</h3>'
        + '<div class="empty">Chưa có hợp đồng nào nên chưa có tình hình ngày để điều hành. '
        + 'Đăng ký nhà thầu → tạo hợp đồng; nghĩa vụ V7 sẽ tự sinh từ hợp đồng/giai đoạn/nhân lực/thiết bị/công việc thật.</div></section>';
    }
    var o = d.overview, sum = d.obligationSummary;
    /* Lớp 1 — Project Operational Overview */
    var layer1 = '<section class="panel v7-layer exec-kpi" id="dailyLayer1">'
      + layerHead(1, 'Project Operational Overview', 'Tổng quan vận hành dự án hôm nay')
      + '<div class="grid g4 v7-kpis">'
      + kpiCard(o.activeContractors + '/' + o.registeredContractors, 'Nhà thầu đang hoạt động / đã đăng ký',
          o.activeContracts + '/' + o.registeredContracts + ' hợp đồng đang hoạt động', '#/ws-contractors')
      + kpiCard(o.presentKnown ? o.presentToday : 'UNKNOWN', 'Nhân lực có mặt thực tế hôm nay',
          'Khai báo đang huy động: ' + o.declaredWorkers
            + (o.plannedWorkers ? ' · Kế hoạch: ' + o.plannedWorkers : ' · Kế hoạch: UNKNOWN')
            + (o.presentKnown ? '' : ' · Chưa cập nhật giờ công/điểm danh — không mặc định đủ người'),
          '#/ws-ops?coll=workHoursRecords', o.presentKnown ? '' : 'warn')
      + kpiCard(o.equipmentInUse + '/' + o.registeredEquipment, 'Thiết bị đang sử dụng / đã đăng ký',
          o.plannedEquipment ? 'Kế hoạch: ' + o.plannedEquipment : 'Kế hoạch: UNKNOWN — chưa khai',
          '#/ws-ops?coll=equipment')
      + kpiCard(o.ptwValid + '/' + o.ptwRecorded, 'PTW còn hiệu lực / đã ghi nhận (mô phỏng)',
          o.ptwOpen + ' đang mở' + (o.ptwUnknownValidity
            ? ' · ' + o.ptwUnknownValidity + ' chưa ghi hạn: UNKNOWN' : '')
            + ' · PENDING APPROVAL', '#/ws-ops?coll=ptw', o.ptwUnknownValidity ? 'warn' : '')
      + '</div>'
      + progressBar(sum.byStatus.VERIFIED || 0, sum.total, 'Nghĩa vụ đã xác minh')
      + (o.unknowns.length
        ? '<div class="callout yellow"><p><b>UNKNOWN / chưa cập nhật (không mặc định an toàn):</b> '
          + o.unknowns.map(esc).join(' · ') + '</p></div>' : '')
      + '</section>';
    /* Lớp 2 — Priority Action Center */
    var sevChip = { 1: chip('P1 — xử lý ngay', 'st-fail'), 2: chip('P2 — hôm nay', 'st-missing'),
      3: chip('P3 — theo dõi', 'st-notyet') };
    var horizonLabel = { now: 'Ngay', today: 'Hôm nay', week: 'Tuần này', watch: 'Theo dõi' };
    var groups = d.exceptionGroups || [];
    /* QA Phase 1.2: nhóm an toàn (Stop Work/Critical Control/mất hiệu
       lực EA-PTW) không bị giới hạn hiển thị cắt mất bản ghi — drill-down
       đầy đủ mọi bản ghi nguồn; giới hạn chỉ áp nhóm còn lại. */
    var SAFETY_GROUP_KINDS = ['STOP_WORK', 'CRITICAL_CONTROL', 'VALIDITY_LOST'];
    function groupHtml(g) {
      var safety = SAFETY_GROUP_KINDS.indexOf(g.kind) >= 0;
      var cap = safety ? g.items.length : Math.min(g.items.length, 20);
      return '<div class="exc-group"><p><b>' + esc(g.label) + '</b> '
        + sevChip[g.severity] + ' ' + chip(horizonLabel[g.horizon] || g.horizon, 'st-notyet')
        + '<br><span class="muted small">'
        + esc([g.contractorName, g.zone, g.obligationDomain, g.owner ? 'Phụ trách: ' + g.owner : '']
            .filter(Boolean).join(' · '))
        + '<br>' + g.count + ' ngoại lệ · ' + g.affectedSubjects + ' đối tượng bị ảnh hưởng · '
        + g.affectedWork + ' công việc bị ảnh hưởng'
        + '<br>Hành động quản lý: ' + esc(g.managementAction) + '</span></p>'
        + '<details><summary>Drill-down ' + g.count + ' bản ghi nguồn</summary>'
        + itemsHtml(g.items, cap)
        + (g.items.length > cap
          ? '<p class="muted small">… và ' + (g.items.length - cap)
            + ' bản ghi nữa — drill-down đầy đủ tại Obligation Center (lọc theo nhà thầu/khu vực/nghĩa vụ của nhóm).</p>'
          : '')
        + '</details></div>';
    }
    var safetyGroups = groups.filter(function (g) {
      return SAFETY_GROUP_KINDS.indexOf(g.kind) >= 0;
    });
    var otherGroups = groups.filter(function (g) {
      return SAFETY_GROUP_KINDS.indexOf(g.kind) < 0;
    });
    var layer2 = '<section class="panel v7-layer exec-priority'
      + (d.priority.some(function (x) { return x.severity === 1; }) ? ' v7-alert' : '')
      + '" id="dailyLayer2">' + layerHead(2, 'Priority Action Center', 'Ngoại lệ theo nhóm — bấm tới đúng bản ghi xử lý')
      + '<p class="progress-note"><b>' + sum.overdueTaskIds.length + ' nghĩa vụ quá hạn</b> (chưa nộp '
      + sum.overdueUnsubmittedTaskIds.length + ' · chờ xác minh '
      + sum.overdueSubmittedTaskIds.length + '; một định nghĩa quá hạn dùng chung) · '
      + sum.dueSoonTaskIds.length + ' sắp tới hạn · ' + (sum.byStatus.SUBMITTED || 0)
      + ' chờ xác minh · ' + sum.authorityPendingOpen + ' thẩm quyền PENDING APPROVAL đang mở · '
      + d.suspensions.length + ' đình chỉ/Stop Work · '
      + (d.validityAlerts || []).length + ' cảnh báo mất hiệu lực EA/PTW.</p>'
      + (groups.length
        ? safetyGroups.slice(0, 8).concat(otherGroups.slice(0, Math.max(0, 8 - safetyGroups.length)))
            .map(groupHtml).join('')
          + (groups.length > 8
            ? '<details><summary>Xem toàn bộ ' + groups.length + ' nhóm ngoại lệ</summary>'
              + safetyGroups.slice(8).map(groupHtml).join('')
              + otherGroups.slice(Math.max(0, 8 - safetyGroups.length),
                  Math.max(0, 8 - safetyGroups.length) + 100).map(groupHtml).join('')
              + (otherGroups.length > Math.max(0, 8 - safetyGroups.length) + 100
                ? '<p class="muted small">… và '
                  + (otherGroups.length - Math.max(0, 8 - safetyGroups.length) - 100)
                  + ' nhóm nữa (đã sắp theo ưu tiên) — xem đầy đủ tại Obligation Center; '
                  + 'nhóm Stop Work/Critical Control/mất hiệu lực luôn hiển thị đầy đủ ở trên.</p>' : '')
              + '</details>' : '')
        : '<p class="muted small">Không có ngoại lệ ưu tiên được ghi nhận. '
          + 'Lưu ý: vắng dữ liệu không đồng nghĩa an toàn — xem mục UNKNOWN ở lớp 1.</p>')
      + (d.priority.length
        ? '<details><summary>Danh sách cảnh báo chi tiết (' + d.priority.length + ')</summary>'
          + '<div class="table-wrap"><table class="v7-exc-table"><thead><tr><th>Mức</th><th>Ngoại lệ</th><th>Chi tiết / phụ trách / hạn</th><th></th></tr></thead><tbody>'
          + d.priority.slice(0, 12).map(function (x) {
              return '<tr><td>' + sevChip[x.severity] + '</td><td><a href="' + esc(x.href) + '">'
                + esc(x.label) + '</a></td><td><span class="muted small">' + esc(x.sub) + '</span></td>'
                + '<td><a class="btn btn-sm" href="' + esc(x.href) + '">Xử lý</a></td></tr>';
            }).join('')
          + '</tbody></table></div>'
          + (d.priority.length > 12
            ? '<p class="muted small">… và ' + (d.priority.length - 12)
              + ' cảnh báo nữa trong các nhóm ngoại lệ ở trên (drill-down từng bản ghi nguồn).</p>' : '')
          + '</details>' : '')
      + '</section>';
    /* Lớp 3 — Contractor Eligibility Overview */
    var layer3 = '<section class="panel v7-layer exec-eligibility" id="dailyLayer3">'
      + layerHead(3, 'Contractor Eligibility Overview', 'Đủ điều kiện theo hợp đồng')
      + '<div class="table-wrap"><table class="v7-exc-table"><thead><tr><th>Hợp đồng / nhà thầu</th>'
      + '<th>Vòng đời · Stage-Gate</th><th>Eligibility / phạm vi được phép</th><th>Nghĩa vụ</th><th></th></tr></thead><tbody>'
      + d.eligibilityOverview.map(function (r) {
          var e = r.eligibility;
          return '<tr><td><b>' + esc(r.contract.id) + '</b><br><span class="muted small">'
            + esc(r.contractorName) + ' · ' + esc(r.contract.mode) + ' · ' + esc(r.contract.zone || 'UNKNOWN khu vực')
            + '</span></td><td>' + esc(r.lifecycle) + '<br>' + chip(r.stageGate,
              r.stageGate === 'Đủ điều kiện' ? 'st-ok' : 'st-fail')
            + '</td><td>' + chip(e
              ? (e.status === 'Được phép làm việc'
                ? 'Đủ điều kiện huy động G3 — EA từng phạm vi'
                : e.status)
              : 'UNKNOWN', e && !e.downgrade ? 'st-ok' : 'st-fail')
            + (e && e.scope ? '<br><span class="muted small">' + esc(e.scope) + '</span>' : '')
            + '</td><td>' + (r.overdue ? chip(r.overdue + ' quá hạn', 'st-fail') : '0 quá hạn')
            + (r.blocking ? '<br>' + chip(r.blocking + ' chặn cổng', 'st-missing') : '')
            + '</td><td><a class="btn btn-sm" href="' + esc(r.href) + '">360°</a></td></tr>';
        }).join('')
      + '</tbody></table></div></section>';
    /* Lớp 4 — High-risk Work & SIMOPS */
    var layer4 = '<section class="panel v7-layer exec-zones" id="dailyLayer4">'
      + layerHead(4, 'High-risk Work & SIMOPS', 'Việc rủi ro cao, xung đột đồng thời, Critical Control')
      + '<div class="grid g3">'
      + '<div><h4>Việc rủi ro cao (' + d.highRisk.length + ')</h4>'
      + itemsHtml(d.highRisk.map(function (w) {
          return { label: w.id + ' · ' + w.name + ' (' + (w.workType || workTypesOf([w.scope]).join(', ')) + ')',
            sub: 'Bắt đầu ' + (dateOf(w.plannedStartDate) || 'UNKNOWN') + ' · ' + (w.zone || 'UNKNOWN khu vực')
              + ' · ' + w.status,
            href: '#/ws-register?contract=' + encodeURIComponent(w.contractId) };
        }), 6) + '</div>'
      + '<div><h4>SIMOPS chưa đóng (' + d.simopsOpen.length + ')</h4>'
      + itemsHtml(d.simopsOpen.map(function (s) {
          return { label: s.id + ' · ' + s.title + ' — ' + s.status,
            sub: (s.zone || '') + ' · ' + (s.conflict || s.control || ''),
            href: '#/ws-ops?coll=simops&id=' + encodeURIComponent(s.id) };
        }), 6) + '</div>'
      + '<div><h4>Critical Control chưa Có hiệu lực (' + d.ccUnverified.length + '/' + o.ccRegistered + ')</h4>'
      + (o.ccRegistered ? itemsHtml(d.ccUnverified.map(function (x) {
            return { label: x.id + ' · ' + (x.name || x.title || '') + ' — ' + x.status,
              sub: (x.zone || '') + ' · ' + x.contractId,
              href: '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id)
                + '&contract=' + encodeURIComponent(x.contractId || '') };
          }), 6)
        : '<p class="muted small">UNKNOWN — chưa đăng ký Critical Control nào, chưa có dữ liệu để kết luận an toàn.</p>')
      + '</div></div></section>';
    /* Lớp 5 — Lookahead + My Work */
    var layer5 = '<section class="panel v7-layer exec-lookahead" id="dailyLayer5">'
      + layerHead(5, 'Lookahead + My Work', '7 ngày tới và việc của vai ' + d.role)
      + '<div class="grid g2"><div><h4>Lookahead (ngày mai ' + esc(d.tomorrow) + ' → 7 ngày)</h4>'
      + (d.lookahead.length
        ? '<ol class="v7-timeline">' + d.lookahead.slice(0, 10).map(function (i) {
            return '<li><a href="' + esc(i.href) + '">' + esc(i.label) + '</a>'
              + (i.sub ? '<br><span class="muted small">' + esc(i.sub) + '</span>' : '') + '</li>';
          }).join('') + '</ol>'
        : '<p class="muted small">Chưa ghi nhận mốc huy động/tới hạn 7 ngày tới — '
          + 'kiểm tra kế hoạch việc đã nhập đủ chưa (thiếu dữ liệu ≠ không có rủi ro).</p>')
      + '</div><div><h4>My Work — vai mô phỏng ' + esc(d.role) + ' (' + d.myWork.length + ')</h4>'
      + itemsHtml(d.myWork, 10)
      + '</div></div></section>';
    return '<section id="dailyCommand"><div class="view-head"><div>'
      + '<h2>Daily Command Center — ' + esc(d.today) + '</h2>'
      + '<p class="lede">5 lớp điều hành từ dữ liệu workspace thật: nắm tình hình trong 30 giây, '
      + 'bấm cảnh báo tới đúng bản ghi xử lý (≤3 thao tác). Thiếu dữ liệu hiển thị UNKNOWN — '
      + 'không mặc định an toàn. PTW là mô phỏng/ghi nhận — phân cấp cấp phép PENDING APPROVAL.</p></div>'
      + '<button type="button" class="btn" data-v7-act="sync-obligations">Sinh/cập nhật nhiệm vụ nghĩa vụ</button></div>'
      + '<p class="progress-note">Executive Command Center: KPI tổng quan đầu trang · '
      + 'Priority Action Center bên trái · Contractor Eligibility bên phải · '
      + 'Khu vực/SIMOPS + Lookahead/My Work bên dưới. Cảnh báo ban đầu giới hạn theo ưu tiên, '
      + 'xem toàn bộ bằng drill-down từng nhóm.</p>'
      + layer1
      + '<div class="exec-main">' + layer2 + layer3 + '</div>'
      + '<div class="exec-bottom">' + layer4 + layer5 + '</div>'
      + '</section>';
  }

  function renderObligations(st, W, contractorId, now, opts) {
    opts = opts || {};
    var today = todayStr(now);
    var nowIso = (now && String(now).length > 10) ? now : today + 'T07:00:00+07:00';
    var allTasks = tasksOf(st, contractorId || null);
    var sum = Engine.summarize(allTasks, nowIso);
    var view = opts.view || 'all';
    var pageSize = Math.max(5, Math.min(100, Number(opts.pageSize) || 25));
    var filtered = filterObligations(allTasks,
      { view: view, q: opts.q || '', sort: opts.sort || 'priority',
        role: st.currentRole || 'A1' }, nowIso);
    var totalPages = Math.max(1, Math.ceil(filtered.total / pageSize));
    var page = Math.max(1, Math.min(totalPages, Number(opts.page) || 1));
    var pageRows = filtered.rows.slice((page - 1) * pageSize, page * pageSize);
    var focusId = opts.focusTaskId || null;
    var tabs = '<div class="v7-viewtabs" role="tablist" aria-label="Chế độ xem nghĩa vụ">'
      + OBLIGATION_VIEWS.map(function (v) {
          return '<button type="button" class="btn btn-sm' + (view === v[0] ? ' btn-primary' : '')
            + '" data-v7-view="' + v[0] + '" role="tab" aria-selected="' + (view === v[0]) + '">'
            + esc(v[1]) + ' (' + (filtered.counts[v[0]] || 0) + ')</button>';
        }).join('') + '</div>';
    var tools = '<div class="ws-form v7-obl-tools">'
      + '<label class="ws-field"><span>Tìm kiếm nghĩa vụ</span>'
      + '<input id="v7OblQ" type="search" value="' + esc(opts.q || '')
      + '" placeholder="Mã, tiêu đề, đối tượng, điều khoản, DR…"></label>'
      + '<label class="ws-field"><span>Sắp xếp</span><select id="v7OblSort">'
      + [['priority', 'Ưu tiên (quá hạn trước)'], ['due-asc', 'Hạn tăng dần'],
         ['due-desc', 'Hạn giảm dần'], ['title', 'Tiêu đề A–Z']].map(function (o) {
          return '<option value="' + o[0] + '"' + ((opts.sort || 'priority') === o[0] ? ' selected' : '')
            + '>' + o[1] + '</option>';
        }).join('') + '</select></label>'
      + '<label class="ws-field"><span>Dòng/trang</span><select id="v7OblPageSize">'
      + [10, 25, 50, 100].map(function (n) {
          return '<option value="' + n + '"' + (pageSize === n ? ' selected' : '') + '>' + n + '</option>';
        }).join('') + '</select></label>'
      + '</div>';
    var head = '<h4>Obligation Center — Nghĩa vụ &amp; nhiệm vụ (Obligation Engine V7)</h4>'
      + '<p class="progress-note">Tổng <b>' + sum.total + '</b> nhiệm vụ sinh từ thư viện nghĩa vụ · '
      + 'Quá hạn <b>' + sum.overdueTaskIds.length + '</b> (chưa nộp '
      + sum.overdueUnsubmittedTaskIds.length + ' · chờ xác minh '
      + sum.overdueSubmittedTaskIds.length + '; một định nghĩa quá hạn dùng chung Daily/360/báo cáo) · '
      + 'Sắp tới hạn <b>' + sum.dueSoonTaskIds.length + '</b> · '
      + 'Đã xác minh <b>' + (sum.byStatus.VERIFIED || 0) + '</b> · Chờ xác minh <b>' + (sum.byStatus.SUBMITTED || 0) + '</b> · '
      + 'Thẩm quyền PENDING APPROVAL đang mở <b>' + sum.authorityPendingOpen + '</b>. '
      + 'Người nộp bằng chứng khác người xác minh; vai mô phỏng hiện tại: <b>' + esc(st.currentRole || 'A1') + '</b>.</p>'
      + progressBar(sum.verified || 0, sum.denominator,
          'Tiến độ xác minh nghĩa vụ (mẫu số: nhiệm vụ còn áp dụng; không áp dụng '
          + sum.notApplicable + ' tách riêng)')
      + '<p><button type="button" class="btn btn-sm" data-v7-act="sync-obligations">Sinh/cập nhật nhiệm vụ từ dữ liệu thật</button></p>'
      + tabs + tools;
    if (!allTasks.length) return head + '<div class="empty">Chưa có nhiệm vụ nghĩa vụ — cần hợp đồng có mốc ngày (trao thầu/bắt đầu) để engine sinh nhiệm vụ.</div>';
    if (!filtered.total) return head + '<div class="empty">Không có nhiệm vụ nào khớp chế độ xem/tìm kiếm hiện tại (tổng '
      + sum.total + ' nhiệm vụ). Đổi tab hoặc xóa từ khóa.</div>';
    var groupKey = view === 'by-contractor' ? function (t) { return 'Nhà thầu ' + (t.contractorId || 'UNKNOWN'); }
      : view === 'by-type' ? function (t) { return 'Loại: ' + (t.domain || 'UNKNOWN'); }
      : view === 'by-source' ? function (t) {
          return 'Nguồn: ' + ((t.source.docs || []).join(', ') || 'UNKNOWN') + ' ' + (t.source.clause || '');
        } : null;
    var lastGroup = null;
    var rows = pageRows.map(function (t, i) {
      var act = '';
      if (t.state === 'OPEN' || t.state === 'REJECTED') {
        act = '<input id="v7ev' + i + '" placeholder="Mã bằng chứng (bản ghi thật)" aria-label="Mã bằng chứng"> '
          + '<button type="button" class="btn btn-sm" data-v7-act="submit-evidence" data-id="'
          + esc(t.id) + '" data-ev="v7ev' + i + '">Nộp bằng chứng</button>'
          + '<br><label class="muted small"><input type="checkbox" id="v7reuse' + i + '"> '
          + 'Dùng chung cho nghĩa vụ tương đương cùng phạm vi/tiêu chí</label> '
          + '<button type="button" class="btn btn-sm" data-v7-act="submit-evidence-reuse" data-id="'
          + esc(t.id) + '" data-ev="v7ev' + i + '">Nộp + dùng chung</button>';
      } else if (t.state === 'SUBMITTED') {
        act = '<span class="muted small">Bằng chứng: ' + esc(t.evidence && t.evidence.ref) + ' · nộp bởi '
          + esc(t.evidence && t.evidence.submittedBy) + '</span><br>'
          + '<button type="button" class="btn btn-sm" data-v7-act="verify-task" data-id="' + esc(t.id) + '">Xác minh đạt</button> '
          + '<button type="button" class="btn btn-sm" data-v7-act="reject-task" data-id="' + esc(t.id) + '">Không đạt</button>';
      } else if (t.state === 'VERIFIED') {
        act = '<span class="muted small">Xác minh bởi ' + esc(t.verifiedBy || '')
          + (t.verificationAuthority ? ' · ' + esc(t.verificationAuthority) : '') + '</span>';
      }
      var groupRow = '';
      if (groupKey) {
        var g = groupKey(t);
        if (g !== lastGroup) { lastGroup = g; groupRow = '<tr class="v7-group-row"><td colspan="5"><b>' + esc(g) + '</b></td></tr>'; }
      }
      return groupRow + '<tr' + (focusId === t.id ? ' class="v7-focus-row" id="v7FocusTask"' : '') + '><td><b>' + esc(t.obligationId) + '</b><br>' + esc(t.title)
        + '<br><span class="muted small">' + esc(t.domain) + ' · ' + esc(t.classification)
        + ' · nguồn ' + esc((t.source.docs || []).join(', ')) + ' ' + esc(t.source.clause || '')
        + (t.drLinks.length ? ' · ' + esc(t.drLinks.join(', ')) : '')
        + (t.blocking && (t.blocking.blocks || []).length
          ? ' · chặn: ' + esc(t.blocking.blocks.join(', ')) : '') + '</span></td>'
        + '<td>' + esc(t.subjectType) + ': ' + esc(t.subjectId) + '<br><span class="muted small">'
        + esc(t.contractId || '') + '</span></td>'
        + '<td>' + (dateOf(t.dueAt) || 'theo sự kiện') + '<br>' + taskChip(t, nowIso)
        + (t.authorityPending ? '<br>' + chip('PENDING APPROVAL ' + (t.pendingRef || ''), 'st-missing') : '') + '</td>'
        + '<td><span class="muted small">Thực hiện: ' + esc(t.roles.perform || '—')
        + '<br>Xác minh: ' + esc(t.roles.verify || '—') + '</span></td>'
        + '<td>' + act + '</td></tr>';
    }).join('');
    var pager = '<nav class="v7-pager" aria-label="Phân trang nghĩa vụ">'
      + '<button type="button" class="btn btn-sm" data-v7-page="1"' + (page === 1 ? ' disabled' : '') + '>« Đầu</button>'
      + '<button type="button" class="btn btn-sm" data-v7-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>‹ Trước</button>'
      + '<span class="muted small">Trang <b>' + page + '/' + totalPages + '</b> · hiển thị '
      + pageRows.length + ' trong tổng ' + filtered.total + ' nhiệm vụ khớp bộ lọc (tổng ' + sum.total + ')</span>'
      + '<button type="button" class="btn btn-sm" data-v7-page="' + (page + 1) + '"' + (page === totalPages ? ' disabled' : '') + '>Sau ›</button>'
      + '<button type="button" class="btn btn-sm" data-v7-page="' + totalPages + '"' + (page === totalPages ? ' disabled' : '') + '>Cuối »</button>'
      + '</nav>';
    return head + pager + '<div class="table-wrap"><table class="v7-obl-table"><thead><tr><th>Nghĩa vụ</th><th>Đối tượng</th>'
      + '<th>Hạn / trạng thái</th><th>Trách nhiệm</th><th>Bằng chứng → xác minh</th></tr></thead><tbody>'
      + rows + '</tbody></table></div>' + pager;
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
    var LIFECYCLE = ['Đã trao thầu', 'Đang huy động', 'Đang thi công', 'Tạm dừng', 'Tạm đình chỉ', 'Đã hoàn thành', 'Đã đóng'];
    var openNcr = m.assurance.ncrs.filter(function (n) { return isOpenStatus(n.status); });
    var openCapa = m.assurance.capas.filter(function (n) { return isOpenStatus(n.status); });
    var openStop = m.assurance.stopWorks.filter(function (x) { return isOpenStatus(x.status); });
    var ccBad = m.assurance.criticalControls.filter(function (x) {
      return W && W.canonicalCcStatus ? W.canonicalCcStatus(x.status) !== 'Có hiệu lực' && !x.supersededBy
        : norm(x.status) !== 'co hieu luc';
    });
    var ptwOpen = m.work.ptw.filter(function (x) { return isOpenStatus(x.status); });
    var highRiskPlans = m.work.plans.filter(function (w) {
      return workTypesOf([w.workType, w.scope]).length > 0;
    });
    /* Header pháp nhân/hợp đồng + lifecycle progress + eligibility */
    var html = '<div class="c360-header"><h4>Contractor 360 điều hành — ' + esc(c.id) + ' · ' + esc(c.name) + '</h4>'
      + '<p class="progress-note">' + esc(m.identity.type || 'UNKNOWN loại pháp nhân')
      + ' · MST/đăng ký: ' + esc(m.identity.taxCode || 'UNKNOWN')
      + ' · ' + esc(m.identity.address || 'UNKNOWN địa chỉ')
      + '<br>Liên hệ: ' + esc(m.identity.contact || 'UNKNOWN')
      + ' · Trạng thái pháp nhân: <b>' + esc(m.identity.status) + '</b>'
      + (m.subcontractors.length ? ' · Thầu phụ: ' + m.subcontractors.map(function (r) {
          return esc(r.subcontractorId + ' (' + r.status + ')');
        }).join(' · ') : ' · Chưa khai thầu phụ') + '</p>'
      + (m.contracts.length ? m.contracts.map(function (x) {
          var idx = LIFECYCLE.indexOf(x.lifecycle);
          var steps = LIFECYCLE.slice(0, 3).concat(['Đã hoàn thành', 'Đã đóng']).map(function (ls) {
            var li = LIFECYCLE.indexOf(ls);
            var cls = ls === x.lifecycle ? 'v7-life-now'
              : (idx >= 0 && li < idx && idx <= 2 ? 'v7-life-done' : '');
            return '<span class="v7-life-step ' + cls + '">' + esc(ls) + '</span>';
          }).join('<span class="v7-life-arrow">→</span>');
          return '<div class="c360-contract"><p><b>' + esc(x.contract.id) + '</b> · '
            + esc(x.packageName || x.contract.name) + ' · ' + esc(x.contract.mode)
            + ' · ' + esc(x.contract.zone || 'UNKNOWN khu vực')
            + ' · Stage-Gate ' + chip(x.stageGate, x.stageGate === 'Đủ điều kiện' ? 'st-ok' : 'st-fail')
            + '<br>Eligibility: ' + chip(x.eligibility
              ? (x.eligibility.status === 'Được phép làm việc'
                ? 'Đủ điều kiện huy động G3 — bắt đầu việc theo EA từng phạm vi'
                : x.eligibility.status) : 'UNKNOWN',
              x.eligibility && !x.eligibility.downgrade ? 'st-ok' : 'st-fail')
            + ' <span class="muted small">Phạm vi được phép: '
            + esc(x.eligibility && x.eligibility.scope ? x.eligibility.scope : 'UNKNOWN — chưa xác định phạm vi')
            + '</span></p>'
            + '<div class="v7-lifecycle" aria-label="Tiến trình vòng đời ' + esc(x.contract.id) + '">' + steps
            + (['Tạm dừng', 'Tạm đình chỉ'].indexOf(x.lifecycle) >= 0
              ? ' ' + chip(x.lifecycle, 'st-fail') : '') + '</div>'
            + (x.eligibility && x.eligibility.reason
              ? '<p class="muted small">' + esc(x.eligibility.reason) + '</p>' : '')
            + '</div>';
        }).join('')
        : '<div class="empty">Chưa có hợp đồng — chưa đủ điều kiện làm việc (không mặc định an toàn).</div>')
      + '</div>';
    /* Tách trạng thái (Phase 1.2 P1): pháp nhân/hợp đồng/huy động/quyền
       bắt đầu việc/PTW/Critical Control — không nhãn Được phép làm việc
       chung khi mới G3. */
    if (m.statusSplit) {
      var splitRows = [['Pháp nhân', m.statusSplit.legalEntity],
        ['Hợp đồng / Stage-Gate', m.statusSplit.contract],
        ['Huy động', m.statusSplit.mobilization],
        ['Quyền bắt đầu việc (EA từng phạm vi)', m.statusSplit.workStartRight],
        ['PTW (mô phỏng)', m.statusSplit.ptw],
        ['Critical Control', m.statusSplit.criticalControl]];
      html += '<section class="panel v7-layer c360-split"><h3>Trạng thái tách theo lớp</h3>'
        + '<div class="c360-split-grid">' + splitRows.map(function (r) {
            return '<div class="c360-split-item"><b>' + esc(r[0]) + '</b><br>'
              + '<span class="muted small">' + esc(r[1].label) + '</span></div>';
          }).join('') + '</div>'
        + '<p class="muted small">Nghĩa vụ: đã xác minh ' + (m.obligations.verified || 0)
        + '/' + m.obligations.denominator + ' mẫu số còn áp dụng'
        + ' · quá hạn ' + m.obligations.overdueTaskIds.length
        + ' (chưa nộp ' + m.obligations.overdueUnsubmittedTaskIds.length
        + ' · chờ xác minh ' + m.obligations.overdueSubmittedTaskIds.length + ')'
        + ' · chưa đến hạn ' + m.obligations.notYetDue
        + ' · không áp dụng ' + m.obligations.notApplicable
        + ' · chờ phê duyệt thẩm quyền (PENDING APPROVAL) ' + m.obligations.pendingApproval
        + ' — các nhóm tách khỏi chỉ số tuân thủ, mẫu số ghi rõ.</p></section>';
    }
    /* KPI strip: compliance overview + nhân lực/thiết bị/định biên */
    var plannedW = m.organization.plannedWorkers || null;
    html += '<div class="grid g4 v7-kpis">'
      + kpiCard(m.obligations.overdueTaskIds.length, 'Nghĩa vụ quá hạn',
          'Mẫu số còn áp dụng ' + m.obligations.denominator + ' · đã xác minh ' + (m.obligations.verified || 0)
            + ' · PENDING APPROVAL ' + m.obligations.authorityPendingOpen,
          '#/ws-contractors?c=' + encodeURIComponent(c.id) + '&tab=obligations&view=overdue',
          m.obligations.overdueTaskIds.length ? 'alert' : 'good')
      + kpiCard(m.mobilization.workers.length + (plannedW ? '/' + plannedW : ''),
          'Nhân lực khai báo' + (plannedW ? ' / kế hoạch' : ' (kế hoạch UNKNOWN)'),
          'HSSE nhà thầu: ' + m.organization.hseStaff.length + ' · Giám sát: '
            + m.organization.supervisors.length + ' · Có mặt thực tế: UNKNOWN nếu chưa điểm danh',
          '#/ws-ops?coll=workers')
      + kpiCard(m.mobilization.equipment.length, 'Thiết bị đã đăng ký',
          'Đang sử dụng: ' + m.mobilization.equipment.filter(function (e) {
            return /dang su dung/.test(norm(e.status));
          }).length, '#/ws-ops?coll=equipment')
      + kpiCard(openNcr.length + ' NCR · ' + openStop.length + ' Stop',
          'NCR/CAPA/Stop Work đang mở',
          'CAPA mở: ' + openCapa.length + ' · Sự cố: ' + m.assurance.incidents.length
            + ' · CC chưa hiệu lực: ' + ccBad.length + '/' + m.assurance.criticalControls.length,
          '#/ws-ops?coll=ncrs', (openNcr.length || openStop.length) ? 'warn' : 'good')
      + '</div>'
      + progressBar(m.obligations.verified || 0, m.obligations.denominator,
          'Compliance overview — nghĩa vụ đã xác minh / mẫu số còn áp dụng')
      + m.contracts.map(function (x) {
          return x.register ? progressBar(x.register.mandatorySatisfied, x.register.mandatory,
            'Hồ sơ bắt buộc đạt ' + x.contract.id) : '';
        }).join('');
    /* Ngoại lệ trước */
    var exceptions = [];
    var taskTitleById = {};
    (m.obligations.tasks || []).forEach(function (t) { taskTitleById[t.id] = t.title; });
    m.obligations.escalations.slice(0, 6).forEach(function (e) {
      exceptions.push({ label: 'Nghĩa vụ quá hạn ' + e.overdueDays + ' ngày: '
          + (taskTitleById[e.taskId] || e.taskId),
        sub: 'Escalation ' + e.level + ' · báo ' + e.notify,
        href: '#/ws-contractors?c=' + encodeURIComponent(c.id) + '&tab=obligations&task=' + encodeURIComponent(e.taskId) });
    });
    openStop.forEach(function (x) {
      exceptions.push({ label: 'Stop Work ' + x.id + ' — ' + x.status,
        sub: (x.zone || '') + ' · ' + (x.reason || x.title || ''),
        href: '#/ws-ops?coll=stopWorks&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || '') });
    });
    ccBad.forEach(function (x) {
      exceptions.push({ label: 'CC chưa Có hiệu lực: ' + x.id + ' · ' + (x.name || '') + ' — ' + x.status,
        sub: (x.zone || '') + ' · ' + x.contractId,
        href: '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || '') });
    });
    openNcr.forEach(function (n) {
      exceptions.push({ label: 'NCR ' + n.id + ': ' + (n.title || '') + ' — ' + n.status,
        sub: 'Phụ trách ' + (n.owner || n.assignee || 'chưa ghi — UNKNOWN')
          + ' · hạn ' + (dateOf(n.dueDate || n.date) || 'chưa ghi — UNKNOWN'),
        href: '#/ws-ops?coll=ncrs&id=' + encodeURIComponent(n.id) + '&contract=' + encodeURIComponent(n.contractId || '') });
    });
    highRiskPlans.forEach(function (w) {
      exceptions.push({ label: 'Việc rủi ro cao: ' + w.id + ' · ' + w.name + ' — ' + w.status,
        sub: (w.zone || 'UNKNOWN khu vực') + ' · giám sát ' + (w.supervisorId || 'chưa khai — UNKNOWN'),
        href: '#/ws-register?contract=' + encodeURIComponent(w.contractId) });
    });
    html += '<section class="panel v7-layer c360-exceptions' + (exceptions.length ? ' v7-alert' : '') + '">'
      + '<h3>Ngoại lệ cần xử lý trước (' + exceptions.length + ')</h3>'
      + (exceptions.length ? itemsHtml(exceptions, 10)
        : '<p class="muted small">Không có ngoại lệ được ghi nhận. Thiếu dữ liệu (UNKNOWN ở trên) '
          + 'không đồng nghĩa an toàn.</p>')
      + '<p><a class="btn btn-sm" href="#/ws-contractors?c=' + encodeURIComponent(c.id)
      + '&tab=obligations">Mở Obligation Center</a> '
      + '<a class="btn btn-sm" href="#/ws-ops?coll=ptw">PTW mô phỏng</a></p></section>';
    /* Chi tiết drawer */
    function drawer(title, inner, open) {
      return '<details class="v7-drawer"' + (open ? ' open' : '') + '><summary>' + esc(title)
        + '</summary><div class="v7-drawer-body">' + inner + '</div></details>';
    }
    html += drawer('Tổ chức / nhân sự chủ chốt / định biên HSE / giám sát',
      '<p>Nhân sự chủ chốt: <b>' + m.organization.keyPersonnel.length + '</b> · HSSE nhà thầu: <b>'
      + m.organization.hseStaff.length + '</b> · Giám sát trực tiếp: <b>' + m.organization.supervisors.length
      + '</b> · Lao động kế hoạch: ' + (plannedW || 'UNKNOWN — chưa khai')
      + (m.organization.staffing
        ? '<br>Định biên HSSE theo phạm vi: nhu cầu '
          + (m.organization.staffing.required == null ? 'UNKNOWN' : m.organization.staffing.required)
          + ' · thực tế ' + m.organization.staffing.actual
          + ' · chênh lệch ' + (m.organization.staffing.gap == null ? 'UNKNOWN' : m.organization.staffing.gap)
          + ' · giám sát nhu cầu '
          + (m.organization.staffing.supervisorRequired == null ? 'UNKNOWN' : m.organization.staffing.supervisorRequired)
          + ' · thực tế ' + m.organization.staffing.supervisorActual
          + ' · chênh lệch ' + (m.organization.staffing.supervisorGap == null ? 'UNKNOWN' : m.organization.staffing.supervisorGap)
          + '<br><span class="muted small">Cơ sở: ' + esc(m.organization.staffing.basis)
          + ' · ' + esc(m.organization.staffing.status) + '</span>'
        : '')
      + '<br><span class="muted small">' + esc(m.organization.ratioNote) + '</span></p>'
      + listOrEmpty(m.organization.keyPersonnel.map(function (w) {
          return li(w.id + ' · ' + (w.name || '') + ' — ' + (w.role || ''),
            'Induction: ' + (w.inductionCompleted ? 'đã xác nhận' : 'chưa xác nhận — UNKNOWN') + ' · ' + w.contractId,
            '#/ws-ops?coll=workers&id=' + encodeURIComponent(w.id));
        }), 'Chưa ghi nhận nhân sự chủ chốt (giám sát/HSSE/chỉ huy) — UNKNOWN.'));
    html += drawer('Huy động người / thiết bị / năng lực / chứng chỉ',
      m.contracts.map(function (x) {
        var mob = x.mobilization;
        return mob ? '<p><b>' + esc(x.contract.id) + '</b>: lao động đủ điều kiện '
          + mob.workers.eligible + '/' + mob.workers.total + ' · thiết bị đủ điều kiện '
          + mob.equipment.eligible + '/' + mob.equipment.total
          + ' · hồ sơ thiếu bắt buộc ' + mob.mandatoryGaps.length + '</p>'
          + progressBar(mob.workers.eligible, mob.workers.total, 'Lao động đủ điều kiện ' + x.contract.id)
          : '';
      }).join('')
      + '<p class="muted small">Chứng chỉ đào tạo ghi nhận: ' + m.mobilization.training.length
      + ' (chờ xác minh không tính còn hiệu lực). Chi tiết từng người/thiết bị ở tab Tổ chức/Thiết bị.</p>');
    html += drawer('Công việc / rủi ro trọng yếu / PTW / SIMOPS',
      listOrEmpty(m.work.plans.map(function (w) {
          var hr = workTypesOf([w.workType, w.scope]).length > 0;
          return li(w.id + ' · ' + w.name + ' — ' + w.status + (hr ? ' [RỦI RO CAO: '
              + workTypesOf([w.workType, w.scope]).join(', ') + ']' : ''),
            (w.zone || 'UNKNOWN khu vực') + ' · ' + (dateOf(w.plannedStartDate) || 'UNKNOWN') + ' → '
              + (dateOf(w.plannedEndDate) || 'UNKNOWN') + ' · giám sát ' + (w.supervisorId || 'chưa khai — UNKNOWN'),
            '#/ws-register?contract=' + encodeURIComponent(w.contractId));
        }), 'Chưa có kế hoạch công việc — UNKNOWN công việc sắp tới.')
      + listOrEmpty(m.work.ptw.map(function (x) {
          return li('PTW ' + x.id + ' · ' + (x.title || '') + ' — ' + x.status
            + ' [MÔ PHỎNG · PENDING APPROVAL]',
            (x.zone || '') + ' · SWMS ' + (x.swmsId || 'UNKNOWN') + ' · bằng chứng ' + (x.evidenceRef || 'UNKNOWN'),
            '#/ws-ops?coll=ptw&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || ''));
        }), 'Chưa ghi nhận PTW (mô phỏng).')
      + '<p class="muted small">PTW đang mở: ' + ptwOpen.length + '/' + m.work.ptw.length + ' ghi nhận'
      + (m.work.simops.length ? ' · SIMOPS liên quan: ' + m.work.simops.map(function (s) {
          return esc(s.id + ' ' + s.status);
        }).join(' · ') : ' · Chưa ghi nhận SIMOPS liên quan') + '</p>');
    html += drawer('Critical Control / inspection / NCR / CAPA / sự cố',
      listOrEmpty(m.assurance.criticalControls.map(function (x) {
          return li('CC ' + x.id + ' · ' + (x.name || '') + ' — ' + x.status,
            (x.zone || '') + (x.verificationEvidenceRef ? ' · bằng chứng ' + x.verificationEvidenceRef : ' · chưa có mã bằng chứng xác minh — UNKNOWN'),
            '#/ws-ops?coll=criticalControls&id=' + encodeURIComponent(x.id) + '&contract=' + encodeURIComponent(x.contractId || ''));
        }), 'Chưa đăng ký Critical Control — UNKNOWN, không kết luận an toàn.')
      + '<p class="muted small">Inspection: ' + m.assurance.inspections.length
      + ' · NCR mở: ' + openNcr.length + '/' + m.assurance.ncrs.length
      + ' · CAPA mở: ' + openCapa.length + '/' + m.assurance.capas.length
      + ' · Sự cố: ' + m.assurance.incidents.length + ' · Stop Work mở: ' + openStop.length + '</p>');
    html += drawer('Scorecard / eligibility / báo cáo',
      m.contracts.map(function (x) {
        var sc = x.scorecard;
        return '<p><b>' + esc(x.contract.id) + '</b> · Eligibility: <b>'
          + esc(x.eligibility
            ? (x.eligibility.status === 'Được phép làm việc'
              ? 'Đủ điều kiện huy động G3 — bắt đầu việc theo EA từng phạm vi'
              : x.eligibility.status)
            : 'UNKNOWN') + '</b>'
          + '<br>Scorecard (tách Operational KPI; thang điểm/hệ quả PENDING APPROVAL): '
          + (sc && sc.performanceRating && sc.performanceRating.score != null
            ? sc.performanceRating.score + ' (hạng ' + sc.performanceRating.grade + ')'
            : 'N/A — Chưa đủ dữ liệu (UNKNOWN, không hiển thị 0 giả)')
          + ' · <a href="#/ws-reports">Xuất báo cáo</a></p>';
      }).join('') || '<p class="muted small">Chưa có hợp đồng để đánh giá.</p>');
    html += drawer('Lịch sử quyết định / bằng chứng',
      listOrEmpty(m.decisions.authorizations.map(function (a) {
          return li('EA ' + a.id + ' · ' + a.workPlanId + ' — ' + a.status,
            'Cấp bởi ' + (a.issuedBy || 'UNKNOWN') + ' · ' + dateOf(a.issuedAt) + ' · phạm vi: ' + (a.scope || ''),
            '#/ws-register?contract=' + encodeURIComponent(a.contractId));
        }), 'Chưa có Execution Authorization (EA phạm vi).')
      + listOrEmpty(m.decisions.audit.slice(0, 8).map(function (a) {
          return li(a.action + ' — ' + (a.actor || ''), String(a.detail || '').slice(0, 220), null);
        }), 'Chưa có nhật ký quyết định liên quan.'));
    return html;
  }

  return {
    buildContext: buildContext, buildEvents: buildEvents, EVENT_REGISTRY: EVENT_REGISTRY,
    syncObligationTasks: syncObligationTasks,
    submitTaskEvidence: submitTaskEvidence, verifyTaskEvidence: verifyTaskEvidence,
    obligationGateEvaluate: obligationGateEvaluate,
    obligationGateBlockers: obligationGateBlockers,
    obligationGateReasons: obligationGateReasons,
    validateEvidenceRecord: validateEvidenceRecord,
    EVIDENCE_SCOPE_MATRIX: EVIDENCE_SCOPE_MATRIX,
    evidenceScopeCheck: evidenceScopeCheck,
    repairEvidenceScope: repairEvidenceScope,
    dailyCommand: dailyCommand, contractor360Model: contractor360Model,
    renderDaily: renderDaily, render360: render360, renderObligations: renderObligations,
    filterObligations: filterObligations, OBLIGATION_VIEWS: OBLIGATION_VIEWS,
    evidenceReuseCandidates: evidenceReuseCandidates,
    applyEvidenceToEquivalents: applyEvidenceToEquivalents,
    ptwReadiness: ptwReadiness, renderPtwWizard: renderPtwWizard, ptwModeLabel: ptwModeLabel,
    validateWorkAuthorization: validateWorkAuthorization,
    workTypesOf: workTypesOf, todayStr: todayStr
  };
});
