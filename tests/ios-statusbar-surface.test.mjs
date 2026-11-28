import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("iOS headers use safe area without extra clearance and keep edge-to-edge viewport", () => {
    const html = read("index.html");
    const css = read("src/scss/_global.scss");
    assert.doesNotMatch(css, /--at-(?:page-)?header-gap: 20px;/);
    assert.match(css, /--at-header-gap: 0px;/);
    assert.match(css, /--at-page-header-gap: 0px;/);
    assert.match(css, /--at-safe-top: env\(safe-area-inset-top, 0px\);/);
    assert.match(css, /--at-bottom-dock: max\(4px, var\(--at-safe-bottom\)\);/);
    assert.match(html, /name="apple-mobile-web-app-status-bar-style" content="default"/);
    assert.match(html, /viewport-fit=cover/);
    assert.match(css, /body, #root \{\s*height: 100vh;/);
});

test("iOS status bar samples a real opaque fixed surface at top center", () => {
    const html = read("index.html");
    const css = read("src/scss/_global.scss");
    const hook = read("src/components/hooks/utils/VisualViewportHook.ts");
    assert.match(html, /<div class="atIosStatusBarColor" aria-hidden="true"><\/div>\s*<div id="root">/);
    assert.match(css, /\.atIosStatusBarColor \{\s*display: none;/);
    assert.match(css, /html\[data-ios-pwa="true"\][\s\S]*body > \.atIosStatusBarColor\s*\{/);
    const surface = css.slice(css.indexOf("body > .atIosStatusBarColor"), css.indexOf("@media (max-width: 800px)", css.indexOf("body > .atIosStatusBarColor")));
    for (const declaration of ["position: fixed;", "top: 0;", "left: 0;", "right: 0;", "height: 12px;", "z-index: 2147483647;", "pointer-events: none;", "background-color: var(--bgc);"]) {
        assert.ok(surface.includes(declaration), declaration);
    }
    assert.doesNotMatch(surface, /gradient|background-clip|backdrop-filter/);
    assert.doesNotMatch(hook, /installIosTopEdge|atIosTopEdge/);
});
