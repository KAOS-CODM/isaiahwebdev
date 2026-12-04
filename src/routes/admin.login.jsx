import { createFileRoute } from "@tanstack/react-router";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const Route = createFileRoute("/admin/login")({
    ssr: false,
    head: () => ({
        meta: [
            { title: "Admin sign in — Isaiah Yemi Adelowo" },
            { name: "robots", content: "noindex, nofollow" },
        ],
    }),
    component: AdminLoginForm,
});