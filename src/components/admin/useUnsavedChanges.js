import { useBlocker } from "@tanstack/react-router";
import { navigationAllowed } from "@/lib/admin/navigationGuard";

/**
 * Warns before unsaved editor content is discarded — both for in-app
 * navigation and for a reload or tab close.
 */
export function useUnsavedChanges(dirty) {
    useBlocker({
        shouldBlockFn: () => {
            if (!dirty || navigationAllowed()) return false;
            if (typeof window === "undefined") return false;
            return !window.confirm("This record has unsaved changes. Leave without saving?");
        },
        enableBeforeUnload: true,
    });
}