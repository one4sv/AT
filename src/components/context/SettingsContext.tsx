import { createContext, useState, useCallback, useEffect, useMemo, useRef } from "react";
import type { ReactNode, SetStateAction } from "react";
import axios from "axios";
import { useUser } from "../hooks/UserHook";
import useLocalStorage from "../hooks/utils/useLocalStorage";
import i18n from "../../i18n/i18n";
import { api } from "../ts/api";
import { applyCustomPalette } from "../ts/utils/customPalette";
import { defaultBackgroundEffects, normalizeBackgroundEffects } from "../ts/utils/backgroundEffects";
import { MAX_CUSTOM_BACKGROUNDS } from "../ts/utils/backgroundCatalog";
import { privateAssetUrl } from "../ts/utils/privateAssetUrl";
import { resolveTimeZone } from "../ts/utils/dateToStr";
import { applyCustomPalette as refreshPalette } from "../ts/utils/customPalette";
import { EMPTY_COMPOSITIONS, COMPOSITIONS_KEY, chooseComposition, normalizeCompositionAppearance, normalizeCompositionStore, writeCompositionBootstrap, type CompositionAppearance, type CompositionStore } from "../ts/utils/compositions";

const SettingsContext = createContext<SettingsContextType | null>(null);

export type GroupInviteRules = { contacts: "direct" | "message" | "none"; others: "direct" | "message" | "none" };
export type ChatWelcomeSettings = { enabled: boolean; text: string };
export type QuickActionType = "feed" | "settings" | "profile" | "habits" | "habit" | "chat";
export type QuickAction = { type: QuickActionType; target?: string; label?: string };
export type SavedBackground = { url: string; path: string | null };
export type ContourPattern = "order" | "chaos";
export type StartupPage = "feed" | "habits";
export type StartupSideMenuTab = "chats" | "habits";
export type WallpaperStyle = {
    logoEnabled: boolean;
    fillMode: "solid" | "gradient";
    fillColor: string;
    fillGrad: string;
    logoMode: "solid" | "gradient";
    logoColor: string;
    logoGrad: string;
    logoGlow: number;
};

export type BackgroundEffects = {
    blur: number;
    movement: boolean;
    filter: "none" | "grayscale" | "sepia" | "invert" | "contrast" | "saturate";
    speed: number;
};

