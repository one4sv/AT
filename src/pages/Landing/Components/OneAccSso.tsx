import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../../components/ts/api";
import { oneAccPresentationUrl } from "./oneAccPresentation";

type Callback = { code: string; state: string };
export function parseAtCallback(hash: string): Callback | null {
    const p = new URLSearchParams(hash.replace(/^#/, ""));
    const code = p.get("at_sso"), state = p.get("state");
    if (p.getAll("at_sso").length !== 1 || p.getAll("state").length !== 1 || !code || !state ||
        !/^[A-Za-z0-9_-]{43}$/.test(code) || !/^[A-Za-z0-9_-]{43}$/.test(state)) return null;
    return { code, state };
}
// One in-memory redemption promise survives React StrictMode effect replay. No grant in storage.
const initialHash = typeof window === "undefined" ? "" : window.location.hash;
const isCallback = new URLSearchParams(initialHash.slice(1)).has("at_sso");
const callback = parseAtCallback(initialHash);
let redemption: Promise<void> | null = null;
export function useOneAccSso(refetchUser: () => Promise<void>, loadingUser: boolean, userId: string | null) {
    const [available, setAvailable] = useState<boolean | null>(null);
    const [busy, setBusy] = useState(isCallback);
    const [error, setError] = useState(false);
    const guard = useRef(false);
    useEffect(() => {
        let alive = true;
        void api.get("auth/oneacc/sso").then(r => {
            if (alive) setAvailable(r.data?.enabled === true);
        }).catch(() => { if (alive) setAvailable(false); });
        return () => { alive = false; };
    }, []);
    useEffect(() => {
        if (!isCallback || loadingUser) return;
        let alive = true;
        if (!redemption) {
            // Clear callback before any UI action; the server also requires the initiating browser cookie.
            window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
            redemption = (async () => {
                if (!callback || userId) throw Error("SSO");
                const r = await api.post("auth/oneacc/redeem", callback);
                if (r.data?.success !== true) throw Error("SSO");
                await refetchUser();
            })();
        }
        void redemption.then(() => { if (alive) setBusy(false); }).catch(() => {
            if (alive) { setBusy(false); setError(true); }
        });
        return () => { alive = false; };
    }, [loadingUser, refetchUser, userId]);
    const start = async (register = false) => {
        if (guard.current || busy || loadingUser || !available) return;
        guard.current = true;
        setBusy(true);
        setError(false);
        try {
            const r = await api.post("auth/oneacc/start", {});
            const { state, challenge } = r.data || {};
            if (r.data?.success !== true || typeof state !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(state) ||
                typeof challenge !== "string" || !/^[a-f0-9]{64}$/.test(challenge)) throw Error("SSO");
            const root = document.documentElement, colors = getComputedStyle(root);
            const url = new URL(oneAccPresentationUrl(colors.getPropertyValue("--accent"), colors.getPropertyValue("--grad"), root.dataset.theme, colors.getPropertyValue("--inner_text"), colors.getPropertyValue("--accent_text")));
            url.pathname = register ? "/register" : "/login";
            url.searchParams.set("state", state);
            url.searchParams.set("challenge", challenge);
            window.location.assign(url.href);
        } catch {
            guard.current = false;
            setBusy(false);
            setError(true);
        }
    };
    return { available, busy, error, start, callback: isCallback };
}
export function OneAccEntry({ sso }: { sso: ReturnType<typeof useOneAccSso> }) {
    const { t } = useTranslation("sign");
    return (
        <section className="landingForm landingOneAccOnly">
            <div className="landingOneAccBrand">
                <a href="https://oneacc.vercel.app/" target="_blank" rel="noopener noreferrer"><img src="/assets/oneacc-icon.svg" alt=""/>oneAcc</a>
                <span>· {t("oneAcc.signIn")}</span>
            </div>
            <p>{t("oneAcc.ssoHint")}</p>
            <button type="button" className="greenButt" disabled={sso.busy || !sso.available} onClick={() => void sso.start()}>{t("oneAcc.continue")}</button>
            <button type="button" className="landingSwitchForm" disabled={sso.busy || !sso.available} onClick={() => void sso.start(true)}>{t("auth.createAccount")}</button>
            {sso.error && <p className="inpExtraSpan invalid" role="alert">{t("oneAcc.ssoError")}</p>}
        </section>
    );
}
