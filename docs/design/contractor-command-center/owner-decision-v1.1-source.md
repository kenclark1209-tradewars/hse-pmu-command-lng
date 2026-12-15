OWNER DECISION V1.1

CONTRACTOR COMMAND CENTER — LNG NGHI SƠN

Ngày: 11/12/2026
Phạm vi: Hoàn thiện thiết kế V1.1 và phát triển MVP sau Independent Design Re-review.

0. Nguyên tắc phê duyệt

Sử dụng 32 quyết định dưới đây làm baseline thiết kế MVP.

Phân biệt bốn trạng thái:

* DESIGN ACCEPTED: chấp nhận phương án thiết kế.
* DEMO PARAMETER: tham số phục vụ giả lập và kiểm thử.
* PENDING PROJECT APPROVAL: cần cấp có thẩm quyền của dự án phê duyệt.
* VERIFIED REQUIREMENT: yêu cầu có căn cứ đã được kiểm chứng; không mặc nhiên đồng nghĩa với việc đã được phê duyệt áp dụng cho dự án.

Không đồng nhất phê duyệt thiết kế với phê duyệt vận hành chính thức.

Toàn bộ số liệu 45 nhà thầu, 3.000 lao động, 5 khu vực, 36 tháng và workload hiện tại vẫn là giả định.

⸻

I. NHÓM A — 7 QUYẾT ĐỊNH NỀN TẢNG MVP

Q1 — Contract Mode

Chọn phương án (2), có điều chỉnh.

* Mode 2 là mặc định đề xuất cho EPC thi công.
* Mode 1 áp dụng khi công việc chịu sự điều hành trực tiếp theo HSE-MS của chủ đầu tư hoặc đơn vị vận hành.
* Mode 3 chỉ xem xét với phạm vi phù hợp điều kiện đánh giá Mode 3, không mặc định cho tất cả hoạt động mua hàng.
* Mỗi hợp đồng phải có quyết định Mode riêng, căn cứ đánh giá rủi ro, năng lực nhà thầu và quyền kiểm soát công việc.
* Hỗ trợ nhiều Mode theo địa điểm và phạm vi trong cùng một hợp đồng.

Không hard-code giả định dự án có một hay nhiều tổng thầu EPC.

Q3 — Thẩm quyền và RACI

Chọn P-A sửa đổi, thay thế phương án P-A cũ.

* A2: xác nhận HSE readiness thông thường trong phạm vi được ủy quyền.
* A1: quyết định HSE readiness có điều kiện, chỉ đối với tồn tại không trọng yếu được phép xử lý sau.
* EPC: chịu trách nhiệm thực thi, giám sát và cấp PTW theo hệ thống áp dụng trong Mode 2.
* A4: điều phối Control of Work, PTW assurance, SIMOPS và giao diện; không làm thay EPC.
* A6: quản lý NCR/CAPA, phân cấp và quyết định đóng NCR thông thường sau khi có xác minh độc lập phù hợp.
* NCR Major: A6 rà soát hồ sơ, chuyên gia hoặc trưởng khu có năng lực xác minh, A1 hoặc người được ủy quyền hợp lệ phê duyệt đóng.
* Do Not Use và ngoại lệ: A6 đánh giá, A1 đưa ra ý kiến HSE; cấp có thẩm quyền hợp đồng/GĐDA quyết định, có tham vấn bộ phận hợp đồng và pháp lý.
* Mọi người có quyền dừng công việc không an toàn.
* Lệnh dừng của chủ đầu tư chỉ được gỡ bởi người có thẩm quyền, sau khi xác minh đầy đủ điều kiện khôi phục. EPC không tự gỡ lệnh của chủ đầu tư.

Tách rõ HSE readiness, quyền cấp PTW, quyền cho phép bắt đầu công việc, quyền gỡ Stop Work và quyền đình chỉ hợp đồng.

Tạo một Authority Matrix có phiên bản dùng chung cho API, workflow, RACI, UI và test.

Không cho phép ngoại lệ đối với yêu cầu pháp luật hoặc kiểm soát an toàn bắt buộc.

Q4 — Kiến trúc backend

Chọn phương án (1).

Kiến trúc ưu tiên:

* Vercel cho frontend và API phù hợp.
* PostgreSQL quản lý, ưu tiên đánh giá Supabase vì có Auth, RLS và Object Storage tích hợp.
* Database động ngay từ MVP.
* Demo và Operations tách riêng database, storage, credentials và quyền truy cập.
* Hỗ trợ mobile/iPad, offline capture và đồng bộ có kiểm soát.
* Có cơ chế xuất dữ liệu, sao lưu và khôi phục.

