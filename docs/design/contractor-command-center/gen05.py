# -*- coding: utf-8 -*-
"""Generator cho 05-database-schema-erd.html — Contractor Command Center.
Chay: python3 gen05.py  -> ghi ra 05-database-schema-erd.html cung thu muc.
Khong viet code app; chi sinh tai lieu thiet ke HTML."""
import html

OUT = "/home/hatch/workspace/.scratch-hse-cmd/contractor-command-center/05-database-schema-erd.html"

AUDIT = [
    ("created_by", "UUID · FK → User.id", "", "K", "Người tạo bản ghi (mã vai trò + tên người, không chỉ mã vai trò — PF-02.5).", "VERIFIED — FRS PF-02.5"),
    ("created_at", "TIMESTAMP", "", "K", "Thời gian tạo (múi giờ Asia/Ho_Chi_Minh, lưu UTC + offset).", "VERIFIED — FRS §1.2"),
    ("updated_by", "UUID · FK → User.id", "", "—", "Người sửa lần cuối (NULL nếu chưa sửa).", "VERIFIED — FRS §1.2"),
    ("updated_at", "TIMESTAMP", "", "—", "Thời gian sửa lần cuối.", "VERIFIED — FRS §1.2"),
    ("version", "INT", "", "K", "Số phiên bản bản ghi (tăng 1 mỗi lần sửa; dùng cho optimistic locking + truy vết).", "PROPOSED"),
]

# (ten, ma, phan_he, nhom, mo_ta, trang_thai, [fields])
# key: PK / UK / FK / "" ; req: K = bat buoc, — = khong bat buoc
E = []
def ent(name, code, mod, grp, desc, states, fields):
    E.append(dict(name=name, code=code, mod=mod, grp=grp, desc=desc, states=states, fields=fields))

ent("Contractor", "CTR", "PH2", "Cốt lõi",
    "Nhà thầu (EPC / nhà thầu phụ / nhà cung cấp dịch vụ). Một hồ sơ 360° duy nhất cho mỗi nhà thầu; cây thầu phụ nhiều tầng qua parent_contractor_id (tự tham chiếu).",
    "Tiền kiểm → Đã phê duyệt tiền kiểm → Đang huy động → Đang thi công → Đang rút quân → Đã đóng hợp đồng (+ cờ do_not_use / suspended độc lập — file 06 §0.4, §2).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ, ổn định suốt vòng đời, không đổi khi đổi tên/trạng thái (PF-01.2).", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã nghiệp vụ ổn định: EPC-01…EPC-05, NTP-01…NTP-40 (khớp mock).", "VERIFIED — 10-mock-data.json"),
     ("name", "VARCHAR(255)", "", "K", "Tên nhà thầu (tiếng Việt).", "VERIFIED — 10-mock-data.json"),
     ("name_en", "VARCHAR(255)", "", "—", "Tên tiếng Anh (song ngữ — BRS Q8).", "VERIFIED — FRS NFR-05"),
     ("type", "ENUM", "", "K", "EPC / NTP / Nhà cung cấp dịch vụ (Mode 3 mua hàng/hàng hóa).", "VERIFIED — BRS §6 PH2"),
     ("parent_contractor_id", "UUID · FK → Contractor.id", "FK", "—", "EPC quản lý trực tiếp (NULL nếu là EPC gốc). Cây thầu phụ nhiều tầng (BRS BR-02, G9).", "VERIFIED — BRS §7.2"),
     ("package", "VARCHAR(20)", "", "K", "Gói thầu: EPC-01…EPC-05.", "VERIFIED — 10-mock-data.json"),
     ("zone", "ENUM", "", "K", "Khu vực chính: Z1 / Z2 / Z3 / Z4 / Z5.", "VERIFIED — 10-mock-data.json"),
     ("mode", "ENUM", "", "K", "Mode 1 / Mode 2 / Mode 3 — quyết bằng văn bản từng gói (Q1; mặc định Mode 2).", "VERIFIED — BRS §3.1"),
     ("lifecycle_state", "ENUM", "", "K", "Trạng thái vòng đời (xem cột Trạng thái). Chỉ 1 trạng thái tại 1 thời điểm.", "VERIFIED — file 06 §0.4"),
     ("do_not_use", "BOOLEAN", "", "K", "Cờ Do Not Use (mặc định FALSE). Khóa khỏi danh sách mời thầu cho tới khi gỡ bằng văn bản cùng cấp đã quyết.", "VERIFIED — file 09 §3.4"),
     ("suspended", "BOOLEAN", "", "K", "Cờ Tạm đình chỉ (mặc định FALSE). Không phải trạng thái vòng đời (xem M4).", "VERIFIED — file 06 §2"),
     ("contact_name", "VARCHAR(120)", "", "K", "Người liên hệ chính của nhà thầu.", "VERIFIED — FRS FR-2.1"),
     ("contact_email", "VARCHAR(255)", "", "K", "Email liên hệ (kênh thông báo PF-03.5).", "VERIFIED — FRS PF-03.5"),
     ("contact_phone", "VARCHAR(30)", "", "—", "Điện thoại liên hệ.", "PROPOSED"),
     ("hse_manager_name", "VARCHAR(120)", "", "—", "HSSE Manager của nhà thầu (nhân sự chủ chốt — thay đổi phải qua MoC, NSRP-0250 Phụ lục 2).", "VERIFIED — NSRP-0250 Phụ lục 2"),
     ("headcount_peak", "INT", "", "—", "Quân số cao điểm (GIẢ ĐỊNH trong mock: EPC-02 = 560).", "GIẢ ĐỊNH — 10-mock-data.json")])

ent("Contract", "CON", "PH2/PH4", "Cốt lõi",
    "Hợp đồng / gói thầu của một nhà thầu. Mỗi hợp đồng có một Stage-Gate huy động duy nhất (file 06 §3.2) và tổng giờ làm việc để tính TRIR/LTIR.",
    "Stage-Gate: Chưa đủ điều kiện / Đủ điều kiện / Đạt có điều kiện / Từ chối (file 06 §0.4). Vòng đời hợp đồng đi theo vòng đời nhà thầu.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã hợp đồng (VD: HĐ-EPC-02-2026).", "PROPOSED"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu giữ hợp đồng.", "VERIFIED — FRS FR-2.1"),
     ("package", "VARCHAR(20)", "", "K", "Gói thầu EPC-01…EPC-05.", "VERIFIED — 10-mock-data.json"),
     ("scope", "TEXT", "", "K", "Phạm vi công việc theo hợp đồng (giới hạn trách nhiệm giữa các nhà thầu).", "VERIFIED — BRS §7.2"),
     ("mode", "ENUM", "", "K", "Mode 1 / 2 / 3 của gói thầu (Q1).", "VERIFIED — BRS §3.1"),
     ("stage_gate_state", "ENUM", "", "K", "Trạng thái Stage-Gate huy động (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("gate_approver_param", "VARCHAR(60)", "", "K", "Tham số GATE_APPROVER đang áp dụng (P-A: A2_thuong_A1_codieu_kien — PROPOSED, chờ Q3).", "VERIFIED — file 06 §3.2"),
     ("awarded_date", "DATE", "", "K", "Ngày trao thầu (mốc tính HSSE Plan 30 ngày — NSRP-0250 §8.7).", "VERIFIED — NSRP-0250 §8.7"),
     ("hours_worked_ytd", "DECIMAL(14,2)", "", "—", "Tổng giờ làm việc lũy kế YTD (đã khử trùng lặp §6 file 09) — mẫu số TRIR/LTIR.", "VERIFIED — file 09 §1 KPI-L3"),
     ("hours_worked_month", "DECIMAL(14,2)", "", "—", "Tổng giờ làm việc trong tháng (chốt tháng).", "VERIFIED — file 09 §1 KPI-L3")])

ent("Prequalification", "PQ", "PH3", "Cốt lõi",
    "Kết quả tiền kiểm HSE của một nhà thầu cho một gói thầu (1–1 với Contractor cho mỗi gói; một nhà thầu có thể có nhiều bản tiền kiểm cho nhiều gói). Thiết kế mới hoàn toàn — khoảng trống G1 (F1).",
    "Đang đánh giá (trạng thái làm việc nội bộ) → Đạt / Đạt có điều kiện (HSEIP) / Không đạt / Hết hạn (file 06 §0.4, §3.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu được đánh giá.", "VERIFIED — file 06 §3.1"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Gói thầu được đánh giá.", "VERIFIED — file 06 §3.1"),
     ("status", "ENUM", "", "K", "Verdict tiền kiểm (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("score", "DECIMAL(5,2)", "", "—", "Điểm năng lực HSE (thang Q2 — PROPOSED; mock: EPC-01 = 86, NTP-31 = 58).", "GIẢ ĐỊNH — 10-mock-data.json"),
     ("scoring_criteria_version", "VARCHAR(30)", "", "K", "Phiên bản bộ tiêu chí + thang điểm đã dùng (Q2 — chưa chốt; cho tới khi chốt chỉ nhập ở trạng thái PROPOSED, không dùng để chặn/loại).", "VERIFIED — FRS FR-3.1"),
     ("assessor_id", "UUID · FK → User.id", "FK", "K", "Người chấm điểm (chuyên gia có trình độ phù hợp — IOGP 423 GĐ2).", "VERIFIED — file 06 §3.1"),
     ("verdict_by", "UUID · FK → User.id", "FK", "K", "Người phê duyệt verdict (A1). Verdict chỉ hiệu lực khi A1 phê duyệt trong hệ thống.", "VERIFIED — file 06 §3.1"),
     ("verdict_date", "DATE", "", "—", "Ngày phê duyệt verdict.", "VERIFIED — file 06 §3.1"),
     ("valid_until", "DATE", "", "—", "Hiệu lực verdict (TIMEOUT_PREQUAL_VALIDITY = 24 tháng — PROPOSED). Hết hạn → Hết hạn, phải đánh giá lại.", "PROPOSED — file 06 §1.1"),
     ("hseip_id", "UUID · FK → Document.id", "FK", "—", "HSE Improvement Plan đính kèm (khi Đạt có điều kiện) — từng điều kiện + người + deadline ≤90 ngày (PROPOSED).", "PROPOSED — file 06 §3.1"),
     ("feedback_sent", "BOOLEAN", "", "K", "Đã gửi phản hồi lý do + cần khắc phục cho nhà thầu Không đạt chưa (bắt buộc — IOGP 423 GĐ2).", "VERIFIED — file 06 §3.1"),
     ("rejection_reason", "TEXT", "", "—", "Lý do loại từng mục (ghi đầy đủ; bắt buộc khi Không đạt).", "VERIFIED — file 06 §3.1")])

ent("HSEPlan", "HSP", "PH3/PH4", "Tài liệu & yêu cầu",
    "HSSE Plan / HSE Plan của nhà thầu (kèm Policy, sơ đồ tổ chức HSSE, bridging document liên quan). HSE Plan đã thống nhất trở thành một phần của hợp đồng (FRS FR-3.6).",
    "Dự thảo / Đang rà soát / Đã phê duyệt / Từ chối / Cần cập nhật (MoC) (file 06 §0.4).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu sở hữu HSSE Plan.", "VERIFIED — FRS FR-3.6"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng áp dụng.", "VERIFIED — FRS FR-3.6"),
     ("document_id", "UUID · FK → Document.id", "FK", "K", "Bản file HSSE Plan (phiên bản hiệu lực) trong Object Storage.", "VERIFIED — FRS PF-07.2"),
     ("version", "VARCHAR(20)", "", "K", "Số phiên bản (VD: 3.0 — mock DOC-001 HSSE Plan EPC-02 Rev.3).", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái phê duyệt (xem cột Trạng thái). Chỉ phiên bản hiệu lực mới được dùng làm căn cứ kiểm chứng.", "VERIFIED — file 06 §0.4"),
     ("submitted_date", "DATE", "", "K", "Ngày nộp (hạn 30 ngày sau trao thầu — NSRP-0250 §8.7, VERIFIED).", "VERIFIED — NSRP-0250 §8.7"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt (A1).", "VERIFIED — file 07 §1.4 dòng 4.1"),
     ("approved_date", "DATE", "", "—", "Ngày phê duyệt.", "VERIFIED — FRS §1.3"),
     ("effective_from", "DATE", "", "—", "Ngày hiệu lực.", "VERIFIED — 10-mock-data.json"),
     ("expiry_date", "DATE", "", "—", "Ngày hết hiệu lực (cảnh báo R-01: T-30 / T-7 / T+0).", "VERIFIED — file 09 §4 R-01"),
     ("bridging_doc_id", "UUID · FK → Document.id", "FK", "—", "Bridging document nối HSE-MS EPC với HSE-MS CĐT (khoảng trống G3 — nội dung chờ Q5).", "PROPOSED — BRS §7.4")])

ent("SWMS", "SWMS", "PH4/PH5", "Tài liệu & yêu cầu",
    "Safe Work Method Statement — phương pháp làm việc an toàn (kèm JSA theo luồng 8 bước NSRP-0100 §7). SWMS là phụ lục của PTW (0100 §6.2). Không có SWMS đã phê duyệt → không làm việc (khóa cứng).",
    "Dự thảo / Đang rà soát / Đã phê duyệt / Từ chối / Hết hạn (file 06 §0.4, §3.7).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(40)", "UK", "K", "Mã SWMS (VD: SWMS-EPC02-118 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu nộp SWMS.", "VERIFIED — file 06 §3.7"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng / gói thầu.", "VERIFIED — file 06 §3.7"),
     ("hse_plan_id", "UUID · FK → HSEPlan.id", "FK", "—", "HSSE Plan liên quan (SWMS phải phù hợp HSE Plan).", "VERIFIED — file 06 §3.7"),
     ("document_id", "UUID · FK → Document.id", "FK", "K", "Bản file SWMS (phiên bản hiện tại) trong Object Storage.", "VERIFIED — FRS PF-07.2"),
     ("version", "VARCHAR(20)", "", "K", "Số phiên bản (v1, v2…). Phiên bản bị từ chối không được sửa — nộp phiên bản mới.", "VERIFIED — file 06 §3.7"),
     ("status", "ENUM", "", "K", "Trạng thái phê duyệt (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("work_description", "TEXT", "", "K", "Mô tả công việc + phạm vi áp dụng + khu vực (zone).", "VERIFIED — file 06 §3.7"),
     ("submitted_date", "TIMESTAMP", "", "K", "Ngày giờ nộp (hạn ≥7 ngày trước làm việc — NSRP-0250 §8.3, VERIFIED).", "VERIFIED — NSRP-0250 §8.3"),
     ("approver_param", "VARCHAR(60)", "", "K", "Tham số SWMS_APPROVER đang áp dụng (Area_Construction_Manager / IPMT / Ca_hai_tuan_tu — TO BE CONFIRMED, Q11).", "VERIFIED — file 06 §3.7"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt theo tham số đang áp dụng (ghi rõ phương án đã dùng).", "VERIFIED — file 06 §3.7"),
     ("approved_date", "DATE", "", "—", "Ngày phê duyệt.", "VERIFIED — FRS §1.3"),
     ("jsa_quality_score", "DECIMAL(5,2)", "", "—", "Điểm chất lượng JSA (thang 0–100; ngưỡng đạt 80 — PROPOSED, file 09 KPI-D4). JSA <60 → trả lại, không dùng làm căn cứ cấp PTW.", "PROPOSED — file 09 §2 KPI-D4"),
     ("expiry_date", "DATE", "", "—", "Ngày hết hiệu lực (hết phạm vi/thời gian áp dụng, hoặc HSE Plan/bridging thay đổi qua MoC).", "VERIFIED — file 06 §3.7")])

ent("PTW", "PTW", "PH5", "Hiện trường & kiểm soát công việc",
    "Giấy phép làm việc — TRẠNG THÁI KIỂM CHỨNG phía chủ đầu tư đối với giấy phép do EPC cấp theo hệ thống PTW đã được phê duyệt. A4 không ký cấp giấy phép thường quy thay EPC (BRS X1). Quy trình PTW chi tiết 0200V đang thiếu — chỉ theo dõi chỉ số.",
    "Dự thảo / Đã cấp / Đang thực hiện / Quá hạn / Đóng / Vi phạm (file 06 §0.4 — trạng thái kiểm chứng, không phải trạng thái cấp phép của EPC).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã giấy phép (VD: PTW-1042 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu được cấp phép (EPC cấp).", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng liên quan.", "VERIFIED — FRS FR-5.1"),
     ("swms_id", "UUID · FK → SWMS.id", "FK", "K", "SWMS kèm theo (bắt buộc đã phê duyệt — RÀNG BUỘC RC-01: không cho PTW ở trạng thái Đã cấp nếu SWMS chưa Đã phê duyệt).", "VERIFIED — file 06 §3.7"),
     ("work_type", "ENUM", "", "K", "Loại công việc nguy hiểm: trên cao / không gian hạn chế / hàn cắt / nâng hạ / điện / X-quang / phun hạt / mặt nước / đào sâu (NSRP-0250 §17; NSRP-0001 §9).", "VERIFIED — NSRP-0250 §17"),
     ("zone", "ENUM", "", "K", "Khu vực thực hiện (Z1–Z5).", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái kiểm chứng (xem cột Trạng thái). Quá hạn tính tự động theo expiry (R-04).", "VERIFIED — file 06 §0.4"),
     ("issued_at", "TIMESTAMP", "", "—", "Thời gian EPC cấp (NULL khi còn Dự thảo).", "VERIFIED — 10-mock-data.json"),
     ("expiry_at", "TIMESTAMP", "", "—", "Thời gian hết hạn giấy phép (quá hạn → R-04: leo thang sau 24h — PROPOSED).", "VERIFIED — file 09 §4 R-04"),
     ("authorised_person", "VARCHAR(120)", "", "—", "Người được ủy quyền theo giấy phép (11 vai trò cần thẻ ủy quyền — NSRP-0250 §8.8).", "VERIFIED — NSRP-0250 §8.8"),
     ("loto_required", "BOOLEAN", "", "K", "Có yêu cầu cô lập năng lượng (LOTO) không.", "VERIFIED — FRS FR-5.1"),
     ("epc_ptw_ref", "VARCHAR(60)", "", "—", "Mã giấy phép trong hệ thống PTW của EPC (tham chiếu chéo — chủ đầu tư không sở hữu hệ thống PTW của EPC).", "PROPOSED")])

ent("SIMOPSMeeting", "SIM", "PH5", "Hiện trường & kiểm soát công việc",
    "Cuộc họp SIMOPS hằng ngày (điều phối công việc đồng thời). Việc trọng yếu không có người chứng kiến của chủ đầu tư thì dời lịch, không làm “mù”.",
    "Không có state machine riêng — trạng thái họp: Đã lên lịch / Đã họp (có biên bản) / Đã hủy. Quyết định làm/dời từng việc ghi trong biên bản (PROPOSED — trạng thái họp là đề xuất, file 06 không định nghĩa).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã cuộc họp (VD: SIM-2026-12-11).", "PROPOSED"),
     ("meeting_date", "DATE", "", "K", "Ngày họp SIMOPS.", "VERIFIED — FRS FR-5.3"),
     ("zone", "ENUM", "", "—", "Khu vực họp (NULL nếu họp toàn công trường).", "VERIFIED — FRS FR-5.3"),
     ("chair_id", "UUID · FK → User.id", "FK", "K", "Chủ trì (A4).", "VERIFIED — file 07 §1.6 dòng 6.3"),
     ("status", "ENUM", "", "K", "Trạng thái họp (xem cột Trạng thái).", "PROPOSED"),
     ("minutes_doc_id", "UUID · FK → Document.id", "FK", "—", "Biên bản họp + quyết định làm/dời (ai quyết, lý do).", "VERIFIED — FRS FR-5.3"),
     ("conflict_count", "INT", "", "—", "Số xung đột SIMOPS phát hiện trong ngày (2 việc trọng yếu cùng giờ/khu vực, thiếu người chứng kiến).", "VERIFIED — FRS FR-5.3")])

