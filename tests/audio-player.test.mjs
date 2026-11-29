import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("audio player keeps one media element and uses the shared seek bar", () => {
    const player = read("src/components/ts/AudioPlayer.tsx");
    assert.equal((player.match(/<audio /g) || []).length, 1);
    assert.match(player, /const rates = \[1, 1.5, 2\]/);
    assert.match(player, /<SeekBar id=\{id\}/);
    assert.match(player, /audio\.play\(\)\.then\(\(\) => analyze\(audio\)\)/);
    assert.match(player, /analysis\.current\?\.abort\(\)/);
    assert.match(player, /preload=\{preload\}/);
    assert.match(player, /onDoubleClick=\{event => event\.stopPropagation\(\)\}/);
    assert.match(player, /state\.duration \|\| waveform\?\.duration \|\| \(voice \? voice\.duration_ms/);
});
test("waveform is actual bounded decoded audio, with no synthetic bars", () => {
    const wave = read("src/components/ts/utils/audioWaveform.ts");
    assert.match(wave, /maxBytes = 8 \* 1024 \* 1024/);
    assert.match(wave, /size > maxBytes \|\| signal\.aborted/);
    assert.match(wave, /decodeAudioData\(bytes\.buffer\)/);
    assert.match(wave, /channel\[j\] \* channel\[j\]/);
    assert.match(wave, /connection\?\.saveData/);
    assert.match(wave, /url\.origin !== window\.location\.origin/);
    assert.doesNotMatch(wave, /Math\.random/);
});
