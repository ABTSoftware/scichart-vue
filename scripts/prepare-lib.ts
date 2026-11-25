import { copyFileSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

/**
 * Turns the output of `vite build` and `vue-tsc -p tsconfig.build.json` in lib/ into the published package.
 * Run by `npm run build`; `scripts/verify-lib.ts` then checks the result.
 *
 * 1. Declarations get the same layout as the JavaScript: `components/X.vue.d.ts` becomes `components/X.d.ts`,
 *    next to `components/X.js`, and every relative specifier in a declaration gets the `.js` extension the
 *    JavaScript uses, so the types resolve under `moduleResolution` "bundler", "node16" and "nodenext" alike.
 * 2. lib/package.json is the root manifest without scripts and devDependencies, and with `sideEffects`
 *    narrowed to the published configureDefaults module.
 * 3. README_NPM.md, LICENSE and CHANGELOG.md are copied in.
 */

const rootDir = process.cwd();
const libDir = path.join(rootDir, "lib");

function listFiles(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        const filePath = path.join(dir, name);
        return statSync(filePath).isDirectory() ? listFiles(filePath) : [filePath];
    });
}

// 1. declarations
for (const filePath of listFiles(libDir).filter(file => file.endsWith(".vue.d.ts"))) {
    renameSync(filePath, filePath.replace(/\.vue\.d\.ts$/, ".d.ts"));
}

const relativeSpecifier = /((?:from|import)\s*\(?\s*["'])(\.{1,2}\/[^"']+?)(["'])/g;

for (const filePath of listFiles(libDir).filter(file => file.endsWith(".d.ts"))) {
    const content = readFileSync(filePath, "utf8");
    const rewritten = content.replace(relativeSpecifier, (_match, head: string, specifier: string, tail: string) => {
        const withoutExtension = specifier.replace(/\.(vue|js|ts)$/, "");
        return `${head}${withoutExtension}.js${tail}`;
    });

    if (rewritten !== content) {
        writeFileSync(filePath, rewritten);
    }
}

// 2. manifest
const manifest = JSON.parse(readFileSync(path.join(rootDir, "package.json"), "utf8"));
delete manifest.scripts;
delete manifest.devDependencies;
manifest.sideEffects = ["./configureDefaults.js"];
writeFileSync(path.join(libDir, "package.json"), `${JSON.stringify(manifest, null, 4)}\n`);

// 3. documents
copyFileSync(path.join(rootDir, "README_NPM.md"), path.join(libDir, "README.md"));
copyFileSync(path.join(rootDir, "LICENSE"), path.join(libDir, "LICENSE"));
copyFileSync(path.join(rootDir, "CHANGELOG.md"), path.join(libDir, "CHANGELOG.md"));

console.log("prepare-lib: lib/ is ready to publish");
