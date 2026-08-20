---
name: Menabilia ERP
description: Internal plant/ERP for a Moroccan cosmetics-hygiene manufacturer, restyled after the "Gradient Able" admin-dashboard reference.
colors:
  primary: "#4a90f9"
  primary-dark: "#2f6fe0"
  primary-soft: "#e8f1ff"
  secondary: "#16c79a"
  secondary-dark: "#0fa885"
  secondary-soft: "#e2faf3"
  warning: "#ffab2e"
  warning-dark: "#d9820f"
  warning-soft: "#fff2e0"
  danger: "#f4436c"
  danger-dark: "#d81b56"
  danger-soft: "#ffe3ea"
  expert: "#6a5cf5"
  expert-soft: "#e9e6fd"
  topbar-from: "#142a52"
  topbar-to: "#24468c"
  bg: "#eef2f9"
  card-bg: "#ffffff"
  border: "#e6ebf5"
  text: "#1e2532"
  text-muted: "#6b7385"
typography:
  body:
    fontFamily: "Manrope, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    fontWeight: 500
  display:
    fontFamily: "Manrope, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    fontWeight: 800
rounded:
  sm: "10px"
  md: "14px"
  lg: "20px"
  pill: "999px"
spacing:
  sm: "0.5rem"
  md: "0.9rem"
  lg: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "0.65rem 1.1rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  sidebar-link-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-dark}"
    rounded: "{rounded.sm}"
---

# Design System: Menabilia ERP

## Overview

**Creative North Star: "The Plant Control Room"**

Menabilia's Usine module was already built to mirror ISO 22716 clause by clause — its navigation *is* the standard. The restyle borrows the vivid, confident chrome of a commercial admin-dashboard reference ("Gradient Able") — a deep gradient topbar, a clean white sidebar, saturated status color, generous rounding — and applies it as a control-room instrument panel: dense operational data stays legible and scannable, while the surrounding chrome signals a modern, capable system rather than a bare CRUD tool. Product logic (the ISO-chapter-ordered navigation, the multi-level tab hierarchy) was preserved exactly; only the visual language changed.

The Menabilia brand mark (a two-tone blue/green leaf, medium lightness) is a fixed constraint: the topbar had to go *deep* navy rather than the reference's brighter sky blue specifically so the logo keeps contrast sitting on top of it.

**Key Characteristics:**
- Deep-navy gradient topbar carries the brand mark and global actions (search, notifications, mail, avatar).
- White sidebar, icon + label + chevron nav rows, grouped under an uppercase section label, soft-blue active state.
- Rounded, softly-shadowed white cards on a light blue-grey backdrop — the workhorse container for every module.
- Saturated but restrained accents: one solid color per semantic state (info blue, success teal, warning amber, danger pink-red), never gradients on small chrome.

## Colors

A blue-led palette against a light blue-grey ground, with four semantic accent hues reserved for status meaning, not decoration.

### Primary
- **Signal Blue** (`#4a90f9`, hover `#2f6fe0`): primary actions, active tab/subtab pills, active sidebar link text, focus rings, links.

### Secondary
- **Teal Positive** (`#16c79a`): "conforme / validé / libéré" status, success text, positive badges.

### Tertiary
- **Indigo Expert** (`#6a5cf5`): reserved for the top GMP habilitation tier ("Expert / Formateur") — the one place a fifth accent earns its place, keeping it visually distinct from ordinary "validé" teal.

### Neutral
- **Deep Navy** (`#142a52` → `#24468c`, topbar gradient): the one gradient surface in the system — chosen dark specifically so the brand mark and white icon set keep contrast.
- **Page Wash** (`#eef2f9`): the app background behind every card.
- **Card White** (`#ffffff`): every panel, table, modal.
- **Ink** (`#1e2532` text / `#6b7385` muted text / `#e6ebf5` border).

### Named Rules
**The One Gradient Rule.** Multi-stop gradients are reserved for the topbar only. Tabs, buttons, and badges get a flat, solid fill of their semantic color — gradient fills on small chrome were tested against the reference and read as decoration, not signal.

## Typography

**Display & Body Font:** Manrope (system sans fallback stack).

**Character:** One typeface, weight does the work — 800 for headings and active-state emphasis, 700 for labels/buttons, 500/400 for body and table content. No display face was introduced: this is an Operate surface (task completion, dense tables), and a workhorse geometric sans reads faster than a characterful display face would.

### Hierarchy
- **Page title** (800, 1.7rem): one per route, rendered once in the shell's page-header, never duplicated by the page itself.
- **Card/section heading** (700, 1.2rem)
- **Sub-heading** (700, 1rem)
- **Body / table** (400–500, 0.85–0.95rem, tabular-nums on numeric columns)
- **Label** (700, 0.72rem, uppercase, 0.03–0.06em tracking): table headers, detail-grid labels, sidebar section label.

## Layout

