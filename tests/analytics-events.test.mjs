import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ANALYTICS_SUPPRESS_ATTRIBUTE,
  SERVICE_EVENTS,
  parseSuppressedEvents,
  serviceContactParams,
  serviceListingParams,
  serviceViewParams,
  shouldSuppressGenericEvent,
  suppressionValue,
} from '../js/analytics-events.js';

const service = {
  slug: 'web-development',
  category: 'Web development',
};

const listing = {
  id: 'listing-a',
  platform: 'Freelancer',
  preferred: true,
};

test('suppression values parse case-insensitively from spaces or commas', () => {
  assert.deepEqual([...parseSuppressedEvents('outbound_click, contact_click')], [
    'outbound_click',
    'contact_click',
  ]);
  assert.equal(shouldSuppressGenericEvent('OUTBOUND_CLICK', 'outbound_click'), true);
  assert.equal(shouldSuppressGenericEvent('contact_click', 'outbound_click'), false);
  assert.equal(suppressionValue(['outbound_click', 'contact_click']), 'outbound_click contact_click');
  assert.equal(ANALYTICS_SUPPRESS_ATTRIBUTE, 'data-analytics-suppress');
});

test('service events use dedicated names and non-identifying parameters', () => {
  assert.equal(SERVICE_EVENTS.view, 'view_service');
  assert.equal(SERVICE_EVENTS.listingClick, 'service_listing_click');
  assert.equal(SERVICE_EVENTS.contactClick, 'service_contact_click');

  assert.deepEqual(serviceViewParams(service), {
    service_slug: 'web-development',
    service_category: 'Web development',
    source: 'service_detail',
  });
  assert.deepEqual(serviceListingParams(service, listing), {
    service_slug: 'web-development',
    listing_id: 'listing-a',
    platform: 'Freelancer',
    preferred: 'yes',
    source: 'service_detail',
  });
  assert.deepEqual(serviceContactParams(service), {
    service_slug: 'web-development',
    source: 'service_detail_contact',
  });
});

test('analytics params never include listing URLs or personal data', () => {
  const params = JSON.stringify({
    ...serviceListingParams(service, { ...listing, url: 'https://private.example/user/email@example.com' }),
    ...serviceContactParams({ ...service, email: 'person@example.com' }),
  });
  assert.doesNotMatch(params, /private\.example|email@example\.com|person@example\.com/);
});
