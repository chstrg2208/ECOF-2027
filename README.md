# ECOF-2027 — Employee Co-Ownership Franchise OS

> **WORK TOGETHER – OWN TOGETHER – GROW TOGETHER**  
> Nền tảng quản trị chuỗi nhượng quyền đồng sở hữu cùng nhân viên (*Employee Co-Ownership Franchise*), khởi đầu từ chuỗi cà phê chuẩn hóa (`M1 – Mobile Cart`, `M2 – Micro Kiosk`, `M3 – Community Store`).

---

## 1. Cấu trúc Monorepo & Phân Công 4 Thành Viên (`1 Frontend + 3 Full Backend`)

| Thành viên | Vai trò | Phạm vi Sở hữu Độc quyền | Flyway Range |
| :--- | :--- | :--- | :--- |
| **`@chstrg2208`** | **Product Architect & Full Frontend** | `frontend/` (React 19 + Vite + Tailwind v4) | N/A |
| **`@Kian1011-C`** | **BE 1 — IAM, Governance, Store/POS & Supply** | `backend/.../iam/`, `governance/`, `store/`, `supply/` | `V1xx__*.sql` |
| **`@duykhoiSD`** | **BE 2 — P&L Waterfall, Ownership Ledger & PayOS** | `backend/.../pnl/`, `ownership/`, `payment/` | `V2xx__*.sql` |
| **`@Tindo39851`** | **BE 3 — Academy, Career, Cell Replication & AI** | `backend/.../academy/`, `replication/`, `advisor/` | `V3xx__*.sql` |

---

## 2. Chạy nhanh trên máy Local (Zero-Friction Dev)

### Cách 1: Chạy siêu nhanh bằng H2 In-Memory (Không cần bật Docker/Postgres)
1. **Backend (Spring Boot 3.3.4 + Java 17):**
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   * Swagger UI / OpenAPI: `http://localhost:8080/swagger-ui.html`
   * H2 Console (`dev` profile): `http://localhost:8080/h2-console` (`jdbc:h2:mem:ecof_dev`, user `sa`, password trống)

2. **Frontend (React 19 + Vite):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   * Mở trình duyệt tại: `http://localhost:5173`

### Cách 2: Chạy bằng PostgreSQL 16 (Docker)
```powershell
docker compose up -d
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=postgres"
```

---

## 3. Tài khoản Demo mặc định (`Password chung: Ecof@2027`)

| Email | Role | Cấp bậc | Ghi chú |
| :--- | :--- | :--- | :--- |
| `admin@ecof.vn` | `HOLDING_ADMIN` | `AREA_DEVELOPMENT_PARTNER` | Toàn quyền ECOF Holding, duyệt P&L & cấp vốn |
| `mp.q1@ecof.vn` | `STORE_MP` | `STORE_MANAGING_PARTNER` | Quản lý P&L `M1-HCM-001` (`20%` cổ phần Vested) |
| `minh.barista@ecof.vn` | `BARISTA_PARTNER` | `BARISTA_PARTNER` | Nhân viên đồng sở hữu (`15%` Vested + `2%` Unvested) |
| `lan.associate@ecof.vn` | `ASSOCIATE` | `ASSOCIATE` | Nhân viên học việc (Lương độc lập, chưa mở ví vốn) |

---

## 4. Tài liệu Kiến trúc & Nghiệp vụ (`docs/`)

- [01-ECOF-MASTER-SPECIFICATION.md](./docs/01-ECOF-MASTER-SPECIFICATION.md) — Đặc tả đầy đủ 15 mục của mô hình ECOF.
- [02-ARCHITECTURE-ERD-AND-INVARIANTS.md](./docs/02-ARCHITECTURE-ERD-AND-INVARIANTS.md) — Kiến trúc dữ liệu, ERD và 5 chốt chặn bất biến Backend.
- [03-TEAM-WORKFLOW-1FE-3BE.md](./docs/03-TEAM-WORKFLOW-1FE-3BE.md) — Quy trình Git, quy ước Flyway không đụng file và checklist Sprint 1–4.