Two-level app shell: a full-width sticky topbar (64px), then a flex row of a fixed 236px sidebar and a fluid content column (padding 2rem/2.25rem). Below 860px the sidebar collapses to a 76px icon-only rail (labels, chevrons, and the user's name hide; icons stay) and the topbar drops its wordmark and search button — chosen because this is a desktop-first internal tool (PRODUCT.md), so mobile gets "doesn't break," not a bespoke off-canvas drawer.

Inside content, navigation nests up to three levels deep where the product logic requires it (chapter pill row → subtab pill row → a folder's own subtab row), each level using the same `.tabs`/`.subtabs` pill language at a slightly smaller scale going down — this was a deliberate choice over inventing a different control per level.

## Elevation & Depth

Flat-mostly with soft ambient shadows, never hard offset shadows. Cards and the topbar carry a diffuse `--shadow-sm`/`--shadow-md`; modals get `--shadow-lg`. Depth signals "this is a surface," not hierarchy of importance — importance is carried by color and position, not shadow weight.

### Shadow Vocabulary
- **sm** (`0 1px 2px rgba(16,24,40,0.06)`): default card/button rest state.
- **md** (`0 8px 20px rgba(30,60,130,0.09)`): topbar, hover state on primary buttons.
- **lg** (`0 20px 48px rgba(30,60,130,0.16)`): modals, login card.

## Shapes

Generous, consistent rounding: `10px` for controls (buttons, inputs, small chrome), `14px` for fieldsets, `20px` for cards and modals, full pill (`999px`) for every tab/subtab/status badge. No sharp corners anywhere in the system — this was carried directly from the reference's rounded-card language.

## Components

### Buttons
- **Shape:** 10px radius, pill (999px) only for tab-style toggle controls.
- **Primary:** solid Signal Blue, white text, `0.65rem 1.1rem` padding, `--shadow-sm` at rest → `--shadow-md` + darker fill on hover.
- **Secondary:** white fill, bordered, fills primary-soft blue on hover.
- **btn-status-* (valide/quarantaine/refuse):** solid semantic color (teal/amber/danger), white text — used for one-click workflow actions (approve/reject/close), distinct from btn-primary so a workflow decision never looks like a plain form submit.

### Status badges
- **Style:** pill, soft-tint background + darker text of the same hue (e.g. teal-soft bg / teal-dark text), never solid-fill — this keeps a table row scannable without every cell shouting.
- **Palette:** grey (en attente), teal (valide/conforme), amber (quarantaine), pink-red (refusé), indigo (expert/top GMP tier).

### Cards / Containers
- **Corner:** 20px.
- **Background:** white on the page wash.
- **Shadow:** sm at rest, no hover-lift (cards are containers, not interactive elements themselves).
- **Border:** 1px `--border` in addition to shadow — the reference leans on shadow alone, but the app's information density (many adjacent cards) needed the hairline to keep edges legible.

### Inputs / Fields
- **Style:** 1.5px border, 10px radius, white fill.
- **Focus:** border turns Signal Blue + a 3px soft-blue glow ring (`box-shadow: 0 0 0 3px var(--primary-soft)`).

### Navigation
- **Topbar:** deep navy gradient, white icon buttons (ghost, 10px radius, `rgba(255,255,255,0.16)` hover fill), notification dot in danger pink, circular initials avatar.
- **Sidebar:** white, uppercase grouped label, icon+label+chevron rows, active = soft-blue tint background + Signal Blue text/icon (never a solid fill — that's reserved for the topbar and primary actions).
- **In-page tabs/subtabs:** pill controls, white/bordered at rest, solid Signal Blue when active.
- **Breadcrumb:** home icon + "/" + current page name, muted, sits directly under the page's `<h1>` inside the shell's page-header — rendered once centrally, so no page component owns its own `<h1>`.

## Do's and Don'ts

### Do:
- **Do** keep the topbar the only gradient surface in the system (The One Gradient Rule).
- **Do** render the page title + breadcrumb from `DashboardLayout`'s `page-header`, keyed off the current top-level module — never add a second `<h1>` inside a page component.
- **Do** use soft-tint badges (not solid fill) for status, so dense tables stay scannable.
- **Do** reuse the shared `.card`/`.table`/`.btn-*`/`.tabs`/`.subtabs`/`.status-badge` classes from `index.css` for any new module — every existing page inherits the theme this way, and a new page should too rather than growing bespoke styles.

### Don't:
- **Don't** put a gradient fill on a tab, button, or badge — flat semantic color only.
- **Don't** introduce a second display typeface; Manrope at varying weight carries the whole hierarchy.
- **Don't** fabricate dashboard metrics (stat cards with invented numbers). The reference's hero-metric cards were a UI pattern to borrow, not a license to invent business data — PRODUCT.md has no analytics dashboard, and none should be added with placeholder numbers.
- **Don't** let the icon-only mobile sidebar (≤860px) also hide the topbar icon cluster — only the wordmark and search collapse; primary actions (notifications, mail, avatar) always stay reachable.
