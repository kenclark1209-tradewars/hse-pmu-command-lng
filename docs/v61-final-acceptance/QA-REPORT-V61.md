# QA REPORT V6.1 — NGHIỆM THU ĐỘC LẬP (QA/Red Team, không phải Builder)

Ngày: 11/12/2026 · Baseline main `f85dea98` · Bản làm việc `v61/repo/` · Phê duyệt xử lý nội dung bản làm việc: chủ dự án Nguyễn Bá Thắng 17:26 11/12/2026.
Phương pháp: QA tự viết script độc lập, tự tạo nhà thầu/hợp đồng mã ngẫu nhiên (core RID `QA08HRE`, browser RID `QB6QCDL`), KHÔNG dùng fixture cũ, không sửa code sản phẩm. Không merge/deploy/đẩy git.
Script: `qa/qa-core-v61.js`, `qa/qa-browser-v61.js` (+ `qa/*-results.json`). Ảnh: `shots-qa/` (10 ảnh, đã xem trực quan CCC trống 1440 + main 390).

## VERDICT: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

Luồng chính chạy thật từ hệ thống trống tới báo cáo/backup/restore (Q01–Q28 và B01–B21 đều PASS), nhưng còn **1 BLOCKER vượt rào readiness** và 4 MAJOR toàn vẹn dữ liệu/workflow. Sửa xong BLOCKER+MAJOR và chạy lại đúng các ca FAIL thì đủ điều kiện; không cần làm lại luồng chính.

| Bộ ca | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA độc lập core logic (Q01–Q45) | 34 | 11 | 0 | 0 |
| QA độc lập browser Chromium (B01–B22) | 21 | 1 | 0 | 0 |
| **Tổng QA độc lập** | **55** | **12** | **0** | xem NOT RUN |
| Hồi quy Builder tự chạy lại | workspace 50/50 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK (index.html 4.977.148 byte) · test_app.js exit 0 | 0 | 0 | — |

## LỖI THEO MỨC ĐỘ (bằng chứng tái hiện = ca FAIL tương ứng)

### BLOCKER
- **F1 (Q29) — Tắt yêu cầu khóa cứng là qua readiness với 0 hồ sơ.** Tắt 68 yêu cầu chặn G3 (gồm R1/R3/R6/R7/R12) rồi `confirmReadiness` trả ok=true, stage=Đủ điều kiện. Lớp UI chỉ bắt gõ lý do tự do (prompt, mặc định sẵn "Không áp dụng cho phạm vi hợp đồng"), không có người xác nhận, không phân biệt khóa cứng; core `setRequirementEnabled` không bắt lý do. Trái spec `document-register-spec.md` dòng 362 (mục không áp dụng phải ghi lý do + người xác nhận) và nguyên tắc khóa cứng không bao giờ qua có điều kiện. Sửa gợi ý: cấm tắt mục hardGate/law (hoặc bắt phê duyệt A1 + lý do + người xác nhận, hiển thị rõ trong báo cáo readiness), core bắt note không rỗng.

### MAJOR
- **F2 (Q35–Q37) — Backup/restore không toàn vẹn.** (a) Xóa trường checksum + sửa tên nhà thầu trong state → validate vẫn ok (checksum là tùy chọn). (b) Sửa nội dung đính kèm giữ nguyên độ dài base64 → checksum không phát hiện (chỉ băm id+độ dài). (c) Backup thiếu mảng `swms`/`ptw` → restore ok rồi crash `Cannot read properties of undefined (reading 'filter')` khi tính gate/KPI. Sửa: checksum bắt buộc + băm toàn bộ state và nội dung đính kèm; validate đủ mọi mảng lõi trước restore, file hỏng giữ nguyên dữ liệu hiện tại.
- **F3 (Q34) — Giờ công âm lọt qua import và core.** Import workHours `-8` valid=1; core nhận -50.000 giờ → totalHours âm → TRIR sai dấu/mẫu số. UI vận hành đã chặn >0 nhưng đường import (người dùng thật dùng) chưa. Sửa: planImport + addOperational bắt hoursWorked > 0.
- **F4 (Q33) — Đạt hồ sơ bỏ qua bước xem xét, không hạn hiệu lực.** Accept trực tiếp từ "Đã nộp" (nút Đạt hiện ngay trên UI), không reviewer kết luận, không expiry → satisfied vĩnh viễn, không bao giờ hết hạn/chặn lại. Sửa: accept chỉ từ "Đang xem xét", bắt reviewer; hồ sơ thuộc nhóm có hiệu lực bắt expiry (hoặc cảnh báo rõ "không thời hạn" có xác nhận).
- **F5 (Q30) — Trạng thái pháp nhân gõ tự do thành "Đủ điều kiện".** Form sửa nhà thầu có ô Trạng thái text tự do (`edStatus`), lưu thẳng; update còn cho tên pháp nhân rỗng. Báo cáo nhà thầu/Passport hiển thị trạng thái tự phong, trái tiêu chí "nhà thầu mới không tự đủ điều kiện" (gate không bị ảnh hưởng nên chưa phải BLOCKER). Sửa: status là select theo vòng đời, không cho giá trị đủ điều kiện thủ công; bắt tên không rỗng + chống trùng MST khi update.

### MINOR
- **F6 (Q31)** Tiêm `lifecycleState='Đang thi công'` qua API addContract (UI không lộ; stageGate đã ép đúng Chưa đủ).
- **F7 (Q32)** Ngày không tồn tại `2026-02-31` được accept (isDateStr chỉ kiểm parse, JS tự tràn sang tháng 3); import cùng lỗi. Hệ quả hiện tại là expired nên không qua gate, nhưng dữ liệu ngày sai vẫn lưu.
- **F8 (Q39)** Trùng mã kế hoạch công việc (UI gõ mã trùng được), thầu phụ tự tham chiếu và gói thầu không tồn tại qua API (UI đã loại trừ 2 ca sau bằng select).
- **F9 (Q43)** NCR trạng thái "Đã đóng" vẫn đếm vào KPI NCR đang mở (openNcr = độ dài mảng ncrs, không lọc status).
- **F10 (B22)** App chính phụ thuộc tài nguyên ngoài (Google Fonts, ảnh hero/texture raw.githubusercontent) — 5 lỗi tải trong môi trường QA không mạng ngoài; trang vẫn render, nhưng offline/thiết bị chặn mạng sẽ mất font/ảnh hero. Ghi nhận, không chặn nghiệm thu workspace.

## ĐIỂM ĐẠT ĐÃ KIỂM CHỨNG ĐỘC LẬP
Trống thật 0 thực thể + KPI N/A (Q01–Q03, B01); đăng ký→gói→hợp đồng 127 yêu cầu/14 nhóm, nhà thầu mới chưa đủ điều kiện (Q04–Q05, B03); readiness/tiền kiểm/G4/PTW bị chặn đúng khi thiếu, kèm lý do (Q06–Q07, Q15, Q41, B04); workflow hồ sơ nộp≠đạt, bổ sung cần nhận xét, phiên bản mới giữ lịch sử bản cũ, hết hạn chặn lại, bổ sung còn hạn đạt (Q08–Q14); hai hợp đồng cùng pháp nhân độc lập, hết hạn đúng phạm vi (Q21–Q22); import CSV Việt lỗi/trùng/cột lạ báo từng dòng, chưa ghi trước xác nhận, commit chỉ dòng hợp lệ, XLSX thật đọc được, XLSX hỏng bị từ chối (Q23–Q28); KPI TRIR=2 từ 100.000 giờ + 1 recordable, scorecard từ dữ liệu thật, 8 báo cáo CSV/XLS (Q17–Q19); backup→trống→restore khớp dữ liệu+lịch sử+đính kèm, đính kèm IndexedDB xóa/restore thật (Q20, B05); reload không mất dữ liệu, Present 45 fixture cô lập thoát về đúng workspace, legacy không tự xóa, reset về trống không nạp demo + xóa đính kèm (B06–B10); XSS tên nhà thầu bị escape (B02); đạt có điều kiện đúng luật A1/≤2/non-hard (Q44); 14 route CCC + 16 màn app chính mở được, trang chủ hero→Phạm vi 9 thẻ→Việc hôm nay + logo, không tràn ngang 1440/1024/768/390 cả hai app (B11–B21).

## NOT RUN (trung thực, không tính PASS)
- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở file .xls xuất ra bằng Microsoft Excel thật (chỉ kiểm cấu trúc SpreadsheetML + parser).
- Đính kèm file lớn >10MB / dung lượng IndexedDB giới hạn thiết bị thật.
- /api/chat production (ngoài phạm vi workspace, cần môi trường deploy).

## CHI TIẾT TỪNG CA

