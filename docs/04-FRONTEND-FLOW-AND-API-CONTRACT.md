# 04 — Bản Giao Việc & Hợp Đồng API Chuẩn Cho 3 Backend (`1 FE-First + 3 BE`)

> **Trạng thái hiện tại:** Toàn bộ **Frontend (Trang Landing Page công khai `/`, Trang Login `/login` + 7 phân hệ CRM nội bộ từ `/dashboard`)** đã hoàn chỉnh trên `EcofWorkspaceContext` & `ecofApi.js`. Nhóm **3 bạn Backend (`BE 1`, `BE 2`, `BE 3`)** chỉ cần bám đúng danh sách Endpoint và Payload JSON dưới đây để viết API Spring Boot và Migration Flyway trong package riêng của mình mà **không đụng code nhau**.

---

## 1. Quy Ước Bất Biến Chung (`common/`)
- **Response Wrapper chuẩn:** Mọi API đều trả về `ApiResponse<T>`:
  ```json
  { "success": true, "message": "OK", "data": { ... }, "timestamp": "2026-12-01T10:00:00Z" }
  ```
- **Xác thực JWT (`/api/v1/auth/login`):** Đã có sẵn trong Base (`AuthController`). Frontend trang `/login` gửi `{ "email": "...", "password": "..." }`, nhận `{ "accessToken": "...", "role": "HOLDING_ADMIN" }` và đính kèm header `Authorization: Bearer <token>`.
- **Kiểu số chính xác:** Tiền VNĐ dùng `BigDecimal` (`NUMERIC(18,0)`); Tỷ lệ `%` cổ phần dùng `BigDecimal` scale `4` (`NUMERIC(7,4)`), **luôn bảo toàn tổng Vested toàn điểm bán = `100.0000%`**.
- **Chặn Maker == Checker:** Mọi thay đổi P&L hoặc cổ phần bắt buộc tạo bản ghi `PENDING` ở `audit_approvals` kèm `evidence_document_url`; chỉ được ghi sổ chính khi Checker khác Maker bấm duyệt.

---

## 2. Phân Công Chi Tiết Theo 3 Thành Viên Backend