Không tạo dịch vụ trả phí, không đưa dữ liệu thật lên hệ thống và không triển khai production khi chưa được duyệt.

Q9 — Tổ chức Ban HSSE

Chọn V4A làm baseline thiết kế.

* 12 nhân sự Ban HSSE.
* Giữ A4 chuyên trách Control of Work & Interface.
* Giữ A6 System & Assurance Lead.
* Giữ A9 chuyên trách đào tạo và năng lực.
* Giữ A10 chuyên trách hồ sơ và dữ liệu.
* SEC ngoài biên chế 12 người, là điều kiện nguồn lực cần được BQLDA xác nhận.

Hệ thống phải hỗ trợ thay đổi tổ chức, kiêm nhiệm, ủy quyền, backup và phạm vi công việc mà không phải viết lại toàn bộ phần mềm.

Q-KT4 — Mua SaaS hay tự phát triển

Chọn phương án (1).

Tiếp tục tự phát triển MVP theo kiến trúc đã chọn. Không mở thêm một vòng nghiên cứu SaaS làm chậm tiến độ.

Có thể đánh giá SaaS trước khi quyết định đầu tư production, nhưng không phải điều kiện chặn thiết kế hoặc MVP.

Q-KT6 — Bảo vệ dữ liệu cá nhân

Chọn phương án mới, kết hợp tối thiểu hóa dữ liệu và định danh giả danh.

* Không lưu số CCCD/hộ chiếu gốc trong Contractor Command Center theo mặc định.
* Dùng Worker ID nội bộ.
* Nếu cần chống trùng theo giấy tờ, sử dụng định danh dẫn xuất có khóa bí mật như HMAC ở backend; không dùng hash thông thường đơn thuần.
* Không coi dữ liệu hash/HMAC là dữ liệu đã ẩn danh.
* Nếu cần đối chiếu giấy tờ gốc, truy cập hệ thống hồ sơ được phép lưu trữ theo thẩm quyền và có audit log.
* Không đưa dữ liệu cá nhân vào demo, chatbot AI hoặc log không cần thiết.
* Thiết kế chính sách lưu giữ, truy cập, chỉnh sửa và xử lý dữ liệu theo pháp luật hiện hành trước khi dùng thật.

(d) — Sử dụng Contractor Portal

Chọn phương án (1), có cơ chế dự phòng.

Portal là kênh quản lý hồ sơ chính thức đề xuất đưa vào hợp đồng EPC.

* EPC chịu trách nhiệm chất lượng và tính đầy đủ của dữ liệu.
* Hỗ trợ nhập Excel hàng loạt, kiểm tra lỗi trước khi gửi và tự phát hiện trùng lặp.
* Không chuyển công việc nhập liệu của EPC sang A10.
* Có quy trình tiếp nhận dự phòng khi mất mạng hoặc hệ thống gặp sự cố.
* Không được trì hoãn báo cáo sự cố hoặc dừng việc vì chưa nhập được portal.

Mục tiêu demo: tối thiểu 90% giao dịch qua portal và tối thiểu 90% hồ sơ đạt ngay lần đầu. Đây là mục tiêu đề xuất, chưa phải cam kết hợp đồng.

Sửa mô hình adoption 21% thành mô hình kết hợp khối lượng, tỷ lệ sử dụng, tỷ lệ lỗi và thời gian xử lý lại. Không dùng ngưỡng hòa vốn workload làm mục tiêu chất lượng.

⸻

II. NHÓM B — 21 QUYẾT ĐỊNH NGHIỆP VỤ

Q2 — Tiền kiểm và đánh giá nhà thầu

Chọn phương án (3), có điều chỉnh.

Tham khảo IOGP 423-01, đối chiếu tài liệu chính thức trước khi sử dụng như yêu cầu được xác nhận.

Tách thành:

1. Capability Assessment: năng lực trước trao thầu.
2. Performance Rating: hiệu quả thực hiện hợp đồng.
3. Critical Control Status: tình trạng kiểm soát trọng yếu.
4. Operating Eligibility: điều kiện được hoạt động.
5. Contractual Status: trạng thái và chế tài hợp đồng.

