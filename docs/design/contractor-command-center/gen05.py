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
    "Nhà thầu — PHÁP NHÂN (công ty/tổ chức), không phải một hợp đồng. Một pháp nhân có một hồ sơ 360° duy nhất; mọi quan hệ làm việc (gói thầu, phạm vi, khu vực, Mode, vòng đời, trạng thái phê duyệt) nằm ở Contract và ContractRelationship — V1.1 (P0-01) XÓA mô hình cũ 'một nhà thầu = một vòng đời + một cây parent_contractor_id' (xem §7 M9, §9). Cùng một pháp nhân có thể giữ nhiều hợp đồng và làm thầu phụ cho nhiều EPC.",
    "Không có vòng đời riêng. Cờ cấp pháp nhân: Do Not Use (khóa khỏi danh sách mời thầu cho tới khi gỡ bằng văn bản cùng cấp đã quyết — file 09 §3.4). Vòng đời theo từng hợp đồng xem Contract.lifecycle_state.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ, ổn định suốt vòng đời, không đổi khi đổi tên/trạng thái (PF-01.2).", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã nghiệp vụ ổn định: EPC-01…EPC-05, NTP-01…NTP-40 (khớp mock).", "VERIFIED — 10-mock-data.json"),
     ("name", "VARCHAR(255)", "", "K", "Tên nhà thầu (tiếng Việt).", "VERIFIED — 10-mock-data.json"),
     ("name_en", "VARCHAR(255)", "", "—", "Tên tiếng Anh (song ngữ — BRS Q8).", "VERIFIED — FRS NFR-05"),
     ("type", "ENUM", "", "K", "EPC / NTP / Nhà cung cấp dịch vụ (Mode 3 mua hàng/hàng hóa).", "VERIFIED — BRS §6 PH2"),
     ("legal_status", "ENUM", "", "—", "Trạng thái pháp lý của pháp nhân: Đang hoạt động / Giải thể / Sáp nhập — PROPOSED (V1.1), chỉ để ghi chú, không phải vòng đời dự án.", "PROPOSED — V1.1"),
     ("do_not_use", "BOOLEAN", "", "K", "Cờ Do Not Use cấp pháp nhân (mặc định FALSE). Khóa khỏi danh sách mời thầu cho tới khi gỡ bằng văn bản cùng cấp đã quyết.", "VERIFIED — file 09 §3.4"),
     ("contact_name", "VARCHAR(120)", "", "K", "Người liên hệ chính của nhà thầu.", "VERIFIED — FRS FR-2.1"),
     ("contact_email", "VARCHAR(255)", "", "K", "Email liên hệ (kênh thông báo PF-03.5).", "VERIFIED — FRS PF-03.5"),
     ("contact_phone", "VARCHAR(30)", "", "—", "Điện thoại liên hệ.", "PROPOSED"),
     ("hse_manager_name", "VARCHAR(120)", "", "—", "HSSE Manager của nhà thầu (nhân sự chủ chốt — thay đổi phải qua MoC, NSRP-0250 Phụ lục 2).", "VERIFIED — NSRP-0250 Phụ lục 2")])

ent("Contract", "CON", "PH2/PH4", "Cốt lõi",
    "Hợp đồng / gói thầu của một nhà thầu. Mỗi hợp đồng có MỘT vòng đời riêng (lifecycle_state) và MỘT Stage-Gate huy động duy nhất (file 06 §3.2) và tổng giờ làm việc để tính TRIR/LTIR. V1.1 (P0-01): vòng đời theo từng hợp đồng — cùng một pháp nhân có thể đồng thời có hợp đồng Đang thi công và hợp đồng Đã đóng hợp đồng; trạng thái 'Tiền kiểm'/'Đã phê duyệt tiền kiểm' KHÔNG còn là trạng thái vòng đời — tiền kiểm là verdict của Prequalification, xem §7 M9.",
    "Vòng đời hợp đồng: Đã trao thầu → Đang huy động → Đang thi công → Đang rút quân → Đã đóng hợp đồng; Tạm đình chỉ (từ Đang huy động/Đang thi công, quay lại trạng thái trước khi gỡ — xem lifecycle_state_before_suspension). Stage-Gate: Chưa đủ điều kiện / Đủ điều kiện / Đạt có điều kiện / Từ chối (file 06 §0.4).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã hợp đồng (VD: HĐ-EPC-02-2026).", "PROPOSED"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu giữ hợp đồng.", "VERIFIED — FRS FR-2.1"),
     ("package", "VARCHAR(20)", "", "K", "Gói thầu EPC-01…EPC-05.", "VERIFIED — 10-mock-data.json"),
     ("scope", "TEXT", "", "K", "Phạm vi công việc theo hợp đồng (giới hạn trách nhiệm giữa các nhà thầu).", "VERIFIED — BRS §7.2"),
     ("mode", "ENUM", "", "K", "Mode 1 / 2 / 3 MẶC ĐỊNH của hợp đồng (Q1 — OWNER DECISION V1.1: Mode 2 mặc định đề xuất cho EPC thi công; mỗi hợp đồng có quyết định Mode riêng). Mode theo từng địa điểm/phạm vi trong cùng hợp đồng ghi ở bảng ContractMode (wave 2) và thắng Mode mặc định này trong phạm vi đó; WorkPackage.contract_mode_id trỏ dòng ContractMode áp dụng.", "VERIFIED — BRS §3.1; Q1 OWNER DECISION V1.1"),
     ("zone", "ENUM", "", "K", "Khu vực chính của hợp đồng: Z1 / Z2 / Z3 / Z4 / Z5. (V1.1: zone chuyển từ Contractor sang Contract — cùng một pháp nhân có thể làm ở nhiều khu vực theo các hợp đồng khác nhau.)", "VERIFIED — 10-mock-data.json"),
     ("lifecycle_state", "ENUM", "", "K", "Trạng thái vòng đời THEO TỪNG HỢP ĐỒNG (xem cột Trạng thái). Chỉ 1 trạng thái tại 1 thời điểm cho mỗi hợp đồng.", "VERIFIED — file 06 §0.4 (từ vựng vòng đời, nay áp theo hợp đồng)"),
     ("lifecycle_state_before_suspension", "ENUM", "", "—", "Trạng thái vòng đời trước khi bị Tạm đình chỉ (để quay lại đúng trạng thái khi gỡ đình chỉ; NULL nếu chưa từng bị đình chỉ).", "PROPOSED — V1.1"),
     ("non_subcontractable_scope", "TEXT", "", "—", "Phần dịch vụ KHÔNG được thầu phụ theo điều khoản hợp đồng (IOGP 423 GĐ2/GĐ3 — VERIFIED nguyên tắc; nội dung từng hợp đồng chờ đối chiếu CR-GR-HSE-501).", "VERIFIED — GĐ0 §5.2 (G9)"),
     ("headcount_peak", "INT", "", "—", "Quân số cao điểm triển khai theo hợp đồng này (GIẢ ĐỊNH trong mock: HĐ-EPC-02-2026 = 560). Tổng toàn dự án = tổng qua các hợp đồng (mock T18: 3.000).", "GIẢ ĐỊNH — 10-mock-data.json"),
     ("stage_gate_state", "ENUM", "", "K", "Trạng thái Stage-Gate huy động (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("gate_approver_param", "VARCHAR(60)", "", "K", "Tham số GATE_APPROVER đang áp dụng (Q3 P-A sửa đổi — OWNER DECISION V1.1: A2 xác nhận readiness thông thường trong phạm vi ủy quyền; A1 quyết Đạt có điều kiện, chỉ với tồn tại không trọng yếu được xử lý sau).", "VERIFIED — file 06 §3.2"),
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
    "Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực (Q-KT5 — OWNER DECISION V1.1). “Suy giảm” chỉ khi tiêu chí hiệu lực tối thiểu vẫn đáp ứng + có bằng chứng; không đáp ứng tiêu chí bắt buộc → Mất hiệu lực + kiểm soát/dừng phạm vi bị ảnh hưởng.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã kiểm soát (VD: CC-07 — mock).", "VERIFIED — 10-mock-data.json"),
     ("risk_name", "VARCHAR(255)", "", "K", "Rủi ro trọng yếu mà biện pháp này kiểm soát (VD: BOG, rollover, làm việc trên cao).", "VERIFIED — BRS §6 PH6"),
     ("name", "VARCHAR(255)", "", "K", "Tên biện pháp (VD: Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu chịu trách nhiệm biện pháp.", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng áp dụng biện pháp (NULL nếu biện pháp cấp pháp nhân chung nhiều hợp đồng). V1.1: để chấm scorecard theo hợp đồng theo thiết kế 4 đầu ra — quy tắc quy trách nhiệm do file 09 §3.3.", "PROPOSED — V1.1"),
     ("zone", "ENUM", "", "K", "Khu vực áp dụng.", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái hiệu lực (xem cột Trạng thái). Mất hiệu lực → cảnh báo ngay A3 + trưởng khu + A2 (FR-6.2) + dừng việc phạm vi bị ảnh hưởng + Operating Eligibility → Tạm dừng có điều kiện (file 09 §3.3; cơ chế khóa hạng G-1 đã xóa ở V1.1).", "VERIFIED — FRS FR-6.2"),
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
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng được kiểm tra (NULL nếu kiểm tra cấp pháp nhân chung). V1.1: để chấm scorecard theo hợp đồng — quy tắc quy trách nhiệm do file 09.", "PROPOSED — V1.1"),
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
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng được audit (NULL nếu audit hệ thống chung). V1.1.", "PROPOSED — V1.1"),
     ("auditor_id", "UUID · FK → User.id", "FK", "K", "Người thực hiện audit trong Ban (A6 điều phối; A3 làm cross-audit quy trình PTW; TVĐL làm audit độc lập).", "VERIFIED — file 07 §1.6 dòng 6.36"),
     ("external_auditor", "VARCHAR(255)", "", "—", "Tư vấn audit độc lập (TVĐL) khi thuê ngoài.", "VERIFIED — FRS FR-7.5"),
     ("planned_date", "DATE", "", "K", "Ngày audit theo kế hoạch.", "VERIFIED — FRS FR-7.5"),
     ("status", "ENUM", "", "K", "Trạng thái audit (xem cột Trạng thái).", "PROPOSED"),
     ("report_doc_id", "UUID · FK → Document.id", "FK", "—", "Báo cáo audit + finding.", "VERIFIED — FRS FR-7.5"),
     ("finding_count", "INT", "", "—", "Số finding (phát hiện) của audit.", "VERIFIED — file 09 §2 KPI-D7"),
     ("finding_closed_on_time_pct", "DECIMAL(5,2)", "", "—", "Tỷ lệ finding đóng đúng hạn (KPI-D7; ngưỡng 90% — PROPOSED).", "PROPOSED — file 09 §2 KPI-D7")])

ent("Incident", "INC", "PH8", "Sự cố / NCR / CAPA",
    "Sự cố / suýt xảy ra (near miss). Mốc VERIFIED NSRP-0120 §6: thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / hành động khắc phục 60 ngày. Q12 (OWNER DECISION V1.1): thông báo ngay theo kênh khẩn cấp; mốc 4 giờ cho thông báo ban đầu bằng văn bản với sự cố lớn/tiềm năng cao (tham số demo); 24 giờ cho báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5 ngày/20 ngày/60 ngày tham chiếu NSRP-0120, cần xác nhận trước vận hành. Tách bạch với NCR hệ thống và kỷ luật hành vi (BRS BR-07).",
    "Đã báo cáo / Đang điều tra / Chờ hành động khắc phục / Đã đóng / Quá hạn (file 06 §0.4, §3.9).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã sự cố (VD: INC-040 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu trực tiếp quản lý người bị nạn / khu vực xảy ra (quy tắc chọn bản chính khi trùng — file 09 §6.2).", "VERIFIED — file 09 §6.2"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng xảy ra sự cố (NULL nếu chưa xác định được hợp đồng). V1.1: để tính TRIR/LTIR và chấm scorecard theo hợp đồng — quy tắc quy trách nhiệm do file 09.", "PROPOSED — V1.1"),
     ("zone", "ENUM", "", "K", "Khu vực xảy ra.", "VERIFIED — 10-mock-data.json"),
     ("type", "ENUM", "", "K", "FAT / LTI / MTC / RWDC / FirstAid / NearMiss (phân loại OSHA — NSRP-0001 §12.2).", "VERIFIED — NSRP-0001 §12.2"),
     ("category", "ENUM", "", "—", "Phân loại: Traffic / HSE / Môi trường / An ninh / Khác.", "VERIFIED — file 09 §1 KPI-L5"),
     ("potential", "ENUM", "", "—", "Tiềm năng (cho NearMiss): Cao / Trung bình / Thấp.", "VERIFIED — file 09 §2 KPI-D5"),
     ("description", "TEXT", "", "K", "Mô tả sự kiện.", "VERIFIED — 10-mock-data.json"),
     ("occurred_at", "TIMESTAMP", "", "K", "Thời gian xảy ra.", "VERIFIED — 10-mock-data.json"),
     ("reported_at", "TIMESTAMP", "", "K", "Thời gian báo cáo (mốc 4 giờ cho sự cố lớn/tiềm năng cao — Q12, tham số demo).", "VERIFIED — NSRP-0120 §6"),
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
    "Mở / Đang khắc phục / Chờ xác minh / Đóng / Quá hạn (file 06 §0.4, §3.3). Mức: Major / Minor / Observation — Q6 (OWNER DECISION V1.1): phân loại Major/Minor/Observation; nguy hiểm trực tiếp xử lý bằng Stop Work, không chờ phân loại NCR.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã NCR (VD: NCR-118 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu bị mở NCR.", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng liên quan (NULL nếu NCR cấp hệ thống chung). V1.1: để chấm scorecard theo hợp đồng — quy tắc quy trách nhiệm do file 09.", "PROPOSED — V1.1"),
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
    "Lao động trên công trường. Mã Worker duy nhất toàn dự án (không cấp lại mã mới khi đổi nhà thầu) — khóa chống trùng lặp D-1 (file 09 §6.1). Giờ làm việc theo tuần/hợp đồng ghi ở WorkHoursRecord (V1.1) — không còn trường hours_worked_week trên Worker; phân công theo hợp đồng/ca/công tác ghi ở WorkerAssignment.",
    "Không có state machine riêng — trạng thái suy ra: Đã induction / Chưa induction; Nhân sự mới <6 tháng (cờ riêng — G10); Chứng chỉ còn hiệu lực / hết hạn (từ TrainingRecord).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã lao động duy nhất toàn dự án (VD: W-0001 — mock). Không cấp lại khi đổi nhà thầu.", "VERIFIED — file 09 §6.3"),
     ("full_name", "VARCHAR(120)", "", "K", "Họ tên (trong mock: tên GIẢ ĐỊNH + ghi chú).", "GIẢ ĐỊNH — 10-mock-data.json"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu trực tiếp quản lý người này trong tuần hiện tại (quy tắc chọn bản chính khi trùng giờ — file 09 §6.2).", "VERIFIED — file 09 §6.2"),
     ("zone", "ENUM", "", "K", "Khu vực làm việc.", "VERIFIED — 10-mock-data.json"),
     ("job_role", "VARCHAR(120)", "", "K", "Vai trò nghề (thợ hàn, thợ cẩu, thợ lặn, sơ cứu viên…).", "VERIFIED — 10-mock-data.json"),
     ("national_id_hmac", "VARCHAR(128)", "", "K", "HMAC số CMND/hộ chiếu + ngày sinh (khóa trùng D-1 — HMAC có khóa bí mật ở backend, Q-KT6 OWNER DECISION V1.1; không lưu số giấy tờ gốc theo mặc định; HMAC không được coi là ẩn danh; xem ghi chú bảo mật §6).", "VERIFIED — file 09 §6.1"),
     ("date_of_birth", "DATE", "", "K", "Ngày sinh (phần của khóa trùng D-1).", "VERIFIED — file 09 §6.1"),
     ("induction_completed", "BOOLEAN", "", "K", "Đã induction chưa (100% mới được vào công trường — KPI-D8).", "VERIFIED — NSRP-0210 §2"),
     ("induction_date", "DATE", "", "—", "Ngày induction.", "VERIFIED — 10-mock-data.json"),
     ("is_new_under_6m", "BOOLEAN", "", "K", "Nhân sự mới <6 tháng (cờ G10 — cần kế hoạch hỗ trợ HSE: induction, kèm cặp, giám sát).", "VERIFIED — BRS BR-12")])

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
    "Thẻ điểm nhà thầu theo tháng (lưu lịch sử để dùng cho lần thầu sau — IOGP 423 GĐ8). V1.1 (wave 2 — theo file 09 §3.3): BỐN ĐẦU RA RIÊNG BIỆT, không còn một hạng duy nhất quyết mọi việc và KHÔNG còn cơ chế khóa hạng G-1/G-2/G-3 (đã xóa — xem chú thích lịch sử ở RC-05). (1) Performance Rating: điểm tổng 0–100 từ 5 nhóm band điểm (file 09 §3.2) → hạng A/B/C/D; (2) Critical Control Status: số CC theo từng trạng thái 6 trạng thái (file 09 §3.5); (3) Operating Eligibility: Được phép làm việc / Tạm dừng có điều kiện / Tạm đình chỉ toàn bộ / Không được xét thầu mới; (4) Contractual Status: Bình thường / Yêu cầu HSEIP / Đề xuất Do Not Use / Do Not Use. TRIR/LTIR hiển thị riêng cùng mẫu số giờ, không chấm vào hạng. V1.1 (P0-01): CHẤM THEO HỢP ĐỒNG TRƯỚC (contract_id), rồi tổng hợp cấp pháp nhân (aggregation_level = Pháp nhân) — quy tắc tổng hợp do file 09 §3.8 quy định.",
    "Performance Rating A / B / C / D (Xuất sắc / Đạt / Cần cải thiện / Không đạt — file 09 §3.4) + Critical Control Status (6 trạng thái, file 09 §3.5) + Operating Eligibility (Được phép làm việc / Tạm dừng có điều kiện / Tạm đình chỉ toàn bộ / Không được xét thầu mới) + Contractual Status (Bình thường / Yêu cầu HSEIP / Đề xuất Do Not Use / Do Not Use) — file 09 §3.3.",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu được chấm.", "VERIFIED — FRS FR-11.x"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "—", "Hợp đồng được chấm (NULL = thẻ điểm tổng hợp cấp pháp nhân). Một nhà thầu một kỳ có nhiều thẻ điểm hợp đồng + 1 thẻ điểm pháp nhân tổng hợp.", "VERIFIED — V1.1 P0-01 (mô hình); quy tắc tính do file 09"),
     ("aggregation_level", "ENUM", "", "K", "Cấp chấm: Hợp đồng / Pháp nhân.", "VERIFIED — V1.1 P0-01"),
     ("source_contract_scorecard_ids", "JSONB", "", "—", "Danh sách ID các thẻ điểm hợp đồng đã tổng hợp thành thẻ điểm pháp nhân này (NULL nếu aggregation_level = Hợp đồng). Quy tắc tổng hợp do file 09 quy định.", "PROPOSED — V1.1"),
     ("period_month", "VARCHAR(7)", "", "K", "Kỳ chấm (VD: 2026-12). Một nhà thầu một kỳ chỉ có 1 thẻ điểm CẤP PHÁP NHÂN (UK theo contractor + kỳ khi contract_id NULL); thẻ điểm hợp đồng UK theo (contractor + contract + kỳ) — xem RC-07.", "VERIFIED — file 09 §3.1"),
     ("score_cc_performance", "DECIMAL(5,2)", "", "K", "Điểm nhóm 1 — Critical Control Performance 0–100 (M11: nhóm (b) Critical Control Performance 30% → trường này; file 09 §3.2). Ngoại lệ band: có CC Mất hiệu lực → 0đ; chỉ Suy giảm → tối đa 50đ.", "VERIFIED — file 09 §3.2"),
     ("score_assurance", "DECIMAL(5,2)", "", "K", "Điểm nhóm 2 — Verification, Monitoring & Assurance 0–100 (M11: nhóm (b) Verification, Monitoring & Assurance 25% → trường này; file 09 §3.2).", "VERIFIED — file 09 §3.2"),
     ("score_cow", "DECIMAL(5,2)", "", "K", "Điểm nhóm 3 — Control of Work & SIMOPS 0–100 (M11: nhóm (b) Control of Work & SIMOPS 15% → trường này; file 09 §3.2).", "VERIFIED — file 09 §3.2"),
     ("score_corrective_action", "DECIMAL(5,2)", "", "K", "Điểm nhóm 4 — NCR/CAPA & Corrective Action Effectiveness 0–100 (M11: nhóm (b) NCR/CAPA & Corrective Action Effectiveness 15% → trường này; file 09 §3.2).", "VERIFIED — file 09 §3.2"),
     ("score_competency", "DECIMAL(5,2)", "", "K", "Điểm nhóm 5 — Competency, Training & Contractual Compliance 0–100 (M11: nhóm (b) Competency, Training & Contractual Compliance 15% → trường này; file 09 §3.2).", "VERIFIED — file 09 §3.2"),
     ("weights_snapshot", "JSONB", "", "K", "Bộ trọng số đã dùng — (b) OWNER DECISION V1.1 (trọng số DEMO PARAMETER: Critical Control Performance 30% / Verification, Monitoring & Assurance 25% / Control of Work & SIMOPS 15% / NCR-CAPA 15% / Competency, Training & Contractual Compliance 15%; tổng phải = 100). Lưu snapshot để tính lại được. ÁNH XẠ M11 (file 09 §3.2): Critical Control Performance 30% → score_cc_performance; Verification, Monitoring & Assurance 25% → score_assurance; Control of Work & SIMOPS 15% → score_cow; NCR/CAPA & Corrective Action Effectiveness 15% → score_corrective_action; Competency, Training & Contractual Compliance 15% → score_competency. Các trường điểm cũ (score_lagging/score_leading/score_compliance/score_training) đã xóa ở wave 2.", "VERIFIED — file 09 §3.2, §7"),
     ("total_score", "DECIMAL(5,2)", "", "K", "Điểm tổng Performance Rating = Σ(điểm band nhóm × trọng số)/Σ(trọng số các nhóm có dữ liệu) — chuẩn hóa khi có nhóm N/A (file 09 §3.2). NULL khi ≥2 nhóm N/A (không công bố hạng kỳ đó).", "VERIFIED — file 09 §3.2"),
     ("grade_letter", "VARCHAR(1)", "", "K", "Hạng theo điểm: A / B / C / D (ngưỡng 90/75/60 — PROPOSED).", "PROPOSED — file 09 §3.4"),
     ("grade_label", "VARCHAR(30)", "", "K", "Hạng hiển thị: Xuất sắc / Đạt / Cần cải thiện / Không đạt (ánh xạ PROPOSED, xem M7).", "PROPOSED — xem M7"),
     ("critical_control_status", "JSONB", "", "K", "Đầu ra 2 — Critical Control Status: số CC theo từng trạng thái 6 trạng thái (Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực) + danh sách CC không hiệu lực kèm phạm vi (file 09 §3.3, §3.5).", "VERIFIED — file 09 §3.3"),
     ("operating_eligibility", "ENUM", "", "K", "Đầu ra 3 — Operating Eligibility: Được phép làm việc / Tạm dừng có điều kiện / Tạm đình chỉ toàn bộ / Không được xét thầu mới (file 09 §3.3).", "VERIFIED — file 09 §3.3"),
     ("operating_eligibility_scope", "VARCHAR(255)", "", "—", "Phạm vi của Tạm dừng có điều kiện (VD: điện tạm Z2 — SW-014; hàn cắt Z3).", "VERIFIED — file 09 §3.3"),
     ("contractual_status", "ENUM", "", "K", "Đầu ra 4 — Contractual Status: Bình thường / Yêu cầu HSEIP / Đề xuất Do Not Use / Do Not Use (file 09 §3.3, §3.4).", "VERIFIED — file 09 §3.3"),
     ("contractual_note", "TEXT", "", "—", "Ghi chú chế tài (VD: Yêu cầu HSEIP vì hạng C 1 kỳ; Do Not Use — gỡ chỉ bằng quyết định văn bản của cùng cấp đã quyết).", "VERIFIED — file 09 §3.4"),
     ("trir", "DECIMAL(6,4)", "", "—", "TRIR hiển thị riêng cùng mẫu số giờ (file 09 §3.6) — KHÔNG chấm vào hạng Performance Rating.", "VERIFIED — file 09 §3.6"),
     ("ltir", "DECIMAL(6,4)", "", "—", "LTIR hiển thị riêng cùng mẫu số giờ (file 09 §3.6) — KHÔNG chấm vào hạng Performance Rating.", "VERIFIED — file 09 §3.6"),
     ("hours_worked", "DECIMAL(14,2)", "", "—", "Tổng giờ làm việc của kỳ (mẫu số TRIR/LTIR) + nhãn chất lượng dữ liệu (file 09 §3.6).", "VERIFIED — file 09 §3.6"),
     ("grade_final", "VARCHAR(30)", "", "K", "Hạng cuối cùng — nay CHÍNH LÀ Performance Rating (grade_letter/grade_label): mọi quyết định thầu sau chỉ đọc đầu ra này, KHÔNG dùng nó để quyết cho làm việc/dừng việc hay Do Not Use (các quyết định đó đọc Operating Eligibility / Contractual Status — file 09 §3.3). Trường hard_gate_applied / hard_gate_flag (G-1/G-2/G-3) đã XÓA ở wave 2.", "VERIFIED — file 09 §3.3"),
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


