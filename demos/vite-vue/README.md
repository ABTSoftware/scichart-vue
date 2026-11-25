# scichart-vue + Vite demo

A client-only Vue 3 app on Vite 8 using the built `scichart-vue` package from `../../lib`.

```bash
# in the repo root
npm run build
# here
npm ci
npm run dev     # or: npm run build && npm run preview
```

`scripts/copy-wasm.mjs` copies the SciChart wasm files into `public/`, served at `/`, the default `wasmUrl`
scichart-vue applies. `vite.config.ts` explains the `dedupe` setting needed only because the package is linked.
