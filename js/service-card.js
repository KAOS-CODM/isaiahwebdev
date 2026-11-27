/**
 * service-card.js
 * Pure markup renderer for a published Service card.
 *
 * No DOM access here so it can be unit-tested directly. Records are expected
 * to have been published-filtered and normalized by js/services-schema.js.
 */

import { escapeHtml, servicePagePath } from './services-schema.js';

function platformBadges(listings) {
  if (!Array.isArray(listings) || listings.length === 0) return '';
  const names = [...new Set(listings.map((item) => item && item.platform).filter(Boolean))];
  if (names.length === 0) return '';
  return `
                    <div class="service-card__platforms">
                        ${names
                          .map(
                            (name) =>
                              `<span class="service-card__platform">${escapeHtml(name)}</span>`
                          )
                          .join('')}
                    </div>`;
}

/** Render one published Service as a listing card. */
export function renderServiceCard(service) {
  const record = service || {};
  const href = servicePagePath(record.slug);
  const title = escapeHtml(record.title || 'Untitled service');
  const description = escapeHtml(record.shortDescription || record.description || '');
  const category = escapeHtml(record.category || '');
  const image = record.image && record.image.src ? record.image.src : '';
  const alt = escapeHtml(
    (record.image && record.image.alt) || `${record.title || 'Service'} cover image`
  );

  return `
        <article class="service-card bg-card-bg border border-[rgba(255,0,60,0.15)] rounded-2xl overflow-hidden transition-all duration-300 backdrop-blur-[10px] text-center hover:-translate-y-1 hover:border-neon-red hover:shadow-[0_15px_30px_rgba(255,0,60,0.2)] hover:bg-white/10">
            <a href="${escapeHtml(href)}" class="block" aria-label="View details for ${title}">
                ${
                  image
                    ? `<div class="overflow-hidden">
                    <img src="${escapeHtml(image)}" alt="${alt}" class="w-full h-auto shadow-[0_5px_15px_rgba(0,0,0,0.1)] transition-smooth duration-300 hover:scale-105 hover:shadow-[0_10px_20px_rgba(0,0,0,0.2)]" loading="lazy">
                </div>`
                    : ''
                }
                <div class="p-[clamp(12px,2vw,20px)]">
                    ${
                      category
                        ? `<span class="inline-block mb-2 px-2 py-[2px] rounded-full border border-[rgba(255,0,60,0.35)] text-neon-red text-[0.7rem] uppercase tracking-wide">${category}</span>`
                        : ''
                    }
                    <h3 class="text-text-light font-orbitron text-[clamp(1rem,2.5vw,1.3rem)] mb-1">${title}</h3>
                    ${description ? `<p class="text-text-dim text-[0.9rem] mb-3">${description}</p>` : ''}
                    ${platformBadges(record.listings)}
                    <span class="inline-flex items-center gap-1 text-neon-red text-[0.8rem] font-medium transition-all duration-300 hover:gap-2">
                        View Service <i class="fas fa-arrow-right" style="font-size:0.7rem;"></i>
                    </span>
                </div>
            </a>
        </article>`;
}

/** Render a list of cards. Callers pass published services only. */
export function renderServiceCards(services) {
  return (Array.isArray(services) ? services : []).map(renderServiceCard).join('');
}
