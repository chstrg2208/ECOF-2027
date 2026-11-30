-- ECOF-2027 Phase 0 Base Schema (PostgreSQL 16 + H2 PostgreSQL Mode compatible)
-- Rule: BE 1 uses V1xx__, BE 2 uses V2xx__, BE 3 uses V3xx__. Never edit V1 after main push.

CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    system_role VARCHAR(40) NOT NULL,
    career_level VARCHAR(40) NOT NULL,
    base_monthly_salary NUMERIC(18, 0) NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ecof_stores (
    id UUID PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    store_format VARCHAR(20) NOT NULL,
    legal_stage VARCHAR(40) NOT NULL,
    invested_capital_vnd NUMERIC(18, 0) NOT NULL,
    current_valuation_vnd NUMERIC(18, 0) NOT NULL,
    reserve_fund_balance_vnd NUMERIC(18, 0) NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ownership_accounts (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL REFERENCES ecof_stores(id),
    holder_type VARCHAR(40) NOT NULL,
    holder_label VARCHAR(150) NOT NULL,
    user_id UUID REFERENCES users(id),
    vested_percentage NUMERIC(7, 4) NOT NULL DEFAULT 0,
    unvested_percentage NUMERIC(7, 4) NOT NULL DEFAULT 0,
    total_profit_received_vnd NUMERIC(18, 0) NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE equity_ledger_entries (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL REFERENCES ecof_stores(id),
    account_id UUID NOT NULL REFERENCES ownership_accounts(id),
    mechanism VARCHAR(40) NOT NULL,
    delta_vested_pct NUMERIC(7, 4) NOT NULL DEFAULT 0,
    delta_unvested_pct NUMERIC(7, 4) NOT NULL DEFAULT 0,
    cash_amount_vnd NUMERIC(18, 0) NOT NULL DEFAULT 0,
    reference_note VARCHAR(300),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE monthly_pnl_statements (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL REFERENCES ecof_stores(id),
    period_month VARCHAR(7) NOT NULL,
    revenue_vnd NUMERIC(18, 0) NOT NULL,
    cogs_vnd NUMERIC(18, 0) NOT NULL,
    labor_cost_vnd NUMERIC(18, 0) NOT NULL,
    fixed_operating_cost_vnd NUMERIC(18, 0) NOT NULL,
    system_fee_vnd NUMERIC(18, 0) NOT NULL,
    profit_before_tax_vnd NUMERIC(18, 0) NOT NULL,
    tax_vnd NUMERIC(18, 0) NOT NULL,
    net_profit_after_tax_vnd NUMERIC(18, 0) NOT NULL,
    retained_reserve_vnd NUMERIC(18, 0) NOT NULL,
    distributable_profit_vnd NUMERIC(18, 0) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_approvals (
    id UUID PRIMARY KEY,
    store_id UUID REFERENCES ecof_stores(id),
    request_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL,
    evidence_document_url VARCHAR(500),
    maker_user_id UUID NOT NULL REFERENCES users(id),
    checker_user_id UUID REFERENCES users(id),
    payload_json TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_at TIMESTAMP
);

-- Seed Demo Users (password initialized at boot to 'Ecof@2027' via BCrypt)
INSERT INTO users (id, email, password_hash, full_name, system_role, career_level, base_monthly_salary, active)
VALUES
    ('11111111-1111-1111-1111-111111111101', 'admin@ecof.vn', '{INIT}Ecof@2027', 'Trương Chí Trung (Holding Admin)', 'HOLDING_ADMIN', 'AREA_DEVELOPMENT_PARTNER', 0, TRUE),
    ('11111111-1111-1111-1111-111111111102', 'mp.q1@ecof.vn', '{INIT}Ecof@2027', 'Nguyễn Hoàng Nam (Managing Partner)', 'STORE_MP', 'STORE_MANAGING_PARTNER', 8000000, TRUE),
    ('11111111-1111-1111-1111-111111111103', 'minh.barista@ecof.vn', '{INIT}Ecof@2027', 'Trần Nhật Minh (Barista Partner)', 'BARISTA_PARTNER', 'BARISTA_PARTNER', 6000000, TRUE),
    ('11111111-1111-1111-1111-111111111104', 'lan.associate@ecof.vn', '{INIT}Ecof@2027', 'Lê Ngọc Lan (Associate)', 'ASSOCIATE', 'ASSOCIATE', 5000000, TRUE);

-- Seed 3 ECOF Store Formats (M1, M2, M3)
INSERT INTO ecof_stores (id, code, name, store_format, legal_stage, invested_capital_vnd, current_valuation_vnd, reserve_fund_balance_vnd, status)
VALUES
    ('22222222-2222-2222-2222-222222222201', 'M1-HCM-001', 'Xe Cà Phê ECOF Nguyễn Huệ', 'M1_CART', 'CO_OWNED_ENTITY', 60000000, 60000000, 6400000, 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222202', 'M2-HCM-002', 'Kiosk ECOF Bách Khoa', 'M2_KIOSK', 'PROFIT_SHARING_PILOT', 150000000, 150000000, 12500000, 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222203', 'M3-HCM-003', 'Cửa Hàng Cộng Đồng ECOF Thảo Điền', 'M3_STORE', 'CO_OWNED_ENTITY', 450000000, 480000000, 38000000, 'ACTIVE');

-- Seed M1-HCM-001 Cap-Table matching Target Structure (60% / 20% / 15% / 5% = 100.0000% Vested)
INSERT INTO ownership_accounts (id, store_id, holder_type, holder_label, user_id, vested_percentage, unvested_percentage, total_profit_received_vnd)
VALUES
    ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', 'HOLDING_COMPANY', 'ECOF Holding (Công ty mẹ)', '11111111-1111-1111-1111-111111111101', 60.0000, 0.0000, 8960000),
    ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', 'MANAGING_PARTNER', 'Nguyễn Hoàng Nam (Managing Partner)', '11111111-1111-1111-1111-111111111102', 20.0000, 0.0000, 2984000),
    ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222201', 'STORE_EMPLOYEE', 'Trần Nhật Minh (Barista Partner)', '11111111-1111-1111-1111-111111111103', 15.0000, 2.0000, 2238000),
    ('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222201', 'UNALLOCATED_TALENT_POOL', 'Quỹ Vốn Dành Cho Nhân Tài Kế Cận', NULL, 5.0000, 0.0000, 746000);

-- Seed M2-HCM-002 Pilot Cap-Table (Holding 85% + MP 10% + Talent Pool 5% = 100%)
INSERT INTO ownership_accounts (id, store_id, holder_type, holder_label, user_id, vested_percentage, unvested_percentage, total_profit_received_vnd)
VALUES
    ('33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222202', 'HOLDING_COMPANY', 'ECOF Holding (Công ty mẹ)', '11111111-1111-1111-1111-111111111101', 85.0000, 0.0000, 0),
    ('33333333-3333-3333-3333-333333333306', '22222222-2222-2222-2222-222222222202', 'MANAGING_PARTNER', 'Nguyễn Hoàng Nam (Pilot Profit-Share)', '11111111-1111-1111-1111-111111111102', 10.0000, 5.0000, 0),
    ('33333333-3333-3333-3333-333333333307', '22222222-2222-2222-2222-222222222202', 'UNALLOCATED_TALENT_POOL', 'Quỹ Vốn Nhân Tài Chưa Phân Bổ', NULL, 5.0000, 0.0000, 0);
