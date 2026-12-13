# Requirement & Obligation Engine — Kiến trúc (CCC V7, Giai đoạn 1, phần B)

**Trạng thái:** Giai đoạn 1, đã nối vào CCC (Daily/360 + cổng nghĩa vụ
EA/PTW), chưa merge main/deploy, dừng Acceptance Gate.
**Baseline:** OWNER DECISION V2.0 Direct Contractor Governance (anh Thắng, 13/12/2026);
gap analysis 13/12/2026 + Phụ lục 01 (59 tài liệu/JGCS) + Phụ lục 02 (36 giả định Mode 2).
**File:** `apps/contractor-command-center/js/obligation-library.js` (dữ liệu),
`js/obligation-engine.js` (engine thuần), `tests/test-obligation-engine.js` (76 test).

## 1. Mô hình dữ liệu

### 1.1 Nghĩa vụ (obligation) — yêu cầu truy vết nguồn, 107 mục

| Trường | Ý nghĩa |
|---|---|
| `id` | Mã nghĩa vụ `OBL-<DOMAIN>-<NN>` (PQ/MOB/IND/SWMS/PTW/SIM/CC/INS/NCR/INC/EMG/SEC/EQ/HLT/ENV/WRK/GOV) |
| `title`, `domain` | Nội dung nghĩa vụ + nhóm vận hành |
| `source.docs[]` | Mã tài liệu LNG-xxxx trong 59 tài liệu (0811/0990 tách bản) |
| `source.clause` | Điều khoản § **chỉ khi Phụ lục 01 kiểm chứng được**; thiếu ghi rõ "chưa xác định điều khoản" |
| `source.page` | "chưa xác định trang" toàn bộ (chỉ biết LNG-0250 tổng 59 trang) — không bịa trang |
| `source.version` | Rev. A cho LNG-0250; còn lại "chưa xác định phiên bản (bản chuyển đổi)" |
| `classification` | `LAW` (5) / `CONTRACT` (28) / `PROJECT STANDARD` (61) / `PROPOSED` (13) |
| `appliesTo` | `subjectType` (project/contract/worker/equipment/workPackage) + `condition` (phases, scopes, workTypesAny, rolesAny, equipmentTypesAny, riskMin, requiresFlag) + mô tả đối tượng |
| `phases[]`, `workTypes[]`, `riskLevel` | Giai đoạn / loại công việc / mức rủi ro (low→life-critical) |
| `roles` | `perform` / `verify` / `approve` — vai "Nhà thầu chính" gốc đã chuyển hoá sang Ban HSSE/Ban thi công |
| `authorityStatus`, `pendingRef` | `VERIFIED REQUIREMENT` hoặc `PENDING APPROVAL` + P1–P20 (43 nghĩa vụ pending) |
| `trigger` | `once` (anchor + dueOffsetDays) / `periodic` (anchor + frequencyDays) / `event` (event + dueOffsetHours/Days, null = không hạn cứng) + `dueRule` ghi căn cứ hạn |
| `evidence` | `required` + `acceptance` (tiêu chí đạt) + `drLinks[]` mã DR-xx-xx của Document Register |
| `nonCompliance` | `level` (LOW→CRITICAL) + thang `escalation[]` (afterDays/level/notify) + `blocking{blocks[], hard}` |

**Không nhân bản Document Register:** nghĩa vụ trùng yêu cầu hồ sơ chỉ liên kết
`evidence.drLinks` tới 94/127 mã DR hiện có; thư viện không định nghĩa lại mục hồ sơ.
`validateLibrary(library, registerCodes)` kiểm chứng mọi mã liên kết tồn tại.

**7 tài liệu thiếu nguyên văn** (0200V PTW, 0002V kiểm toán, 0003V môi trường,
0105V BBS, 0220V khen thưởng, 0500V đào đất, 0820V rượu/ma tuý) nằm ở
`missingDocuments[]`; nghĩa vụ chạm các mảng này ghi rõ "xây mới theo nguyên tắc
viện dẫn", phân loại PROPOSED/PENDING tương ứng — không ghi là quy trình gốc.

### 1.2 Nhiệm vụ (task instance) — một lần phải thực hiện nghĩa vụ

Sinh bởi engine, id xác định: `<OBL-ID>@<subjectType>:<subjectId>#<occurrenceKey>`
(`once` / `p<kỳ>` / `ev:<eventId>`) → sinh lại với `existingTasks` không trùng.
Mang theo: hạn `dueAt`, vai trò, bằng chứng yêu cầu + tiêu chí đạt, `drLinks`,
điều kiện chặn, thang escalation, cờ `authorityPending` + `pendingRef`, nguồn truy vết,
`state` (OPEN/SUBMITTED/VERIFIED/REJECTED), bằng chứng đã nộp, lịch sử thao tác.

