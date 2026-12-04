import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { listCertificates } from "@/api/content";
import CertificateCard from "@/components/site/CertificateCard";
import ContactCTA from "@/components/site/ContactCTA";
import DataUnavailable from "@/components/site/DataUnavailable";
import PageHeader from "@/components/site/PageHeader";
import Reveal from "@/components/site/Reveal";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/certificates")({
    loader: async () => {
        try {
            return { items: await listCertificates(), error: null };
        } catch (error) {
            return { items: [], error: error?.message ?? "unavailable" };
        }
    },
    head: () =>
        pageMeta({
            title: "Certificates — Isaiah Yemi Adelowo",
            description:
                "Published professional certificates and credentials, with the issuing organisation, date, description and a verification link where the issuer provides one.",
            path: "/certificates",
        }),
    component: CertificatesPage,
});

function CertificatesPage() {
    const { items, error } = Route.useLoaderData();
    const router = useRouter();

    return (
        <>
            <PageHeader
                index="05"
                label="Certificates"
                title="Credentials, with the proof attached."
                lead="Each entry carries the certificate, who issued it, when it was obtained and a verification link where the issuer provides one."
            />

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x">
                    {error ? (
                        <DataUnavailable
                            title="Certificates aren’t loading right now."
                            description="The portfolio content service didn’t respond. Nothing is substituted for published credentials — try again in a moment."
                            onRetry={() => router.invalidate()}
                        />
                    ) : items.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line bg-surface/30 p-10 text-center text-sm leading-relaxed text-ink-soft">
                            No certificates have been published yet.
                        </p>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {items.map((certificate, index) => (
                                <Reveal key={certificate.slug} delay={(index % 3) * 60} className="h-full">
                                    <CertificateCard certificate={certificate} />
                                </Reveal>
                            ))}
                        </div>
                    )}

                    <p className="mt-10 border-t border-line pt-6 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-soft/60">
                        Certificates are published through the content API — name, issuer, dates, credential ID,
                        image and verification link.{" "}
                        <Link to="/contact" className="text-gold transition-colors hover:text-amber">
                            Ask about verification
                        </Link>
                        .
                    </p>
                </div>
            </section>

            <ContactCTA />
        </>
    );
}