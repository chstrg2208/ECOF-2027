# 02 — Kiến Trúc Dữ Liệu, ERD & 5 Chốt Chặn Bất Biến Backend

## 1. Sơ Đồ Thực Thể Cốt Lõi (Core ERD)

```mermaid
erDiagram
    USERS ||--o{ OWNERSHIP_ACCOUNTS : "holds_equity_in"
    ECOF_STORES ||--o{ OWNERSHIP_ACCOUNTS : "cap_table_of"
    OWNERSHIP_ACCOUNTS ||--o{ EQUITY_LEDGER_ENTRIES : "append_only_history"
    ECOF_STORES ||--o{ MONTHLY_PNL_STATEMENTS : "closes_monthly"
    ECOF_STORES ||--o{ AUDIT_APPROVALS : "governs"
    USERS ||--o{ AUDIT_APPROVALS : "maker_or_checker"
```

## 2. Năm Chốt Chặn Bất Biến Bắt Buộc (`Backend Invariants`)

1. **Cách ly Tiền lương khi Thua lỗ (Mục 1 & 13):**
   - Trong `PnlWaterfallCalculator`, nếu `profitBeforeTax <= 0`:
     - `taxVnd = 0`, `retainedReserveVnd = 0`, `distributableProfitVnd = 0`, toàn bộ khoản chia cổ tức `= 0`.
     - `laborCostVnd` được bảo toàn 100%, `salaryProtected = true`.
2. **Bảo toàn Tổng Vốn Cap-Table `100.0000%` (Mục 5 & 6):**
   - Dùng `BigDecimal` (`scale = 4`, `RoundingMode.HALF_UP`) cho tỷ lệ `%` và `scale = 0` (`VNĐ`) cho tiền tệ.
   - Tổng `vested_percentage` của 4 nhóm (`HOLDING_COMPANY`, `MANAGING_PARTNER`, `STORE_EMPLOYEE`, `UNALLOCATED_TALENT_POOL`) tại mỗi cửa hàng luôn phải bằng `100.0000%`.
   - Phần tiền lẻ VNĐ sau khi nhân tỷ lệ phân phối (`remainder`) được đối soát cộng về Holding để `SUM(payouts) == distributableProfitVnd` tuyệt đối.
3. **Phân tách Pháp lý 2 Giai đoạn (`PROFIT_SHARING_PILOT` vs `CO_OWNED_ENTITY`) (Mục 13):**
   - Mỗi `EcofStoreEntity` mang trường `legalStage` rõ ràng; sổ nội bộ luôn đính kèm disclaimer không thay thế hồ sơ pháp lý trừ khi đã ký `evidence_document_url`.
4. **Phê duyệt `Maker–Checker` & Chứng từ Bắt buộc (Mục 12):**
   - Mọi thay đổi quyền sở hữu (`EQUITY_GRANT`, `BUYBACK`, `PNL_CLOSING`, `PROFIT_DISTRIBUTION`) bắt buộc có `maker_user_id != checker_user_id` và `evidence_document_url` trước khi ghi vào `equity_ledger_entries`.
   - Module `ai_advisor` chỉ được cấp quyền đọc (`@Transactional(readOnly = true)`), nghiêm cấm ghi trực tiếp vào sổ vốn hoặc phân phối lợi nhuận.
5. **Chống Đa cấp trong `Cell Replication` (Mục 10):**
   - Thưởng đào tạo (`Mentor Bonus`) chỉ mở khóa khi cả Cửa hàng Mẹ và Cửa hàng Mới đạt KPI doanh thu/lợi nhuận sau kỳ chốt sổ, tuyệt đối không trả thưởng theo số lượng nhân viên tuyển mới.