export interface SettingsContextType {
    groupInvites: GroupInviteRules;
    chatWelcome: ChatWelcomeSettings;
    quickActions: QuickAction[];
    setQuickActions: React.Dispatch<React.SetStateAction<QuickAction[]>>;
    setChatWelcome: React.Dispatch<React.SetStateAction<ChatWelcomeSettings>>;
    orderHabits: string[  ] | null;
    setOrderHabits: React.Dispatch<React.SetStateAction<string[  ] | null>>;
    theme: string;
    setTheme: React.Dispatch<React.SetStateAction<string>>;
    accent: string;
    setAccent: React.Dispatch<React.SetStateAction<string>>;    
    grad: string;
    setGrad: React.Dispatch<React.SetStateAction<string>>;    
    blur: number;
    setBlur: React.Dispatch<React.SetStateAction<number>>;    
    layout: string;
    setLayout: React.Dispatch<React.SetStateAction<string>>;
    startupPage: StartupPage;
    setStartupPage: React.Dispatch<React.SetStateAction<StartupPage>>;
    showMobileMenuOnStart: boolean;
    setShowMobileMenuOnStart: React.Dispatch<React.SetStateAction<boolean>>;
    startupSideMenuTab: StartupSideMenuTab;
    interfaceStyle: "aphrodite" | "iphone";
    setInterfaceStyle: React.Dispatch<React.SetStateAction<"aphrodite" | "iphone">>;
    showRecentCommands: boolean;
    setShowRecentCommands: React.Dispatch<React.SetStateAction<boolean>>;
    previewCompositionOnTap: boolean;
    setPreviewCompositionOnTap: React.Dispatch<React.SetStateAction<boolean>>;
    highlightContextEdges: boolean;
    setHighlightContextEdges: React.Dispatch<React.SetStateAction<boolean>>;
    sideMenuSwipe: "close" | "sections";
    setSideMenuSwipe: React.Dispatch<React.SetStateAction<"close" | "sections">>;
    setStartupSideMenuTab: React.Dispatch<React.SetStateAction<StartupSideMenuTab>>;
    bg: string;
    setBg: React.Dispatch<React.SetStateAction<string>>;
    decor: string;
    setDecor: React.Dispatch<React.SetStateAction<string>>;    
    fontSize: number;
    setFontSize: React.Dispatch<React.SetStateAction<number>>;
    dateFormat: "standart" | "american";
    setDateFormat: React.Dispatch<React.SetStateAction<"standart" | "american">>;
    timeFormat: "twentyFour" | "twelve";
    setTimeFormat: React.Dispatch<React.SetStateAction<"twentyFour" | "twelve">>;
    timeZone: string;
    setTimeZone: React.Dispatch<React.SetStateAction<string>>;
    lang:string,
    setLang: React.Dispatch<React.SetStateAction<string>>;    
    emote: string;
    setEmote: React.Dispatch<React.SetStateAction<string>>;    
    voiceAutoNext: boolean;
    setVoiceAutoNext: React.Dispatch<React.SetStateAction<boolean>>;
    voiceSpeed: number;
    setVoiceSpeed: React.Dispatch<React.SetStateAction<number>>;
    voicePauseOffscreen: boolean;
    setVoicePauseOffscreen: React.Dispatch<React.SetStateAction<boolean>>;
    voicePreload: boolean;
    setVoicePreload: React.Dispatch<React.SetStateAction<boolean>>;
    messdb: string;
    setMessdb: React.Dispatch<React.SetStateAction<string>>;
    showLinkPreview: boolean;
    setShowLinkPreview: React.Dispatch<React.SetStateAction<boolean>>;
    twoAuth: boolean | null;
    setTwoAuth: React.Dispatch<React.SetStateAction<boolean | null>>;
    autoLoadImages: boolean;
    setAutoLoadImages: React.Dispatch<React.SetStateAction<boolean>>;
    autoPlayGif: boolean;
    setAutoPlayGif: React.Dispatch<React.SetStateAction<boolean>>;
    useImageCache: boolean;
    setUseImageCache: React.Dispatch<React.SetStateAction<boolean>>;
    note: boolean;
    setNote: React.Dispatch<React.SetStateAction<boolean>>;    
    habitsNote: boolean;
    setHabitsNote: React.Dispatch<React.SetStateAction<boolean>>;
    messNote: boolean;
    setMessNote: React.Dispatch<React.SetStateAction<boolean>>;
    mentionsNote: boolean;
    setMentionsNote: React.Dispatch<React.SetStateAction<boolean>>;
    bgUrl: string;
    setBgUrl: React.Dispatch<React.SetStateAction<string>>;
    bgGallery: SavedBackground[];
    setBgGallery: React.Dispatch<React.SetStateAction<SavedBackground[]>>;
    bgEffects: BackgroundEffects;
    wallpaperStyle: WallpaperStyle;
    setWallpaperStyle: React.Dispatch<React.SetStateAction<WallpaperStyle>>;
    bgEffectsReady: boolean;
    contourPattern: ContourPattern;
    contourSize: number;
    artPattern: ContourPattern;
    setArtPattern: React.Dispatch<React.SetStateAction<ContourPattern>>;
    artSize: number;
    setArtSize: React.Dispatch<React.SetStateAction<number>>;
    setContourSize: React.Dispatch<React.SetStateAction<number>>;
    setContourPattern: React.Dispatch<React.SetStateAction<ContourPattern>>;
    setBgEffects: React.Dispatch<React.SetStateAction<BackgroundEffects>>;
    privateShow: PrivateSettings;
    profileShareToken: string | null;
    setPrivate: React.Dispatch<React.SetStateAction<PrivateSettings>>;
    tab: string;
    setTab: React.Dispatch<React.SetStateAction<string>>;
    showFeedDaySummary: boolean;
    setShowFeedDaySummary: React.Dispatch<SetStateAction<boolean>>;
    showHabitGoals: boolean;
    setShowHabitGoals: React.Dispatch<SetStateAction<boolean>>;
    showArchived: boolean;
    setShowArchived: React.Dispatch<SetStateAction<boolean>>;
    showArchivedInAcc: boolean;
    setShowArchivedInAcc: React.Dispatch<SetStateAction<boolean>>;
    weekStart: string | null;
    setWeekStart: React.Dispatch<React.SetStateAction<string | null>>;
    refetchSettings: () => Promise<void>;
    isDark:boolean,
    settingsLoaded: boolean;
    compositions: CompositionStore;
    setCompositions: React.Dispatch<React.SetStateAction<CompositionStore>>;
    applyComposition: (appearance: CompositionAppearance) => void;
}

