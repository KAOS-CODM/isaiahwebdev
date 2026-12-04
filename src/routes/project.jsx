import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/project")({
  beforeLoad: ({ search }) => {
    const slug = typeof search?.slug === "string" ? search.slug.trim() : "";
    if (slug) {
      throw redirect({ to: "/projects/$slug", params: { slug }, statusCode: 301 });
    }
    throw redirect({ to: "/projects", statusCode: 301 });
  },
  component: () => null,
});
