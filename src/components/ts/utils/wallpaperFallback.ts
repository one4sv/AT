import type { BackgroundEffects } from "../../context/SettingsContext";

export const defaultWallpaper = "landing";

export function wallpaperUnavailable(bg: string, url: string, userId: string | null, initialLoading: boolean) {
    return bg === "custom" && (!url || (!initialLoading && !userId && url.startsWith("/api/private-asset/")));
}

// Only the guest bootstrap snapshot is reset here; account-scoped selections
// and saved compositions remain intact.
export function resetGuestWallpaperCache(storage: Pick<Storage, "getItem" | "setItem">, effects: BackgroundEffects) {
    try {
        const raw = JSON.parse(storage.getItem("settings_appearance") ?? "{}");
        const appearance = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        storage.setItem("settings_appearance", JSON.stringify({
            ...appearance,
            settings_bg: defaultWallpaper,
            settings_bg_url: "",
            settings_bg_effects: effects
        }));
    } catch { /* Storage may be unavailable. The visible fallback still works. */ }
}
