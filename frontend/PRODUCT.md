# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Internal staff at Menabilia, a Moroccan cosmetics/hygiene manufacturer, using the app during their daily plant and back-office work: production operators and supervisors, quality/lab technicians, warehouse staff, HR/personnel managers, and an admin who manages accounts and role-based access. All are logged-in employees on desktop browsers inside the plant or office — not public visitors. Interface language is French throughout.

## Product Purpose

An internal ERP for Menabilia covering the full plant workflow — raw material reception, stock, production batches, finished-goods stock, lab testing, equipment calibration/maintenance, cleaning, personnel, non-conformities/deviations, traceability/recalls, and document control — plus separate Administration (users/roles), and stub sections for Dépôt, Client, and SAV reserved for future build-out.

## Positioning

The Usine module is deliberately structured to mirror ISO 22716 (cosmetics GMP) clause by clause — its top-level navigation, workflows, and required fields were built and audited directly against the standard's text, not a generic "manufacturing ERP" template. That direct traceability from norm clause to screen is the product's differentiator versus a generic ERP.

## Operating Context

Desktop-first, used during real production/quality operations: filling out a "dossier de lot" while running a batch, logging a cleaning verification on the floor, reviewing lab results, approving a deviation before an operation proceeds. Dense data tables and multi-step forms are the daily reality, not occasional admin screens.

## Capabilities and Constraints

- React + Vite frontend, Express + Prisma/PostgreSQL backend, JWT auth with per-module role-based access control (USINE, DEPOT, CLIENT, ADMINISTRATION, SAV).
- Existing UI is built on a shared global stylesheet (`src/index.css`) with reusable classes (`.card`, `.table`, `.btn-primary`/`.btn-secondary`, `.status-badge`, `.tabs`/`.subtabs`, `.modal-*`, form controls) used consistently across every module page — not per-page bespoke styling.
- Navigation today: a fixed left sidebar (dark) listing the 5 top-level modules, and inside Usine a two/three-level tab system (chapter buttons → subtabs → panels) that was deliberately ordered to match ISO 22716's chapter sequence.
- No analytics/stat-card dashboard currently exists; the app is transaction/record-CRUD focused, not a metrics dashboard.
- Real brand assets exist and are in active use: `menabilia-icon.png` and `menabilia-logo.png`, plus wordmark "Menabilia" / tagline "Solutions hygiène", currently rendered in a green/blue leaf mark.

## Brand Commitments

Name "Menabilia", tagline "Solutions hygiène", and the existing leaf icon/logo assets are established brand identity and stay in place through any visual restyle — the redesign in progress is a visual-language change (color, layout, chrome), not a rebrand.

## Evidence on Hand

Full working application with ~15 built modules (Réception, Stockage MP/PF, Production, Étalonnage, Matériel, Nettoyage, Traçabilité, Laboratoire, Non-conformités, Personnel, Locaux, Documentation, Formation, Administration) — this is the incumbent implementation, not a concept.

## Product Principles

- Every module reuses the same shared component classes — a design-system change should be made once, centrally, and inherited everywhere, not page-by-page.
- Dense operational data (tables, multi-field forms, status workflows) is the primary content; visual style must keep it scannable, not decorate over it.
- French-first, plant-floor usage: clear at a glance, low ambiguity, no reliance on hover-only affordances.
- The ISO-22716-mirrored navigation structure is product logic, not decoration — a visual redesign preserves it exactly.