# ---- Wave 2 (11/12/2026 — Worker G, M10): ContractMode — nhieu Mode trong mot hop dong (Q1) ----
# Ly do chon bang ContractMode thay vi ghi Mode o WorkPackage: quyet dinh Mode la quyet dinh CAP HOP DONG
# (theo dia diem/pham vi, can decided_by/at + can cu), phai ton tai ngay khi hop dong duoc trao — truoc khi chia
# WorkPackage; WorkPackage chi THAM CHIEU lai dong ContractMode ap dung (contract_mode_id), khong tu quyet Mode.
ent("ContractMode", "CM", "PH3", "Cốt lõi",
    "Quyết định Mode theo địa điểm/phạm vi trong MỘT hợp đồng (Q1 — OWNER DECISION V1.1: hỗ trợ nhiều Mode theo địa điểm và phạm vi trong cùng một hợp đồng; mỗi hợp đồng phải có quyết định Mode riêng, căn cứ đánh giá rủi ro, năng lực nhà thầu và quyền kiểm soát công việc). Contract.mode là Mode mặc định của hợp đồng; mỗi dòng ContractMode ghi Mode áp dụng cho một (khu vực, phạm vi) và thắng Mode mặc định trong phạm vi đó. Không hard-code giả định dự án có một hay nhiều tổng thầu EPC.",
    "Đang áp dụng / Đã thay thế (PROPOSED — V1.1 wave 2).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã quyết định Mode (VD: CM-EPC02-Z2).", "PROPOSED — V1.1 wave 2"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng áp dụng quyết định Mode này.", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("zone", "ENUM", "", "K", "Khu vực áp dụng: Z1 / Z2 / Z3 / Z4 / Z5 (NULL nếu áp cho toàn bộ phạm vi mô tả ở scope_text).", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("scope_text", "TEXT", "", "K", "Phạm vi áp dụng (VD: 'công việc điện tạm trong Z2', 'mua hàng thiết bị PCCC').", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("mode", "ENUM", "", "K", "Mode 1 / 2 / 3 áp dụng cho phạm vi này (Mode 2 mặc định đề xuất cho EPC thi công; Mode 1 khi chịu HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện đánh giá Mode 3).", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("decided_by", "UUID · FK → User.id", "FK", "K", "Người quyết Mode cho phạm vi này (theo Authority Matrix, file 07 §0.4).", "VERIFIED — file 07 §0.4"),
     ("decided_at", "DATE", "", "K", "Ngày quyết định Mode.", "PROPOSED — V1.1 wave 2"),
     ("decision_basis", "TEXT", "", "K", "Căn cứ quyết định: đánh giá rủi ro + năng lực nhà thầu + quyền kiểm soát công việc.", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("status", "ENUM", "", "K", "Trạng thái quyết định (xem cột Trạng thái).", "PROPOSED — V1.1 wave 2")])

# ---- V1.1 (11/12/2026 — P0-01, P0-02): thuc the moi ----
ent("ContractRelationship", "CREL", "PH2/PH3", "Cốt lõi",
    "Quan hệ thầu phụ THEO TỪNG HỢP ĐỒNG: một pháp nhân làm thầu phụ cho bên nào, trong hợp đồng nào, phạm vi nào, trạng thái phê duyệt nào. Thay thế cây parent_contractor_id cũ (V1.1 P0-01): cùng một nhà thầu phụ có thể làm việc cho nhiều EPC (nhiều ContractRelationship với contract_id / parent_contractor_id khác nhau); chuỗi nhiều tầng ghi bằng nhiều dòng quan hệ (EPC → NTP cấp 1, NTP cấp 1 → NTP cấp 2).",
    "Đề xuất / Đang đánh giá / Đã phê duyệt / Từ chối / Tạm đình chỉ / Đã kết thúc (PROPOSED — V1.1; từ vựng trạng thái phê duyệt thầu phụ chưa có trong file 06 §0.4, chờ anh chốt — Q-KT8).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(20)", "UK", "K", "Mã quan hệ (VD: REL-001 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng mà thầu phụ làm việc trong phạm vi của nó (hợp đồng của bên giao).", "VERIFIED — V1.1 P0-01"),
     ("subcontractor_id", "UUID · FK → Contractor.id", "FK", "K", "Pháp nhân thầu phụ.", "VERIFIED — V1.1 P0-01"),
     ("parent_contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Bên giao thầu phụ (EPC giữ hợp đồng, hoặc NTP cấp trên giao cho NTP cấp dưới). Khác Contract.contractor_id khi chuỗi nhiều tầng.", "VERIFIED — V1.1 P0-01"),
     ("work_package_id", "UUID · FK → WorkPackage.id", "FK", "—", "Gói công việc thầu phụ đảm nhận (nếu đã chia gói).", "PROPOSED — V1.1"),
     ("scope", "TEXT", "", "K", "Phạm vi công việc thầu phụ trong hợp đồng này (giới hạn trách nhiệm giữa các bên).", "VERIFIED — BRS §7.2"),
     ("status", "ENUM", "", "K", "Trạng thái phê duyệt quan hệ (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("declared_by_id", "UUID · FK → User.id", "FK", "K", "Người khai báo (EPC khai báo — G9).", "VERIFIED — GĐ0 §5.2 (G9)"),
     ("declared_date", "DATE", "", "K", "Ngày khai báo.", "VERIFIED — GĐ0 §5.2 (G9)"),
     ("prequalification_id", "UUID · FK → Prequalification.id", "FK", "—", "Tiền kiểm của thầu phụ cho hợp đồng này (nếu có).", "PROPOSED — V1.1"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt quan hệ (A1 quyết từ chối — N-05; A6 rà soát).", "VERIFIED — file 03 N-05"),
     ("approved_date", "DATE", "", "—", "Ngày phê duyệt.", "VERIFIED — file 03 N-05"),
     ("rejection_reason", "TEXT", "", "—", "Lý do từ chối (bắt buộc khi Từ chối — G9: CĐT có quyền từ chối thầu phụ vì lý do HSE).", "VERIFIED — GĐ0 §5.2 (G9)")])

ent("GateAssessment", "GATE", "PH4", "Cốt lõi",
    "Một lần đánh giá Stage-Gate huy động của một hợp đồng (một hợp đồng có nhiều lần đánh giá qua các vòng huy động; Contract.stage_gate_state là kết quả của lần đánh giá hiện hành). Lịch sử đánh giá đầy đủ nằm ở đây — V1.1 P0-02.",
    "Chưa đủ điều kiện / Đủ điều kiện / Đạt có điều kiện / Từ chối (file 06 §0.4 — kết quả đánh giá).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã lần đánh giá (VD: GATE-HĐ-EPC-02-2026-R2 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng được đánh giá.", "VERIFIED — file 06 §3.2"),
     ("assessment_round", "INT", "", "K", "Vòng đánh giá thứ mấy của hợp đồng này (1, 2, …).", "PROPOSED — V1.1"),
     ("result", "ENUM", "", "K", "Kết quả đánh giá (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("assessed_by", "UUID · FK → User.id", "FK", "K", "Người đánh giá (A2 quyết cho phép làm việc; A6 rà soát checklist).", "VERIFIED — file 06 §3.2"),
     ("assessed_date", "DATE", "", "K", "Ngày đánh giá.", "VERIFIED — file 06 §3.2"),
     ("is_current", "BOOLEAN", "", "K", "Có phải lần đánh giá hiện hành không (chỉ 1 lần is_current = TRUE mỗi hợp đồng).", "PROPOSED — V1.1"),
     ("gate_approver_param", "VARCHAR(60)", "", "K", "Tham số GATE_APPROVER đang áp dụng tại thời điểm đánh giá (ghi lại để truy vết khi tham số đổi; Q3 P-A sửa đổi — OWNER DECISION V1.1: A2 thông thường / A1 Đạt có điều kiện).", "VERIFIED — file 06 §3.2"),
     ("notes", "TEXT", "", "—", "Ghi chú đánh giá.", "PROPOSED — V1.1")])

ent("GateItem", "GITEM", "PH4", "Cốt lõi",
    "Một mục checklist Stage-Gate (R1–R14) trong một lần đánh giá GateAssessment — bằng chứng từng mục, không chỉ kết quả chung. 5 mục R1/R3/R6/R7/R12 không bao giờ được 'Đạt có điều kiện' (RC-03). V1.1 P0-02.",
    "Đạt / Đạt có điều kiện / Không đạt / Chưa đánh giá (PROPOSED — V1.1; từ vựng trạng thái từng mục checklist chưa có trong file 06, chờ anh chốt — Q-KT8).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("gate_assessment_id", "UUID · FK → GateAssessment.id", "FK", "K", "Lần đánh giá chứa mục này.", "VERIFIED — file 06 §3.2"),
     ("item_code", "VARCHAR(10)", "", "K", "Mã mục: R1…R14 (file 06 §3.2).", "VERIFIED — file 06 §3.2"),
     ("item_name", "VARCHAR(255)", "", "K", "Tên mục checklist (VD: R1 — HSSE Plan đã phê duyệt).", "VERIFIED — file 06 §3.2"),
     ("is_hard_gate", "BOOLEAN", "", "K", "Có phải mục khóa cứng (R1/R3/R6/R7/R12) không — mục này không được Đạt có điều kiện.", "VERIFIED — file 06 §3.2"),
     ("status", "ENUM", "", "K", "Trạng thái mục (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("evidence_doc_id", "UUID · FK → Document.id", "FK", "—", "Bằng chứng đính kèm cho mục này (bắt buộc khi Đạt / Đạt có điều kiện).", "VERIFIED — file 06 §3.2"),
     ("assessed_by", "UUID · FK → User.id", "FK", "—", "Người đánh giá mục.", "PROPOSED — V1.1"),
     ("assessed_at", "TIMESTAMP", "", "—", "Thời gian đánh giá mục.", "PROPOSED — V1.1"),
     ("note", "TEXT", "", "—", "Ghi chú mục (VD: lý do Đạt có điều kiện + hạn đóng điều kiện).", "PROPOSED — V1.1")])

ent("WorkPackage", "WP", "PH4/PH5", "Hiện trường & kiểm soát công việc",
    "Gói công việc trong một hợp đồng — đơn vị chia nhỏ phạm vi hợp đồng để phân công, theo dõi tiến độ và gắn PTW/SWMS/ca kíp. Một hợp đồng có nhiều gói công việc; một gói thuộc đúng 1 hợp đồng. V1.1 P0-02.",
    "Chưa bắt đầu / Đang thực hiện / Tạm dừng / Đã hoàn thành / Đã hủy (PROPOSED — V1.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã gói công việc (VD: WP-HĐ-EPC-02-01 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng chứa gói công việc.", "VERIFIED — V1.1 P0-02"),
     ("contract_mode_id", "UUID · FK → ContractMode.id", "FK", "—", "Mode áp dụng cho gói này (NULL = dùng Mode mặc định của Contract; Q1 — nhiều Mode trong một hợp đồng, wave 2).", "VERIFIED — Q1 OWNER DECISION V1.1"),
     ("name", "VARCHAR(255)", "", "K", "Tên gói công việc.", "VERIFIED — V1.1 P0-02"),
     ("scope", "TEXT", "", "K", "Phạm vi gói công việc.", "VERIFIED — BRS §7.2"),
     ("zone", "ENUM", "", "K", "Khu vực thực hiện (Z1–Z5).", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái gói công việc (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("planned_start_date", "DATE", "", "—", "Ngày bắt đầu theo kế hoạch.", "PROPOSED — V1.1"),
     ("planned_end_date", "DATE", "", "—", "Ngày kết thúc theo kế hoạch.", "PROPOSED — V1.1"),
     ("actual_start_date", "DATE", "", "—", "Ngày bắt đầu thực tế.", "PROPOSED — V1.1"),
     ("actual_end_date", "DATE", "", "—", "Ngày kết thúc thực tế.", "PROPOSED — V1.1"),
     ("supervisor_id", "UUID · FK → User.id", "FK", "—", "Giám sát phụ trách gói (B1/B2/B3 hoặc EPC).", "PROPOSED — V1.1")])

