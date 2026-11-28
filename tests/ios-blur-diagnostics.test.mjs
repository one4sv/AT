import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("iOS diagnostics are isolated static HTML and preserve production viewport", () => {
    const html = read("public/diagnostics/ios-blur.html");
    const main = read("index.html");
    for (const value of ["viewport-fit=cover", 'content="black-translucent"']) {
        assert.ok(html.includes(value));
        assert.ok(main.includes(value));
    }
    assert.ok(!html.includes('type="module"'));
    assert.ok(!html.includes("fetch("));
    assert.ok(html.includes('id="upper"'));
    assert.ok(html.includes('id="reference"'));
    assert.ok(html.includes('id="plain" aria-pressed="true"'));
    assert.ok(read("vercel.json").includes("diagnostics/"));
    assert.ok(read("src/pages/Settings/components/SettingsTabs/GeneralTab.tsx").includes('href="/diagnostics/ios-blur.html"'));
    assert.ok(!read("src/components/hooks/utils/VisualViewportHook.ts").includes("installIosScrollProbe"));
    for (const locale of ["ru", "en"]) assert.ok(JSON.parse(read("src/i18n/locales/" + locale + "/settings.json")).general.iosBlurDiagnostic);
});
