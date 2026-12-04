import { createFileRoute } from "@tanstack/react-router";
import ServiceEditor from "@/components/admin/editors/ServiceEditor";

export const Route = createFileRoute("/admin/services/$slug/edit")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Edit service — Admin" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: EditService,
});

function EditService() {
  const { slug } = Route.useParams();
  return <ServiceEditor mode="edit" slug={slug} />;
}