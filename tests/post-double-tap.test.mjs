import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("post preview distinguishes delayed open and reaction without changing explicit actions", () => {
    const post = read("src/components/ts/Post.tsx");
    const hook = read("src/components/hooks/utils/useSurfaceDoubleTap.ts");
    assert.match(hook, /doubleTapDelay = 280/);
    assert.match(hook, /cancelPending\(\);\s*double\(\);/);
    assert.match(hook, /if \(event.detail === 0\)/);
    assert.match(post, /doubleTap.tap\(event, \(\) => navigate\(postPath\), \(\) =>/);
    assert.match(post, /if \(isLiked\) animate\(\);/);
    assert.match(post, /else void like\(post.id, animate\)/);
    assert.match(post, /if \(firstApply && liked\) onAdded\?\.\(\)/);
    assert.match(post, /a, button, input, textarea, select, video, audio/);
    assert.match(post, /onClick=\{\(\) => navigate\(postPath\)\}/);
});

test("pending tap is cancelled for scrolling, context menu, movement and route changes", () => {
    const hook = read("src/components/hooks/utils/useSurfaceDoubleTap.ts");
    for (const event of ["pointercancel", "scroll", "contextmenu", "at-context-gesture-start", "pagehide"]) {
        assert.ok(hook.includes('addEventListener("' + event + '", stop'));
        assert.ok(hook.includes('removeEventListener("' + event + '", stop'));
    }
    assert.match(hook, /Math.hypot\(pointer.clientX - second.x, pointer.clientY - second.y\) >= movementLimit/);
    assert.match(hook, /return \(\) => cancelPending\(current\)/);
    const css = read("src/components/ts/scss/ReactionBurst.scss");
    assert.match(css, /atReactionLifetime \.68s/);
    assert.match(css, /prefers-reduced-motion: reduce/);
    assert.match(css, /pointer-events: none/);
});
