---
name: jobmate-spatial-design
description: Design, implement, or review JobMate Admin UI using its Soft Spatial Glass tokens, existing components, and browser verification workflow.
---

# JobMate Spatial Design

1. Read the Admin pilot section of root `DESIGN.md`. Check `AGENTS.md` and resolve the project's antislop mode before doing UI work.
2. Map the real Admin task and its Inertia props before designing. Preserve permissions and distinguish unavailable data from zero. Keep examples out of production views.
3. Use `resources/css/spatial-admin.css` and the dashboard primitives in `resources/js/components/dashboard/spatial-admin.tsx`. Keep dense surfaces solid, reserve blur for a foreground summary with a fallback, and avoid global style changes.
4. Exercise the Vite-only Admin showcase, then validate the live page at desktop and mobile widths. Check keyboard navigation, modal focus restoration, long strings, empty and error states, contrast, and reduced motion. Record concrete observations and screenshot paths.
5. Scope each migration to a page or reusable pattern. Document changed tokens or contracts in `DESIGN.md`.
