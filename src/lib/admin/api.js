/**
 * Admin CMS client — a frontend-only mirror of the existing portfolio's
 * js/admin-api.js. Every request targets the deployed Node/MongoDB backend with
 * `credentials: "include"`, so authentication stays the server's HttpOnly
 * session cookie. No token is ever read, stored or sent from JavaScript.
 */

import { API_BASE_URL } from "@/config";

export class AdminApiError extends Error {
    constructor(message, options = {}) {
        super(message);
        this.name = "AdminApiError";
        this.status = options.status || 0;
        this.code = options.code || "ADMIN_API_ERROR";
    }
}

const ADMIN_BASE_PATH = "/api/admin";
const REQUEST_TIMEOUT = 25000;

async function call(path, { method = "GET", body, raw, contentType, expect = "json" } = {}) {
    const headers = {};
    let requestBody;

    if (raw !== undefined) {
        headers["Content-Type"] = contentType || "application/octet-stream";
        requestBody = raw;
    } else if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        requestBody = JSON.stringify(body);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: requestBody,
            credentials: "include",
            signal: controller.signal,
        });
    } catch (error) {
        const aborted = error && error.name === "AbortError";
        throw new AdminApiError(
            aborted
                ? "The admin service took too long to respond. Try again."
                : "Could not reach the admin service. Check your connection and try again.",
            { code: aborted ? "TIMEOUT" : "NETWORK_ERROR" }
        );
    } finally {
        clearTimeout(timer);
    }

    if (expect === "text") {
        if (!response.ok) throw await toError(response);
        return response.text();
    }

    let data = null;
    const responseType = response.headers.get("content-type") || "";
    if (responseType.includes("application/json")) {
        data = await response.json().catch(() => null);
    }

    if (!response.ok) throw toErrorFromData(data, response.status);
    return data;
}

async function toError(response) {
    let data = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        data = await response.json().catch(() => null);
    }
    return toErrorFromData(data, response.status);
}

function toErrorFromData(data, status) {
    const error = (data && data.error) || {};
    return new AdminApiError(error.message || `Request failed (${status})`, {
        status,
        code: error.code || "HTTP_ERROR",
    });
}

const projectPath = (slug) => `${ADMIN_BASE_PATH}/projects/${encodeURIComponent(slug)}`;
const servicePath = (slug) => `${ADMIN_BASE_PATH}/services/${encodeURIComponent(slug)}`;
const certificatePath = (slug) => `${ADMIN_BASE_PATH}/certificates/${encodeURIComponent(slug)}`;

export const adminApi = {
    /* ---------------------------------------------------------------- session */
    bootstrapStatus: () => call(`${ADMIN_BASE_PATH}/bootstrap`),
    setup: (username, password) =>
        call(`${ADMIN_BASE_PATH}/setup`, { method: "POST", body: { username, password } }),
    login: (username, password) =>
        call(`${ADMIN_BASE_PATH}/login`, { method: "POST", body: { username, password } }),
    session: () => call(`${ADMIN_BASE_PATH}/session`),
    logout: () => call(`${ADMIN_BASE_PATH}/logout`, { method: "POST", body: {} }),

    /* --------------------------------------------------------------- projects */
    listProjects: () => call(`${ADMIN_BASE_PATH}/projects`),
    getProject: (slug) => call(projectPath(slug)),
    createProject: (project) =>
        call(`${ADMIN_BASE_PATH}/projects`, { method: "POST", body: project }),
    updateProject: (slug, project) =>
        call(projectPath(slug), { method: "PUT", body: project }),
    deleteProject: (slug) => call(projectPath(slug), { method: "DELETE" }),
    publishProject: (slug) =>
        call(`${projectPath(slug)}/publish`, { method: "POST", body: {} }),
    unpublishProject: (slug) =>
        call(`${projectPath(slug)}/unpublish`, { method: "POST", body: {} }),
    previewHtml: (slug) => call(`${projectPath(slug)}/preview`, { expect: "text" }),

    /* --------------------------------------------------------------- services */
    listServices: () => call(`${ADMIN_BASE_PATH}/services`),
    getService: (slug) => call(servicePath(slug)),
    createService: (payload) =>
        call(`${ADMIN_BASE_PATH}/services`, { method: "POST", body: payload }),
    updateService: (slug, payload) =>
        call(servicePath(slug), { method: "PUT", body: payload }),
    deleteService: (slug) => call(servicePath(slug), { method: "DELETE" }),
    publishService: (slug) =>
        call(`${servicePath(slug)}/publish`, { method: "POST", body: {} }),
    unpublishService: (slug) =>
        call(`${servicePath(slug)}/unpublish`, { method: "POST", body: {} }),
    reorderServices: (items) =>
        call(`${ADMIN_BASE_PATH}/services/reorder`, { method: "PATCH", body: { items } }),

    /* ----------------------------------------------------------- certificates */
    listCertificates: () => call(`${ADMIN_BASE_PATH}/certificates`),
    getCertificate: (slug) => call(certificatePath(slug)),
    createCertificate: (payload) =>
        call(`${ADMIN_BASE_PATH}/certificates`, { method: "POST", body: payload }),
    updateCertificate: (slug, payload) =>
        call(certificatePath(slug), { method: "PATCH", body: payload }),
    deleteCertificate: (slug) => call(certificatePath(slug), { method: "DELETE" }),
    publishCertificate: (slug) =>
        call(`${certificatePath(slug)}/publish`, { method: "POST", body: {} }),
    unpublishCertificate: (slug) =>
        call(`${certificatePath(slug)}/unpublish`, { method: "POST", body: {} }),
    reorderCertificates: (items) =>
        call(`${ADMIN_BASE_PATH}/certificates/reorder`, { method: "PATCH", body: { items } }),

    /* ------------------------------------------------------------------ media */
    mediaConfig: () => call(`${ADMIN_BASE_PATH}/media/config`),
    uploadImage: (file, options = {}) => {
        const params = new URLSearchParams();
        if (options.alt) params.set("alt", options.alt);
        if (options.slug) params.set("slug", options.slug);
        if (options.collection === "services") params.set("collection", "services");
        const query = params.toString();
        return call(`${ADMIN_BASE_PATH}/media/images${query ? `?${query}` : ""}`, {
            method: "POST",
            raw: file,
            contentType: options.contentType || (file && file.type) || "application/octet-stream",
        });
    },
    deleteImage: (publicId) =>
        call(`${ADMIN_BASE_PATH}/media/images`, { method: "DELETE", body: { publicId } }),
};