import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("message link and object taps delay only the opening surface", () => {
    const m = read("src/pages/Chat/components/Message.tsx");
    const target = read("src/pages/Chat/utils/messageOpenTarget.ts");
    const hook = read("src/components/hooks/utils/useSurfaceDoubleTap.ts");
    assert.match(m, /onClickCapture=\{event =>/);
    assert.match(m, /event\.detail === 0 \|\| event\.button !== 0 \|\| event\.ctrlKey/);
    assert.match(m, /target\.click\(\)/);
    assert.match(m, /performDoubleAction\(x, y, true\), candidate => messageOpenTarget\(root, candidate\) === target, root, target/);
    assert.match(hook, /pending\.identity === targetIdentity/);
    assert.match(target, /button\.sharedEntityLink/);
    assert.match(target, /querySelector<HTMLElement>\("\.sharedEntityPostOpen"\)\s*\?\? card\.querySelector<HTMLElement>\("\.sharedEntityLink, \.habitInvitationHabit, a\[href\]"\)/);
    assert.match(target, /:disabled, \[aria-disabled=true\], \[download\]/);
    assert.match(m, /if \(isChose\) \{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*linkTap\.cancel\(\);\s*toggleChosen\(\)/);
});
