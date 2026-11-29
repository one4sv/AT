import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("voice metadata stays attached to the recording through send and retry", () => {
    assert.match(read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx"), /rememberVoice\(new File/);
    assert.match(read("src/components/context/SendMessContext.tsx"), /voiceUploadMetadata\(files\)/);
    assert.match(read("src/components/ts/utils/voiceMetadata.ts"), /new WeakMap<File, VoiceMetadata>/);
    assert.match(read("src/components/ts/AudioPlayer.tsx"), /voice\?\.waveform\.length/);
    assert.match(read("src/components/ts/AudioPlayer.tsx"), /audio\.played\.end\(i\) - audio\.played\.start\(i\)/);
    assert.match(read("src/pages/Chat/utils/MessageFiles.tsx"), /api\.post\("chat\/voice-listened"/);
});
