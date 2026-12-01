import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { defaultWallpaper, wallpaperUnavailable, resetGuestWallpaperCache } from "../src/components/ts/utils/wallpaperFallback.ts";
import { defaultBackgroundEffects } from "../src/components/ts/utils/backgroundEffects.ts";
test("guest private wallpaper is unavailable only after session check",()=>{
 const url="/api/private-asset/bgs/example";
 assert.equal(wallpaperUnavailable("custom",url,null,true),false);
 assert.equal(wallpaperUnavailable("custom",url,null,false),true);
 assert.equal(wallpaperUnavailable("custom",url,"owner",false),false);
 assert.equal(wallpaperUnavailable("custom","",null,false),true);
 assert.equal(wallpaperUnavailable("landing",url,null,false),false);
});
test("guest fallback clears wallpaper and effects but retains palette and owner storage",()=>{
 const storage=new Map([["settings_appearance",JSON.stringify({settings_bg:"custom",settings_bg_url:"secret",settings_bg_effects:{filter:"invert"},settings_accent:"orange"})],["owner_settings_bg","custom"]]);
 resetGuestWallpaperCache({getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},defaultBackgroundEffects);
 assert.deepEqual(JSON.parse(storage.get("settings_appearance")),{settings_bg:defaultWallpaper,settings_bg_url:"",settings_bg_effects:{blur:0,movement:false,filter:"none",speed:1},settings_accent:"orange"});
 assert.equal(storage.get("owner_settings_bg"),"custom");
});
test("render keeps unverified images invisible and preview failures do not reset selection",()=>{
 const src=readFileSync(new URL("../src/components/ts/utils/background.tsx",import.meta.url),"utf8");
 assert.ok(src.includes("fallback ? defaultBackgroundEffects : chosenEffects"));
 assert.ok(src.includes("if (initialLoading || isPreview || !failed) return"));
 assert.ok(src.includes("onLoad={imageLoaded} onError={imageFailed}"));
 assert.ok(src.includes("onPhotoLoad={imageLoaded} onPhotoError={imageFailed}"));
});
