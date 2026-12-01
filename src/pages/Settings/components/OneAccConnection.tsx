import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../../components/ts/api";
import HighlightText from "../../../components/ts/HighlightText";

export default function OneAccConnection({ search }: { search: string }) {
    const { t } = useTranslation("settings");
    const [available, setAvailable] = useState(false);
    const [open, setOpen] = useState(false);
    const [grant, setGrant] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState("");
    const guard = useRef(false);

    useEffect(() => {
        let alive = true;
        void api.get("auth/oneacc/connect").then(response => {
            if (alive) {
                setAvailable(response.data?.enabled === true);
                setConnected(response.data?.linked === true);
            }
        }).catch(() => { /* An older backend has no connection route. */ });
        return () => { alive = false; };
    }, []);

    const reset = () => {
        setGrant("");
        setPassword("");
        setError("");
    };

    const connect = async () => {
        if (guard.current || !/^[A-Za-z0-9_-]{43}$/.test(grant.trim()) || !password) return;
        guard.current = true;
        setBusy(true);
        setError("");
        try {
            const response = await api.post("auth/oneacc/connect", {
                grant: grant.trim(),
                password,
                consent: true
            });
            if (response.data?.success !== true) throw new Error("connect");
            setConnected(true);
            setOpen(false);
            reset();
        } catch {
            setError(t("oneAcc.connectError"));
        } finally {
            setPassword("");
            setBusy(false);
            guard.current = false;
        }
    };

    if (!available) return null;
    return (
        <div className="settingInnerDiv">
            <div className="settingHeader">
                <HighlightText text={t("oneAcc.title")} search={search}/>
                {!connected && <button type="button" className="securityAction" disabled={busy}
                    onClick={() => { reset(); setOpen(value => !value); }}>
                    {open ? t("acc.cancel") : t("oneAcc.connect")}
                </button>}
            </div>
            <span className="settingHint">{connected ? t("oneAcc.connected") : t("oneAcc.hint")}</span>
            {open && !connected && <>
                <a className="securityAction" href="https://oneacc.vercel.app/#apps-at" target="_blank" rel="noopener noreferrer">
                    {t("oneAcc.open")}
                </a>
                <div className="settingsInputDiv">
                    <label className="settingsLabel" htmlFor="oneaccConnectionGrant">{t("oneAcc.grant")}</label>
                    <div className="settingInputInnerList">
                        <input id="oneaccConnectionGrant" className="extraInfoInput" type="text"
                            autoComplete="off" autoCapitalize="none" spellCheck={false}
                            maxLength={43} value={grant} disabled={busy}
                            onChange={event => setGrant(event.target.value.trim())}/>
                    </div>
                </div>
                <div className="settingsInputDiv">
                    <label className="settingsLabel" htmlFor="oneaccConnectionPassword">{t("oneAcc.password")}</label>
                    <div className="settingInputInnerList">
                        <input id="oneaccConnectionPassword" className="extraInfoInput" type="password"
                            autoComplete="current-password" value={password} disabled={busy}
                            onChange={event => setPassword(event.target.value)}/>
                    </div>
                </div>
                <span className="settingHint">{t("oneAcc.consent")}</span>
                {error && <span className="settingHint" role="alert">{error}</span>}
                <button type="button" className="safetyButt" disabled={busy || !password || !/^[A-Za-z0-9_-]{43}$/.test(grant)}
                    onClick={() => void connect()}>{t("oneAcc.confirm")}</button>
            </>}
        </div>
    );
}
