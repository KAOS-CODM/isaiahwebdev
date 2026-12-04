import { createFileRoute } from "@tanstack/react-router";
import CertificateEditor from "@/components/admin/editors/CertificateEditor";

export const Route = createFileRoute("/admin/certificates/$slug/edit")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Edit certificate — Admin" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: EditCertificate,
});

function EditCertificate() {
  const { slug } = Route.useParams();
  return <CertificateEditor mode="edit" slug={slug} />;
}