Điều kiện loại trừ chỉ áp dụng với tiêu chí bắt buộc đã được phê duyệt. Không mặc định điểm 0 ở bất kỳ tiêu chí thông thường nào đều dẫn đến loại nhà thầu.

Không tự động khóa hạng C/D chỉ vì một trạng thái Stop Work hoặc mất hiệu lực kiểm soát. Phải xử lý an toàn ngay tại phạm vi bị ảnh hưởng, độc lập với điểm hiệu quả.

Q5 — Thứ tự xây dựng quy trình còn thiếu

Chọn phương án mở rộng và thay đổi thứ tự ưu tiên.

P0 — trước khi đưa nghiệp vụ tương ứng vào sử dụng:

* Contractor HSE Management.
* Prequalification & Contractual HSE Requirements.
* HSE Bridging & Interface Management.
* Mobilization & Readiness Stage-Gate.
* Control of Work, PTW & SIMOPS.
* Critical Control Management.
* Audit, Inspection & Assurance.
* NCR/CAPA & Stop Work.
* Management of Change.
* Emergency Response & Readiness.

P1 — hoàn thiện trước giai đoạn liên quan:

* Environmental Management.
* Behavioral Safety.
* Recognition.
* Excavation.
* Alcohol/Drug/Smoking.
* Demobilization.
* Final Contractor Evaluation & Close-out.

Đây là thứ tự ưu tiên theo rủi ro và vòng đời, không sao chép máy móc thứ tự mã NSRP.

Quy trình mới phải ghi là dự thảo của LNG Nghi Sơn; không tuyên bố là bản gốc của NSRP nếu không có tài liệu gốc.

Q6 — KPI, audit và NCR

Chọn phương án sửa đổi theo rủi ro.

* EPC thực hiện verification theo kế hoạch công việc và rủi ro.
* Chủ đầu tư monitoring theo mẫu, ưu tiên công việc và kiểm soát trọng yếu.
* Họp đánh giá hiệu quả nhà thầu hằng tháng là baseline đề xuất.
* Audit định kỳ và đột xuất dựa trên rủi ro, năng lực, lịch sử không tuân thủ và thay đổi phạm vi.
* Phân loại NCR Major, Minor và Observation; nguy hiểm trực tiếp xử lý bằng Stop Work, không chờ phân loại NCR.
* TRIR 0,18 chỉ giữ làm tham số tham chiếu lịch sử, không phải chuẩn ngành hoặc điều kiện loại nhà thầu.
* KPI hành chính thông thường có thể dùng mục tiêu demo 90–95%.
* Kiểm soát trọng yếu bắt buộc phải đáp ứng đầy đủ, không áp dụng ngưỡng trung bình 90%.

Không quy định cứng tần suất audit cho mọi nhà thầu.

Q7 — Life-Saving Rules

Chọn phương án (1).

Xây dựng bộ quy tắc sinh mạng cấp dự án, ngắn, dễ hiểu, phù hợp với đánh giá rủi ro LNG Nghi Sơn.

Ưu tiên làm việc trên cao, nâng hạ, không gian hạn chế, công việc nóng, điện, cô lập năng lượng, đào đất, giao thông, vùng nguy hiểm và công việc trên mặt nước.

Phân biệt Life-Saving Rules với Critical Control và chế độ kỷ luật.

Vi phạm phải được xử lý theo mức độ rủi ro, điều tra công bằng và thẩm quyền; không tự động sa thải chỉ dựa trên lựa chọn của phần mềm.

Q8 — Ngôn ngữ

Chọn phương án (1), mở rộng.

Thiết kế i18n ngay từ MVP.

* Tiếng Việt mặc định.
* Có chuyển đổi VI/EN cho toàn bộ giao diện vận hành chính.
* Không hiển thị hai ngôn ngữ đồng thời trên mọi nút và bảng.
* Bảo toàn tài liệu tiếng Việt và tiếng Anh hiện có.
* Thuật ngữ chuyên ngành dùng bộ từ điển thống nhất.

Q10 — Security Coordinator

Chọn phương án (1) làm giả định ngân sách.

SEC ngoài 12 người, đề xuất bố trí trước giai đoạn huy động liên quan.

Phải thể hiện chi phí SEC trong tổng chi phí nguồn lực HSSE, dù sau này được hạch toán ở ngân sách HSE hay BQLDA.

Mức 55 triệu/tháng là giả định ngân sách, không phải mức lương hoặc chi phí được phê duyệt.

