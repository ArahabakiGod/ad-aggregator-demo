# Advertising Aggregator — static demo

I developed **Advertising Aggregator Platform** and used an AI assistant to prepare this demo of its React dashboard.

A static, backend-free build of the Advertising Aggregator web cabinet (React 19, Vite, MUI), used as a live demo in a portfolio.

- All data is **fictional** and served from an in-memory mock of the REST API (`src/demo/`). Changes are not saved.
- Sign in without a password via the "Sign in as USER / ADMIN / PARTNER" buttons; the menu shows only the items for the chosen role.
- The demo is compiled in only with the `VITE_DEMO=true` flag; without it the app talks to a real API (`VITE_API_URL`) as before.

## Build

```bash
npm ci
VITE_DEMO=true npx vite build --outDir dist-demo   # PowerShell: $env:VITE_DEMO="true"; npx vite build --outDir dist-demo
```

The output uses relative paths and hash routing, so it can be hosted from any sub-folder (e.g. `/demos/ad-aggregator/`).

## Notes
- The Spring Boot backend is a separate project and is not included.
- The Statistics page is not routed in the demo (it needs `@mui/x-date-pickers`, missing from `package.json`).
- Admin overview/users pages use hard-coded sample data; the partner cabinet is a placeholder.
