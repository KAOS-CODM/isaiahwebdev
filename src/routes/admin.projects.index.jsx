import { createFileRoute } from "@tanstack/react-router";
import ProjectsList from "@/components/admin/lists/ProjectsList";

export const Route = createFileRoute("/admin/projects/")({
    ssr: false,
    head: () => ({
        meta: [{ title: "Projects — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: ProjectsList,
});