Không coi BQLDA đã cam kết bố trí SEC. Đây là điều kiện phải xác nhận trước vận hành.

Q11 — Phê duyệt SWMS

Chọn phương án mới thay cho P-1/P-2/P-3.

Trong Mode 2:

* EPC soạn, rà soát kỹ thuật, đánh giá rủi ro và phê duyệt SWMS thuộc phạm vi điều hành của EPC.
* Chủ đầu tư kiểm tra việc tuân thủ yêu cầu hợp đồng và tính đầy đủ của các kiểm soát trọng yếu theo rủi ro.
* Công việc đặc biệt có thể yêu cầu Owner hold point hoặc HSE concurrence theo hợp đồng.
* Bộ phận kỹ thuật/thi công chủ đầu tư rà soát nội dung kỹ thuật khi thuộc phạm vi trách nhiệm.
* Ban HSSE không thay thế người có thẩm quyền phê duyệt kỹ thuật của EPC.

Mode 1 hoặc trường hợp có quy định hợp đồng khác phải áp dụng Authority Matrix tương ứng.

Không thiết kế chủ đầu tư phê duyệt mọi SWMS của hàng chục nhà thầu theo mặc định.

Q12 — Mốc thời gian báo cáo sự cố

Chọn phương án (3), bổ sung phân tầng báo cáo.

* Thông báo ngay khi xảy ra sự cố theo kênh khẩn cấp phù hợp.
* Mốc 4 giờ cho thông báo ban đầu bằng văn bản đối với sự cố lớn/tiềm năng cao: tham số demo.
* Mốc 24 giờ có thể dùng cho báo cáo sơ bộ nếu quy trình dự án yêu cầu.
* Báo cáo tạm thời 5 ngày; báo cáo cuối cùng 20 ngày; báo cáo tiến độ hành động 60 ngày: tham chiếu NSRP-0120, cần xác nhận trước vận hành.
* Không hiểu 60 ngày là thời hạn chung được phép duy trì nguy hiểm hoặc trì hoãn mọi hành động khắc phục.
* Nghĩa vụ khai báo pháp luật và bên cho vay phải được xác định riêng theo đối tượng và loại sự cố.

Không dùng mốc nội bộ để thay thế thời hạn luật định.

Q13 — Can thiệp với nhà thầu phụ

Chọn phương án (1).

Chủ đầu tư có quyền kiểm chứng, yêu cầu khắc phục, dừng việc không an toàn và yêu cầu áp dụng biện pháp kiểm soát ra vào hoặc chế tài theo hợp đồng.

EPC chịu trách nhiệm quản lý nhà thầu phụ và thực hiện nghĩa vụ hợp đồng.

Người sử dụng lao động có trách nhiệm thực hiện kỷ luật lao động đúng pháp luật.

Tách biệt vi phạm cá nhân, NCR hệ thống, sự cố và chế tài hợp đồng. Không trao quyền sa thải lao động của nhà thầu cho Ban HSSE thông qua phần mềm.

Q14 — Backup khi A10 quá tải

Chọn phương án (1), kích hoạt sớm hơn.

* DCC BQLDA là nguồn hỗ trợ ưu tiên.
* A9 chỉ hỗ trợ công việc phù hợp khi năng lực và workload cho phép.
* Tự động phân loại hồ sơ, kiểm tra lỗi, nhắc hạn và trả hồ sơ sai về EPC.
* Cảnh báo khi workload dự kiến vượt 85–90% năng lực kế hoạch.
* Kích hoạt hỗ trợ khi dự báo vượt năng lực, hồ sơ tồn đọng ảnh hưởng mốc quan trọng hoặc chất lượng dữ liệu giảm đáng kể.
* Chuẩn bị phương án thuê ngoài xử lý dữ liệu nếu quá tải kéo dài.

Không đợi đủ ba tháng mới bắt đầu xử lý quá tải. Ba tháng là mốc đánh giá lại hiệu quả và định mức thời gian.

Q-KT1 — RPO, RTO và khả dụng

Chọn phương án phân tầng.

Baseline demo:

* RPO ≤24 giờ.
* RTO ≤4 giờ.
* Khả dụng mục tiêu 99%.

Đối với vận hành thật, đánh giá yêu cầu chặt hơn cho dữ liệu quyết định, Stop Work, hồ sơ bằng chứng và các nghiệp vụ trọng yếu trước khi chọn SLA dịch vụ.

