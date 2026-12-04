import { createFileRoute } from "@tanstack/react-router";
import ServicesList from "@/components/admin/lists/ServicesList";

export const Route = createFileRoute("/admin/services/")({
    ssr: false,
    head: () => ({
        meta: [{ title: "Services — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: ServicesList,
});