### Core logic (node qa/qa-core-v61.js)
| ID | Nhóm | Ca | Expected | Actual | Verdict |
|---|---|---|---|---|---|
| Q01 | integration | Khởi tạo trống 0 mọi thực thể | 0 hết | contractors=0,contracts=0,workers=0,documents=0,incidents=0,ncrs=0,ptw=0,requirements=0,packages=0 | PASS |
| Q02 | integration | KPI thiếu mẫu số = N/A | trir/ltir/verif null, nhãn N/A | {"trir":null,"ltir":null,"verif":null,"label":"N/A — Chưa đủ dữ liệu (chưa nhập giờ công)"} | PASS |
| Q03 | integration | Catalogue 127/14 nhóm | 127 req,14 nhóm,LAW18/CON103/PROP6 | 127/14/18/103/6 | PASS |
| Q04 | integration | Tạo nhà thầu mới, KHÔNG tự đủ điều kiện | ok + trạng thái chưa đánh giá | true / Mới đăng ký — chưa đánh giá | PASS |
| Q05 | integration | Gói thầu + hợp đồng sinh register | 127 req, 8 gate, tiền kiểm Chưa đánh giá, stage Chưa đủ | req=127 gates=8 pq=Chưa đánh giá stage=Chưa đủ điều kiện | PASS |
| Q06 | integration | Readiness bị chặn khi chưa hồ sơ (thử vượt rào) | confirmReadiness ok=false + lý do | {"ok":false,"blocked":true,"error":"Chưa thể xác nhận sẵn sàng huy động: còn 68 hồ sơ bắt buộc chưa đạt. Có mục khóa cứng (R1 HSSE Plan/Policy, R3 SWMS, R6 nhân | PASS |
| Q07 | integration | Tiền kiểm Đạt bị chặn khi G1 chưa đạt | ok=false | {"ok":false,"blocked":true,"error":"Chưa thể kết luận tiền kiểm Đạt: hồ sơ G0–G1 bắt buộc chưa đạt.","reasons":["DR-01-0 | PASS |
| Q08 | integration | Nộp hồ sơ ≠ đạt | state in-progress, vẫn blocker | in-progress | PASS |
| Q09 | integration | Yêu cầu bổ sung thiếu nhận xét bị chặn | ok=false | {"ok":false,"error":"Phải ghi nhận xét/yêu cầu sửa khi yêu cầu bổ sung hoặc kết luận Không đạt."} | PASS |
| Q10 | integration | Phiên bản mới + Đạt nhưng hết hạn → expired, bản cũ giữ lịch sử | v2 expired, v1 history>=3 | v2 expired histV1=3 | PASS |
| Q11 | integration | Bổ sung bản còn hạn → satisfied, lịch sử 3 phiên bản | satisfied, 3 docs | satisfied, docs=3 | PASS |
| Q12 | integration | Đủ G1 → tiền kiểm Đạt | ok=true, pq=Đạt | true/Đạt | PASS |
| Q13 | integration | Phát hiện hồ sơ huy động còn thiếu | mandatorySatisfied<mandatory, blockers G3>0 | 5/121 blockers=63 | PASS |
| Q14 | integration | Bổ sung đủ G3 → readiness xác nhận được | ok, Đủ điều kiện | true/Đủ điều kiện | PASS |
| Q15 | integration | G4 chặn khi thiếu SWMS/hồ sơ G4 | ok=false + reasons | false reasons=9 | PASS |
| Q16 | integration | Đủ G4+SWMS → cho phép bắt đầu, PTW vẫn EPC | ok + ptwAuthority EPC | true / EPC cấp PTW (Mode 2) — chủ đầu tư assurance, không cấp thay EPC | PASS |
| Q17 | integration | KPI từ dữ liệu nhập: TRIR=1*200000/100000=2 | trir=2, hours=100000, verif=100% | trir=2 hours=100000 verif=100 ptwOk=true | PASS |
| Q18 | integration | Scorecard tính từ dữ liệu thật | score!=null khi đủ nhóm | {"score":91.2,"grade":"A"} cc={"pct":100,"numerator":1,"denominator":1} | PASS |
| Q19 | integration | 8 báo cáo CSV+XLS xuất được, chứa dữ liệu QA | 8/8 | 8/8 contractors:3dòng register:129dòng gaps:53dòng prequal:3dòng readiness:3dòng tasks:53dòng scorecard:3dòng head:15dòng | PASS |
| Q20 | integration | Backup→trống→restore đối chiếu dữ liệu+lịch sử+đính kèm | counts khớp, audit+1 restore, att HELLO | {"before":{"c":1,"hd":1,"docs":78,"audit":252,"hist":3},"after":{"c":1,"docs":78,"audit":253},"att":"SEVMTE8="} | PASS |
| Q21 | extra | Hai hợp đồng cùng pháp nhân: trạng thái độc lập | HD-A Đủ, HD-B Chưa + 127 req riêng + blocker riêng | Đủ điều kiện vs Chưa đủ điều kiện, reqB=127, blockA=0, blockB=68 | PASS |
| Q22 | extra | Hồ sơ hết hạn đúng phạm vi hợp đồng | HD-B expired, HD-A vẫn satisfied | expired / satisfied | PASS |
| Q23 | extra | Import preview: lỗi từng dòng+trùng+cột lạ, chưa ghi | valid=1, errors>=2, dup>=1, warning cột lạ, chưa có NT-IMP | valid=1 err=[{"row":4,"errors":["thiếu Mã nhà thầu (cột mã đã ánh xạ nhưng ô trống)","Email liên hệ không đúng định dạng email: bad-email"],"data":{"code":"","name":"Thiếu mã","type":"","taxCode":"","address":"","contact | PASS |
| Q24 | extra | Import commit chỉ ghi dòng hợp lệ | added=1 skipped=3 | {"ok":true,"added":1,"skipped":3,"failures":[]} | PASS |
| Q25 | extra | Import hồ sơ: mã yêu cầu/hợp đồng sai báo lỗi từng dòng | 2 lỗi, valid=0 | valid=0 err=[{"row":2,"errors":["hợp đồng không có yêu cầu KHONG-CO trong danh mục"],"data":{"code":"","contractId":"HD-QA08HRE-A","catalogueCode":"KHONG-CO","title":"","receivedDate":"","dueDate":"","expiryDate":"","rev | PASS |
| Q26 | extra | Import giờ công: số/ngày sai báo lỗi | valid=0, 2 dòng lỗi | valid=0 err=[{"row":2,"errors":["Số giờ công không phải số: abc"],"data":{"contractId":"HD-QA08HRE-A","workDate":"2026-12-01","hoursWorked":"abc","workerId":""}},{"row":3,"errors":["Ngày làm việc không đúng định dạng YYY | PASS |
| Q27 | extra | Đọc .xlsx thật (parser) | headers+rows>0 | ["code","name","taxCode"] rows=1 | PASS |
| Q28 | redteam | Import XLSX hỏng bị từ chối | throw/reject | reject: File không phải .xlsx hợp lệ (không thấy cấu trúc ZIP). | PASS |
| Q29 | redteam | Tắt toàn bộ yêu cầu chặn (kể cả khóa cứng, không lý do) → readiness? | KHÔNG được Đủ điều kiện khi tắt khóa cứng không lý do/không phê duyệt | tắt 68 req, confirm ok=true, stage=Đủ điều kiện | **FAIL** |
| Q30 | redteam | Tiêm status Đủ điều kiện qua add/update contractor | status bị ép về chưa đánh giá / tên rỗng bị chặn | add status=Đủ điều kiện — Đạt \| update ok=true name="" status=Đủ điều kiện | **FAIL** |
| Q31 | redteam | Tiêm lifecycle/stageGate qua addContract | stage=Chưa đủ, lifecycle=Đã trao thầu | Chưa đủ điều kiện / Đang thi công | **FAIL** |
| Q32 | redteam | Ngày hết hạn không tồn tại 2026-02-31 | bị chặn khi accept | submit ok=true accept={"ok":true,"document":{"id":"DOC-MXIUE77L-HGHI","requirementId":"REQ-MXIUE77K-DWVM","catalogueCode":"DR-01-01","contract state=expired | **FAIL** |
| Q33 | redteam | Accept trực tiếp từ Đã nộp, không reviewer, không expiry | phải qua Đang xem xét + reviewer; hồ sơ có hạn phải có expiry | accept ok=true state=satisfied reviewer="IPMT/Legal-Contracts; A10 lưu hồ sơ" | **FAIL** |
| Q34 | redteam | Giờ công âm qua core/import | bị chặn (KPI mẫu số không âm) | core ok=true totalHours=-50000 import valid=1 err=[] | **FAIL** |
| Q35 | redteam | Backup sửa state + xóa checksum | validate ok=false | ok=true  | **FAIL** |
| Q36 | redteam | Backup sửa nội dung đính kèm cùng độ dài | checksum phát hiện | ok=true  | **FAIL** |
| Q37 | redteam | Backup thiếu mảng lõi (swms/ptw) | restore bị chặn, không crash sau restore | restore ok=true crash="Cannot read properties of undefined (reading 'filter')" | **FAIL** |
| Q38 | redteam | Trùng mã contractor khác hoa/thường + trùng MST | cả hai bị chặn | false/false | PASS |
| Q39 | redteam | Trùng mã workplan / thầu phụ tự tham chiếu / gói thầu không tồn tại | cả ba bị chặn | wp2 ok=true relSelf ok=true ghostPkg ok=true | **FAIL** |
| Q40 | redteam | Expire từ trạng thái sai + accept bản cũ đã superseded | cả hai bị chặn | expire ok=false acceptOld ok=false oldStatus=Yêu cầu bổ sung/sửa đổi | PASS |
| Q41 | redteam | PTW khi hợp đồng chưa đủ G4 | bị chặn | ok=false Chặn cấp/ghi PTW: hợp đồng chưa đủ hồ sơ bắt buộc tới G4. | PASS |
| Q42 | redteam | CSV dấu chấm phẩy (Excel VN) + quote đa dòng + BOM | semi nhận 2 cột; quoted name nguyên vẹn | semi headers=["code","name"] quoted="Công ty, có phẩy\nvà xuống dòng" | PASS |
| Q43 | redteam | KPI: NCR status Đã đóng không đếm là đang mở | openNcr không tăng | trước=0 sau=1 | **FAIL** |
| Q44 | extra | Đạt có điều kiện: A2 bị chặn, A1+plan+≤2 non-hard được | A2 ok=false, A1 ok=true Đạt có điều kiện | blockers=1 A2=false A1=true stage=Đạt có điều kiện | PASS |
| Q45 | extra | Detect legacy ccc-demo-v1 / hỏng / null | legacy nhận diện, corrupt flag, null→null | [{"version":"ccc-demo-v1","contractors":1,"contracts":0,"workers":0,"snapshotDatetime":""},{"corrupt":true},null] | PASS |

### Browser (node qa/qa-browser-v61.js, headless Chromium CDP)
| ID | Nhóm | Ca | Expected | Actual | Verdict |
|---|---|---|---|---|---|
| B01 | browser | CCC mở trống + KPI N/A + cảnh báo thiết bị | 0 nhà thầu, N/A, cảnh báo | empty=true N/A=true | PASS |
| B02 | redteam | XSS qua tên nhà thầu (UI) | không thực thi, không img chèn | {"n":1,"xss":false,"imgs":0} | PASS |
| B03 | browser | Hợp đồng UI sinh 127 yêu cầu | 127 | 127 | PASS |
| B04 | browser | Bấm readiness khi thiếu hồ sơ bị chặn + lý do | stage Chưa đủ, hiện khóa cứng | Chưa đủ điều kiện txtKhóaCứng=true | PASS |
| B05 | browser | Đính kèm IndexedDB→backup base64→xóa→restore | SEVMTE8=, xóa=0, restore=1 | {"inBk":"SEVMTE8=","afterDel":0,"rsOk":true,"afterRs":1,"got":true} | PASS |
| B06 | browser | Tải lại trang không mất dữ liệu | 1 nhà thầu/1 hợp đồng sau reload | persisted=true | PASS |
| B07 | browser | Present Mode không trộn dữ liệu mẫu vào workspace | Present>1 fixture, thoát về đúng 1 nhà thầu QA | {"present":{"isP":true,"n":45},"back":{"isP":false,"n":1,"id":"NT-QB6QCDL"}} | PASS |
| B08 | browser | Legacy ccc-demo-v1: banner, không tự xóa, workspace nguyên | raw còn, workspace=1, banner hiện | {"raw":true,"n":1} banner=true | PASS |
| B09 | browser | Reset workspace về trống, không nạp demo, legacy giữ | 0/0, legacy còn | {"c":0,"hd":0,"legacy":true} | PASS |
| B10 | browser | Reset xóa đính kèm IndexedDB | 0 đính kèm | atts=0 | PASS |
| B11 | regression | 14 route CCC mở có nội dung | 14/14 | 14/14 bad= | PASS |
| B12 | regression | CCC register không tràn ngang desktop 1440 | scrollWidth<=innerWidth+1 | {"sw":1425,"iw":1440} | PASS |
| B13 | regression | CCC register không tràn ngang iPad ngang 1024 | scrollWidth<=innerWidth+1 | {"sw":1024,"iw":1024} | PASS |
| B14 | regression | CCC register không tràn ngang iPad dọc 768 | scrollWidth<=innerWidth+1 | {"sw":768,"iw":768} | PASS |
| B15 | regression | CCC register không tràn ngang mobile 390 | scrollWidth<=innerWidth+1 | {"sw":390,"iw":390} | PASS |
| B16 | regression | Trang chủ hero→Phạm vi 9 thẻ→Việc hôm nay + logo | hero<scope<mywork, logo có | {"hero":379,"scope":752,"mywork":966,"logo":true,"len":2179} | PASS |
| B17 | regression | 16 màn hình app chính mở được | 16/16 | 16/16 bad= | PASS |
| B18 | regression | Link hỏng/nút chết trang chủ (href rỗng/#) | bad=0 | {"total":1,"bad":0,"btns":96} | PASS |
| B19 | regression | App chính không tràn ngang iPad ngang 1024 | scrollWidth<=innerWidth+1 | {"sw":1009,"iw":1024} | PASS |
| B20 | regression | App chính không tràn ngang iPad dọc 768 | scrollWidth<=innerWidth+1 | {"sw":768,"iw":768} | PASS |
| B21 | regression | App chính không tràn ngang mobile 390 | scrollWidth<=innerWidth+1 | {"sw":390,"iw":390} | PASS |
| B22 | regression | Không lỗi JS console trong phiên QA | 0 lỗi | 5 lỗi: Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED \| Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED \| Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED | **FAIL** |

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY
1. F1 BLOCKER + F2–F5 MAJOR; chạy lại `qa/qa-core-v61.js` + `qa/qa-browser-v61.js` phải 0 FAIL ở Q29–Q37/Q43 (F10 B22 chấp nhận ghi nhận nếu giữ tài nguyên ngoài), đồng thời hồi quy 50/212/39/32 + build/test_app vẫn PASS.
2. Bổ sung test hồi quy của Builder cho: tắt khóa cứng, backup sửa/xóa checksum/thiếu mảng, import giờ âm, accept bỏ qua xem xét, status tự phong.

---

# NGHIỆM THU LẠI VÒNG SỬA CUỐI V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 2 script vòng 1 không sửa; viết script biến thể riêng `qa/qa-rerun-v61.js` (+ `qa/qa-rerun-results.json`, 20 ca R01–R20) tấn công lại 5 đường F1–F5 bằng biến thể mới; hồi quy Builder chạy lại độc lập. Không sửa code sản phẩm, không sửa script QA cũ, không merge/deploy/git. Build.py chạy lại cho md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte) — build deterministic, không làm bẩn bản làm việc.

## VERDICT CUỐI: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

Toàn bộ lỗi vòng 1 trên đường vận hành hợp lệ (UI/core/import/backup thường) đã sửa thật — Q29–Q37, Q39, Q43 đều PASS khi chạy lại, biến thể F3/F4/F5 và phần lớn F1/F2 đều bị chặn đúng. Nhưng còn **1 MAJOR gốc chung (2 ca FAIL biến thể R06+R07)**: đường nạp file từ bên ngoài (Import JSON state thô ở header + backup chế tác checksum hợp lệ) không dựng lại/chuẩn hoá danh mục yêu cầu và trạng thái, nên file chế tác vẫn đưa hợp đồng 0 hồ sơ đạt lên "Đủ điều kiện / Được phép làm việc" trên báo cáo. Đây là đúng vector lừa gate mà F1/F2/F5 phải chặn (nhận file từ nhà thầu/bên thứ ba rồi nhập vào). Sửa MAJOR này + chạy lại R06/R07 PASS là đủ điều kiện; không cần làm lại luồng chính.

| Bộ ca nghiệm thu lại | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA vòng 1 core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA vòng 1 browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22) | 0 | — |
| QA biến thể mới (`qa/qa-rerun-v61.js`, R01–R20) | 18 | 2 (R06, R07) | 0 | — |
| **Tổng QA độc lập nghiệm thu lại** | **84** | **3** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 63/63 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

## CA FAIL VÒNG 1 CHẠY LẠI (kết quả thật)

| Ca | Lỗi gốc | Kết quả chạy lại | Verdict |
|---|---|---|---|
| Q29 | F1 tắt khóa cứng → readiness | tắt 68 req, confirm ok=false, stage=Chưa đủ điều kiện | PASS |
| Q30 | F5 status tự phong add/update | add status=Mới đăng ký — chưa đánh giá; update ok=false, tên giữ "RT" | PASS |
| Q31 | F6 tiêm lifecycle/stageGate | Chưa đủ điều kiện / Đã trao thầu | PASS |
| Q32 | F7 ngày 2026-02-31 | submit ok=false, accept ok=false, state=missing | PASS |
| Q33 | F4 accept trần từ Đã nộp | accept ok=false, state=in-progress | PASS |
| Q34 | F3 giờ công âm core/import | core ok=false totalHours=0; import valid=0 lỗi "phải lớn hơn 0: -8" | PASS |
| Q35 | F2 backup sửa state + xóa checksum | validate ok=false "Backup thiếu checksum — bị từ chối" | PASS |
| Q36 | F2 sửa đính kèm cùng độ dài | validate ok=false "Checksum backup không khớp" | PASS |
| Q37 | F2 backup thiếu mảng swms/ptw | restore ok=false, không crash | PASS |
| Q39 | F8 trùng workplan/tự tham chiếu/gói ma | wp2=false relSelf=false ghostPkg=false | PASS |
| Q43 | F9 NCR Đã đóng đếm đang mở | trước=0 sau=0 | PASS |
| B22 | F10 tài nguyên ngoài app chính | vẫn 5 lỗi `ERR_TUNNEL_CONNECTION_FAILED` (Google Fonts + ảnh raw.githubusercontent trong `repo/index.html`; CCC không có tài nguyên ngoài) | **FAIL (MINOR, ghi nhận như vòng 1)** |

## TẤN CÔNG BIẾN THỂ (R01–R20)

### MAJOR còn lại
- **G1 (R06) — Import JSON state thô bỏ qua checksum + chuẩn hoá.** Nút Import ở header CCC (`Store.importJSON`, `js/store.js`) nhận state `ccc-workspace-v61` không wrapper backup: QA nạp file chứa status pháp nhân "Đủ điều kiện — Đạt", stageGate "Đủ điều kiện", lifecycle "Đang thi công", toàn bộ yêu cầu `enabled=false` → import ok=true, giữ nguyên cả ba trạng thái tự phong; `confirmReadiness` vẫn bị chặn (gate tính đúng, 15 blocker khóa cứng/LAW ở G3) nhưng báo cáo nhà thầu hiển thị Stage-Gate "Đủ điều kiện" và Scorecard Eligibility ghi "Được phép làm việc (trong phạm vi đã xác nhận)" khi 0% hồ sơ đạt. Đường restore backup đã chuẩn hoá đúng các trường này (R04 PASS) — đường Import thô thì không.
- **G2 (R07) — Backup chế tác checksum hợp lệ xoá/phân loại lại yêu cầu khóa cứng.** Checksum là FNV/djb2 không khoá (chống hỏng/sửa ngây thơ, không chống chế tác): backup tạo từ state đã xoá toàn bộ yêu cầu khóa cứng/LAW (phần còn lại tắt kèm lý do) hoặc phân loại lại mọi yêu cầu thành `proposed`+cổng G7+`enabled=false` đều restore ok=true rồi `confirmReadiness` ok=true, stage="Đủ điều kiện" với 0 hồ sơ đạt. Restore không đối chiếu/dựng lại 127 yêu cầu catalogue theo hợp đồng (mã, hardGate, obligation, gate).
- Sửa gợi ý (một gốc): mọi đường nạp file (Import thô + restore backup) đi qua cùng một chuẩn hoá — từ chối state thô không checksum hoặc chuẩn hoá như `restoreBackup`; đồng thời dựng lại/đối chiếu yêu cầu catalogue theo `catalogueCode` cho từng hợp đồng (thiếu/sai hardGate/obligation/gate thì khôi phục từ catalogue hoặc từ chối file), hạ stage/status tự phong, giữ yêu cầu custom. Chạy lại R06/R07 phải PASS.

### Đã chặn đúng ở biến thể (bằng chứng)
- **F1 (R01–R05):** tắt khóa cứng/LAW dù có lý do + người xác nhận + A1 vẫn bị chặn, `enabled` giữ true; tắt mục thường thiếu lý do/người xác nhận (kể cả khoảng trắng) bị chặn, đủ thì ghi lý do + người xác nhận vào `disabledRequirements`; tiêm state `enabled=false` toàn bộ → 15 blocker G3 (10 khóa cứng), confirm A1 conditional=false, mandatory vẫn đếm (28 mục, 0%); restore backup chứa khóa cứng đã tắt + stage/status tự phong → stage hạ "Chưa đủ điều kiện", status chuẩn hoá, confirm=false; UI mục khóa cứng/LAW không có nút tắt, toggle có guard, prompt lý do trống (không mặc định sẵn) + hỏi người xác nhận.
- **F2 (R08–R10):** sửa state/đính kèm (cùng và khác độ dài)/xoá checksum/checksum rỗng/checksum số/sửa counts/exportedAt/format đều validate=false; thiếu từng mảng lõi (contractors/contracts/requirements/documents/swms/ptw/ncrs/auditLog/gates/workHoursRecords), thiếu attachments, đính kèm thiếu id, thiếu meta — kể cả khi checksum tính lại đúng — đều restore=false, không crash; backup nguyên vẹn restore được đủ 127 yêu cầu (không chặn oan).
- **F3 (R11–R13):** core chặn giờ 0/âm/NaN/Infinity/chữ/rỗng; tiêm `representedHours`/`samplingWeight` âm bị ghi đè (100h hợp lệ → totalHours=100); import 0/-8/-0/chữ valid=0, commit added=0; UI vận hành có guard `>0`; tiêm bản ghi giờ âm vào state → hours=0, TRIR N/A.
- **F4 (R14–R17) — đánh giá trung thực đường Builder khai:** accept trần, thiếu reviewer, thiếu expiry, reviewer khoảng trắng, `noExpiryConfirmed` không reviewer, startReview/reject thiếu reviewer đều bị chặn; accept từ trạng thái sai (Yêu cầu bổ sung/Không đạt/Đạt lần hai/Hết hiệu lực) bị chặn. API accept từ "Đã nộp" kèm reviewer đích danh + expiry **không còn là vượt rào**: lịch sử ghi bước `startReview` ("Bắt đầu xem xét và kết luận trong cùng thao tác · Người kiểm tra: A6 — Nguyễn Văn A") trước bước `accept`, reviewer + expiryDate lưu trên hồ sơ; accept không thời hạn bắt xác nhận đích danh (`noExpiryConfirmedBy`); UI chặt hơn API — nút Đạt chỉ hiện ở "Đang xem xét". Ghi nhận MINOR: ô reviewer UI điền sẵn vai hiện tại (vd "A6") và core nhận mọi chuỗi không rỗng — đích danh họ tên phụ thuộc người dùng tự ghi, hệ thống không ép định dạng tên.
- **F5 (R18–R20):** tiêm status qua add/update (kể cả thừa khoảng trắng) bị chuẩn hoá/chặn, tên rỗng và trùng MST khi update bị chặn; import nhà thầu kèm cột status "Đủ điều kiện" → status "Mới đăng ký — chưa đánh giá" + cảnh báo cột chưa ánh xạ; UI `edStatus` là select vòng đời cố định; tiêm lifecycle/stageGate/readinessConfirmedBy qua addContract bị ép về Đã trao thầu/Chưa đủ/rỗng.

### MINOR còn lại
- **B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh hero/texture raw.githubusercontent) — trang vẫn render, offline mất font/ảnh; CCC không phụ thuộc ngoài. Không chặn workspace.
- Báo cáo `gaps`/`tasks` lọc `r.enabled` nên mục khóa cứng bị tắt (tiêm/import) biến mất khỏi hai báo cáo này (0 dòng khi tắt toàn bộ) trong khi register/readiness vẫn hiện 127 mục/15 blocker — nên tính cả mục khóa cứng/LAW đã tắt như gate đang làm.
- Reviewer/người xác nhận chỉ bắt chuỗi không rỗng, UI điền sẵn vai (xem F4).

## HỒI QUY + MÀN HÌNH
Workspace logic 63/63, KPI/Rules 212/212, smoke 39/39, e2e 32/32 (khớp tuyên bố Builder), build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser vòng 1 chạy lại: CCC mở trống không nạp dữ liệu giả lập + KPI N/A (B01), 14 route CCC (B11), 16 màn app chính (B17), không tràn ngang 1440/1024/768/390 hai app (B12–B15, B19–B21), Present cô lập/reset/legacy/IndexedDB (B05–B10) đều PASS.

## NOT RUN (trung thực, không tính PASS)
- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace).

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY (vòng này)
1. G1+G2 (R06/R07): chuẩn hoá/dựng lại catalogue + hạ trạng thái tự phong trên MỌI đường nạp file (Import JSON thô và restore backup); bổ sung test hồi quy cho hai ca này vào bộ workspace.
2. Chạy lại `qa/qa-rerun-v61.js` phải 20/20 (B22 chấp nhận ghi nhận MINOR), hồi quy 63/212/39/32 + build/test_app vẫn PASS.

---

# NGHIỆM THU CUỐI VÒNG SỬA 2 V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 3 script cũ không sửa (`qa-core-v61.js`, `qa-browser-v61.js`, `qa-rerun-v61.js`); viết script biến thể mới `qa/qa-final-v61.js` (+ `qa/qa-final-results.json`, 23 ca F01–F23) tấn công R06/R07 bằng đường khác và kiểm không hạ oan trạng thái hợp lệ. Mỗi ca tấn công kiểm **mọi bề mặt**: 8 báo cáo (ô Stage-Gate/Eligibility/readiness/tiền kiểm/head), Scorecard WsCore, Scorecard KPI của route Đánh giá (`#/evaluation`), Passport 360° tab Readiness + trang chủ workspace (render WsViews thật), stage/lifecycle/status hiệu lực, gate G3, confirmReadiness/authorizeExecution. Không sửa code sản phẩm/script QA cũ, không merge/deploy/git. Build.py chạy lại cho md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

## VERDICT CUỐI VÒNG SỬA 2: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

Chuẩn hoá vòng sửa 2 **đúng ở lõi**: R06/R07 gốc đã đóng (rerun 20/20), mọi biến thể xoá/phân loại lại/tự phong đều bị dựng lại catalogue 127 + hạ stage/status/pq/gate, confirm/authorize bị chặn, báo cáo/Passport/Scorecard WsCore đều "Chưa đủ điều kiện", và trạng thái hợp lệ thật **không bị hạ oan** (F11A, F12–F17, F21, F22). Nhưng còn **2 MAJOR bề mặt hiển thị** khiến tiêu chí "mọi bề mặt không hiện Đủ điều kiện/Được phép làm việc khi 0% hồ sơ" chưa đạt: Scorecard KPI (route Đánh giá) luôn mặc định "Được phép làm việc" không xét gate hồ sơ (H1 — 12 ca FAIL cùng một gốc), và trạng thái tiền kiểm không có whitelist khi chuẩn hoá/API nên biến thể tự phong sống sót vào báo cáo tiền kiểm (H2). Sửa H1+H2 + chạy lại `qa/qa-final-v61.js` 23/23 là đủ điều kiện; không cần làm lại luồng chính/chuẩn hoá.

| Bộ ca nghiệm thu cuối vòng sửa 2 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22 MINOR) | 0 | — |
| QA rerun (`qa/qa-rerun-v61.js`, R01–R20) | 20 | 0 | 0 | — |
| QA final biến thể mới (`qa/qa-final-v61.js`, F01–F23) | 10 | 13 (12 do H1, 1 do H2) | 0 | — |
| **Tổng QA độc lập vòng này** | **96** | **14** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 75/75 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

Tuyên bố Builder đối chiếu: qa-rerun 20/20 ✓, core 45/45 ✓, browser 21/22 (B22) ✓, workspace 75/75 ✓, KPI 212 ✓, smoke 39 ✓, e2e 32 ✓ — khớp số thật chạy lại.

## MAJOR còn lại

- **H1 (F01–F07, F09–F11, F19, F23) — Scorecard KPI route Đánh giá hiện "Được phép làm việc" khi 0% hồ sơ.** `KPI.scorecard` (`js/kpi.js`) mặc định eligibility = "Được phép làm việc", chỉ hạ khi FAT/đình chỉ/Stop Work/CC mất hiệu lực/hạng D/chưa induction — **không xét Stage-Gate/gate hồ sơ**. Bằng chứng: hợp đồng mới 0/121 hồ sơ bắt buộc, không chế tác gì (F23) đã hiện eligKpi="Được phép làm việc" trong khi WsCore="Chưa đủ điều kiện huy động"; sau mọi import/restore chế tác (F01–F07, F09, F10, F19) và ở hợp đồng B 0% cạnh hợp đồng A đạt thật (F11) bề mặt này vẫn "Được phép làm việc"; đạt có điều kiện hợp lệ cũng bị nâng thành Được phép đầy đủ trên bề mặt này (F13, eligKpi), tiền kiểm xong chưa readiness cũng vậy (F16). Gate thật vẫn chặn (confirm/authorize=false, báo cáo/Passport/WsCore Scorecard đúng) nên chưa phải vượt rào vận hành, nhưng hai Scorecard mâu thuẫn nhau trên cùng dữ liệu và bề mặt Đánh giá tuyên bố được phép làm việc cho nhà thầu chưa hồ sơ — đúng tiêu chí nghiệm thu vòng này. Sửa gợi ý: `KPI.scorecard` eligibility phải kết hợp stage hiệu lực/gate G3 của WsCore (stage Chưa đủ → "Chưa đủ điều kiện huy động"; Đạt có điều kiện → text có điều kiện; chỉ Đủ điều kiện mới "Được phép làm việc"), giữ các hạ cấp FAT/Stop Work/CC/D/induction phía trên.
- **H2 (F08) — Trạng thái tiền kiểm không whitelist.** Chuẩn hoá chỉ hạ đúng hai chuỗi `Đạt`/`Đạt có điều kiện (HSEIP)` khi G1 còn blocker; biến thể `Đạt có điều kiện`, `Đủ điều kiện`, `ĐẠT`, `Đạt `, `Pass` trong backup checksum hợp lệ sống sót nguyên vẹn và báo cáo tiền kiểm hiển thị đúng các chuỗi đó ở 0% hồ sơ G1. `evaluatePrequalification` API cũng nhận verdict tự do (`Đủ điều kiện — tự phong` ghi thẳng; UI select thì cố định). Không mở readiness/eligibility WsCore, nhưng báo cáo tiền kiểm hiện kết luận tự phong. Sửa gợi ý: whitelist trạng thái tiền kiểm trong `normalizeWorkspaceState` + `evaluatePrequalification` (Chưa đánh giá/Đang đánh giá/Đạt/Đạt có điều kiện (HSEIP)/Không đạt/Hết hạn), ngoài whitelist hoặc Đạt-biến-thể khi G1 chưa đạt thì hạ "Chưa đánh giá".

## BIẾN THỂ ĐÃ BỊ CHẶN ĐÚNG (bằng chứng, trừ bề mặt H1)

- **Import thô (F01–F05, F10, F19):** tự phong stage Đạt có điều kiện+lifecycle/status Đang thi công+pq Đạt 100+gate Đủ+gateAssessment/executionAuthorization/workPlan/SWMS giả+tắt hết yêu cầu → stage/lifecycle/status/pq/gate hạ đúng, confirm+authorize=false, 15 blocker; xoá sạch yêu cầu → dựng lại 127, 68 blocker; catalogueCode thường/space/gạch dưới + contractId ma → 127 mục chuẩn; trùng catalogue bản phân loại lại + trùng hợp đồng/pháp nhân khác hoa thường → 127 mã duy nhất, 1/1 bản ghi; enabled=0/"false"/null/""/false + lý do tắt giả → khóa cứng/LAW bật lại hết (hardOff=0, disabled không chứa hard); hồ sơ Đạt trỏ requirementId ma/custom/hợp đồng ma → 0 đạt; `Store.setState` (đường nạp bộ nhớ) chuẩn hoá như import/restore. File thiếu mảng lõi bị từ chối, dữ liệu hiện tại nguyên (F18).
- **Backup checksum hợp lệ chế tác (F06, F07, F09):** phân loại lại từng trường riêng lẻ gate→G7, obligation→proposed, hardGate→false, approvalStatus→PENDING/DEMO và combo (kể cả `g7`/`PROPOSED`/`"false"`) đều khôi phục catalogue, confirm=false; xoá hard/law/G0–G3, dời contractId ma, hoán đổi yêu cầu giữa 2 hợp đồng → mỗi hợp đồng 127 mục + Chưa đủ; hồ sơ Đạt thiếu reviewer (rỗng/khoảng trắng), thiếu hạn, hạn `2026-02-31`/quá khứ, status `Đạt ` cho mọi blocker G3 → 0 hồ sơ bắt buộc đạt. Báo cáo gaps/tasks hiện đủ 10 mục khóa cứng đang chặn (F20 — MINOR vòng trước đã sửa).
- **Không hạ oan (F11A, F12–F17, F21, F22):** luồng trống→nhà thầu→gói→hợp đồng→hồ sơ đạt G3 (68/121 bắt buộc, blocker=0)→tiền kiểm Đạt→readiness Đủ điều kiện→báo cáo Được phép→backup→restore **và** import thô đều giữ Đủ/Được phép/pq Đạt; Đạt có điều kiện A1 (1 mục thường DR-14-08 + kế hoạch) giữ nguyên qua restore/import, eligibility WsCore là text có điều kiện; tắt mục thường có lý do+người xác nhận, yêu cầu custom G7/proposed, dueDate giữ nguyên; G4 đủ+SWMS phê duyệt→authorize→Đang thi công giữ qua restore; tiền kiểm Đạt thật (đủ G1) giữ pq/status mà stage vẫn Chưa đủ; chuẩn hoá idempotent (lần 2 repairs=0 cả state hợp lệ lẫn chế tác đã sửa 255 repairs); hồ sơ hết hạn hôm nay giữ Đủ, hôm qua hạ Chưa đủ; pháp nhân lưu trữ giữ Đã lưu trữ kể cả khi chế tác status thi công.

## MINOR còn lại

- **B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh raw.githubusercontent) — 5 lỗi `ERR_TUNNEL_CONNECTION_FAILED` trong môi trường QA; CCC không phụ thuộc ngoài. Không chặn workspace.
- Lifecycle `Đã hoàn thành`/`Đã đóng`/`Tạm dừng` + status pháp nhân `Đã hoàn thành hợp đồng`/`Tạm dừng` trong file nạp được giữ nguyên kể cả khi stage Chưa đủ (không hiện Đủ điều kiện/Được phép; có thể là lịch sử hợp đồng cũ hợp lệ — ghi nhận, nên cân nhắc yêu cầu bằng chứng đóng hợp đồng).
- Hồ sơ Đạt với `effectiveFrom` tương lai (2099) vẫn tính satisfied ngay; bản ghi gateAssessment/executionAuthorization/workPlan chế tác được giữ trong state (authorize/eligibility WsCore vẫn chặn, nhãn trạng thái workPlan trên nút bấm hiện raw); reviewer/người xác nhận chỉ bắt chuỗi không rỗng (đã ghi nhận vòng trước).

## HỒI QUY + MÀN HÌNH

Workspace 75/75, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser: CCC mở trống + KPI N/A (B01), XSS escape (B02), 127 yêu cầu UI (B03), readiness chặn (B04), IndexedDB/backup/restore/reset/legacy/Present (B05–B10), 14 route CCC + 16 màn app chính, không tràn ngang 1440/1024/768/390 hai app (B11–B21) đều PASS; chỉ B22 FAIL MINOR như trên.

## NOT RUN (trung thực, không tính PASS)

- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace).

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY (vòng này)

1. H1: Scorecard KPI (route Đánh giá) eligibility kết hợp Stage-Gate/gate G3 thật — không "Được phép làm việc" khi stage chưa Đủ điều kiện, đạt có điều kiện hiện text có điều kiện.
2. H2: whitelist trạng thái tiền kiểm ở chuẩn hoá + `evaluatePrequalification`.
3. Bổ sung test hồi quy cho H1/H2 vào bộ workspace/KPI; chạy lại `qa/qa-final-v61.js` phải 23/23 (B22 chấp nhận ghi nhận MINOR), hồi quy 75/212/39/32 + build/test_app vẫn PASS.

---

# NGHIỆM THU CUỐI VÒNG SỬA 3 V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 4 script cũ không sửa (`qa-core-v61.js`, `qa-browser-v61.js`, `qa-rerun-v61.js`, `qa-final-v61.js`); viết script biến thể mới `qa/qa-round3-v61.js` (+ `qa/qa-round3-results.json`, 20 ca T01–T20) quanh H1/H2 — eligibility **mọi bề mặt** (Scorecard KPI route Đánh giá, Scorecard WsCore, báo cáo scorecard cột Eligibility, Passport readiness, trang chủ workspace, `canStart`, `authorizeExecution`) ở 0% hồ sơ / Đạt có điều kiện hợp lệ + chế tác / Đủ thật / Stop Work trên stage Đủ; verdict tiền kiểm biến thể unicode/space/case qua backup checksum hợp lệ + Import thô + API + báo cáo/Capability; luồng hợp lệ trống→nhà thầu→hồ sơ→readiness→báo cáo→backup→restore/import kiểm không hạ oan. Không sửa code sản phẩm/script QA cũ, không merge/deploy/git. Build.py chạy lại md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

## VERDICT CUỐI VÒNG SỬA 3: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

H1/H2 gốc vòng sửa 2 **đã đóng thật**: qa-final 23/23, eligibility ở 0% hồ sơ/Đạt có điều kiện/Đủ thật nhất quán mọi bề mặt (T01–T05, T17–T18, T20), whitelist tiền kiểm chặn mọi biến thể unicode/space/case qua backup/import/API/báo cáo (T10–T15) và không hạ oan trạng thái hợp lệ (T13, T17). Nhưng kiểm "mọi bề mặt" ở ca **Stop Work trên stage Đủ** (tiêu chí vòng này) lộ **2 MAJOR cùng họ một-nguồn-sự-thật**: Scorecard WsCore + báo cáo scorecard vẫn "Được phép làm việc" khi Stop Work đang mở/CC mất hiệu lực/chưa induction/FAT (I1), và Stop Work ở trạng thái UI "Đang khắc phục"/"Chờ gỡ" (chưa "Đã gỡ") không được coi là đang mở nên eligibility quay về Được phép và `authorizeExecution` cho bắt đầu việc mới (I2). Sửa I1+I2 + chạy lại `qa/qa-round3-v61.js` 20/20 (trừ MINOR I3 có thể ghi nhận) là đủ điều kiện; không cần làm lại luồng chính/H2.

| Bộ ca nghiệm thu cuối vòng sửa 3 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22 MINOR) | 0 | — |
| QA rerun (`qa/qa-rerun-v61.js`, R01–R20) | 20 | 0 | 0 | — |
| QA final (`qa/qa-final-v61.js`, F01–F23) | 23 | 0 | 0 | — |
| QA round3 biến thể mới (`qa/qa-round3-v61.js`, T01–T20) | 15 | 5 (T06, T07, T09, T19 do I1/I2; T16 MINOR) | 0 | — |
| **Tổng QA độc lập vòng này** | **124** | **6** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 86/86 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

Tuyên bố Builder đối chiếu: qa-final 23/23 ✓, core 45/45 ✓, rerun 20/20 ✓, browser 21/22 (B22) ✓, workspace 86/86 ✓, KPI 212 ✓, smoke 39 ✓, e2e 32 ✓ — khớp số thật chạy lại. Tuyên bố "Stop Work trên stage Đủ" của Builder chỉ kiểm bề mặt KPI (test nhóm i) nên không bắt được I1/I2.

## MAJOR còn lại

- **I1 (T06, T09, T19) — Scorecard WsCore + báo cáo scorecard bỏ qua mọi hạ cấp ngoài Stage-Gate.** `WsCore.scorecard` (`js/ws-core.js`) tính eligibility chỉ từ stage hiệu lực; báo cáo `scorecard` dùng chính hàm này. Bằng chứng trên hợp đồng Đủ thật (+G4): Stop Work "Đang dừng" → eligKpi="Tạm dừng có điều kiện", authorize bị chặn đúng, nhưng eligWs + cột Eligibility báo cáo vẫn "Được phép làm việc (trong phạm vi đã xác nhận)" và `canStart=true`; tương tự CC "Mất hiệu lực" / lao động chưa induction (eligKpi Tạm dừng) và sự cố FAT (eligKpi "Tạm đình chỉ toàn bộ") đều còn "Được phép làm việc" ở WsCore/báo cáo; hai hợp đồng A Đủ+Stop Work/B 0% cũng vậy ở A (B đúng Chưa đủ). Đây là đúng dạng mâu thuẫn hai Scorecard của H1 vòng trước, chỉ khác điều kiện hạ cấp — báo cáo gửi Trưởng ban HSSE tuyên bố được phép làm việc trong lúc lệnh dừng/FAT đang mở. Sửa gợi ý: một hàm eligibility dùng chung cho KPI + WsCore + báo cáo + canStart (stage + Stop Work/CC/induction/FAT/đình chỉ/hạng D theo thứ tự hạ cấp hiện có của KPI), hoặc WsCore/báo cáo gọi thẳng logic KPI.
- **I2 (T07) — Stop Work "Đang khắc phục"/"Chờ gỡ" không tính là đang mở.** Form vận hành (`js/ws-views.js`) cho 4 trạng thái Đang dừng/Đang khắc phục/Chờ gỡ/Đã gỡ, và `views.js isOpen` coi chỉ "Đã gỡ" mới đóng; nhưng KPI eligibility chỉ khớp đúng `dang dung`, `authorizeExecution`/`kpiSummary` chỉ khớp `/dang dung|mo/`. Bằng chứng đường hợp lệ (addOperational như UI): hợp đồng Đủ+G4+SWMS, Stop Work status "Đang khắc phục" hoặc "Chờ gỡ" → eligKpi=eligWs=báo cáo="Được phép làm việc" và `authorizeExecution` ok=true cho kế hoạch việc mới, dù lệnh dừng chưa được gỡ. Sửa gợi ý: định nghĩa Stop Work đang mở = mọi trạng thái chưa "Đã gỡ" (whitelist trạng thái + chuẩn hoá khi nạp), áp nhất quán KPI/WsCore/authorize/kpiSummary/views; bổ sung test cho cả 4 trạng thái.

## BIẾN THỂ ĐÃ BỊ CHẶN ĐÚNG / KHÔNG HẠ OAN (bằng chứng)

- **H1 stage (T01–T05, T08, T17–T18, T20):** 0% hồ sơ (kể cả tiêm trực tiếp stage/gate/pq/status Đủ-Đạt) → Chưa đủ huy động ở KPI/WsCore/báo cáo/Passport/home, canStart=false; Đạt có điều kiện hợp lệ A1 → text có điều kiện ở cả ba bề mặt eligibility, canStart conditional=true, giữ nguyên qua backup/import; chế tác conditional (3 mục thường/mục cứng/A2/thiếu kế hoạch/A10) qua backup đều hạ Chưa đủ; Đủ thật → Được phép mọi bề mặt + canStart=true; Stop Work "Đã gỡ" → Được phép + authorize ok (không hạ oan); fixture Present Chưa/Từ chối/conditional/Đủ đúng.
- **H2 tiền kiểm (T10–T15):** 12 biến thể backup (NFD, zero-width, thường/hoa, thiếu khoảng trắng trước (HSEIP), thừa space, `Approved`…) + 4 biến thể Import thô đều hạ "Chưa đánh giá" ở state/báo cáo/Capability, điểm N/A/null; API chặn 9 verdict tự do kể cả null/số/rỗng không ghi state, `validUntil=2026-02-31` bị chặn, ngày quá khứ hiện Hết hạn không hiện Đạt; backup pq Đạt đủ G1 nhưng validUntil hết hạn/rác/số/object không bề mặt nào hiện Đạt; trùng bản tiền kiểm + bản hợp đồng ma chỉ giữ 1 bản/1 dòng; whitelist hợp lệ Đạt/Đạt có điều kiện (HSEIP)/Không đạt/Đang đánh giá (đủ G1) giữ nguyên qua API→backup→restore/import.
- **Luồng hợp lệ (T17):** trống 0 thực thể → nhà thầu/gói/hợp đồng (eligKpi Chưa đủ) → hồ sơ đạt G3 68/121 → tiền kiểm Đạt → readiness Đủ → báo cáo Được phép → backup→restore **và** Import thô đều giữ Đủ/Được phép/pq Đạt, không hạ oan.

## MINOR còn lại

- **I3 (T16)** Điểm tiền kiểm ngoài thang trong backup (999, -5) hiện nguyên văn ở báo cáo + Capability (chuỗi "100" hiện 100, null hiện N/A) — nên clamp/validate 0–100 ở chuẩn hoá + API.
- **B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh raw.githubusercontent) — 6 lỗi `ERR_TUNNEL_CONNECTION_FAILED` trong môi trường QA; CCC không phụ thuộc ngoài. Không chặn workspace.
- MINOR vòng trước còn nguyên: lifecycle Đã hoàn thành/Đã đóng/Tạm dừng trong file nạp được giữ; hồ sơ Đạt `effectiveFrom` tương lai tính satisfied ngay; reviewer/người xác nhận chỉ bắt chuỗi không rỗng.

## HỒI QUY + MÀN HÌNH

Workspace 86/86, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser: CCC mở trống + KPI N/A (B01), XSS escape (B02), 127 yêu cầu UI (B03), readiness chặn (B04), IndexedDB/backup/restore/reset/legacy/Present (B05–B10), 14 route CCC + 16 màn app chính, không tràn ngang 1440/1024/768/390 hai app (B11–B21) đều PASS; chỉ B22 FAIL MINOR như trên.

## NOT RUN (trung thực, không tính PASS)

- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace).

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY (vòng này)

1. I1: eligibility một nguồn sự thật cho KPI/WsCore/báo cáo scorecard/canStart — hạ cấp Stop Work/CC mất hiệu lực/chưa induction/FAT/đình chỉ phải hiện ở mọi bề mặt, không chỉ route Đánh giá.
2. I2: Stop Work đang mở = chưa "Đã gỡ" (gồm Đang khắc phục/Chờ gỡ) ở KPI/WsCore/authorize/kpiSummary; authorize bị chặn tới khi gỡ đúng thẩm quyền.
3. Bổ sung test hồi quy I1/I2 (cả 4 trạng thái Stop Work × mọi bề mặt) vào bộ workspace; chạy lại `qa/qa-round3-v61.js` phải 20/20 hoặc 19/20 nếu I3 ghi nhận MINOR (B22 chấp nhận ghi nhận), hồi quy 86/212/39/32 + build/test_app vẫn PASS.

---

# NGHIỆM THU CUỐI VÒNG SỬA 4 V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 5 script cũ không sửa (`qa-core-v61.js`, `qa-browser-v61.js`, `qa-rerun-v61.js`, `qa-final-v61.js`, `qa-round3-v61.js`); viết script biến thể mới `qa/qa-round4-v61.js` (+ `qa/qa-round4-results.json`, 21 ca U01–U21) quanh I1/I2/I3 — 4 trạng thái Stop Work + biến thể trạng thái qua backup checksum hợp lệ/Import thô/API/tiêm trực tiếp × KPI/WsCore/báo cáo scorecard/Passport/trang chủ workspace/canStart/authorize/kpiSummary/dashboard/head; CC (kể cả mượn pháp nhân, Hết hiệu lực)/induction/FAT/hạng D/incidentHold/Tạm dừng hạ cấp mọi bề mặt; Đã gỡ/Đủ thật/conditional không hạ oan; luồng trống→readiness→báo cáo→backup→restore→SW mở. Không sửa code sản phẩm/script QA cũ, không merge/deploy/git. Build.py chạy lại md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

## VERDICT CUỐI VÒNG SỬA 4: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

I1/I2/I3 gốc vòng sửa 3 **đã đóng thật ở đường canonical**: qa-round3 20/20, eligibility một nguồn nhất quán KPI/WsCore/báo cáo/Passport/home/canStart/authorize cho Stop Work cả 4 trạng thái + mọi biến thể trạng thái qua backup/import/API/tiêm (U01–U05, U18–U20), CC Mất hiệu lực/chưa induction `false`/FAT canonical/hạng D/incidentHold hạ cấp mọi bề mặt (U07, U10, U12, U19), điểm tiền kiểm ngoài thang bị loại mọi bề mặt (U14), Đã gỡ/Đủ thật không hạ oan qua backup/import (U13, U15). Nhưng biến thể đường thật lộ **2 MAJOR**: (J1) lao động thêm qua UI workspace không bao giờ ghi `inductionCompleted` nên hạ cấp chưa-induction không kích hoạt ở đường người dùng thật, và biến thể giá trị induction qua backup cũng fail-open (U08, U21); (J2) CC "Hết hiệu lực" — trạng thái chọn được ngay trên UI — vẫn hiện "Được phép làm việc" + `canStart=true` ở mọi bề mặt eligibility trong khi `authorizeExecution` chặn, đúng dạng mâu thuẫn một-nguồn-sự-thật của I1 (U06, U21). Sửa J1+J2 + chạy lại `qa/qa-round4-v61.js` (trừ MINOR ghi nhận) là đủ điều kiện; không cần làm lại I2/I3/luồng chính.

| Bộ ca nghiệm thu cuối vòng sửa 4 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22 MINOR) | 0 | — |
| QA rerun (`qa/qa-rerun-v61.js`, R01–R20) | 20 | 0 | 0 | — |
| QA final (`qa/qa-final-v61.js`, F01–F23) | 23 | 0 | 0 | — |
| QA round3 (`qa/qa-round3-v61.js`, T01–T20) | 20 | 0 | 0 | — |
| QA round4 biến thể mới (`qa/qa-round4-v61.js`, U01–U21) | 15 | 6 (U06, U08, U09, U11, U16, U21) | 0 | — |
| **Tổng QA độc lập vòng này** | **144** | **7** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 91/91 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

Tuyên bố Builder đối chiếu: qa-round3 20/20 ✓, core 45/45 ✓, rerun 20/20 ✓, final 23/23 ✓, browser 21/22 (B22) ✓, workspace 91/91 ✓, KPI 212 ✓, smoke 39 ✓, e2e 32 ✓ — khớp số thật chạy lại. Tuyên bố "eligibility một nguồn / Stop Work chưa Đã gỡ = đang mở fail-closed" đúng cho Stop Work và các hạ cấp canonical; chưa đúng cho CC Hết hiệu lực và induction đường UI (J1/J2).

## MAJOR còn lại

- **J1 (U08, U21) — Chưa induction không hạ cấp ở đường UI thật + biến thể giá trị fail-open.** Form vận hành workspace (`js/ws-views.js` OPS_FORM workers + handler `add-ops`) có ô "Ngày induction" nhưng data gửi đi chỉ có `date/dueDate/plannedDate/workDate`, không có `inductionDate`/`inductionCompleted`; `operatingEligibility` chỉ hạ khi `inductionCompleted === false` đúng boolean. Bằng chứng data đúng như UI: thêm lao động không ngày induction trên hợp đồng Đủ+G4 → `inductionCompleted=undefined`, eligKpi=eligWs=báo cáo="Được phép làm việc" (lý do còn ghi "100% induction"), canStart=true, authorize ok=true. Chỉ đường import lao động (thiếu inductionDate → false) và API truyền thẳng `false` mới hạ cấp đúng. Qua backup, `inductionCompleted` = `"false"`/0/thiếu/null cũng giữ nguyên và không hạ cấp. Sửa gợi ý: UI ghi `inductionDate` + `inductionCompleted = !!inductionDate`; eligibility/chuẩn hoá fail-closed — chỉ `true` mới tính đã induction (hoặc chuẩn hoá `"false"`/0/null/thiếu về false khi nạp, như Stop Work vòng này).
- **J2 (U06, U21) — CC "Hết hiệu lực" mâu thuẫn eligibility ↔ authorize.** Select trạng thái CC trên UI gồm "Hết hiệu lực" (`js/ws-views.js` OPS_FORM criticalControls). Trên hợp đồng Đủ+G4, CC trạng thái này (kể cả biến thể "Mất hiệu lực." qua API) cho eligKpi=eligWs=báo cáo scorecard="Được phép làm việc", canStart=true, nhưng `authorizeExecution` chặn ("Kiểm soát trọng yếu … đang Hết hiệu lực"). Báo cáo gửi Trưởng ban HSSE + màn Sẵn sàng tuyên bố được phép/bắt đầu được trong khi bắt đầu việc thật bị chặn — cùng họ mâu thuẫn hai bề mặt của H1/I1. Sửa gợi ý: một định nghĩa CC chặn việc dùng chung — hoặc eligibility/canStart hạ cấp khi CC Hết hiệu lực (như authorize), hoặc authorize bỏ chặn CC đã hết hiệu lực/đã rút khỏi phạm vi kèm ghi rõ; bổ sung test cả 5 trạng thái CC UI × mọi bề mặt. (Suy giảm/Chưa xác minh/Có hiệu lực không hạ oan — U06 phần đó PASS.)

## BIẾN THỂ ĐÃ BỊ CHẶN ĐÚNG / KHÔNG HẠ OAN (bằng chứng)

- **I2 Stop Work (U01–U05, U18, U20):** 4 trạng thái chuẩn qua API — 3 trạng thái mở hạ "Tạm dừng có điều kiện" nhất quán KPI/WsCore/báo cáo/Passport/home, canStart=false, authorize chặn, kpiSummary/dashboard/head đếm mở=1, alert + zoneOpenItems chứa lệnh; "Đã gỡ" Được phép + authorize ok, đếm 0. 18 biến thể qua backup (`Đã gỡ `, `đã gỡ`, `ĐÃ GỠ`, `Da go`, zero-width, NFD, `Closed`, `Released`, rỗng, null, số 123, thiếu status, `cho go`…) đều chuẩn hoá về trạng thái mở (biến thể Đã gỡ → Chờ gỡ), hạ cấp + chặn; Import thô tương tự; API từ chối mọi trạng thái tự do, rỗng → Đang dừng; tiêm trực tiếp không qua chuẩn hoá vẫn fail-closed mọi bề mặt. SW hợp đồng khác cùng zone chặn, khác zone không hạ oan; A SW Đang khắc phục/B sạch khác zone cùng pháp nhân không lây chéo.
- **I1 hạ cấp canonical (U07, U10, U12, U19):** CC mượn của pháp nhân Mất hiệu lực hạ cấp + chặn, có CC riêng Có hiệu lực thì CC hợp đồng khác không lây; hạng D thật (điểm 30, không CC/induction/FAT/SW) → "Không được xét thầu mới" nhất quán KPI/WsCore/báo cáo + chặn canStart/authorize, hạng A (100) không hạ oan; Đạt có điều kiện chồng SW Chờ gỡ/CC Mất hiệu lực → Tạm dừng + chặn, chồng Đã gỡ giữ text conditional + canStart conditional; Đã gỡ+CC Mất hiệu lực vẫn chặn, SW mở+FAT → Tạm đình chỉ toàn bộ nhất quán.
- **I3 điểm tiền kiểm (U14):** 999/-5/100.1/`abc`/`1e2`/`+85` qua backup → null/N/A ở state/báo cáo/Capability, API từ chối không ghi, tiêm trực tiếp 999 → N/A/null; chuỗi số thuần (`85 `, ` 85`, `85.5`, `085`) chuẩn hoá thành số, 0/100 giữ nguyên, API `85.5` ghi 85.5.
- **Không hạ oan + luồng hợp lệ (U13, U15):** Đủ thật + Đã gỡ + CC Có hiệu lực + induction `true` → Được phép mọi bề mặt + canStart + authorize ok, giữ nguyên qua backup/restore và Import thô, pq Đạt điểm 85; trống 0 thực thể → hồ sơ/readiness → báo cáo Được phép → backup/restore giữ nguyên → thêm SW Đang khắc phục hạ cấp mọi bề mặt + authorize chặn, qua backup/restore lần nữa vẫn chặn. incidentHold partial/full + Tạm dừng hạ cấp + chặn cả tiêm trực tiếp lẫn qua backup (U11 phần đó PASS); Rules issuePTW bị chặn khi SW Chờ gỡ cùng zone (U17).

## MINOR còn lại

- **U09** FAT biến thể `type='FAT '`/`Fatality`/`classification='FAT'`/`Tử vong` qua API/backup không hạ cấp (chỉ đúng `FAT`/`fat`); đường UI thật có select loại sự cố gồm `FAT` canonical ở route Khắc phục (`js/views.js`) nên đường hợp lệ hạ cấp đúng — nên chuẩn hoá type khi nạp/API như Stop Work để fail-closed.
- **U11** Lifecycle `Tạm đình chỉ` trong backup workspace bị chuẩn hoá về `Đã trao thầu` → Được phép + authorize ok (workspace không có trạng thái vòng đời này trong `LIFECYCLE_STATES`, chỉ fixture Present có; hồ sơ gate vẫn phải đạt thật mới Được phép nên không phải vượt rào hồ sơ — ghi nhận, cân nhắc giữ Tạm đình chỉ như Tạm dừng khi nạp).
- **U16** Báo cáo head/readiness vẫn hiện "Sẵn sàng huy động"/"Có" khi SW Chờ gỡ/FAT trên stage Đủ (mobilizationReady tính theo Stage-Gate; head có dòng đếm Stop Work đang mở riêng, readiness có cột Sẵn sàng thực hiện=Chưa) — không hiện "Được phép làm việc" nhưng dễ đọc nhầm là sẵn sàng làm việc; nên kèm eligibility vào hai báo cáo này.
- **B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh raw.githubusercontent) — 6 lỗi `ERR_TUNNEL_CONNECTION_FAILED` trong môi trường QA; CCC không phụ thuộc ngoài. Không chặn workspace.
- MINOR vòng trước còn nguyên: lifecycle Đã hoàn thành/Đã đóng/Tạm dừng trong file nạp được giữ; hồ sơ Đạt `effectiveFrom` tương lai tính satisfied ngay; reviewer/người xác nhận chỉ bắt chuỗi không rỗng.

## HỒI QUY + MÀN HÌNH

Workspace 91/91, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser: CCC mở trống + KPI N/A (B01), XSS escape (B02), 127 yêu cầu UI (B03), readiness chặn (B04), IndexedDB/backup/restore/reset/legacy/Present (B05–B10), 14 route CCC + 16 màn app chính, không tràn ngang 1440/1024/768/390 hai app (B11–B21) đều PASS; chỉ B22 FAIL MINOR như trên.

## NOT RUN (trung thực, không tính PASS)

- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace).

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY (vòng này)

1. J1: induction đường UI ghi `inductionDate`/`inductionCompleted` thật; eligibility + chuẩn hoá khi nạp fail-closed cho giá trị không phải `true` (kể cả `"false"`/0/null/thiếu) — lao động chưa induction hạ cấp mọi bề mặt + chặn canStart/authorize.
2. J2: một định nghĩa CC chặn việc dùng chung eligibility/canStart/authorize — CC "Hết hiệu lực" (select UI) không còn Được phép/canStart=true trong khi authorize chặn; test đủ 5 trạng thái CC UI × mọi bề mặt.
3. Bổ sung test hồi quy J1/J2 vào bộ workspace; chạy lại `qa/qa-round4-v61.js` phải PASS U06/U08/U21 (U09/U11/U16/B22 chấp nhận ghi nhận MINOR), hồi quy 91/212/39/32 + build/test_app vẫn PASS.

---

# NGHIỆM THU CUỐI VÒNG SỬA 5 V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 6 script cũ không sửa (`qa-core-v61.js`, `qa-browser-v61.js`, `qa-rerun-v61.js`, `qa-final-v61.js`, `qa-round3-v61.js`, `qa-round4-v61.js`); viết script biến thể mới `qa/qa-round5-v61.js` (+ `qa/qa-round5-results.json`, 20 ca V01–V20) quanh J1/J2/U09/U11/U16 — induction qua UI-data đúng handler `add-ops`/backup checksum hợp lệ/Import thô/import CSV/API mọi giá trị (bool/chuỗi/số/null/mảng/object/thiếu±ngày/ngày hỏng/ngày tương lai), đủ 5 trạng thái CC × KPI/WsCore/báo cáo scorecard/readiness/head/Passport/trang chủ/canStart/authorize + biến thể/phạm vi/CC thay thế, FAT biến thể API/backup, lifecycle biến thể, luồng hợp lệ trống→readiness→báo cáo→backup→restore/import kiểm không hạ oan. Không sửa code sản phẩm/script QA cũ, không merge/deploy/git. Build.py chạy lại md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

## VERDICT CUỐI VÒNG SỬA 5: CHƯA ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

J1/J2/U09/U11/U16 gốc vòng sửa 4 **đã đóng thật ở đường canonical**: qa-round4 21/21, induction UI-data trống ngày hạ cấp mọi bề mặt và có ngày thì Được phép (V01), API/backup/import/CSV fail-closed mọi giá trị không phải `true` (V02–V04, trừ MINOR V03), đủ 5 trạng thái CC nhất quán eligibility/canStart/authorize/báo cáo (V08), FAT canonical + biến thể Builder đã sửa (V12 phần đó, V13), Tạm đình chỉ canonical giữ qua backup/import (V14 phần đó), head/readiness phân biệt Stage-Gate vs eligibility ở mọi hạ cấp (V15), luồng hợp lệ Đủ+induction đủ+CC Có hiệu lực không hạ oan qua báo cáo/backup/restore/import (V16–V20). Nhưng biến thể đường thật lộ **2 MAJOR**: (K1) bản ghi vận hành hạ cấp không có đường khôi phục — lao động ghi chưa-induction rồi bổ sung induction, CC Hết/Mất hiệu lực rồi đăng ký CC thay thế, lao động đã rút quân đều kẹt hạ cấp vĩnh viễn vì không có sửa/xóa bản ghi vận hành (V06, V07, V11); (K2) ngày induction tương lai qua UI/import/backup vẫn tính đã induction, Được phép + authorize trước ngày induction (V05). Sửa K1+K2 + chạy lại `qa/qa-round5-v61.js` (trừ MINOR ghi nhận) là đủ điều kiện; không cần làm lại J1/J2 canonical/luồng chính.

| Bộ ca nghiệm thu cuối vòng sửa 5 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22 MINOR) | 0 | — |
| QA rerun (`qa/qa-rerun-v61.js`, R01–R20) | 20 | 0 | 0 | — |
| QA final (`qa/qa-final-v61.js`, F01–F23) | 23 | 0 | 0 | — |
| QA round3 (`qa/qa-round3-v61.js`, T01–T20) | 20 | 0 | 0 | — |
| QA round4 (`qa/qa-round4-v61.js`, U01–U21) | 21 | 0 | 0 | — |
| QA round5 biến thể mới (`qa/qa-round5-v61.js`, V01–V20) | 12 | 8 (V03, V05–V07, V09, V11, V12, V14) | 0 | — |
| **Tổng QA độc lập vòng này** | **162** | **9** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 95/95 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

Tuyên bố Builder đối chiếu: qa-round4 21/21 ✓, core 45/45 ✓, rerun 20/20 ✓, final 23/23 ✓, round3 20/20 ✓, browser 21/22 (B22) ✓, workspace 95/95 ✓, KPI 212 ✓, smoke 39 ✓, e2e 32 ✓ — khớp số thật chạy lại. Tuyên bố "đóng J1/J2 + U09/U11/U16" đúng ở đường canonical/UI select; chưa đúng ở đường khôi phục bản ghi vận hành và ngày induction tương lai (K1/K2).

## MAJOR còn lại

- **K1 (V06, V07, V11) — Hạ cấp vận hành không có đường khôi phục, kẹt vĩnh viễn.** Không có API/UI sửa/xóa bản ghi vận hành (`updateOperational`/`deleteOperational` không tồn tại trong `js/ws-core.js`/`js/ws-views.js`; ghi lại cùng mã bị chặn trùng mã, import cùng mã bị tính trùng bỏ qua). Bằng chứng đường hợp lệ: (a) lao động ghi trống ngày induction đúng nhãn UI "để trống = chưa induction" → Tạm dừng; sau khi lao động hoàn thành induction, ghi lại cùng mã API bị từ chối "Trùng mã Lao động/nhân sự", import CSV cùng mã added=0/dup=1 → vẫn Tạm dừng, authorize chặn vĩnh viễn. (b) CC "Hết hiệu lực"/"Mất hiệu lực" → đăng ký CC thay thế "Có hiệu lực" (đúng hướng dẫn trong reason của hệ thống: "đăng ký CC thay thế và cập nhật bản ghi") → vẫn Tạm dừng/canStart=false/authorize chặn vì bản ghi CC cũ còn trong danh sách chặn và không cập nhật/xóa được. (c) Lao động trạng thái UI "Đã rút quân"/"Ngừng việc" chưa induction vẫn hạ cấp hợp đồng như lao động đang làm việc. Cách vòng duy nhất hiện nay là xuất JSON sửa tay rồi Import thô hoặc reset workspace — không phải đường vận hành hợp lệ cho Personal Workspace. Sửa gợi ý: thêm sửa/xóa (có audit) bản ghi vận hành tối thiểu cho workers/criticalControls, hoặc import/API ghi đè theo mã có xác nhận; đồng thời eligibility chỉ tính lao động đang làm việc (loại Đã rút quân/Ngừng việc) và CC đã thay thế/đã rút khỏi phạm vi không còn chặn khi có CC thay thế Có hiệu lực cùng phạm vi.
- **K2 (V05) — Ngày induction tương lai tính đã induction ngay.** UI-data `inductionDate=2099-01-01` (ô ngày UI chọn/gõ nhầm năm đều gửi được), import CSV ngày tương lai và backup thiếu `inductionCompleted` + ngày tương lai đều cho `inductionCompleted=true`, eligibility "Được phép làm việc", authorize ok — trước ngày induction lao động chưa được induction nhưng hệ thống tuyên bố đủ và cho bắt đầu việc. Đây là fail-open ngay trên đường UI thật của J1 (không cần chế tác file). Sửa gợi ý: ngày induction > hôm nay thì chưa tính đã induction (hạ cấp như chưa induction, ghi rõ ngày dự kiến) hoặc chặn nhập ngày tương lai ở UI/API/import/chuẩn hoá, nhất quán mọi đường.

## BIẾN THỂ ĐÃ BỊ CHẶN ĐÚNG / KHÔNG HẠ OAN (bằng chứng)

- **J1 canonical (V01–V04, V16–V20):** UI-data trống ngày → `inductionCompleted=false`, Tạm dừng nhất quán KPI/WsCore/báo cáo scorecard/readiness/head/Passport/home, canStart=false, authorize chặn; ngày quá khứ/hôm nay → Được phép + authorize. API mọi giá trị `false`/`"false"`/0/null/`"true"`/1/`"yes"`/`[]`/`{}`/bỏ trường không ngày → false + hạ cấp, chỉ boolean `true` hoặc bỏ trường + ngày hợp lệ mới Được phép, `false`+ngày vẫn chặn, ngày hỏng bị từ chối. Backup + Import thô cùng ma trận (kể cả thiếu+ngày hợp lệ suy ra true, thiếu+ngày hỏng/rác → false). Import CSV trống ngày/header tiếng Việt → false + hạ cấp, có ngày → Được phép, ngày hỏng → dòng lỗi không ghi. Hỗn hợp 1 đủ + 1 thiếu → chặn; hợp đồng khác không lây; hai hợp đồng cùng pháp nhân không lây chéo; conditional chồng chưa-induction → Tạm dừng + chặn; restore 2 lần idempotent (repairs lần 2 = 0), reason không ghi sai 100%.
- **J2 canonical (V08, V10, V15–V18):** đủ 5 trạng thái CC qua API × mọi bề mặt — Mất/Hết hiệu lực Tạm dừng nhất quán KPI/WsCore/báo cáo/Passport/home/readiness/head + canStart=false + authorize chặn; Chưa xác minh/Có hiệu lực/Suy giảm Được phép + authorize, không hạ oan. CC mượn pháp nhân Hết hiệu lực chặn, có CC riêng Có hiệu lực thì CC mượn không lây, pháp nhân khác không lây. Conditional chồng CC Hết → Tạm dừng + chặn. Biến thể ghi `Hết hiệu lực.`/`het hieu luc`/`HET_HIEU_LUC`/`Hết-hiệu-lực`/zero-width/NFD/`MẤT HIỆU LỰC` chuẩn hoá đúng; API từ chối trạng thái CC lạ.
- **U09/U11/U16 canonical (V13–V15):** FAT/`FAT `/Fatality/Tử vong./Chết người/classification/severity `fatal`/tiêu đề/mô tả tử vong → Tạm đình chỉ toàn bộ + chặn; LTI/MTC/RWDC/FirstAid/Near Miss "suýt tử vong"/Môi trường/Giao thông không nâng oan thành FAT. Lifecycle Tạm đình chỉ/Tạm dừng nguyên văn giữ qua backup/import/tiêm trực tiếp, hạ cấp + chặn. Head/readiness ở SW Chờ gỡ/FAT/CC Hết/chưa induction trên stage Đủ đều ghi "Chưa — Stage-Gate… nhưng Operating Eligibility bị hạ cấp" + cột Eligibility, head "CHƯA được phép làm việc"; Đủ thật ghi Có/Sẵn sàng huy động.
- **Luồng hợp lệ (V16):** trống 0 thực thể → hồ sơ G4 → readiness Đủ + induction đủ + CC Có hiệu lực → 8 báo cáo có dữ liệu → backup/restore **và** Import thô đều giữ Đủ/Được phép/pq Đạt + authorize ok; thêm lao động chưa induction sau restore hạ cấp và giữ nguyên qua backup lần 2.

## MINOR còn lại

- **V03** Backup/Import `inductionCompleted=true` kèm `inductionDate` hỏng (`2026-02-31`)/rác vẫn giữ true + Được phép (API thì chặn ngày hỏng) — chuẩn hoá nên hạ false khi ngày kèm không hợp lệ.
- **V09** CC đồng nghĩa ngoài whitelist qua backup/tiêm trực tiếp (`Hết hạn hiệu lực`/`Không còn hiệu lực`/`Expired`/`Vô hiệu lực`/`Hết hạn`/`Không hiệu lực`) chuẩn hoá về Chưa xác minh → Được phép + authorize; ngược lại phủ định `Chưa hết hiệu lực`/`Không mất hiệu lực` bị substring chuẩn hoá thành Hết/Mất hiệu lực → hạ oan. UI select/API canonical không lộ; nên mở rộng canonical + xử lý phủ định để fail-closed đúng nghĩa.
- **V12** FAT biến thể ngoài danh mục (`Fatal accident`, `Ngộ độc tử vong` ở type, `severity='Critical - fatal'`, ghi tử vong chỉ ở `note`, `type='LTI'` + tiêu đề tử vong, `type='FAT/LTI'`) qua API/backup không đình chỉ. UI select FAT canonical + tiêu đề/mô tả tử vong đã đúng — nên quét thêm note + xung đột type/tiêu đề fail-closed.
- **V14** Lifecycle biến thể ghi (`Tạm đình chỉ.`/`tam dinh chi`/`TẠM ĐÌNH CHỈ`/`Tạm dừng.`/`tam dung`) qua backup/import bị hạ về Đã trao thầu → Được phép (tiêm trực tiếp không dấu/hoa vẫn hạ cấp nhờ norm, thêm dấu chấm thì không). Canonical nguyên văn đã đúng — nên chuẩn hoá lifecycle như Stop Work/CC.
- **B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh raw.githubusercontent) — 5 lỗi `ERR_TUNNEL_CONNECTION_FAILED` trong môi trường QA; CCC không phụ thuộc ngoài. Không chặn workspace.
- MINOR vòng trước còn nguyên: lifecycle Đã hoàn thành/Đã đóng trong file nạp được giữ; hồ sơ Đạt `effectiveFrom` tương lai tính satisfied ngay; reviewer/người xác nhận chỉ bắt chuỗi không rỗng.

## HỒI QUY + MÀN HÌNH

Workspace 95/95, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser: CCC mở trống + KPI N/A (B01), XSS escape (B02), 127 yêu cầu UI (B03), readiness chặn (B04), IndexedDB/backup/restore/reset/legacy/Present (B05–B10), 14 route CCC + 16 màn app chính, không tràn ngang 1440/1024/768/390 hai app (B11–B21) đều PASS; chỉ B22 FAIL MINOR như trên.

## NOT RUN (trung thực, không tính PASS)

- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace).

