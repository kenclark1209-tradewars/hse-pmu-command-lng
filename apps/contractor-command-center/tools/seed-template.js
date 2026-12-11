// CCC.Seed — state gốc + generator đủ quy mô cho Contractor Command Center DEMO.
// DỮ LIỆU GIẢ LẬP — GIẢ ĐỊNH, chỉ dùng để chạy thử thiết kế, KHÔNG phải số liệu thật.
// Nguồn nhúng: 10-mock-data.json + 10-mock-transactions.json (V1.1, 11/12/2026).
//   - PTW/NCR/sự cố/CC: lấy quần thể giao dịch đầy đủ trong 10-mock-transactions.json
//     làm chuẩn (85 PTW mở, 23 NCR mở, 14 sự cố, 12 CC); 10 PTW / 12 NCR / 8 sự cố
//     trong 10-mock-data.json chỉ là tập con trùng lặp nên KHÔNG gộp (tránh đếm trùng).
//   - workers: fixture nhỏ 118 lao động mẫu + 370 WorkHoursRecord, kèm samplingWeight
//     đại diện ~4,8 triệu giờ — CHỈ đủ kiểm thử công thức, KHÔNG dùng để chứng minh
//     dashboard (xem samplingMethod trong file giao dịch).
// RR-01: gates là mảng độc lập theo từng hợp đồng (G0–G7); WorkPlan tách khỏi
// ExecutionAuthorization (tạo WorkPlan được ngay cả khi gate chưa đạt).
// Script nối tiếp; gán vào window.CCC. Vanilla JS, không dep.
(function () {
  'use strict';

  var MOCK = __MOCK_JSON__;
  var TX = __TX_JSON__;

  var VERSION = 'ccc-demo-v1';
  var SNAPSHOT = '2026-12-11T07:00:00+07:00';
  var FULL_SCALE_SEED = 20261211;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // mulberry32 — PRNG seed cố định để generateFullScale cho kết quả giống hệt mỗi lần chạy.
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var GATE_DEFS = [
    { code: 'G0', type: 'Lập kế hoạch & quyết định Mode', scope: 'HSE Specification; quyết định Mode riêng từng hợp đồng' },
    { code: 'G1', type: 'Tiền kiểm', scope: 'Verdict tiền kiểm Đạt / Đạt có điều kiện (HSEIP) / Không đạt' },
    { code: 'G2', type: 'Đấu thầu & trao thầu', scope: 'HSE Plan thành phần hợp đồng; khai báo NTP; hợp đồng đã ký' },
    { code: 'G3', type: 'Huy động — readiness gate', scope: 'Stage-gate R1–R14; người bấm "cho phép làm việc" theo GATE_APPROVER (Q3 P-A sửa đổi)' },
    { code: 'G4', type: 'Bắt đầu từng công việc', scope: '7 điều kiện G4-1..G4-7 theo từng Task/WorkPackage' },
    { code: 'G5', type: 'Thi công & kiểm soát', scope: 'PTW, NCR, Stop Work, sự cố, kiểm tra/audit 3 lớp' },
    { code: 'G6', type: 'Rút quân', scope: 'Checklist rút quân + MoC' },
    { code: 'G7', type: 'Đánh giá cuối & đóng hợp đồng', scope: 'Scorecard 4 đầu ra; xếp hạng; Do Not Use; hồ sơ bàn giao' }
  ];

  // Trạng thái gate suy ra từ vòng đời + stageGateState của hợp đồng (file 06 §2).
  function gateStatusFor(lifecycle, stageGate, code) {
    var idx = GATE_DEFS.findIndex(function (g) { return g.code === code; });
    var cond = stageGate === 'Đạt có điều kiện';
    switch (lifecycle) {
      case 'Đã đóng hợp đồng': return 'Đạt';
      case 'Đang rút quân': return idx <= 5 ? 'Đạt' : (idx === 6 ? 'Đang thực hiện' : 'Chưa áp dụng');
      case 'Đang thi công': return idx <= 3 ? (cond ? 'Đạt có điều kiện' : 'Đạt') : (idx <= 5 ? 'Đang thực hiện' : 'Chưa áp dụng');
      case 'Đang huy động': return idx <= 2 ? 'Đạt' : (idx === 3 ? 'Đang thực hiện' : 'Chưa áp dụng');
      case 'Đã trao thầu': return idx <= 2 ? 'Đang thực hiện' : 'Chưa áp dụng';
      case 'Tạm đình chỉ': return idx <= 3 ? (cond ? 'Đạt có điều kiện' : 'Đạt') : (idx <= 5 ? 'Đang thực hiện' : 'Chưa áp dụng');
      default: return 'Chưa áp dụng';
    }
  }

  function buildGates(contracts) {
    var gates = [];
    contracts.forEach(function (c) {
      GATE_DEFS.forEach(function (def) {
        var status = gateStatusFor(c.lifecycleState, c.stageGateState, def.code);
        // G0–G2 trước khi ký: contractId nullable — với hợp đồng mới "Đã trao thầu"
        // (chưa huy động), gate tiền hợp đồng liên kết qua contractorId, chưa gắn contractId.
        var preSigning = (c.lifecycleState === 'Đã trao thầu') && (def.code === 'G0' || def.code === 'G1' || def.code === 'G2');
        gates.push({
          id: 'GATE-' + c.id + '-' + def.code,
          contractId: preSigning ? null : c.id,
          contractorId: c.contractorId,
          gateCode: def.code,
          type: def.type,
          scope: (c.scope || '') + ' — ' + (c.zone || ''),
          version: 1,
          status: status,
          validFrom: c.awardedDate || null,
          validUntil: null,
          reassessmentDue: status === 'Đạt có điều kiện' ? '2026-12-25' : null,
          history: [{ at: SNAPSHOT, by: 'system', from: null, to: status, note: 'Khởi tạo từ vòng đời hợp đồng (RR-01 — gate độc lập theo từng hợp đồng).' }]
        });
      });
    });
    return gates;
  }

  function mergeById(a, b) {
    var map = {};
    (a || []).concat(b || []).forEach(function (r) { if (r && r.id) map[r.id] = r; });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  // NCR mở: tách 3 mốc (hạn EPC khắc phục / hạn Owner xác minh / đóng chính thức).
  // Fixture chỉ có 1 dueDate → verificationDueDate = dueDate (ghi rõ: dữ liệu thật
  // tách 2 hạn riêng); officiallyClosed=false với mọi NCR mở.
  function enrichNCRs(ncrs) {
    return (ncrs || []).map(function (r) {
      var n = clone(r);
      n.remediationDueDate = r.dueDate || null;
      n.verificationDueDate = r.dueDate || null;
      n.officiallyClosed = false;
      return n;
    });
  }

  function baseSeed() {
    var contracts = clone(MOCK.contracts);
    var gates = buildGates(contracts);

    // WorkPlan tách khỏi ExecutionAuthorization (RR-01): 3 WorkPackage có sẵn trong
    // mock đều thuộc hợp đồng G3 đã đạt nên có ExecutionAuthorization; thêm 1
    // WorkPlan demo cho hợp đồng chưa đủ điều kiện (chỉ tạo được, chưa được phép làm).
    var workPlans = clone(MOCK.workPackages).map(function (wp) {
      return {
        id: wp.id, contractId: wp.contractId, name: wp.name, scope: wp.scope, zone: wp.zone,
        status: wp.status, plannedStartDate: wp.plannedStartDate, plannedEndDate: wp.plannedEndDate,
        actualStartDate: wp.actualStartDate || null, actualEndDate: wp.actualEndDate || null,
        supervisorId: wp.supervisorId || null, executionAuthorizationId: null
      };
    });
    var holdContract = contracts.find(function (c) { return c.stageGateState === 'Chưa đủ điều kiện'; });
    if (holdContract) {
      workPlans.push({
        id: 'WP-DEMO-HOLD-01', contractId: holdContract.id,
        name: 'Công việc demo — chờ G3 (chưa đủ điều kiện)',
        scope: 'Demo RR-01: WorkPlan tạo được ngay cả khi gate chưa đạt; chỉ ExecutionAuthorization bị chặn.',
        zone: holdContract.zone, status: 'Đã lập — chờ G3',
        plannedStartDate: null, plannedEndDate: null,
        actualStartDate: null, actualEndDate: null, supervisorId: null,
        executionAuthorizationId: null
      });
    }
    var executionAuthorizations = [];
    workPlans.forEach(function (wp) {
      if (wp.id === 'WP-DEMO-HOLD-01') return;
      var gate = gates.find(function (g) { return g.contractId === wp.contractId && g.gateCode === 'G3'; });
      if (gate && (gate.status === 'Đạt' || gate.status === 'Đạt có điều kiện')) {
        var auth = {
          id: 'EA-' + wp.id, workPlanId: wp.id, contractId: wp.contractId,
          gateCode: 'G3', gateId: gate.id, gateStatus: gate.status,
          status: 'Đã cấp', issuedBy: gate.status === 'Đạt có điều kiện' ? 'A1' : 'A2',
          issuedAt: SNAPSHOT, scope: gate.scope
        };
        executionAuthorizations.push(auth);
        wp.executionAuthorizationId = auth.id;
      }
    });

    // Stop Work: gắn CC liên quan để Rules kiểm tra "đủ xác minh" trước khi gỡ.
    var stopWorks = clone(TX.stopWorkRecords).map(function (sw) {
      var s = clone(sw);
      s.linkedCriticalControlIds = s.id === 'SW-014' ? ['CC-07'] : (s.id === 'SW-011' ? ['CC-08'] : []);
      s.linkedNcrIds = s.id === 'SW-014' ? ['NCR-118'] : [];
      s.safeStateConfirmed = false;
      s.steps = [];
      s.resumed = false;
      return s;
    });

    var state = {
      version: VERSION,
      snapshot: 'Tháng T18 (Giai đoạn 2, cao điểm) — GIẢ ĐỊNH',
      snapshotDatetime: SNAPSHOT,
      scale: 'fixture',
      formulaVersion: 'Scorecard v1.1 — band scoring MVP (OWNER DECISION V1.1 (b))',
      weights: { cc: 30, assurance: 25, cow: 15, ncrcapa: 15, competency: 15 },
      meta: {
        project: 'Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)',
        status: 'DỮ LIỆU GIẢ LẬP — GIẢ ĐỊNH, chỉ dùng để chạy thử thiết kế, KHÔNG phải số liệu thật của dự án. Không tên thật, không CCCD/hộ chiếu thật, không dữ liệu cá nhân thật.',
        period: '2026-12 (tháng T18)',
        fixtureNote: 'Fixture nhỏ: 118 lao động mẫu / 370 WorkHoursRecord, samplingWeight đại diện ~4,8 triệu giờ — chỉ đủ kiểm thử công thức KPI, KHÔNG dùng để chứng minh dashboard. Dùng generateFullScale() để có 3.000 lao động.',
        sources: ['10-mock-data.json (V1.1)', '10-mock-transactions.json (V1.1)']
      },
      currentRole: 'A1',
      hsseTeam: clone(MOCK.hsseTeam),
      contractors: clone(MOCK.contractors),
      contracts: contracts,
      relationships: clone(MOCK.contractRelationships),
      prequalifications: clone(MOCK.prequalifications),
      scorecardCompany: clone(MOCK.scorecardCompany),
      gates: gates,
      gateAssessments: mergeById(MOCK.gateAssessments, TX.gateAssessments),
      gateItems: mergeById(MOCK.gateItems, TX.gateItems),
      workPlans: workPlans,
      executionAuthorizations: executionAuthorizations,
      tasks: clone(MOCK.tasks),
      shifts: clone(MOCK.shifts),
      workerAssignments: clone(MOCK.workerAssignments),
      ptw: clone(TX.ptwRecords),
      ptwClosed: clone(TX.ptwClosedSamples),
      ptwOtherSamples: clone(TX.ptwNonOpenSamples),
      criticalControls: clone(TX.criticalControlStatusSnapshot),
      controlVerifications: clone(TX.controlVerificationRecords),
      verificationChecks: clone(TX.verificationChecks),
      ncrs: enrichNCRs(TX.ncrOpenRecords),
      ncrsClosed: clone(TX.ncrClosedRecordsEPC02),
      capas: clone(TX.capaRecords),
      incidents: clone(TX.incidents),
      stopWorks: stopWorks,
      mocs: clone(MOCK.mocs),
      documents: clone(MOCK.documents),
      requirements: clone(MOCK.requirements),
      requirementVersions: clone(MOCK.requirementVersions),
      approvalRecords: clone(MOCK.approvalRecords),
      jsaAssessments: clone(TX.jsaAssessments),
      audits: clone(TX.audits),
      trainingRecords: clone(TX.trainingRecords),
      workers: clone(TX.workers),
      workHoursRecords: clone(TX.workHoursRecords),
      contractHoursYTD: clone(TX.contractHoursYTD),
      portalSubmissions: clone(TX.portalSubmissionSamples),
      duplicateCases: clone(TX.duplicateCases),
      disciplinaryActions: clone(MOCK.disciplinaryActions),
      workforceTotals: clone(MOCK.workforceTotals),
      kpisReference: clone(MOCK.kpis),
      delegations: [
        // Ví dụ ủy quyền hợp lệ (Q3 P-A sửa đổi): A1 ủy quyền A2 gỡ SW-014.
        { id: 'DEL-001', delegator: 'A1', delegatee: 'A2', scope: 'lift-stopwork', stopWorkId: 'SW-014', validFrom: '2026-12-10', validUntil: '2026-12-17', status: 'Có hiệu lực', note: 'Ủy quyền bằng văn bản (giả lập) — A2 chỉ gỡ được SW-014, không gỡ lệnh khác.' }
      ],
      doNotUseProposals: [],
      doNotUseDecisions: [],
      incidentResponses: [],
      auditLog: [
        { ts: SNAPSHOT, actor: 'system', action: 'seed-loaded', detail: 'baseSeed fixture nhỏ: 45 pháp nhân / 46 hợp đồng / 118 lao động mẫu (snapshot 11/12/2026 07:00+07).' }
      ]
    };
    return state;
  }

  // Generator đủ quy mô, seed cố định (mặc định 20261211): sinh 2 lần giống hệt.
  // Chỉ thay workforce (workers / workHoursRecords / trainingRecords); các quần thể
  // giao dịch khác (PTW/NCR/CC/sự cố...) giữ nguyên fixture và ghi rõ.
  // - 3.000 lao động phân bổ theo headcountPeak từng hợp đồng (largest remainder).
  // - worker → contract → zone nhất quán; mỗi lao động 1 bản ghi giờ YTD tổng hợp
  //   (samplingWeight = 1) nên không trùng giờ vô lý; Σ giờ = đúng 4.800.000.
  // - trainingRecords: 1 chứng chỉ/lao động, ~94% còn hiệu lực.
  function generateFullScale(seed) {
    var seedValue = (seed == null) ? FULL_SCALE_SEED : seed;
    var rng = mulberry32(seedValue);
    var state = baseSeed();
    var contracts = state.contracts;
    var hoursByContract = {};
    state.contractHoursYTD.forEach(function (r) { hoursByContract[r.contractId] = r.hoursWorkedYTD; });

    // Phân bổ 3.000 lao động theo headcountPeak (largest remainder, tối thiểu 1
    // lao động cho hợp đồng có headcountPeak > 0).
    var peaks = contracts.map(function (c) { return { id: c.id, peak: c.headcountPeak || 0 }; });
    var totalPeak = peaks.reduce(function (s, p) { return s + p.peak; }, 0);
    var counts = {};
    var assigned = 0;
    peaks.forEach(function (p) {
      var n = p.peak > 0 ? Math.max(1, Math.floor(3000 * p.peak / totalPeak)) : 0;
      counts[p.id] = n; assigned += n;
    });
    var remainders = peaks.map(function (p) {
      return { id: p.id, rem: (3000 * p.peak / totalPeak) - Math.floor(3000 * p.peak / totalPeak) };
    }).sort(function (a, b) { return b.rem - a.rem; });
    var i = 0;
    while (assigned < 3000 && i < remainders.length) { counts[remainders[i].id]++; assigned++; i++; }
    i = 0;
    while (assigned > 3000 && i < remainders.length) {
      var id = remainders[remainders.length - 1 - i].id;
      if (counts[id] > 1) { counts[id]--; assigned--; }
      i++;
    }

    var ROLES = ['Thợ hàn', 'Thợ lắp giàn giáo', 'Thợ điện', 'Thợ cơ khí', 'Lái cẩu', 'Giám sát', 'Thợ sơn', 'Thợ ống', 'Nhân viên vệ sinh công nghiệp', 'Thợ xây'];
    var workers = [];
    var workHoursRecords = [];
    var trainingRecords = [];
    var seq = 0;
    contracts.forEach(function (c) {
      var n = counts[c.id] || 0;
      if (!n) return;
      var totalHours = hoursByContract[c.id] || 0;
      // Chia giờ YTD của hợp đồng cho n lao động theo trọng số ngẫu nhiên (seeded),
      // làm tròn số nguyên, khớp từng giờ bằng largest remainder.
      var weights = [];
      var wSum = 0;
      for (var k = 0; k < n; k++) { var w = 0.5 + rng(); weights.push(w); wSum += w; }
      var hourShares = weights.map(function (w) { return Math.floor(totalHours * w / wSum); });
      var hourAssigned = hourShares.reduce(function (s, h) { return s + h; }, 0);
      var hourRem = totalHours - hourAssigned;
      var order = weights.map(function (w, idx) { return { idx: idx, frac: (totalHours * w / wSum) - Math.floor(totalHours * w / wSum) }; })
        .sort(function (a, b) { return b.frac - a.frac; });
      for (var j = 0; j < hourRem && j < order.length; j++) hourShares[order[j].idx]++;
      for (var m = 0; m < n; m++) {
        seq++;
        var wid = 'W-FS-' + String(seq).padStart(4, '0');
        var inducted = rng() < 0.991;
        var newWorker = rng() < 0.15;
        workers.push({
          id: wid, contractorId: c.contractorId, contractId: c.id, zone: c.zone,
          role: ROLES[Math.floor(rng() * ROLES.length)],
          inductionCompleted: inducted,
          inductionDate: inducted ? '2026-11-15' : null,
          nationalIdHmac: 'HMAC-GIA-DINH:' + wid,
          newWorkerUnder6Months: newWorker,
          note: 'Full-scale generated (seed ' + seedValue + ') — GIẢ ĐỊNH, không phải lao động thật.'
        });
        workHoursRecords.push({
          id: 'WH-FS-' + String(seq).padStart(4, '0'),
          workerId: wid, contractId: c.id, shiftId: null, weekCode: 'YTD',
          workDate: null, hoursWorked: hourShares[m], overtimeHours: 0,
          samplingWeight: 1, representedHours: hourShares[m],
          recordedByRole: 'A10', sourceContractorId: c.contractorId,
          status: 'Đã xác nhận', duplicateCaseId: null, complianceFlag: 'OK',
          note: 'Full-scale YTD aggregate — 1 bản ghi/lao động, không phải ngày-làm.'
        });
        var valid = rng() < 0.94;
        trainingRecords.push({
          id: 'TR-FS-' + String(seq).padStart(4, '0'),
          workerId: wid, contractorId: c.contractorId, contractId: c.id,
          trainingType: 'Induction', certificateType: 'Thẻ an toàn lao động',
          expiryDate: valid ? '2027-06-01' : '2026-11-01',
          status: valid ? 'Còn hiệu lực' : 'Hết hạn',
          recordedByRole: 'A9', note: 'Full-scale generated (seed ' + seedValue + ').'
        });
      }
    });

    state.workers = workers;
    state.workHoursRecords = workHoursRecords;
    state.trainingRecords = trainingRecords;
    state.scale = 'full';
    state.fullScaleSeed = seedValue;
    state.meta.fixtureNote = 'Dữ liệu đủ quy mô (seed ' + seedValue + '): 3.000 lao động / 46 hợp đồng, giờ YTD tổng hợp theo lao động (samplingWeight = 1), Σ = 4.800.000 giờ. Các quần thể PTW/NCR/CC/sự cố vẫn là fixture giao dịch (ghi rõ, không phóng đại).';
    state.workforceTotals = clone(state.workforceTotals);
    state.workforceTotals.headcountCurrentSnapshot = 3000;
    state.auditLog.push({ ts: SNAPSHOT, actor: 'system', action: 'full-scale-generated', detail: 'generateFullScale(seed=' + seedValue + '): 3.000 lao động, Σ giờ 4.800.000.' });
    return state;
  }

  window.CCC = window.CCC || {};
  window.CCC.Seed = {
    VERSION: VERSION,
    SNAPSHOT: SNAPSHOT,
    FULL_SCALE_SEED: FULL_SCALE_SEED,
    GATE_DEFS: GATE_DEFS,
    baseSeed: baseSeed,
    generateFullScale: generateFullScale,
    mulberry32: mulberry32
  };
})();
