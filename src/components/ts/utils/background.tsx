import { useEffect, useState } from "react";
import { useUser } from "../../hooks/UserHook";
import { defaultBackgroundEffects } from "./backgroundEffects";
import { defaultWallpaper, wallpaperUnavailable, resetGuestWallpaperCache } from "./wallpaperFallback";
import { useSettings } from "../../hooks/SettingsHook";
import type { BackgroundEffects, ContourPattern, WallpaperStyle } from "../../context/SettingsContext";
import BackIconsScene from "./BackIconsScene";
import { getBackgroundFilter } from "./backgroundFilter";
import { BackgroundScene, type StockScene, isStockScene, getStockScenePreviewSources } from "./BackgroundScene";
import "../../../scss/landingBackground.scss";
import WallpaperMark from "./WallpaperMark";

export function Background({ previewBg, previewUrl, previewEffects, previewContourPattern, previewContourSize, previewArtPattern, previewArtSize, previewWallpaperStyle }: { previewBg?: string; previewUrl?: string; previewEffects?: BackgroundEffects; previewContourPattern?: ContourPattern; previewContourSize?: number; previewArtPattern?: ContourPattern; previewArtSize?: number; previewWallpaperStyle?: WallpaperStyle } = {}) {
  const { user, initialLoading } = useUser();
  const { bg, bgUrl, bgEffects, setBg, setBgUrl, setBgEffects, contourPattern, contourSize, artPattern, artSize, wallpaperStyle: currentWallpaperStyle } = useSettings();
  const wallpaperStyle = previewWallpaperStyle ?? currentWallpaperStyle;
  const chosenEffects = previewEffects ?? bgEffects;
  const selectedPattern = previewContourPattern ?? contourPattern;
  const selectedContourSize = previewContourSize ?? contourSize;
  const selectedArtPattern = previewArtPattern ?? artPattern;
  const selectedArtSize = previewArtSize ?? artSize;
  const selectedBg = previewBg ?? bg;
  const selectedUrl = previewUrl ?? bgUrl;
  const isPreview = [previewBg, previewUrl, previewEffects, previewContourPattern, previewContourSize, previewArtPattern, previewArtSize, previewWallpaperStyle].some(value => value !== undefined);
  const imageBacked = selectedBg === "custom" || Boolean(getStockScenePreviewSources(selectedBg));
  const imageKey = JSON.stringify([user.id, initialLoading, selectedBg, selectedUrl]);
  const [imageResult, setImageResult] = useState<{ key: string; status: "loaded" | "failed" } | null>(null);
  const status = imageResult?.key === imageKey ? imageResult.status : null;
  const blocked = wallpaperUnavailable(selectedBg, selectedUrl, user.id, initialLoading);
  const waitingForAuth = selectedBg === "custom" && initialLoading;
  const failed = imageBacked && (blocked || status === "failed");
  const pending = imageBacked && (waitingForAuth || (!failed && status !== "loaded"));
  const fallback = failed || pending;
  const effectsState = fallback ? defaultBackgroundEffects : chosenEffects;
  const imageLoaded = () => setImageResult({ key: imageKey, status: "loaded" });
  const imageFailed = () => setImageResult({ key: imageKey, status: "failed" });

  useEffect(() => {
    if (initialLoading || isPreview || !failed) return;
    if (!user.id) resetGuestWallpaperCache(localStorage, defaultBackgroundEffects);
    setBg(defaultWallpaper);
    setBgUrl("");
    setBgEffects(defaultBackgroundEffects);
  }, [initialLoading, isPreview, failed, user.id, setBg, setBgUrl, setBgEffects]);


  const speed = Math.min(3, Math.max(0, effectsState.speed ?? 1));
  const running = effectsState.movement && speed > 0;
  const effects = {
    filter: getBackgroundFilter(effectsState),
    "--scene-duration": `${18 / Math.max(speed, .25)}s`
  } as React.CSSProperties;

  // Keep the clipping frame still. Filtering or transforming the frame itself
  // cuts off blurred pixels and can expose its parent while it moves.
  const frameStyle = {
    "--background-bleed": `${Math.ceil(effectsState.blur * 2 + 24)}px`
  } as React.CSSProperties;

  let canvas: React.ReactNode = null;

  if (failed || waitingForAuth || selectedBg === "landing") {
    canvas = <div className="backgroundCanvas landingBackground" style={effects}/>;
  } else if (selectedBg === "default") {
    canvas = <div className="backgroundCanvas" style={effects}><BackIconsScene pattern={selectedPattern} size={selectedContourSize}/></div>;
  } else if (isStockScene(selectedBg)) {
    canvas = <div className="backgroundCanvas" style={effects}>
      <BackgroundScene key={imageKey} variant={selectedBg as StockScene} motion={running} onPhotoLoad={imageLoaded} onPhotoError={imageFailed}
        artPattern={selectedArtPattern} artSize={selectedArtSize}/>
    </div>;
  } else if (selectedBg === "accentGlow") {
    canvas = <div className="backgroundCanvas wallpaperAccentGlow" style={effects}/>;
  } else if (selectedBg === "color" || selectedBg === "logo") {
    const fill = wallpaperStyle.fillMode === "gradient"
      ? `linear-gradient(135deg, ${wallpaperStyle.fillColor}, ${wallpaperStyle.fillGrad})`
      : wallpaperStyle.fillColor;
    canvas = <div className="backgroundCanvas wallpaperSolidCanvas" style={{ ...effects, background: fill }}>
      {(selectedBg === "logo" || (selectedBg === "color" && wallpaperStyle.logoEnabled)) && <WallpaperMark style={wallpaperStyle}/>}
    </div>;
  } else if (selectedBg === "custom") {
    canvas = <div className="backgroundCanvas backgroundCustomImage" style={effects}>
      <img key={imageKey} src={selectedUrl} alt="" onLoad={imageLoaded} onError={imageFailed}/>
    </div>;
  }

  if (!canvas) return null;

  return <div className="background" style={frameStyle} aria-hidden="true">
    {pending && !waitingForAuth && <div className="backgroundCanvas landingBackground"/>}
    {imageBacked && !failed && !waitingForAuth ? <div className={pending ? "backgroundImagePending" : "backgroundImageReady"}>{canvas}</div> : canvas}
  </div>;
}
