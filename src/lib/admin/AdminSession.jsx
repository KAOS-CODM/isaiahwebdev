import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { adminApi } from "./api";

const AdminSessionContext = createContext(null);

const ANONYMOUS = { status: "anonymous", username: "", setupRequired: false, error: "" };

/**
 * Owns the admin session state. The session itself lives in the backend's
 * HttpOnly cookie — this only tracks whether the current visitor has one.
 */
export function AdminSessionProvider({ children, enabled = true }) {
    const [state, setState] = useState({
        status: "loading",
        username: "",
        setupRequired: false,
        error: "",
    });

    const refresh = useCallback(async () => {
        setState((current) => ({ ...current, status: "loading", error: "" }));
        try {
            const bootstrap = await adminApi.bootstrapStatus();
            if (bootstrap && bootstrap.setupRequired) {
                setState({ ...ANONYMOUS, setupRequired: true });
                return;
            }
            try {
                const session = await adminApi.session();
                setState({
                    status: "authenticated",
                    username: (session && session.username) || "",
                    setupRequired: false,
                    error: "",
                });
            } catch (error) {
                if (error && error.status === 401) {
                    setState(ANONYMOUS);
                    return;
                }
                throw error;
            }
        } catch (error) {
            setState({
                ...ANONYMOUS,
                status: "error",
                error: (error && error.message) || "Unable to reach the admin service.",
            });
        }
    }, []);

    useEffect(() => {
        if (enabled) refresh();
    }, [enabled, refresh]);

    const login = useCallback(async (username, password) => {
        const result = await adminApi.login(username, password);
        setState({
            status: "authenticated",
            username: (result && result.username) || username,
            setupRequired: false,
            error: "",
        });
    }, []);

    const setup = useCallback(async (username, password) => {
        const result = await adminApi.setup(username, password);
        setState({
            status: "authenticated",
            username: (result && result.username) || username,
            setupRequired: false,
            error: "",
        });
    }, []);

    const logout = useCallback(async () => {
        try {
            await adminApi.logout();
        } catch {
            // The cookie may already be gone; the UI still returns to the login page.
        }
        setState(ANONYMOUS);
    }, []);

    /** Called when any admin request returns 401. */
    const expire = useCallback(() => setState(ANONYMOUS), []);

    const value = useMemo(
        () => ({ ...state, login, setup, logout, refresh, expire }),
        [state, login, setup, logout, refresh, expire]
    );

    return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSession() {
    const context = useContext(AdminSessionContext);
    if (!context) throw new Error("useAdminSession must be used inside AdminSessionProvider");
    return context;
}