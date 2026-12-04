import { createFileRoute } from "@tanstack/react-router";
import ProjectEditor from "@/components/admin/editors/ProjectEditor";

export const Route = createFileRoute("/admin/projects/new")({
    ssr: false,
    head: () => ({
        meta: [{ title: "New project — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: () => <ProjectEditor mode="create" />,
});