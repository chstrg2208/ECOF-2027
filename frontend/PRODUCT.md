# ECOF OS — Product Context (`PRODUCT.md`)

- **Product Name:** ECOF OS (*Employee Co-Ownership Franchise Operating System*)
- **Motto:** *Work Together – Own Together – Grow Together*
- **Domain & Audience:** Vietnamese standardized coffee chain (`M1` Mobile Carts, `M2` Micro Kiosks, `M3` Community Stores) operated under an employee co-ownership model (`60% Holding / 20% Managing Partner / 15% Store Employees / 5% Talent Pool`).
- **Primary Surface Mode:** `Operate` (Enterprise CRM Operations OS for Holding Admins, Store Managing Partners, Barista Partners, and Associates).
- **Non-Negotiable Business Invariants:**
  1. **Salary Independence:** Employee base monthly salary is paid 100% independently; store losses (`profitBeforeTax <= 0`) result in `0 đ` profit distribution and `0` salary deduction.
  2. **Two-Stage Legal Clarity:** Pilot stores operate under `PROFIT_SHARING_PILOT`; co-owned stores operate under `CO_OWNED_ENTITY`. Internal ledger displays explicit disclaimer that system records supplement (not replace) signed legal contracts.
  3. **Cap-Table Conservation:** Total vested equity per store must always equal `100.0000%`.
  4. **Anti-MLM Cell Replication:** No recruitment fees or headcount bonuses; Mentor Replication Bonus unlocks only after both Mother Store and New Store achieve operational KPIs.
  5. **Maker–Checker Governance & Read-Only AI:** Proposer (`Maker`) cannot approve (`Checker`) their own financial/equity ticket; every ledger mutation requires supporting document reference; AI Business Advisor is strictly read-only.
- **Demo Dataset Disclosure:** All 12 stores, 12 partner profiles, ledger records, and financial figures seeded in the UI are synthetic illustrative data for Capstone demonstration and API contract alignment.
