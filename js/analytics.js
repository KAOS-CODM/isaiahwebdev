/**
 * Shared GA4 setup for the public portfolio pages.
 *
 * The official Google tag script is loaded with `async` from each public page's
 * head. This file initializes the data layer, sends exactly one automatic
 * page_view through `gtag('config', ...)`, and defines the small event API used
 * by the frontend. No personal information is passed to analytics.
 */
(function () {
    'use strict';

    var MEASUREMENT_ID = 'G-LF7NQ6SE9X';

    if (window.__portfolioAnalyticsInitialized) return;
    window.__portfolioAnalyticsInitialized = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
        window.dataLayer.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, { send_page_view: true });

    /**
     * Send a GA4 event with non-sensitive parameters only.
     * Callers must not pass names, email addresses, phone numbers, form contents,
     * credentials, tokens, or other personal information.
     */
    window.ga4Event = function (eventName, params) {
        if (typeof window.gtag !== 'function') return;
        window.gtag('event', eventName, params || {});
    };

    var OWN_HOSTS = new Set([
        'isaiahweb.pages.dev',
        'isaiahwebdev.onrender.com',
        'isaiahwebdev-api.onrender.com'
    ]);

    var CONTACT_HOSTS = new Set([
        'wa.me',
        'api.whatsapp.com',
        'web.whatsapp.com'
    ]);

    function normalizeHost(host) {
        return (host || '').toLowerCase().replace(/^www\./, '');
    }

    var SUPPRESS_ATTRIBUTE = 'data-analytics-suppress';

    /**
     * Service listing/contact links send their own detailed events. The generic
     * handlers below skip those links so each interaction is counted once.
     */
    function suppressGenericEvent(anchor, eventName) {
        var value = (anchor.getAttribute(SUPPRESS_ATTRIBUTE) || '').toLowerCase();
        return value.split(/[\s,]+/).indexOf(String(eventName).toLowerCase()) !== -1;
    }

    function contactMethod(href, host) {
        if (/^mailto:/i.test(href)) return 'email';
        if (/^tel:/i.test(href)) return 'phone';
        if (CONTACT_HOSTS.has(host)) return 'whatsapp';
        return '';
    }

    function trackDownload(url) {
        var path = url.pathname || '';
        var extensionMatch = path.match(/\.([a-z0-9]+)$/i);
        var fileType = /resume|cv/i.test(path) ? 'resume' : 'download';

        window.ga4Event('file_download', {
            file_type: fileType,
            file_extension: extensionMatch ? extensionMatch[1].toLowerCase() : 'unknown'
        });
    }

    function trackClick(event) {
        if (event.defaultPrevented || event.button !== 0) return;

        var target = event.target instanceof Element ? event.target : event.target.parentElement;
        var anchor = target && target.closest ? target.closest('a[href]') : null;
        if (!anchor) return;

        var href = anchor.getAttribute('href') || '';
        var currentHost = normalizeHost(window.location.hostname);
        var url;

        try {
            url = new URL(href, window.location.href);
        } catch (err) {
            return;
        }

        if (anchor.hasAttribute('download')) {
            trackDownload(url);
            return;
        }

        var host = normalizeHost(url.hostname);
        var method = contactMethod(href, host);
        if (method) {
            if (!suppressGenericEvent(anchor, 'contact_click')) {
                window.ga4Event('contact_click', { contact_method: method });
            }
            return;
        }

        if (!/^https?:$/.test(url.protocol)) return;
        if (host === currentHost || OWN_HOSTS.has(host)) return;
        if (suppressGenericEvent(anchor, 'outbound_click')) return;

        window.ga4Event('outbound_click', {
            link_domain: host,
            link_type: host.indexOf('github.com') !== -1 ? 'github' : 'external'
        });
    }

    document.addEventListener('click', trackClick);
})();
