import { Outlet } from "@tanstack/react-router";
import Footer from "./Footer";
import Header from "./Header";

/**
 * Shared chrome for every public page: skip link, fixed header, main landmark
 * and footer. Used by the `_site` layout route and by the catch-all 404.
 */
export default function SiteLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col bg-obsidian text-ink">
            <a href="#main" className="skip-link">
                Skip to content
            </a>
            <Header />
            <main id="main" className="flex-1">
                {children ?? <Outlet />}
            </main>
            <Footer />
        </div>
    );
}