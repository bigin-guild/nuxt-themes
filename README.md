# nuxt-themes

Custom themes for [Nuxt UI](https://ui.nuxt.com) v4, a visual theme builder with more control than the official [ui.nuxt.com/theme](https://ui.nuxt.com/theme), and an MCP server that lets coding agents design and apply themes on their own.

![Theme builder with the sakura theme: color settings on the left, the component preview on the right](docs/screenshots/builder.png)

| | |
|---|---|
| ![Dashboard preview in dark mode with the ocean theme, next to the neutral token editor](docs/screenshots/dashboard-dark.png) | ![Landing page preview with the editorial theme and its Playfair Display headings](docs/screenshots/landing.png) |
| Dashboard preview, dark mode (`ocean`) | Landing page preview (`editorial`) |

![Tokens page with the mono theme (color scales and neutral tokens) next to the recipe panel](docs/screenshots/tokens.png)

```
themes/           Theme library: one JSON file per theme (22 curated themes)
packages/core/    Theme model, OKLCH palette generation, contrast checks, recipes, export
packages/mcp/     MCP server for agents (stdio)
playground/       Nuxt 4 + Nuxt UI 4 app: the visual builder and its live preview
scripts/          seed-themes.ts: regenerates the curated themes from compact specs
```

## Run

```bash
pnpm install        # also builds the MCP server
pnpm dev            # builder at http://localhost:3456
pnpm typecheck
pnpm themes:seed    # rewrite the curated themes in themes/
```

## Theme library

`arctic` `aurora` `brutal` `candy` `clay` `corporate` `editorial` `forest` `high-contrast` `lavender` `luxury` `midnight` `mint` `mono` `nuxt-default` `ocean` `ops` `playful` `retro` `sakura` `sunset` `terminal`

Every curated theme passes the contrast check (nothing worse than Nuxt UI's own defaults). Themes saved from the builder or by an agent land in `themes/` too.

## MCP server: let an agent theme its own project

### Connect

This repo already registers the server in `.mcp.json`. For any other project:

```bash
# Claude Code
claude mcp add nuxt-themes -- node /absolute/path/to/nuxt-themes/packages/mcp/dist/index.mjs
```

Other MCP clients (Cursor, Claude Desktop…):

```json
{
  "mcpServers": {
    "nuxt-themes": {
      "command": "node",
      "args": ["/absolute/path/to/nuxt-themes/packages/mcp/dist/index.mjs"],
      "env": { "NUXT_THEMES_BUILDER_URL": "http://localhost:3456" }
    }
  }
}
```

| Env | Default | Purpose |
| --- | --- | --- |
| `NUXT_THEMES_DIR` | this repo's `themes/` | Theme library to read and save |
| `NUXT_THEMES_BUILDER_URL` | `http://localhost:3456` | Base of the `builder_url` links |

### Tools

| Tool | What it does |
| --- | --- |
| `list_options` | Palettes, neutrals, shades, fonts, icon sets, sizes, token keys, the 24 recipes |
| `list_themes` / `get_theme` | Browse the library |
| `generate_palette` | One CSS color → 50–950 OKLCH scale |
| `create_theme` | Compact spec → full theme + contrast report + `builder_url`; `save: true` adds it to the library |
| `check_contrast` | WCAG report; `issues` must be fixed, `wcagWarnings` miss strict AA |
| `export_theme` | main.css, app.config.ts, nuxt.config.ts and JSON as text |
| `apply_theme` | Writes the theme into a Nuxt project (see below); `dry_run` to preview |
| `read_project_theme` | Reads a project's `nuxt-theme.json` to tweak and re-apply |
| `save_theme` | Adds a theme object to the library |

There is also a `design_theme` prompt: a brief such as *"calm fintech dashboard, navy and mint"* becomes a step-by-step plan for the agent.

A spec is compact: colors take Tailwind names or any CSS color.

```json
{
  "name": "acme",
  "base_theme": "ocean",
  "colors": { "primary": { "color": "#e11d74", "name": "brand", "light": 600 }, "secondary": "indigo" },
  "neutral": "zinc",
  "radius": 0.5,
  "fonts": { "sans": "Inter", "heading": "Fraunces" },
  "icons": { "set": "tabler" },
  "recipes": ["pill", "glass"],
  "components": { "card": { "slots": { "root": "shadow-lg" } } }
}
```

### What `apply_theme` writes

| File | Behaviour |
| --- | --- |
| `{srcDir}/assets/css/nuxt-theme.css` | Generated theme CSS; regenerated on every apply |
| main CSS (from `nuxt.config` `css`) | Gains one `@import "./nuxt-theme.css";`, nothing else |
| `{srcDir}/app.config.ts` | Created if missing, regenerated if it was generated before; a hand-written one is left alone and the `ui` object is returned to merge |
| `nuxt-theme.json` | The full theme, for `read_project_theme` |

`nuxt.config` is never edited. The result's `nextSteps` lists what to merge there (the `tertiary` color, global default variants) and what to install (`@iconify-json/{set}`). Applying the same theme twice changes nothing.

## Visual builder

What it offers beyond the official tool:

| Area | Official `/theme` | This builder |
| --- | --- | --- |
| Colors | primary + neutral, Tailwind palettes | all 7 semantic colors (adds `tertiary`) + neutral |
| Custom colors | – | any hex → 50–950 OKLCH scale; pick the base shade; fine-tune each shade |
| Shade mapping | fixed 500 / 400 | per color, for light and dark mode |
| Neutral tokens | fixed | every `text-*`, `bg-*`, `border-*` token per mode, with WCAG ratios |
| Typography | one font | body, heading (`--font-heading`) and mono; any Google Font |
| Layout | radius | radius, `--ui-container`, `--ui-header-height` |
| Icons | icon set | Lucide / Heroicons / Tabler / Phosphor / Fluent, plus an override for each of the 45 icons |
| Defaults | size + variant | global color + size, and default variants for every component |
| Component styles | – | extra classes for any slot of any component, live; 24 recipes in 7 groups |
| Charts | – | `--ui-chart-1…6` |
| Preview | docs site | Components / Dashboard / Landing / Tokens; light/dark; desktop/tablet/mobile |
| Workflow | export | undo/redo, shuffle, share links (the same `#t=` links the MCP returns), JSON import, save to `themes/` |

### How the preview works

The builder's own UI keeps a fixed look. Each edit goes by `postMessage` to `/preview`, an iframe that injects concrete CSS variables (so custom colors work without a rebuild), loads the fonts from Google Fonts, and writes icons and component overrides into `appConfig.ui`, which Nuxt UI reads reactively. Classes typed in the component editor are written to `playground/theme-safelist.txt`, which `main.css` registers with `@source`, so the dev server generates them on the fly. Saved themes in `themes/` are scanned the same way.

## License

[MIT](LICENSE)