ent("InterfaceItem", "IFC", "PH5", "Hiện trường & kiểm soát công việc",
    "Mục trong sổ đăng ký giao diện (interface register — khoảng trống G8): xung đột khu vực, cô lập năng lượng, bàn giao khu vực, ranh giới trách nhiệm giữa các nhà thầu.",
    "Mở / Đang xử lý / Đã đóng / Quá hạn (PROPOSED — file 06 không định nghĩa trạng thái riêng cho InterfaceItem; dùng chung mẫu vòng đời mở–đóng, cần anh chốt).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã mục giao diện (VD: IFC-014).", "PROPOSED"),
     ("contractor_a_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu bên A của giao diện.", "VERIFIED — FRS FR-5.4"),
     ("contractor_b_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu bên B của giao diện.", "VERIFIED — FRS FR-5.4"),
     ("zone", "ENUM", "", "K", "Khu vực giao diện.", "VERIFIED — FRS FR-5.4"),
     ("type", "ENUM", "", "K", "Xung đột khu vực / Cô lập năng lượng / Bàn giao khu vực / Ranh giới trách nhiệm.", "VERIFIED — FRS FR-5.4"),
     ("description", "TEXT", "", "K", "Mô tả giao diện + xung đột.", "VERIFIED — FRS FR-5.4"),
     ("responsible_id", "UUID · FK → User.id", "FK", "K", "Bên chịu trách nhiệm xử lý (A4 điều phối).", "VERIFIED — file 07 §1.6 dòng 6.4"),
     ("status", "ENUM", "", "K", "Trạng thái xử lý (xem cột Trạng thái).", "PROPOSED"),
     ("due_date", "DATE", "", "—", "Hạn xử lý.", "VERIFIED — FRS FR-5.4"),
     ("handover_doc_id", "UUID · FK → Document.id", "FK", "—", "Biên bản bàn giao khu vực / custody transfer (NSRP-0001 §11.2) nếu có.", "VERIFIED — NSRP-0001 §11.2")])

ent("CriticalControl", "CC", "PH6", "Hiện trường & kiểm soát công việc",
    "Biện pháp kiểm soát trọng yếu (critical control) theo từng rủi ro trọng yếu (LNG: BOG, rollover, RPT, lạnh sâu; thi công: trên cao, nâng hạ, không gian hạn chế, điện, đào sâu, công việc nóng). Mỗi biện pháp có trạng thái hiệu lực riêng (BRS P7).",
    "Hiệu lực / Mất hiệu lực / Chưa kiểm chứng / Hết hạn kiểm chứng (FR-6.2) + Suy giảm — PROPOSED, chờ anh chốt (xem M4: CC-10 trong mock dùng “Suy giảm”).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã kiểm soát (VD: CC-07 — mock).", "VERIFIED — 10-mock-data.json"),
     ("risk_name", "VARCHAR(255)", "", "K", "Rủi ro trọng yếu mà biện pháp này kiểm soát (VD: BOG, rollover, làm việc trên cao).", "VERIFIED — BRS §6 PH6"),
     ("name", "VARCHAR(255)", "", "K", "Tên biện pháp (VD: Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu chịu trách nhiệm biện pháp.", "VERIFIED — 10-mock-data.json"),
     ("zone", "ENUM", "", "K", "Khu vực áp dụng.", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái hiệu lực (xem cột Trạng thái). Mất hiệu lực → cảnh báo ngay A3 + trưởng khu + A2 (FR-6.2) + chặn cứng G-1.", "VERIFIED — FRS FR-6.2"),
     ("responsible_id", "UUID · FK → User.id", "FK", "K", "Người chịu trách nhiệm biện pháp.", "VERIFIED — FRS FR-6.1"),
     ("verification_method", "TEXT", "", "K", "Cách kiểm chứng + bằng chứng yêu cầu.", "VERIFIED — FRS FR-6.1"),
     ("verification_frequency_days", "INT", "", "K", "Tần suất kiểm chứng (ngày) — tham số theo biện pháp.", "VERIFIED — FRS FR-6.1"),
     ("last_verified_date", "DATE", "", "—", "Ngày kiểm chứng gần nhất.", "VERIFIED — 10-mock-data.json"),
     ("last_verified_by", "UUID · FK → User.id", "FK", "—", "Người kiểm chứng gần nhất (VD: B1).", "VERIFIED — 10-mock-data.json"),
     ("next_verification_date", "DATE", "", "—", "Ngày kiểm chứng tiếp theo (tính từ tần suất; quá hạn → Hết hạn kiểm chứng).", "VERIFIED — FRS FR-6.2")])

ent("VerificationCheck", "VC", "PH7", "Hiện trường & kiểm soát công việc",
    "Một lần kiểm tra — thuộc đúng 1 trong 3 lớp IOGP 423 §6.2: Verification (EPC tự xác minh) / Monitoring (chủ đầu tư kiểm tra theo mẫu) / Audit (độc lập). Không lớp nào được ghi đè lên lớp khác (FRS FR-7.1). Ghi nhận bằng mobile/offline.",
    "Đã lên lịch / Đã hoàn thành / Quá hạn / Đã hủy. Trạng thái hoàn thành đi kèm bằng chứng (ảnh/biên bản) — kiểm chứng không có bằng chứng thì hệ thống nhắc bổ sung (FR-6.3).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã lần kiểm tra (VD: VC-2026-12-10-014).", "PROPOSED"),
     ("check_layer", "ENUM", "", "K", "Lớp bảo đảm: Verification / Monitoring / Audit (IOGP 423 §6.2 — VERIFIED). Không được ghi monitoring của CĐT thành verification của EPC.", "VERIFIED — FRS FR-7.1"),
     ("check_type", "ENUM", "", "K", "Loại: Tuần tra / Kiểm tra chuyên đề / START / Kiểm chứng kiểm soát trọng yếu / Kiểm tra đột xuất.", "VERIFIED — FRS FR-7.3, FR-7.4"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu được kiểm tra.", "VERIFIED — FRS FR-7.4"),
     ("zone", "ENUM", "", "K", "Khu vực kiểm tra.", "VERIFIED — FRS FR-7.4"),
     ("critical_control_id", "UUID · FK → CriticalControl.id", "FK", "—", "Kiểm soát trọng yếu được kiểm chứng (nếu có).", "VERIFIED — FRS FR-6.3"),
     ("checker_id", "UUID · FK → User.id", "FK", "K", "Người kiểm tra (B1/B2/B3/A4 — monitoring; EPC — verification).", "VERIFIED — FRS FR-7.4"),
     ("planned_date", "DATE", "", "K", "Ngày theo kế hoạch (verification plan / monitoring plan).", "VERIFIED — FRS FR-7.2, FR-7.3"),
     ("completed_date", "TIMESTAMP", "", "—", "Ngày giờ hoàn thành thực tế (NULL nếu chưa làm).", "VERIFIED — file 09 §2 KPI-D1/D2"),
     ("result", "ENUM", "", "—", "Đạt / Không đạt / Không có phát hiện.", "VERIFIED — FRS FR-7.4"),
     ("status", "ENUM", "", "K", "Trạng thái lần kiểm tra (xem cột Trạng thái).", "PROPOSED"),
     ("evidence_doc_id", "UUID · FK → Document.id", "FK", "—", "Ảnh/biên bản bằng chứng (Object Storage).", "VERIFIED — FRS PF-07.3"),
     ("offline_record_id", "UUID", "", "—", "Mã bản ghi gốc sinh trên thiết bị khi ghi offline (dùng kiểm tra trùng khi đồng bộ — PF-08.2).", "VERIFIED — FRS PF-08.2"),
     ("ncr_id", "UUID · FK → NCR.id", "FK", "—", "NCR sinh ra từ phát hiện này (nếu có).", "VERIFIED — FRS FR-7.4")])

ent("Audit", "AUD", "PH7", "Hiện trường & kiểm soát công việc",
    "Audit (EPC, độc lập hằng năm, cross-audit chống tự audit — A6 không tự audit quy trình do chính mình xây, v4-review §2.4). Tần suất audit EPC là tham số chờ Q6 — IOGP 423 không quy định tần suất bằng số.",
    "Đã lên lịch / Đang thực hiện / Đã báo cáo / Đã đóng (finding đóng hết) / Quá hạn (PROPOSED — file 06 không định nghĩa trạng thái riêng cho Audit; dùng mẫu vòng đời mở–đóng, cần anh chốt).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã audit (VD: AUD-2026-014).", "PROPOSED"),
     ("audit_type", "ENUM", "", "K", "Audit EPC / Audit độc lập hằng năm / Cross-audit / Soát xét HSE nhà thầu (NSRP-0001 §12.1, nửa năm/lần) / Soát xét quản lý (NSRP-0004 §13, hằng năm).", "VERIFIED — FRS FR-7.5"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "—", "Nhà thầu được audit (NULL nếu audit hệ thống chung).", "VERIFIED — FRS FR-7.5"),
     ("auditor_id", "UUID · FK → User.id", "FK", "K", "Người thực hiện audit trong Ban (A6 điều phối; A3 làm cross-audit quy trình PTW; TVĐL làm audit độc lập).", "VERIFIED — file 07 §1.6 dòng 6.36"),
     ("external_auditor", "VARCHAR(255)", "", "—", "Tư vấn audit độc lập (TVĐL) khi thuê ngoài.", "VERIFIED — FRS FR-7.5"),
     ("planned_date", "DATE", "", "K", "Ngày audit theo kế hoạch.", "VERIFIED — FRS FR-7.5"),
     ("status", "ENUM", "", "K", "Trạng thái audit (xem cột Trạng thái).", "PROPOSED"),
     ("report_doc_id", "UUID · FK → Document.id", "FK", "—", "Báo cáo audit + finding.", "VERIFIED — FRS FR-7.5"),
     ("finding_count", "INT", "", "—", "Số finding (phát hiện) của audit.", "VERIFIED — file 09 §2 KPI-D7"),
     ("finding_closed_on_time_pct", "DECIMAL(5,2)", "", "—", "Tỷ lệ finding đóng đúng hạn (KPI-D7; ngưỡng 90% — PROPOSED).", "PROPOSED — file 09 §2 KPI-D7")])

ent("Incident", "INC", "PH8", "Sự cố / NCR / CAPA",
    "Sự cố / suýt xảy ra (near miss). Mốc VERIFIED NSRP-0120 §6: thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / hành động khắc phục 60 ngày. Tách bạch với NCR hệ thống và kỷ luật hành vi (BRS BR-07).",
    "Đã báo cáo / Đang điều tra / Chờ hành động khắc phục / Đã đóng / Quá hạn (file 06 §0.4, §3.9).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã sự cố (VD: INC-040 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu trực tiếp quản lý người bị nạn / khu vực xảy ra (quy tắc chọn bản chính khi trùng — file 09 §6.2).", "VERIFIED — file 09 §6.2"),
     ("zone", "ENUM", "", "K", "Khu vực xảy ra.", "VERIFIED — 10-mock-data.json"),
     ("type", "ENUM", "", "K", "FAT / LTI / MTC / RWDC / FirstAid / NearMiss (phân loại OSHA — NSRP-0001 §12.2).", "VERIFIED — NSRP-0001 §12.2"),
     ("category", "ENUM", "", "—", "Phân loại: Traffic / HSE / Môi trường / An ninh / Khác.", "VERIFIED — file 09 §1 KPI-L5"),
     ("potential", "ENUM", "", "—", "Tiềm năng (cho NearMiss): Cao / Trung bình / Thấp.", "VERIFIED — file 09 §2 KPI-D5"),
     ("description", "TEXT", "", "K", "Mô tả sự kiện.", "VERIFIED — 10-mock-data.json"),
     ("occurred_at", "TIMESTAMP", "", "K", "Thời gian xảy ra.", "VERIFIED — 10-mock-data.json"),
     ("reported_at", "TIMESTAMP", "", "K", "Thời gian báo cáo (mốc 4h tính từ occurred_at).", "VERIFIED — NSRP-0120 §6"),
     ("reported_by_id", "UUID · FK → User.id", "FK", "K", "Người báo cáo (EPC hoặc bất kỳ ai — xem M6: tách reported_by / entered_by).", "VERIFIED — FRS §1.2"),
     ("entered_by_id", "UUID · FK → User.id", "FK", "—", "Người nhập vào hệ thống (khi khác người báo cáo).", "PROPOSED — xem M6"),
     ("severity_level", "INT", "", "K", "Cấp sự cố 1 / 2 / 3 (v4-review §3.3).", "VERIFIED — file 07 §4.2"),
     ("status", "ENUM", "", "K", "Trạng thái điều tra (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("investigator_id", "UUID · FK → User.id", "FK", "—", "Chủ trì điều tra (cấp 1: trưởng khu; cấp 2: A2; cấp 3: A1 + điều tra viên độc lập).", "VERIFIED — file 07 §1.6 dòng 6.16–6.17"),
     ("interim_report_due", "DATE", "", "—", "Hạn báo cáo tạm thời (5 ngày).", "VERIFIED — NSRP-0120 §6"),
     ("final_report_due", "DATE", "", "—", "Hạn báo cáo cuối cùng (20 ngày).", "VERIFIED — NSRP-0120 §6"),
     ("capa_due", "DATE", "", "—", "Hạn hành động khắc phục + báo cáo tiến độ (60 ngày).", "VERIFIED — NSRP-0120 §6"),
     ("duplicate_flag_id", "UUID · FK → DuplicateCase.id", "FK", "—", "Vụ trùng lặp liên quan (D-3) nếu có — chỉ tính 1 lần vào TRIR.", "VERIFIED — file 09 §6"),
     ("worker_id", "UUID · FK → Worker.id", "FK", "—", "Người liên quan chính (nếu có).", "VERIFIED — 10-mock-data.json")])

ent("NCR", "NCR", "PH8", "Sự cố / NCR / CAPA",
    "Non-Conformance Report hệ thống — không phù hợp của hệ thống/quy trình/thiết bị (không phải hành vi cá nhân). Khoảng trống G5: chưa có quy trình NCR/CAPA trong 59 tài liệu — workflow này là thiết kế mới (PROPOSED).",
    "Mở / Đang khắc phục / Chờ xác minh / Đóng / Quá hạn (file 06 §0.4, §3.3). Mức: Major / Minor / Observation — PROPOSED, chờ Q6.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã NCR (VD: NCR-118 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu bị mở NCR.", "VERIFIED — 10-mock-data.json"),
     ("zone", "ENUM", "", "K", "Khu vực.", "VERIFIED — 10-mock-data.json"),
     ("level", "ENUM", "", "K", "Major / Minor / Observation (PROPOSED, chờ Q6).", "PROPOSED — file 06 §3.3"),
     ("title", "VARCHAR(255)", "", "K", "Tiêu đề không phù hợp.", "VERIFIED — 10-mock-data.json"),
     ("description", "TEXT", "", "K", "Mô tả + bằng chứng (ảnh/biên bản).", "VERIFIED — file 06 §3.3"),
     ("source_type", "ENUM", "", "K", "Nguồn phát hiện: Kiểm tra / Monitoring / Audit / Sự cố / Quan sát.", "VERIFIED — file 06 §3.3"),
     ("source_incident_id", "UUID · FK → Incident.id", "FK", "—", "Sự cố nguồn (nếu NCR sinh từ điều tra sự cố).", "VERIFIED — file 06 §3.3"),
     ("source_audit_id", "UUID · FK → Audit.id", "FK", "—", "Audit nguồn (nếu NCR sinh từ audit finding).", "VERIFIED — file 06 §3.3"),
     ("critical_control_id", "UUID · FK → CriticalControl.id", "FK", "—", "Kiểm soát trọng yếu liên quan (VD: NCR-118 ↔ CC-07).", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái NCR (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("opened_date", "DATE", "", "K", "Ngày mở.", "VERIFIED — 10-mock-data.json"),
     ("due_date", "DATE", "", "K", "Hạn đóng theo mức: Major 30 ngày / Minor 14 ngày / Observation 30 ngày (PROPOSED — file 06 §1.1).", "PROPOSED — file 06 §1.1"),
     ("assigned_to_epc", "BOOLEAN", "", "K", "Đã giao cho EPC khắc phục chưa.", "VERIFIED — file 06 §3.3"),
     ("closed_by", "UUID · FK → User.id", "FK", "—", "Người đóng NCR — vai trò theo tham số NCR_CLOSER (xem M1: A4 theo file 06/07; A6 theo file 09 §5; A6-Major/A2-A4-Minor theo BRS §7.6).", "TO BE CONFIRMED — xem M1"),
     ("closed_by_role", "VARCHAR(20)", "", "—", "Vai trò của người đóng tại thời điểm đóng (ghi rõ để truy vết khi tham số đổi).", "PROPOSED"),
     ("verification_doc_id", "UUID · FK → Document.id", "FK", "—", "Biên bản xác minh khắc phục (bắt buộc khi đóng — không đóng bằng lời cam kết).", "VERIFIED — file 06 §3.3")])

