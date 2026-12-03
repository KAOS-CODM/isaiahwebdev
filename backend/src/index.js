/**
 * Minimal CMS API entry point.
 * Native Node.js http server with health endpoint, CORS, and JSON error handling.
 */

const http = require('http');
const url = require('url');

const { loadCorsConfig, createCorsMiddleware } = require('./middleware/cors');
const { healthHandler } = require('./routes/health');
const { notFoundHandler } = require('./routes/notFound');
const { projectsHandler } = require('./routes/projects');
const { certificatesHandler, certificateItemHandler } = require('./routes/certificates');
const { servicesHandler, serviceItemHandler } = require('./routes/services');
const { legacyRedirectHandler } = require('./routes/legacy-redirects');
const { adminHandler } = require('./routes/admin');
const { setDb } = require('./lib/db-handle');
const { ensureSlugIndex } = require('./lib/project-store');
const { ensureCertificateIndexes } = require('./lib/certificate-store');
const { ensureServiceIndexes } = require('./lib/service-store');
const { Errors, sendJsonError } = require('./lib/errors');
const { connect, close, getConnectionStatus } = require('./lib/db');

// Configuration
const portEnv = process.env.PORT;
const PORT = portEnv !== undefined ? parseInt(portEnv, 10) : 8080;

// Load and validate CORS configuration at startup
let allowedOrigins;
try {
  allowedOrigins = loadCorsConfig();
} catch (err) {
  console.error('FATAL: CORS configuration error:', err.message);
  process.exit(1);
}

// Create CORS middleware. The strict instance gates unknown routes. Public
// read-only endpoints and health checks accept requests with no Origin
// (same-origin browser reads and platform health probes) while applying the
// same allowlist to any browser Origin.
const corsMiddleware = createCorsMiddleware(allowedOrigins);
const publicReadCorsMiddleware = createCorsMiddleware(allowedOrigins, { allowMissingOrigin: true });

// Admin API: same-origin reads and cross-origin requests from the React frontend
// are supported. Sessions use an HttpOnly cookie, so credentialed requests are
// allowed. CSRF is mitigated by the strict origin allowlist plus JSON-only
// bodies (a cross-site write needs a preflight a disallowed origin cannot pass)
// and the cookie's same-site scoping.
const adminCorsMiddleware = createCorsMiddleware(allowedOrigins, {
  allowMissingOrigin: true,
  allowCredentials: true,
  methods: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  allowHeaders: 'Content-Type, Authorization, Cookie',
  preflightPaths: (pathname) => pathname === '/api/admin' || pathname.startsWith('/api/admin/'),
});

/**
 * Centralized error handler for unexpected errors.
 * Logs full error server-side, sends sanitized response to client.
 */
function errorHandler(err, req, res) {
  console.error('Unhandled error:', err.message);
  console.error(err.stack);
  const error = Errors.internalError();
  sendJsonError(res, error);
}

/**
 * Route dispatcher.
 */