### Thành viên BE 1 (`@Kian1011-C`) — `iam/`, `store/`, `supply/`, `governance/` (`V1xx__*.sql`)
| Màn hình FE gọi | Method & Endpoint | Request Payload mẫu (FE đang dùng) | Nghiệp vụ BE cần xử lý |
| :--- | :--- | :--- | :--- |
| `/dashboard` (`+ Mở Điểm Bán`) | `POST /api/v1/stores` | `{ code, name, district, storeFormat, legalStage, managerName, investedCapitalVnd }` | Chỉ `HOLDING_ADMIN` được tạo; tự khởi tạo Cap-Table `60/20/15/5` (hoặc `85/10/5` Pilot) tổng `100.0000%`. |
| `/pos-supply` (`Quầy POS`) | `POST /api/v1/stores/{code}/pos-orders` | `{ items: [{ menuItemId, qty }] }` | Tính doanh thu, COGS và **tự động trừ tồn kho** theo công thức BOM (`beans`, `milk`, `cups`, `syrup`). |
| `/pos-supply` (`Chốt ca`) | `POST /api/v1/stores/{code}/shifts/close` | `{ actorName }` | Cộng dồn `openShiftCups`, `openShiftRevenueVnd` vào `accumulated` của tháng, reset ca về `0`, lưu `shift_logs`. |
| `/pos-supply` (`Kho Holding`) | `POST /api/v1/stores/{code}/supply-orders` | `{ ingredientId, packCount }` | Cộng tồn kho theo `packSize * packCount`, tính chi phí đúng **bảng giá công khai** `catalogVersion` (`Mục 9`). |
| `/pos-supply` (`Báo hao hụt`) | `POST /api/v1/stores/{code}/inventory/wastage` | `{ ingredientId, qty, reason }` | Trừ kho (`>= 0`) và ghi nhận chứng từ hao hụt vào `ImmutableAuditLog`. |
| `/governance-ai` (`Duyệt chi`) | `GET /api/v1/governance/approvals` & `GET /api/v1/governance/audit-logs` | `?status=PENDING` | Trả danh sách hồ sơ chờ duyệt và nhật ký kiểm toán kèm `sha256Hash`. |
| `/governance-ai` (`Approve / Reject`) | `POST /api/v1/governance/approvals/{id}/decide` | `{ decision: "APPROVED" \| "REJECTED" }` | **Bắt buộc kiểm tra `makerUserId != checkerUserId`** và quyền `HOLDING_ADMIN`; nếu `APPROVED`, gọi transaction ghi sổ cái tương ứng. |
| `/ownership` & `/governance-ai` (`Kiểm tra độc lập`) | `GET /api/v1/governance/independent-audit-export?storeCode=` | Query `storeCode` | Trả trọn bộ JSON (Store, Cap-Table `100%`, Ledger, Approvals, Audit Hash) phục vụ kiểm toán độc lập (Mục 13). |
| `/dashboard` (`Lộ Trình 36 Tháng & Nguồn thu Holding`) | `GET /api/v1/holding/revenue-summary` | Query optional `month` | Trả 3 dòng nguồn thu Holding (`Phí 5%`, `Biên cung ứng nguyên liệu & thiết bị`, `Cổ tức 60%`) + 7 KPI chiến lược (Mục 9 & 14). |
| `/dashboard` (`Inline Edit + Property History`) | `PATCH /api/v1/stores/{code}` & `GET /api/v1/stores/{code}/property-history` | `{ managerName, district, avgCupsPerDay }` | Cập nhật trường cửa hàng ngay trong Drawer chi tiết và lưu lịch sử `oldValue -> newValue` theo từng trường. |
| `/pos-supply` (`3 Ca Sáng/Chiều/Tối`) | `POST /api/v1/stores/{code}/shifts/{shiftKey}/close` & `POST .../reopen` | `{ actorName }` (`shiftKey`: `MORNING \| AFTERNOON \| EVENING`) | Quản lý đủ 3 ca mỗi ngày (`06:30–11:30`, `11:30–17:00`, `17:00–22:00`), hỗ trợ mở bán ca tiếp theo và mở lại ca khi cần. |
| Mọi bảng CRM (`Filter / Sort / Pagination / CSV`) | Query chuẩn trên mọi `GET` list endpoints | `?search=&sortBy=&sortDir=asc\|desc&page=1&size=10` | Thống nhất tham số lọc đa trường, sắp xếp cột, phân trang và xuất CSV tiếng Việt UTF-8. |
| `/tasks-docs` (`Công Việc & Nhắc Hạn SLA`) | `GET / POST /api/v1/ops/tasks` & `PATCH /api/v1/ops/tasks/{id}/status` | `{ title, storeCode, priority, taskType, dueDate, relatedEntityCode }` | Quản lý nhắc việc định kỳ ngày 05 (nộp sao kê P&L), ngày 15 (quỹ 30% & phí 5%) và chuyển trạng thái Kanban/List. |
| `/tasks-docs` (`Thư Viện Chứng Từ & Ghi chú`) | `GET / POST /api/v1/ops/documents` & `PATCH /api/v1/notes/{id}/pin` | `{ fileName, category, storeCode, expiryDate }` | Lưu trữ Hợp đồng, Giấy phép VSATTP (cảnh báo sắp hết hạn), Sao kê P&L và ghim Note quan trọng trên hồ sơ. |

---

### Thành viên BE 2 (`@duykhoiSD`) — `pnl/`, `ownership/`, `payment/` (`V2xx__*.sql`)
| Màn hình FE gọi | Method & Endpoint | Request Payload mẫu (FE đang dùng) | Nghiệp vụ BE cần xử lý |
| :--- | :--- | :--- | :--- |
| `/pnl-waterfall` (`Mô phỏng`) | `POST /api/v1/pnl/simulate` *(Đã có Base)* | `{ cupsPerDay, pricePerCupVnd, operatingDays, ... }` | Trả kết quả hòa vốn `~62 ly/ngày`, quỹ dự phòng `30%`, chia `70%` (`60/20/15/5`), lỗ $\rightarrow$ chia `0đ`, lương `100%`. |
| `/pnl-waterfall` (`Chốt tháng`) | `POST /api/v1/stores/{code}/pnl-closings` | `{ cupsPerDay, evidenceRef, reserveAddVnd, distributableVnd }` | Tạo hồ sơ `PNL_CLOSING` trạng thái `PENDING` sang `audit_approvals`. Khi Checker duyệt mới cộng quỹ `30%` và ví cổ đông `70%`. |
| `/ownership` (`Sổ cái`) | `GET /api/v1/stores/{code}/ledger` | Query param `?search=` | Trả lịch sử biến động vốn `Append-Only` (`DIRECT_INVESTMENT`, `SWEAT_EQUITY`, `PROFIT_REINVESTMENT`, `MATCHING_CONTRIBUTION`, `VESTING_UNLOCK`, `GOOD_LEAVER_BUYBACK`, `CAPITAL_CALL`). |
| `/ownership` (`Góp vốn / Mua lại / Chống pha loãng`) | `POST /api/v1/ownership/proposals` | `{ storeCode, requestType, mechanism, pctDelta, matchingPctDelta, addedCapitalVnd, evidenceRef }` | Kiểm tra không cho `ASSOCIATE` mở ví; đưa vào `audit_approvals` (`PENDING`). Hỗ trợ `VESTING_UNLOCK`, `CAPITAL_CALL` (Pro-rata), `LEAVER_BUYBACK`, `DISPUTE_AUDIT`. |
| `/ownership` (`Lên Đồng sở hữu`) | `POST /api/v1/stores/{code}/legal-upgrade` | `{ targetStage: "CO_OWNED_ENTITY", evidenceRef }` | Tạo đề xuất chuyển đổi 2 giai đoạn `PROFIT_SHARING_PILOT` $\rightarrow$ `CO_OWNED_ENTITY` (`60/20/15/5`, Mục 13). |
| `/ownership` (`VietQR Modal`) | `POST /api/v1/payments/payos/webhook` | `{ storeCode, txCode, amountVnd, description }` | Xác thực chữ ký webhook thanh toán VietQR, trả mã `txCode` hợp lệ gắn vào chứng từ. |