## 2. Vòng đời nghĩa vụ → nhiệm vụ → bằng chứng → xác minh

```
Nghĩa vụ (thư viện, truy vết 59 tài liệu)
  │  generateTasks(context) — khớp điều kiện áp dụng theo
  │  hợp đồng/giai đoạn/nhân lực/thiết bị/gói việc + sự kiện
  ▼
Nhiệm vụ OPEN ──(tới leadDays)──► DUE_SOON/DUE ──(quá hạn)──► OVERDUE + escalation E1→E3
  │ submitEvidence(ref)                     │ blockingFor(action) chặn cổng
  ▼                                         ▼ (SITE_ACCESS, PTW_ISSUE, WORK_START...)
SUBMITTED ──verifyTask(approve, người ≠ người nộp)──► VERIFIED (gỡ chặn)
          └─verifyTask(reject)──► REJECTED ──reopenTask──► OPEN
```

- Tách người nộp bằng chứng / người xác minh là rule cứng của engine
  (`SELF_VERIFY_FORBIDDEN`), giữ nguyên nguyên tắc checker không tự kết luận.
- **Cổng thật (QA vòng 1):** `blockingFor` nối vào `authorizeExecution`
  (`WORK_START`), `issuePTW`/`reissuePTW` + `addOperational('ptw')`
  (`PTW_ISSUE`) qua `WsCore.obligationGateReasons`. Chỉ nhiệm vụ **đã sinh**,
  đúng phạm vi hợp đồng/project (hoặc không gắn phạm vi — fail-closed),
  `blocking.blocks` chứa hành động, chưa `VERIFIED`, đã tới hạn hoặc không
  hạn cứng mới chặn kèm danh sách; nhiệm vụ kỳ tương lai chưa tới hạn không
  chặn oan, workspace chưa sinh nhiệm vụ không bị cổng nghĩa vụ chặn (gate
  hồ sơ/tổ đội/SWMS/CC vẫn chặn). Evidence nộp phải là mã có cấu trúc như
  chuẩn P0 (`evidenceStructured`), ref `x` bị chặn khi nộp và khi xác minh.
- Nhiệm vụ thuộc nghĩa vụ PENDING APPROVAL vẫn sinh + vẫn chặn an toàn, nhưng
  xác minh ghi `verificationAuthority = "PENDING APPROVAL (P…)"` — engine không
  biến thẩm quyền chưa duyệt thành quy định.
- Định kỳ: sinh kỳ quá hạn gần nhất + các kỳ trong `horizonDays`, trần
  120 kỳ/đối tượng chống sinh vô hạn; không sinh toàn bộ lịch sử.
- Sự kiện gắn đối tượng chỉ sinh cho đối tượng đó; nghĩa vụ cấp project
  (vd issuer PTW) phản ứng mọi sự kiện cùng loại. Sự kiện hết hạn hồ sơ
  (`DOCUMENT_EXPIRY`) do Document Register phát — engine không tự đọc register.

## 3. API tích hợp (cho luồng tích hợp nối Contractor 360 / Daily Command Center / vertical slice)

```js
const Library = CCC.ObligationLibrary;   // hoặc require() trong Node
const Engine  = CCC.ObligationEngine;

Engine.validateLibrary(Library, registerCodes)   // {ok, errors, warnings}
Engine.coverage(Library)                          // độ bao phủ truy vết 59 tài liệu
const { created, skippedExisting, skippedNoAnchor } = Engine.generateTasks(Library, {
  project:      { id, phase, constructionStart, commissioningStart },
  contracts:    [{ id, contractorId, phase, scope, tenderDate, awardDate, mobilizationDate, workTypes, riskLevel }],
  workers:      [{ id, contractId, contractorId, startDate, roles[] }],
  equipment:    [{ id, contractId, contractorId, arrivalDate, equipmentType }],
  workPackages: [{ id, contractId, contractorId, plannedStart, workTypes[], riskLevel }],
  events:       [{ id, type, occurredAt, subjectId?, contractId? }]
}, { now, horizonDays: 90, existingTasks });

Engine.taskStatus(task, now)          // VERIFIED|SUBMITTED|OVERDUE|DUE|DUE_SOON|NOT_DUE|OPEN_NO_DUE
Engine.overdueDays(task, now)
Engine.escalationLevel(task, now)     // {level, notify} | null
Engine.blockingFor(tasks, 'PTW_ISSUE', now, { strictGate: true })  // cổng cứng vertical slice
Engine.submitEvidence(task, { ref, drCode }, actor, at)
Engine.verifyTask(task, 'approve'|'reject', actor, at, note)
Engine.reopenTask(task, actor, at, reason)
Engine.summarize(tasks, now)          // Daily Command Center: byStatus/byDomain/overdue/blockingNow
Engine.contractor360(tasks, { contractId } /* hoặc contractorId */, now)  // + escalations
```