ent("CAPA", "CAPA", "PH8", "Sự cố / NCR / CAPA",
    "Corrective And Preventive Action — hành động khắc phục/phòng ngừa gắn nguyên nhân gốc (root cause), không chỉ triệu chứng. 1 NCR → nhiều CAPA; CAPA cũng sinh từ điều tra sự cố hoặc audit finding.",
    "Mở / Đang thực hiện / Chờ xác minh hiệu quả / Đóng / Quá hạn (file 06 §0.4, §3.3).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã CAPA (VD: CAPA-087 — mock).", "VERIFIED — 10-mock-data.json"),
     ("source_type", "ENUM", "", "K", "Nguồn: NCR / Incident / Audit (chỉ 1 nguồn chính — ràng buộc RC-06).", "VERIFIED — file 06 §3.3"),
     ("ncr_id", "UUID · FK → NCR.id", "FK", "—", "NCR nguồn (nếu source_type = NCR).", "VERIFIED — file 06 §3.3"),
     ("incident_id", "UUID · FK → Incident.id", "FK", "—", "Sự cố nguồn (nếu source_type = Incident).", "VERIFIED — file 06 §3.3"),
     ("audit_id", "UUID · FK → Audit.id", "FK", "—", "Audit nguồn (nếu source_type = Audit).", "VERIFIED — file 06 §3.3"),
     ("owner_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu thực hiện khắc phục (VD: EPC-02).", "VERIFIED — 10-mock-data.json"),
     ("title", "VARCHAR(255)", "", "K", "Tiêu đề hành động.", "VERIFIED — 10-mock-data.json"),
     ("root_cause", "TEXT", "", "K", "Phân tích nguyên nhân gốc (bắt buộc — CAPA luôn gắn nguyên nhân gốc).", "VERIFIED — file 06 §3.3"),
     ("status", "ENUM", "", "K", "Trạng thái CAPA (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("due_date", "DATE", "", "K", "Hạn thực hiện (sự cố: trong mốc 60 ngày — NSRP-0120 §6).", "VERIFIED — NSRP-0120 §6"),
     ("effectiveness_verified_by", "UUID · FK → User.id", "FK", "—", "Người xác minh hiệu quả (A6 — phân tích hệ thống; khác A4 xác minh NCR tại hiện trường).", "VERIFIED — file 06 §3.3"),
     ("effectiveness_verified_date", "DATE", "", "—", "Ngày xác minh hiệu quả (trong TIMEOUT_CAPA_VERIFY = 14 ngày — PROPOSED).", "PROPOSED — file 06 §1.1")])

ent("DisciplinaryAction", "DA", "PH8", "Sự cố / NCR / CAPA",
    "Hồ sơ kỷ luật vi phạm hành vi cá nhân theo NSRP-0230 (thang 4 bậc, quy tắc 3 lần, 23 lỗi nghiêm trọng = sa thải ngay). Luồng riêng, tách khỏi NCR hệ thống (BRS BR-07). Cơ sở dữ liệu kỷ luật do Phòng Hành chính nhà thầu duy trì (VERIFIED).",
    "Cảnh cáo miệng → Cảnh cáo văn bản → Cảnh cáo văn bản cuối cùng → Sa thải / loại khỏi dự án; 23 lỗi nghiêm trọng = sa thải ngay (NSRP-0230 §6–§7, Phụ lục 1 — VERIFIED).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã hồ sơ kỷ luật (VD: DA-031 — mock).", "VERIFIED — 10-mock-data.json"),
     ("worker_id", "UUID · FK → Worker.id", "FK", "K", "Người lao động vi phạm.", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu của người vi phạm.", "VERIFIED — 10-mock-data.json"),
     ("level", "ENUM", "", "K", "Mức kỷ luật: Cảnh cáo miệng / Cảnh cáo văn bản / Cảnh cáo văn bản cuối cùng / Sa thải ngay (+ đào tạo lại kèm theo nếu có).", "VERIFIED — NSRP-0230 §6–§7"),
     ("reason", "TEXT", "", "K", "Lý do (VD: không đeo dây an toàn trên 1,8 m — lần 1; tháo thẻ lockout không phép — 1 trong 23 lỗi nghiêm trọng).", "VERIFIED — 10-mock-data.json"),
     ("violation_count", "INT", "", "K", "Lần vi phạm thứ mấy của người này (quy tắc 3 lần — NSRP-0230 §7).", "VERIFIED — NSRP-0230 §7"),
     ("is_serious_23", "BOOLEAN", "", "K", "Có thuộc 23 lỗi nghiêm trọng (Phụ lục 1) không.", "VERIFIED — NSRP-0230 Phụ lục 1"),
     ("incident_id", "UUID · FK → Incident.id", "FK", "—", "Sự cố liên quan (nếu có — liên kết chéo, đóng riêng).", "VERIFIED — file 06 §3.4"),
     ("action_date", "DATE", "", "K", "Ngày xử lý.", "VERIFIED — 10-mock-data.json"),
     ("decided_by", "VARCHAR(120)", "", "K", "Người quyết (Giám đốc dự án của nhà thầu quyết cuối về sa thải — NSRP-0230 §6; CĐT chỉ giám sát áp dụng công bằng).", "VERIFIED — NSRP-0230 §6")])

ent("StopWork", "SW", "PH8", "Sự cố / NCR / CAPA",
    "Lệnh dừng việc. Đường đi thẳng phía chủ đầu tư: hiện trường → trưởng khu → A2 → A1, không qua EPC. Bất kỳ ai cũng có quyền dừng khi thấy nguy hiểm trực tiếp (NSRP-0250 §5.4 — VERIFIED: không phát sinh chi phí thêm cho nhà thầu chính từ việc dừng việc).",
    "Đang dừng / Đã gỡ (file 06 §0.4, §3.4). Rà soát mỗi 24 giờ (PROPOSED); quá 3 lần rà soát (72 giờ) chưa gỡ → leo thang E3.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã lệnh dừng (VD: SW-014 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu bị dừng.", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng liên quan.", "VERIFIED — file 06 §3.4"),
     ("zone", "ENUM", "", "K", "Khu vực bị dừng.", "VERIFIED — 10-mock-data.json"),
     ("ptw_id", "UUID · FK → PTW.id", "FK", "—", "Giấy phép liên quan (nếu có).", "VERIFIED — file 06 §3.4"),
     ("incident_id", "UUID · FK → Incident.id", "FK", "—", "Sự cố liên quan (nếu có).", "VERIFIED — file 06 §3.4"),
     ("reason", "TEXT", "", "K", "Lý do dừng (VD: LOTO điện tạm không đầy đủ — liên quan CC-07/NCR-118).", "VERIFIED — 10-mock-data.json"),
     ("issued_by_id", "UUID · FK → User.id", "FK", "K", "Người ra lệnh dừng (bất kỳ ai — kể cả cán bộ hiện trường, SEC vì an ninh).", "VERIFIED — NSRP-0250 §5.4"),
     ("issued_at", "TIMESTAMP", "", "K", "Thời gian ra lệnh (hiệu lực ngay lập tức, không cần phê duyệt trước).", "VERIFIED — file 06 §3.4"),
     ("status", "ENUM", "", "K", "Trạng thái lệnh dừng (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("released_by_id", "UUID · FK → User.id", "FK", "—", "Người gỡ (chỉ A1 hoặc A2 được A1 ủy quyền bằng văn bản — EPC không tự gỡ lệnh dừng của CĐT).", "VERIFIED — file 06 §3.4"),
     ("released_at", "TIMESTAMP", "", "—", "Thời gian gỡ + biên bản gỡ (nguyên nhân, khắc phục, người xác minh, người quyết).", "VERIFIED — file 06 §3.4"),
     ("last_review_at", "TIMESTAMP", "", "—", "Lần rà soát gần nhất (mỗi 24 giờ — PROPOSED).", "PROPOSED — file 06 §3.4")])

ent("TrainingRecord", "TR", "PH9", "Con người & thiết bị",
    "Hồ sơ đào tạo / chứng chỉ / năng lực của một lao động (một Worker có nhiều TrainingRecord). Induction bắt buộc: không induction = không thẻ ID = không vào công trường (NSRP-0210 §2 — VERIFIED).",
    "Hoàn thành / Đang học / Quá hạn / Hết hạn chứng chỉ (PROPOSED — file 06 không định nghĩa trạng thái riêng cho TrainingRecord; trạng thái suy ra từ ngày hết hạn + trạng thái hoàn thành, cần anh chốt).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("worker_id", "UUID · FK → Worker.id", "FK", "K", "Lao động sở hữu hồ sơ.", "VERIFIED — FRS FR-9.x"),
     ("training_type", "ENUM", "", "K", "Loại: Induction / ATVSLĐ (NĐ 44/2016, 6 nhóm) / Chứng chỉ nghề / Thẻ ủy quyền (11 vai trò — NSRP-0250 §8.8) / Đào tạo nhắc lại.", "VERIFIED — NSRP-0210 §6.1"),
     ("course_doc_id", "UUID · FK → Document.id", "FK", "—", "Tài liệu đào tạo gốc trong 65 tài liệu đào tạo (INT-03 — chỉ đọc).", "VERIFIED — FRS INT-03"),
     ("certificate_name", "VARCHAR(255)", "", "—", "Tên chứng chỉ (VD: Chứng chỉ hàn, Chứng chỉ vận hành cần cẩu).", "VERIFIED — 10-mock-data.json"),
     ("issued_date", "DATE", "", "—", "Ngày cấp.", "VERIFIED — 10-mock-data.json"),
     ("expiry_date", "DATE", "", "—", "Ngày hết hạn (cảnh báo R-01: T-30 / T-7 / T+0; hết hạn → không được làm công việc yêu cầu chứng chỉ đó).", "VERIFIED — file 09 §4 R-01"),
     ("status", "ENUM", "", "K", "Trạng thái hồ sơ (xem cột Trạng thái).", "PROPOSED"),
     ("issuer", "VARCHAR(255)", "", "—", "Đơn vị cấp / bên thứ ba (VD: chứng chỉ bên thứ ba cho signaller/rigger/fire watcher — NSRP-0250 Phụ lục 2).", "VERIFIED — NSRP-0250 Phụ lục 2"),
     ("verified_by_id", "UUID · FK → User.id", "FK", "—", "Người kiểm chứng (A9 lấy mẫu).", "VERIFIED — FRS FR-9.x")])

ent("Worker", "W", "PH9", "Con người & thiết bị",
    "Lao động trên công trường. Mã Worker duy nhất toàn dự án (không cấp lại mã mới khi đổi nhà thầu) — khóa chống trùng lặp D-1 (file 09 §6.1).",
    "Không có state machine riêng — trạng thái suy ra: Đã induction / Chưa induction; Nhân sự mới <6 tháng (cờ riêng — G10); Chứng chỉ còn hiệu lực / hết hạn (từ TrainingRecord).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã lao động duy nhất toàn dự án (VD: W-0001 — mock). Không cấp lại khi đổi nhà thầu.", "VERIFIED — file 09 §6.3"),
     ("full_name", "VARCHAR(120)", "", "K", "Họ tên (trong mock: tên GIẢ ĐỊNH + ghi chú).", "GIẢ ĐỊNH — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu trực tiếp quản lý người này trong tuần hiện tại (quy tắc chọn bản chính khi trùng giờ — file 09 §6.2).", "VERIFIED — file 09 §6.2"),
     ("zone", "ENUM", "", "K", "Khu vực làm việc.", "VERIFIED — 10-mock-data.json"),
     ("job_role", "VARCHAR(120)", "", "K", "Vai trò nghề (thợ hàn, thợ cẩu, thợ lặn, sơ cứu viên…).", "VERIFIED — 10-mock-data.json"),
     ("national_id_hash", "VARCHAR(128)", "", "K", "Hash số CMND/hộ chiếu + ngày sinh (khóa trùng D-1 — lưu hash, không lưu số giấy tờ gốc dạng text thường; xem ghi chú bảo mật §6).", "VERIFIED — file 09 §6.1"),
     ("date_of_birth", "DATE", "", "K", "Ngày sinh (phần của khóa trùng D-1).", "VERIFIED — file 09 §6.1"),
     ("induction_completed", "BOOLEAN", "", "K", "Đã induction chưa (100% mới được vào công trường — KPI-D8).", "VERIFIED — NSRP-0210 §2"),
     ("induction_date", "DATE", "", "—", "Ngày induction.", "VERIFIED — 10-mock-data.json"),
     ("is_new_under_6m", "BOOLEAN", "", "K", "Nhân sự mới <6 tháng (cờ G10 — cần kế hoạch hỗ trợ HSE: induction, kèm cặp, giám sát).", "VERIFIED — BRS BR-12"),
     ("hours_worked_week", "DECIMAL(8,2)", "", "—", "Giờ làm việc tuần hiện tại (1 người/tuần chỉ 1 dòng giờ, thuộc 1 nhà thầu duy nhất — khóa trùng D-1).", "VERIFIED — file 09 §6.1")])

ent("Equipment", "EQ", "PH9", "Con người & thiết bị",
    "Thiết bị (đã đăng ký + hồ sơ kiểm tra/bảo trì; thẻ kiểm tra dụng cụ cầm tay hằng quý — NSRP-0250 §13). Thay đổi thiết bị chủ chốt phải qua MoC.",
    "Đã đăng ký / Đang kiểm tra / Đạt (đang dùng) / Quá hạn kiểm định / Ngừng sử dụng (PROPOSED — file 06 không định nghĩa trạng thái riêng cho Equipment; cần anh chốt).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã thiết bị (VD: EQ-CRANE-250T-01).", "PROPOSED"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu sở hữu/vận hành thiết bị.", "VERIFIED — FRS FR-9.x"),
     ("type", "ENUM", "", "K", "Loại: Cẩu / Thiết bị nâng / Thiết bị áp lực / Dụng cụ cầm tay / Thiết bị kiểm tra / Khác.", "VERIFIED — NSRP-0250 §13"),
     ("name", "VARCHAR(255)", "", "K", "Tên + model thiết bị.", "VERIFIED — FRS FR-9.x"),
     ("status", "ENUM", "", "K", "Trạng thái thiết bị (xem cột Trạng thái).", "PROPOSED"),
     ("inspection_due_date", "DATE", "", "—", "Hạn kiểm định/kiểm tra tiếp theo (quá hạn → cảnh báo R-01 + NCR nếu dùng tiếp).", "VERIFIED — NSRP-0250 §13"),
     ("certificate_doc_id", "UUID · FK → Document.id", "FK", "—", "Hồ sơ kiểm định / chứng chỉ thiết bị.", "VERIFIED — NSRP-0250 §13")])