---

### Thành viên BE 3 (`@Tindo39851`) — `academy/`, `replication/`, `advisor/` (`V3xx__*.sql`)
| Màn hình FE gọi | Method & Endpoint | Request Payload mẫu (FE đang dùng) | Nghiệp vụ BE cần xử lý |
| :--- | :--- | :--- | :--- |
| `/academy-cell` (`Ma trận 12 NV`) | `GET /api/v1/academy/staff` | `?storeCode=` | Trả danh sách nhân sự kèm mảng 8 chứng chỉ `signedOff[8]` và điểm lý thuyết `quizScore / quizTotal`. |
| `/academy-cell` (`Chấm 8 năng lực`) | `PATCH /api/v1/academy/staff/{id}/competencies/{idx}` | `{ passed: true \| false }` | Chỉ `STORE_MP` hoặc `HOLDING_ADMIN` được ký xác nhận thực hành tại xe. |
| `/academy-cell` (`Thi lý thuyết`) | `POST /api/v1/academy/staff/{id}/quiz-submissions` | `{ answers: [1, 0, 2, 1, 0] }` | Chấm điểm 5 câu chuẩn quy chế ECOF, lưu `quizScore`, ghi audit log. |
| `/academy-cell` (`Xét thăng cấp`) | `POST /api/v1/academy/staff/{id}/promote` | `{}` | Thăng cấp **phi tự động** (`Mục 7`): kiểm tra `signedOffCount >= nextTier.minScore` (VD lên MP cần `8/8`). |
| `/academy-cell` (`Kanban Tách Xe`) | `GET /api/v1/replications` & `POST /api/v1/replications` | `{ motherStoreCode, title, successorName, storeFormat, capitalVnd }` | **Chống đa cấp (`Mục 10`):** Từ chối tạo nếu xe mẹ `< 62 ly/ngày`. |
| `/academy-cell` (`Bước tiếp`) | `POST /api/v1/replications/{id}/advance` | `{}` | Chặn chuyển qua `SITE_UNDERWRITING` nếu chưa có kế nhiệm `8/8`; chỉ mở `mentorBonusUnlocked` khi cả 2 xe đều đạt KPI vận hành thật. |
| `/governance-ai` (`AI Advisor`) | `POST /api/v1/stores/{code}/ai-advisor/query` | `{ question }` | Read-Only AI tổng hợp dữ liệu xe dưới `62 ly`, SKU chạm ngưỡng, quỹ `30%` và xe đủ điều kiện tách tế bào (tuyệt đối không có quyền ghi DB). |
| `Top Header` (`CommHub Drawer`) | `GET / POST /api/v1/comm/messages` & `POST /api/v1/comm/messages/{id}/convert-task` | `{ channel, text }` (`@M1-HCM-001`, `@TK-2601`) | Kênh trao đổi điều hành 3 channel; tự phân tích tag `@M...` / `@TK-...` để chuyển tin nhắn thành `OpsTask` ưu tiên `HIGH`. |

---

## 3. Trình Tự Nối API Từ Frontend (`src/services/ecofApi.js`)
1. Khi mỗi bạn BE hoàn thành endpoint nào ở bảng trên, chỉ cần test xanh trên Swagger UI (`http://localhost:8080/swagger-ui.html`).
2. Sau đó bạn Frontend (`@chstrg2208`) đổi từng hàm trong `EcofWorkspaceContext.jsx` sang gọi `fetchJson(...)` trong `ecofApi.js` (giữ nguyên fallback `offline-seed` nếu chưa bật backend).
