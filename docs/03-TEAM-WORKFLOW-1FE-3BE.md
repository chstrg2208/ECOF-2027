# 03 — Quy Trình Làm Việc Git & Chia Việc `1 Frontend + 3 Full Backend`

## 1. Quy ước Nhánh Git (Tránh Xung Đột Tuyệt Đối)
- Nhánh `main` chỉ nhận Pull Request đã pass GitHub Actions CI (`mvnw test` + `npm run build`).
- Đặt tên nhánh theo đầu việc:
  - Frontend (`@chstrg2208`): `feat/fe-<ten-tinh-nang>`
  - BE 1 (`@Kian1011-C`): `feat/be1-<ten-tinh-nang>`
  - BE 2 (`@duykhoiSD`): `feat/be2-<ten-tinh-nang>`
  - BE 3 (`@Tindo39851`): `feat/be3-<ten-tinh-nang>`

## 2. Quy ước Dải Flyway Migration Độc Lập
* Tuyệt đối **không sửa** `V1__init_core_schema_and_seed.sql` sau khi đã merge lên `main`. Nếu cần thêm bảng/cột cho module mình, tạo file migration mới theo đúng dải số:
  - **BE 1 (`iam`, `governance`, `store`, `supply`):** `V101__...sql`, `V102__...sql`, ...
  - **BE 2 (`pnl`, `ownership`, `payment`):** `V201__...sql`, `V202__...sql`, ...
  - **BE 3 (`academy`, `replication`, `advisor`):** `V301__...sql`, `V302__...sql`, ...

## 3. Chuẩn API Envelope (`ApiResponse<T>`)
Mọi endpoint REST dưới `/api/v1/**` đều trả về thống nhất:
```json
{
  "success": true,
  "message": "OK",
  "data": { ... },
  "timestamp": "2026-11-30T12:00:00Z"
}
```
Lỗi nghiệp vụ vi phạm quy tắc (`Cap-table != 100%`, `Maker == Checker`, `Lỗ không chia cổ tức`) ném `BusinessRuleException` $\rightarrow$ trả HTTP `422 Unprocessable Entity` kèm `message` rõ ràng để Frontend hiển thị Toast/Alert ngay.

## 4. Checklist Sprint 1 Cho Từng Thành Viên
- **`@chstrg2208` (FE):** Nối API thật cho `Store M1/M2/M3`, dựng `POS Lite 1-Screen`, `Academy 8 Năng lực` & `Career Ladder`.
- **`@Kian1011-C` (BE 1):** Tạo `V101__store_pos_supply.sql` + CRUD Menu/BOM, Shift Closing tự trừ tồn kho, Bảng giá cung ứng công khai Holding, và Maker-Checker Approval API.
- **`@duykhoiSD` (BE 2):** Tạo `V201__ledger_vesting_payos.sql` + Lưu kỳ P&L thật theo tháng, 5 giao dịch tích lũy vốn (`Direct`, `Sweat`, `Reinvest`, `Matching`, `Vesting`), Buyback & PayOS QR Webhook.
- **`@Tindo39851` (BE 3):** Tạo `V301__academy_replication_ai.sql` + Thi/Chấm chứng nhận 8 năng lực, API xét duyệt lên 6 cấp bậc, Workflow Cell Replication & AI Business Advisor Read-Only.
