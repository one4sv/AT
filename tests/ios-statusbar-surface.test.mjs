import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("iOS headers use safe area without extra blur clearance", () => {
    const html = read("index.html");
    const css = read("src/scss/_global.scss");
    assert.doesNotMatch(css, /--at-(?:page-)?header-gap: 20px;/);
    assert.match(css, /--at-header-gap: 0px;/);
    assert.match(css, /--at-page-header-gap: 0px;/);
    assert.match(css, /--at-safe-top: env\(safe-area-inset-top, 0px\);/);
    assert.match(html, /content="black-translucent"/);
    assert.match(html, /viewport-fit=cover/);
});

test("painted iOS standalone top edge arrives after initial paint and stays mounted", () => {
    const css = read("src/scss/_global.scss");
    const hook = read("src/components/hooks/utils/VisualViewportHook.ts");
    assert.match(css, /html\[data-ios-pwa="true"\][\s\S]*body > \.atIosTopEdge\s*\{/);
    const surface = css.slice(css.indexOf("body > .atIosTopEdge"), css.indexOf("@media (max-width: 800px)", css.indexOf("body > .atIosTopEdge")));
    for (const declaration of ["position: fixed;", "top: 5px;", "left: 0;", "right: 0;", "height: 30px;", "z-index: 1;", "pointer-events: none;", "var(--bgc) 8px, transparent 8px"]) {
        assert.ok(surface.includes(declaration), declaration);
    }
    assert.match(hook, /standalone \? installIosTopEdge\(\) : undefined/);
    assert.match(hook, /surface\.style\.top = "5px";\s*frame = requestAnimationFrame\(\(\) => \{\s*frame = requestAnimationFrame\(\(\) => \{\s*surface\.style\.top = "4px";/);
    assert.match(hook, /document\.body\.insertBefore\(surface, document\.getElementById\("root"\)\)/);
    assert.match(hook, /surface\.remove\(\)/);
    assert.match(hook, /removeTopEdge\?\.\(\)/);
});
