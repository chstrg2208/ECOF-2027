# Phase 1 — Enterprise CRM-Grade UI Upgrade & Rich Pre-Populated Dataset

## Scope & Architecture Boundaries
- **CSS & Browser Surfaces (`src/index.css`)**: Cool slate canvas (`#F4F6F9`), dark navy CRM rail (`#0A1628`), crisp `1px solid #E2E8F0` bordered white surfaces, `tabular-nums`, `::selection`, `caret-color`, `:focus-visible`, custom scrollbars, and `160–220ms` `cubic-bezier(0.16, 1, 0.3, 1)` animations (`prefers-reduced-motion` guarded).
- **Zero-Violation Craft Floor (`impeccable`)**: Zero eyebrows/kickers above headings, zero gradient text, zero colored left/right thick borders (`>1px`), zero hard offset shadows, zero emojis as icons (`lucide-react` only).
- **Data Layer (`src/data/ecofSeedData.js`, `src/data/ecofExtendedSeed.js`)**: Synthetic HCMC dataset (`12` stores, `12` staff, `16` ledger records, `8` approvals, `8` replications, `8` SKUs, `8` shift logs) persisted in `ecof_2027_workspace_v2`.
- **Shared CRM Components (`src/components/`)**: `CommandPaletteModal.jsx`, `SlideOverDrawer.jsx`, `SavedViewTabs.jsx`.
- **Upgraded Pages (`src/pages/`)**: `OverviewDashboardPage.jsx`, `PosAndSupplyPage.jsx`, `PnlWaterfallPage.jsx`, `OwnershipWalletPage.jsx`, `AcademyAndCellPage.jsx`, `GovernanceAndAiPage.jsx`.

## Acceptance Criteria
1. `oxlint` (`npm run lint`) passes with `0 warnings and 0 errors`.
2. `npm run build` (`vite build`) succeeds with `0` errors.
3. `impeccable.cmd detect --json src` checks pass cleanly.
4. `.\mvnw.cmd test` backend suite stays `5/5` green.
5. Browser verification confirms Desktop (`1440x900`) & Mobile (`390x844`) render cleanly with `0` console errors, working `Ctrl+K` palette, and working 3-tab `SlideOverDrawer`.