function dispatch(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Retired backend-rendered public pages. The React/TanStack frontend owns
  // these URLs, so legacy requests are permanently redirected before the strict
  // API gate. API, health, and authentication paths are never matched.
  if (legacyRedirectHandler(req, res, pathname, parsedUrl.search)) {
    return;
  }

  // Public read-only projects API. Same-origin browser requests omit Origin, so
  // this endpoint allows a missing Origin while the CORS allowlist still governs
  // cross-origin responses.
  if (pathname === "/api/content/projects") {
    publicReadCorsMiddleware(req, res, () => {
      if (!res.writableEnded) projectsHandler(req, res);
    });
    return;
  }
  // Public read-only certificates API
  if (pathname === "/api/content/certificates") {
    publicReadCorsMiddleware(req, res, () => {
      if (!res.writableEnded) certificatesHandler(req, res);
    });
    return;
  }
  // Public certificate detail: /api/content/certificates/:slug
  if (pathname.startsWith("/api/content/certificates/")) {
    const slug = pathname.replace("/api/content/certificates/", "");
    publicReadCorsMiddleware(req, res, () => {
      if (!res.writableEnded) certificateItemHandler(req, res, slug);
    });
    return;
  }
  // Public read-only Services API. The exact list path is checked before the
  // detail prefix so "services" is never parsed as a slug.
  if (pathname === "/api/content/services") {
    publicReadCorsMiddleware(req, res, () => {
      if (!res.writableEnded) servicesHandler(req, res);
    });
    return;
  }
  if (pathname.startsWith("/api/content/services/")) {
    const slug = pathname.replace("/api/content/services/", "");
    publicReadCorsMiddleware(req, res, () => {
      if (!res.writableEnded) serviceItemHandler(req, res, slug);
    });
    return;
  }

  // Health endpoint. Health probes from Render and monitoring services do not
  // send an Origin header, so missing Origin is accepted here. Allowed browser
  // origins still receive the same explicit CORS headers as other public reads.
  if (pathname === '/health') {
    publicReadCorsMiddleware(req, res, () => {
      if (res.writableEnded) return;
      const handled = healthHandler(req, res);
      if (!handled) {
        // Method not allowed on /health
        const error = Errors.methodNotAllowed();
        sendJsonError(res, error);
      }
    });
    return;
  }

  // Private admin CMS API. Public routes: /bootstrap and /setup; everything
  // else requires a bearer token.
  if (pathname === '/api/admin' || pathname.startsWith('/api/admin/')) {
    adminCorsMiddleware(req, res, () => {
      if (!res.writableEnded) adminHandler(req, res, pathname);
    });
    return;
  }

  // All other routes → 404 through the strict cross-origin gate.
  corsMiddleware(req, res, () => {
    if (!res.writableEnded) notFoundHandler(req, res);
  });
}

/**
 * Create and configure the HTTP server.
 * Does not start listening - caller must call server.listen().
 */
function createServer() {
  const server = http.createServer((req, res) => {
    try {
      dispatch(req, res);
    } catch (err) {
      errorHandler(err, req, res);
    }
  });

  // Graceful shutdown
  function shutdown(signal) {
    console.log(`${signal} received, shutting down gracefully...`);
    
    // Close database connection first
    close().then(() => {
      server.close(() => {
        console.log('Server closed.');
        process.exit(0);
      });
    }).catch(err => {
      console.error('Error during shutdown:', err.message);
      server.close(() => {
        console.log('Server closed.');
        process.exit(1);
      });
    });

    // Force close after 5 seconds
    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 5000);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

// Export server factory and configuration
module.exports = {
  createServer,
  PORT,
  allowedOrigins,
  loadCorsConfig,
  createCorsMiddleware,
  setDb
};

// Start server automatically only when run directly (not when required as module)
if (require.main === module) {
  (async () => {
    // Start the HTTP server FIRST, so health endpoint is immediately available
    const server = createServer();
    server.listen(PORT, () => {
      const actualPort = server.address().port;
      console.log(`API server running on http://localhost:${actualPort}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`CORS allowlist: ${allowedOrigins.join(', ')}`);
    });

    // Then attempt MongoDB connection in background (non-blocking)
    connect()
      .then(async (db) => {
        console.log('MongoDB connection established');
        setDb(db);
        // Index creation is fail-soft: a failure is logged but does not take the
        // public site/API down. Writes still guard against duplicate slugs.
        await ensureSlugIndex(db).catch((err) => {
          console.warn('Could not ensure projects slug index:', err.message);
        });
        await ensureCertificateIndexes(db).catch((err) => {
          console.warn('Could not ensure certificates indexes:', err.message);
        });
        await ensureServiceIndexes(db).catch((err) => {
          console.warn('Could not ensure services indexes:', err.message);
        });
      })
      .catch(err => {
        console.warn('MongoDB connection failed (server running without database):', err.message);
      });
  })();
}