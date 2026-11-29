import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("voice gesture preserves permission and cancellation boundaries", () => {
    const voice = read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
    const gesture = read("src/pages/Chat/utils/voiceGesture.ts");
    const chat = read("src/pages/Chat/components/ChatTa/ChatTextArea.tsx");
    assert.match(gesture, /voiceHoldDelay = 350/);
    assert.match(gesture, /voiceLockThreshold = 64/);
    assert.match(gesture, /Math.max\(120, Math.min\(180, width \* .45\)\)/);
    assert.match(voice, /if \(cancelOnRelease\) \{ cancel\(\); return; \}/);
    assert.match(voice, /requestAnimationFrame\(/);
    assert.match(voice, /setPointerCapture\(event\.pointerId\)/);
    assert.match(voice, /if \(phaseRef\.current === "requesting"\) \{ cancel\(\); return; \}/);
    assert.match(voice, /if \(!current\.locked && phaseRef\.current === "recording"\) finish\(true\)/);
    assert.match(voice, /onPointerCancel=\{pointerCancel\} onLostPointerCapture=\{pointerCancel\}/);
    assert.match(voice, /const send = sendOnStop\.current && !document\.hidden/);
    assert.match(voice, /setDontHandle\(false\);\s*setDontHandleOther\(false\)/);
    assert.match(chat, /if \(send && canRecordVoice && !sending\.current\) void handleSend\(file\)/);
    assert.match(chat, /const currentFiles = voiceFile \? \[voiceFile\]/);
    assert.match(read("src/components/layout/MobileLayout.tsx"), /closest\("\.voiceRecorder"\)/);
});

test("cancel travel is separate from the threshold and haptic feedback is edge-triggered", () => {
    const voice = read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
    const gesture = read("src/pages/Chat/utils/voiceGesture.ts");
    assert.match(gesture, /Math.max\(-maxTravel, Math.min\(0, dx\)\)/);
    assert.match(voice, /button.left - row.left/);
    assert.match(voice, /voiceDragPosition\(dx, dy, current.maxTravel\)/);
    assert.match(voice, /action === "cancel" && !current.cancelArmed/);
    assert.match(voice, /dx > -current.cancelDistance \+ 12/);
    assert.match(voice, /voiceHaptic\(18\)/);
    assert.match(voice, /voiceHaptic\(24\)/);
    assert.match(voice, /voiceHaptic\(28\)/);
    assert.match(gesture, /typeof navigator.vibrate === "function"/);
});
