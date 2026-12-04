import { useEffect } from "react";
import { HeadContent, Outlet, Scripts, createRootRoute, useLocation } from "@tanstack/react-router";
import { AdminSessionProvider } from "@/lib/admin/AdminSession";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import appCss from "@/index.css?url";

const GA_MEASUREMENT_ID = "G-LF7NQ6SE9X";

const FAVICON =
    "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2064%2064'%3E%3Crect%20width='64'%20height='64'%20rx='14'%20fill='%23080808'/%3E%3Crect%20x='1'%20y='1'%20width='62'%20height='62'%20rx='13'%20fill='none'%20stroke='%23f5b942'%20stroke-opacity='0.35'/%3E%3Ctext%20x='32'%20y='43'%20font-family='Helvetica%2CArial%2Csans-serif'%20font-size='26'%20font-weight='700'%20fill='%23f5b942'%20text-anchor='middle'%3EIY%3C/text%3E%3C/svg%3E";

const PERSON_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Isaiah Yemi Adelowo",
    jobTitle: "Frontend Web Developer",
    email: "c2162677@gmail.com",
    address: {
        "@type": "PostalAddress",
        addressLocality: "Abuja",
        addressCountry: "NG",
    },
    sameAs: ["https://github.com/KAOS-CODM", "https://x.com/De_Ice1"],
};

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            { name: "viewport", content: "width=device-width, initial-scale=1" },
            { name: "author", content: "Isaiah Yemi Adelowo" },
            { name: "theme-color", content: "#080808" },
            { name: "color-scheme", content: "dark" },
        ],
        links: [
            { rel: "stylesheet", href: appCss },
            { rel: "preconnect", href: "https://fonts.googleapis.com" },
            { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
            {
                rel: "stylesheet",
                href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Inter+Tight:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
            },
            { rel: "icon", type: "image/svg+xml", href: FAVICON },
        ],
        scripts: [
            {
                src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
                async: true,
            },
            {
                children: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });`,
            },
            {
                type: "application/ld+json",
                children: JSON.stringify(PERSON_SCHEMA),
            },
        ],
    }),
    errorComponent: DefaultCatchBoundary,
    notFoundComponent: () => <NotFound />,
    shellComponent: RootDocument,
    component: RootComponent,
});

function AnalyticsPageView() {
    const location = useLocation();

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.gtag !== "function") return;
        const pagePath = location.href;
        window.gtag("event", "page_view", {
            page_path: pagePath,
            page_location: window.location.href,
            page_title: document.title,
        });
    }, [location.href]);

    return null;
}

function RootComponent() {
    const { pathname } = useLocation();
    const adminRoute = pathname.startsWith("/admin");

    return (
        <AdminSessionProvider enabled={adminRoute}>
            <AnalyticsPageView />
            <Outlet />
            <Toaster />
        </AdminSessionProvider>
    );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
    return (
        <html lang="en" className="dark">
            <head>
                <HeadContent />
            </head>
            <body data-react-root="true">
                {children}
                <Scripts />
            </body>
        </html>
    );
}