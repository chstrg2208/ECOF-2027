# ECOF-2027 — GSD Roadmap

## Phase Overview
- **Phase 0 (Completed — `1d1682c` / `2e0fe31`)**: Runnable Spring Boot 3.3.4 + Java 17 + Flyway H2/Postgres backend base + 6-flow React 19 + Vite 8 + Tailwind CSS v4 frontend prototype.
- **Phase 1 (Completed — `fd3d37e` & `cedb213`)**: CRM-Grade UI Upgrade (`12` HCMC stores, `12` staff/partners, `16` ledger entries, `Ctrl+K` Command Palette, 3-tab Slide-Over Drawer, Saved View filter strips, collapsible Kanban) + Interactive Newcomer User Guide (`/guide`).
- **Phase 2 (Completed — Current FE-First Complete)**: Full 100% Frontend Flows covering `/login` (JWT + 4-role quick switch), `CreateStoreModal`, `Lộ Trình 36 Tháng & KPI Chuỗi`, `Báo Hao Hụt BOM`, `VietQrPaymentModal` + `Matching +25%`, `DilutionAndVestingPanel` (Vesting + Capital Call Pro-rata), `PrintableVoucherModal` (`window.print()` PDF), `AcademyQuizAndCellModal` (5-question quiz + anti-MLM cell split), `AiAdvisorConsole` (Interactive Q&A), and frozen BE1/BE2/BE3 API Contract (`docs/04-FRONTEND-FLOW-AND-API-CONTRACT.md`).
- **Phase 3 (Next — 3 BE Sprint 1–3 Integration)**: BE 1 (`store/supply/governance`), BE 2 (`pnl/ownership/payos`), and BE 3 (`academy/replication/advisor`) implement REST endpoints & Flyway `V1xx/V2xx/V3xx` migrations per `docs/04-FRONTEND-FLOW-AND-API-CONTRACT.md` and wire into `frontend/src/services/ecofApi.js`.