ent("Document", "DOC", "PH10", "Tài liệu & yêu cầu",
    "Tài liệu trong Master Document Register (MDR): HSSE Plan, SWMS, JSA, bridging document, bảo hiểm, giấy phép, chứng chỉ, biên bản, ảnh bằng chứng. Bản gốc pháp lý vẫn do chủ sở hữu tài liệu quản lý (BRS X8) — công cụ lưu bằng chứng vận hành + liên kết tới tài liệu gốc.",
    "Dự thảo / Đang rà soát / Đã phê duyệt / Từ chối / Hết hạn / Thay thế bởi phiên bản mới (FRS PF-07.2). Chỉ phiên bản hiệu lực mới được dùng làm căn cứ kiểm chứng.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã tài liệu (VD: DOC-001 — mock).", "VERIFIED — 10-mock-data.json"),
     ("type", "ENUM", "", "K", "Loại: HSE Plan / SWMS / JSA / Bridging document / Bảo hiểm / Giấy phép / Chứng chỉ / Biên bản / Ảnh bằng chứng / Báo cáo.", "VERIFIED — 10-mock-data.json"),
     ("title", "VARCHAR(255)", "", "K", "Tiêu đề tài liệu.", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "—", "Nhà thầu liên quan (NULL nếu tài liệu cấp dự án).", "VERIFIED — 10-mock-data.json"),
     ("version", "VARCHAR(20)", "", "K", "Số phiên bản (VD: 3.0).", "VERIFIED — FRS PF-07.2"),
     ("status", "ENUM", "", "K", "Trạng thái tài liệu (xem cột Trạng thái).", "VERIFIED — FRS PF-07.2"),
     ("storage_path", "VARCHAR(500)", "", "K", "Đường dẫn file trong Object Storage (DB chỉ lưu metadata + đường dẫn, không lưu file).", "VERIFIED — file 04 §1 khối C"),
     ("file_hash", "VARCHAR(128)", "", "K", "Hash file (SHA-256) — phát hiện file bị thay sau khi phê duyệt.", "PROPOSED"),
     ("effective_from", "DATE", "", "—", "Ngày hiệu lực.", "VERIFIED — 10-mock-data.json"),
     ("expiry_date", "DATE", "", "—", "Ngày hết hiệu lực (cảnh báo R-01).", "VERIFIED — file 09 §4 R-01"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt nội dung chuyên môn theo mảng (A1/A6/A3/A4/A7/A8/A9) — A10 chỉ phê duyệt quản trị hồ sơ (file 07 chú thích #).", "VERIFIED — file 07 §2.2")])

ent("Requirement", "REQ", "PH10/PH3", "Tài liệu & yêu cầu",
    "Yêu cầu trong Requirement Register (BRS §7.9) — nơi duy nhất ghi ngưỡng: tỉ lệ, KPI, thời hạn, tiêu chí. Mọi màn hình hiển thị ngưỡng đều trích từ đây (P4). Phân biệt nguồn VERIFIED (trích quy trình) và PROPOSED.",
    "Đang áp dụng / Đề xuất / Chờ phê duyệt / Hết hiệu lực (BRS §4 P4). Ngưỡng PROPOSED / TO BE CONFIRMED không được dùng để chặn hay phạt nhà thầu — chỉ hiển thị kèm nhãn (FRS PF-05.4).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã yêu cầu (VD: REQ-001 — mock; tham số: TIMEOUT_SWMS_SUBMIT, NGUONG_TRIR_MUC_TIEU…).", "VERIFIED — 10-mock-data.json"),
     ("title", "VARCHAR(255)", "", "K", "Tên yêu cầu (VD: SWMS nộp ≥7 ngày trước khi làm việc).", "VERIFIED — 10-mock-data.json"),
     ("source_procedure", "VARCHAR(60)", "", "K", "Quy trình + mục gốc (VD: NSRP-0250 §8.3) — hoặc “Quyết định [mã]” nếu nguồn là quyết định phê duyệt. Liên kết INT-01 mở đúng mục quy trình.", "VERIFIED — FRS INT-01"),
     ("source_version", "VARCHAR(20)", "", "—", "Phiên bản quy trình nguồn tại thời điểm trích (INT-06: đổi phiên bản → yêu cầu báo “cần rà soát”).", "VERIFIED — FRS INT-06"),
     ("value_text", "VARCHAR(255)", "", "K", "Giá trị ngưỡng (VD: “≥7 ngày”, “0,18”, “1:50”). Lưu dạng text + số để vừa hiển thị vừa tính toán.", "VERIFIED — BRS §7.9"),
     ("value_number", "DECIMAL(12,4)", "", "—", "Giá trị số của ngưỡng (NULL nếu ngưỡng không phải số).", "PROPOSED"),
     ("unit", "VARCHAR(30)", "", "—", "Đơn vị (ngày / giờ / % / ca-200.000 giờ…).", "PROPOSED"),
     ("status", "ENUM", "", "K", "Trạng thái phê duyệt của ngưỡng (xem cột Trạng thái).", "VERIFIED — BRS §4 P4"),
     ("applies_to", "VARCHAR(255)", "", "K", "Phạm vi áp dụng (VD: Tất cả EPC/NTP; Toàn dự án; Lao động).", "VERIFIED — 10-mock-data.json"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt ngưỡng (A1 — file 09 §5).", "VERIFIED — file 09 §5")])

ent("Scorecard", "SC", "PH11", "Đánh giá & đóng hợp đồng",
    "Thẻ điểm nhà thầu theo tháng (lưu lịch sử để dùng cho lần thầu sau — IOGP 423 GĐ8). Điểm thành phần 0–100, cộng có trọng số thành điểm tổng 0–100. Quy tắc chặn cứng G-1/G-2/G-3 đứng trên mọi phép cộng điểm (file 09 §3.3).",
    "Xuất sắc / Đạt / Cần cải thiện / Không đạt (file 06 §0.4) — tương ứng hạng A / B / C / D (file 09 §3.4; ánh xạ PROPOSED, xem M7).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu được chấm.", "VERIFIED — FRS FR-11.x"),
     ("period_month", "VARCHAR(7)", "", "K", "Kỳ chấm (VD: 2026-12). Một nhà thầu một kỳ chỉ có 1 thẻ điểm (UK theo contractor + kỳ).", "VERIFIED — file 09 §3.1"),
     ("score_lagging", "DECIMAL(5,2)", "", "K", "Điểm thành phần Lagging 0–100 (TRIR, LTIR, sơ cứu, TNGT).", "VERIFIED — file 09 §3.2"),
     ("score_leading", "DECIMAL(5,2)", "", "K", "Điểm thành phần Leading 0–100 (near miss, % START, điểm JSA).", "VERIFIED — file 09 §3.2"),
     ("score_assurance", "DECIMAL(5,2)", "", "K", "Điểm thành phần Assurance 0–100 (% verification, % monitoring, % audit đúng hạn).", "VERIFIED — file 09 §3.2"),
     ("score_compliance", "DECIMAL(5,2)", "", "K", "Điểm thành phần Compliance 0–100 (% NCR đúng hạn, NCR Major quá hạn, vi phạm PTW).", "VERIFIED — file 09 §3.2"),
     ("score_training", "DECIMAL(5,2)", "", "K", "Điểm thành phần Training 0–100 (% induction, % chứng chỉ, quá hạn đào tạo).", "VERIFIED — file 09 §3.2"),
     ("weights_snapshot", "JSONB", "", "K", "Bộ trọng số đã dùng (W_LAGGING/W_LEADING/W_ASSURANCE/W_COMPLIANCE/W_TRAINING — mặc định 25/25/20/15/15, PROPOSED; tổng phải = 100). Lưu snapshot để tính lại được.", "VERIFIED — file 09 §3.2, §7"),
     ("total_score", "DECIMAL(5,2)", "", "K", "Điểm tổng = Σ(điểm thành phần × trọng số)/100.", "VERIFIED — file 09 §3.2"),
     ("grade_letter", "VARCHAR(1)", "", "K", "Hạng theo điểm: A / B / C / D (ngưỡng 90/75/60 — PROPOSED).", "PROPOSED — file 09 §3.4"),
     ("grade_label", "VARCHAR(30)", "", "K", "Hạng hiển thị: Xuất sắc / Đạt / Cần cải thiện / Không đạt (ánh xạ PROPOSED, xem M7).", "PROPOSED — xem M7"),
     ("hard_gate_applied", "VARCHAR(10)", "", "—", "Chặn cứng đã áp dụng: G-1 / G-2 / G-3 / NULL. Hạng sau chặn = MIN(hạng theo điểm, hạng tối đa do chặn cho phép).", "VERIFIED — file 09 §3.3"),
     ("hard_gate_flag", "BOOLEAN", "", "K", "Có bị chặn cứng không (VD: EPC-02 tháng T18: điểm 84,95 hạng B → chặn G-1 → hạng C + cờ đỏ).", "VERIFIED — file 09 §3.3"),
     ("grade_final", "VARCHAR(30)", "", "K", "Hạng cuối cùng sau chặn — mọi quyết định (thầu sau, thưởng/phạt, Do Not Use) đều dùng hạng này, không dùng điểm tổng.", "VERIFIED — file 09 §3.3"),
     ("reviewed_by", "UUID · FK → User.id", "FK", "K", "Người chấm (A6 chủ trì; A1 phê duyệt).", "VERIFIED — file 09 §5"),
     ("kpi_snapshot_id", "UUID · FK → KpiSnapshot.id", "FK", "—", "Snapshot KPI đầu vào của kỳ (để tính lại được — file 09 §7.2).", "VERIFIED — file 09 §7")])

ent("MoC", "MOC", "PH12", "Đánh giá & đóng hợp đồng",
    "Management of Change nhà thầu — thay đổi phạm vi / nhân sự chủ chốt / thiết bị / tiêu chí / nhà thầu phụ đã thống nhất trước. Chưa phê duyệt thì không được thực hiện; thực hiện trước = vi phạm, sinh NCR. Khoảng trống G6 — workflow thiết kế mới (PROPOSED).",
    "Đề xuất / Đang đánh giá / Đã phê duyệt / Đã thực hiện / Từ chối (file 06 §0.4, §3.5).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã MoC (VD: MOC-009 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu đề xuất thay đổi.", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng liên quan.", "VERIFIED — file 06 §3.5"),
     ("change_type", "ENUM", "", "K", "Loại thay đổi: (i) phạm vi; (ii) nhân sự chủ chốt; (iii) thiết bị; (iv) tiêu chí/phương pháp; (v) nhà thầu phụ; (vi) tổ chức/ca kíp.", "VERIFIED — file 06 §3.5"),
     ("title", "VARCHAR(255)", "", "K", "Tiêu đề thay đổi.", "VERIFIED — 10-mock-data.json"),
     ("description", "TEXT", "", "K", "Mô tả thay đổi + lý do + phạm vi ảnh hưởng.", "VERIFIED — file 06 §3.5"),
     ("status", "ENUM", "", "K", "Trạng thái MoC (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("risk_assessment_doc_id", "UUID · FK → Document.id", "FK", "—", "Đánh giá rủi ro thay đổi (mối nguy mới, kiểm soát, người chịu trách nhiệm) — bắt buộc trước khi phê duyệt.", "VERIFIED — file 06 §3.5"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt (A1; GĐDA đồng phê duyệt khi vượt ngưỡng MOC_GDDA_THRESHOLD — PROPOSED).", "VERIFIED — file 06 §3.5"),
     ("submitted_date", "DATE", "", "K", "Ngày đề xuất (hạn đánh giá TIMEOUT_MOC_ASSESS = 14 ngày — PROPOSED).", "PROPOSED — file 06 §1.1"),
     ("hse_plan_updated", "BOOLEAN", "", "K", "HSE Plan/bridging đã cập nhật phiên bản mới chưa (bắt buộc trước khi MoC được ghi Đã thực hiện — file 06 §3.5 chuyển 5.5).", "VERIFIED — file 06 §3.5")])

ent("Demobilization", "DMOB", "PH12", "Đánh giá & đóng hợp đồng",
    "Rút quân (de-mobilization): checklist rút quân + đánh giá lại mối nguy/rủi ro rút quân + thu hồi thẻ ID + bàn giao/thoát khỏi công trường. Khoảng trống G7 (PROPOSED). Tham vấn nhà thầu chính trước khi giải thể bất kỳ cán bộ HSE nào (NSRP-0250 §5.6 — VERIFIED).",
    "Chưa bắt đầu / Đang rút quân / Đã rút quân (PROPOSED — file 06 không định nghĩa trạng thái riêng cho Demobilization; dùng mẫu vòng đời, cần anh chốt).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu rút quân.", "VERIFIED — file 06 §3.6"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng liên quan.", "VERIFIED — file 06 §3.6"),
     ("status", "ENUM", "", "K", "Trạng thái rút quân (xem cột Trạng thái).", "PROPOSED"),
     ("checklist_doc_id", "UUID · FK → Document.id", "FK", "—", "Checklist rút quân + đánh giá rủi ro rút quân.", "PROPOSED — BRS §6 PH12"),
     ("id_cards_returned_pct", "DECIMAL(5,2)", "", "—", "Tỷ lệ thẻ ID đã thu hồi (mục tiêu 100%).", "VERIFIED — NSRP-0250 §5.7"),
     ("hse_staff_consulted", "BOOLEAN", "", "K", "Đã tham vấn nhà thầu chính trước khi giải thể cán bộ HSE chưa (NSRP-0250 §5.6 — VERIFIED).", "VERIFIED — NSRP-0250 §5.6"),
     ("handover_doc_id", "UUID · FK → Document.id", "FK", "—", "Biên bản bàn giao hồ sơ HSE as-built + hồ sơ hiệu quả nhà thầu cho lần thầu sau.", "VERIFIED — file 07 §1.8 dòng 8.6")])

ent("User", "USR", "Nền tảng", "Nền tảng & phân quyền",
    "Tài khoản người dùng hệ thống (Ban HSSE, SEC, GĐDA/BQLDA, EPC, NTP, HR, TVĐL). Chỉ A1 tạo/xóa tài khoản và gán vai trò; A10 quản trị hằng ngày (khóa/mở, cập nhật — không đổi vai trò/phân quyền).",
    "Đang hoạt động / Tạm khóa / Đã vô hiệu hóa (PROPOSED — file 07 không định nghĩa trạng thái User; cần anh chốt). Quyền có thời hạn với TVĐL và ủy quyền (PF-02.6).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã người dùng (VD: A1, B2, SEC, EPC-02-ADMIN).", "VERIFIED — file 07 §2.2"),
     ("full_name", "VARCHAR(120)", "", "K", "Họ tên (A1: Nguyễn Bá Thắng — VERIFIED; các tên còn lại trong mock là GIẢ ĐỊNH, không dùng làm dữ liệu thật).", "VERIFIED — 10-mock-data.json"),
     ("role", "ENUM", "", "K", "Vai trò V4-A: A1/A2/A3/A4/A6/A7/A8/A9/A10/B1/B2/B3/SEC/GĐDA/IPMT/EPC/NTP/TVĐL/HR.", "VERIFIED — file 07 §0.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "—", "Nhà thầu của tài khoản (bắt buộc với EPC/NTP — phạm vi hợp đồng; NULL với Ban HSSE).", "VERIFIED — file 07 §3"),
     ("zone_scope", "VARCHAR(20)", "", "—", "Phạm vi khu vực (VD: B1 = Z2+Z4-Bắc; B2 = Z3+Z4-Nam; B3 = Z1). A1/A2 = toàn bộ.", "VERIFIED — FRS PF-02.3"),
     ("email", "VARCHAR(255)", "UK", "K", "Email đăng nhập (duy nhất).", "VERIFIED — FRS PF-01.2"),
     ("password_hash", "VARCHAR(255)", "", "K", "Hash mật khẩu (không bao giờ lưu mật khẩu dạng text; NFR-02).", "VERIFIED — FRS NFR-02"),
     ("status", "ENUM", "", "K", "Trạng thái tài khoản (xem cột Trạng thái).", "PROPOSED"),
     ("valid_until", "DATE", "", "—", "Thời hạn quyền (TVĐL: theo hợp đồng audit/điều tra — hết hạn tự thu hồi; ủy quyền: theo văn bản ủy quyền).", "VERIFIED — file 07 §3"),
     ("org_chart_link", "VARCHAR(255)", "", "—", "Liên kết tới vị trí tương ứng trên sơ đồ tổ chức V4-A (INT-02).", "VERIFIED — FRS INT-02")])

ent("AuditTrailEntry", "ATE", "Nền tảng", "Nền tảng & phân quyền",
    "Nhật ký kiểm toán — BẤT BIẾN. Mọi hành động tạo/sửa/phê duyệt/từ chối/xóa đều ghi log. Không ai được sửa/xóa, kể cả A1, kể cả quản trị hệ thống (FRS PF-07.1; file 07 §2.2: không có U/D ở bất kỳ cột nào).",
    "Không có trạng thái — chỉ append (ghi thêm). Bản ghi audit không bao giờ đổi trạng thái.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("entity_type", "VARCHAR(60)", "", "K", "Loại thực thể bị tác động (VD: SWMS, NCR, Contract).", "VERIFIED — FRS PF-07.1"),
     ("entity_id", "UUID", "", "K", "ID bản ghi bị tác động.", "VERIFIED — FRS PF-07.1"),
     ("entity_code", "VARCHAR(40)", "", "—", "Mã nghiệp vụ của bản ghi (VD: NCR-118) để đọc nhanh.", "PROPOSED"),
     ("actor_id", "UUID · FK → User.id", "FK", "K", "Ai thực hiện.", "VERIFIED — FRS PF-07.1"),
     ("action", "ENUM", "", "K", "Hành động: Tạo / Sửa / Phê duyệt / Từ chối / Xóa (nháp) / Chuyển trạng thái / Đăng nhập / Xuất báo cáo / Ghi chú hủy.", "VERIFIED — FRS PF-07.1"),
     ("from_state", "VARCHAR(60)", "", "—", "Trạng thái trước (NULL khi tạo mới).", "VERIFIED — file 06 §0.2"),
     ("to_state", "VARCHAR(60)", "", "—", "Trạng thái sau.", "VERIFIED — file 06 §0.2"),
     ("old_value", "JSONB", "", "—", "Giá trị trước (JSON — để đối chiếu thay đổi trường).", "PROPOSED"),
     ("new_value", "JSONB", "", "—", "Giá trị sau (JSON).", "PROPOSED"),
     ("reason", "TEXT", "", "—", "Lý do thay đổi (bắt buộc với phê duyệt/từ chối/xóa).", "VERIFIED — FRS §1.3"),
     ("evidence_doc_id", "UUID · FK → Document.id", "FK", "—", "Bằng chứng đính kèm (nếu có).", "VERIFIED — file 06 §0.2"),
     ("acted_at", "TIMESTAMP", "", "K", "Thời gian hành động (không sửa được sau khi ghi).", "VERIFIED — FRS PF-07.1")])

# ---- PROPOSED additions (task cho phep, ghi ro ly do) ----
ent("Complaint", "CPL", "PH10/PH11", "Đánh giá & đóng hợp đồng",
    "Khiếu nại cộng đồng + khiếu nại người lao động (NSRP-0973, NSRP-0990). THỰC THỂ PROPOSED — nhóm KPI (file 09 §1 KPI-L6) ghi nhận còn thiếu cho KPI-L6, đề xuất bổ sung; chờ anh chốt có bổ sung không. Không tự ý thêm thực thể khác ngoài danh mục này nếu không ghi rõ lý do.",
    "Đã tiếp nhận / Đang xử lý / Đã đóng / Quá hạn (PROPOSED — suy ra từ KPI-L6: % khiếu nại đóng đúng hạn ≥90%; khiếu nại cộng đồng chưa đóng >30 ngày → leo thang A1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "PROPOSED — file 09 §1 KPI-L6"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã khiếu nại (VD: CPL-001).", "PROPOSED"),
     ("category", "ENUM", "", "K", "Cộng đồng / Lao động / Môi trường.", "PROPOSED — file 09 §1 KPI-L6"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "—", "Nhà thầu liên quan (NULL nếu khiếu nại chung dự án).", "PROPOSED"),
     ("description", "TEXT", "", "K", "Nội dung khiếu nại.", "PROPOSED"),
     ("status", "ENUM", "", "K", "Trạng thái xử lý (xem cột Trạng thái).", "PROPOSED"),
     ("received_date", "DATE", "", "K", "Ngày tiếp nhận.", "PROPOSED"),
     ("due_date", "DATE", "", "—", "Hạn đóng (khiếu nại cộng đồng >30 ngày chưa đóng → leo thang A1).", "PROPOSED — file 09 §1 KPI-L6"),
     ("closed_date", "DATE", "", "—", "Ngày đóng.", "PROPOSED"),
     ("owner_id", "UUID · FK → User.id", "FK", "K", "Người xử lý (HR giữ A mảng cộng đồng/lao động — Ban HSE chỉ C/giám sát, BRS BR-13).", "VERIFIED — BRS BR-13")])

ent("Delegation", "DLG", "Nền tảng", "Nền tảng & phân quyền",
    "Ủy quyền bằng văn bản (PF-02.5/PF-02.6; file 07 §4.2): backup chỉ có quyền A của người chính khi có văn bản ủy quyền ghi rõ người, việc, thời hạn, giới hạn. Ủy quyền miệng không có hiệu lực trong hệ thống. THỰC THỂ PROPOSED — 26 thực thể chuẩn không có nơi lưu ủy quyền.",
    "Đang hiệu lực / Hết hạn / Đã thu hồi (PROPOSED). Hết hạn tự thu hồi (hệ thống kiểm tra valid_until khi kiểm tra quyền).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "PROPOSED — FRS PF-02.6"),
     ("delegator_id", "UUID · FK → User.id", "FK", "K", "Người ủy quyền (VD: A1 ủy quyền cho A2).", "PROPOSED — file 07 §4.2"),
     ("delegate_id", "UUID · FK → User.id", "FK", "K", "Người được ủy quyền (VD: B1 thay A2 điều hành hiện trường).", "PROPOSED — file 07 §4.2"),
     ("scope", "TEXT", "", "K", "Việc được ủy quyền + giới hạn (VD: “bấm cho phép làm việc đợt huy động tháng 12” — không bao gồm điều tra sự cố phức tạp).", "PROPOSED — file 07 §4.2"),
     ("valid_from", "DATE", "", "K", "Ngày hiệu lực.", "PROPOSED — FRS PF-02.6"),
     ("valid_until", "DATE", "", "K", "Ngày hết hạn (hết hạn tự thu hồi).", "PROPOSED — FRS PF-02.6"),
     ("status", "ENUM", "", "K", "Trạng thái ủy quyền (xem cột Trạng thái).", "PROPOSED")])

