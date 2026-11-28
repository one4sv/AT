import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("media taps own opening and message double action without native video controls", () => {
    const files = read("src/pages/Chat/utils/MessageFiles.tsx");
    const message = read("src/pages/Chat/components/Message.tsx");
    assert.match(files, /doubleTap\.tap\(event, \(\) => openImage\(file\), \(\) => onDoubleTap\(x, y\)/);
    assert.match(files, /if \(desktop\) onSurfaceClick\(event\);\s*else event\.stopPropagation\(\);/);
    assert.match(files, /controls=\{!desktop\} playsInline/);
    assert.match(files, /if \(activeHeader === "choosing"\) \{ doubleTap\.cancel\(\); return; \}/);
    assert.match(files, /onDoubleClick=\{event => \{ if \(isImage \|\| isVideo \|\| isAudio\) event\.stopPropagation\(\); \}\}/);
    assert.match(message, /<MessageFiles files=\{m\.redirected_files\} m=\{m\} onDoubleTap=/);
    assert.match(message, /messdb === "answer"/);
    assert.match(message, /messdb === "select"/);
    assert.match(message, /ensure: true,/);
    assert.match(message, /\[data-media-double-tap\]/);
});

test("double reaction ensures instead of toggling; explicit reaction remains toggle", () => {
    const chat = read("src/components/context/ChatContext.tsx");
    const message = read("src/pages/Chat/components/Message.tsx");
    assert.match(chat, /if \(options\?\.ensure && wasReacted\) \{\s*options\.onOptimistic\?\.\(\);\s*return;/);
    assert.match(chat, /if \(!wasReacted\) options\?\.onOptimistic\?\.\(\)/);
    assert.match(chat, /reactionPendingRef\.current\.has\(mId\)/);
    assert.match(message, /void setReaction\(m\.id, reaction\);/);
    assert.match(message, /value: emote/);
    const burst = read("src/components/ts/ReactionBurst.tsx");
    assert.match(burst, /createPortal\(/);
    assert.match(burst, /clearTimeout\(timer\)/);
    assert.match(read("src/components/ts/scss/ReactionBurst.scss"), /pointer-events: none/);
});
