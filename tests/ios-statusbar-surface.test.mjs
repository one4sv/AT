import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("iOS headers retain clearance below the native blur edge without sampling hacks", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const css = readFileSync(new URL("../src/scss/_global.scss", import.meta.url), "utf8");
    assert.doesNotMatch(html, /atStatusBarSurface/);
    assert.doesNotMatch(css, /atStatusBarSurface/);
    assert.match(css, /--at-header-gap: 17px;/);
    assert.match(css, /--at-page-header-gap: 17px;/);
    assert.match(css, /&\[data-at-keyboard="true"\]\s*\{\s*--at-header-gap: 0px;\s*--at-page-header-gap: 0px;/);
    assert.match(html, /content="black-translucent"/);
});

test("iOS activity editor keeps both slides clear of the system blur and save dock", () => {
    const css = readFileSync(new URL("../src/scss/_global.scss", import.meta.url), "utf8");
    assert.match(css, /\.mobile-layout \.habitMenu\s*\{\s*top: 0;\s*height: 100%;/);
    assert.match(css, /\.mobile-layout \.habitSlide\s*\{\s*padding-top: calc\(2vh \+ var\(--at-page-header-top\)\);/);
    assert.match(css, /\.mobile-layout \.habitSlider\s*\{\s*padding-bottom: calc\(10dvh \+ var\(--at-bottom-dock\)\);/);
});
