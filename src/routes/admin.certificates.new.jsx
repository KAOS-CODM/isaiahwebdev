import { createFileRoute } from "@tanstack/react-router";
import CertificateEditor from "@/components/admin/editors/CertificateEditor";

export const Route = createFileRoute("/admin/certificates/new")({
  ssr: false,
  head: () => ({
    meta: [{ title: "New certificate — Admin" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: () => <CertificateEditor mode="create" />,
});