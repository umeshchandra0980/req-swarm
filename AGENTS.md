<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project & Token-Efficiency Guide

- **Stack**: Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide React (`npm` / local `node_modules/.bin`, not `pnpm`).
- **Structure**: `app/` (routes + `page.tsx`, `layout.tsx`, `globals.css`), `components/home/`, `components/layout/`, `components/shop/`, `components/ui/`, `data/` (`products.ts`, `accessories.ts`, `brands.ts`, `navigation.ts`), `hooks/`, `lib/` (`catalog.ts`, `format.ts`, `utils.ts`), `types/shop.ts`.
- **Verify commands** (Windows PowerShell):
  - Typecheck: `.\node_modules\.bin\tsc.cmd --noEmit`
  - Build check: `.\node_modules\.bin\next.cmd build --experimental-build-mode compile`
- **Token rules**: Use `agy-fast` (`batch_search`, `quick_outline`, `read_slices`, `apply_edits`, `run_checks`) when available; use surgical `edit_file` instead of full `write_file` rewrites; read only needed line ranges (<=150 lines); do not load multiple `.agents/skills/*/SKILL.md` files unless explicitly needed.