ent("Task", "TASK", "PH5", "Hiện trường & kiểm soát công việc",
    "Công việc / công tác cụ thể trong một gói công việc — đơn vị nhỏ nhất để gắn SWMS, PTW và phân công lao động theo ca. V1.1 P0-02.",
    "Chưa bắt đầu / Đang thực hiện / Tạm dừng / Đã hoàn thành / Đã hủy (PROPOSED — V1.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã công tác (VD: TASK-WP-01-001 — mock).", "VERIFIED — 10-mock-data.json"),
     ("work_package_id", "UUID · FK → WorkPackage.id", "FK", "K", "Gói công việc chứa công tác.", "VERIFIED — V1.1 P0-02"),
     ("title", "VARCHAR(255)", "", "K", "Tên công tác.", "VERIFIED — V1.1 P0-02"),
     ("description", "TEXT", "", "—", "Mô tả công tác + phạm vi áp dụng.", "PROPOSED — V1.1"),
     ("work_type", "ENUM", "", "K", "Loại công việc nguy hiểm (cùng danh mục PTW: trên cao / không gian hạn chế / hàn cắt / nâng hạ / điện / X-quang / phun hạt / mặt nước / đào sâu).", "VERIFIED — NSRP-0250 §17"),
     ("zone", "ENUM", "", "K", "Khu vực thực hiện (Z1–Z5).", "VERIFIED — 10-mock-data.json"),
     ("status", "ENUM", "", "K", "Trạng thái công tác (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("planned_date", "DATE", "", "—", "Ngày thực hiện theo kế hoạch.", "PROPOSED — V1.1"),
     ("swms_id", "UUID · FK → SWMS.id", "FK", "—", "SWMS áp dụng (bắt buộc đã phê duyệt trước khi làm việc — RC-01).", "VERIFIED — file 06 §3.7"),
     ("ptw_id", "UUID · FK → PTW.id", "FK", "—", "Giấy phép áp dụng (nếu công việc cần PTW).", "VERIFIED — file 06 §3.7")])

ent("Shift", "SHIFT", "PH5/PH9", "Con người & thiết bị",
    "Ca làm việc (ngày/đêm) trong một hợp đồng — khung thời gian để phân công lao động và ghi giờ. V1.1 P0-02.",
    "Đã lên lịch / Đang diễn ra / Đã kết thúc / Đã hủy (PROPOSED — V1.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã ca (VD: SHIFT-2026-12-11-N1 — mock).", "VERIFIED — 10-mock-data.json"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng tổ chức ca.", "VERIFIED — V1.1 P0-02"),
     ("work_package_id", "UUID · FK → WorkPackage.id", "FK", "—", "Gói công việc của ca (nếu ca gắn một gói).", "PROPOSED — V1.1"),
     ("shift_date", "DATE", "", "K", "Ngày ca.", "VERIFIED — V1.1 P0-02"),
     ("shift_type", "ENUM", "", "K", "Loại ca: Ngày / Đêm / Ca gãy (PROPOSED — loại ca chờ anh chốt — Q-KT8).", "PROPOSED — V1.1"),
     ("start_time", "TIME", "", "K", "Giờ bắt đầu ca.", "VERIFIED — V1.1 P0-02"),
     ("end_time", "TIME", "", "K", "Giờ kết thúc ca.", "VERIFIED — V1.1 P0-02"),
     ("zone", "ENUM", "", "K", "Khu vực ca làm việc (Z1–Z5).", "VERIFIED — 10-mock-data.json"),
     ("supervisor_id", "UUID · FK → User.id", "FK", "—", "Giám sát ca (tổ trưởng / B1/B2/B3).", "PROPOSED — V1.1"),
     ("status", "ENUM", "", "K", "Trạng thái ca (xem cột Trạng thái).", "PROPOSED — V1.1")])

