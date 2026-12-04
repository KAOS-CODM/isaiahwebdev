import { createFileRoute, redirect } from "@tanstack/react-router";
import NotFoundPanel from "@/components/site/NotFoundPanel";
import SiteLayout from "@/components/site/SiteLayout";

const HTML_REDIRECTS = {
  "index.html": "/",
  "about.html": "/about",
  "projects.html": "/projects",
  "certificates.html": "/certificates",
  "contact.html": "/contact",
  "resume.html": "/resume",
  "services.html": "/services",
  "admin.html": "/admin",
  "404.html": "/404",
};

export const Route = createFileRoute("/$")({
  beforeLoad: ({ params, search }) => {
    const splat = String(params._splat || "").replace(/^\/+/, "");
    const target = HTML_REDIRECTS[splat];
    if (target) {
      throw redirect({ to: target, statusCode: 301 });
    }
    if (splat === "project.html") {
      const slug = typeof search?.slug === "string" ? search.slug.trim() : "";
      throw redirect(slug ? { to: "/projects/$slug", params: { slug }, statusCode: 301 } : { to: "/projects", statusCode: 301 });
    }
    if (splat === "service.html") {
      const slug = typeof search?.slug === "string" ? search.slug.trim() : "";
      throw redirect(slug ? { to: "/services/$slug", params: { slug }, statusCode: 301 } : { to: "/services", statusCode: 301 });
    }
  },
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
  component: CatchAll,
});

function CatchAll() {
    return (
        <SiteLayout>
            <NotFoundPanel />
        </SiteLayout>
    );
}