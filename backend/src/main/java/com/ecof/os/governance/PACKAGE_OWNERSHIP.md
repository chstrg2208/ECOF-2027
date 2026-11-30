# BE 1 Domain Ownership (`@Kian1011-C`)
Packages: `iam/`, `governance/`, `store/`, `supply/`
Flyway range: `V101__...sql`, `V102__...sql`

Sprint 1-2 Scope:
- Store CRUD (`M1/M2/M3`), Menu & Recipe BOM, POS Shift Closing -> Auto deduct inventory.
- Holding Transfer Pricing Catalog (versioned public prices, Section 9).
- Maker-Checker Approval Engine (`audit_approvals`) requiring `maker != checker` + `evidence_document_url` + Immutable Audit Log.
