import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { type ReactNode } from "react";
import axios, { isAxiosError } from "axios";
import { useNote } from "../hooks/NoteHook";
import { api } from "../ts/api";
import { useTranslation } from "react-i18next";
export interface User {
    id: string | null;
    oneacc_managed?: boolean;
    nick: string | null;
    mail: string | null;
    username: string | null;
    bio: string | null;
    avatar_url: string | null;
    last_online: string | null;
    is_online?: boolean;
    can_view_presence?: boolean;
    reg_date: Date | null;
    sex: string | null;
    date_of_birth: string | null;
}
interface UserResponse {
    success: boolean;
    id?: string;
    oneacc_managed?: boolean;
    nick?: string;
    mail?: string;
    username?: string;
    bio?: string;
    avatar_url?: string;
    last_online: string;
    error?: string;
    cookie?: boolean;
    reg_date?: Date;
    sex?: string;
    date_of_birth?: string;
}
export interface UserContextType {
    user: User;
    loadingUser: boolean;
    initialLoading: boolean;
    isAuthenticated: boolean;
    refetchUser: () => Promise<void>;
    logOut: () => Promise<void>;
}
const UserContext = createContext<UserContextType | null>(null);
export const UserProvider = ({
    children
}: {
    children: ReactNode;
}) => {
    const { t } = useTranslation("common");
    const { showNotification } = useNote();
    const [user, setUser] = useState<User>(
        {
            nick: null,
            mail: null,
            username: null,
            id: null,
            bio: null,
            avatar_url: null,
            last_online: null,
            reg_date: null,
            sex: null,
            date_of_birth: null
        }
    );
    const [loadingUser, setLoadingUser] = useState(true);
    const [initialLoading, setInitialLoading] = useState(true);
    const isAuthenticated = !!user.nick;
    const refetchUser = useCallback(
        async () => {
            if (initialLoading) setLoadingUser(true);
            try {
                const res = await api.get<UserResponse>(`user`);
                if (res.data.success) {
                    setUser(
                        {
                            nick: res.data.nick ?? null,
                            mail: res.data.mail ?? null,
                            username: res.data.username ?? null,
                            bio: res.data.bio ?? null,
                            id: res.data.id ?? null,
                            oneacc_managed: res.data.oneacc_managed === true,
                            avatar_url: res.data.avatar_url ?? null,
                            last_online: res.data.last_online ?? null,
                            reg_date: res.data.reg_date ?? null,
                            sex: res.data.sex ?? null,
                            date_of_birth: res.data.date_of_birth ?? null
                        }
                    );
                } else {
                    setUser(
                        {
                            nick: null,
                            mail: null,
                            username: null,
                            id: null,
                            bio: null,
                            avatar_url: null,
                            last_online: null,
                            reg_date: null,
                            sex: null,
                            date_of_birth: null
                        }
                    );
                    if (!res.data.cookie) {
                        showNotification("error", res.data.error || "Ошибка авторизации");
                    }
                }
            } catch (err) {
                setUser(
                    {
                        nick: null,
                        mail: null,
                        username: null,
                        id: null,
                        bio: null,
                        avatar_url: null,
                        last_online: null,
                        reg_date: null,
                        sex: null,
                        date_of_birth: null
                    }
                );
                if (axios.isAxiosError(err)) {
                    if (err.response?.status !== 401 && err.response?.status !== 403) {
                        showNotification("error", err.response?.data?.error || "Ошибка авторизации");
                    }
                }
            } finally {
                setLoadingUser(false);
                setInitialLoading(false);
            }
        },
        [initialLoading, showNotification]
    );

    useEffect(
        () => {
            if (initialLoading) refetchUser();
        },
        [initialLoading, refetchUser, user.nick]
    );

    const lastRenewal = useRef({ userId: user.id, stamp: 0 });
    useEffect(() => {
        if (!user.id || !user.oneacc_managed) return;
        if (lastRenewal.current.userId !== user.id) lastRenewal.current = { userId: user.id, stamp: 0 };
        let busy = false;
        const activity = async () => {
            if (busy || document.visibilityState !== "visible" || Date.now() - lastRenewal.current.stamp < 15 * 60000) return;
            lastRenewal.current.stamp = Date.now();
            busy = true;
            try { await api.post("auth/oneacc/renew", {}); }
            catch (err) {
                if (axios.isAxiosError(err) && err.response?.status === 401) await refetchUser();
            } finally { busy = false; }
        };
        void activity();
        window.addEventListener("pointerdown", activity, { passive: true });
        window.addEventListener("keydown", activity);
        document.addEventListener("visibilitychange", activity);
        return () => {
            window.removeEventListener("pointerdown", activity);
            window.removeEventListener("keydown", activity);
            document.removeEventListener("visibilitychange", activity);
        };
    }, [user.id, user.oneacc_managed, refetchUser]);

    const logOut = async () => {
        try {
            const res = await api.get(`logout`);
            if (res.data.success) {
                refetchUser();
            } else {
                showNotification("error", t("sideMenu.logOutError"));
            }
        } catch (error: unknown) {
            if (isAxiosError(error)) {
                showNotification("error", error.response?.data?.messages || t("sideMenu.logOutError"));
            } else {
                showNotification("error", t("sideMenu.logOutErrorGeneric"));
            }
        }
    };

    return (
        <UserContext.Provider
            value={{
                isAuthenticated,
                user,
                loadingUser,
                initialLoading,
                refetchUser,
                logOut
            }}
        >
            {children}
        </UserContext.Provider>
    );
};
export default UserContext;