ent("Notification", "NTF", "Nền tảng", "Nền tảng & phân quyền",
    "Thông báo / leo thang đã gửi (PF-05.5; file 09 §4). Mọi cảnh báo ghi vào AuditTrailEntry (ai nhận, khi nào, qua kênh nào, đã xử lý chưa) — bảng này lưu chi tiết gửi/nhận để đối soát, không thay thế AuditTrailEntry. THỰC THỂ PROPOSED — 26 thực thể chuẩn không có nơi lưu lịch sử thông báo.",
    "Đã gửi / Đã đọc / Quá hạn chưa xử lý (PROPOSED). Thông báo gộp 1 lần/ngày cho việc không khẩn cấp; báo ngay cho việc khẩn cấp (sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "PROPOSED — FRS PF-05.5"),
     ("rule_code", "VARCHAR(20)", "", "K", "Mã quy tắc kích hoạt: R-01 / R-02 / R-03 / R-04 / R-05 (file 09 §4).", "PROPOSED — file 09 §4"),
     ("recipient_id", "UUID · FK → User.id", "FK", "K", "Người nhận.", "PROPOSED — file 09 §4"),
     ("entity_type", "VARCHAR(60)", "", "K", "Thực thể liên quan (VD: NCR, Incident, Document).", "PROPOSED"),
     ("entity_id", "UUID", "", "K", "ID bản ghi liên quan.", "PROPOSED"),
     ("channel", "ENUM", "", "K", "Kênh gửi: Trong app / Email (kênh cụ thể do nhóm kiến trúc chốt sau Q-KT2 — không hard-code vào quy tắc nghiệp vụ).", "PROPOSED — file 09 §4"),
     ("message", "TEXT", "", "K", "Nội dung thông báo (kèm mã bản ghi để kiểm chứng lại).", "PROPOSED — FRS PF-05.5"),
     ("sent_at", "TIMESTAMP", "", "K", "Thời gian gửi.", "PROPOSED"),
     ("read_at", "TIMESTAMP", "", "—", "Thời gian đọc (NULL nếu chưa đọc).", "PROPOSED"),
     ("status", "ENUM", "", "K", "Trạng thái thông báo (xem cột Trạng thái).", "PROPOSED")])

ent("DuplicateCase", "DUP", "PH11", "Nền tảng & phân quyền",
    "Vụ trùng lặp số liệu EPC ↔ nhà thầu phụ (file 09 §6: D-1…D-4). Hệ thống không tự xóa, không tự chọn — giữ nguyên cả hai bản gốc, đánh dấu nghi ngờ trùng, chờ A10 chủ trì đối chiếu. THỰC THỂ PROPOSED — khớp đúng hình dạng duplicateDetectionSample trong mock (DUP-001, DUP-002).",
    "Chờ xác nhận / Đã xử lý (PROPOSED). Quá 7 ngày chưa xác nhận → số liệu nhà thầu liên quan bị khóa khỏi dashboard tháng (hiển thị “đang chờ xác nhận trùng lặp”).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "PROPOSED — file 09 §6"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã vụ trùng (VD: DUP-001 — mock).", "VERIFIED — 10-mock-data.json"),
     ("dup_type", "ENUM", "", "K", "Loại trùng: Giờ làm việc (D-1/D-2) / Sự cố (D-3) / Số lao động (D-4).", "VERIFIED — file 09 §6.1"),
     ("rule_code", "VARCHAR(10)", "", "K", "Quy tắc phát hiện: D-1 / D-2 / D-3 / D-4.", "VERIFIED — file 09 §6.1"),
     ("epc_id", "UUID · FK → Contractor.id", "FK", "K", "EPC báo cáo.", "VERIFIED — 10-mock-data.json"),
     ("ntp_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu phụ liên quan.", "VERIFIED — 10-mock-data.json"),
     ("period", "VARCHAR(20)", "", "—", "Kỳ trùng (VD: Tuần 49/2026) — cho trùng giờ.", "VERIFIED — 10-mock-data.json"),
     ("incident_id", "UUID · FK → Incident.id", "FK", "—", "Sự cố trùng (cho D-3).", "VERIFIED — file 09 §6.1"),
     ("status", "ENUM", "", "K", "Trạng thái xử lý (xem cột Trạng thái).", "PROPOSED"),
     ("resolution", "TEXT", "", "—", "Quyết định: chọn bản chính nào + lý do (ưu tiên nhà thầu trực tiếp quản lý lao động/sự cố; bên kia giữ bản sao tham chiếu, không tính vào TRIR/giờ).", "VERIFIED — file 09 §6.2"),
     ("resolved_by", "UUID · FK → User.id", "FK", "—", "Người quyết (A10 chủ trì; A6 xác nhận cuối nếu hai bên không thống nhất).", "VERIFIED — file 09 §6.2"),
     ("resolved_at", "TIMESTAMP", "", "—", "Thời gian quyết (hạn xử lý 7 ngày — PROPOSED).", "PROPOSED — file 09 §6.2")])

