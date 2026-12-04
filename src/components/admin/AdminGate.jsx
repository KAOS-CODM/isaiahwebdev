import { Navigate } from "@tanstack/react-router";
import { useAdminSession } from "@/lib/admin/AdminSession";
import { ErrorState, Spinner } from "./feedback";

/** Blocks every authenticated admin page until a valid session is confirmed. */
export default function AdminGate({ children }) {
    const { status, error, refresh } = useAdminSession();

    if (status === "loading") {
        return (
            <div className="grid min-h-screen place-items-center bg-obsidian px-4">
                <Spinner label="Checking your session…" />
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="grid min-h-screen place-items-center bg-obsidian px-4">
                <div className="w-full max-w-md">
                    <ErrorState title="The admin service is unreachable" message={error} onRetry={refresh} />
                </div>
            </div>
        );
    }

    if (status !== "authenticated") {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
}