# Project visuals — M1.1/M1.2 residue

Binding implementation spec for kanban `t_5d6e0747`. This is a feature of the existing
portfolio, not a new project. Stay within M1.1/M1.2: no French variant, no Cloudflare
re-host, no changelog, and no unrelated redesign.

## Inventory and visual decisions

`data/projects.json` becomes the source of truth for the selected-work cards. Preserve the
six existing projects and add the missing M1.1 projects, yielding exactly these 12 IDs:

| ID | Display name | URL | Visual decision |
| --- | --- | --- | --- |
| `swapaws` | swapaws.app | https://swapaws.app | Real local capture: `public/projects/swapaws.webp` |
| `shipreel` | ShipReel | https://shipreel.devprocore.com | Real local capture: `public/projects/shipreel.webp` |
| `omnimeal` | CHEFF — Omnimeal | https://cheff.devprocore.com | Real local capture: `public/projects/cheff.webp` |
| `hydro-viz` | hydro-viz | https://hydro.devprocore.com | Real local capture: `public/projects/hydro-viz.webp` |
| `alpha-finder` | Alpha Finder | https://alpha.devprocore.com | Explicit placeholder: public app is behind Cloudflare Access |
| `pai` | PAI — personal AI infrastructure | https://github.com/Sharper8 | Explicit placeholder: public case-study visual pending |
| `mission-control` | Mission Control | https://mc.devprocore.com | Explicit placeholder: private operations UI behind Cloudflare Access |
| `omninote` | Omninote | null | Explicit placeholder: public demo and visual pending |
| `growth-engine` | growth-engine — agent SaaS | null | Explicit placeholder: building-in-public visual pending |
| `homelab-siem` | homelab & SIEM/XDR | https://github.com/Sharper8 | Explicit placeholder: sanitized topology visual pending |
| `ml-threat-detection` | ML threat detection | https://github.com/Sharper8 | Explicit placeholder: benchmark/confusion-matrix visual pending |
| `prims-mst-cipher` | cryptography — Prim's MST cipher | https://github.com/Sharper8 | Explicit placeholder: algorithm diagram pending |

The four real captures were taken from the public URLs on 2026-12-13 at 1440×1000 and
converted to WebP. They are already present as untracked files in the working tree; include
them in the implementation commit. Do not replace them with remote images or login walls.
Placeholders must be visibly labelled `visual pending` (or equivalent) and carry a specific
reason; they must not look like real product screenshots. One shared local placeholder asset
is acceptable.

Each item records at least: `id`, `name`, `pitch`, `stack`, `status`, `url`, and `visual`.
Use `building-in-public` for the growth-engine/agent-SaaS entry and other appropriate active
entries. Visual metadata distinguishes `screenshot` from `placeholder`, with local `src`,
useful `alt`, and capture provenance or placeholder reason as applicable. Keep the existing
project pitches unless a small edit is needed for accuracy; do not invent metrics.

## UI contract

- Replace the hard-coded text-first array in `src/components/work.tsx` with the data file.
- Keep the existing OxY dark tty-terminal tokens, typography, header, and section structure.
- Make the cards media-first: visual at the top, then name/pitch/tags/status. A responsive
  two-column grid is preferred on desktop and one column on small screens. Reuse the proven
  card rhythm referenced by `popular-web-designs` (Linear/Vercel/Ollama catalog entries),
  but do not copy their brand theme or use `claude-design` for a greenfield redesign.
- Images use local `/projects/...` paths only, fixed aspect ratio, `object-fit: cover`,
  `object-position: top`, explicit dimensions, meaningful alt text, and lazy loading below
  the fold. Placeholders have an explicit visible badge/reason in addition to alt text.
- A project with `url: null` renders as a non-link article; other cards retain safe external
  link behavior. Preserve accessibility and reduced-motion behavior.
- No new runtime or test dependency. No hotlinked project visuals. No demo-video work in
  this slice; the four real screenshots are sufficient and ShipReel reels remain future
  enhancement when available.

## Validation and done

Use TDD where practical: add the inventory/schema checks before wiring the UI.

1. Add `data/projects.schema.json` and a no-dependency `npm run validate:projects` check.
2. Add Node built-in tests (`node --test`) for the 12-ID inventory, unique IDs, required
   fields, screenshot/placeholder coverage, local asset existence, and null-URL semantics.
   Wire them to `npm test`.
3. `npm run validate:projects`, `npm test`, and `npm run build` must all pass. Build proof
   must come from the final tree, not a background promise.
4. The generated static HTML must render every card with either a local real screenshot or
   an explicitly marked placeholder. No project image may use an external `src`.
5. Update `ROADMAP.md` only within the Project visuals queue item and M1.1/M1.2 checkboxes.
6. Work on branch `project-visuals`; never push/merge/rebase `main`. Commit all work,
   including initially untracked assets, and push the branch. The orchestrator independently
   verifies, merges to `main`, watches the existing deploy workflow, and checks the rendered
   public page plus Lighthouse >=90.

Proof-early requirement: run the baseline build before editing and run the validation/build
as soon as the first data-driven card works. Keep at least 15 turns in reserve for final
tests, build, git status, commit, and branch push. Prioritize working code and proof over
polish. If capped, leave a clean status report; do not claim unrun checks.