Điểm nối dự kiến: context lấy từ workspace hiện có (hợp đồng/lao động/thiết bị/
gói việc của huy động 4 cấp), sự kiện từ workflow PTW/sự cố/register hết hạn;
`tasks[]` lưu cùng workspace (IndexedDB/backup hiện có) — engine không tự lưu,
không DOM, chạy offline và phía server sau này (lõi thuần như rules hiện tại).
Hành động chặn chuẩn: `CONTRACT_AWARD, MOBILIZATION, SITE_ACCESS,
SITE_ACCESS_EQUIPMENT, WORK_START, PTW_ISSUE, PTW_RECEIVE, CHEMICAL_USE,
MATERIAL_EXIT, DEMOBILIZATION_CLOSE, STARTUP`.

## 4. Độ bao phủ (chi tiết: TRACEABILITY-COVERAGE.md)

- **107 nghĩa vụ** / 12 domain; vertical slice đủ: tiền kiểm 7, huy động 7,
  induction/năng lực 10, SWMS/JSA/START 6, PTW/SIMOPS 10, Critical Control/
  kiểm tra/NCR-CAPA 9, sự cố/ứng cứu 12, an ninh 7, thiết bị 12,
  sức khỏe/PPE/môi trường 8, việc rủi ro cao 7, quản trị/đánh giá 12.
- **57/59 tài liệu** có ít nhất một nghĩa vụ truy vết; **10 tài liệu** truy vết
  tới điều khoản kiểm chứng được (LNG-0001, 0004, 0100, 0110, 0120, 0130, 0210,
  0250, 0520, 0700); 47 tài liệu mới ở mức tài liệu (điều khoản chưa xác định
  — ghi rõ từng nghĩa vụ, không bịa; nghĩa vụ có cả điều khoản kiểm chứng lẫn
  phần chưa xác định được tính thận trọng vào nhóm mức tài liệu).
- **Chưa truy vết: LNG-0170** (báo cáo lựa chọn địa điểm, bối cảnh) và
  **LNG-0305** (quy trình văn phòng) — không có nghĩa vụ vận hành nhà thầu;
  cần rà soát nguyên văn nếu muốn truy vết kỹ thuật từng tài liệu chuyên ngành
  (giàn giáo/điện/cẩu/môi trường/xã hội) xuống điều khoản.

## 5. Giới hạn & PENDING

- Thang escalation mặc định + một số tần suất kiểm chứng (tuần/tháng/quý) và
  mốc cảnh báo hết hạn (14/30 ngày) là **đề xuất vận hành PROPOSED**, ghi rõ
  trong `dueRule`/đầu file thư viện — cần duyệt cùng P13, không phải quy định gốc.
- 43/107 nghĩa vụ mang `PENDING APPROVAL` (P1–P20): phân cấp issuer PTW (P2),
  hiệu lực/LOTO/thử khí (P3), khởi động lại sau đình chỉ (P4), life-critical
  SWMS (P5), ma trận SIMOPS (P6), tiền kiểm (P7), scorecard (P8), điểm đạt
  induction (P9), chuẩn năng lực (P10), phê duyệt thiết bị/thẻ (P11),
  rượu/ma tuý (P12), thang phát hiện (P13), OSC/IC (P14), chỉ huy SEC (P15),
  chủ trì họp (P16), viết mới 7 tài liệu (P18), buộc rời dự án (P19),
  khen thưởng (P20). P17 (tái ban hành LNG-0250 bắt buộc hợp đồng) là điều
  kiện nền ghi ở metadata tài liệu, không gắn một nghĩa vụ riêng.
- Engine đã nối UI/workspace (Daily/360, cổng EA/PTW) ở Giai đoạn 1; chưa có phân quyền thật
  theo pháp nhân (C-07/C-08 Phụ lục 02), chưa đọc Document Register trực tiếp
  (caller truyền `registerCodes` + phát sự kiện hết hạn).
- Test: `node tests/test-obligation-engine.js` → **76 PASS / 0 FAIL** (13/12/2026),
  gồm điều kiện áp dụng, định kỳ, sự kiện, quá hạn/escalation/chặn, không trùng,
  liên kết DR tồn tại trong 127 mục, tách người nộp/xác minh.
