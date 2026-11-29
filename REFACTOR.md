# Cenes frontend refactor

Based on cenes-login-metime-updated.zip. Existing UI and API contracts are retained. No Google Maps work or backend changes.

- `src/main.jsx`: entry point only.
- `src/app`: application shell, context and shared controller (state and orchestration).
- `src/features`: feature-owned pages, components and API modules.
- `src/components`: reusable layout and common UI.
- `src/services`: shared HTTP client, token refresh and API compatibility facade.
- `src/utils`: date, recurrence and member helpers.
- `src/styles`: existing shared stylesheet.

Run `npm ci` and `npm run dev`; run `npm run build` before deployment. Existing Vite environment settings remain unchanged.

This is a structural first pass: existing JSX, state-based navigation and shared controller remain to minimize demo regression risk. TypeScript migration, React Router, feature hooks, query caching, CSS modules and automated UI tests are future work. Existing demo-only chat/calendar/admin behavior is not converted into real backend functionality. Backend privacy enforcement is unchanged.

Validation: source syntax and local import/export checks; full dependency install/build and live backend testing are not available in this environment.