ent("WorkerAssignment", "WASG", "PH9", "Con người & thiết bị",
    "Phân công lao động: một lao động làm việc cho hợp đồng/gói công việc/ca/công tác nào, từ ngày nào tới ngày nào. Thay thế bảng trung gian PROPOSED ContractWorkerAssignment (§5.1 cũ) bằng thực thể đầy đủ — V1.1 P0-02. Một Worker có thể có nhiều phân công qua các hợp đồng (kể cả cùng lúc cho 2 EPC khác nhau — giờ làm việc đối chiếu qua WorkHoursRecord + D-1).",
    "Đang phân công / Đã kết thúc / Đã hủy (PROPOSED — V1.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("worker_id", "UUID · FK → Worker.id", "FK", "K", "Lao động được phân công.", "VERIFIED — FRS FR-9.x"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng phân công.", "VERIFIED — V1.1 P0-02"),
     ("work_package_id", "UUID · FK → WorkPackage.id", "FK", "—", "Gói công việc phân công.", "PROPOSED — V1.1"),
     ("shift_id", "UUID · FK → Shift.id", "FK", "—", "Ca phân công.", "PROPOSED — V1.1"),
     ("task_id", "UUID · FK → Task.id", "FK", "—", "Công tác phân công.", "PROPOSED — V1.1"),
     ("role_on_site", "VARCHAR(120)", "", "K", "Vai trò tại hiện trường trong phân công này (có thể khác job_role gốc của Worker).", "PROPOSED — V1.1"),
     ("assigned_from", "DATE", "", "K", "Ngày bắt đầu phân công.", "VERIFIED — V1.1 P0-02"),
     ("assigned_to", "DATE", "", "—", "Ngày kết thúc phân công (NULL nếu chưa xác định).", "PROPOSED — V1.1"),
     ("status", "ENUM", "", "K", "Trạng thái phân công (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("assigned_by", "UUID · FK → User.id", "FK", "K", "Người phân công (EPC / A9).", "PROPOSED — V1.1")])

ent("WorkHoursRecord", "WHR", "PH9/PH11", "Con người & thiết bị",
    "Bản ghi giờ làm việc: giờ của một lao động trong một tuần theo một hợp đồng — nguồn duy nhất tính tổng giờ (mẫu số TRIR/LTIR) và kiểm soát trùng lặp D-1/D-2. Thay thế trường Worker.hours_worked_week (V1.1 P0-02).",
    "Đã ghi / Nghi ngờ trùng / Đã xác nhận (PROPOSED — V1.1; 'Nghi ngờ trùng' do kiểm soát D-1/D-2 đánh dấu, chờ A10 đối chiếu).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("worker_id", "UUID · FK → Worker.id", "FK", "K", "Lao động.", "VERIFIED — file 09 §6.1"),
     ("contract_id", "UUID · FK → Contract.id", "FK", "K", "Hợp đồng tính giờ.", "VERIFIED — V1.1 P0-02"),
     ("shift_id", "UUID · FK → Shift.id", "FK", "—", "Ca làm việc (nếu giờ gắn một ca cụ thể).", "PROPOSED — V1.1"),
     ("week_code", "VARCHAR(10)", "", "K", "Tuần ISO (VD: 2026-W49).", "VERIFIED — 10-mock-data.json"),
     ("work_date", "DATE", "", "K", "Ngày làm việc (trong tuần).", "VERIFIED — file 09 §6.1"),
     ("hours_worked", "DECIMAL(6,2)", "", "K", "Giờ làm việc trong ngày.", "VERIFIED — file 09 §6.1"),
     ("overtime_hours", "DECIMAL(6,2)", "", "—", "Giờ làm thêm trong ngày.", "PROPOSED — V1.1"),
     ("recorded_by_id", "UUID · FK → User.id", "FK", "K", "Người ghi (EPC/NTP nhập qua Portal — nguồn gốc rõ ràng để đối chiếu D-1).", "VERIFIED — file 09 §6.2"),
     ("source_contractor_id", "UUID · FK → Contractor.id", "FK", "K", "Nhà thầu báo cáo giờ này (EPC hay NTP — để phát hiện trùng khi 2 bên cùng báo 1 người).", "VERIFIED — file 09 §6.1"),
     ("status", "ENUM", "", "K", "Trạng thái bản ghi (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("duplicate_case_id", "UUID · FK → DuplicateCase.id", "FK", "—", "Vụ trùng liên quan (nếu bị đánh dấu D-1/D-2).", "VERIFIED — file 09 §6.1")])

ent("RequirementVersion", "REQV", "PH10", "Tài liệu & yêu cầu",
    "Phiên bản của một yêu cầu trong Requirement Register: mỗi lần giá trị ngưỡng đổi (kèm người đổi, lý do, người phê duyệt, hiệu lực) lưu một dòng mới — lịch sử ngưỡng đầy đủ, tính lại được quyết định cũ theo giá trị đã áp dụng tại thời điểm đó. Requirement giữ giá trị hiện hành; RequirementVersion giữ toàn bộ lịch sử. V1.1 P0-02.",
    "Đang áp dụng / Đã thay thế / Hết hiệu lực (PROPOSED — V1.1).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("requirement_id", "UUID · FK → Requirement.id", "FK", "K", "Yêu cầu có phiên bản.", "VERIFIED — BRS §7.9"),
     ("version_number", "INT", "", "K", "Số phiên bản (1, 2, … — tăng 1 mỗi lần đổi giá trị).", "PROPOSED — V1.1"),
     ("value_text", "VARCHAR(255)", "", "K", "Giá trị ngưỡng ở phiên bản này.", "VERIFIED — BRS §7.9"),
     ("value_number", "DECIMAL(12,4)", "", "—", "Giá trị số của ngưỡng (NULL nếu ngưỡng không phải số).", "PROPOSED"),
     ("unit", "VARCHAR(30)", "", "—", "Đơn vị.", "PROPOSED"),
     ("status", "ENUM", "", "K", "Trạng thái phiên bản (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("effective_from", "DATE", "", "K", "Ngày hiệu lực.", "VERIFIED — FRS PF-07.4"),
     ("effective_to", "DATE", "", "—", "Ngày hết hiệu lực (NULL nếu đang áp dụng).", "PROPOSED — V1.1"),
     ("is_current", "BOOLEAN", "", "K", "Có phải phiên bản hiện hành không (chỉ 1 phiên bản is_current = TRUE mỗi Requirement).", "PROPOSED — V1.1"),
     ("changed_by", "UUID · FK → User.id", "FK", "K", "Người đề xuất đổi (A6).", "VERIFIED — file 09 §5"),
     ("change_reason", "TEXT", "", "K", "Lý do đổi ngưỡng (bắt buộc — không đổi ngưỡng không có lý do).", "VERIFIED — FRS PF-07.4"),
     ("approved_by", "UUID · FK → User.id", "FK", "—", "Người phê duyệt đổi (A1).", "VERIFIED — file 09 §5")])

ent("ControlVerificationRecord", "CVR", "PH6/PH7", "Hiện trường & kiểm soát công việc",
    "Bản ghi kiểm chứng một kiểm soát trọng yếu: mỗi lần xác minh trạng thái hiệu lực của một CriticalControl (kể cả xác minh thường kỳ không phải là một VerificationCheck chính thức) lưu một dòng — lịch sử hiệu lực đầy đủ. CriticalControl.last_verified_date/next_verification_date là giá trị hiện hành rút gọn từ dòng mới nhất. V1.1 P0-02.",
    "Hiệu lực / Mất hiệu lực / Suy giảm (file 06 §0.4 — kết quả kiểm chứng).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("code", "VARCHAR(30)", "UK", "K", "Mã bản ghi kiểm chứng (VD: CVR-CC-07-2026-12-10 — mock).", "VERIFIED — 10-mock-data.json"),
     ("critical_control_id", "UUID · FK → CriticalControl.id", "FK", "K", "Kiểm soát trọng yếu được kiểm chứng.", "VERIFIED — FRS FR-6.3"),
     ("verification_check_id", "UUID · FK → VerificationCheck.id", "FK", "—", "Lần kiểm tra chính thức đã thực hiện kiểm chứng này (NULL nếu kiểm chứng thường kỳ ngoài đợt kiểm tra).", "PROPOSED — V1.1"),
     ("verified_by", "UUID · FK → User.id", "FK", "K", "Người kiểm chứng (B1/B2/B3/A4).", "VERIFIED — FRS FR-6.3"),
     ("verified_at", "TIMESTAMP", "", "K", "Thời gian kiểm chứng.", "VERIFIED — FRS FR-6.3"),
     ("result", "ENUM", "", "K", "Kết quả kiểm chứng (xem cột Trạng thái).", "VERIFIED — file 06 §0.4"),
     ("evidence_doc_id", "UUID · FK → Document.id", "FK", "—", "Ảnh/biên bản bằng chứng.", "VERIFIED — FRS PF-07.3"),
     ("next_verification_date", "DATE", "", "—", "Ngày kiểm chứng tiếp theo (tính từ tần suất của CriticalControl).", "VERIFIED — FRS FR-6.2"),
     ("note", "TEXT", "", "—", "Ghi chú kiểm chứng.", "PROPOSED — V1.1")])

ent("ApprovalRecord", "APR", "Nền tảng", "Nền tảng & phân quyền",
    "Bản ghi phê duyệt thống nhất: mọi quyết định phê duyệt/từ chối/đạt có điều kiện trên mọi thực thể (tiền kiểm, HSSE Plan, SWMS, MoC, Stage-Gate, NCR, quan hệ thầu phụ…) đều lưu một dòng tại đây — ai quyết, vai trò gì, theo tham số nào, có ủy quyền không, lý do, bằng chứng. Các trường approved_by/approved_date trên từng thực thể là giá trị hiện hành rút gọn; ApprovalRecord là lịch sử đầy đủ, truy xuất được. V1.1 P0-02.",
    "Đã phê duyệt / Từ chối / Đạt có điều kiện (PROPOSED — V1.1; từ vựng quyết định phê duyệt thống nhất, chờ anh chốt — Q-KT8).",
    [("id", "UUID", "PK", "K", "Khóa chính nội bộ.", "VERIFIED — FRS PF-01.2"),
     ("entity_type", "VARCHAR(60)", "", "K", "Loại thực thể được phê duyệt (VD: Prequalification, SWMS, MoC, Contract, ContractRelationship).", "VERIFIED — FRS PF-07.1"),
     ("entity_id", "UUID", "", "K", "ID bản ghi được phê duyệt.", "VERIFIED — FRS PF-07.1"),
     ("entity_code", "VARCHAR(40)", "", "—", "Mã nghiệp vụ của bản ghi (VD: SWMS-EPC02-118) để đọc nhanh.", "PROPOSED"),
     ("approval_step", "VARCHAR(120)", "", "K", "Bước phê duyệt (VD: 'Phê duyệt tiền kiểm', 'Phê duyệt SWMS', 'Cho phép làm việc (Stage-Gate)', 'Phê duyệt MoC', 'Phê duyệt quan hệ thầu phụ').", "VERIFIED — file 06 §3"),
     ("approver_id", "UUID · FK → User.id", "FK", "K", "Người phê duyệt.", "VERIFIED — FRS §1.3"),
     ("approver_role", "VARCHAR(20)", "", "K", "Vai trò của người phê duyệt tại thời điểm quyết (ghi rõ để truy vết khi tham số/vai trò đổi).", "PROPOSED"),
     ("decision", "ENUM", "", "K", "Quyết định (xem cột Trạng thái).", "PROPOSED — V1.1"),
     ("decided_at", "TIMESTAMP", "", "K", "Thời gian quyết.", "VERIFIED — FRS §1.3"),
     ("reason", "TEXT", "", "—", "Lý do (bắt buộc khi Từ chối).", "VERIFIED — FRS §1.3"),
     ("parameter_applied", "VARCHAR(60)", "", "—", "Tham số đã áp dụng (VD: SWMS_APPROVER = EPC_Mode2 (Q11); GATE_APPROVER = A2_thuong_A1_codieu_kien (Q3)) — để truy vết khi tham số đổi.", "PROPOSED"),
     ("delegation_id", "UUID · FK → Delegation.id", "FK", "—", "Ủy quyền đã dùng (nếu quyết theo ủy quyền — kiểm tra còn hiệu lực).", "PROPOSED — FRS PF-02.6"),
     ("evidence_doc_id", "UUID · FK → Document.id", "FK", "—", "Bằng chứng đính kèm (nếu có).", "VERIFIED — file 06 §0.2")])

# ERD layout: (col,row) 6 cols x 7 rows; box 300x104, gap 34/46
POS = {
 "Contractor":(0,0),"Contract":(1,0),"ContractRelationship":(2,0),"Prequalification":(3,0),"HSEPlan":(4,0),"SWMS":(5,0),
 "PTW":(0,1),"SIMOPSMeeting":(1,1),"InterfaceItem":(2,1),"CriticalControl":(3,1),"ControlVerificationRecord":(4,1),"VerificationCheck":(5,1),
 "GateAssessment":(0,2),"GateItem":(1,2),"WorkPackage":(2,2),"Task":(3,2),"Shift":(4,2),"WorkerAssignment":(5,2),
 "WorkHoursRecord":(0,3),"Audit":(1,3),"Incident":(2,3),"NCR":(3,3),"CAPA":(4,3),"DisciplinaryAction":(5,3),
 "StopWork":(0,4),"TrainingRecord":(1,4),"Worker":(2,4),"Equipment":(3,4),"Document":(4,4),"Requirement":(5,4),
 "RequirementVersion":(0,5),"Scorecard":(1,5),"MoC":(2,5),"Demobilization":(3,5),"Complaint":(4,5),"ApprovalRecord":(5,5),
 "User":(0,6),"AuditTrailEntry":(1,6),"Delegation":(2,6),"Notification":(3,6),"DuplicateCase":(4,6),"KpiSnapshot":(5,6),
 "ContractMode":(0,7),
}
EDGES = [
 ("Contractor","Contract","1-n"),("Contractor","Prequalification","1-n"),("Contractor","Worker","1-n"),
 ("Contractor","Equipment","1-n"),("Contractor","Scorecard","1-n"),("Contractor","Demobilization","1-n"),
 ("Contractor","Complaint","1-n"),("Contract","HSEPlan","1-n"),("Contract","SWMS","1-n"),
 ("Contract","PTW","1-n"),("Contract","MoC","1-n"),("Contract","StopWork","1-n"),
 ("Contract","Incident","1-n"),("Contract","ContractRelationship","1-n"),
 ("Contract","GateAssessment","1-n"),("Contract","ContractMode","1-n"),("ContractMode","WorkPackage","1-n\n(theo phạm vi)"),("Contract","WorkPackage","1-n"),("Contract","Shift","1-n"),
 ("Contract","WorkerAssignment","1-n"),("Contract","WorkHoursRecord","1-n"),("Contract","Scorecard","1-n\n(theo hợp đồng)"),
 ("ContractRelationship","Contractor","n-1\n(thầu phụ/bên giao)"),("ContractRelationship","WorkPackage","n-1"),
 ("ContractRelationship","Prequalification","n-1"),
 ("GateAssessment","GateItem","1-n"),("GateItem","Document","n-1\n(bằng chứng)"),
 ("WorkPackage","Task","1-n"),("Task","SWMS","n-1"),("Task","PTW","n-1"),
 ("Shift","WorkerAssignment","1-n"),("WorkerAssignment","Task","n-1"),
 ("Worker","WorkerAssignment","1-n"),("Worker","WorkHoursRecord","1-n"),
 ("WorkHoursRecord","DuplicateCase","n-1\n(D-1/D-2)"),
 ("Requirement","RequirementVersion","1-n"),
 ("CriticalControl","ControlVerificationRecord","1-n"),("VerificationCheck","ControlVerificationRecord","1-n"),
 ("ControlVerificationRecord","Document","n-1\n(bằng chứng)"),
 ("ApprovalRecord","User","n-1\n(người phê duyệt)"),("ApprovalRecord","Delegation","n-1\n(ủy quyền)"),
 ("SWMS","PTW","1-n\nkhóa RC-01"),("PTW","SIMOPSMeeting","n-n\n(chương trình)"),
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
  .fig.wide{width:min(2060px,calc(100vw - 44px));margin-left:50%;transform:translateX(-50%)}
  @media (max-width:1899px){.fig.wide svg{max-width:none}} /* V1.1: ERD 6 cot rong 2010px — man hinh <1900px cuon ngang nhu cu; >=1900px SVG co vua khung de thay du 6 cot */
  .figcap{font-size:13px;color:var(--mut);text-align:center;margin-top:8px}
  .toc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 20px;margin:18px 0}
  .toc a{color:var(--blue);text-decoration:none}.toc a:hover{text-decoration:underline}
  code{background:#eef2f6;border-radius:4px;padding:1px 6px;font-size:13px}
  .ent{border:2px solid var(--navy);border-radius:10px;margin:22px 0 8px;overflow:hidden}
  .ent>h3{margin:0;padding:10px 14px;color:#fff;background:var(--navy);font-size:16px}
  .ent>h3 .code{float:right;font-weight:400;font-size:13px;opacity:.85}
  .ent .body{padding:4px 14px 12px}
  .ent.prop{border-color:var(--amber)} .ent.prop>h3{background:var(--amber);color:#241a00}
  .ent.v11{border-color:var(--teal)} .ent.v11>h3{background:var(--teal)}
  .tag-v11{display:inline-block;border-radius:4px;padding:1px 7px;font-size:12px;font-weight:700;white-space:nowrap;background:#d9f2ec;color:#0b5a4a}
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
    W = X0 * 2 + 6 * BW + 5 * GX
    H = Y0 + 8 * BH + 7 * GY + 20
    parts = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="ERD Contractor Command Center">']
    parts.append('<defs><marker id="arw" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#145da0"/></marker></defs>')
    parts.append(f'<text x="{X0}" y="24" font-size="15" font-weight="700" fill="#0b2a4a">ERD — 43 thực thể (26 chuẩn file 07 + 5 PROPOSED viền vàng + 12 mới V1.1 viền xanh lá, gồm ContractMode wave 2) · Mũi tên: từ bảng con (FK) → bảng cha · Nhãn: bản số quan hệ</text>')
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
    V11 = {"ContractRelationship", "GateAssessment", "GateItem", "WorkPackage", "Task", "Shift",
           "WorkerAssignment", "WorkHoursRecord", "RequirementVersion", "ControlVerificationRecord", "ApprovalRecord", "ContractMode"}
    for e in E:
        x, y, w, h = box(e["name"])
        prop = e["name"] in ("Complaint", "Delegation", "Notification", "DuplicateCase", "KpiSnapshot")
        v11 = e["name"] in V11
        col = GRP_COLOR[e["grp"]]
        stroke = "#b7791f" if prop else ("#0e7a6b" if v11 else col)
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#ffffff" stroke="{stroke}" stroke-width="2"/>')
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="8" fill="{col}"/>')
        parts.append(f'<rect x="{x}" y="{y + 18}" width="{w}" height="8" fill="{col}"/>')
        label = e["name"] + ("  ★ PROPOSED" if prop else ("  ◆ V1.1" if v11 else ""))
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
    <span>Thực thể: <b>26 chuẩn (file 07) + 5 PROPOSED + 11 mới V1.1 + 1 mới wave 2 (ContractMode) = 43</b></span>
    <span>Phiên bản: <b>V1.1 — 11/12/2026 (P0-01, P0-02)</b></span>
    <span>Quy mô: <b>GIẢ ĐỊNH — 45 nhà thầu · 3.000 lao động · 5 khu vực Z1–Z5</b></span>
  </div>
</div></header><div class="wrap">""")
    h.append("""<div class="note"><b>Cách đọc tài liệu này.</b> Đây là tài liệu <b>thiết kế schema</b>, không phải database đã tạo, không phải code migration.
Nhãn: <span class="tag t-ver">VERIFIED</span> đã đọc trực tiếp trong 59 quy trình / file đợt 1 · <span class="tag t-pro">PROPOSED</span> đề xuất mới, cần anh duyệt ·
<span class="tag t-ass">ASSUMPTION</span> giả định thiết kế · <span class="tag t-tbc">TO BE CONFIRMED</span> chưa kiểm chứng / chưa có quyết định ·
<span class="tag t-gia">GIẢ ĐỊNH</span> số liệu giả lập. Hình dạng dữ liệu bám đúng <code>10-mock-data.json</code> (mã EPC-01, W-0001, PTW-1042, CC-07, INC-040, NCR-118, CAPA-087, SW-014, MOC-009, DOC-001, REQ-001, DUP-001/002).
Mọi trạng thái dùng đúng từ vựng chuẩn file 06 §0.4; chỗ nào file 06 không định nghĩa trạng thái thì ghi rõ <span class="tag t-pro">PROPOSED</span>.</div>
<div class="warn"><b>Thay đổi V1.1 — 11/12/2026 (P0-01, P0-02 — verdict Independent Design Review).</b>
<ol>
<li><b>P0-01 — Tách pháp nhân / hợp đồng / quan hệ thầu phụ:</b> <code>Contractor</code> chỉ còn là pháp nhân (bỏ <code>parent_contractor_id</code>, <code>package</code>, <code>zone</code>, <code>mode</code>, <code>lifecycle_state</code>, <code>suspended</code>, <code>headcount_peak</code>); vòng đời + khu vực + quân số chuyển sang <code>Contract.lifecycle_state</code> (theo từng hợp đồng); cây thầu phụ chuyển sang thực thể mới <code>ContractRelationship</code> (thầu phụ theo từng hợp đồng — cùng một thầu phụ làm được cho nhiều EPC); <code>Scorecard</code> chấm theo hợp đồng trước rồi tổng hợp cấp pháp nhân.</li>
<li><b>P0-02 — Hoàn thiện mô hình dữ liệu:</b> thêm 11 thực thể mới <code>ContractRelationship</code>, <code>GateAssessment</code>, <code>GateItem</code>, <code>WorkPackage</code>, <code>Task</code>, <code>Shift</code>, <code>WorkerAssignment</code>, <code>WorkHoursRecord</code>, <code>RequirementVersion</code>, <code>ControlVerificationRecord</code>, <code>ApprovalRecord</code> (tổng 42 thực thể); thêm mục chứng minh §9 (ràng buộc toàn vẹn, lịch sử/versioning, truy vấn truy xuất mẫu); thêm ràng buộc RC-16…RC-23; bỏ trường <code>Worker.hours_worked_week</code> (giờ làm việc ghi ở <code>WorkHoursRecord</code>).</li>
<li><b>Wave 2 — Worker G (11/12/2026, hợp nhất V1.1):</b> (a) RC-15 áp nguyên văn văn bản thay thế của Worker C (Q-KT6), với điều chỉnh bắt buộc đã kiểm chứng: văn bản gốc không chứa cụm “hash có muối/salted hash” nên không cần thay cụm đó; trường là <code>Worker.national_id_hmac</code>. (b) Giải quyết M10: thêm bảng <code>ContractMode</code> + RC-24 (lý do: quyết định Mode là quyết định cấp hợp đồng). (c) Giải quyết M11: đổi tên 5 trường điểm Scorecard theo file 09 §3.2 + thêm 4 đầu ra riêng biệt, xóa trường khóa hạng G-1/G-2/G-3 (RC-05/RC-23 viết lại). (d) M9 đã xử lý: file 06 V1.1 viết lại theo vòng đời hợp đồng. Tổng 43 thực thể; ERD 8 hàng.</li>
<li><b>OWNER DECISION V1.1 đã có trong tay</b> (file <code>owner-decision-v1.1-source.md</code>, 11/12/2026 — 32 quyết định) — các giá trị Q3 (GATE_APPROVER), Q11 (SWMS_APPROVER), Q-KT5 (trạng thái CriticalControl), Q-KT6 (HMAC), Q-KT7 (NTP-27), (b) (trọng số scorecard), Q12 (mốc báo cáo sự cố) đã áp dụng vào schema/mock trong đợt này; các quyết định thuộc file khác (Q2 chấm điểm → file 09, Q5 thứ tự quy trình, X6 workload → file 12) ghi ở §7 M10/M11 và Decision Register, không bịa thêm.</li>
</ol></div>
<div class="toc"><b>Mục lục</b><ol>
<li><a href="#s1">Danh mục thực thể chuẩn (26 + 5 PROPOSED + 11 mới V1.1)</a></li>
<li><a href="#s2">Bảng trường từng thực thể</a></li>
<li><a href="#s3">Versioning + Audit Trail</a></li>
<li><a href="#s4">Dữ liệu TĨNH vs dữ liệu ĐỘNG</a></li>
<li><a href="#s5">ERD</a></li>
<li><a href="#s6">Ràng buộc toàn vẹn chính</a></li>
<li><a href="#s7">Mâu thuẫn phát hiện</a></li>
<li><a href="#s8">Quyết định cần anh chốt</a></li>
<li><a href="#s9">Chứng minh toàn vẹn, lịch sử và khả năng truy xuất (P0-02)</a></li>
</ol></div>""")

    # §1 catalogue
    h.append("<h2 id=\"s1\">1. Danh mục thực thể (26 chuẩn file 07 + 5 PROPOSED + 11 mới V1.1 + 1 mới wave 2 = 43)</h2>")
    h.append("<p>Danh mục 26 thực thể lấy đúng từ ma trận quyền file 07 §2.2 (đếm lại: Contractor, Contract, Prequalification, HSEPlan, SWMS, PTW, "
             "SIMOPSMeeting, InterfaceItem, CriticalControl, VerificationCheck, Audit, Incident, NCR, CAPA, DisciplinaryAction, StopWork, "
             "TrainingRecord, Worker, Equipment, Document, Requirement, Scorecard, MoC, Demobilization, User, AuditTrailEntry = <b>26</b>). "
             "Nhóm KPI ghi nhận còn thiếu thực thể cho KPI-L6 (khiếu nại) — <code>Complaint</code> được đưa vào dạng <b>PROPOSED</b>, chờ anh chốt có bổ sung không (file 09 §1 KPI-L6). "
             "Ngoài <code>Complaint</code>, nhóm kiến trúc đề xuất thêm 4 thực thể PROPOSED nữa — mỗi thực thể có lý do ghi rõ ở §1.1; nếu anh không duyệt thực thể nào thì bỏ thực thể đó khỏi schema, không ảnh hưởng 26 thực thể chuẩn. "
             "<b>V1.1 (P0-01/P0-02)</b> bổ sung thêm 11 thực thể mới — lý do từng thực thể ở §1.2; wave 2 bổ sung thêm <b>ContractMode</b> (M10/Q1); tổng <b>43 thực thể</b>.</p>")
    h.append("<h3>1.1. Thực thể PROPOSED bổ sung — lý do từng thực thể</h3><table>"
             "<tr><th>Thực thể</th><th>Lý do bổ sung (không có trong 26 chuẩn)</th><th>Căn cứ</th></tr>"
             "<tr><td><b>Complaint</b> ★</td><td>KPI-L6 (số khiếu nại cộng đồng + lao động, % đóng đúng hạn) không có thực thể nguồn để tính. File 09 §1 ghi rõ “đề xuất bổ sung vào danh mục thực thể — hiện chưa có trong danh sách chuẩn”.</td><td>File 09 §1 KPI-L6; NSRP-0973, NSRP-0990</td></tr>"
             "<tr><td><b>Delegation</b> ★</td><td>PF-02.5/PF-02.6 + file 07 §4.2: ủy quyền bằng văn bản (người, việc, thời hạn, giới hạn) phải được lưu có cấu trúc để hệ thống tự thu hồi khi hết hạn — 26 thực thể chuẩn không có nơi lưu ủy quyền.</td><td>FRS PF-02.5/PF-02.6; file 07 §4.2</td></tr>"
             "<tr><td><b>Notification</b> ★</td><td>Quy tắc cảnh báo R-01…R-05 cần lưu lịch sử gửi/nhận (ai nhận, khi nào, qua kênh nào, đã đọc chưa) để đối soát leo thang. AuditTrailEntry ghi <i>hành động</i>, không ghi <i>thông báo đã gửi</i> — cần bảng riêng.</td><td>FRS PF-05.5; file 09 §4</td></tr>"
             "<tr><td><b>DuplicateCase</b> ★</td><td>Kiểm soát trùng lặp D-1…D-4 cần lưu vụ trùng + quyết định chọn bản chính + lý do. Khớp đúng hình dạng <code>duplicateDetectionSample</code> trong mock (DUP-001, DUP-002).</td><td>File 09 §6; 10-mock-data.json</td></tr>"
             "<tr><td><b>KpiSnapshot</b> ★</td><td>File 09 §7.2: KPI phải tính lại được — mỗi giá trị KPI lưu kèm công thức, dữ liệu đầu vào (snapshot), thời gian tính, người tính/duyệt. Không có bảng này thì không chứng minh được “tính lại ra đúng số đã công bố”.</td><td>File 09 §7.2, §7.4</td></tr></table>")
    h.append("<p class=\"small\">★ = PROPOSED. Tất cả thực thể PROPOSED đều có viền vàng trong ERD (§5) và tiêu đề vàng trong §2.</p>")
    h.append("<h3>1.2. Thực thể mới V1.1 (P0-01/P0-02) — lý do từng thực thể</h3><table>"
             "<tr><th>Thực thể</th><th>Lý do bổ sung</th><th>Nhiệm vụ review</th></tr>"
             "<tr><td><b>ContractRelationship</b> ◆</td><td>Cây thầu phụ cũ (<code>parent_contractor_id</code> tự tham chiếu trên Contractor) gán một nhà thầu phụ cho đúng một EPC — không biểu diễn được cùng một thầu phụ làm cho nhiều EPC, không ghi được phạm vi + trạng thái phê duyệt theo từng hợp đồng (G9).</td><td>P0-01</td></tr>"
             "<tr><td><b>GateAssessment</b> ◆</td><td><code>Contract.stage_gate_state</code> chỉ giữ kết quả hiện hành — không có lịch sử các lần đánh giá Stage-Gate của một hợp đồng (ai đánh giá, vòng mấy, theo tham số nào).</td><td>P0-02</td></tr>"
             "<tr><td><b>GateItem</b> ◆</td><td>Checklist R1–R14 chỉ tồn tại trong văn bản file 06 §3.2 — không có bảng lưu bằng chứng + trạng thái từng mục, không chứng minh được 5 mục khóa cứng R1/R3/R6/R7/R12 không bị “Đạt có điều kiện” (RC-03).</td><td>P0-02</td></tr>"
             "<tr><td><b>WorkPackage</b> ◆</td><td>Phạm vi hợp đồng không có đơn vị chia nhỏ — không gắn được PTW/SWMS/ca kíp/phân công vào đúng phần việc, không theo dõi tiến độ theo gói.</td><td>P0-02</td></tr>"
             "<tr><td><b>Task</b> ◆</td><td>Không có đơn vị công tác nhỏ nhất để gắn SWMS + PTW + phân công lao động theo ca.</td><td>P0-02</td></tr>"
             "<tr><td><b>Shift</b> ◆</td><td>Không có khái niệm ca làm việc — không phân công lao động theo ca, không ghi giờ theo ca.</td><td>P0-02</td></tr>"
             "<tr><td><b>WorkerAssignment</b> ◆</td><td>Bảng trung gian PROPOSED <code>ContractWorkerAssignment</code> (§5.1 cũ) chỉ nối Contract ↔ Worker — không ghi được ca, công tác, vai trò tại hiện trường, thời hạn phân công. Nâng thành thực thể đầy đủ, thay thế bảng trung gian cũ.</td><td>P0-02</td></tr>"
             "<tr><td><b>WorkHoursRecord</b> ◆</td><td>Giờ làm việc chỉ có trường <code>Worker.hours_worked_week</code> (một số, không nguồn gốc, không lịch sử) — không tính được tổng giờ theo hợp đồng, không đối chiếu trùng D-1/D-2. Trường cũ đã bỏ.</td><td>P0-02</td></tr>"
             "<tr><td><b>RequirementVersion</b> ◆</td><td><code>Requirement</code> chỉ giữ giá trị ngưỡng hiện hành — đổi ngưỡng là mất lịch sử, không tính lại được quyết định cũ theo giá trị đã áp dụng tại thời điểm đó.</td><td>P0-02</td></tr>"
             "<tr><td><b>ControlVerificationRecord</b> ◆</td><td><code>CriticalControl.last_verified_date</code> chỉ giữ lần kiểm chứng gần nhất — không có lịch sử hiệu lực của một kiểm soát trọng yếu (kể cả kiểm chứng thường kỳ ngoài đợt VerificationCheck).</td><td>P0-02</td></tr>"
             "<tr><td><b>ContractMode</b> ◆ (wave 2)</td><td>Q1 yêu cầu nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng — một <code>Contract.mode</code> duy nhất không biểu diễn được; quyết định Mode là quyết định cấp hợp đồng (cần người quyết + căn cứ), phải tồn tại trước khi chia WorkPackage.</td><td>M10/Q1</td></tr>\n"
             "<tr><td><b>ApprovalRecord</b> ◆</td><td>Quyết định phê duyệt rải rác ở trường <code>approved_by/approved_date</code> của từng thực thể — không có sổ phê duyệt thống nhất (ai quyết, vai trò gì, theo tham số nào, có ủy quyền không).</td><td>P0-02</td></tr></table>")
    h.append("<p class=\"small\">◆ = mới V1.1. Tất cả thực thể mới V1.1 đều có viền xanh lá trong ERD (§5) và tiêu đề xanh lá trong §2.</p>")
    V11_NAMES = ("ContractRelationship", "GateAssessment", "GateItem", "WorkPackage", "Task", "Shift",
                 "WorkerAssignment", "WorkHoursRecord", "RequirementVersion", "ControlVerificationRecord", "ApprovalRecord", "ContractMode")
    rows = []
    for e in E:
        if e["name"] in ("Complaint", "Delegation", "Notification", "DuplicateCase", "KpiSnapshot"):
            prop = "★ PROPOSED"
        elif e["name"] in V11_NAMES:
            prop = "◆ Mới V1.1"
        else:
            prop = "Chuẩn (file 07)"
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
        v11 = e["name"] in V11_NAMES
        cls = "ent prop" if prop else ("ent v11" if v11 else "ent")
        star = " ★ PROPOSED" if prop else (" ◆ V1.1" if v11 else "")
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
<tr><td>Hồ sơ nhà thầu (pháp nhân), hợp đồng, quan hệ thầu phụ theo hợp đồng, trạng thái vòng đời / Stage-Gate</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Contractor</code> (pháp nhân), <code>Contract</code> (vòng đời + Stage-Gate theo từng hợp đồng), <code>ContractRelationship</code> ◆ (thầu phụ theo từng hợp đồng), <code>GateAssessment</code> ◆ + <code>GateItem</code> ◆ (lịch sử + checklist Stage-Gate)</td><td>EPC cập nhật hồ sơ của mình qua Portal; khai báo thầu phụ theo từng hợp đồng; thay đổi nhân sự chủ chốt đã phê duyệt phải qua MoC. Chủ đầu tư cập nhật trạng thái kiểm chứng/đánh giá. <b>V1.1: không còn cây parent_contractor_id, không còn lifecycle chung cấp nhà thầu.</b></td></tr>
<tr><td>SWMS / HSSE Plan / JSA — nộp, rà soát, phê duyệt, phiên bản</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>SWMS</code>, <code>HSEPlan</code>, <code>Document</code> (file trong Object Storage)</td><td>EPC nộp; đầu mối phê duyệt theo tham số <code>SWMS_APPROVER</code> (Q11). Phiên bản bị từ chối không sửa được.</td></tr>
<tr><td>PTW (trạng thái kiểm chứng), SIMOPS, giao diện, kiểm soát trọng yếu, kiểm tra 3 lớp</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>PTW</code>, <code>SIMOPSMeeting</code>, <code>InterfaceItem</code>, <code>CriticalControl</code>, <code>VerificationCheck</code>, <code>Audit</code></td><td>EPC nhập giấy phép/kế hoạch verification; B1/B2/B3/A4 nhập monitoring (mobile/offline); A6/TVĐL nhập audit.</td></tr>
<tr><td>Sự cố, NCR, CAPA, kỷ luật, dừng việc, khiếu nại, MoC, rút quân</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Incident</code>, <code>NCR</code>, <code>CAPA</code>, <code>DisciplinaryAction</code>, <code>StopWork</code>, <code>Complaint</code> ★, <code>MoC</code>, <code>Demobilization</code></td><td>EPC báo cáo/khắc phục; Ban HSSE điều tra/phân cấp/xác minh/đóng theo thẩm quyền (RACI file 07). Không xóa bản ghi vận hành — chỉ đóng/kết thúc trạng thái (PF-01.4).</td></tr>
<tr><td>Lao động, giờ làm việc, đào tạo/chứng chỉ, thiết bị</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Worker</code>, <code>TrainingRecord</code>, <code>Equipment</code>, <code>Shift</code> ◆, <code>WorkerAssignment</code> ◆, <code>WorkHoursRecord</code> ◆</td><td>EPC nhập qua Portal (một lần); A9/A10 kiểm chứng theo mẫu; ma trận đào tạo tự cập nhật từ dữ liệu huy động. <b>V1.1: giờ làm việc theo tuần/hợp đồng ghi ở <code>WorkHoursRecord</code> (nguồn duy nhất tính tổng giờ); phân công theo ca/công tác ghi ở <code>WorkerAssignment</code>.</b></td></tr>
<tr><td>KPI theo thời gian, scorecard tháng, snapshot tính toán</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>Scorecard</code>, <code>KpiSnapshot</code> ★</td><td>Tính tự động từ dữ liệu gốc (KPI Engine); A6 chấm, A1 phê duyệt; lưu snapshot để tính lại được (file 09 §7).</td></tr>
<tr><td>Người dùng, phân quyền, ủy quyền, thông báo, vụ trùng lặp</td><td><span class="tag t-ver">ĐỘNG</span></td><td><code>User</code>, <code>Delegation</code> ★, <code>Notification</code> ★, <code>DuplicateCase</code> ★, <code>AuditTrailEntry</code></td><td>A1 tạo/xóa tài khoản + gán vai trò; A10 quản trị hằng ngày; ủy quyền hết hạn tự thu hồi.</td></tr>
</table>
<div class="warn"><b>Ranh giới này là bắt buộc, không phải khuyến nghị:</b> không nhóm dữ liệu ĐỘNG nào được lưu trong <code>content.json</code> (file tĩnh) làm nơi lưu vận hành (BRS §3.1.4, FRS PF-01.1).
Ngược lại, không nhóm dữ liệu TĨNH nào được sửa qua công cụ này — mọi sửa đổi nội dung 59 quy trình đều đi qua quy trình soát xét tài liệu hiện có (P5).</div>""")

    # §5 ERD
    h.append("<h2 id=\"s5\">5. ERD</h2>")
    h.append("<p>ERD dưới đây gồm toàn bộ 43 thực thể + quan hệ chính. Thực thể <b>PROPOSED có viền vàng + ★</b>; thực thể <b>mới V1.1 có viền xanh lá + ◆</b>. "
             "Mũi tên đi từ bảng con (chứa khóa ngoại) về bảng cha. Quan hệ n-n ghi rõ bảng trung gian trong §5.2. "
             "Sơ đồ này lược bớt nhãn dài để đọc được ở desktop — <b>bảng quan hệ §5.2 là chuẩn đầy đủ</b> khi có vênh nhau.</p>")
    h.append(f"<div class=\"fig wide\">{erd_svg()}<div class=\"figcap\">Hình 2 — ERD Contractor Command Center (43 thực thể). Nhóm màu theo lĩnh vực: Cốt lõi (navy) · Tài liệu &amp; yêu cầu (xanh) · Hiện trường (xanh lá) · Sự cố/NCR/CAPA (đỏ) · Con người &amp; thiết bị (vàng nâu) · Đánh giá &amp; đóng hợp đồng (tím) · Nền tảng (xám).</div></div>")
    h.append("<h3>5.1. Bảng trung gian (quan hệ n-n)</h3><table>"
             "<tr><th>Bảng trung gian</th><th>Nối</th><th>Quan hệ</th><th>Ghi chú</th></tr>"
             "<tr><td><code>ContractRequirement</code> <span class=\"tag t-pro\">PROPOSED</span></td><td>Contract ↔ Requirement</td><td>n-n</td><td>Yêu cầu nào áp cho hợp đồng nào (Requirement Register của hợp đồng — BRS §7.9, FRS FR-3.6). Một yêu cầu (VD: tỉ lệ 1:50) áp cho nhiều hợp đồng; một hợp đồng chịu nhiều yêu cầu. Lưu kèm trạng thái tuân thủ từng cặp.</td></tr>"
             "<tr><td><code>SIMOPSPTW</code> <span class=\"tag t-pro\">PROPOSED</span></td><td>SIMOPSMeeting ↔ PTW</td><td>n-n</td><td>Chương trình họp SIMOPS ngày gồm nhiều giấy phép; một giấy phép có thể được bàn ở nhiều buổi họp (theo dõi). Lưu quyết định làm/dời từng giấy phép trong buổi họp.</td></tr>"
             "<tr><td><code>WorkerAssignment</code> ◆ — thực thể đầy đủ (không còn là bảng trung gian)</td><td>Contract ↔ Worker (+ Shift, Task, WorkPackage)</td><td>n-n</td><td><b>V1.1:</b> bảng trung gian PROPOSED <code>ContractWorkerAssignment</code> cũ đã được nâng thành thực thể <code>WorkerAssignment</code> — ghi thêm ca, công tác, vai trò tại hiện trường, thời hạn phân công, người phân công. Một Worker có thể đổi gói thầu / đổi hợp đồng trong vòng đời dự án.</td></tr>"
             "<tr><td><code>InterfaceContractor</code> — gộp trong <code>InterfaceItem</code></td><td>InterfaceItem ↔ Contractor</td><td>n-n (2 bên A/B)</td><td>Không cần bảng trung gian riêng: <code>InterfaceItem.contractor_a_id / contractor_b_id</code> đủ cho giao diện 2 bên. Giao diện 3 bên trở lên → tách thành nhiều mục InterfaceItem (ghi rõ trong mô tả).</td></tr>"
             "<tr><td><code>ContractorHierarchy</code> — <b>ĐÃ XÓA ở V1.1</b></td><td>Contractor ↔ Contractor</td><td>—</td><td>Cây thầu phụ cũ qua <code>Contractor.parent_contractor_id</code> (đệ quy) đã bị xóa theo P0-01. Cây thầu phụ nay ghi bằng thực thể <code>ContractRelationship</code> ◆ (thầu phụ theo từng hợp đồng — xem §5.2). Không còn tự tham chiếu trên Contractor.</td></tr></table>")
    h.append("<div class=\"note\"><b>Vì sao 3 bảng trung gian là PROPOSED:</b> 26 thực thể chuẩn của file 07 không định nghĩa bảng trung gian. Ba bảng trên là cấu trúc kỹ thuật suy ra từ quan hệ n-n đã có trong BRS/FRS "
             "(yêu cầu áp cho hợp đồng, SIMOPS bàn nhiều giấy phép, lao động đổi gói thầu) — không phải thực thể nghiệp vụ mới, không thêm màn hình hay quyền mới. Nếu anh không duyệt thì quan hệ n-n tương ứng chỉ lưu dạng danh sách tham chiếu, không có bảng riêng.</div>")
    h.append("<h3>5.2. Bảng quan hệ đầy đủ (chuẩn — đọc cùng ERD)</h3>")
    rels = [
        ("Contractor 1 — n Contract", "Một nhà thầu có nhiều hợp đồng/gói thầu; một hợp đồng thuộc 1 nhà thầu.", "Contract.contractor_id → Contractor.id"),
        ("Contract 1 — n ContractRelationship ◆", "Một hợp đồng có nhiều quan hệ thầu phụ (nhiều thầu phụ làm việc trong phạm vi hợp đồng này).", "ContractRelationship.contract_id → Contract.id"),
        ("Contractor 1 — n ContractRelationship ◆ (thầu phụ)", "Một pháp nhân làm thầu phụ trong nhiều hợp đồng (cho nhiều EPC khác nhau).", "ContractRelationship.subcontractor_id → Contractor.id"),
        ("Contractor 1 — n ContractRelationship ◆ (bên giao)", "Một pháp nhân giao thầu phụ cho nhiều thầu phụ (EPC → NTP cấp 1; NTP cấp 1 → NTP cấp 2).", "ContractRelationship.parent_contractor_id → Contractor.id"),
        ("Contract 1 — n ContractMode ◆ (wave 2)", "Một hợp đồng có nhiều quyết định Mode theo địa điểm/phạm vi (Q1); mỗi (khu vực, phạm vi) chỉ 1 dòng đang áp dụng.", "ContractMode.contract_id → Contract.id"),
        ("ContractMode 1 — n WorkPackage ◆ (wave 2)", "Một quyết định Mode áp cho nhiều gói công việc trong phạm vi đó (NULL = dùng Mode mặc định của Contract).", "WorkPackage.contract_mode_id → ContractMode.id"),
        ("Contract 1 — n GateAssessment ◆", "Một hợp đồng có nhiều lần đánh giá Stage-Gate (chỉ 1 lần hiện hành).", "GateAssessment.contract_id → Contract.id"),
        ("GateAssessment 1 — n GateItem ◆", "Một lần đánh giá có 14 mục checklist R1–R14.", "GateItem.gate_assessment_id → GateAssessment.id"),
        ("Contract 1 — n WorkPackage ◆", "Một hợp đồng chia nhiều gói công việc.", "WorkPackage.contract_id → Contract.id"),
        ("WorkPackage 1 — n Task ◆", "Một gói công việc có nhiều công tác.", "Task.work_package_id → WorkPackage.id"),
        ("Contract 1 — n Shift ◆", "Một hợp đồng tổ chức nhiều ca làm việc.", "Shift.contract_id → Contract.id"),
        ("Worker 1 — n WorkerAssignment ◆", "Một lao động có nhiều phân công (qua các hợp đồng/ca/công tác).", "WorkerAssignment.worker_id → Worker.id"),
        ("Contract 1 — n WorkerAssignment ◆", "Một hợp đồng phân công nhiều lao động.", "WorkerAssignment.contract_id → Contract.id"),
        ("Worker 1 — n WorkHoursRecord ◆", "Một lao động có nhiều bản ghi giờ (theo tuần/hợp đồng).", "WorkHoursRecord.worker_id → Worker.id"),
        ("Contract 1 — n WorkHoursRecord ◆", "Một hợp đồng có nhiều bản ghi giờ (nguồn tính tổng giờ TRIR/LTIR).", "WorkHoursRecord.contract_id → Contract.id"),
        ("Requirement 1 — n RequirementVersion ◆", "Một yêu cầu có nhiều phiên bản giá trị (chỉ 1 phiên bản hiện hành).", "RequirementVersion.requirement_id → Requirement.id"),
        ("CriticalControl 1 — n ControlVerificationRecord ◆", "Một kiểm soát trọng yếu được kiểm chứng nhiều lần (lịch sử hiệu lực).", "ControlVerificationRecord.critical_control_id → CriticalControl.id"),
        ("Contract 1 — n Scorecard (theo hợp đồng) ◆", "Một hợp đồng có 1 thẻ điểm/tháng (chấm theo hợp đồng trước, rồi tổng hợp cấp pháp nhân).", "Scorecard.contract_id → Contract.id"),
        ("Contractor 1 — n Prequalification", "Một nhà thầu có nhiều bản tiền kiểm (mỗi gói 1 bản).", "Prequalification.contractor_id → Contractor.id"),
        ("Contractor 1 — n Worker", "Một nhà thầu quản lý nhiều lao động; một lao động tại 1 thời điểm thuộc 1 nhà thầu trực tiếp.", "Worker.contractor_id → Contractor.id"),
        ("Contractor 1 — n Equipment", "Một nhà thầu sở hữu nhiều thiết bị.", "Equipment.contractor_id → Contractor.id"),
        ("Contractor 1 — n Scorecard", "Một nhà thầu có 1 thẻ điểm/tháng (lưu lịch sử).", "Scorecard.contractor_id → Contractor.id"),
        ("Contractor 1 — n Demobilization", "Một nhà thầu rút quân theo từng hợp đồng.", "Demobilization.contractor_id → Contractor.id"),
        ("Contractor 1 — n Complaint ★", "Một nhà thầu liên quan nhiều khiếu nại (có thể NULL).", "Complaint.contractor_id → Contractor.id"),
        ("Contractor 1 — n Contractor (cây thầu phụ) — ĐÃ XÓA ở V1.1", "Cây thầu phụ cũ qua parent_contractor_id đã xóa; nay ghi bằng ContractRelationship ◆ theo từng hợp đồng.", "ContractRelationship (V1.1)"),
        ("Contract 1 — n HSEPlan", "Một hợp đồng có nhiều phiên bản HSSE Plan (chỉ 1 hiệu lực).", "HSEPlan.contract_id → Contract.id"),
        ("Contract 1 — n SWMS", "Một hợp đồng có nhiều SWMS.", "SWMS.contract_id → Contract.id"),
        ("Contract 1 — n PTW", "Một hợp đồng có nhiều giấy phép.", "PTW.contract_id → Contract.id"),
        ("Contract 1 — n MoC", "Một hợp đồng có nhiều MoC.", "MoC.contract_id → Contract.id"),
        ("Contract 1 — n Incident", "Một hợp đồng có nhiều sự cố (ghi trực tiếp qua contract_id — V1.1).", "Incident.contract_id → Contract.id"),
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
        ("Contract n — n Worker", "Qua thực thể WorkerAssignment ◆ (phân công theo hợp đồng/ca/công tác).", "WorkerAssignment (V1.1)"),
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
<tr><td><b>RC-02</b></td><td><b>Không xóa Contractor khi còn Contract đang thi công hoặc còn ContractRelationship đang hiệu lực.</b> Xóa (D) chỉ A1, chỉ bản ghi nháp/sai sót có ghi chú; bản ghi đã phê duyệt/đã đóng không xóa được — chỉ ghi chú hủy / thay thế.</td><td>FK + trigger chặn DELETE khi tồn tại Contract có lifecycle_state ≠ Đã đóng hợp đồng, hoặc ContractRelationship có status ∈ {Đã phê duyệt, Tạm đình chỉ}; mọi lần D sinh AuditTrailEntry.</td><td>File 07 §2.3; nhiệm vụ</td></tr>
<tr><td><b>RC-03</b></td><td><b>Không cho “cho phép làm việc” khi thiếu mục Stage-Gate bắt buộc.</b> <code>Contract.stage_gate_state</code> chỉ chuyển sang Đủ điều kiện khi R1–R14 đủ (bằng chứng đính kèm); 5 mục R1/R3/R6/R7/R12 không bao giờ được “Đạt có điều kiện”.</td><td>Rules Engine kiểm tra checklist trước khi chuyển trạng thái (file 04 §3.1); ngoại lệ chỉ bằng văn bản của A1 (BR-04).</td><td>File 06 §3.2; BRS BR-04</td></tr>
<tr><td><b>RC-04</b></td><td><b>Trùng lặp lao động / giờ / sự cố (D-1…D-4).</b> D-1: cùng <code>Worker.code</code> có 2 <code>WorkHoursRecord</code> ◆ trong 1 tuần do 2 nhà thầu khác nhau báo (khác <code>source_contractor_id</code>) → đánh dấu nghi ngờ trùng. D-2: tổng giờ EPC ≈ tổng giờ NTP (chênh ≤ <code>DUNG_SAI_TRUNG_LAP_GIO</code> 8 giờ/người/tuần — PROPOSED) mà cả hai đều tính vào tổng → đánh dấu. D-3: cùng sự cố do cả EPC và NTP báo (khớp ngày + khu vực + người liên quan) → 1 <code>Incident.id</code> duy nhất. D-4: số lao động EPC báo &gt; số thẻ ID hiệu lực của EPC + NTP trực thuộc → cờ trùng/thừa.</td><td>UNIQUE (<code>WorkHoursRecord.worker_id</code>, <code>week_code</code>, <code>contract_id</code>) cho dòng giờ; trigger đối chiếu khi nhập giờ/sự cố; tạo <code>DuplicateCase</code> ★, giữ nguyên cả hai bản gốc, không tự xóa/không tự chọn; xử lý trong 7 ngày (PROPOSED) — quá hạn thì số liệu bị khóa khỏi dashboard tháng.</td><td>File 09 §6; 10-mock-data.json (DUP-001/DUP-002)</td></tr>
<tr><td><b>RC-05 (V1.1 — thay thế)</b></td><td><b>Bốn đầu ra scorecard riêng biệt — KHÔNG khóa hạng (G-1/G-2/G-3 đã xóa).</b> Cơ chế cũ (V1.0 — ĐÃ XÓA, chỉ còn chú thích lịch sử): G-1 khóa hạng tối đa C khi có CC mất hiệu lực; G-2 khóa hạng tối đa D khi có tử vong (FAT); G-3 khóa hạng tối đa C khi có cờ tạm đình chỉ. Cơ chế mới (V1.1, file 09 §3.3): mỗi sự kiện đi đúng đầu ra của nó — CC Mất hiệu lực → Critical Control Status ghi số CC mất hiệu lực + Operating Eligibility “Tạm dừng có điều kiện” (phạm vi CC đó) + Stop Work theo phạm vi; FAT trong kỳ → Operating Eligibility “Tạm đình chỉ toàn bộ” chờ điều tra + quyết định A1 + Contractual Status “Đề xuất Do Not Use”; hợp đồng Tạm đình chỉ → Operating Eligibility “Tạm đình chỉ toàn bộ” (chính trạng thái vận hành, không phải hạng điểm). Performance Rating chỉ giảm qua điểm band nhóm Critical Control Performance (có CC mất hiệu lực → 0đ) — hạng cuối vẫn là kết quả số học, không bị khóa. Không dùng điểm số để hợp thức hóa tiếp tục thi công khi mất kiểm soát trọng yếu.</td><td>Tính trong KPI Engine khi chốt <code>Scorecard</code> tháng: ghi đủ 4 đầu ra + TRIR/LTIR riêng; cờ đỏ đi kèm mọi bản in/xuất có CC mất hiệu lực / đình chỉ — không được xuất mà giấu cờ. Gỡ dừng việc chỉ khi CC xác minh lại hiệu lực (B1/B2/B3 + A6 xác nhận, file 09 §3.5 T-11).</td><td>File 09 §3.3; OWNER DECISION V1.1 Q2</td></tr>
<tr><td><b>RC-06</b></td><td><b>CAPA có đúng 1 nguồn chính.</b> <code>CAPA.source_type</code> ∈ {NCR, Incident, Audit} và đúng 1 trong 3 FK (<code>ncr_id</code>/<code>incident_id</code>/<code>audit_id</code>) được set — 2 FK còn lại NULL.</td><td>CHECK constraint trên bảng CAPA.</td><td>File 06 §3.3</td></tr>
<tr><td><b>RC-07</b></td><td><b>Một hợp đồng một kỳ chỉ có 1 thẻ điểm; một nhà thầu một kỳ chỉ có 1 thẻ điểm cấp pháp nhân.</b> UNIQUE (<code>Scorecard.contractor_id</code>, <code>contract_id</code>, <code>period_month</code>) cho thẻ điểm hợp đồng; UNIQUE (<code>Scorecard.contractor_id</code>, <code>period_month</code>) khi <code>contract_id</code> NULL (thẻ điểm pháp nhân). Tổng trọng số scorecard phải = 100 (hệ thống từ chối lưu bộ trọng số có tổng ≠ 100). Thẻ điểm pháp nhân chỉ chốt khi mọi thẻ điểm hợp đồng của kỳ đã chốt (quy tắc tổng hợp do file 09).</td><td>UNIQUE + CHECK trên <code>weights_snapshot</code> (tổng trọng số = 100); trigger chặn chốt thẻ điểm pháp nhân khi còn thẻ điểm hợp đồng chưa chốt.</td><td>File 09 §3.2; V1.1 P0-01</td></tr>
<tr><td><b>RC-08</b></td><td><b>Không đóng NCR/CAPA bằng lời cam kết.</b> Chuyển sang Đóng bắt buộc có <code>verification_doc_id</code> (biên bản xác minh) + người xác minh khác người thực hiện khắc phục.</td><td>CHECK + trigger; người xác minh ≠ người thực hiện (so <code>updated_by</code> với EPC thực hiện).</td><td>File 06 §3.3; file 07 §2.3</td></tr>
<tr><td><b>RC-09</b></td><td><b>Không gỡ Stop Work sai thẩm quyền.</b> <code>StopWork.released_by_id</code> chỉ được là A1 hoặc A2 được A1 ủy quyền bằng văn bản (kiểm tra bảng <code>Delegation</code> ★ còn hiệu lực). EPC không tự gỡ lệnh dừng của CĐT.</td><td>Trigger kiểm tra vai trò + ủy quyền còn hiệu lực trước khi chuyển sang Đã gỡ.</td><td>File 06 §3.4; file 07 §1.6 dòng 6.14</td></tr>
<tr><td><b>RC-10</b></td><td><b>Ngưỡng chưa duyệt không chặn/phạt.</b> <code>Requirement.status</code> ∈ {Đề xuất, Chờ phê duyệt} → Rules Engine chỉ hiển thị kèm nhãn, không dùng để chặn Stage-Gate, không dùng để tính điểm loại nhà thầu.</td><td>Rules Engine chỉ đọc Requirement có status = Đang áp dụng khi chặn/phạt; kiểm thử: đổi ngưỡng trong Register → hành vi cảnh báo/chặn đổi theo (FRS PF-05.4).</td><td>FRS PF-05.4; BRS P4</td></tr>
<tr><td><b>RC-11</b></td><td><b>MoC chưa phê duyệt thì không thực hiện; HSE Plan chưa cập nhật thì MoC chưa đóng.</b> <code>MoC.status = 'Đã thực hiện'</code> bắt buộc <code>hse_plan_updated = TRUE</code>.</td><td>CHECK + trigger (file 06 §3.5 chuyển 5.5).</td><td>File 06 §3.5</td></tr>
<tr><td><b>RC-12</b></td><td><b>Induction 100% mới vào công trường.</b> <code>Worker.induction_completed = FALSE</code> → không được ghi nhận vào công trường (Stage-Gate R7 thiếu); chứng chỉ hết hạn → lao động đó không được làm công việc yêu cầu chứng chỉ đó.</td><td>Rules Engine kiểm tra R7 trong checklist huy động; <code>TrainingRecord.expiry_date</code> quá hạn → cờ đỏ + khóa mềm theo vai trò.</td><td>NSRP-0210 §2; file 09 KPI-D8/D9</td></tr>
<tr><td><b>RC-13</b></td><td><b>AuditTrailEntry bất biến.</b> Không UPDATE/DELETE trên bảng này ở tầng database (revoke quyền + trigger chặn). Mọi thay đổi số liệu (KPI, scorecard, NCR, PTW) đều sinh AuditTrailEntry mới ghi giá trị cũ → mới.</td><td>Quyền DB + trigger; kiểm thử AC-11: 100% hành động có log, 0 khả năng sửa/xóa log.</td><td>FRS PF-07.1; file 09 §7.1</td></tr>
<tr><td><b>RC-14</b></td><td><b>Không chốt tháng khi còn tồn đọng kiểm soát.</b> Không chốt <code>KpiSnapshot</code> khi còn: bản ghi “Nghi ngờ trùng” chưa xử lý; CriticalControl chưa xác minh trạng thái trong tháng; Incident chưa có trạng thái điều tra; NCR đến hạn chưa rõ trạng thái.</td><td>CHECK trong quy trình chốt tháng (KPI Engine); dashboard hiển thị “chưa chốt” khi thiếu 1 mục.</td><td>File 09 §7.4</td></tr>
<tr><td><b>RC-15 (V1.1)</b></td><td><b>Bảo mật dữ liệu cá nhân — số giấy tờ tùy thân của lao động.</b> 1. Hash không phải dữ liệu ẩn danh: số CMND/CCCD/hộ chiếu chỉ lưu dạng HMAC có khóa bí mật ở backend trong trường <code>Worker.national_id_hmac</code>, kèm ngày sinh để đối chiếu trùng lặp (khóa trùng D-1). HMAC — kể cả hash thông thường — không được coi là dữ liệu ẩn danh; đó là dữ liệu giả danh (pseudonymised): vẫn là dữ liệu cá nhân, vẫn có thể liên kết lại với một người cụ thể khi kết hợp với ngày sinh, tên, nhà thầu hoặc các trường khác, và vẫn chịu đầy đủ quy tắc phân quyền, ghi log truy cập và tách môi trường như dữ liệu cá nhân. 2. Không khôi phục được số gốc từ HMAC — và không tuyên bố ngược lại: HMAC là một chiều, không ai — kể cả A1, A10 hay HR — có thể xem lại số giấy tờ gốc từ <code>Worker.national_id_hmac</code>. Hệ thống không có chức năng 'xem số gốc', 'giải mã' hay 'hiển thị số giấy tờ' từ HMAC. Khi cần đối chiếu giấy tờ thật, người có thẩm quyền nhập lại số từ bản gốc do lao động xuất trình → hệ thống tính HMAC của số vừa nhập (cùng khóa, cùng cách chuẩn hóa) → so sánh với HMAC đã lưu → chỉ trả 'khớp / không khớp', không hiển thị số đã nhập sau khi so sánh. Lần đối chiếu này được ghi log (ai, lúc nào, worker nào, kết quả, lý do). 3. Không lưu số gốc dạng text thường trong database, file, log hay bản sao lưu. Khóa bí mật HMAC quản lý như secret: lưu riêng khỏi database, qua biến môi trường/secrets manager của project, không lưu trong code hay file tĩnh; việc đổi khóa phải được ghi nhận và có kế hoạch tính lại HMAC, không tự ý đổi. 4. Tách dữ liệu thật khỏi demo, log và AI: (a) demo và dữ liệu giả lập chỉ dùng số giấy tờ giả lập và HMAC giả lập; (b) log và <code>AuditTrailEntry</code> không chứa số giấy tờ gốc, HMAC hay ngày sinh đầy đủ; (c) AI Assistant không được nhận <code>Worker.national_id_hmac</code>, ngày sinh hay số giấy tờ — kể cả qua RAG hay prompt; câu hỏi về một lao động cụ thể chỉ trả lời bằng mã Worker và trạng thái hồ sơ. 5. Quyền đối chiếu và trạng thái: truy vấn trùng lặp (D-1) chạy trên HMAC, không hiển thị số gốc cho bất kỳ ai. Quyền chạy đối chiếu chỉ thuộc A10/HR theo file 07, mỗi lần phải có lý do và ghi log. Trạng thái: DESIGN ACCEPTED theo OWNER DECISION V1.1 (Q-KT6) cho thiết kế MVP; việc dùng dữ liệu cá nhân thật trong vận hành chính thức vẫn PENDING PROJECT APPROVAL.</td><td>Thiết kế trường <code>Worker.national_id_hmac</code> + kiểm tra quyền đối chiếu (chỉ A10/HR, có lý do + log) + tách môi trường demo/vận hành + cấm AI nhận HMAC/ngày sinh (FRS PF-10, file 04 §7.4).</td><td>Q-KT6 — OWNER DECISION V1.1 (RC-15 văn bản thay thế nguyên văn của Worker C; điều chỉnh bắt buộc đã áp dụng: không còn cụm “hash có muối/salted hash” — dùng “HMAC có khóa bí mật ở backend”; trường là <code>Worker.national_id_hmac</code>, không phải <code>Worker.national_id_hash</code>)</td></tr>
<tr><td><b>RC-16</b></td><td><b>Quan hệ thầu phụ duy nhất + đúng thẩm quyền (V1.1).</b> Một bộ ba (<code>contract_id</code>, <code>subcontractor_id</code>, <code>parent_contractor_id</code>) chỉ có 1 <code>ContractRelationship</code> đang hiệu lực (status ∈ {Đề xuất, Đang đánh giá, Đã phê duyệt, Tạm đình chỉ}); <code>parent_contractor_id</code> phải là bên giữ hợp đồng hoặc NTP cấp trên trong cùng chuỗi; từ chối quan hệ chỉ A1 quyết (N-05); lý do từ chối bắt buộc khi status = Từ chối.</td><td>UNIQUE (<code>contract_id</code>, <code>subcontractor_id</code>, <code>parent_contractor_id</code>) với điều kiện đang hiệu lực (partial unique index); CHECK + trigger kiểm tra vai trò khi chuyển sang Từ chối.</td><td>V1.1 P0-01; file 03 N-05; GĐ0 §5.2 (G9)</td></tr>
<tr><td><b>RC-17</b></td><td><b>Stage-Gate có bằng chứng từng mục; 5 mục khóa cứng không bao giờ “Đạt có điều kiện” (V1.1).</b> <code>GateItem</code> có <code>is_hard_gate = TRUE</code> (R1/R3/R6/R7/R12) thì status không được = Đạt có điều kiện; <code>GateAssessment.result</code> phải khớp trạng thái các mục (có 1 mục Không đạt → result không được = Đủ điều kiện); chỉ 1 <code>GateAssessment.is_current = TRUE</code> mỗi hợp đồng; <code>Contract.stage_gate_state</code> luôn bằng result của lần đánh giá hiện hành.</td><td>CHECK + trigger trên GateItem/GateAssessment/Contract; Rules Engine kiểm tra checklist trước khi chuyển trạng thái (file 04 §3.1).</td><td>V1.1 P0-02; file 06 §3.2; BRS BR-04</td></tr>
<tr><td><b>RC-18</b></td><td><b>Giờ làm việc không trùng, không tự xóa nghi ngờ trùng (V1.1).</b> UNIQUE (<code>WorkHoursRecord.worker_id</code>, <code>week_code</code>, <code>contract_id</code>); bản ghi status = Nghi ngờ trùng chỉ được chuyển sang Đã xác nhận bởi A10 sau khi <code>DuplicateCase</code> liên quan đã xử lý; không được xóa/sửa giờ của tuần đã chốt tháng.</td><td>UNIQUE + trigger; kiểm thử: nhập 2 dòng giờ cùng người/cùng tuần/cùng hợp đồng → hệ thống từ chối dòng thứ hai.</td><td>V1.1 P0-02; file 09 §6</td></tr>
<tr><td><b>RC-19</b></td><td><b>Ngưỡng chỉ đổi bằng phiên bản mới, không sửa giá trị cũ (V1.1).</b> <code>RequirementVersion</code> append-only (không UPDATE/DELETE); chỉ 1 phiên bản <code>is_current = TRUE</code> mỗi Requirement; <code>Requirement.value_text/value_number</code> luôn bằng phiên bản hiện hành; đổi ngưỡng bắt buộc có <code>change_reason</code> + người phê duyệt (A1).</td><td>UNIQUE partial (<code>requirement_id</code>) với is_current = TRUE; trigger đồng bộ giá trị hiện hành; kiểm thử AC: đổi ngưỡng → phiên bản cũ còn nguyên, tra cứu theo ngày ra đúng giá trị đã áp dụng.</td><td>V1.1 P0-02; FRS PF-07.4</td></tr>
<tr><td><b>RC-20</b></td><td><b>Sổ phê duyệt thống nhất, không quyết “miệng” (V1.1).</b> Mọi chuyển trạng thái phê duyệt (tiền kiểm, HSSE Plan, SWMS, MoC, Stage-Gate, NCR, quan hệ thầu phụ) đều sinh 1 dòng <code>ApprovalRecord</code> (không có dòng này thì trạng thái phê duyệt không có hiệu lực); <code>ApprovalRecord</code> append-only; quyết theo ủy quyền bắt buộc có <code>delegation_id</code> còn hiệu lực tại <code>decided_at</code>; Từ chối bắt buộc có <code>reason</code>.</td><td>Trigger sinh ApprovalRecord khi chuyển trạng thái phê duyệt; CHECK delegation còn hiệu lực (so <code>Delegation.valid_from/valid_until</code>); kiểm thử: phê duyệt không có ApprovalRecord → trạng thái không đổi.</td><td>V1.1 P0-02; FRS PF-02.6, §1.3</td></tr>
<tr><td><b>RC-21</b></td><td><b>Vòng đời hợp đồng chỉ đi theo luồng cho phép (V1.1).</b> Đã trao thầu → Đang huy động → Đang thi công → Đang rút quân → Đã đóng hợp đồng; Tạm đình chỉ chỉ từ Đang huy động/Đang thi công và bắt buộc ghi <code>lifecycle_state_before_suspension</code>; gỡ đình chỉ quay lại đúng trạng thái trước; Đã đóng hợp đồng là trạng thái cuối (không chuyển tiếp, trừ ghi chú audit); không được chuyển thẳng từ Đã trao thầu sang Đang thi công khi Stage-Gate chưa Đủ điều kiện/Đạt có điều kiện.</td><td>Trigger kiểm tra chuyển trạng thái trên Contract (bảng chuyển đổi cho phép); mọi lần chuyển sinh AuditTrailEntry.</td><td>V1.1 P0-01; file 06 §3.2</td></tr>
<tr><td><b>RC-22</b></td><td><b>Phân công không chồng chéo trong một ca (V1.1).</b> Một lao động trong một ca (<code>shift_id</code>) chỉ có 1 <code>WorkerAssignment</code> đang hiệu lực cho 1 công tác; <code>assigned_to</code> (nếu có) ≥ <code>assigned_from</code>; phân công vào công tác bắt buộc công tác đó thuộc gói công việc của cùng hợp đồng.</td><td>UNIQUE partial (<code>worker_id</code>, <code>shift_id</code>) với status = Đang phân công; CHECK ngày; trigger kiểm tra Task → WorkPackage → Contract khớp nhau.</td><td>V1.1 P0-02</td></tr>
<tr><td><b>RC-23 (V1.1 — thay thế)</b></td><td><b>Kiểm chứng kiểm soát trọng yếu cập nhật đúng trạng thái + tư cách vận hành.</b> Mỗi dòng <code>ControlVerificationRecord</code> mới phải cập nhật <code>CriticalControl.status/last_verified_date/next_verification_date</code> theo result của nó; result = Mất hiệu lực → đánh giá lại Operating Eligibility ngay (RC-05: Tạm dừng có điều kiện theo phạm vi) + Stop Work phạm vi bị ảnh hưởng + thông báo A3 + trưởng khu + A2 (FR-6.2). Không còn “đánh giá lại chặn cứng G-1” — cơ chế khóa hạng G-1 đã xóa ở V1.1.</td><td>Trigger sau khi ghi ControlVerificationRecord; Rules Engine đánh giá lại Operating Eligibility của hợp đồng liên quan.</td><td>V1.1 P0-02; FRS FR-6.2; file 09 §3.3</td></tr></tr>\n<tr><td><b>RC-24 (V1.1 — mới, wave 2)</b></td><td><b>Nhiều Mode trong một hợp đồng (Q1).</b> <code>Contract.mode</code> là Mode mặc định của hợp đồng; mỗi dòng <code>ContractMode</code> ghi Mode áp dụng cho một (khu vực, phạm vi) và thắng Mode mặc định trong phạm vi đó; một (contract_id, zone, scope_text) chỉ có 1 <code>ContractMode</code> đang áp dụng (status = Đang áp dụng); <code>WorkPackage.contract_mode_id</code> (nếu có) xác định Mode của gói — NULL thì dùng Mode mặc định của Contract; quyết định Mode bắt buộc có <code>decided_by/decided_at/decision_basis</code>.</td><td>UNIQUE partial (contract_id, zone, scope_text) với status = Đang áp dụng; CHECK decided_by/decided_at/decision_basis bắt buộc; Rules Engine đọc Mode theo phạm vi khi kiểm tra quyền (file 07 §0.4) và Stage-Gate (file 06 §3.2).</td><td>Q1 — OWNER DECISION V1.1; file 05 §7 M10</td>
</table>
<div class="note"><b>Quy tắc vàng của toàn bộ §6:</b> ràng buộc nào cũng phải có <b>người + thời gian + lý do + bằng chứng</b> khi bị vi phạm hoặc khi được ngoại lệ — ngoại lệ không bao giờ là “tạm cho qua rồi bổ sung sau” không có hạn (BRS BR-04).</div>""")

    # §7 contradictions (same M1-M8, condensed, cross-ref file 04)
    h.append("""<h2 id="s7">7. Mâu thuẫn phát hiện (giữa các file đợt 1)</h2>
<p>Ghi lại đúng như đã thấy — <b>không tự ý sửa file của nhóm khác</b>. Chi tiết đầy đủ + cách kiến trúc xử lý xem file 04 §8; dưới đây là phần ảnh hưởng trực tiếp tới schema.</p>
<table><tr><th style="width:60px">Mã</th><th>Mâu thuẫn</th><th>Ảnh hưởng tới schema</th></tr>
<tr><td><b>M1</b></td><td>Ai đóng NCR? File 06 §3.3 + file 07 §2.2: A4 đóng (ĐỀ XUẤT chờ Q3) · File 09 §5: A6 quyết đóng NCR Major · BRS §7.6: A6 (Major) / A2-A4 (Minor/Observation — PROPOSED).</td><td><code>NCR.closed_by</code> + <code>closed_by_role</code> lưu chung chung, không hard-code vai trò; tham số <code>NCR_CLOSER</code>. <b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q3 P-A sửa đổi):</b> A6 quyết đóng NCR thông thường sau xác minh độc lập phù hợp; NCR Major: A6 rà soát hồ sơ + chuyên gia/trưởng khu có năng lực xác minh, A1 (hoặc người được ủy quyền hợp lệ) phê duyệt đóng.</td></tr>
<tr><td><b>M2</b></td><td>Đầu mối phê duyệt SWMS: Area Construction Manager (0250 §8.3) vs IPMT (0004 §7); file 07 ghi theo P-2 (IPMT CRA).</td><td><code>SWMS.approver_param</code> + <code>approved_by</code> ghi rõ phương án đã dùng. <b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q11):</b> Mode 2 — EPC phê duyệt SWMS thuộc phạm vi điều hành của EPC; chủ đầu tư kiểm tra tuân thủ yêu cầu hợp đồng + tính đầy đủ của kiểm soát trọng yếu theo rủi ro; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence theo hợp đồng; Ban HSSE không thay thế người có thẩm quyền phê duyệt kỹ thuật của EPC.</td></tr>
<tr><td><b>M3</b></td><td>Mốc sự cố 24h (0250 §10) vs 4h/5d/20d/60d (0120 §6).</td><td>Chỉ lưu 4 mốc 0120 trong <code>Incident</code> (reported_at, interim/final/capa_due); không tạo trường mốc 24h. <b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q12):</b> thông báo ngay; 4 giờ cho thông báo ban đầu bằng văn bản với sự cố lớn/tiềm năng cao (tham số demo); 24 giờ cho báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5/20/60 ngày tham chiếu NSRP-0120, cần xác nhận trước vận hành.</td></tr>
<tr><td><b>M4</b></td><td>Mock dùng trạng thái ngoài từ vựng chuẩn: NTP-14 lifecycle “Tạm đình chỉ” (file 06: đây là cờ, không phải trạng thái) · CC-10 “Suy giảm” (không có trong FR-6.2) · Incident mock dùng trạng thái tự do.</td><td><b>V1.1 — ĐÃ XỬ LÝ một phần:</b> “Tạm đình chỉ” nay là trạng thái của <code>Contract.lifecycle_state</code> (theo từng hợp đồng, kèm <code>lifecycle_state_before_suspension</code>); cờ <code>Contractor.suspended</code> đã xóa. “Suy giảm” đã có trong từ vựng file 06 §0.4 (bổ sung đợt đối chiếu chéo 11/12) và là kết quả kiểm chứng của <code>ControlVerificationRecord</code>. Dữ liệu mock V1.1 đã chuẩn hóa theo mô hình mới.</td></tr>
<tr><td><b>M5</b></td><td>NTP-27: tiền kiểm “Hết hạn” nhưng lifecycle “Đang thi công” (mock V1.1 đã sửa theo Q-KT7 — mock cũ để “Tạm đình chỉ”, mâu thuẫn với quy tắc không tự động đình chỉ khi hết hạn tiền kiểm).</td><td><b>ĐÃ XỬ LÝ theo OWNER DECISION V1.1 (Q-KT7):</b> tiền kiểm hết hạn → cờ đỏ trên Passport + chặn huy động mới + chặn mời thầu tiếp + yêu cầu tái đánh giá năng lực; KHÔNG tự động đình chỉ thi công đang diễn ra; đánh giá ngay tác động thực tế đến điều kiện an toàn. Tách Prequalification Status, Contract Lifecycle và Operating Eligibility.</td></tr>
<tr><td><b>M6</b></td><td>Ai nhập giờ/sự cố? File 09 §5: “A10 R (nhập)” vs BRS P2 / FRS PF-01.3: EPC nhập dữ liệu gốc.</td><td>Tách <code>Incident.reported_by_id</code> (người báo cáo) và <code>entered_by_id</code> (người nhập hệ thống); luồng chính EPC nhập qua Portal.</td></tr>
<tr><td><b>M7</b></td><td>Thang hạng scorecard 2 bộ từ: file 06 (Xuất sắc/Đạt/Cần cải thiện/Không đạt) vs file 09 + mock (A/B/C/D + điểm số).</td><td><code>Scorecard</code> lưu cả <code>grade_letter</code> (A–D) và <code>grade_label</code>; ánh xạ là PROPOSED. Cần anh chốt (Q2).</td></tr>
<tr><td><b>M8</b></td><td>Số học baseline workload A6 không khớp (24 giờ liệt kê vs 27 giờ tổng — file 12 §2.2, chênh 3 giờ không giải thích được).</td><td>Không ảnh hưởng schema; ghi nhận làm caveat — không dùng con số này để tính quy mô hạ tầng. <b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (X6):</b> 24 giờ là tổng các đầu việc đã liệt kê; 3 giờ chưa giải trình thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; 27 giờ là baseline bảo thủ dùng để stress test; báo cáo cả hai kịch bản 24 và 27 giờ; không tạo đầu việc giả để làm khớp số học (thuộc worker file 12).</td></tr>
<tr><td><b>M9</b></td><td><b>MỚI (V1.1 — do P0-01 tạo ra):</b> file 06 §0.4 (bản trước wave 2) vẫn định nghĩa “Vòng đời nhà thầu” với một <code>lifecycle_state</code> chung cấp nhà thầu + cờ “Tạm đình chỉ” cấp nhà thầu — không còn khớp schema V1.1 (vòng đời theo từng hợp đồng, “Tạm đình chỉ” là trạng thái hợp đồng).</td><td><b>ĐÃ XỬ LÝ ở wave 2 (Worker G):</b> file 06 V1.1 đã viết lại §0.4 + §2 theo vòng đời hợp đồng (G0–G7, GateAssessment/GateItem); ngôn ngữ vòng đời/đình chỉ cấp pháp nhân đã xóa khỏi file 06. File 09 §3.3 (G-3 cũ) đã thay bằng thiết kế 4 đầu ra ở wave 1. Trong file 05, <code>parent_contractor_id</code> chỉ còn trong ghi chú đã xóa (cây cũ) + trường hợp pháp của <code>ContractRelationship.parent_contractor_id</code> (bên giao thầu phụ theo hợp đồng — không phải cây pháp nhân).</td></tr>
<tr><td><b>M10</b></td><td><b>MỚI (V1.1 — do Q1 OWNER DECISION V1.1 tạo ra):</b> Q1 yêu cầu “hỗ trợ nhiều Mode theo địa điểm và phạm vi trong cùng một hợp đồng” + mỗi hợp đồng có quyết định Mode riêng — schema (bản trước wave 2) chỉ cho một <code>Contract.mode</code> + một <code>Contract.zone</code> cho mỗi hợp đồng.</td><td><b>ĐÃ GIẢI QUYẾT ở wave 2 (Worker G):</b> thêm bảng <code>ContractMode</code> (contract_id, zone, scope_text, mode, decided_by/at, decision_basis, status) — chọn bảng riêng thay vì ghi Mode ở <code>WorkPackage</code> vì quyết định Mode là quyết định cấp hợp đồng, phải tồn tại ngay khi trao thầu (trước khi chia gói); <code>WorkPackage.contract_mode_id</code> chỉ tham chiếu lại dòng áp dụng. Ràng buộc RC-24; quan hệ ở §5.2; ERD bổ sung hộp ContractMode.</td></tr>
<tr><td><b>M11</b></td><td><b>MỚI (V1.1 — do (b) OWNER DECISION V1.1 tạo ra):</b> (b) định nghĩa 5 nhóm điểm scorecard mới (Critical Control Performance 30% / Verification, Monitoring & Assurance 25% / Control of Work & SIMOPS 15% / NCR-CAPA 15% / Competency, Training & Contractual Compliance 15%) — không ánh xạ 1–1 sang các trường điểm thành phần cũ của <code>Scorecard</code> (score_lagging / score_leading / score_assurance / score_compliance / score_training).</td><td><b>ĐÃ GIẢI QUYẾT ở wave 2 (Worker G) theo file 09 §3.2:</b> đổi tên trường điểm thành phần — Critical Control Performance 30% → <code>score_cc_performance</code>; Verification, Monitoring & Assurance 25% → <code>score_assurance</code>; Control of Work & SIMOPS 15% → <code>score_cow</code>; NCR/CAPA & Corrective Action Effectiveness 15% → <code>score_corrective_action</code>; Competency, Training & Contractual Compliance 15% → <code>score_competency</code>; các trường cũ đã xóa; ánh xạ ghi đầy đủ trong <code>weights_snapshot</code> + 4 đầu ra (critical_control_status / operating_eligibility / contractual_status / trir / ltir / hours_worked).</td></tr>
</table>""")

    # §8 decisions
    h.append("""<h2 id="s8">8. Quyết định cần anh chốt</h2>
<table><tr><th style="width:70px">Mã</th><th>Quyết định</th><th>Đề xuất trong tài liệu này</th></tr>
<tr><td><b>Q-KT3a</b></td><td>Có bổ sung thực thể <code>Complaint</code> (PROPOSED) cho KPI-L6 không?</td><td>Bổ sung — vì không có thực thể thì KPI-L6 không tính được. Nếu không duyệt thì KPI-L6 chỉ theo dõi thủ công ngoài hệ thống (ghi rõ trong báo cáo). <b>ĐÃ DUYỆT theo OWNER DECISION V1.1 (Q-KT3)</b> — xem hàng Q-KT3 dưới đây.</td></tr>
<tr><td><b>Q-KT3b</b></td><td>Có bổ sung 4 thực thể PROPOSED còn lại (<code>Delegation</code>, <code>Notification</code>, <code>DuplicateCase</code>, <code>KpiSnapshot</code>) + 3 bảng trung gian PROPOSED không?</td><td>Bổ sung — lý do ở §1.1 và §5.1. Nếu không duyệt thực thể nào thì bỏ thực thể đó, không ảnh hưởng 26 thực thể chuẩn. <b>ĐÃ DUYỆT theo OWNER DECISION V1.1 (Q-KT3)</b> — xem hàng Q-KT3 dưới đây.</td></tr>
<tr><td><b>Q3</b></td><td>Ai đóng NCR (M1) — tham số <code>NCR_CLOSER</code>.</td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q3 P-A sửa đổi):</b> A6 quyết đóng NCR thông thường sau xác minh độc lập; NCR Major do A1 (hoặc người được ủy quyền hợp lệ) phê duyệt đóng sau khi A6 rà soát + chuyên gia/trưởng khu xác minh. Schema giữ tham số <code>NCR_CLOSER</code> để chạy được với mọi phương án ủy quyền.</td></tr>
<tr><td><b>Q11</b></td><td>Đầu mối phê duyệt SWMS duy nhất (M2).</td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q11):</b> Mode 2 — EPC phê duyệt SWMS; chủ đầu tư kiểm tra tuân thủ + kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence theo hợp đồng. Tham số <code>SWMS_APPROVER</code> = EPC_Mode2.</td></tr>
<tr><td><b>Q2/Q6</b></td><td>Bộ tiêu chí tiền kiểm + trọng số/ngưỡng scorecard + phân cấp NCR + tần suất audit.</td><td><b>ĐÃ TRẢ LỜI một phần theo OWNER DECISION V1.1:</b> Q2 — tiền kiểm tách 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status), không tự động khóa hạng C/D chỉ vì Stop Work hoặc mất hiệu lực kiểm soát; Q6 — phân loại NCR Major/Minor/Observation, TRIR 0,18 chỉ là tham số tham chiếu lịch sử, audit theo rủi ro; (b) — trọng số scorecard demo 30/25/15/15/15. Quy tắc tính điểm chi tiết + ánh xạ 5 nhóm (b) do file 09 chốt (xem M11). Không dùng ngưỡng chưa duyệt để chặn/phạt (RC-10).</td></tr>
<tr><td><b>Q7</b></td><td>Bộ quy tắc sinh mạng tối thiểu — có làm không?</td><td>Nếu duyệt thì thêm danh mục quy tắc vào <code>CriticalControl</code>; nếu không thì PH6 chạy với danh mục hiện tại.</td></tr>
<tr><td><b>Q-KT5</b></td><td><b>Mới (nhóm kiến trúc):</b> Trạng thái <code>CriticalControl</code> “Suy giảm” (M4) — giữ làm trạng thái riêng hay gộp vào “Hiệu lực” kèm cờ theo dõi? Trạng thái của <code>SIMOPSMeeting</code>, <code>InterfaceItem</code>, <code>Audit</code>, <code>TrainingRecord</code>, <code>Equipment</code>, <code>Demobilization</code>, <code>User</code> (file 06 không định nghĩa — đang để PROPOSED) — có chốt các trạng thái này không?</td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q-KT5):</b> trạng thái <code>CriticalControl</code> là 6 trạng thái — Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực; “Suy giảm” giữ làm trạng thái riêng (chỉ khi tiêu chí hiệu lực tối thiểu vẫn đáp ứng + có bằng chứng). Trạng thái của <code>SIMOPSMeeting</code>, <code>InterfaceItem</code>, <code>Audit</code>, <code>TrainingRecord</code>, <code>Equipment</code>, <code>Demobilization</code>, <code>User</code> vẫn giữ PROPOSED trong §2, chờ duyệt workflow.</td></tr>
<tr><td><b>Q-KT6</b></td><td><b>Mới (nhóm kiến trúc):</b> Lưu số CMND/hộ chiếu lao động dạng HMAC có khóa bí mật ở backend (RC-15) — có chấp nhận không lưu số gốc dạng text thường không? Ai được đối chiếu khi cần (chỉ trả khớp/không khớp, không xem số gốc)?</td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q-KT6):</b> không lưu số CCCD/hộ chiếu gốc theo mặc định; dùng Worker ID nội bộ; chống trùng theo giấy tờ (nếu cần) dùng HMAC có khóa bí mật ở backend, không dùng hash thông thường; không coi hash/HMAC là dữ liệu đã ẩn danh; đối chiếu giấy tờ gốc qua hệ thống hồ sơ có thẩm quyền + audit log; không đưa dữ liệu cá nhân vào demo/chatbot/log không cần thiết. Trường lưu HMAC đã đổi tên thành <code>Worker.national_id_hmac</code> (RC-15).</td></tr>
<tr><td><b>Q-KT7</b></td><td><b>Mới (nhóm kiến trúc):</b> Quy tắc tiền kiểm hết hạn khi đang thi công (M5) — chặn huy động mới + chặn mời thầu tiếp, hay chỉ cảnh báo?</td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q-KT7):</b> chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công; yêu cầu tái đánh giá năng lực; đánh giá ngay tác động thực tế đến an toàn. Mock V1.1 đã sửa NTP-27 (lifecycle → Đang thi công, quan hệ → Đã phê duyệt, Stage-Gate R1 → Đạt có điều kiện) để không còn mâu thuẫn; xem M5.</td></tr>
<tr><td><b>Q-KT8</b></td><td><b>Mới V1.1 (P0-01/P0-02):</b> Từ vựng trạng thái mới — vòng đời hợp đồng (<code>Đã trao thầu / Đang huy động / Đang thi công / Tạm đình chỉ / Đang rút quân / Đã đóng hợp đồng</code>), trạng thái phê duyệt quan hệ thầu phụ (<code>ContractRelationship.status</code>), trạng thái từng mục checklist (<code>GateItem.status</code>), trạng thái gói công việc / công tác / ca / phân công / giờ làm việc / phiên bản ngưỡng / quyết định phê duyệt — có chốt như PROPOSED trong file này không? Kèm theo: file 06 §0.4 và file 09 (cơ chế G-3 cũ) có cập nhật theo mô hình mới không (xem M9)?</td><td>Chốt các trạng thái PROPOSED trong §2 như thiết kế. <b>Cập nhật V1.1 (wave 2):</b> file 06 đã viết lại theo vòng đời hợp đồng (G0–G7) + CC 6 trạng thái; file 09 (wave 1) đã thay G-3 bằng thiết kế 4 đầu ra. Q-KT5 đã chốt xong từ vựng trạng thái <code>CriticalControl</code> (6 trạng thái); các từ vựng còn lại (quan hệ thầu phụ, GateItem, gói/công tác/ca/phân công/giờ/phiên bản ngưỡng/quyết định phê duyệt) vẫn chờ chốt.</td></tr>
<tr><td><b>Q-KT3</b></td><td><b>ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q-KT3):</b> 5 thực thể PROPOSED — <code>Complaint</code>, <code>Delegation</code>, <code>Notification</code>, <code>DuplicateCase</code>, <code>KpiSnapshot</code> — đã được duyệt (phương án 1). Nhãn PROPOSED trong file này giữ lại để truy xuất nguồn gốc (file 07); trạng thái phê duyệt thiết kế của 5 thực thể này nay là ĐÃ DUYỆT, không còn “chờ duyệt”.</td><td>Đã duyệt — giữ nhãn PROPOSED trong §1 vì lý do truy xuất nguồn gốc.</td></tr>
<tr><td><b>M10</b></td><td><b>Mới V1.1 (do Q1 OWNER DECISION V1.1):</b> một hợp đồng cần nhiều Mode theo địa điểm/phạm vi — thêm bảng <code>ContractMode</code> hay ghi Mode ở <code>WorkPackage</code>? (xem §7 M10).</td><td><b>ĐÃ GIẢI QUYẾT ở wave 2 (Worker G):</b> thêm bảng <code>ContractMode</code> (lý do ở §7 M10); ràng buộc RC-24. Không còn trình Independent Design Re-review quyết — đây là yêu cầu rõ của Q1, không phải mở rộng phạm vi.</td></tr>
</table>
<div class="note"><b>Tài liệu đi kèm:</b> <code>04-kien-truc-he-thong.html</code> (kiến trúc tổng thể, phương án backend khuyến nghị A, lộ trình GĐ0–GĐ3).
<b>Đầu vào đã dùng:</b> 01-brs.md · 02-frs.md · 06-workflow-state-machine.md · 07-raci-role-permission-matrix.md · 09-kpi-scorecard-canh-bao.md · 10-mock-data.json · 12-phan-tich-workload.md.
<b>Không viết code app, không sửa site, không đẩy git</b> — theo đúng phạm vi nhiệm vụ.</div>
""")

    # §9 proof (V1.1 P0-02)
    h.append("""<h2 id="s9">9. Chứng minh toàn vẹn, lịch sử và khả năng truy xuất (P0-02 — mới V1.1)</h2>
