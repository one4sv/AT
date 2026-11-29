import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("chat uses the shared CSS minimum instead of vh-based one-line measurement", () => {
    const chat = read("src/pages/Chat/components/ChatTa/ChatTextArea.tsx");
    const css = read("src/pages/Chat/scss/chatTa.scss");
    const ta = read("src/components/ts/TA.tsx");
    assert.match(chat, /minHeight=\{0\}\s+fitCssMinHeight\s+value=\{displayedMess\}/);
    assert.match(ta, /if \(!ta\.value \|\| ta\.scrollHeight <= ta\.clientHeight \+ 1\)/);
    assert.match(css, /\.chatWriteBar \{\s*border: 1px solid var\(--block_border\)/);
    assert.match(css, /\.chatCommandEditor \{[\s\S]*?min-height: calc\(5dvh - 2px\);[\s\S]*?> textarea \{[\s\S]*?min-height: calc\(5dvh - 2px\);[\s\S]*?padding-block: max\(0px, calc\(\(5dvh - 2px - 1.35em\) \/ 2\)\)/);
    assert.match(css, /\.chatWriteTAButt \{[\s\S]*?height: 5dvh;/);
    assert.match(read("AGENTS.md"), /ровно 5dvh/);
});

test("live waveform starts empty and retains the actual sample identities", () => {
    const voice = read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
    const css = read("src/pages/Chat/scss/voiceRecorder.scss");
    assert.match(voice, /setLiveWave\(\[\]\)/);
    assert.match(voice, /setLiveWave\(previous => \[\.\.\.previous\.slice\(-23\), \{ id, level \}\]\)/);
    assert.match(voice, /liveWave\.map\(\(sample, index\) => <span key=\{sample\.id\}/);
    assert.match(voice, /\(liveWave\.length - 1 - index\) \* 100 \/ 24/);
    assert.doesNotMatch(voice, /Array\.from\(\{length:24\}/);
    assert.match(css, /transition: right 100ms linear/);
    assert.match(css, /voiceWaveSampleIn 100ms ease-out/);
});
