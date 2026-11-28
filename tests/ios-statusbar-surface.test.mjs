import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("iOS headers retain clearance below the native blur edge without sampling hacks", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const css = readFileSync(new URL("../src/scss/_global.scss", import.meta.url), "utf8");
    assert.doesNotMatch(html, /atStatusBarSurface/);
    assert.doesNotMatch(css, /atStatusBarSurface/);
    assert.match(css, /--at-header-gap: 20px;/);
    assert.match(css, /--at-page-header-gap: 20px;/);
    assert.match(css, /&\[data-at-keyboard="true"\]\s*\{\s*--at-header-gap: 0px;\s*--at-page-header-gap: 0px;/);
    assert.match(html, /content="black-translucent"/);
});

test("iOS scroll probe preserves fallback and only lifts headers after real document scroll", () => {
    const css = readFileSync(new URL("../src/scss/_global.scss", import.meta.url), "utf8");
    const hook = readFileSync(new URL("../src/components/hooks/utils/VisualViewportHook.ts", import.meta.url), "utf8");
    assert.match(css, /&\[data-at-ios-scroll-probe="scrolled"\]\s*\{\s*--at-header-gap: 0px;\s*--at-page-header-gap: 0px;/);
    assert.match(css, /&\.atIosScrollProbe\s*\{[\s\S]*?height: calc\(100vh \+ 24px\);[\s\S]*?#root\s*\{\s*position: fixed;/);
    assert.match(hook, /standalone \? installIosScrollProbe\(root\) : undefined/);
    assert.match(hook, /window\.scrollTo\(0, 24\);[\s\S]*?const scrolled = window\.scrollY > 0;\s*finish\(scrolled\);/);
    assert.match(hook, /window\.scrollTo\(0, 0\);\s*root\.classList\.remove\("atIosScrollProbe"\);/);
    assert.match(hook, /if \(scrolled\) root\.dataset\.atIosScrollProbe = "scrolled";/);
    assert.match(hook, /document\.addEventListener\("pointerdown", interrupt/);
    assert.match(hook, /removeScrollProbe\?\.\(\)/);
});
