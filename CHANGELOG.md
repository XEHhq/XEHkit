# Changelog

## [0.4.2] - 2026-11-16

### Fixed
- `Hero`: the copy row now starts under the headline instead of
  bottom-aligning against a tall visual, which left a dead gap on wide
  cards.
- `MegaNav`: the brand and the triggers form the left cluster of the
  bar, with the login and sign up pills pinned right, matching the
  reference bar's rhythm.

## [0.4.1] - 2026-11-16

### Fixed
- `MegaNav` Escape handler no longer focuses the trigger inside a
  state updater. It reads the open index directly, then closes and
  returns focus to the trigger that opened the panel.

## [0.4.0] - 2026-11-16

### Added
- `MegaNav`: marketing nav with hover and focus mega menus. Blurred,
  rounded panel with a featured row and grouped columns; keyboard
  reachable, Escape closes, outside click closes, mobile sheet below
  1024px.
- `Hero`: full-height marketing hero with a display headline,
  supporting line, pill calls to action, and a visual slot. Ships with
  an original atmospheric gradient and a light tone for light pages.
- `.font-body` helper class in `xehkit.css`, next to `.font-primary`.

## [0.3.0] - 2026-11-16

### Added
- `Navbar` gained a `lockScroll` prop, default `true`. Pass `false` to keep the host page in charge of scroll, which is what previews and embeds need.

## [0.2.0] - 2026-11-16

### Changed
- README rewritten: XEHkit is a Next.js component library, the second
  product released by XEH after DEVdots, not a small fixed collection.
- LICENSE rewritten to the current XEH Product License: free for open
  source projects, personal projects, and portfolios, credit appreciated
  but not required, no contribution requirement. Commercial use,
  including company websites, requires a paid license.

### Removed
- The "five components, no extras" line from the README. XEHkit is a
  library and the surface grows with the product, not a fixed small set.

## [0.1.0] - 2026-11-15

### Added
- `Navbar`: floating pill navbar with brand, links, and tools islands, mobile sheet, hash-aware active state.
- `PeopleCard`: auto-advancing portrait and info card with swipe, scroll handle, and keyboard control.
- `VideoContainer`: video frame with scroll reveal, rendition picker, and zoom/unzoom full screen view.
- `WhatWeBuild`: lead paragraph plus a grid of numbered cards.
- `Footer`: brand block, link columns, tagline, giant wordmark, legal row.
- `xehkit.css`: design tokens in light and dark schemes plus the helper classes the components use.
- `description.md` in every component directory with props and usage.