interface SettingsResponse {
    group_invites: GroupInviteRules;
    chat_welcome?: ChatWelcomeSettings;
    quick_actions?: QuickAction[];
    success: boolean;
    order: string[  ];
    private: PrivateSettings;
    profile_share_token?: string;
    twoAuth: boolean;
    all_note: boolean;
    new_mess_note: boolean;
    mentions_note: boolean;
    show_archived: boolean;
    show_archived_in_acc: boolean;
    week_start: string;
    bg_gallery?: SavedBackground[];
}

export type PrivacyExceptionRules = Record<string, "allow" | "deny" | "invert">;
export interface PrivateSettings {
    number: string;
    mail: string;
    profile: string;
    habits: string;
    posts: string;
    plans: string;
    activity_invites?: string;
    plan_invites?: string;
    profile_exceptions?: PrivacyExceptionRules;
    habits_exceptions?: PrivacyExceptionRules;
    posts_exceptions?: PrivacyExceptionRules;
    plans_exceptions?: PrivacyExceptionRules;
    plan_invite_exceptions?: PrivacyExceptionRules;
    activity_invite_exceptions?: PrivacyExceptionRules;
    group_invite_exceptions?: PrivacyExceptionRules;
}

const LOCAL_KEYS = {
    compositions: COMPOSITIONS_KEY,
    theme: "settings_theme",
    accent: "settings_accent",
    grad: "settings_grad",
    blur: "settings_blur",
    layout: "settings_layout",
    startupPage: "settings_startup_page",
    showMobileMenuOnStart: "settings_mobile_start_menu",
    startupSideMenuTab: "settings_mobile_start_tab",
    sideMenuSwipe: "settings_mobile_menu_swipe",
    highlightContextEdges: "settings_context_edges_highlight",
    bg: "settings_bg",
    bgUrl: "settings_bg_url",
    bgEffects: "settings_bg_effects",
    wallpaperStyle: "settings_wallpaper_style",
    contourPattern: "settings_contour_pattern",
    contourSize: "settings_contour_size",
    artPattern: "settings_art_pattern",
    artSize: "settings_art_size",
    decor: "settings_decor",
    emote:"settings_emote",
    messdb:"settings_messdb",
    autoLoadImages: "settings_auto_load_images",
    autoPlayGif: "settings_auto_play_gif",
    useImageCache: "settings_use_image_cache",
    showLinkPreview: "settings_link_preview",
    note:"settings_note",
    messnote:"settings_messnote",
    mentionsnote:"settings_mentionsnote",
    habitsnote:"settings_habitsnote",
    showFeedDaySummary:"settings_show_feed_day_summary",
    showHabitGoals:"settings_show_habit_goals",
    lang:"settings_lang",
    fontSize:"settings_font_size",
    dateFormat:"settings_date_format",
    timeFormat:"settings_time_format",
    timeZone:"settings_time_zone"
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const { user, initialLoading } = useUser();

    const [ storedCompositions, setStoredCompositions ] = useLocalStorage<CompositionStore>(LOCAL_KEYS.compositions, EMPTY_COMPOSITIONS);
    const compositions = useMemo(() => normalizeCompositionStore(storedCompositions), [storedCompositions]);
    const setCompositions = useCallback<React.Dispatch<React.SetStateAction<CompositionStore>>>(next => {
        setStoredCompositions(previous => normalizeCompositionStore(
            typeof next === "function" ? next(normalizeCompositionStore(previous)) : next
        ));
    }, [setStoredCompositions]);
    const [ theme, setTheme ] = useLocalStorage(LOCAL_KEYS.theme, "system");
    const [ accent, setAccent ] = useLocalStorage(LOCAL_KEYS.accent, "orange");
    const [ grad, setGrad ] = useLocalStorage(LOCAL_KEYS.grad, "violet");
    const [ blur, setBlur ] = useLocalStorage(LOCAL_KEYS.blur, 6);
    const [ layout, setLayout ] = useLocalStorage(LOCAL_KEYS.layout, "always");
    const [ startupPage, setStartupPage ] = useLocalStorage<StartupPage>(LOCAL_KEYS.startupPage, "feed");
    const [ showMobileMenuOnStart, setShowMobileMenuOnStart ] = useLocalStorage<boolean>(LOCAL_KEYS.showMobileMenuOnStart, true);
    const [ interfaceStyle, setInterfaceStyle ] = useLocalStorage<"aphrodite" | "iphone">("settings_interface_style", "aphrodite");
    const [ showRecentCommands, setShowRecentCommands ] = useLocalStorage("settings_recent_commands", true);
    const [ previewCompositionOnTap, setPreviewCompositionOnTap ] = useLocalStorage("settings_composition_preview_on_tap", true);
    const [ highlightContextEdges, setHighlightContextEdges ] = useLocalStorage(LOCAL_KEYS.highlightContextEdges, false);
    const [ sideMenuSwipe, setSideMenuSwipe ] = useLocalStorage<"close" | "sections">(LOCAL_KEYS.sideMenuSwipe, "close");
    const [ startupSideMenuTab, setStartupSideMenuTab ] = useLocalStorage<StartupSideMenuTab>(LOCAL_KEYS.startupSideMenuTab, "chats");
    const [ bg, setBg ] = useLocalStorage(LOCAL_KEYS.bg, "landing");
    const [ contourPattern, setContourPattern ] = useLocalStorage<ContourPattern>(LOCAL_KEYS.contourPattern, "order");
    const [ contourSize, setContourSize ] = useLocalStorage<number>(LOCAL_KEYS.contourSize, 1);
    const [ artPattern, setArtPattern ] = useLocalStorage<ContourPattern>(LOCAL_KEYS.artPattern, "order");
    const [ artSize, setArtSize ] = useLocalStorage<number>(LOCAL_KEYS.artSize, 1);
    const [ storedBgEffects, setStoredBgEffects ] = useLocalStorage<BackgroundEffects>(LOCAL_KEYS.bgEffects, defaultBackgroundEffects);
    const [ wallpaperStyle, setWallpaperStyle ] = useLocalStorage<WallpaperStyle>(LOCAL_KEYS.wallpaperStyle, {
        fillMode: "solid",
        logoEnabled: false,
        fillColor: "#151515",
        fillGrad: "#303030",
        logoMode: "gradient",
        logoColor: "#f5f2ff",
        logoGrad: "#916cf2",
        logoGlow: 32
    });
    // Migrate the old blue-tinted built-in defaults without overriding user palettes.
    useEffect(() => {
        if (wallpaperStyle.fillColor === "#101018" && wallpaperStyle.fillGrad === "#303052") {
            setWallpaperStyle(current => ({
                ...current, fillColor: "#151515", fillGrad: "#303030"
            }));
        }
    }, [wallpaperStyle.fillColor, wallpaperStyle.fillGrad, setWallpaperStyle]);

    useEffect(() => {
        if (bg === "logo" && !wallpaperStyle.logoEnabled) {
            setWallpaperStyle(current => ({ ...current, logoEnabled: true }));
        }
    }, [bg, wallpaperStyle.logoEnabled, setWallpaperStyle]);

    const bgEffects = useMemo(() => normalizeBackgroundEffects(storedBgEffects), [storedBgEffects]);
    const setBgEffects = useCallback<React.Dispatch<React.SetStateAction<BackgroundEffects>>>(next => {
        setStoredBgEffects(previous => normalizeBackgroundEffects(
            typeof next === "function" ? next(normalizeBackgroundEffects(previous)) : next
        ));
    }, [setStoredBgEffects]);
    const [ decor, setDecor ] = useLocalStorage(LOCAL_KEYS.decor, "glass");
    const [ lang, setLang ] = useLocalStorage(LOCAL_KEYS.lang, "ru");
    const [ fontSize, setFontSize ] = useLocalStorage<number>(LOCAL_KEYS.fontSize, 16);
    const [ dateFormat, setDateFormat ] = useLocalStorage<"standart" | "american">(LOCAL_KEYS.dateFormat, "standart");
    const [ timeFormat, setTimeFormat ] = useLocalStorage<"twentyFour" | "twelve">(LOCAL_KEYS.timeFormat, "twentyFour");
    const [ timeZone, setTimeZone ] = useLocalStorage<string>(LOCAL_KEYS.timeZone, "auto");

    useEffect(() => {
        const safeSize = Number.isFinite(fontSize) ? Math.max(12, Math.min(22, fontSize)) : 16;
        document.documentElement.style.fontSize = `${safeSize}px`;
        document.documentElement.style.setProperty("--app-font-size", `${safeSize}px`);
        document.documentElement.style.setProperty("--app-font-scale", String(safeSize / 16));
        document.documentElement.dataset.dateFormat = dateFormat;
        document.documentElement.dataset.timeFormat = timeFormat;
        document.documentElement.dataset.timeZone = resolveTimeZone(timeZone);
    }, [fontSize, dateFormat, timeFormat, timeZone]);
    const [ emote, setEmote ] = useLocalStorage(LOCAL_KEYS.emote, "Heart")
    const [ messdb, setMessdb ] = useLocalStorage(LOCAL_KEYS.messdb, "reaction")
    const [voiceSpeed, setVoiceSpeed] = useLocalStorage("settings_voice_speed", 1);
    const [voiceAutoNext, setVoiceAutoNext] = useLocalStorage("settings_voice_auto_next", false);
    const [voicePauseOffscreen, setVoicePauseOffscreen] = useLocalStorage("settings_voice_pause_offscreen", false);
    const [voicePreload, setVoicePreload] = useLocalStorage("settings_voice_preload", true);
    const [ autoLoadImages, setAutoLoadImages ] = useLocalStorage(LOCAL_KEYS.autoLoadImages, true);
    const [ autoPlayGif, setAutoPlayGif ] = useLocalStorage(LOCAL_KEYS.autoPlayGif, true);
    const [ useImageCache, setUseImageCache ] = useLocalStorage(LOCAL_KEYS.useImageCache, true);
    const [ note, setNote ] = useLocalStorage(LOCAL_KEYS.note, true);
    const [ messNote, setMessNote ] = useLocalStorage(LOCAL_KEYS.messnote, true);
    const [ mentionsNote, setMentionsNote ] = useLocalStorage(LOCAL_KEYS.mentionsnote, true);
    const [ habitsNote, setHabitsNote ] = useLocalStorage(LOCAL_KEYS.habitsnote, true);

    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark =
        theme === "dark" ||
        (theme === "system" && systemDark);

    const [ orderHabits, setOrderHabits ] = useState<string[  ] | null>(null);
    const [ storedBgUrl, setStoredBgUrl ] = useLocalStorage(LOCAL_KEYS.bgUrl, (() => {
        try {
            // Migrate the previous device-only key without reading a selected URL from the API.
            const value = JSON.parse(localStorage.getItem("settings_bg_url") ?? '""');
            return typeof value === "string" ? value : "";
        } catch {
            return "";
        }
    })());
    const bgUrl = privateAssetUrl(storedBgUrl);
    const setBgUrl = useCallback<React.Dispatch<React.SetStateAction<string>>>(next => {
        setStoredBgUrl(previous => privateAssetUrl(
            typeof next === "function" ? next(privateAssetUrl(previous)) : next
        ));
    }, [setStoredBgUrl]);
    const [ bgGallery, setBgGallery ] = useState<SavedBackground[]>([]);
    const [ groupInvites, setGroupInvites ] = useState<GroupInviteRules>({ contacts: "message", others: "none" });
    const [ chatWelcome, setChatWelcome ] = useState<ChatWelcomeSettings>({ enabled: false, text: "" });
    const [ quickActions, setQuickActions ] = useState<QuickAction[]>([]);
    const [ showLinkPreview, setShowLinkPreview ] = useLocalStorage(LOCAL_KEYS.showLinkPreview, true);
    const [ twoAuth, setTwoAuth ] = useState<boolean | null>(null);
    const [ privateShow, setPrivate ] = useState<PrivateSettings>({ number: "", mail: "", profile: "all", habits: "", posts: "", plans: "nobody" });
    const [ profileShareToken, setProfileShareToken ] = useState<string | null>(null);
    const [ showFeedDaySummary, setShowFeedDaySummary ] = useLocalStorage<boolean>(LOCAL_KEYS.showFeedDaySummary, false);
    const [ showHabitGoals, setShowHabitGoals ] = useLocalStorage<boolean>(LOCAL_KEYS.showHabitGoals, true);
    const [ showArchived, setShowArchived ] = useState<boolean>(false);
    const [ showArchivedInAcc, setShowArchivedInAcc ] = useState<boolean>(false);
    const [ weekStart, setWeekStart ] = useState<string | null>(null);
    const [ tab, setTab ] = useState<string>('menu');
    const [ loadedSettingsFor, setLoadedSettingsFor ] = useState<string | null>(null);
    const settingsLoaded = !initialLoading && (!user.nick || loadedSettingsFor === user.nick);
    const bgEffectsReady = true;
    const applyComposition = useCallback((appearance: CompositionAppearance) => {
        const next = normalizeCompositionAppearance(appearance);
        if (/^#[0-9a-fA-F]{6}$/.test(next.customAccentHex))
            localStorage.setItem("customAccentHex", next.customAccentHex);
        if (/^#[0-9a-fA-F]{6}$/.test(next.customGradHex))
            localStorage.setItem("customGradHex", next.customGradHex);
        setTheme(next.theme);
        setAccent(next.accent);
        setGrad(next.grad);
        setDecor(next.decor);
        setBlur(next.blur);
        setLayout(next.layout);
        setShowMobileMenuOnStart(next.showMobileMenuOnStart);
        setStartupSideMenuTab(next.startupSideMenuTab);
        setBg(next.bg);
        setBgUrl(next.bgUrl);
        setBgEffects(next.bgEffects);
        setWallpaperStyle(next.wallpaperStyle);
        setContourPattern(next.contourPattern);
        setContourSize(next.contourSize);
        setArtPattern(next.artPattern);
        setArtSize(next.artSize);
        refreshPalette(next.accent, next.grad);
    }, [setTheme, setAccent, setGrad, setDecor, setBlur, setLayout,
        setShowMobileMenuOnStart, setStartupSideMenuTab, setBg, setBgUrl, setBgEffects,
        setWallpaperStyle, setContourPattern, setContourSize, setArtPattern, setArtSize]);

    useEffect(() => {
        if (initialLoading || !user.nick) return;
        try { writeCompositionBootstrap(user.nick, compositions); }
        catch (error) { console.warn("Could not cache compositions:", error); }
    }, [initialLoading, user.nick, compositions]);

    useEffect(() => {
        if (initialLoading || !user.nick) return;
        const tick = () => {
            const next = chooseComposition(compositions, new Date());
            if (!next) return;
            applyComposition(next.composition.appearance);
            setCompositions(next.store);
        };
        tick();
        if (compositions.mode !== "daily" && compositions.mode !== "weekly") return;
        const timer = window.setInterval(tick, 60000);
        window.addEventListener("focus", tick);
        document.addEventListener("visibilitychange", tick);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", tick);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [initialLoading, user.nick, compositions, setCompositions, applyComposition]);
    const reminderTimezoneSynced = useRef<string | null>(null);
    useEffect(() => {
        if (initialLoading || !settingsLoaded || !user.id) return;
        const zone = resolveTimeZone(timeZone);
        const key = `${user.id}:${zone}`;
        if (reminderTimezoneSynced.current === key) return;
        reminderTimezoneSynced.current = key;
        let mounted = true;
        // Reminders are scheduled on the server. Keep their IANA timezone in
        // sync with this device's choice without changing other reminder rules.
        void api.get("settings/reminders").then(async result => {
            if (!mounted || !result.data?.success || !result.data.preferences) return;
            const preferences = result.data.preferences;
            if (preferences.timezone === zone) return;
            await api.post("settings/reminders/preferences", { ...preferences, timezone: zone });
        }).catch(error => {
            if (mounted) {
                reminderTimezoneSynced.current = null;
                console.error("Не удалось синхронизировать часовой пояс напоминаний", error);
            }
        });
        return () => { mounted = false; };
    }, [initialLoading, settingsLoaded, user.id, timeZone]);



    useEffect(() => {
        void import("../ts/utils/wallpaperCache").then(({ configureWallpaperCache }) => {
            const selected = localStorage.getItem("settings_use_image_cache");
            return configureWallpaperCache(selected === null || selected === "true");
        });
    }, [useImageCache]);

    useEffect(() => {
        i18n.changeLanguage(lang);
        document.documentElement.lang = lang;
    }, [lang]);

    const refetchSettings = useCallback(async () => {
        try {
            const res = await api.get<SettingsResponse>(`settings`);

            if (res.data.success) {
                setOrderHabits(res.data.order ?? [ "everyday", "weekly", "sometimes" ]);
                setGroupInvites(res.data.group_invites ?? { contacts: "message", others: "none" });
                setChatWelcome(res.data.chat_welcome ?? { enabled: false, text: "" });
                setQuickActions(Array.isArray(res.data.quick_actions) ? res.data.quick_actions.slice(0, 3) : []);
                setPrivate(res.data.private ?? { number:"contacts",mail:"contacts",profile:"all",habits:"all",posts:"all",plans:"nobody" });
                setProfileShareToken(res.data.profile_share_token || null);
                setTwoAuth(res.data.twoAuth ?? false);
                setNote(res.data.all_note ?? true);
                setMessNote(res.data.new_mess_note ?? true);
                setMentionsNote(res.data.mentions_note ?? true);
                setShowArchived(res.data.show_archived ?? false);
                setShowArchivedInAcc(res.data.show_archived_in_acc ?? false);
                setWeekStart(res.data.week_start ?? null);
                setBgGallery(Array.isArray(res.data.bg_gallery) ? res.data.bg_gallery.slice(0, MAX_CUSTOM_BACKGROUNDS) : []);
            }
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 401) return;
            console.error("Ошибка загрузки настроек:", err);
        }
    }, [setMessNote, setNote]);

    useEffect(() => {
        if (initialLoading) return;

        if (!user.nick) return;

        const init = async () => {
            try {
                await refetchSettings();
            } finally {
                setLoadedSettingsFor(user.nick);
            }
        };

        init();
    }, [initialLoading, user.nick, refetchSettings]);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
        document.documentElement.setAttribute("data-accent", accent);
        document.documentElement.setAttribute("data-grad", grad);
        document.documentElement.setAttribute("data-decor", decor);
        applyCustomPalette(accent, grad);
    }, [isDark, accent, grad, decor]);

    useEffect(() => {
        document.documentElement.dataset.interfaceStyle = document.documentElement.dataset.atNative === "true" && interfaceStyle === "iphone"
            ? "iphone" : "aphrodite";
    }, [interfaceStyle]);

    return (
        <SettingsContext.Provider value={{
            orderHabits, setOrderHabits, tab, setTab, refetchSettings,
            theme, setTheme,
            accent, setAccent,
            grad, setGrad,
            blur, setBlur,
            layout, setLayout,
            startupPage, setStartupPage, showMobileMenuOnStart, setShowMobileMenuOnStart,
            startupSideMenuTab, setStartupSideMenuTab,
            sideMenuSwipe, setSideMenuSwipe,
            interfaceStyle, setInterfaceStyle,
            showRecentCommands, setShowRecentCommands,
            previewCompositionOnTap, setPreviewCompositionOnTap,
            highlightContextEdges, setHighlightContextEdges,
            bg, setBg,
            decor, setDecor,
            bgUrl, setBgUrl, bgGallery, setBgGallery, bgEffects, bgEffectsReady, setBgEffects, wallpaperStyle, setWallpaperStyle, contourPattern, setContourPattern, contourSize, setContourSize, artPattern, setArtPattern, artSize, setArtSize, lang, setLang, fontSize, setFontSize, dateFormat, setDateFormat, timeFormat, setTimeFormat, timeZone, setTimeZone,
            privateShow, setPrivate, profileShareToken, groupInvites, chatWelcome, setChatWelcome, quickActions, setQuickActions,
            twoAuth, setTwoAuth, showLinkPreview, setShowLinkPreview,
            autoLoadImages, setAutoLoadImages, autoPlayGif, setAutoPlayGif, useImageCache, setUseImageCache,
            note, setNote,
            messNote, setMessNote,
            mentionsNote, setMentionsNote,
            showFeedDaySummary, setShowFeedDaySummary,
            showHabitGoals, setShowHabitGoals,
            showArchived, setShowArchived,
            showArchivedInAcc, setShowArchivedInAcc,
            weekStart, setWeekStart,
            setEmote, emote, setMessdb, messdb,
            voiceSpeed, setVoiceSpeed, voicePauseOffscreen, setVoicePauseOffscreen, voicePreload, setVoicePreload, voiceAutoNext, setVoiceAutoNext,
            habitsNote, setHabitsNote, isDark,
            settingsLoaded,
            compositions, setCompositions, applyComposition
        }}>
            {children}
        </SettingsContext.Provider>
    );
};

export default SettingsContext;
