import { createFileRoute } from "@tanstack/react-router";
import NotFoundPanel from "@/components/site/NotFoundPanel";

export const Route = createFileRoute("/_site/NotFound")({
    head: () => ({
        meta: [
            { title: "Page not found — Isaiah Yemi Adelowo" },
            {
                name: "description",
                content:
                    "This page doesn’t exist. Browse the published projects, services and contact pages instead.",
            },
            { name: "robots", content: "noindex, follow" },
        ],
    }),
    component: () => <NotFoundPanel />,
});