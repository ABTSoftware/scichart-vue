# Contributing

How to check a change before opening a pull request, how CI judges it, and how a release is published.
CI uses Node 22 (`.nvmrc`).

## Parity with scichart-react

scichart-vue is one of a family of wrappers (React, Angular, Vue, Svelte) that share vocabulary and behaviour but
no code. **scichart-react is the reference**: the lifecycle order, the cleanup rules, the group semantics, the state
classes and Builder Isolation must match it, expressed in Vue's idiom (slots instead of `fallback`/`children` props,
attribute fallthrough instead of div props, `provide`/`inject` instead of React context).

-   A behaviour change here needs the same change in scichart-react, or a reason it is Vue-only, in the pull request.
-   `src/composables/useChartLifecycle.ts` is a port of scichart-react's `useChartLifecycle.ts`; keep the steps in
    the same order and the comments in step.
-   `tests/lifecycle-callbacks.spec.ts` is a port of scichart-react's spec of the same name and asserts the same
    step orders. Change them together.
-   Types (`src/types.ts`) are copied, not shared. Keep the names and the doc comments in step.
-   SciChart objects are never deeply reactive: surfaces and init results live in `shallowRef`/`markRaw` only.

## Checking a change locally

```bash
npm ci
npm run lint          # any warning fails
npm run typecheck     # sources, stories and the type tests in tests/types
npm run build         # builds lib/ and checks the package (verify-lib, publint, attw)
npm test              # every browser test, see below
```

Browser tests (Playwright, Chromium):

```bash
npm run test:lifecycle  # lifecycle-callback order and group/state classes, against the test stories
npm run test:visual     # every story against its reference screenshot
npm run test:leak       # mounts and unmounts the chart-group demo (two 2D charts, one 3D), checks nothing is left in memory
npm run test:docker     # all of them inside the same Docker image CI uses
```

The tests start their own servers on `127.0.0.1:6107` (static Storybook build) and `127.0.0.1:3101` (the
chart-group demo, `demos/features/chart-group`, which compiles the library from `src/` and needs no install).
Locally they reuse whatever is already running there, so stop anything else on those ports first, and stop a
Storybook server left over from an earlier run after changing the sources.

### Visual tests

Every story is screenshotted and compared with a reference image in `tests/__screenshots__/linux/`.
Screenshots differ slightly from machine to machine, so **only CI records and judges these images**.
Never commit screenshots taken on your own machine.

-   `npm run test:docker` runs the tests in CI's image, which is the closest you can get locally.
-   Running the tests directly on macOS or Windows compares against a separate set for that system, kept only on
    your machine (git ignores it). The first run records the missing images and fails; later runs compare. CI never
    records: a missing Linux image fails there.

### Updating the reference screenshots

When a change is meant to alter how a story looks, or a story is added:

1. Push the branch. The `browser-tests` job in CI fails on the changed stories.
2. Open the failed run in GitHub Actions and download two artifacts:
    - `playwright-report`: shows each difference. Check that it is the change you intended.
    - `visual-baselines-linux`: the screenshots CI just recorded.
3. Unzip `visual-baselines-linux` into `tests/__screenshots__/linux/`, commit and push.

### Demos

`demos/vite-vue` (client only) and `demos/nuxt` (server rendering) consume the built `lib/` as a `file:` dependency.
Run `npm run build` in the repo root first, then in the demo folder:

```bash
npm ci
npm run build
```

## What CI runs

`.github/workflows/ci.yaml`, on every pull request and on pushes to `main`:

| Job             | What it does                                                                 |
| --------------- | ---------------------------------------------------------------------------- |
| `verify`        | lint, typecheck, build (with the package checks)                             |
| `browser-tests` | lifecycle, visual and leak tests, inside `mcr.microsoft.com/playwright`      |
| `demos`         | builds each demo                                                             |

The Playwright image tag in `ci.yaml`, `deploy.yaml` and `tests/Dockerfile` must match the `@playwright/test`
version in `package.json`. Update all four together.

On every push to `main`, `.github/workflows/deploy.yaml` publishes the Storybook docs to GitHub Pages and opens the
deployed site in a browser.

## Releasing

The **Publish to npm** workflow runs after pushes to `main` and waits for lint, typechecks,
browser tests, and demo builds for that commit. It uses npm trusted publishing from
the built `lib/` directory. A version already on npm is skipped.

Set a new version with `npm version <x.y.z> --no-git-tag-version` in the release PR and
update `CHANGELOG.md`. A successful merge publishes `0.x` versions under `beta` and
`1.0.0` onward under `latest`. The workflow tags the published commit as `v<x.y.z>`.

Use `npm run release:main` to run the workflow manually on `main`. The manual
`release:alpha` and `release:beta` scripts run against their matching branches and bump
the prerelease version. These scripts require the [GitHub CLI](https://cli.github.com/).
The workflow is also available under **Actions → Publish to npm → Run workflow**.

Check the result with `npm view scichart-vue dist-tags`.
