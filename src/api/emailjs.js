/**
 * Contact delivery through the existing portfolio's EmailJS setup.
 *
 * Only the public client identifiers from src/config.js are used; no private key
 * ever reaches the browser. Success is reported only when EmailJS accepts the
 * message — otherwise the form shows a failure and offers the email fallback.
 */

import { EMAILJS } from "@/config";

const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

export const isEmailJsConfigured = Boolean(
    EMAILJS.serviceId && EMAILJS.templateId && EMAILJS.publicKey
);

export async function sendContactMessage(values) {
    if (!isEmailJsConfigured) return { ok: false, reason: "not-configured" };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(ENDPOINT, {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                service_id: EMAILJS.serviceId,
                template_id: EMAILJS.templateId,
                user_id: EMAILJS.publicKey,
                // The seven variables the existing "Contact Us" template renders.
                template_params: {
                    name: values.name,
                    email: values.email,
                    subject: values.subject,
                    category: values.category,
                    subcategory: values.subcategory,
                    time: values.time,
                    message: values.message,
                },
            }),
        });

        if (!response.ok) {
            const detail = await response.text().catch(() => "");
            return {
                ok: false,
                reason: "error",
                message: detail?.trim() || `The message service rejected the request (${response.status}).`,
            };
        }

        return { ok: true };
    } catch (error) {
        return {
            ok: false,
            reason: "error",
            message:
                error?.name === "AbortError"
                    ? "Sending took too long. Please try again, or email directly."
                    : "The message could not be sent. Check your connection and try again.",
        };
    } finally {
        clearTimeout(timer);
    }
}