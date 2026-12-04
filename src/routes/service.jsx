import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/service")({
  beforeLoad: ({ search }) => {
    const slug = typeof search?.slug === "string" ? search.slug.trim() : "";
    if (slug) {
      throw redirect({ to: "/services/$slug", params: { slug }, statusCode: 301 });
    }
    throw redirect({ to: "/services", statusCode: 301 });
  },
  component: () => null,
});