Phải có phương án vận hành khi hệ thống ngừng hoạt động.

Không sử dụng Contractor Command Center như hệ thống bảo vệ an toàn vật lý duy nhất. Không tự mở khóa công việc khi hệ thống không kiểm tra được trạng thái.

Q-KT2 — Thông báo

Chọn phương án (1), mở rộng.

* Trong app và email.
* Thông báo thông thường gộp theo ngày.
* Việc khẩn cấp gửi ngay, có xác nhận đã tiếp nhận và cơ chế leo thang.
* Stop Work, sự cố nghiêm trọng và tình huống khẩn cấp phải có kênh liên lạc hiện trường độc lập như điện thoại/bộ đàm theo ERP.
* Có retry, chống gửi trùng và cảnh báo lỗi gửi.

Thông báo tự động không thay thế trách nhiệm liên lạc trực tiếp trong tình huống khẩn cấp.

Q-KT3 — Offline và năm thực thể bổ sung

Chọn phương án (1), sửa quy tắc xung đột.

Duyệt Complaint, Delegation, Notification, DuplicateCase và KpiSnapshot.

Bổ sung các cấu trúc dữ liệu được yêu cầu trong P0-02 của Independent Design Review.

Offline:

* Cho phép ghi nhận hiện trường, ảnh và bằng chứng khi mất mạng.
* Mỗi giao dịch có mã duy nhất và phiên bản dữ liệu.
* Không loại bỏ bản ghi khác nội dung chỉ vì trùng mã.
* Giữ đầy đủ các phiên bản xung đột để người có thẩm quyền phân xử.
* Không tự ghi đè quyết định phê duyệt hoặc trạng thái an toàn.
* Không phê duyệt huy động, gỡ dừng việc hay thay đổi ngưỡng kiểm soát trên dữ liệu offline chưa xác nhận.

Dừng việc tại hiện trường có hiệu lực ngay, không cần đợi đồng bộ hệ thống.

Q-KT5 — Trạng thái Critical Control

Chọn phương án (1), mở rộng state machine.

Sử dụng các trạng thái:

* Chưa xác minh.
* Có hiệu lực.
* Suy giảm.
* Mất hiệu lực.
* Chờ xác minh lại.
* Hết hiệu lực.

Suy giảm chỉ được áp dụng khi tiêu chí hiệu lực tối thiểu vẫn được đáp ứng và có bằng chứng.

Nếu không đáp ứng tiêu chí bắt buộc, chuyển mất hiệu lực và kiểm soát/dừng phạm vi công việc bị ảnh hưởng.

Bổ sung thời hạn kiểm chứng, người xác minh và lịch sử từng lần kiểm chứng.

Q-KT7 — Tiền kiểm hết hạn

Chọn phương án (1), sửa trạng thái vòng đời.

* Chặn mời thầu mới và huy động mới thuộc phạm vi bị ảnh hưởng.
* Yêu cầu tái đánh giá năng lực.
* Không tự động đình chỉ toàn bộ hoạt động đang thi công chỉ vì hết hạn hành chính.
* Đánh giá ngay tác động thực tế đến điều kiện an toàn.
* Nếu phát hiện mất năng lực hoặc điều kiện bắt buộc, hạn chế hoặc dừng đúng phạm vi.

Tách Prequalification Status, Contract Lifecycle và Operating Eligibility.

Sửa lại ví dụ NTP-27 trong mock data và test để không mâu thuẫn giữa hết hạn tiền kiểm và đình chỉ thi công.

(a) — Emergency Response

Chọn phương án (2) theo hướng workspace dùng chung dữ liệu.

Tạo Emergency Readiness Workspace riêng cho A8, không nhân bản dữ liệu từ các phân hệ khác.

Bao gồm:

* Emergency Response Plan.
* Lực lượng ứng cứu và năng lực theo ca.
* PCCC, cứu hộ, cứu nạn, y tế và chuyển viện.
* Cứu hộ trên cao, không gian hạn chế và trên mặt nước.
* Thiết bị ứng cứu và tình trạng sẵn sàng.
* Diễn tập, kết quả đánh giá và CAPA.
* Liên lạc khẩn cấp và giao diện phối hợp các EPC.
* Emergency readiness theo khu vực và loại công việc.

Liên kết với Stage-Gate, Critical Control, Training, Equipment và Incident.

Nếu công việc thiếu nguồn lực ứng cứu bắt buộc, không cho xác nhận sẵn sàng đối với phạm vi đó.

