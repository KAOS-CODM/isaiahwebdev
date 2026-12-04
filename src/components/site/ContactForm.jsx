import { useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { profile } from "@/data/portfolio";
import { ENQUIRY_CATEGORIES, enquirySubject, subcategoriesFor } from "@/data/enquiries";
import { isEmailJsConfigured, sendContactMessage } from "@/api/emailjs";

const EMPTY = { name: "", email: "", category: "", subcategory: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
    const errors = {};
    if (!values.name.trim()) errors.name = "Please add your name.";
    if (!values.email.trim()) errors.email = "Please add an email address.";
    else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "That email address doesn't look right.";
    if (!values.category) errors.category = "Choose what your enquiry is about.";
    if (!values.subcategory) errors.subcategory = "Choose the closest subcategory.";
    if (values.message.trim().length < 20) errors.message = "A little more detail helps — at least 20 characters.";
    return errors;
}

/** Local, readable submission stamp — e.g. "29 November 2026, 11:45 PM". */
function submittedAt() {
    const now = new Date();
    const date = now.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const time = now
        .toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: true })
        .replace(/\b(am|pm)\b/i, (part) => part.toUpperCase());
    return `${date}, ${time}`;
}

const FIELD_CLASS =
    "w-full rounded-lg border border-line bg-obsidian px-3.5 py-3 text-sm text-ink placeholder:text-ink-soft/50 transition-colors focus:border-amber/60 focus:outline-none focus-visible:outline-none";
const SELECT_CLASS = `${FIELD_CLASS} appearance-none bg-[length:14px] bg-[right_0.9rem_center] bg-no-repeat pr-10 [&>option]:bg-obsidian [&>option]:text-ink`;
const SELECT_STYLE = {
    backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a3a39b' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
};
const LABEL_CLASS = "font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft";
const ERROR_CLASS = "mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-red-400";

