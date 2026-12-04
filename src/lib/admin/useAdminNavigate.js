import { useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { allowNextNavigation } from "./navigationGuard";

/** Navigates without tripping the unsaved-changes blocker. */
export function useAdminNavigate() {
    const navigate = useNavigate();
    return useCallback(
        (options) => {
            allowNextNavigation();
            return navigate(options);
        },
        [navigate]
    );
}