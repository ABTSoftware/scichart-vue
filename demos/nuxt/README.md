# scichart-vue + Nuxt (SSR) demo

A Nuxt 4 app with server-side rendering using the built `scichart-vue` package from `../../lib`. No page needs
`<ClientOnly>`: the chart components render their markup (and fallback) on the server and create the charts only
in the browser, on mount.

```bash
# in the repo root
npm run build
# here
npm ci
npm run build && npm run preview   # http://localhost:3000
```

`scripts/copy-wasm.mjs` copies the SciChart wasm files into `public/`, served at `/`, the default `wasmUrl`
scichart-vue applies. `nuxt.config.ts` explains the `dedupe` setting needed only because the package is linked.
