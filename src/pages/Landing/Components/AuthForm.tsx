import QuickLogin from "./QuickLogin";
import { oneAccPresentationUrl } from "./oneAccPresentation";
import { Eye, EyeOff } from "lucide-react";
import { CheckSquareIcon, SquareIcon } from "@phosphor-icons/react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../components/hooks/AuthHook";
import { LoaderSmall } from "../../../components/ts/LoaderSmall";
import { useTranslation } from "react-i18next";
import { getCookiePreference, cookieConsentEvent, openCookiePreferences } from "../../../components/ts/utils/cookieConsent";
type Props = {
    active?: boolean;
    showPass: (value: "auth" | "reg" | "conf") => void;
    showedPass: {
        auth: boolean;
        reg: boolean;
        conf: boolean;
    };
    swipeForm: (targetForm: "auth" | "reg") => void;
    onQr: () => void;
};
export default function AuthForm({
    active = true,
    showPass,
    showedPass,
    swipeForm,
    onQr
}: Props) {
    const {
        auth,
        response,
        setResponse,
        loadingAuth
    } = useAuth();
    const { t } = useTranslation("sign");
    const [pass, setPass] = useState("");
    const [login, setLogin] = useState("");
    const [isRemember, setIsRemember] = useState(false);
    const [cookieChoice, setCookieChoice] = useState(getCookiePreference);
    useEffect(() => {
        const update = () => {
            const next = getCookiePreference();
            setCookieChoice(next);
            if (next !== "all") setIsRemember(false);
        };
        window.addEventListener(cookieConsentEvent, update);
        window.addEventListener("storage", update);
        return () => {
            window.removeEventListener(cookieConsentEvent, update);
            window.removeEventListener("storage", update);
        };
    }, []);
    const isAuthError = response.success === false && "form" in response && response.form === "auth";
    const field = isAuthError && "field" in response ? response.field : null;
    const error = isAuthError && "error" in response ? response.error : "";
    const wrongLogin = isAuthError && (field === "login" || field === "all");
    const wrongPass = isAuthError && (field === "pass" || field === "all");
    const clearError = () => {
        if (isAuthError) setResponse({
            success: null
        });
    };
    const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (loadingAuth) return;
        if (!login.trim()) {
            setResponse(
                {
                    success: false,
                    error: "Поле не может быть пустым",
                    field: "login",
                    form: "auth"
                }
            );
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.trim()) || login.trim().length > 254) {
            setResponse({
                success: false,
                error: t("auth.invalidEmail"),
                field: "login",
                form: "auth"
            });
            return;
        }
        if (!pass) {
            setResponse(
                {
                    success: false,
                    error: "Пароль не может быть пустым",
                    field: "pass",
                    form: "auth"
                }
            );
            return;
        }
        const remember = isRemember && getCookiePreference() === "all";
        if (remember) sessionStorage.setItem("at-trust-after-login", "1"); else sessionStorage.removeItem("at-trust-after-login");
        await auth({
            login: login.trim().toLowerCase(),
            pass,
            isRemember: remember
        });
    };

    return (
        <form
            className="landingForm landingFormAuth"
            onSubmit={handleAuth}
            noValidate
            inert={!active}
            aria-hidden={!active}
        >
            <div className="landingOneAccEntry">
                <a className="landingOneAccLink" href="https://oneacc.vercel.app/login?service=at" onClick={event => {
                    const root = document.documentElement;
                    const palette = getComputedStyle(root);
                    event.currentTarget.href = oneAccPresentationUrl(palette.getPropertyValue("--accent"), palette.getPropertyValue("--grad"), root.dataset.theme, palette.getPropertyValue("--inner_text"), palette.getPropertyValue("--accent_text"));
                }}>
                    <img src="/assets/oneacc-icon.svg" alt="" />
                    <span>{t("oneAcc.login")}</span>
                </a>
                <p>{t("oneAcc.transition")}</p>
            </div>
            <div className="landingLegacyHeading">{t("oneAcc.emailLogin")}</div>
            <div className="landingField">
                <label htmlFor="auth-login" className="landingLabel">
                    {t("auth.email")}
                </label>
                <input
                    id="auth-login"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    className={`landingInput ${wrongLogin ? "invalid" : ""}`}
                    placeholder={t("auth.email")}
                    aria-invalid={wrongLogin}
                    aria-describedby={wrongLogin ? "auth-login-error" : undefined}
                    required
                    value={login}
                    onChange={e => {
                        clearError();
                        setLogin(e.currentTarget.value);
                    }}
                />
                {wrongLogin && <span id="auth-login-error" className="inpExtraSpan invalid" role="alert">
                    {error}
                </span>}
            </div>
            <div className="landingField">
                <label htmlFor="auth-password" className="landingLabel">
                    {t("auth.password")}
                </label>
                <div className="passWrap">
                    <input
                        id="auth-password"
                        name="password"
                        type={showedPass.auth ? "text" : "password"}
                        autoComplete="current-password"
                        className={`landingInput landingInputPass ${wrongPass ? "invalid" : ""}`}
                        placeholder={t("auth.password")}
                        required
                        aria-invalid={wrongPass}
                        aria-describedby={wrongPass ? "auth-password-error" : undefined}
                        value={pass}
                        onChange={e => {
                            clearError();
                            setPass(e.currentTarget.value);
                        }}
                    />
                    <button
                        className="landingEyeButton"
                        type="button"
                        aria-label={showedPass.auth ? t("controls.hidePassword") : t("controls.showPassword")}
                        aria-pressed={showedPass.auth}
                        onPointerDown={e => e.preventDefault()}
                        onClick={() => showPass("auth")}
                    >
                        {showedPass.auth ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>
                </div>
                {wrongPass && <span id="auth-password-error" className="inpExtraSpan invalid" role="alert">
                    {error}
                </span>}
            </div>
            <label className="checkString">
                <input
                    className="landingNativeCheckbox"
                    type="checkbox"
                    checked={isRemember}
                    onChange={e => {
                        if (e.target.checked && cookieChoice !== "all") {
                            openCookiePreferences();
                            return;
                        }
                        setIsRemember(e.target.checked);
                    }}
                />
                {isRemember ? <CheckSquareIcon weight="fill" aria-hidden="true" /> : <SquareIcon aria-hidden="true" />}
                <span>
                    {t("auth.rememberMe")}{" · "}{t("quick.rememberHint")}
                </span>
            </label>
            <div className="landingButts">
                <button type="submit" className="greenButt" disabled={loadingAuth}>
                    {loadingAuth ? <LoaderSmall /> : t("auth.signIn")}
                </button>
            </div>
            <Link to="/reset-password" className="landingSwitchForm">
                {t("auth.forgotPassword")}
            </Link>
            <button
                type="button"
                className="landingSwitchForm"
                disabled={loadingAuth}
                onClick={() => {
                    clearError();
                    swipeForm("reg");
                }}
            >
                {t("auth.createAccount")}
            </button>
            <QuickLogin active={active} onQr={onQr} />
        </form>
    );
}
