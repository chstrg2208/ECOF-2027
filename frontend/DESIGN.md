# ECOF OS — Design System (`DESIGN.md`)

- **Surface Mode:** `Operate` (Enterprise CRM Operations OS)
- **Color Palette (Restrained Slate + Navy + Semantic Accents):**
  - Workspace Ground: `#F4F6F9` (Cool Slate Canvas)
  - Elevated Surface / Cards / Drawers: `#FFFFFF` with `1px solid #E2E8F0`
  - Navigation Rail: `#0A1628` (Deep Navy Slim Rail `w-14` with hover tooltips)
  - Primary Interactive / Focus Accent: `#0284C7` (`sky-600`)
  - Semantic States: Emerald (`#059669`) for Vested / Above Break-Even / Approved; Amber (`#D97706`) for Pending / Unvested / Caution; Rose (`#E11D48`) for Loss Protection / Low Stock / Rejected
- **Typography & Data Precision:**
  - System UI Sans Stack (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif`)
  - Mandatory `font-variant-numeric: tabular-nums` across all VNĐ amounts, percentages, cup counts, and tables
- **Core UI Patterns:**
  - Slim Rail + Sticky Enterprise Top Header (`Ctrl+K` Command Palette, Store Selector, 4-Role Switcher, Alert Bell)
  - `SavedViewTabs` strip with count badges & instant search
  - Dense CRM Tables & Collapsible Kanban (`AcademyAndCellPage`)
  - `SlideOverDrawer` 3-tab inspector (`Chi Tiết Hồ Sơ | Dòng Hoạt Động | Ghi Chú & Chứng Từ`)
