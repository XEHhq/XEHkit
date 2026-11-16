# XEHkit

XEHkit is my component library for Next.js, the second product released by
XEH after DEVdots. Every component lives in its own directory with a
`description.md` that explains what it does, its props, and how to use it.

Built with Next.js 15, React 19, and Tailwind CSS v4 in mind. The components
carry no site-specific imports; they only need the design tokens in
`xehkit.css`.

## Components

| Component | Directory | What it is |
|-----------|-----------|------------|
| `Navbar` | `components/navbar` | Floating pill navbar with brand, links, and tools islands plus a mobile sheet. |
| `MegaNav` | `components/mega-nav` | Marketing nav with hover and focus mega menus, featured row, grouped columns, and a mobile sheet. |
| `Hero` | `components/hero` | Full-height marketing hero with display headline, supporting line, pill CTAs, and a visual slot. |
| `PeopleCard` | `components/people-card` | Auto-advancing portrait and info card with swipe, scroll handle, and keyboard control. |
| `VideoContainer` | `components/video-container` | Video frame with scroll reveal and a zoom/unzoom full screen view. |
| `WhatWeBuild` | `components/what-we-build` | Lead paragraph plus a grid of numbered cards. |
| `Footer` | `components/footer` | Brand block, link columns, tagline, giant wordmark, legal row. |

## Use it

Components ship as source, so copy a directory or import it straight from a
clone of this repo. Import `xehkit.css` once in your app; it defines the
tokens and helper classes the components use.

```bash
git clone https://gitlab.com/xehhq/XEHkit.git
```

```tsx
import { Navbar } from "./XEHkit/components/navbar/Navbar";
import "@/path/to/XEHkit/xehkit.css";

<Navbar
  brand="XEH"
  items={[{ label: "About", href: "/#about" }]}
  gitlabUrl="https://gitlab.com/xehhq"
/>
```

The XEH website itself loads these components at build time with a shallow
clone of this repo pinned to a tag, so no GitLab API calls happen during
builds or at runtime.

## Design tokens

`xehkit.css` defines the full palette in light and dark schemes, the radii
(10px cards, 6px small, pill), and the display sizes. Set your fonts in
`--font-primary` and `--font-body` before importing, or the components fall
back to system stacks.

## License

XEH Product License. Free for open source projects, personal projects, and
portfolios, with credit appreciated but not required and no contribution
requirement. Commercial use requires a paid license. See `LICENSE`.

## Contributing

Open an issue on the GitLab project with the component you want changed and
why.
