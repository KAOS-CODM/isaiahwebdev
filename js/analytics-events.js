/**
 * analytics-events.js
 * Small, DOM-free helpers for Service analytics.
 *
 * Service interactions have dedicated events. The generic outbound/contact
 * handlers in analytics.js check `data-analytics-suppress` and do not send a
 * second, less specific event for those same clicks. Only non-identifying
 * content identifiers are ever passed to analytics.
 */

export const ANALYTICS_SUPPRESS_ATTRIBUTE = 'data-analytics-suppress';

export const SERVICE_EVENTS = Object.freeze({
  view: 'view_service',
  listingClick: 'service_listing_click',
  contactClick: 'service_contact_click',
});

/** Parse a space/comma separated suppression list. */
export function parseSuppressedEvents(value) {
  return new Set(
    String(value || '')
      .toLowerCase()
      .split(/[\s,]+/)
      .map((token) => token.trim())
      .filter(Boolean)
  );
}

/** Whether a generic GA event should be skipped for this element. */
export function shouldSuppressGenericEvent(value, eventName) {
  return parseSuppressedEvents(value).has(String(eventName || '').toLowerCase());
}

/** Build the suppression attribute value for listing/contact links. */
export function suppressionValue(events = []) {
  return events.join(' ');
}

export function serviceViewParams(service) {
  return {
    service_slug: String((service && service.slug) || '').slice(0, 100),
    service_category: String((service && service.category) || '').slice(0, 100),
    source: 'service_detail',
  };
}

export function serviceListingParams(service, listing) {
  return {
    service_slug: String((service && service.slug) || '').slice(0, 100),
    listing_id: String((listing && listing.id) || '').slice(0, 80),
    platform: String((listing && listing.platform) || 'Other').slice(0, 40),
    preferred: listing && listing.preferred === true ? 'yes' : 'no',
    source: 'service_detail',
  };
}

export function serviceContactParams(service) {
  return {
    service_slug: String((service && service.slug) || '').slice(0, 100),
    source: 'service_detail_contact',
  };
}
