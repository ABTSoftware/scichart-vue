import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import * as path from "node:path";

/**
 * Post-build sanity checks for the published package in lib/.
 * Run via `npm run verifyLib` (wired into `npm run build` after prepare-lib), followed by publint and attw.
 * Guards the invariants the ESM-only, tree-shakable packaging relies on - see README "ESM and tree-shaking".
 */

const libDir = path.join(process.cwd(), "lib");
const errors: string[] = [];

const fail = (message: string) => errors.push(message);
const readLib = (relativePath: string) => readFileSync(path.join(libDir, relativePath), "utf8");

function listFiles(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        const filePath = path.join(dir, name);
        return statSync(filePath).isDirectory() ? listFiles(filePath) : [filePath];
    });
}

/** Every public module, reachable as `scichart-vue/<name>` through the "./*" export */
const PUBLIC_MODULES = [
    "index",
    "SciChartVue",
    "SciChartDeclarative",
    "SciChartGroup",
    "ChartGroupLoader",
    "DefaultFallback",
    "SciChartNestedOverview",
    "SciChartNestedLegend",
    "SciChartMemoryDebugWrapper",
    "SciChartSurfaceContext",
    "SciChartGroupContext",
    "configureDefaults",
    "stateClassNames",
    "types"
];

/**
 * Builder Isolation (ADR 0004): only the Declarative Component may reach the Builder API, so apps using
 * SciChartVue with an initChart function never bundle it. Its entry module, its compiled SFC and the SFC's
 * script block (`.setup.js`) are the only files allowed to name it.
 */
const BUILDER_FILES = /^(SciChartDeclarative|components\/SciChartDeclarative(\.setup)?)\.js$/;

const EXPECTED_SIDE_EFFECTS = ["./configureDefaults.js"];

if (!existsSync(libDir)) {
    console.error("verify-lib: lib/ does not exist - run the build first");
    process.exit(1);
}

const files = listFiles(libDir).map(filePath => path.relative(libDir, filePath).split(path.sep).join("/"));
const jsFiles = files.filter(file => file.endsWith(".js"));

for (const moduleName of PUBLIC_MODULES) {
    for (const extension of [".js", ".d.ts"]) {
        if (!files.includes(`${moduleName}${extension}`)) {
            fail(`${moduleName}${extension}: file is missing`);
        }
    }
}

for (const file of jsFiles) {
    const content = readLib(file);

    if (/\brequire\(/.test(content)) {
        fail(`${file}: contains require() - the package is ESM only`);
    }

    if (/\bbuildChart\b/.test(content) && !BUILDER_FILES.test(file)) {
        fail(`${file}: references the Builder API - only the SciChartDeclarative modules may do so`);
    }

    if (/\bregisterAllTypes\b/.test(content) && !BUILDER_FILES.test(file)) {
        fail(`${file}: references registerAllTypes - only the SciChartDeclarative modules may register every type`);
    }

    // relative imports need their extension in Node's ESM resolution
    for (const [, specifier] of content.matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+)["']/g)) {
        if (!specifier.endsWith(".js")) {
            fail(`${file}: relative import "${specifier}" has no .js extension`);
        } else if (!files.includes(path.posix.join(path.posix.dirname(file), specifier))) {
            fail(`${file}: relative import "${specifier}" does not resolve`);
        }
    }

    // an SFC's script block (X.setup.js) is internal: its types are those of the SFC module next to it
    if (!file.endsWith(".setup.js") && !files.includes(file.replace(/\.js$/, ".d.ts"))) {
        fail(`${file}: has no declaration file next to it`);
    }
}

for (const file of files.filter(name => name.endsWith(".d.ts"))) {
    for (const [, specifier] of readLib(file).matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) {
        const target = path.posix.join(path.posix.dirname(file), specifier.replace(/\.js$/, ".d.ts"));

        if (!specifier.endsWith(".js") || !files.includes(target)) {
            fail(`${file}: relative import "${specifier}" does not resolve to a declaration file`);
        }
    }
}

if (files.some(file => file.endsWith(".vue") || file.endsWith(".vue.d.ts") || file.endsWith(".map"))) {
    fail("lib/ contains .vue sources, .vue.d.ts declarations or source maps");
}

// the Defaults Side Effect must survive the build: the chart component imports it for its side effect
if (!readLib("configureDefaults.js").includes("/scichart.wasm")) {
    fail(`configureDefaults.js: default wasmUrl "/scichart.wasm" is missing`);
}

const chartComponentFiles = jsFiles.filter(file => file.startsWith("components/SciChartVue"));

if (!chartComponentFiles.some(file => /^import\s+["']\.\.\/configureDefaults\.js["']/m.test(readLib(file)))) {
    fail("components/SciChartVue: the side-effect import of configureDefaults.js was dropped by the build");
}

const manifest = JSON.parse(readLib("package.json"));

if (manifest.type !== "module") {
    fail(`package.json: "type" must be "module"`);
}

if (manifest.main !== "./index.js" || manifest.module !== "./index.js" || manifest.types !== "./index.d.ts") {
    fail("package.json: main/module/types entry points are wrong");
}

const exportKeys = Object.keys(manifest.exports ?? {}).sort();

if (JSON.stringify(exportKeys) !== JSON.stringify([".", "./*", "./package.json"])) {
    fail(`package.json: exports map must declare exactly ".", "./*" and "./package.json"`);
}

if (JSON.stringify(manifest.sideEffects) !== JSON.stringify(EXPECTED_SIDE_EFFECTS)) {
    fail(`package.json: sideEffects must be exactly ${JSON.stringify(EXPECTED_SIDE_EFFECTS)}`);
}

if (manifest.scripts || manifest.devDependencies) {
    fail("package.json: scripts/devDependencies were not removed by prepare-lib");
}

if (manifest.dependencies && Object.keys(manifest.dependencies).length > 0) {
    fail("package.json: the package must have no dependencies, only the vue and scichart peers");
}

for (const document of ["README.md", "LICENSE", "CHANGELOG.md"]) {
    if (!files.includes(document)) {
        fail(`${document} is missing`);
    }
}

if (errors.length > 0) {
    console.error(`verify-lib: FAILED with ${errors.length} error(s):`);
    errors.forEach(message => console.error(`  - ${message}`));
    process.exit(1);
}

console.log(`verify-lib: all artifact checks passed (${jsFiles.length} modules)`);
