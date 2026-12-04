import { createFileRoute } from "@tanstack/react-router";
import ServiceEditor from "@/components/admin/editors/ServiceEditor";

export const Route = createFileRoute("/admin/services/new")({
    ssr: false,
    head: () => ({
        meta: [{ title: "New service — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: () => <ServiceEditor mode="create" />,
});