<p>Mục này chứng minh mô hình dữ liệu V1.1 đáp ứng 3 yêu cầu của verdict P0-02: <b>(9.1)</b> tính toàn vẹn — mọi quan hệ mới đều có ràng buộc thực thi ở tầng database; <b>(9.2)</b> lịch sử dữ liệu — mọi giá trị thay đổi theo thời gian đều giữ được lịch sử, không ghi đè mất dấu; <b>(9.3)</b> khả năng truy xuất — 7 truy vấn mẫu dưới đây chạy được trên schema này và trả lời được 7 câu hỏi truy xuất điển hình. Trong các truy vấn mẫu, mã nghiệp vụ (VD: <code>HĐ-EPC-02-2026</code>) được dùng thay cho UUID để đọc được; truy vấn thật nối qua <code>id</code> UUID.</p>
<h3>9.1. Ràng buộc toàn vẹn — từng thực thể mới giữ bằng cơ chế nào</h3>
<table><tr><th>Thực thể mới</th><th>Ràng buộc toàn vẹn (thực thi ở tầng database)</th><th>Mã ràng buộc (§6)</th></tr>
<tr><td><code>ContractRelationship</code> ◆</td><td>UK bộ ba (<code>contract_id</code>, <code>subcontractor_id</code>, <code>parent_contractor_id</code>) khi đang hiệu lực; 3 FK bắt buộc; <code>parent_contractor_id</code> phải thuộc chuỗi của hợp đồng; Từ chối chỉ A1 quyết + bắt buộc lý do.</td><td>RC-16, RC-02</td></tr>
<tr><td><code>GateAssessment</code> ◆ + <code>GateItem</code> ◆</td><td>Chỉ 1 lần đánh giá <code>is_current</code> mỗi hợp đồng; <code>Contract.stage_gate_state</code> luôn bằng result lần hiện hành; 5 mục khóa cứng R1/R3/R6/R7/R12 không được “Đạt có điều kiện”; mục Đạt/Đạt có điều kiện bắt buộc có <code>evidence_doc_id</code>.</td><td>RC-17, RC-03</td></tr>
<tr><td><code>WorkPackage</code> ◆ + <code>Task</code> ◆ + <code>Shift</code> ◆</td><td>Chuỗi FK Task → WorkPackage → Contract phải khớp nhau (không gắn công tác của gói A vào ca của hợp đồng B); <code>Task.swms_id</code> phải trỏ SWMS đã phê duyệt trước khi làm việc.</td><td>RC-01, RC-22</td></tr>
<tr><td><code>WorkerAssignment</code> ◆</td><td>Không 2 phân công đang hiệu lực cho cùng 1 lao động trong cùng 1 ca; <code>assigned_to</code> ≥ <code>assigned_from</code>; công tác phân công phải thuộc gói của cùng hợp đồng.</td><td>RC-22</td></tr>
<tr><td><code>WorkHoursRecord</code> ◆</td><td>UK (<code>worker_id</code>, <code>week_code</code>, <code>contract_id</code>); giờ tuần đã chốt tháng không được sửa/xóa; bản ghi “Nghi ngờ trùng” chỉ A10 gỡ sau khi <code>DuplicateCase</code> đã xử lý.</td><td>RC-04, RC-18</td></tr>
<tr><td><code>RequirementVersion</code> ◆</td><td>Append-only (không UPDATE/DELETE); chỉ 1 phiên bản <code>is_current</code> mỗi Requirement; giá trị hiện hành của <code>Requirement</code> luôn bằng phiên bản hiện hành; đổi ngưỡng bắt buộc lý do + người phê duyệt.</td><td>RC-19</td></tr>
<tr><td><code>ControlVerificationRecord</code> ◆</td><td>Mỗi dòng mới phải cập nhật <code>CriticalControl.status/last_verified_date/next_verification_date</code>; result = Mất hiệu lực → đánh giá lại Operating Eligibility ngay (RC-05) + Stop Work phạm vi + thông báo A3/trưởng khu/A2.</td><td>RC-23, RC-05</td></tr>
<tr><td><code>ApprovalRecord</code> ◆</td><td>Append-only; mọi chuyển trạng thái phê duyệt đều sinh 1 dòng (không có dòng này thì phê duyệt không hiệu lực); quyết theo ủy quyền bắt buộc <code>delegation_id</code> còn hiệu lực tại <code>decided_at</code>; Từ chối bắt buộc lý do.</td><td>RC-20</td></tr>
<tr><td><code>Contract</code> (vòng đời theo hợp đồng)</td><td>Chuyển trạng thái chỉ theo luồng cho phép (RC-21); Tạm đình chỉ bắt buộc ghi trạng thái trước; Đã đóng hợp đồng là trạng thái cuối; không chuyển sang Đang thi công khi Stage-Gate chưa đạt.</td><td>RC-21, RC-03</td></tr>
<tr><td><code>Scorecard</code> (theo hợp đồng)</td><td>UK (nhà thầu + hợp đồng + kỳ) cho thẻ điểm hợp đồng; UK (nhà thầu + kỳ) cho thẻ điểm pháp nhân; thẻ điểm pháp nhân chỉ chốt khi mọi thẻ điểm hợp đồng của kỳ đã chốt; tổng trọng số = 100; 4 đầu ra riêng biệt, không khóa hạng.</td><td>RC-07, RC-05</td></tr>
<tr><td><code>ContractMode</code> ◆ (wave 2)</td><td>UNIQUE partial (contract_id, zone, scope_text) với status = Đang áp dụng; decided_by/decided_at/decision_basis bắt buộc; WorkPackage.contract_mode_id tham chiếu dòng đang áp dụng.</td><td>RC-24</td></tr>
</table>
<h3>9.2. Lịch sử / versioning — dữ liệu nào giữ lịch sử ở đâu</h3>
<table><tr><th>Dữ liệu thay đổi theo thời gian</th><th>Bảng giữ lịch sử đầy đủ</th><th>Trường “hiện hành” rút gọn (để đọc nhanh)</th></tr>
<tr><td>Kết quả Stage-Gate của một hợp đồng</td><td><code>GateAssessment</code> ◆ (mỗi lần đánh giá 1 dòng) + <code>GateItem</code> ◆ (từng mục R1–R14)</td><td><code>Contract.stage_gate_state</code></td></tr>
<tr><td>Giá trị ngưỡng (tỉ lệ, KPI, thời hạn)</td><td><code>RequirementVersion</code> ◆ (mỗi lần đổi 1 dòng, kèm lý do + người phê duyệt)</td><td><code>Requirement.value_text/value_number</code></td></tr>
<tr><td>Trạng thái hiệu lực của kiểm soát trọng yếu</td><td><code>ControlVerificationRecord</code> ◆ (mỗi lần kiểm chứng 1 dòng)</td><td><code>CriticalControl.status/last_verified_date/next_verification_date</code></td></tr>
<tr><td>Quyết định phê duyệt (mọi thực thể)</td><td><code>ApprovalRecord</code> ◆ (mọi quyết định 1 dòng, kèm tham số + ủy quyền)</td><td><code>approved_by/approved_date</code> trên từng thực thể</td></tr>
<tr><td>Giờ làm việc (theo tuần/hợp đồng)</td><td><code>WorkHoursRecord</code> ◆ (mỗi tuần 1 dòng mỗi lao động mỗi hợp đồng)</td><td><code>Contract.hours_worked_ytd/hours_worked_month</code></td></tr>
<tr><td>Phân công lao động</td><td><code>WorkerAssignment</code> ◆ (mỗi phân công 1 dòng, có từ ngày–tới ngày)</td><td><code>Worker.contractor_id</code> (nhà thầu trực tiếp quản lý hiện tại)</td></tr>
<tr><td>Thẻ điểm theo tháng</td><td><code>Scorecard</code> (1 dòng mỗi kỳ mỗi hợp đồng + 1 dòng tổng hợp cấp pháp nhân) + <code>KpiSnapshot</code> ★ (snapshot đầu vào để tính lại)</td><td>— (bản thân thẻ điểm đã là lịch sử theo kỳ)</td></tr>
<tr><td>Phiên bản tài liệu (SWMS/HSE Plan/JSA)</td><td><code>Document</code> (1 dòng 1 phiên bản — xem §3.1)</td><td><code>HSEPlan/SWMS.document_id</code> (phiên bản hiệu lực)</td></tr>
<tr><td>Mọi thay đổi (tạo/sửa/phê duyệt/từ chối/xóa)</td><td><code>AuditTrailEntry</code> (append-only, không ai sửa/xóa — RC-13)</td><td>—</td></tr>
</table>
<div class="note"><b>Nguyên tắc lịch sử của toàn bộ §9.2:</b> không có giá trị nào bị ghi đè mất dấu — giá trị cũ luôn còn trong bảng lịch sử, giá trị mới chỉ được thêm bằng dòng mới (phiên bản mới / lần đánh giá mới / bản ghi mới). Trường “hiện hành” trên thực thể chính chỉ là bản sao rút gọn để đọc nhanh, luôn đồng bộ với dòng mới nhất của bảng lịch sử (trigger kiểm tra — RC-17/RC-19/RC-23).</div>
<h3>9.3. Truy vấn truy xuất mẫu — 7 câu hỏi điển hình, chạy được trên schema này</h3>
<p><b>Q1 — Cây thầu phụ của một hợp đồng (đệ quy, nhiều tầng):</b> EPC-02 giao cho những thầu phụ nào, và thầu phụ cấp 1 lại giao tiếp cho ai?</p>
<pre><code>WITH RECURSIVE cay_thau_phu AS (
  SELECT subcontractor_id, parent_contractor_id, 1 AS tang
  FROM ContractRelationship
  WHERE contract_id = (SELECT id FROM Contract WHERE code = 'HĐ-EPC-02-2026')
    AND status = 'Đã phê duyệt'
  UNION ALL
  SELECT r.subcontractor_id, r.parent_contractor_id, c.tang + 1
  FROM ContractRelationship r
  JOIN cay_thau_phu c ON r.parent_contractor_id = c.subcontractor_id
  WHERE r.contract_id = (SELECT id FROM Contract WHERE code = 'HĐ-EPC-02-2026')
    AND r.status = 'Đã phê duyệt'
)
SELECT * FROM cay_thau_phu;</code></pre>
<p><b>Q2 — Lịch sử Stage-Gate của một hợp đồng (từng mục R1–R14, từng vòng đánh giá):</b></p>
<pre><code>SELECT ga.assessment_round, ga.result, ga.assessed_date, gi.item_code, gi.status
FROM GateAssessment ga
JOIN GateItem gi ON gi.gate_assessment_id = ga.id
JOIN Contract c ON c.id = ga.contract_id
WHERE c.code = 'HĐ-EPC-02-2026'
ORDER BY ga.assessment_round, gi.item_code;</code></pre>
<p><b>Q3 — Toàn bộ lịch sử phê duyệt của một SWMS (ai quyết, vai trò gì, theo tham số nào):</b></p>
<pre><code>SELECT approval_step, approver_role, decision, decided_at, reason, parameter_applied
FROM ApprovalRecord
WHERE entity_type = 'SWMS' AND entity_code = 'SWMS-EPC02-118'
ORDER BY decided_at;</code></pre>
<p><b>Q4 — Giờ làm việc của một lao động qua các hợp đồng (tuần 49/2026 — đối chiếu D-1):</b></p>
<pre><code>SELECT w.code, c.code, whr.week_code, SUM(whr.hours_worked) AS tong_gio
FROM WorkHoursRecord whr
JOIN Worker w ON w.id = whr.worker_id
JOIN Contract c ON c.id = whr.contract_id
WHERE w.code = 'W-0001' AND whr.week_code = '2026-W49'
GROUP BY w.code, c.code, whr.week_code;</code></pre>
<p><b>Q5 — Lịch sử thay đổi một ngưỡng (giá trị nào đã áp dụng vào thời điểm nào):</b></p>
<pre><code>SELECT version_number, value_text, effective_from, effective_to, change_reason, is_current
FROM RequirementVersion
WHERE requirement_id = (SELECT id FROM Requirement WHERE code = 'REQ-001')
ORDER BY version_number;</code></pre>
<p><b>Q6 — Lịch sử kiểm chứng một kiểm soát trọng yếu (CC-07 đã mất hiệu lực khi nào, ai xác minh):</b></p>
<pre><code>SELECT verified_at, result, next_verification_date
FROM ControlVerificationRecord
WHERE critical_control_id = (SELECT id FROM CriticalControl WHERE code = 'CC-07')
ORDER BY verified_at;</code></pre>
<p><b>Q7 — Scorecard theo hợp đồng rồi tổng hợp cấp pháp nhân (kỳ 2026-12):</b></p>
<pre><code>SELECT contractor_id, contract_id, period_month, total_score, grade_final
FROM Scorecard
WHERE period_month = '2026-12' AND aggregation_level = 'Hợp đồng'
ORDER BY contractor_id, contract_id;</code></pre>
<pre><code>SELECT contractor_id, period_month, total_score, grade_final, source_contract_scorecard_ids
FROM Scorecard
WHERE period_month = '2026-12' AND aggregation_level = 'Pháp nhân';</code></pre>
<p class="small">Kết quả kỳ vọng trên dữ liệu mock V1.1: Q1 trả về NTP-02/NTP-04/NTP-07/NTP-13/NTP-17/NTP-18/NTP-19/NTP-24/NTP-26/NTP-34 (thầu phụ của EPC-02) + NTP-02 làm tiếp cho EPC-03; Q2 trả về 2 vòng đánh giá của HĐ-EPC-02-2026 (R2 = Đạt có điều kiện, 14 mục R1–R14); Q3 trả về quyết định phê duyệt SWMS-EPC02-118; Q4 trả về 2 dòng giờ của W-0001 tuần 2026-W49 (EPC-03 + NTP-01, 1 dòng “Nghi ngờ trùng” — DUP-001); Q5 trả về 2 phiên bản REQ-001; Q6 trả về 2 lần kiểm chứng CC-07 (Suy giảm → Mất hiệu lực); Q7 trả về 46 thẻ điểm hợp đồng + 45 thẻ điểm pháp nhân kỳ 2026-12 (NTP-02 có 2 thẻ điểm hợp đồng).</p>
<footer>
05 — Database Schema &amp; ERD · Contractor Command Center · LNG Nghi Sơn · DRAFT — CHỜ ANH DUYỆT · 11/12/2026 · Nhóm Kiến trúc &amp; Dữ liệu.<br>
43 thực thể (26 chuẩn file 07 + 5 PROPOSED + 11 mới V1.1 + 1 mới wave 2 ContractMode). Mọi số liệu quy mô đều là GIẢ ĐỊNH. Mọi ngưỡng chưa duyệt đều là tham số PROPOSED.
</footer>
</div>
</body>
</html>""")
    return "".join(h)

if __name__ == "__main__":
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(build())
    print("wrote", OUT, "entities:", len(E))
