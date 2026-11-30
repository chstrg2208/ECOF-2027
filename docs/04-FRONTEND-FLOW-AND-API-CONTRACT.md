# 04 — Lộ Trình Frontend-First & Bản Hợp Đồng API Cho 3 Bạn Backend (`1 FE + 3 BE`)

## 1. Tại Sao Bạn (`@chstrg2208` — Full Frontend) Nên Chạy Trước?
Với đội hình **1 Frontend + 3 Backend**, cách làm thông minh nhất là **FE-First (Interactive UI Prototype + Contract Freeze)**:
1. **Không bị kẹt chờ Backend:** Giao diện React chạy sẵn trên `EcofWorkspaceContext` (đủ 6 luồng tương tác liên hoàn + `localStorage`), bạn có thể mang đi demo ngay cho giảng viên duyệt UX & nghiệp vụ ở Tuần 1–2.
2. **Làm "đề bài trực quan" cho 3 bạn Backend:** Thay vì viết Word dài dòng dễ hiểu sai field, 3 bạn BE chỉ cần mở app tại `http://localhost:5173`, bấm thử từng nút và nhìn bảng Contract bên dưới để code đúng endpoint + payload JSON.
3. **Nối API từng bước không đứt gãy:** Ở từng màn hình, khi `BE 1 / BE 2 / BE 3` xong endpoint nào, bạn chỉ việc nối `fetchJson(...)` trong `src/services/ecofApi.js` thay cho hàm local state ở màn hình đó.

---

## 2. Bản Đồ 6 Màn Hình Frontend $\leftrightarrow$ Endpoint Backend

| Màn hình Frontend (`@chstrg2208`) | Người phụ trách Backend | Endpoints cần triển khai (`ApiResponse<T>`) |
| :--- | :---: | :--- |
| **1. Tổng Quan & Luồng Chính** (`/`) | Cả 3 BE | • `GET /api/v1/stores` (Đã có trong Base)<br>• `GET /api/v1/governance/approvals?status=PENDING` (`BE 1`) |
| **2. POS Lite & Kho Holding** (`/pos-supply`) | **BE 1 (`@Kian1011-C`)** | • `GET /api/v1/stores/{code}/menu` & `GET /api/v1/stores/{code}/inventory`<br>• `POST /api/v1/stores/{code}/pos-orders` (Bán đơn + trừ BOM tự động)<br>• `POST /api/v1/stores/{code}/shifts/close` (Chốt ca $\rightarrow$ `accumulatedRevenueVnd`)<br>• `POST /api/v1/stores/{code}/supply-orders` (Nhập hàng theo bảng giá công khai `catalogVersion`) |
| **3. Chốt P&L & Thác Lợi Nhuận** (`/pnl-waterfall`) | **BE 2 (`@duykhoiSD`)** | • `POST /api/v1/pnl/simulate` (Đã có trong Base)<br>• `POST /api/v1/stores/{code}/pnl-closings` (Tạo đề xuất chốt tháng gửi sang `audit_approvals`) |
| **4. Cap-Table & Ví Cổ Phần** (`/ownership`) | **BE 2 (`@duykhoiSD`)** | • `GET /api/v1/stores/{storeId}/cap-table` (Đã có trong Base)<br>• `GET /api/v1/stores/{code}/ledger` (Lịch sử sổ cái `Append-Only`)<br>• `POST /api/v1/ownership/proposals` (`DIRECT_INVESTMENT`, `PROFIT_REINVESTMENT`, `SWEAT_EQUITY`, `LEAVER_BUYBACK`, `CAPITAL_CALL`)<br>• `POST /api/v1/payments/payos/webhook` (Xác nhận giao dịch góp vốn QR) |
| **5. Academy & Nhân Bản Xe** (`/academy-cell`) | **BE 3 (`@Tindo39851`)** | • `GET /api/v1/academy/roadmap` (Đã có trong Base)<br>• `GET /api/v1/academy/staff` & `PATCH /api/v1/academy/staff/{id}/competencies/{idx}`<br>• `POST /api/v1/academy/staff/{id}/promote` (Chặn thăng cấp nếu chưa đủ năng lực)<br>• `GET /api/v1/replications` & `POST /api/v1/replications/{id}/advance` (Khóa thưởng đào tạo khi 2 xe chưa đạt KPI) |
| **6. Duyệt Chứng Từ & AI Advisor** (`/governance-ai`) | **BE 1 + BE 3** | • `GET /api/v1/governance/approvals` & `GET /api/v1/governance/audit-logs` (**BE 1**)<br>• `POST /api/v1/governance/approvals/{id}/decide` (**BE 1** — chặn cứng `maker == checker`)<br>• `GET /api/v1/stores/{code}/ai-advisor` (**BE 3** — Read-Only dự báo ly bán, tồn kho, lịch ca) |

---

## 3. Lưu Ý Quan Trọng Khi 3 Backend Ghép Vào Frontend
- Mọi hành động làm thay đổi **Tiền chia lợi nhuận** hoặc **Tỷ lệ cổ phần %** **KHÔNG** ghi thẳng vào bảng `ownership_accounts` từ API tạo đề xuất, mà phải tạo dòng `PENDING` ở `audit_approvals` kèm `evidence_document_url`. Chỉ khi `HOLDING_ADMIN` (khác với `maker`) bấm duyệt (`APPROVED`), Backend mới chạy `@Transactional` ghi vào `equity_ledger_entries` và cập nhật `ownership_accounts`.
