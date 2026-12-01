import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("oneAcc cutover is capability-gated, callback is removed, and legacy sessions remain available",()=>{
 const landing=read("src/pages/Landing/Landing.tsx"),sso=read("src/pages/Landing/Components/OneAccSso.tsx");
 assert.ok(landing.includes('get("legacy") === "1"'));
 assert.ok(landing.includes("sso.available !== false || sso.callback"));
 assert.ok(sso.includes('api.post("auth/oneacc/start", {})'));
 assert.ok(sso.includes('api.post("auth/oneacc/redeem", callback)'));
 assert.ok(sso.includes("window.history.replaceState"));
 assert.ok(!sso.includes("localStorage"));
 assert.ok(!sso.includes("sessionStorage"));
 assert.ok(read("src/components/context/UserContext.tsx").includes('api.post("auth/oneacc/renew", {})'));
});
