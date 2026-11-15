# WhatWeBuild

What-we-build section: one lead paragraph plus a grid of numbered items.
Pure layout component, no state, no effects.

## Props

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `eyebrow` | `string` | `"What we build"` | Eyebrow line above the heading. |
| `heading` | `string` | required | Section heading. |
| `lead` | `ReactNode` | required | Lead paragraph. Plain text or rich content. |
| `items` | `BuildItem[]` | required | Numbered cards. |

Each `BuildItem` carries `title` and `body`.

## Usage

```tsx
import { WhatWeBuild } from "@xeh/xehkit/components/what-we-build/WhatWeBuild";
import "@xeh/xehkit/xehkit.css";

<WhatWeBuild
  heading="What we build."
  lead="Small tools and systems that hold up under real use."
  items={[
    { title: "Linux systems", body: "Dotfiles, shells, and desktop configs." },
    { title: "Developer tools", body: "CLIs and automation for daily work." },
  ]}
/>
```

## Notes

- Server component. No client JavaScript.
- Three columns on medium screens and up, stacked on small screens.
