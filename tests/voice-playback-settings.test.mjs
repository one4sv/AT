import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = path => readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("voice receipt and settings integrate with existing media player",()=>{
 const p=read("src/components/ts/AudioPlayer.tsx");
 assert.match(p,/audio\.played\.end\(i\)/);
 assert.match(p,/receiptPending\.current/);
 assert.match(read("src/pages/Chat/components/Message.tsx"),/voice_listened_by_recipient/);
 assert.match(p,/audio\.addEventListener\("ended", next\)/);
 assert.match(p,/closest\("\.chat"\)/);
 assert.match(read("src/components/context/SettingsContext.tsx"),/useLocalStorage\("settings_voice_auto_next", false\)/);
 assert.match(read("src/components/context/ContactsContext.tsx"),/export type \{ Media \} from "\.\/ChatContext"/);
 assert.match(read("src/components/modules/components/ChatMedia.tsx"),/id: "voice", label: "voice"/);
});
