# BE 2 FinTech & PayOS Domain Ownership (`@duykhoiSD`)
Packages: `pnl/`, `ownership/`, `payment/`
Flyway range: `V201__...sql`, `V202__...sql`

Sprint 1-3 Scope:
- Monthly P&L Closing persistence (`monthly_pnl_statements`), 30% reserve + 70% dividend waterfall.
- Append-only `equity_ledger_entries` for 5 mechanisms (Direct Investment, Sweat Equity, Profit Reinvestment, Matching Contribution, Vesting).
- PayOS QR Sandbox Webhook HMAC-SHA256 for Direct Investment contributions.
- Section 13 Protection Rules: Loss -> 0 distribution & 0 salary deduction; Good/Bad Leaver Buyback & Capital Call Anti-Dilution.
