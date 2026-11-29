import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("voice draft width and playback status stay in their respective surfaces",()=>{
 const player=read("src/components/ts/AudioPlayer.tsx");
 assert.ok(player.indexOf('className="atAudioSpeed"') < player.indexOf('className="atAudioContent"'));
 assert.doesNotMatch(player,/recipientListened/);
 assert.match(read("src/scss/MediaDraft.scss"),/\.mediaDraft\.voiceDraft/);
 assert.match(read("src/pages/Chat/scss/message.scss"),/\.message\.voiceOnly/);
 assert.match(read("src/pages/Chat/components/Message.tsx"),/messTime[^\n]+\n\s+\{voiceReceipt/);
});
test("voice gesture controls remain separate from scroll button",()=>{
 const recorder=read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
 assert.match(recorder,/className="voiceLock"/);
 assert.match(recorder,/voiceDragOrb/);
 assert.doesNotMatch(recorder,/ArrowLeft|ArrowUp/);
 assert.match(recorder,/onLostPointerCapture=\{pointerCancel\}/);
 assert.match(read("src/pages/Chat/scss/Chat.scss"),/:has\(\.voiceRecorder\.active\) > \.goDown/);
});

test("recording replaces text after its exit and follows the pointer frame by frame",()=>{
 const css=read("src/pages/Chat/scss/voiceRecorder.scss");
 assert.match(css,/visibility 0s linear 140ms/);
 assert.match(css,/voicePanelIn 180ms 160ms/);
 assert.match(css,/&\.following \{ opacity: 1; transition: opacity 180ms ease/);
 assert.match(read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx"),/translate3d/);
});

test("draft inset and recorder icons are consistent",()=>{
    const voice=read("src/pages/Chat/components/ChatTa/VoiceRecorder.tsx");
    assert.match(voice, /<Play fill="currentColor"\/> : <Pause fill="currentColor"\/>/);
    assert.match(voice, /<Square size=\{20\} fill="currentColor"\/>/);
    assert.match(voice, /maxWidth: `max\(0px, calc/);
    const draft=read("src/scss/MediaDraft.scss");
    assert.match(draft, /\.mediaDraft\.voiceDraft \{[\s\S]*?padding: 4px;[\s\S]*?border-radius: 20px;/);
});
