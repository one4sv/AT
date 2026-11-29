import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("voice attachment uses explicit recording, cleanup and existing composer queue", () => {
    const recorder = read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
    const chat = read("src/pages/Chat/components/ChatTa/ChatTextArea.tsx");
    assert.match(recorder, /getUserMedia\(\{ audio: true \}\)/);
    assert.match(recorder, /MediaRecorder\.isTypeSupported/);
    assert.match(recorder, /generation\.current !== token/);
    assert.match(recorder, /getTracks\(\)\.forEach\(track => track\.stop\(\)\)/);
    assert.match(recorder, /maxDuration = 600_000/);
    assert.match(recorder, /latest\.current\.onFile\(file, send\)/);
    assert.match(chat, /<VoiceRecorder key=\{draftKey\}/);
    assert.match(chat, /setFiles\(previous => \[\.\.\.previous, file\]\)/);
    assert.match(read("src/components/ts/MediaDraft.tsx"), /<AudioPlayer key=\{file\.url\} src=\{file\.url\}/);
    assert.match(read("src/pages/Chat/utils/MessageFiles.tsx"), /<AudioPlayer key=\{file\.url\} src=\{file\.url\}/);
    assert.match(read("src/components/ts/utils/videoPlayback.ts"), /querySelectorAll<HTMLMediaElement>\("video, audio"\)/);
});
