import test from "node:test";
import assert from "node:assert/strict";
import { oneAccPresentationUrl } from "../src/pages/Landing/Components/oneAccPresentation.ts";
test("AT presentation link is fixed to trusted origin and forwards only valid cosmetic values",()=>{
 const a=new URL(oneAccPresentationUrl("#FF6B00","rgb(135, 18, 231)","light"));
 assert.equal(a.origin,"https://oneacc.vercel.app");
 assert.equal(a.pathname,"/login");
 assert.deepEqual(Object.fromEntries(a.searchParams),{service:"at",accent:"ff6b00",grad:"8712e7",theme:"light"});
 const b=new URL(oneAccPresentationUrl("https://evil.invalid","rgb(999, 1, 2)","invalid"));
 assert.deepEqual(Object.fromEntries(b.searchParams),{service:"at"});
});

test("AT forwards three-digit white and black plus exact text colors",()=>{
 const url=new URL(oneAccPresentationUrl("#fff","#e9e9e9","dark","#000","#fff"));
 assert.deepEqual(Object.fromEntries(url.searchParams),{service:"at",accent:"ffffff",grad:"e9e9e9",inner:"000000",accentText:"ffffff"});
});
