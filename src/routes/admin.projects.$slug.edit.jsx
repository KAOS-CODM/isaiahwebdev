import { createFileRoute } from "@tanstack/react-router";
import ProjectEditor from "@/components/admin/editors/ProjectEditor";

export const Route = createFileRoute("/admin/projects/$slug/edit")({
    ssr: false,
    head: () => ({
        meta: [{ title: "Edit project — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: EditProject,
});

function EditProject() {
    const { slug } = Route.useParams();
    return <ProjectEditor mode="edit" slug={slug} />;
}