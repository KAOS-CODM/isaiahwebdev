import { createFileRoute } from "@tanstack/react-router";
import CertificatesList from "@/components/admin/lists/CertificatesList";

export const Route = createFileRoute("/admin/certificates/")({
    ssr: false,
    head: () => ({
        meta: [{ title: "Certificates — Admin" }, { name: "robots", content: "noindex, nofollow" }],
    }),
    component: CertificatesList,
});