export default function ContactForm() {
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle");
    const [notice, setNotice] = useState("");
    const inFlight = useRef(false);

    const update = (field) => (event) => {
        const next = { ...values, [field]: event.target.value };
        setValues(next);
        if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
        if (status !== "idle" && status !== "sending") setStatus("idle");
    };

    const onCategoryChange = (event) => {
        const category = event.target.value;
        setValues((current) => ({ ...current, category, subcategory: "" }));
        setErrors((current) => ({ ...current, category: undefined, subcategory: undefined }));
        if (status !== "idle" && status !== "sending") setStatus("idle");
    };

    const onSubmit = async (event) => {
        event.preventDefault();
        if (inFlight.current) return;

        const nextErrors = validate(values);
        if (Object.keys(nextErrors).length) {
            setErrors(nextErrors);
            setStatus("idle");
            setNotice("");
            return;
        }

        setErrors({});
        setStatus("sending");
        setNotice("");
        inFlight.current = true;

        try {
            const result = await sendContactMessage({
                name: values.name.trim(),
                email: values.email.trim(),
                subject: enquirySubject(values.category, values.subcategory),
                category: values.category,
                subcategory: values.subcategory,
                time: submittedAt(),
                message: values.message.trim(),
            });

            if (result.ok) {
                setStatus("sent");
                setValues(EMPTY);
                if (typeof window !== "undefined" && typeof window.gtag === "function") {
                    window.gtag("event", "contact_form_submit", {
                        event_category: "contact",
                        event_label: values.category || "general",
                    });
                }
                return;
            }

            if (result.reason === "not-configured") {
                setStatus("not-configured");
                return;
            }

            setStatus("error");
            setNotice(result.message ?? "The message could not be sent. Please try again.");
        } finally {
            inFlight.current = false;
        }
    };

    const sending = status === "sending";
    const subject = enquirySubject(values.category, values.subcategory);
    const subcategoryOptions = subcategoriesFor(values.category);

    return (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
            {!isEmailJsConfigured && (
                <div className="rounded-lg border border-amber/25 bg-amber/[0.06] px-4 py-3 text-sm leading-relaxed text-gold/90">
                    <p className="font-medium">The message form isn’t connected to EmailJS yet.</p>
                    <p className="mt-1 text-ink-soft">
                        Nothing is sent until the EmailJS service ID, template ID and public key are added to the
                        frontend configuration. Email{" "}
                        <a
                            href={`mailto:${profile.email}?subject=Project%20enquiry`}
                            className="text-gold underline decoration-amber/40 underline-offset-4 hover:text-amber"
                        >
                            {profile.email}
                        </a>{" "}
                        or message on WhatsApp in the meantime.
                    </p>
                </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="contact-name" className={LABEL_CLASS}>
                        Name
                    </label>
                    <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={update("name")}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        className={`mt-2 ${FIELD_CLASS}`}
                        placeholder="Your name"
                    />
                    {errors.name && (
                        <p id="contact-name-error" className={ERROR_CLASS}>
                            {errors.name}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="contact-email" className={LABEL_CLASS}>
                        Email
                    </label>
                    <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={update("email")}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        className={`mt-2 ${FIELD_CLASS}`}
                        placeholder="you@example.com"
                    />
                    {errors.email && (
                        <p id="contact-email-error" className={ERROR_CLASS}>
                            {errors.email}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="contact-category" className={LABEL_CLASS}>
                        Enquiry category
                    </label>
                    <select
                        id="contact-category"
                        name="category"
                        value={values.category}
                        onChange={onCategoryChange}
                        aria-invalid={Boolean(errors.category)}
                        aria-describedby={errors.category ? "contact-category-error" : undefined}
                        className={`mt-2 ${SELECT_CLASS}`}
                        style={SELECT_STYLE}
                    >
                        <option value="">Select a category</option>
                        {ENQUIRY_CATEGORIES.map((entry) => (
                            <option key={entry.value} value={entry.value}>
                                {entry.value}
                            </option>
                        ))}
                    </select>
                    {errors.category && (
                        <p id="contact-category-error" className={ERROR_CLASS}>
                            {errors.category}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="contact-subcategory" className={LABEL_CLASS}>
                        Subcategory
                    </label>
                    <select
                        id="contact-subcategory"
                        name="subcategory"
                        value={values.subcategory}
                        onChange={update("subcategory")}
                        disabled={subcategoryOptions.length === 0}
                        aria-invalid={Boolean(errors.subcategory)}
                        aria-describedby={errors.subcategory ? "contact-subcategory-error" : undefined}
                        className={`mt-2 ${SELECT_CLASS} disabled:cursor-not-allowed disabled:opacity-50`}
                        style={SELECT_STYLE}
                    >
                        <option value="">
                            {values.category ? "Select a subcategory" : "Choose a category first"}
                        </option>
                        {subcategoryOptions.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                    {errors.subcategory && (
                        <p id="contact-subcategory-error" className={ERROR_CLASS}>
                            {errors.subcategory}
                        </p>
                    )}
                </div>
            </div>

            {subject && (
                <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-soft/70">
                    Subject: <span className="text-gold/80">{subject}</span>
                </p>
            )}

            <div>
                <label htmlFor="contact-message" className={LABEL_CLASS}>
                    Message
                </label>
                <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    value={values.message}
                    onChange={update("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "contact-message-error" : undefined}
                    className={`mt-2 resize-y ${FIELD_CLASS}`}
                    placeholder="What are you building, and what do you need help with?"
                />
                {errors.message && (
                    <p id="contact-message-error" className={ERROR_CLASS}>
                        {errors.message}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
                <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {sending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Sending
                        </>
                    ) : (
                        <>
                            <Send className="h-4 w-4" aria-hidden="true" />
                            Send message
                        </>
                    )}
                </button>
                <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-soft/60">
                    Name, email, category, subcategory and message are required.
                </p>
            </div>

            <div aria-live="polite" role="status" className="min-h-[1px]">
                {status === "sent" && (
                    <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                        Thanks — your message was sent.
                    </p>
                )}
                {status === "error" && (
                    <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        {notice}
                    </p>
                )}
                {status === "not-configured" && (
                    <div className="rounded-lg border border-amber/25 bg-amber/[0.06] px-4 py-3 text-sm leading-relaxed text-gold/90">
                        <p className="font-medium">Nothing was sent — EmailJS isn’t configured yet.</p>
                        <p className="mt-1 text-ink-soft">
                            Email{" "}
                            <a
                                href={`mailto:${profile.email}?subject=Project%20enquiry`}
                                className="text-gold underline decoration-amber/40 underline-offset-4 hover:text-amber"
                            >
                                {profile.email}
                            </a>{" "}
                            directly, or message on WhatsApp. The form will deliver through EmailJS once its
                            public configuration is added.
                        </p>
                    </div>
                )}
            </div>
        </form>
    );
}