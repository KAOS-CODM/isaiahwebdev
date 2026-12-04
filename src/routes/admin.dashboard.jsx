import { createFileRoute } from "@tanstack/react-router";
import DashboardOverview from "@/components/admin/DashboardOverview";

export const Route = createFileRoute("/admin/dashboard")({
    ssr: false,
    head: () => ({
        meta: [{ title: "Dashboard — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: DashboardOverview,
});