ent("KpiSnapshot", "KPI", "PH11", "Nền tảng & phân quyền",
    "Snapshot KPI của một kỳ (file 09 §7.2: KPI tính lại được — mỗi giá trị KPI lưu kèm công thức đã dùng, dữ liệu đầu vào, thời gian tính, người tính/duyệt; tính lại từ snapshot phải ra đúng số đã công bố). THỰC THỂ PROPOSED — 26 thực thể chuẩn không có nơi lưu snapshot tính toán.",
    "Đã chốt / Chưa chốt (PROPOSED). Không chốt tháng khi còn bản ghi “Nghi ngờ trùng” chưa xử lý, còn CriticalControl chưa xác minh trạng thái trong tháng, còn Incident chưa có trạng thái điều tra, còn NCR đến hạn chưa rõ trạng thái (file 09 §7.4).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "PROPOSED — file 09 §7"),
     ("period_month", "VARCHAR(7)", "", "K", "Kỳ (VD: 2026-12).", "PROPOSED"),
     ("scope", "ENUM", "", "K", "Phạm vi: Toàn dự án / Một nhà thầu (kèm contractor_id).", "PROPOSED"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "—", "Nhà thầu (NULL nếu toàn dự án).", "PROPOSED"),
     ("formula_version", "VARCHAR(30)", "", "K", "Phiên bản công thức đã dùng (VD: TRIR = (FAT+LTI+MTC+RWDC)×200.000/tổng giờ — NSRP-0001 §12.2, VERIFIED).", "VERIFIED — NSRP-0001 §12.2"),
     ("inputs_json", "JSONB", "", "K", "Dữ liệu đầu vào (số ca FAT/LTI/MTC/RWDC, tổng giờ, số NCR…) tại thời điểm tính.", "PROPOSED — file 09 §7"),
     ("values_json", "JSONB", "", "K", "Giá trị KPI đã tính (TRIR, LTIR, % verification, % monitoring, % START, điểm JSA, near miss, % NCR đúng hạn, % audit đúng hạn, % induction, % chứng chỉ).", "PROPOSED — file 09 §1–§2"),
     ("status", "ENUM", "", "K", "Trạng thái chốt kỳ (xem cột Trạng thái).", "PROPOSED"),
     ("calculated_by", "UUID · FK → User.id", "FK", "K", "Người tính (A10 quản trị dữ liệu).", "VERIFIED — file 09 §5"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người duyệt (A1 chịu trách nhiệm cuối cùng về TRIR/LTIR + dashboard).", "VERIFIED — file 09 §5")])

# ERD layout: (col,row) 5 cols x 7 rows; box 300x104, gap 20/46
POS = {
 "Contractor":(0,0),"Contract":(1,0),"Prequalification":(2,0),"HSEPlan":(3,0),"SWMS":(4,0),
 "PTW":(0,1),"SIMOPSMeeting":(1,1),"InterfaceItem":(2,1),"CriticalControl":(3,1),"VerificationCheck":(4,1),
 "Audit":(0,2),"Incident":(1,2),"NCR":(2,2),"CAPA":(3,2),"DisciplinaryAction":(4,2),
 "StopWork":(0,3),"TrainingRecord":(1,3),"Worker":(2,3),"Equipment":(3,3),"Document":(4,3),
 "Requirement":(0,4),"Scorecard":(1,4),"MoC":(2,4),"Demobilization":(3,4),"Complaint":(4,4),
 "User":(0,5),"AuditTrailEntry":(1,5),"Delegation":(2,5),"Notification":(3,5),"DuplicateCase":(4,5),
 "KpiSnapshot":(0,6),
}
EDGES = [
 ("Contractor","Contract","1-n"),("Contractor","Prequalification","1-n"),("Contractor","Worker","1-n"),
 ("Contractor","Equipment","1-n"),("Contractor","Scorecard","1-n"),("Contractor","Demobilization","1-n"),
 ("Contractor","Complaint","1-n"),("Contract","HSEPlan","1-n"),("Contract","SWMS","1-n"),
 ("Contract","PTW","1-n"),("Contract","MoC","1-n"),("Contract","StopWork","1-n"),
 ("Contract","Incident","1-n"),("SWMS","PTW","1-n\nkhóa RC-01"),("PTW","SIMOPSMeeting","n-n\n(chương trình)"),
 ("InterfaceItem","Contractor","n-n\n(A/B)"),("CriticalControl","Contractor","n-1"),
 ("CriticalControl","VerificationCheck","1-n"),("VerificationCheck","Contractor","n-1"),
 ("Audit","Contractor","n-1"),("Audit","NCR","1-n\n(finding)"),("Incident","NCR","1-n"),
 ("Incident","CAPA","1-n"),("Incident","DisciplinaryAction","1-n"),("Incident","StopWork","1-n"),
 ("NCR","CAPA","1-n"),("NCR","CriticalControl","n-1"),("Worker","TrainingRecord","1-n"),
 ("Worker","DisciplinaryAction","1-n"),("Worker","Incident","1-n\n(người liên quan)"),
 ("Document","Contractor","n-1"),("Document","HSEPlan","n-1\n(bản file)"),("Document","SWMS","n-1\n(bản file)"),
 ("Scorecard","KpiSnapshot","n-1"),("MoC","HSEPlan","n-1\n(cập nhật)"),("Demobilization","Document","n-1\n(bàn giao)"),
 ("User","Contractor","n-1\n(EPC/NTP)"),("Delegation","User","n-1\n(ủy quyền)"),
 ("Notification","User","n-1\n(người nhận)"),("DuplicateCase","Incident","n-1\n(D-3)"),
 ("DuplicateCase","Contractor","n-1\n(EPC/NTP)"),("Incident","DuplicateCase","1-n\n(đánh dấu)"),
 ("VerificationCheck","NCR","1-n\n(phát hiện)"),("Requirement","Contract","n-n\n(áp dụng)"),
 ("AuditTrailEntry","User","n-1\n(actor)"),("TrainingRecord","Document","n-1\n(chứng chỉ)"),
 ("Equipment","Document","n-1\n(kiểm định)"),("StopWork","PTW","n-1"),
 ("CAPA","Audit","n-1\n(nguồn)"),("Complaint","User","n-1\n(HR xử lý)"),
]
GRP_COLOR = {"Cốt lõi":"#0b2a4a","Tài liệu & yêu cầu":"#145da0","Hiện trường & kiểm soát công việc":"#0e7a6b",
 "Sự cố / NCR / CAPA":"#b42318","Con người & thiết bị":"#7a5b00","Đánh giá & đóng hợp đồng":"#4b2e83",
 "Nền tảng & phân quyền":"#5a6b7c"}

# ---------------- HTML generation ----------------
CSS = """
  :root{--navy:#0b2a4a;--blue:#145da0;--teal:#0e7a6b;--amber:#b7791f;--red:#b42318;
    --ink:#1c2733;--mut:#5a6b7c;--line:#d5dde5;--bg:#f4f7fa;--soft:#eef3f8;--warn:#fdf3d7;--bad:#fdecea;--soft2:#e7f2ec}
  *{box-sizing:border-box}
  body{margin:0;font-family:"Segoe UI",Arial,Helvetica,sans-serif;color:var(--ink);background:var(--bg);line-height:1.55;font-size:15px}
  .wrap{max-width:1180px;margin:0 auto;padding:0 22px 60px}
  header.hero{background:var(--navy);color:#fff;padding:34px 0 28px}
  header.hero .wrap{padding-bottom:0}
  header.hero h1{margin:0 0 6px;font-size:28px;line-height:1.25}
  header.hero p.sub{margin:0;color:#c8d9e8;font-size:15px}
  .meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
  .meta span{background:#14385e;border:1px solid #2c5a86;border-radius:20px;padding:4px 12px;font-size:13px;color:#dcebf7}
  .meta span b{color:#fff}
  h2{color:var(--navy);font-size:21px;border-bottom:3px solid var(--blue);padding-bottom:6px;margin:44px 0 14px}
  h3{color:var(--navy);font-size:17px;margin:26px 0 8px}
  p{margin:8px 0} ul,ol{margin:8px 0 8px 22px;padding:0} li{margin:4px 0}
  .card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin:12px 0}
  .note{background:var(--soft);border-left:4px solid var(--blue);padding:12px 16px;border-radius:0 8px 8px 0;margin:12px 0}
  .warn{background:var(--warn);border-left:4px solid var(--amber);padding:12px 16px;border-radius:0 8px 8px 0;margin:12px 0}
  .bad{background:var(--bad);border-left:4px solid var(--red);padding:12px 16px;border-radius:0 8px 8px 0;margin:12px 0}
  .good{background:var(--soft2);border-left:4px solid var(--teal);padding:12px 16px;border-radius:0 8px 8px 0;margin:12px 0}
  table{border-collapse:collapse;width:100%;margin:12px 0;font-size:13.5px;background:#fff}
  th{background:var(--navy);color:#fff;text-align:left;padding:8px 9px;font-weight:600}
  td{border:1px solid var(--line);padding:7px 9px;vertical-align:top}
  tr:nth-child(even) td{background:#f7fafc}
  .tag{display:inline-block;border-radius:4px;padding:1px 7px;font-size:12px;font-weight:700;white-space:nowrap}
  .t-ver{background:#d9ecff;color:#0b4a8a}.t-pro{background:#fff1cc;color:#7a5b00}.t-ass{background:#e6e0f5;color:#4b2e83}
  .t-tbc{background:#fbdcdc;color:#8f1d1d}.t-gia{background:#ffe4c7;color:#7a3c00}
  .small{font-size:13px;color:var(--mut)}
  .fig{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px;margin:14px 0;overflow-x:auto}
  .fig svg{display:block;max-width:100%;height:auto;margin:0 auto}
  .fig.wide{width:min(1720px,calc(100vw - 44px));margin-left:50%;transform:translateX(-50%)}
  .fig.wide svg{max-width:none}
  .figcap{font-size:13px;color:var(--mut);text-align:center;margin-top:8px}
  .toc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 20px;margin:18px 0}
  .toc a{color:var(--blue);text-decoration:none}.toc a:hover{text-decoration:underline}
  code{background:#eef2f6;border-radius:4px;padding:1px 6px;font-size:13px}
  .ent{border:2px solid var(--navy);border-radius:10px;margin:22px 0 8px;overflow:hidden}
  .ent>h3{margin:0;padding:10px 14px;color:#fff;background:var(--navy);font-size:16px}
  .ent>h3 .code{float:right;font-weight:400;font-size:13px;opacity:.85}
  .ent .body{padding:4px 14px 12px}
  .ent.prop{border-color:var(--amber)} .ent.prop>h3{background:var(--amber);color:#241a00}
  .states{background:#eef3f8;border-radius:6px;padding:8px 12px;font-size:13.5px;margin:10px 0}
  footer{border-top:1px solid var(--line);margin-top:40px;padding-top:14px;font-size:13px;color:var(--mut)}
  @media(max-width:760px){header.hero h1{font-size:22px}body{font-size:14px}table{display:block;overflow-x:auto}}
"""

def esc(s): return html.escape(str(s))

def field_table(e):
    rows = []
    for f in list(e["fields"]) + AUDIT:
        rows.append(f"<tr><td><code>{esc(f[0])}</code></td><td>{esc(f[1])}</td><td>{esc(f[2]) or '—'}</td>"
                    f"<td>{esc(f[3])}</td><td>{esc(f[4])}</td><td>{esc(f[5])}</td></tr>")
    return ("<table><tr><th style='width:170px'>Trường</th><th style='width:170px'>Kiểu</th><th style='width:52px'>Khóa</th>"
            "<th style='width:70px'>Bắt buộc</th><th>Mô tả</th><th style='width:190px'>Nguồn</th></tr>" + "".join(rows) + "</table>")

def erd_svg():
    BW, BH, GX, GY = 300, 104, 34, 46
    X0, Y0 = 20, 56
    def box(name):
        c, r = POS[name]
        return (X0 + c * (BW + GX), Y0 + r * (BH + GY), BW, BH)
    def center(name):
        x, y, w, h = box(name)
        return (x + w / 2, y + h / 2)
    W = X0 * 2 + 5 * BW + 4 * GX
    H = Y0 + 7 * BH + 6 * GY + 20
    parts = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="ERD Contractor Command Center">']
    parts.append('<defs><marker id="arw" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#145da0"/></marker></defs>')
    parts.append(f'<text x="{X0}" y="24" font-size="15" font-weight="700" fill="#0b2a4a">ERD — 31 thực thể (26 chuẩn file 07 + 5 PROPOSED viền vàng) · Mũi tên: từ bảng con (FK) → bảng cha · Nhãn: bản số quan hệ</text>')
    parts.append(f'<text x="{X0}" y="42" font-size="12" fill="#5a6b7c">Đọc kèm bảng quan hệ §5.2 (chuẩn) — sơ đồ này lược bớt nhãn dài để đọc được ở desktop. Quan hệ n-n qua bảng trung gian ghi rõ trong §5.2.</text>')
    # edges (under boxes)
    for a, b, lab in EDGES:
        ax, ay = center(a); bx, by = center(b)
        ax0, ay0, aw, ah = box(a); bx0, by0, bw, bh = box(b)
        if ay0 == by0:  # same row: horizontal
            x1 = ax0 + aw if bx0 > ax0 else ax0
            x2 = bx0 if bx0 > ax0 else bx0 + bw
            d = f"M {x1} {ay} L {x2} {by}"
            mx, my = (x1 + x2) / 2, ay - 8  # nhãn phía TRÊN đường nối (không đè lên hộp)
        elif ax0 == bx0:  # same col: vertical
            y1 = ay0 + ah if by0 > ay0 else ay0
            y2 = by0 if by0 > ay0 else by0 + bh
            d = f"M {ax} {y1} L {bx} {y2}"
            mx, my = ax, (y1 + y2) / 2
        else:  # elbow
            x1 = ax0 + aw if bx0 > ax0 else ax0
            y1 = ay
            x2 = bx0 if bx0 > ax0 else bx0 + bw
            midy = (ay + by) / 2
            d = f"M {x1} {y1} L {(x1 + x2) / 2} {y1} L {(x1 + x2) / 2} {by} L {x2} {by}"
            mx, my = ((x1 + x2) / 2 + x2) / 2, by - 8  # nhãn trên đoạn ngang cuối, gần bảng đích
        parts.append(f'<path d="{d}" fill="none" stroke="#7aa5c9" stroke-width="1.3" marker-end="url(#arw)"/>')
        for i, ln in enumerate(lab.split("\n")):
            parts.append(f'<text x="{mx}" y="{my - 4 + i * 11}" font-size="10" fill="#145da0" text-anchor="middle" style="paint-order:stroke;stroke:#fff;stroke-width:3">{esc(ln)}</text>')
    for e in E:
        x, y, w, h = box(e["name"])
        prop = e["name"] in ("Complaint", "Delegation", "Notification", "DuplicateCase", "KpiSnapshot")
        col = GRP_COLOR[e["grp"]]
        stroke = "#b7791f" if prop else col
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#ffffff" stroke="{stroke}" stroke-width="2"/>')
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="8" fill="{col}"/>')
        parts.append(f'<rect x="{x}" y="{y + 18}" width="{w}" height="8" fill="{col}"/>')
        label = e["name"] + ("  ★ PROPOSED" if prop else "")
        parts.append(f'<text x="{x + 10}" y="{y + 18}" font-size="13" font-weight="700" fill="#fff">{esc(label)}</text>')
        parts.append(f'<text x="{x + 10}" y="{y + 44}" font-size="11.5" fill="#5a6b7c">PK id UUID · UK code {esc(e["code"])} · {esc(e["mod"])}</text>')
        # key fields: first 3 non-id fields
        kf = [f[0] for f in e["fields"][1:4]]
        parts.append(f'<text x="{x + 10}" y="{y + 62}" font-size="11.5" fill="#1c2733">{esc(", ".join(kf))}</text>')
        parts.append(f'<text x="{x + 10}" y="{y + 80}" font-size="11.5" fill="#1c2733">… + audit: created_by/at, updated_by/at, version</text>')
        parts.append(f'<text x="{x + 10}" y="{y + 97}" font-size="11" fill="#5a6b7c">{esc(e["grp"])}</text>')
    parts.append("</svg>")
    return "".join(parts)

def build():
    h = []
    h.append("<!DOCTYPE html>\n<html lang=\"vi\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
             "<title>05 — Database Schema &amp; ERD · Contractor Command Center · LNG Nghi Sơn</title>\n<style>" + CSS + "</style>\n</head>\n<body>")
    h.append("""<header class="hero"><div class="wrap">
  <h1>05 — Database Schema &amp; ERD<br>Contractor Command Center · LNG Nghi Sơn</h1>
  <p class="sub">Schema cho lớp database động (file 04 — khối C) · IOGP 423 Mode 2 · Ban HSSE V4-A (12 người + SEC ngoài biên chế)</p>
  <div class="meta">
    <span>Trạng thái: <b>DRAFT — CHỜ ANH DUYỆT</b></span>
    <span>Ngày: <b>11/12/2026</b></span>
    <span>Nhóm: <b>Kiến trúc &amp; Dữ liệu</b></span>
    <span>Thực thể: <b>26 chuẩn (file 07) + 5 PROPOSED = 31</b></span>
    <span>Quy mô: <b>GIẢ ĐỊNH — 45 nhà thầu · 3.000 lao động · 5 khu vực Z1–Z5</b></span>
  </div>
</div></header><div class="wrap">""")
    h.append("""<div class="note"><b>Cách đọc tài liệu này.</b> Đây là tài liệu <b>thiết kế schema</b>, không phải database đã tạo, không phải code migration.
Nhãn: <span class="tag t-ver">VERIFIED</span> đã đọc trực tiếp trong 59 quy trình / file đợt 1 · <span class="tag t-pro">PROPOSED</span> đề xuất mới, cần anh duyệt ·
<span class="tag t-ass">ASSUMPTION</span> giả định thiết kế · <span class="tag t-tbc">TO BE CONFIRMED</span> chưa kiểm chứng / chưa có quyết định ·
<span class="tag t-gia">GIẢ ĐỊNH</span> số liệu giả lập. Hình dạng dữ liệu bám đúng <code>10-mock-data.json</code> (mã EPC-01, W-0001, PTW-1042, CC-07, INC-040, NCR-118, CAPA-087, SW-014, MOC-009, DOC-001, REQ-001, DUP-001/002).
Mọi trạng thái dùng đúng từ vựng chuẩn file 06 §0.4; chỗ nào file 06 không định nghĩa trạng thái thì ghi rõ <span class="tag t-pro">PROPOSED</span>.</div>
<div class="toc"><b>Mục lục</b><ol>
<li><a href="#s1">Danh mục thực thể chuẩn (26 + 5 PROPOSED)</a></li>
<li><a href="#s2">Bảng trường từng thực thể</a></li>
<li><a href="#s3">Versioning + Audit Trail</a></li>
<li><a href="#s4">Dữ liệu TĨNH vs dữ liệu ĐỘNG</a></li>
<li><a href="#s5">ERD</a></li>
<li><a href="#s6">Ràng buộc toàn vẹn chính</a></li>
<li><a href="#s7">Mâu thuẫn phát hiện</a></li>
<li><a href="#s8">Quyết định cần anh chốt</a></li>
</ol></div>""")

    # §1 catalogue
    h.append("<h2 id=\"s1\">1. Danh mục thực thể chuẩn (26 từ file 07 + 5 PROPOSED)</h2>")
    h.append("<p>Danh mục 26 thực thể lấy đúng từ ma trận quyền file 07 §2.2 (đếm lại: Contractor, Contract, Prequalification, HSEPlan, SWMS, PTW, "
             "SIMOPSMeeting, InterfaceItem, CriticalControl, VerificationCheck, Audit, Incident, NCR, CAPA, DisciplinaryAction, StopWork, "
             "TrainingRecord, Worker, Equipment, Document, Requirement, Scorecard, MoC, Demobilization, User, AuditTrailEntry = <b>26</b>). "
             "Nhóm KPI ghi nhận còn thiếu thực thể cho KPI-L6 (khiếu nại) — <code>Complaint</code> được đưa vào dạng <b>PROPOSED</b>, chờ anh chốt có bổ sung không (file 09 §1 KPI-L6). "
             "Ngoài <code>Complaint</code>, nhóm kiến trúc đề xuất thêm 4 thực thể PROPOSED nữa — mỗi thực thể có lý do ghi rõ ở §1.1; nếu anh không duyệt thực thể nào thì bỏ thực thể đó khỏi schema, không ảnh hưởng 26 thực thể chuẩn.</p>")
    h.append("<h3>1.1. Thực thể PROPOSED bổ sung — lý do từng thực thể</h3><table>"
             "<tr><th>Thực thể</th><th>Lý do bổ sung (không có trong 26 chuẩn)</th><th>Căn cứ</th></tr>"
             "<tr><td><b>Complaint</b> ★</td><td>KPI-L6 (số khiếu nại cộng đồng + lao động, % đóng đúng hạn) không có thực thể nguồn để tính. File 09 §1 ghi rõ “đề xuất bổ sung vào danh mục thực thể — hiện chưa có trong danh sách chuẩn”.</td><td>File 09 §1 KPI-L6; NSRP-0973, NSRP-0990</td></tr>"
             "<tr><td><b>Delegation</b> ★</td><td>PF-02.5/PF-02.6 + file 07 §4.2: ủy quyền bằng văn bản (người, việc, thời hạn, giới hạn) phải được lưu có cấu trúc để hệ thống tự thu hồi khi hết hạn — 26 thực thể chuẩn không có nơi lưu ủy quyền.</td><td>FRS PF-02.5/PF-02.6; file 07 §4.2</td></tr>"
             "<tr><td><b>Notification</b> ★</td><td>Quy tắc cảnh báo R-01…R-05 cần lưu lịch sử gửi/nhận (ai nhận, khi nào, qua kênh nào, đã đọc chưa) để đối soát leo thang. AuditTrailEntry ghi <i>hành động</i>, không ghi <i>thông báo đã gửi</i> — cần bảng riêng.</td><td>FRS PF-05.5; file 09 §4</td></tr>"
             "<tr><td><b>DuplicateCase</b> ★</td><td>Kiểm soát trùng lặp D-1…D-4 cần lưu vụ trùng + quyết định chọn bản chính + lý do. Khớp đúng hình dạng <code>duplicateDetectionSample</code> trong mock (DUP-001, DUP-002).</td><td>File 09 §6; 10-mock-data.json</td></tr>"
             "<tr><td><b>KpiSnapshot</b> ★</td><td>File 09 §7.2: KPI phải tính lại được — mỗi giá trị KPI lưu kèm công thức, dữ liệu đầu vào (snapshot), thời gian tính, người tính/duyệt. Không có bảng này thì không chứng minh được “tính lại ra đúng số đã công bố”.</td><td>File 09 §7.2, §7.4</td></tr></table>")
    h.append("<p class=\"small\">★ = PROPOSED. Tất cả thực thể PROPOSED đều có viền vàng trong ERD (§5) và tiêu đề vàng trong §2.</p>")
    rows = []
    for e in E:
        prop = "★ PROPOSED" if e["name"] in ("Complaint", "Delegation", "Notification", "DuplicateCase", "KpiSnapshot") else "Chuẩn (file 07)"
        rows.append(f"<tr><td><b>{esc(e['name'])}</b></td><td><code>{esc(e['code'])}</code></td><td>{esc(e['mod'])}</td><td>{esc(e['grp'])}</td><td>{prop}</td><td>{esc(e['desc'][:110])}…</td></tr>")
    h.append("<table><tr><th>Thực thể</th><th>Mã</th><th>Phân hệ</th><th>Nhóm</th><th>Loại</th><th>Mô tả ngắn</th></tr>" + "".join(rows) + "</table>")
    h.append("<div class=\"note\"><b>Quy ước khóa chính.</b> Mọi thực thể có <code>id UUID</code> làm khóa chính nội bộ (ổn định suốt vòng đời, không đổi khi đổi tên/trạng thái — FRS PF-01.2) "
             "và <code>code</code> làm mã nghiệp vụ duy nhất, thân thiện với con người (EPC-01, NCR-118, PTW-1042… — khớp mock). "
             "Mã nghiệp vụ không bao giờ tái sử dụng sau khi bản ghi bị hủy/thay thế. "
             "<b>Song ngữ:</b> các trường tên/trạng thái hiển thị song ngữ Việt–Anh ở tầng ứng dụng (NFR-05); database lưu tiếng Việt làm chuẩn, trường <code>_en</code> lưu bản tiếng Anh khi có.</div>")

    # §2 entity tables
    h.append("<h2 id=\"s2\">2. Bảng trường từng thực thể</h2>")
    h.append("<p>Mỗi bảng gồm: tên trường · kiểu · khóa (PK = khóa chính, UK = duy nhất, FK = khóa ngoại) · bắt buộc (K) hay không (—) · mô tả · nguồn "
             "(VERIFIED từ quy trình nào / PROPOSED). <b>5 trường audit cuối mỗi bảng</b> áp dụng cho mọi thực thể (trừ <code>AuditTrailEntry</code> — xem §3: "
             "bản thân audit trail không có trường sửa/xóa vì không được sửa/xóa). Trạng thái trong mỗi bảng dùng đúng từ vựng chuẩn file 06 §0.4.</p>")
    for e in E:
        prop = e["name"] in ("Complaint", "Delegation", "Notification", "DuplicateCase", "KpiSnapshot")
        cls = "ent prop" if prop else "ent"
        star = " ★ PROPOSED" if prop else ""
        h.append(f"<div class=\"{cls}\"><h3>{esc(e['name'])}{star}<span class=\"code\">Mã: {esc(e['code'])} · Phân hệ {esc(e['mod'])} · Nhóm: {esc(e['grp'])}</span></h3><div class=\"body\">")
        h.append(f"<p>{esc(e['desc'])}</p><div class=\"states\"><b>Trạng thái (từ vựng chuẩn):</b> {esc(e['states'])}</div>")
        h.append(field_table(e))
        h.append("</div></div>")

    # §3 versioning
    h.append("""<h2 id="s3">3. Thiết kế versioning + audit trail</h2>
<h3>3.1. Phiên bản tài liệu (SWMS / HSE Plan / JSA / bridging document)</h3>
<ul>
<li><b>Một tài liệu = nhiều phiên bản.</b> Bảng <code>Document</code> lưu từng phiên bản (một dòng một phiên bản, trường <code>version</code> + <code>status</code>). <code>HSEPlan</code>/<code>SWMS</code> trỏ tới <code>document_id</code> của phiên bản đang hiệu lực.</li>
<li><b>Không sửa phiên bản bị từ chối.</b> SWMS bị từ chối → EPC nộp phiên bản mới (v2), phiên bản cũ giữ nguyên trạng thái <b>Từ chối</b> + lý do (file 06 §3.7 chuyển 7.4). Tương tự: MoC bị từ chối → tạo MoC mới, không sửa MoC cũ (file 06 §3.5 chuyển 5.4); verdict tiền kiểm <b>Không đạt</b> → nộp lại bằng bản tiền kiểm mới, không sửa verdict cũ (file 06 §3.1 chuyển 1.5).</li>
<li><b>Chỉ phiên bản hiệu lực mới được dùng làm căn cứ kiểm chứng</b> (FRS PF-07.2). Khi MoC được phê duyệt, HSE Plan/bridging chuyển sang <b>Cần cập nhật (MoC)</b> và MoC chỉ được ghi <b>Đã thực hiện</b> sau khi HSE Plan đã cập nhật phiên bản mới (file 06 §3.5 chuyển 5.5).</li>
<li><b>Chống thay file sau phê duyệt:</b> <code>Document.file_hash</code> (SHA-256) ghi lúc phê duyệt; file trong Object Storage bị thay mà hash đổi → hệ thống báo lệch và phiên bản đó mất hiệu lực cho tới khi rà soát lại (PROPOSED).</li>
<li><b>Trạng thái phiên bản:</b> Dự thảo / Đang rà soát / Đã phê duyệt / Từ chối / Hết hạn / Thay thế bởi phiên bản mới (FRS PF-07.2).</li>
</ul>
<h3>3.2. AuditTrailEntry — bất biến (chỉ append, không U/D)</h3>
<ul>
<li><b>Append-only:</b> mọi hành động tạo/sửa/phê duyệt/từ chối/xóa (nháp) / chuyển trạng thái / đăng nhập / xuất báo cáo đều sinh một dòng <code>AuditTrailEntry</code> mới. Không có UPDATE, không có DELETE trên bảng này — ở tầng database (trigger/revoke quyền) chứ không chỉ ở giao diện.</li>
<li><b>Khớp file 07 §2.2:</b> cột <code>AuditTrailEntry</code> trong ma trận quyền chỉ có <b>R</b> (xem) ở mọi vai trò — không có U/D ở bất kỳ cột nào, kể cả A1. EPC/NTP chỉ xem log của chính mình (R(own)).</li>
<li><b>Nội dung mỗi dòng:</b> ai (<code>actor_id</code>) · lúc nào (<code>acted_at</code>) · làm gì (<code>action</code>) · trên bản ghi nào (<code>entity_type</code> + <code>entity_id</code> + <code>entity_code</code>) · từ trạng thái nào sang trạng thái nào · giá trị trước/sau (JSON) · lý do · bằng chứng đính kèm.</li>
<li><b>Xóa bản ghi (D) — chỉ A1, chỉ bản ghi nháp/sai sót có ghi chú:</b> bản ghi đã phê duyệt / đã đóng / đã có AuditTrailEntry liên quan thì không được xóa — chỉ ghi chú hủy / thay thế bằng phiên bản mới (file 07 §2.3). Mọi lần D đều sinh AuditTrailEntry.</li>
<li><b>Sửa (U) chỉ trong trạng thái cho phép:</b> bản ghi ở trạng thái Đã phê duyệt / Đã đóng / Đã đóng hợp đồng thì không ai sửa trực tiếp — muốn sửa phải mở phiên bản mới / MoC / bút toán điều chỉnh (file 07 §2.3). EPC chỉ sửa PTW/SWMS/NCR của mình khi trạng thái còn mở; khi đã Chờ xác minh / Chờ phê duyệt thì EPC chỉ được xem.</li>
<li><b>Tách bạch phê duyệt và thực hiện:</b> người thực hiện khắc phục (EPC) không được phê duyệt đóng NCR/CAPA của chính mình; người phát hiện NCR không được đóng NCR đó một mình (file 07 §2.3).</li>
</ul>
<h3>3.3. Lưu bằng chứng (file đính kèm → object storage)</h3>
<table><tr><th>Hạng mục</th><th>Thiết kế</th></tr>
<tr><td><b>Nơi lưu file</b></td><td>Object Storage (file 04 §1 khối C). Database chỉ lưu <code>storage_path</code> + <code>file_hash</code> + metadata (loại, kích thước, người tải, thời gian). Không lưu file nhị phân trong database.</td></tr>
<tr><td><b>Metadata bắt buộc</b></td><td>Mã tài liệu · loại · phiên bản · nhà thầu liên quan · người tải · thời gian tải · hash SHA-256 · trạng thái phê duyệt · ngày hiệu lực / hết hạn (nếu có).</td></tr>
<tr><td><b>Gắn bằng chứng vào đúng bản ghi</b></td><td>Ảnh hiện trường, biên bản kiểm tra, biên bản họp, chứng chỉ, báo cáo đính kèm vào đúng bản ghi (kiểm tra, NCR, sự cố, đào tạo) qua <code>evidence_doc_id</code> / <code>Document</code> — và <b>không xóa được khi bản ghi đã đóng</b> (FRS PF-07.3).</td></tr>
<tr><td><b>Ảnh hiện trường</b></td><td>Chụp từ mobile tự ghi thời gian + vị trí nếu thiết bị cho phép (FRS PF-08.4); lưu kèm <code>offline_record_id</code> để truy vết bản ghi gốc khi đồng bộ.</td></tr>
<tr><td><b>Quyền xem file</b></td><td>Theo đúng quyền của bản ghi gắn với file (EPC chỉ tải file của chính mình; SEC chỉ tải file an ninh). Đường dẫn storage không đoán được (không liệt kê công khai).</td></tr></table>""")

    # §4 static vs dynamic
    h.append("""<h2 id="s4">4. Dữ liệu TĨNH vs dữ liệu ĐỘNG — bảng phân loại</h2>
<p>Nguyên tắc BRS Q4: dữ liệu tĩnh chỉ phù hợp cho <b>nội dung tham chiếu</b> (59 quy trình); <b>trạng thái vận hành</b> phải ở database động. Bảng dưới phân loại từng nhóm dữ liệu — nhóm nào ở đâu, ai sở hữu, đổi bằng cơ chế nào.</p>
<table><tr><th style="width:200px">Nhóm dữ liệu</th><th style="width:110px">Loại</th><th>Nơi lưu</th><th>Ai đổi / bằng cơ chế nào</th></tr>
<tr><td>59 quy trình NSRP (toàn văn, lưu đồ, biểu mẫu)</td><td><span class="tag t-ver">TĨNH</span></td><td>Site tĩnh — <code>content.json</code> → <code>index.html</code> (đã có)</td><td>Chỉ đổi qua quy trình soát xét tài liệu hiện có (P5). Đổi phiên bản quy trình → <code>Requirement.source_version</code> báo các yêu cầu liên quan “cần rà soát” (INT-06).</td></tr>
<tr><td>Sơ đồ tổ chức V4-A</td><td><span class="tag t-ver">TĨNH</span></td><td>Site tĩnh (đã có)</td><td>Chỉ đổi theo quyết định anh duyệt; phân quyền phải rà soát lại sau khi đổi (INT-02).</td></tr>
<tr><td>65 tài liệu đào tạo</td><td><span class="tag t-ver">TĨNH</span></td><td>Site tĩnh (đã có)</td><td>Chỉ đổi qua soát xét đào tạo; <code>TrainingRecord.course_doc_id</code> liên kết chỉ-đọc (INT-03).</td></tr>
<tr><td>Requirement Register — ngưỡng VERIFIED trích từ quy trình (VD: SWMS ≥7 ngày, HSSE Plan 30 ngày, 4h/5d/20d/60d, tỉ lệ 1:50)</td><td><span class="tag t-ver">TĨNH (nguồn) → ĐỘNG (bản ghi)</span></td><td>Bảng <code>Requirement</code> trong database động, trường <code>source_procedure</code> trỏ về quy trình tĩnh</td><td>Giá trị ngưỡng đổi → qua phê duyệt (A1) + ghi lịch sử thay đổi (FRS PF-07.4). Nguồn quy trình đổi phiên bản → yêu cầu báo “cần rà soát”.</td></tr>
<tr><td>Tiêu chí tiền kiểm mẫu + thang điểm (mẫu 423-01, 10 yếu tố IOGP 510) · thang điểm scorecard · bộ quy tắc sinh mạng (nếu Q7 duyệt)</td><td><span class="tag t-pro">TĨNH (mẫu) — PROPOSED</span></td><td>Bảng <code>Requirement</code> (trạng thái Đề xuất/Chờ phê duyệt) + <code>Prequalification.scoring_criteria_version</code></td><td>Chỉ A6 đề xuất, A1 phê duyệt (Q2). Chưa phê duyệt → chỉ nhập ở trạng thái PROPOSED, không dùng để chặn/loại (FRS FR-3.1).</td></tr>
<tr><td>Hồ sơ nhà thầu, hợp đồng, cây thầu phụ, trạng thái vòng đời / Stage-Gate</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Contractor</code>, <code>Contract</code></td><td>EPC cập nhật hồ sơ của mình qua Portal; thay đổi nhân sự chủ chốt đã phê duyệt phải qua MoC. Chủ đầu tư cập nhật trạng thái kiểm chứng/đánh giá.</td></tr>
<tr><td>SWMS / HSSE Plan / JSA — nộp, rà soát, phê duyệt, phiên bản</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>SWMS</code>, <code>HSEPlan</code>, <code>Document</code> (file trong Object Storage)</td><td>EPC nộp; đầu mối phê duyệt theo tham số <code>SWMS_APPROVER</code> (Q11). Phiên bản bị từ chối không sửa được.</td></tr>
<tr><td>PTW (trạng thái kiểm chứng), SIMOPS, giao diện, kiểm soát trọng yếu, kiểm tra 3 lớp</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>PTW</code>, <code>SIMOPSMeeting</code>, <code>InterfaceItem</code>, <code>CriticalControl</code>, <code>VerificationCheck</code>, <code>Audit</code></td><td>EPC nhập giấy phép/kế hoạch verification; B1/B2/B3/A4 nhập monitoring (mobile/offline); A6/TVĐL nhập audit.</td></tr>
<tr><td>Sự cố, NCR, CAPA, kỷ luật, dừng việc, khiếu nại, MoC, rút quân</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Incident</code>, <code>NCR</code>, <code>CAPA</code>, <code>DisciplinaryAction</code>, <code>StopWork</code>, <code>Complaint</code> ★, <code>MoC</code>, <code>Demobilization</code></td><td>EPC báo cáo/khắc phục; Ban HSSE điều tra/phân cấp/xác minh/đóng theo thẩm quyền (RACI file 07). Không xóa bản ghi vận hành — chỉ đóng/kết thúc trạng thái (PF-01.4).</td></tr>
<tr><td>Lao động, giờ làm việc, đào tạo/chứng chỉ, thiết bị</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Worker</code>, <code>TrainingRecord</code>, <code>Equipment</code></td><td>EPC nhập qua Portal (một lần); A9/A10 kiểm chứng theo mẫu; ma trận đào tạo tự cập nhật từ dữ liệu huy động.</td></tr>
<tr><td>KPI theo thời gian, scorecard tháng, snapshot tính toán</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Scorecard</code>, <code>KpiSnapshot</code> ★</td><td>Tính tự động từ dữ liệu gốc (KPI Engine); A6 chấm, A1 phê duyệt; lưu snapshot để tính lại được (file 09 §7).</td></tr>
<tr><td>Người dùng, phân quyền, ủy quyền, thông báo, vụ trùng lặp</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>User</code>, <code>Delegation</code> ★, <code>Notification</code> ★, <code>DuplicateCase</code> ★, <code>AuditTrailEntry</code></td><td>A1 tạo/xóa tài khoản + gán vai trò; A10 quản trị hằng ngày; ủy quyền hết hạn tự thu hồi.</td></tr>
</table>
<div class="warn"><b>Ranh giới này là bắt buộc, không phải khuyến nghị:</b> không nhóm dữ liệu ĐỘNG nào được lưu trong <code>content.json</code> (file tĩnh) làm nơi lưu vận hành (BRS §3.1.4, FRS PF-01.1).
Ngược lại, không nhóm dữ liệu TĨNH nào được sửa qua công cụ này — mọi sửa đổi nội dung 59 quy trình đều đi qua quy trình soát xét tài liệu hiện có (P5).</div>""")

    # §5 ERD
    h.append("<h2 id=\"s5\">5. ERD</h2>")
    h.append("<p>ERD dưới đây gồm toàn bộ 31 thực thể + quan hệ chính. Thực thể <b>PROPOSED có viền vàng + ★</b>. "
             "Mũi tên đi từ bảng con (chứa khóa ngoại) về bảng cha. Quan hệ n-n ghi rõ bảng trung gian trong §5.2. "
             "Sơ đồ này lược bớt nhãn dài để đọc được ở desktop — <b>bảng quan hệ §5.2 là chuẩn đầy đủ</b> khi có vênh nhau.</p>")
    h.append(f"<div class=\"fig wide\">{erd_svg()}<div class=\"figcap\">Hình 2 — ERD Contractor Command Center (31 thực thể). Nhóm màu theo lĩnh vực: Cốt lõi (navy) · Tài liệu &amp; yêu cầu (xanh) · Hiện trường (xanh lá) · Sự cố/NCR/CAPA (đỏ) · Con người &amp; thiết bị (vàng nâu) · Đánh giá &amp; đóng hợp đồng (tím) · Nền tảng (xám).</div></div>")
    h.append("<h3>5.1. Bảng trung gian (quan hệ n-n)</h3><table>"
             "<tr><th>Bảng trung gian</th><th>Nối</th><th>Quan hệ</th><th>Ghi chú</th></tr>"
             "<tr><td><code>ContractRequirement</code> <span class=\"tag t-pro\">PROPOSED</span></td><td>Contract ↔ Requirement</td><td>n-n</td><td>Yêu cầu nào áp cho hợp đồng nào (Requirement Register của hợp đồng — BRS §7.9, FRS FR-3.6). Một yêu cầu (VD: tỉ lệ 1:50) áp cho nhiều hợp đồng; một hợp đồng chịu nhiều yêu cầu. Lưu kèm trạng thái tuân thủ từng cặp.</td></tr>"
             "<tr><td><code>SIMOPSPTW</code> <span class=\"tag t-pro\">PROPOSED</span></td><td>SIMOPSMeeting ↔ PTW</td><td>n-n</td><td>Chương trình họp SIMOPS ngày gồm nhiều giấy phép; một giấy phép có thể được bàn ở nhiều buổi họp (theo dõi). Lưu quyết định làm/dời từng giấy phép trong buổi họp.</td></tr>"
             "<tr><td><code>ContractWorkerAssignment</code> <span class=\"tag t-pro\">PROPOSED</span></td><td>Contract ↔ Worker</td><td>n-n</td><td>Lao động được phân công vào gói thầu/khu vực nào, từ ngày nào tới ngày nào. Cần vì một Worker có thể đổi gói thầu trong vòng đời dự án; <code>Worker.contractor_id</code> chỉ nói nhà thầu trực tiếp quản lý hiện tại, không nói gói thầu.</td></tr>"
             "<tr><td><code>InterfaceContractor</code> — gộp trong <code>InterfaceItem</code></td><td>InterfaceItem ↔ Contractor</td><td>n-n (2 bên A/B)</td><td>Không cần bảng trung gian riêng: <code>InterfaceItem.contractor_a_id / contractor_b_id</code> đủ cho giao diện 2 bên. Giao diện 3 bên trở lên → tách thành nhiều mục InterfaceItem (ghi rõ trong mô tả).</td></tr>"
             "<tr><td><code>ContractorHierarchy</code> — không cần bảng riêng</td><td>Contractor ↔ Contractor</td><td>1-n tự tham chiếu</td><td>Cây thầu phụ qua <code>Contractor.parent_contractor_id</code> (đệ quy). Không cần bảng trung gian.</td></tr></table>")
    h.append("<div class=\"note\"><b>Vì sao 3 bảng trung gian là PROPOSED:</b> 26 thực thể chuẩn của file 07 không định nghĩa bảng trung gian. Ba bảng trên là cấu trúc kỹ thuật suy ra từ quan hệ n-n đã có trong BRS/FRS "
             "(yêu cầu áp cho hợp đồng, SIMOPS bàn nhiều giấy phép, lao động đổi gói thầu) — không phải thực thể nghiệp vụ mới, không thêm màn hình hay quyền mới. Nếu anh không duyệt thì quan hệ n-n tương ứng chỉ lưu dạng danh sách tham chiếu, không có bảng riêng.</div>")
    h.append("<h3>5.2. Bảng quan hệ đầy đủ (chuẩn — đọc cùng ERD)</h3>")
    rels = [
        ("Contractor 1 — n Contract", "Một nhà thầu có nhiều hợp đồng/gói thầu; một hợp đồng thuộc 1 nhà thầu.", "Contract.contractor_id → Contractor.id"),
        ("Contractor 1 — n Prequalification", "Một nhà thầu có nhiều bản tiền kiểm (mỗi gói 1 bản).", "Prequalification.contractor_id → Contractor.id"),
        ("Contractor 1 — n Worker", "Một nhà thầu quản lý nhiều lao động; một lao động tại 1 thời điểm thuộc 1 nhà thầu trực tiếp.", "Worker.contractor_id → Contractor.id"),
        ("Contractor 1 — n Equipment", "Một nhà thầu sở hữu nhiều thiết bị.", "Equipment.contractor_id → Contractor.id"),
        ("Contractor 1 — n Scorecard", "Một nhà thầu có 1 thẻ điểm/tháng (lưu lịch sử).", "Scorecard.contractor_id → Contractor.id"),
        ("Contractor 1 — n Demobilization", "Một nhà thầu rút quân theo từng hợp đồng.", "Demobilization.contractor_id → Contractor.id"),
        ("Contractor 1 — n Complaint ★", "Một nhà thầu liên quan nhiều khiếu nại (có thể NULL).", "Complaint.contractor_id → Contractor.id"),
        ("Contractor 1 — n Contractor (cây thầu phụ)", "Tự tham chiếu: EPC → NTP → NTP cấp dưới.", "Contractor.parent_contractor_id → Contractor.id"),
        ("Contract 1 — n HSEPlan", "Một hợp đồng có nhiều phiên bản HSSE Plan (chỉ 1 hiệu lực).", "HSEPlan.contract_id → Contract.id"),
        ("Contract 1 — n SWMS", "Một hợp đồng có nhiều SWMS.", "SWMS.contract_id → Contract.id"),
        ("Contract 1 — n PTW", "Một hợp đồng có nhiều giấy phép.", "PTW.contract_id → Contract.id"),
        ("Contract 1 — n MoC", "Một hợp đồng có nhiều MoC.", "MoC.contract_id → Contract.id"),
        ("Contract 1 — n Incident", "Một hợp đồng có nhiều sự cố.", "Incident — qua Contractor (gián tiếp qua contractor_id)"),
        ("Contract 1 — n StopWork", "Một hợp đồng có nhiều lệnh dừng.", "StopWork.contract_id → Contract.id"),
        ("Contract n — n Requirement", "Qua bảng trung gian ContractRequirement ★.", "ContractRequirement (PROPOSED)"),
        ("HSEPlan 1 — n SWMS", "SWMS phải phù hợp HSSE Plan của hợp đồng.", "SWMS.hse_plan_id → HSEPlan.id"),
        ("SWMS 1 — n PTW (khóa RC-01)", "PTW bắt buộc có SWMS đã phê duyệt (xem §6 RC-01).", "PTW.swms_id → SWMS.id"),
        ("PTW n — n SIMOPSMeeting", "Qua bảng trung gian SIMOPSPTW ★.", "SIMOPSPTW (PROPOSED)"),
        ("CriticalControl n — 1 Contractor", "Một biện pháp thuộc 1 nhà thầu; 1 nhà thầu có nhiều biện pháp.", "CriticalControl.contractor_id → Contractor.id"),
        ("CriticalControl 1 — n VerificationCheck", "Một biện pháp được kiểm chứng nhiều lần.", "VerificationCheck.critical_control_id → CriticalControl.id"),
        ("VerificationCheck n — 1 Contractor", "Một lần kiểm tra thuộc 1 nhà thầu.", "VerificationCheck.contractor_id → Contractor.id"),
        ("VerificationCheck 1 — n NCR", "Một phát hiện kiểm tra có thể sinh NCR.", "VerificationCheck.ncr_id → NCR.id"),
        ("Audit n — 1 Contractor", "Một audit thuộc 1 nhà thầu (NULL nếu audit hệ thống).", "Audit.contractor_id → Contractor.id"),
        ("Audit 1 — n NCR", "Một audit finding có thể sinh NCR.", "NCR.source_audit_id → Audit.id"),
        ("Incident 1 — n NCR", "Một sự cố có thể sinh NCR hệ thống (đóng riêng).", "NCR.source_incident_id → Incident.id"),
        ("Incident 1 — n CAPA", "Một sự cố sinh nhiều CAPA.", "CAPA.incident_id → Incident.id"),
        ("Incident 1 — n DisciplinaryAction", "Một sự cố có thể sinh hồ sơ kỷ luật (đóng riêng).", "DisciplinaryAction.incident_id → Incident.id"),
        ("Incident 1 — n StopWork", "Một sự cố có thể sinh lệnh dừng.", "StopWork.incident_id → Incident.id"),
        ("NCR 1 — n CAPA", "1 NCR → nhiều CAPA (file 06 §3.3).", "CAPA.ncr_id → NCR.id"),
        ("NCR n — 1 CriticalControl", "NCR liên quan 1 kiểm soát trọng yếu (nếu có).", "NCR.critical_control_id → CriticalControl.id"),
        ("Worker 1 — n TrainingRecord", "Một lao động có nhiều hồ sơ đào tạo/chứng chỉ.", "TrainingRecord.worker_id → Worker.id"),
        ("Worker 1 — n DisciplinaryAction", "Một lao động có nhiều hồ sơ kỷ luật (đếm lần vi phạm — quy tắc 3 lần).", "DisciplinaryAction.worker_id → Worker.id"),
        ("Worker 1 — n Incident", "Một lao động là người liên quan chính của nhiều sự cố.", "Incident.worker_id → Worker.id"),
        ("Contract n — n Worker", "Qua bảng trung gian ContractWorkerAssignment ★.", "ContractWorkerAssignment (PROPOSED)"),
        ("Document n — 1 Contractor", "Một tài liệu thuộc 1 nhà thầu (NULL nếu cấp dự án).", "Document.contractor_id → Contractor.id"),
        ("Scorecard n — 1 KpiSnapshot ★", "Thẻ điểm tháng trỏ snapshot KPI đầu vào của kỳ.", "Scorecard.kpi_snapshot_id → KpiSnapshot.id"),
        ("MoC n — 1 HSEPlan", "MoC cập nhật HSE Plan/bridging liên quan.", "MoC — qua HSEPlan.hse_plan_updated + Document"),
        ("User n — 1 Contractor", "Tài khoản EPC/NTP thuộc 1 nhà thầu; tài khoản Ban HSSE NULL.", "User.contractor_id → Contractor.id"),
        ("Delegation n — 1 User (×2)", "Ủy quyền: người ủy quyền + người được ủy quyền.", "Delegation.delegator_id / delegate_id → User.id"),
        ("Notification n — 1 User", "Thông báo gửi tới 1 người nhận.", "Notification.recipient_id → User.id"),
        ("DuplicateCase n — 1 Incident", "Vụ trùng sự cố (D-3) trỏ sự cố gốc.", "DuplicateCase.incident_id → Incident.id"),
        ("AuditTrailEntry n — 1 User", "Mọi log đều có actor.", "AuditTrailEntry.actor_id → User.id"),
        ("Mọi thực thể n — 1 User (audit)", "created_by / updated_by trỏ User (trừ AuditTrailEntry không có updated_by).", "created_by, updated_by → User.id"),
    ]
    h.append("<table><tr><th>Quan hệ</th><th>Nghĩa</th><th>Khóa ngoại</th></tr>" +
             "".join(f"<tr><td><b>{esc(a)}</b></td><td>{esc(b)}</td><td><code>{esc(c)}</code></td></tr>" for a, b, c in rels) + "</table>")

    # §6 constraints
    h.append("""<h2 id="s6">6. Ràng buộc toàn vẹn chính</h2>
<p>Các ràng buộc dưới đây thực thi ở <b>tầng database</b> (khóa ngoại, CHECK, trigger, UNIQUE) — không chỉ ở giao diện — để không thể lách bằng cách gọi API trực tiếp (NFR-02).</p>
<table><tr><th style="width:70px">Mã</th><th>Ràng buộc</th><th>Thực thi</th><th>Nguồn</th></tr>
<tr><td><b>RC-01</b></td><td><b>Không cho PTW ở trạng thái Đã cấp nếu SWMS chưa Đã phê duyệt.</b> PTW chỉ chuyển sang Đã cấp / Đang thực hiện khi <code>SWMS.status = 'Đã phê duyệt'</code> và phiên bản SWMS còn hiệu lực.</td><td>CHECK + trigger trước khi chuyển trạng thái PTW; API từ chối + ghi AuditTrailEntry. Kiểm thử: PTW-1050 (SWMS-EPC02-141 chưa phê duyệt) phải bị chặn.</td><td>File 06 §3.7; FRS FR-4.2; 10-mock-data.json</td></tr>
<tr><td><b>RC-02</b></td><td><b>Không xóa Contractor khi còn Contract đang thi công.</b> Xóa (D) chỉ A1, chỉ bản ghi nháp/sai sót có ghi chú; bản ghi đã phê duyệt/đã đóng không xóa được — chỉ ghi chú hủy / thay thế.</td><td>FK + trigger chặn DELETE khi tồn tại Contract có stage_gate_state ≠ Từ chối và lifecycle ≠ Đã đóng hợp đồng; mọi lần D sinh AuditTrailEntry.</td><td>File 07 §2.3; nhiệm vụ</td></tr>
<tr><td><b>RC-03</b></td><td><b>Không cho “cho phép làm việc” khi thiếu mục Stage-Gate bắt buộc.</b> <code>Contract.stage_gate_state</code> chỉ chuyển sang Đủ điều kiện khi R1–R14 đủ (bằng chứng đính kèm); 5 mục R1/R3/R6/R7/R12 không bao giờ được “Đạt có điều kiện”.</td><td>Rules Engine kiểm tra checklist trước khi chuyển trạng thái (file 04 §3.1); ngoại lệ chỉ bằng văn bản của A1 (BR-04).</td><td>File 06 §3.2; BRS BR-04</td></tr>
<tr><td><b>RC-04</b></td><td><b>Trùng lặp lao động / giờ / sự cố (D-1…D-4).</b> D-1: cùng <code>Worker.code</code> trong báo cáo giờ của 2 nhà thầu khác nhau cùng 1 tuần → đánh dấu nghi ngờ trùng. D-2: tổng giờ EPC ≈ tổng giờ NTP (chênh ≤ <code>DUNG_SAI_TRUNG_LAP_GIO</code> 8 giờ/người/tuần — PROPOSED) mà cả hai đều tính vào tổng → đánh dấu. D-3: cùng sự cố do cả EPC và NTP báo (khớp ngày + khu vực + người liên quan) → 1 <code>Incident.id</code> duy nhất. D-4: số lao động EPC báo &gt; số thẻ ID hiệu lực của EPC + NTP trực thuộc → cờ trùng/thừa.</td><td>UNIQUE (<code>Worker.code</code> + tuần) cho dòng giờ; trigger đối chiếu khi nhập giờ/sự cố; tạo <code>DuplicateCase</code> ★, giữ nguyên cả hai bản gốc, không tự xóa/không tự chọn; xử lý trong 7 ngày (PROPOSED) — quá hạn thì số liệu bị khóa khỏi dashboard tháng.</td><td>File 09 §6; 10-mock-data.json (DUP-001/DUP-002)</td></tr>
<tr><td><b>RC-05</b></td><td><b>Chặn cứng scorecard G-1/G-2/G-3.</b> G-1: tồn tại CriticalControl Mất hiệu lực → hạng tối đa C. G-2: có Incident FAT trong kỳ → hạng tối đa D. G-3: cờ Tạm đình chỉ đang hiệu lực → hạng tối đa C. Hạng sau chặn = MIN(hạng theo điểm, hạng tối đa).</td><td>Tính trong KPI Engine khi chốt <code>Scorecard</code> tháng; <code>hard_gate_applied</code> + <code>hard_gate_flag</code> bắt buộc ghi; cờ đỏ đi kèm mọi bản in/xuất — không được xuất scorecard bị chặn mà giấu cờ. Gỡ G-1 chỉ khi CriticalControl hiệu lực lại sau khi B1/B2/B3 xác minh + A6 xác nhận.</td><td>File 09 §3.3</td></tr>
<tr><td><b>RC-06</b></td><td><b>CAPA có đúng 1 nguồn chính.</b> <code>CAPA.source_type</code> ∈ {NCR, Incident, Audit} và đúng 1 trong 3 FK (<code>ncr_id</code>/<code>incident_id</code>/<code>audit_id</code>) được set — 2 FK còn lại NULL.</td><td>CHECK constraint trên bảng CAPA.</td><td>File 06 §3.3</td></tr>
<tr><td><b>RC-07</b></td><td><b>Một nhà thầu một kỳ chỉ có 1 thẻ điểm.</b> UNIQUE (<code>Scorecard.contractor_id</code>, <code>period_month</code>). Tổng trọng số scorecard phải = 100 (hệ thống từ chối lưu bộ trọng số có tổng ≠ 100).</td><td>UNIQUE + CHECK trên <code>weights_snapshot</code> (tổng trọng số = 100).</td><td>File 09 §3.2</td></tr>
<tr><td><b>RC-08</b></td><td><b>Không đóng NCR/CAPA bằng lời cam kết.</b> Chuyển sang Đóng bắt buộc có <code>verification_doc_id</code> (biên bản xác minh) + người xác minh khác người thực hiện khắc phục.</td><td>CHECK + trigger; người xác minh ≠ người thực hiện (so <code>updated_by</code> với EPC thực hiện).</td><td>File 06 §3.3; file 07 §2.3</td></tr>
<tr><td><b>RC-09</b></td><td><b>Không gỡ Stop Work sai thẩm quyền.</b> <code>StopWork.released_by_id</code> chỉ được là A1 hoặc A2 được A1 ủy quyền bằng văn bản (kiểm tra bảng <code>Delegation</code> ★ còn hiệu lực). EPC không tự gỡ lệnh dừng của CĐT.</td><td>Trigger kiểm tra vai trò + ủy quyền còn hiệu lực trước khi chuyển sang Đã gỡ.</td><td>File 06 §3.4; file 07 §1.6 dòng 6.14</td></tr>
<tr><td><b>RC-10</b></td><td><b>Ngưỡng chưa duyệt không chặn/phạt.</b> <code>Requirement.status</code> ∈ {Đề xuất, Chờ phê duyệt} → Rules Engine chỉ hiển thị kèm nhãn, không dùng để chặn Stage-Gate, không dùng để tính điểm loại nhà thầu.</td><td>Rules Engine chỉ đọc Requirement có status = Đang áp dụng khi chặn/phạt; kiểm thử: đổi ngưỡng trong Register → hành vi cảnh báo/chặn đổi theo (FRS PF-05.4).</td><td>FRS PF-05.4; BRS P4</td></tr>
<tr><td><b>RC-11</b></td><td><b>MoC chưa phê duyệt thì không thực hiện; HSE Plan chưa cập nhật thì MoC chưa đóng.</b> <code>MoC.status = 'Đã thực hiện'</code> bắt buộc <code>hse_plan_updated = TRUE</code>.</td><td>CHECK + trigger (file 06 §3.5 chuyển 5.5).</td><td>File 06 §3.5</td></tr>
<tr><td><b>RC-12</b></td><td><b>Induction 100% mới vào công trường.</b> <code>Worker.induction_completed = FALSE</code> → không được ghi nhận vào công trường (Stage-Gate R7 thiếu); chứng chỉ hết hạn → lao động đó không được làm công việc yêu cầu chứng chỉ đó.</td><td>Rules Engine kiểm tra R7 trong checklist huy động; <code>TrainingRecord.expiry_date</code> quá hạn → cờ đỏ + khóa mềm theo vai trò.</td><td>NSRP-0210 §2; file 09 KPI-D8/D9</td></tr>
<tr><td><b>RC-13</b></td><td><b>AuditTrailEntry bất biến.</b> Không UPDATE/DELETE trên bảng này ở tầng database (revoke quyền + trigger chặn). Mọi thay đổi số liệu (KPI, scorecard, NCR, PTW) đều sinh AuditTrailEntry mới ghi giá trị cũ → mới.</td><td>Quyền DB + trigger; kiểm thử AC-11: 100% hành động có log, 0 khả năng sửa/xóa log.</td><td>FRS PF-07.1; file 09 §7.1</td></tr>
<tr><td><b>RC-14</b></td><td><b>Không chốt tháng khi còn tồn đọng kiểm soát.</b> Không chốt <code>KpiSnapshot</code> khi còn: bản ghi “Nghi ngờ trùng” chưa xử lý; CriticalControl chưa xác minh trạng thái trong tháng; Incident chưa có trạng thái điều tra; NCR đến hạn chưa rõ trạng thái.</td><td>CHECK trong quy trình chốt tháng (KPI Engine); dashboard hiển thị “chưa chốt” khi thiếu 1 mục.</td><td>File 09 §7.4</td></tr>
<tr><td><b>RC-15</b></td><td><b>Bảo mật dữ liệu cá nhân (khóa trùng D-1).</b> Số CMND/hộ chiếu của lao động chỉ lưu dạng hash (<code>Worker.national_id_hash</code>) + ngày sinh — không lưu số giấy tờ gốc dạng text thường. Truy vấn trùng chạy trên hash, không hiển thị số gốc cho người dùng thường.</td><td>Thiết kế trường + kiểm tra quyền xem (chỉ A10/HR xem khi cần đối chiếu, có log).</td><td>PROPOSED — file 09 §6.1 (khóa trùng); quyết định lưu trữ cần anh chốt</td></tr>
</table>
<div class="note"><b>Quy tắc vàng của toàn bộ §6:</b> ràng buộc nào cũng phải có <b>người + thời gian + lý do + bằng chứng</b> khi bị vi phạm hoặc khi được ngoại lệ — ngoại lệ không bao giờ là “tạm cho qua rồi bổ sung sau” không có hạn (BRS BR-04).</div>""")

    # §7 contradictions (same M1-M8, condensed, cross-ref file 04)
    h.append("""<h2 id="s7">7. Mâu thuẫn phát hiện (giữa các file đợt 1)</h2>
<p>Ghi lại đúng như đã thấy — <b>không tự ý sửa file của nhóm khác</b>. Chi tiết đầy đủ + cách kiến trúc xử lý xem file 04 §8; dưới đây là phần ảnh hưởng trực tiếp tới schema.</p>
<table><tr><th style="width:60px">Mã</th><th>Mâu thuẫn</th><th>Ảnh hưởng tới schema</th></tr>
<tr><td><b>M1</b></td><td>Ai đóng NCR? File 06 §3.3 + file 07 §2.2: A4 đóng (ĐỀ XUẤT chờ Q3) · File 09 §5: A6 quyết đóng NCR Major · BRS §7.6: A6 (Major) / A2-A4 (Minor/Observation — PROPOSED).</td><td><code>NCR.closed_by</code> + <code>closed_by_role</code> lưu chung chung, không hard-code vai trò; tham số <code>NCR_CLOSER</code>. Cần anh chốt (Q3).</td></tr>
<tr><td><b>M2</b></td><td>Đầu mối phê duyệt SWMS: Area Construction Manager (0250 §8.3) vs IPMT (0004 §7); file 07 ghi theo P-2 (IPMT CRA).</td><td><code>SWMS.approver_param</code> + <code>approved_by</code> ghi rõ phương án đã dùng; cờ TO BE CONFIRMED. Cần anh chốt (Q11).</td></tr>
<tr><td><b>M3</b></td><td>Mốc sự cố 24h (0250 §10) vs 4h/5d/20d/60d (0120 §6).</td><td>Chỉ lưu 4 mốc 0120 trong <code>Incident</code> (reported_at, interim/final/capa_due); không tạo trường mốc 24h. Cần anh chốt (Q12).</td></tr>
<tr><td><b>M4</b></td><td>Mock dùng trạng thái ngoài từ vựng chuẩn: NTP-14 lifecycle “Tạm đình chỉ” (file 06: đây là cờ, không phải trạng thái) · CC-10 “Suy giảm” (không có trong FR-6.2) · Incident mock dùng trạng thái tự do.</td><td>Schema dùng đúng từ vựng chuẩn; “Suy giảm” là trạng thái PROPOSED bổ sung trong <code>CriticalControl</code>; “Tạm đình chỉ” là cờ <code>Contractor.suspended</code>. Dữ liệu mẫu cần chuẩn hóa lại trước khi dùng làm dữ liệu demo.</td></tr>
<tr><td><b>M5</b></td><td>NTP-27: tiền kiểm “Hết hạn” nhưng lifecycle “Đang thi công”.</td><td>Quy tắc bổ sung (PROPOSED): tiền kiểm hết hạn → cờ đỏ trên Passport + chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công. Cần anh chốt (Q2).</td></tr>
<tr><td><b>M6</b></td><td>Ai nhập giờ/sự cố? File 09 §5: “A10 R (nhập)” vs BRS P2 / FRS PF-01.3: EPC nhập dữ liệu gốc.</td><td>Tách <code>Incident.reported_by_id</code> (người báo cáo) và <code>entered_by_id</code> (người nhập hệ thống); luồng chính EPC nhập qua Portal.</td></tr>
<tr><td><b>M7</b></td><td>Thang hạng scorecard 2 bộ từ: file 06 (Xuất sắc/Đạt/Cần cải thiện/Không đạt) vs file 09 + mock (A/B/C/D + điểm số).</td><td><code>Scorecard</code> lưu cả <code>grade_letter</code> (A–D) và <code>grade_label</code>; ánh xạ là PROPOSED. Cần anh chốt (Q2).</td></tr>
<tr><td><b>M8</b></td><td>Số học baseline workload A6 không khớp (24 giờ liệt kê vs 27 giờ tổng — file 12 §2.2, chênh 3 giờ không giải thích được).</td><td>Không ảnh hưởng schema; ghi nhận làm caveat — không dùng con số này để tính quy mô hạ tầng.</td></tr>
</table>""")

    # §8 decisions
    h.append("""<h2 id="s8">8. Quyết định cần anh chốt</h2>
<table><tr><th style="width:70px">Mã</th><th>Quyết định</th><th>Đề xuất trong tài liệu này</th></tr>
<tr><td><b>Q-KT3a</b></td><td>Có bổ sung thực thể <code>Complaint</code> (PROPOSED) cho KPI-L6 không?</td><td>Bổ sung — vì không có thực thể thì KPI-L6 không tính được. Nếu không duyệt thì KPI-L6 chỉ theo dõi thủ công ngoài hệ thống (ghi rõ trong báo cáo).</td></tr>
<tr><td><b>Q-KT3b</b></td><td>Có bổ sung 4 thực thể PROPOSED còn lại (<code>Delegation</code>, <code>Notification</code>, <code>DuplicateCase</code>, <code>KpiSnapshot</code>) + 3 bảng trung gian PROPOSED không?</td><td>Bổ sung — lý do ở §1.1 và §5.1. Nếu không duyệt thực thể nào thì bỏ thực thể đó, không ảnh hưởng 26 thực thể chuẩn.</td></tr>
<tr><td><b>Q3</b></td><td>Ai đóng NCR (M1) — tham số <code>NCR_CLOSER</code>.</td><td>Chốt trước GĐ1 MVP; tới lúc đó schema chạy được với mọi phương án.</td></tr>
<tr><td><b>Q11</b></td><td>Đầu mối phê duyệt SWMS duy nhất (M2).</td><td>Thống nhất bằng văn bản; tới lúc đó chạy bằng tham số <code>SWMS_APPROVER</code>.</td></tr>
<tr><td><b>Q2/Q6</b></td><td>Bộ tiêu chí tiền kiểm + trọng số/ngưỡng scorecard + phân cấp NCR + tần suất audit.</td><td>Giữ giá trị mặc định PROPOSED trong <code>Requirement</code>; không dùng ngưỡng chưa duyệt để chặn/phạt (RC-10).</td></tr>
<tr><td><b>Q7</b></td><td>Bộ quy tắc sinh mạng tối thiểu — có làm không?</td><td>Nếu duyệt thì thêm danh mục quy tắc vào <code>CriticalControl</code>; nếu không thì PH6 chạy với danh mục hiện tại.</td></tr>
<tr><td><b>Q-KT5</b></td><td><b>Mới (nhóm kiến trúc):</b> Trạng thái <code>CriticalControl</code> “Suy giảm” (M4) — giữ làm trạng thái riêng hay gộp vào “Hiệu lực” kèm cờ theo dõi? Trạng thái của <code>SIMOPSMeeting</code>, <code>InterfaceItem</code>, <code>Audit</code>, <code>TrainingRecord</code>, <code>Equipment</code>, <code>Demobilization</code>, <code>User</code> (file 06 không định nghĩa — đang để PROPOSED) — có chốt các trạng thái này không?</td><td>Giữ các trạng thái PROPOSED trong §2; chốt cùng Q2/Q6 khi duyệt workflow.</td></tr>
<tr><td><b>Q-KT6</b></td><td><b>Mới (nhóm kiến trúc):</b> Lưu số CMND/hộ chiếu lao động dạng hash (RC-15) — có chấp nhận không lưu số gốc dạng text thường không? Ai được xem số gốc khi cần đối chiếu?</td><td>Chấp nhận hash + log truy cập; chỉ A10/HR xem khi cần đối chiếu có ghi chú.</td></tr>
<tr><td><b>Q-KT7</b></td><td><b>Mới (nhóm kiến trúc):</b> Quy tắc tiền kiểm hết hạn khi đang thi công (M5) — chặn huy động mới + chặn mời thầu tiếp, hay chỉ cảnh báo?</td><td>Chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công.</td></tr>
</table>
<div class="note"><b>Tài liệu đi kèm:</b> <code>04-kien-truc-he-thong.html</code> (kiến trúc tổng thể, phương án backend khuyến nghị A, lộ trình GĐ0–GĐ3).
<b>Đầu vào đã dùng:</b> 01-brs.md · 02-frs.md · 06-workflow-state-machine.md · 07-raci-role-permission-matrix.md · 09-kpi-scorecard-canh-bao.md · 10-mock-data.json · 12-phan-tich-workload.md.
<b>Không viết code app, không sửa site, không đẩy git</b> — theo đúng phạm vi nhiệm vụ.</div>
<footer>
05 — Database Schema &amp; ERD · Contractor Command Center · LNG Nghi Sơn · DRAFT — CHỜ ANH DUYỆT · 11/12/2026 · Nhóm Kiến trúc &amp; Dữ liệu.<br>
31 thực thể (26 chuẩn file 07 + 5 PROPOSED). Mọi số liệu quy mô đều là GIẢ ĐỊNH. Mọi ngưỡng chưa duyệt đều là tham số PROPOSED.
</footer>
</div>
</body>
</html>""")
    return "".join(h)

if __name__ == "__main__":
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(build())
    print("wrote", OUT, "entities:", len(E))
