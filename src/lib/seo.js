/**
 * Per-page metadata helpers: canonical URL, Open Graph, Twitter card and
 * optional JSON-LD, all built from real content.
 */

import { SITE_URL } from "@/config";
import { images } from "@/data/portfolio";

export function canonicalUrl(path = "/") {
    const clean = String(path).replace(/^\/+|\/+$/g, "");
    return clean ? `${SITE_URL}/${clean}` : `${SITE_URL}/`;
}

export function pageMeta({
    title,
    description,
    path = "/",
    image = images.social,
    type = "website",
    robots = "index, follow",
    jsonLd = null,
}) {
    const url = canonicalUrl(path);

    return {
        meta: [
            { title },
            { name: "description", content: description },
            { name: "robots", content: robots },
            { property: "og:type", content: type },
            { property: "og:site_name", content: "Isaiah Yemi Adelowo" },
            { property: "og:title", content: title },
            { property: "og:description", content: description },
            { property: "og:url", content: url },
            { property: "og:image", content: image },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: title },
            { name: "twitter:description", content: description },
            { name: "twitter:image", content: image },
            { name: "twitter:creator", content: "@De_Ice1" },
        ],
        links: [{ rel: "canonical", href: url }],
        scripts: jsonLd
            ? [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }]
            : [],
    };
}

export const PERSON = {
    "@type": "Person",
    name: "Isaiah Yemi Adelowo",
    url: SITE_URL,
    jobTitle: "Frontend Web Developer",
};