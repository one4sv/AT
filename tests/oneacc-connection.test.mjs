import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("oneAcc connection form is server-gated and posts only the approval data",()=>{
 const src=read("src/pages/Settings/components/OneAccConnection.tsx");
 assert.ok(src.includes('if (!available) return null'));
 assert.ok(src.includes('api.post("auth/oneacc/connect"'));
 assert.ok(src.includes('consent: true'));
 assert.ok(!src.includes("localStorage"));
 const ru=JSON.parse(read("src/i18n/locales/ru/settings.json")).oneAcc;
 const en=JSON.parse(read("src/i18n/locales/en/settings.json")).oneAcc;
 assert.deepEqual(Object.keys(ru).sort(),Object.keys(en).sort());
});