(b) — Công thức scorecard

Chọn phương án (2), sử dụng band điểm minh bạch cho MVP.

Trọng số demo đề xuất mới:

* Critical Control Performance: 30%.
* Verification, Monitoring & Assurance: 25%.
* Control of Work & SIMOPS: 15%.
* NCR/CAPA & Corrective Action Effectiveness: 15%.
* Competency, Training & Contractual Compliance: 15%.

Tổng 100%.

Các nhóm phải có định nghĩa, tử số, mẫu số, nguồn dữ liệu, quy tắc loại trừ và bằng chứng.

Không tự cho 100 điểm khi không có dữ liệu hoặc không có hoạt động được kiểm chứng. Hiển thị N/A hoặc insufficient data khi phù hợp.

TRIR/LTIR và các sự cố nghiêm trọng hiển thị riêng kèm giờ công, kỳ đánh giá và chất lượng dữ liệu.

Không sử dụng điểm số để hợp thức hóa việc tiếp tục thi công khi mất kiểm soát trọng yếu.

Công thức và ngưỡng xếp hạng phải có phiên bản, kiểm thử biên và được xác nhận trước khi dùng thật.

(e) — Mâu thuẫn và viện dẫn lỗi thời

Chọn phương án (1).

Rà soát toàn bộ M1–M10 và các mâu thuẫn phát hiện thêm.

* Kiểm chứng văn bản pháp luật hiện hành.
* Ghi rõ ngày kiểm chứng, nguồn gốc, phạm vi áp dụng và tình trạng hiệu lực.
* Phân biệt pháp luật, tiêu chuẩn, hướng dẫn ngành, quy trình tham khảo và nghĩa vụ hợp đồng.
* Không áp dụng chế tài dựa trên viện dẫn chưa kiểm chứng.

Riêng M7 về năng lực tiếng Anh: xác định yêu cầu theo vị trí, nhiệm vụ, giao diện phối hợp và rủi ro giao tiếp. Không mặc định mọi HSE Officer nhà thầu phụ phải thông thạo tiếng Anh như tài liệu cũ.

X1 — Tài khoản nhà thầu phụ

Chọn phương án (2).

Cấp tài khoản riêng theo nhu cầu và phạm vi hợp đồng.

* Nhà thầu phụ chỉ thấy dữ liệu được phép truy cập của mình.
* EPC quản lý các hợp đồng và nhà thầu phụ thuộc phạm vi trách nhiệm.
* Một pháp nhân có thể tham gia nhiều hợp đồng.
* EPC không bị mất trách nhiệm quản lý chỉ vì nhà thầu phụ có tài khoản riêng.
* Chủ đầu tư kiểm chứng và quản trị quyền theo Authority Matrix.

X2 — PSSR

Chọn phương án (1).

Không xác nhận Ready for Startup khi PSSR chưa đáp ứng các điều kiện an toàn, pháp lý và kỹ thuật bắt buộc.

Tồn tại không trọng yếu chỉ được phép chuyển sang punch list nếu có phân loại, biện pháp quản lý, thời hạn và phê duyệt hợp lệ.

Không cho A1 hoặc bất kỳ cá nhân nào dùng nút override để bỏ qua tồn tại trọng yếu.

Thẩm quyền khởi động thuộc cấp quản lý commissioning/operations/dự án được giao quyền. Ban HSSE thực hiện assurance và xác nhận phần trách nhiệm của mình.

X3 — Thiết bị chưa đủ điều kiện

Chọn phương án (1).

Không cho xác nhận thiết bị đủ điều kiện sử dụng khi thiếu đăng ký, kiểm định, kiểm tra hoặc chứng nhận bắt buộc theo loại thiết bị và công việc.

* Khóa đúng thiết bị và phạm vi sử dụng.
* Cảnh báo trước hạn.
* Hỗ trợ tái kiểm tra, cập nhật chứng chỉ, thay thế thiết bị.
* Không cho phép người giám sát tự override yêu cầu kiểm định bắt buộc.

Khóa trên phần mềm phải đi kèm biện pháp kiểm soát thực địa của EPC.

⸻

III. NHÓM C — 4 QUYẾT ĐỊNH CẦN DỮ LIỆU THỰC TẾ

(c) — Backup B1/B2/B3

Chọn phương án (4), có giới hạn.

Kết hợp:

