import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { getService, listServices } from "@/api/content";
import { Image } from "@/components/ui/image";
import ContactCTA from "@/components/site/ContactCTA";
import DataUnavailable from "@/components/site/DataUnavailable";
import PageHeader from "@/components/site/PageHeader";
import Reveal from "@/components/site/Reveal";
import SectionLabel from "@/components/site/SectionLabel";
import ServiceCard from "@/components/site/ServiceCard";
import ServiceSections from "@/components/site/ServiceSections";
import { profile } from "@/data/portfolio";
import { canonicalUrl, pageMeta, PERSON } from "@/lib/seo";

export const Route = createFileRoute("/_site/services/$slug")({
  loader: async ({ params }) => {
    let service;
    try {
      service = await getService(params.slug);
    } catch (error) {
      return { error: error?.message ?? "unavailable", service: null, related: [] };
    }

    if (!service) throw notFound();

    let related = [];
    try {
      const all = await listServices();
      related = [
        ...all.filter((item) => item.slug !== service.slug && item.category === service.category),
        ...all.filter((item) => item.slug !== service.slug && item.category !== service.category),
      ].slice(0, 3);
    } catch {
      related = [];
    }

    return { error: null, service, related };
  },
  head: ({ loaderData }) => {
    const service = loaderData?.service;
    if (!service) {
      return pageMeta({
        title: "Services — Isaiah Yemi Adelowo",
        description: "Published services from Isaiah Yemi Adelowo.",
        path: "/services",
      });
    }

    const title = service.seo.title || `${service.title} — Isaiah Yemi Adelowo`;
    const description =
      service.seo.description || service.description || `${service.title} service details.`;

    return pageMeta({
      title,
      description,
      path: `/services/${service.slug}`,
      image: service.seo.image || service.image || undefined,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: service.title,
        description,
        serviceType: service.category,
        url: canonicalUrl(`/services/${service.slug}`),
        provider: PERSON,
        ...(service.technologies.length ? { keywords: service.technologies.join(", ") } : {}),
      },
    });
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { error, service, related } = Route.useLoaderData();
  const router = useRouter();

  if (error || !service) {
    return (
      <section className="py-[clamp(4rem,10vh,7rem)]">
        <div className="container-x">
          <DataUnavailable
            title="This service isn’t loading right now."
            description="The portfolio content service didn’t respond. Nothing is substituted for published content — try again in a moment."
            onRetry={() => router.invalidate()}
          />
          <div className="mt-8 text-center">
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All services
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Services", to: "/services" },
          { label: service.title },
        ]}
        index={service.index}
        label="Service"
        title={service.title}
        lead={service.description}
        actions={
          <>
            <Link
              to="/contact"
              className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
            >
              Enquire about this
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All services
            </Link>
          </>
        }
      />

      <section className="py-[clamp(3rem,7vh,5rem)]">
        <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
            {service.tagline && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                  In short
                </p>
                <p className="mt-2 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-gold">
                  {service.tagline}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-line bg-surface/40 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                Availability
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                {profile.availability}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Tell me what you need and I&rsquo;ll say what it involves, what it costs and how long
                it takes.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
              >
                Start an enquiry
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {service.listings.length > 0 && (
              <div className="border-t border-line pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                  Book through
                </p>
                <ul className="mt-3 space-y-2">
                  {service.listings.map((listing) => (
                    <li key={listing.id || listing.url}>
                      <a
                        href={listing.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-sm text-gold transition-colors hover:text-amber"
                      >
                        {listing.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.image && (
              <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <Image
                  src={service.image}
                  alt={service.alt || service.title}
                  className="kb-4 aspect-[4/3] w-full object-cover object-top"
                />
              </div>
            )}
          </aside>

          <div>
            <ServiceSections
              sections={service.sections}
              technologies={service.technologies}
              deliverables={service.deliverables}
            />

            {service.sections.length === 0 && (
              <p className="rounded-xl border border-dashed border-line bg-surface/30 p-6 text-sm leading-relaxed text-ink-soft">
                The detailed sections for this service haven’t been published yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section
          aria-labelledby="related-services"
          className="border-t border-line py-[clamp(3rem,7vh,5rem)]"
        >
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <SectionLabel index="02">Related</SectionLabel>
                <h2
                  id="related-services"
                  className="font-display text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                >
                  Services that pair with this.
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
              >
                All services
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.slug} delay={index * 60} className="h-full">
                  <ServiceCard service={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ContactCTA />
    </>
  );
}