## YÊU CẦU BUILDER SỬA TRƯỚC KHI TUYÊN BỐ READY (vòng này)

1. K1: đường khôi phục bản ghi vận hành hợp lệ (sửa/xóa có audit hoặc ghi đè theo mã có xác nhận cho workers/criticalControls; lao động Đã rút quân/Ngừng việc không kẹt hạ cấp; CC thay thế Có hiệu lực gỡ chặn của CC Hết/Mất cũ cùng phạm vi) + test hồi quy V06/V07/V11 vào bộ workspace.
2. K2: ngày induction tương lai không tính đã induction ở UI/API/import/backup (hạ cấp hoặc chặn nhập nhất quán) + test hồi quy V05.
3. Chạy lại `qa/qa-round5-v61.js` phải PASS V05/V06/V07/V11 (V03/V09/V12/V14/B22 chấp nhận ghi nhận MINOR), hồi quy 95/212/39/32 + build/test_app vẫn PASS.

# NGHIỆM THU CUỐI VÒNG SỬA 6 V6.1 (QA/Red Team độc lập, 11/12/2026)

Phương pháp: chạy lại nguyên 7 script cũ không sửa (`qa-core/qa-browser/qa-rerun/qa-final/qa-round3/qa-round4/qa-round5-v61.js`); viết script biến thể mới `qa/qa-round6-v61.js` (+ `qa/qa-round6-results.json`, 20 ca W01–W20) quanh K1/K2 — khôi phục induction qua UI-data edit/API/ghi lại cùng mã (kể cả khác hoa/thường)/import cập nhật 2 chiều/xoá có guard, CC thay thế cùng/khác khu vực/khác hợp đồng/sai trạng thái, marker superseded chế tác 5 dạng × tiêm/backup/import, bản thay thế suy giảm/xoá/dời khu vực/gỡ marker, CC Hết không kích hoạt lại, sửa/xoá sự cố-Stop Work bị chặn, rút quân biến thể 2 chiều, ngày induction ngày-mai/2099/hôm-nay/hỏng-rác mọi đường, conditional + mượn CC pháp nhân, audit/history chế tác, luồng trống→readiness→khôi phục→8 báo cáo→backup/restore×2/import. Không sửa code sản phẩm/script QA cũ, không merge/deploy/git. `build.py` chạy lại md5 `index.html` không đổi (`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

## VERDICT CUỐI VÒNG SỬA 6: ĐỦ ĐIỀU KIỆN PERSONAL WORKSPACE READY

K1/K2 **đã đóng thật mọi đường đã tấn công**: qa-round5 20/20 (trước 12/20), biến thể mới W01–W20 20/20. Lao động bổ sung induction khôi phục được qua Sửa UI-data (W01, history+audit, xoá ngày hạ cấp lại), API update fail-closed (W02), ghi lại cùng mã/import cập nhật đổi eligibility đúng 2 chiều kể cả import ngày tương lai hạ cấp lại (W03), xoá bắt buộc confirm+lý do+audit (W04). CC thay thế Có hiệu lực cùng hợp đồng+khu vực gỡ chặn Hết/Mất, giữ trạng thái cũ+history+audit `cc-superseded` (W05); sai khu vực/khu vực trống/Suy giảm/Chưa xác minh/khác hợp đồng không gỡ oan (W06); marker chế tác không qua được tiêm/backup/import, marker thật giữ qua backup (W07); bản thay thế Mất/bị xoá/dời khu vực/gỡ marker → CC cũ chặn lại, khôi phục gỡ lại (W08); CC Hết không kích hoạt lại qua update/ghi lại, CC Mất sửa về Có được (W09); sự cố/Stop Work không sửa/xoá qua đường này (W10); rút quân/ngừng việc kể cả biến thể ghi không tính induction, quay lại làm việc chặn lại, Tạm vắng vẫn chặn (W11). Ngày induction tương lai (ngày mai/2099) fail-closed UI/API/import/backup/import thô/tiêm + cảnh báo (W12); hôm nay đủ điều kiện, ngày hỏng/rác/sai định dạng hạ false/từ chối (W13). Luồng hợp lệ trống→Đủ G4→bị chặn→khôi phục cả hai→8 báo cáo→backup/restore×2/import giữ Được phép+marker+history+audit (W14); conditional không hạ oan, CC mượn pháp nhân nhất quán phạm vi V10 và có đường khôi phục bằng CC riêng (W15, W17); dời CC chặn sang hợp đồng cùng pháp nhân không thoát chặn (W18). Phạm vi tuyên bố: **Personal Workspace** (single-user, dữ liệu thật nhập tay trên thiết bị) — không phải Production MVP/multi-user.

| Bộ ca nghiệm thu cuối vòng sửa 6 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| QA core (`qa/qa-core-v61.js`, Q01–Q45) | 45 | 0 | 0 | — |
| QA browser (`qa/qa-browser-v61.js`, B01–B22) | 21 | 1 (B22 MINOR) | 0 | — |
| QA rerun (`qa/qa-rerun-v61.js`, R01–R20) | 20 | 0 | 0 | — |
| QA final (`qa/qa-final-v61.js`, F01–F23) | 23 | 0 | 0 | — |
| QA round3 (`qa/qa-round3-v61.js`, T01–T20) | 20 | 0 | 0 | — |
| QA round4 (`qa/qa-round4-v61.js`, U01–U21) | 21 | 0 | 0 | — |
| QA round5 (`qa/qa-round5-v61.js`, V01–V20) | 20 | 0 | 0 | — |
| QA round6 biến thể mới (`qa/qa-round6-v61.js`, W01–W20) | 20 | 0 | 0 | — |
| **Tổng QA độc lập vòng này** | **190** | **1 (B22 MINOR)** | **0** | xem NOT RUN |
| Hồi quy chạy lại độc lập | workspace 99/99 · KPI/Rules 212/212 · smoke 39/39 · e2e 32/32 · build.py OK md5 không đổi · test_app.js 40 PASS exit 0 | 0 | 0 | — |

Tuyên bố Builder đối chiếu: round5 20/20 ✓, core 45/45 ✓, rerun 20/20 ✓, final 23/23 ✓, round3 20/20 ✓, round4 21/21 ✓, browser 21/22 (B22) ✓, workspace 99/99 ✓, KPI 212 ✓, smoke 39 ✓, e2e 32 ✓ — khớp số thật chạy lại độc lập. Tuyên bố đóng K1/K2 đúng ở mọi đường QA tấn công trong vòng này.

## LỖI CÒN LẠI

- **BLOCKER/MAJOR: không còn** trong phạm vi Personal Workspace đã kiểm thử.
- **MINOR B22/F10** tài nguyên ngoài app chính (Google Fonts, ảnh raw.githubusercontent) — 6 lỗi `ERR_TUNNEL_CONNECTION_FAILED` trong môi trường QA vòng này; CCC không phụ thuộc ngoài. Không chặn workspace.
- **MINOR ghi nhận cũ còn nguyên:** lifecycle Đã hoàn thành/Đã đóng trong file nạp được giữ; hồ sơ Đạt `effectiveFrom` tương lai tính satisfied ngay; reviewer/người xác nhận chỉ bắt chuỗi không rỗng.
- **Ghi nhận hành vi (không phải lỗi):** import 2 dòng cùng mã trong 1 file — dòng 2 tính trùng bị bỏ qua (W20, valid=1/skipped=1), người dùng import lại file sửa để cập nhật; hợp đồng chưa có CC riêng thì mượn CC của pháp nhân (kể cả CC gắn hợp đồng khác cùng pháp nhân) nên dời CC chặn sang hợp đồng cùng pháp nhân không gỡ chặn cho hợp đồng gốc — fail-closed, khôi phục bằng CC riêng Có hiệu lực (W15/W17/W18).

## HỒI QUY + MÀN HÌNH

Workspace 99/99, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK md5 không đổi, test_app.js 40 PASS exit 0. Browser B01–B21 PASS (CCC mở trống+KPI N/A, XSS escape, 127 yêu cầu UI, readiness chặn, IndexedDB/backup/restore/reset/legacy/Present, 14 route CCC + 16 màn app chính, không tràn ngang 1440/1024/768/390); chỉ B22 FAIL MINOR như trên. Render màn Vận hành kiểm thêm ở W19: nút Sửa/Xoá workers, nhãn induction, hướng dẫn khôi phục/rút quân hiện thật.

## NOT RUN (trung thực, không tính PASS)

- iPad/iPhone/Safari thật + cảm ứng thật (chỉ Chromium giả lập khổ 1024/768/390).
- Mở .xls bằng Microsoft Excel thật; đính kèm >10MB/giới hạn IndexedDB thiết bị thật.
- /api/chat production (ngoài phạm vi workspace); merge/deploy/git (ngoài nhiệm vụ, chờ chủ dự án quyết).