* Chuẩn bị khung tư vấn/giám sát chuyên môn dự phòng.
* Đào tạo chéo theo năng lực thực tế.
* Điều phối lịch kiểm chứng và SIMOPS theo rủi ro.
* Giảm kiểm tra trùng lặp hoặc không cần thiết, không cắt giảm kiểm chứng bắt buộc.

Kích hoạt dự phòng ngay khi dự báo thiếu người cho công việc trọng yếu, không đợi thiếu người kéo dài hai tuần.

Theo mô hình 90,25 giờ nhu cầu hiện tại:

* Ba người: năng lực 96 giờ/tuần.
* Một người nghỉ: thiếu 26,25 giờ/tuần.
* Một người nghỉ và một người xử lý sự cố cả tuần: thiếu 58,25 giờ/tuần.

Đây là stress test giả định, không phải lịch làm việc thực tế.

Ngân sách 300 triệu cho nguồn lực dự phòng chưa được phê duyệt.

Nếu không bố trí đủ người có năng lực cho kiểm chứng bắt buộc, phải điều chỉnh kế hoạch công việc liên quan.

X4 — ISPS

Chọn phương án (3).

Giữ sẵn cấu trúc quản lý an ninh cảng và khả năng tích hợp ISPS.

Xác nhận phạm vi áp dụng với đơn vị quản lý cảng/cơ quan có thẩm quyền trước khi phê duyệt yêu cầu vận hành.

Không tự kết luận cảng LNG thuộc hoặc không thuộc ISPS khi chưa có thông tin pháp lý và phương án vận hành xác nhận.

X5 — Đội PCCC

Chọn phương án (3).

Xác định yêu cầu lực lượng PCCC cơ sở/chuyên ngành theo pháp luật hiện hành, loại công trình, giai đoạn thi công, phương án PCCC và ý kiến cơ quan có thẩm quyền.

Thiết kế hệ thống hỗ trợ cả đội cơ sở, đội chuyên ngành, nguồn lực EPC và nguồn lực thuê ngoài.

Không cố định 25 thành viên hoặc một cơ cấu lực lượng chưa được xác nhận.

Việc xác định nguồn lực ứng cứu phải hoàn thành trước giai đoạn có rủi ro liên quan.

X6 — Baseline A6

Chọn phương án đối chiếu minh bạch.

* 24 giờ là tổng các đầu việc đã liệt kê.
* 3 giờ chưa giải trình phải thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ.
* 27 giờ là baseline bảo thủ dùng để stress test, không phải tổng giờ đã được xác minh.
* Báo cáo cả hai kịch bản 24 và 27 giờ.
* Không tạo đầu việc giả để làm khớp số học.

⸻

IV. YÊU CẦU CẬP NHẬT HỒ SƠ V1.1

1. Đưa đủ 32 quyết định vào Decision Register và phiếu quyết định.
2. Với từng quyết định, ghi:
    * Lựa chọn cũ.
    * Lựa chọn V1.1.
    * Căn cứ thay đổi.
    * Phạm vi phê duyệt thiết kế.
    * Điều kiện cần xác nhận trước vận hành.
    * File, workflow, ERD, quyền và test bị ảnh hưởng.
3. Cập nhật đồng bộ 12 sản phẩm thiết kế, RTM, wireframe, mock data và generator.
4. Tạo REVIEW-RESPONSE.md đối chiếu từng phát hiện Independent Design Review, không chỉ báo cáo đã sửa.
5. Không áp dụng đồng thời quy tắc cũ và mới khi chúng mâu thuẫn.
6. Giữ đầy đủ phạm vi chức năng, nhưng tổ chức giao diện thành sáu nhóm, progressive disclosure và dashboard theo vai trò.
7. Ưu tiên tính khả thi vận hành cho 12 nhân sự, không thêm nghiệp vụ chỉ để làm tăng số lượng tính năng.
8. Phân loại các vấn đề còn mở theo mức độ chặn MVP, chặn phân hệ tương ứng hoặc chặn production.
9. Không merge main, không triển khai production, không mua hạ tầng và không sử dụng dữ liệu thật.
10. Push hồ sơ V1.1 lên cùng nhánh design/contractor-command-center-v1 và gửi SHA commit mới để Independent Design Re-review.

Trạng thái yêu cầu khi nộp lại:

READY FOR DESIGN RE-REVIEW

Không tự tuyên bố PRODUCTION READY hoặc OPERATIONALLY APPROVED.