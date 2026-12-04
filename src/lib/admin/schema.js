/**
 * Admin-side content helpers. These mirror the backend-owned schemas in
 * `backend/src/lib/` for the fields the editors expose. The backend remains the
 * authority: payloads are built in the same canonical shape it normalizes, and
 * unknown/legacy fields loaded from a record are carried through untouched so
 * nothing is discarded.
 */

export const STATUSES = ["draft", "published"];
export const DEVELOPMENT_STATUSES = ["in-progress", "completed", "archived"];
export const PLATFORMS = ["Freelancer", "Upwork", "Fiverr", "Other"];
export const SECTION_STYLES = ["info", "highlight", "note"];

export const SECTION_ICONS = [
    "fa-check",
    "fa-code",
    "fa-cogs",
    "fa-database",
    "fa-laptop-code",
    "fa-mobile-alt",
    "fa-rocket",
    "fa-server",
    "fa-star",
    "fa-tools",
];

export const SECTION_TYPES = [
    "richText",
    "bulletList",
    "numberedList",
    "featureGrid",
    "technologyList",
    "deliverables",
    "callout",
    "image",
];

export const SECTION_TYPE_LABELS = {
    richText: "Rich text",
    bulletList: "Bullet list",
    numberedList: "Numbered list",
    featureGrid: "Feature grid",
    technologyList: "Technologies",
    deliverables: "Deliverables",
    callout: "Callout",
    image: "Image",
};

export function slugify(value) {
    return String(value ?? "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/&/g, " and ")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
        .replace(/-+$/g, "");
}

export function isValidSlug(value) {
    const slug = String(value ?? "").trim();
    return slug.length > 0 && slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function isValidUrl(value) {
    const text = String(value ?? "").trim();
    if (!text) return false;
    try {
        const url = new URL(text);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export const isPublished = (record) => record?.status === "published";

export const linesToArray = (text) =>
    String(text ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

export const arrayToLines = (list) => (Array.isArray(list) ? list.join("\n") : "");

let sectionCounter = 0;

export function newSectionId() {
    sectionCounter += 1;
    return `section-${Date.now().toString(36)}-${sectionCounter}`;
}

export function createSection(type) {
    const content =
        type === "richText"
            ? { text: "" }
            : type === "callout"
                ? { text: "", style: "info" }
                : type === "bulletList" || type === "numberedList"
                    ? { items: [""] }
                    : type === "featureGrid"
                        ? { items: [{ title: "", description: "", icon: "" }] }
                        : type === "image"
                            ? { src: "", alt: "", caption: "" }
                            : {};

    return {
        id: newSectionId(),
        type,
        heading: "",
        intro: "",
        enabled: true,
        order: 0,
        content,
    };
}

export function duplicateSection(section) {
    return {
        ...structuredClone(section),
        id: newSectionId(),
        heading: section.heading ? `${section.heading} (copy)` : "",
    };
}

/* ------------------------------------------------------------------ drafts */

const blankImage = () => ({ src: "", alt: "", publicId: "" });

export function emptyProject() {
    return {
        title: "",
        slug: "",
        category: "",
        shortDescription: "",
        problemStatement: "",
        solution: "",
        keyFeatures: [],
        technologies: [],
        role: "",
        developmentStatus: "",
        liveUrl: "",
        githubUrl: "",
        images: [],
        status: "draft",
        featured: false,
        order: 0,
    };
}

export function emptyService() {
    return {
        title: "",
        slug: "",
        shortDescription: "",
        description: "",
        category: "",
        technologies: [],
        deliverables: [],
        image: blankImage(),
        seo: { metaTitle: "", metaDescription: "", ogImage: "" },
        listings: [],
        sections: [],
        status: "draft",
        order: 0,
    };
}

export function emptyCertificate() {
    return {
        title: "",
        slug: "",
        issuer: "",
        description: "",
        credentialId: "",
        category: "",
        skills: [],
        issueDate: "",
        expiryDate: "",
        image: blankImage(),
        verificationUrl: "",
        status: "draft",
        displayOrder: 0,
    };
}

const asString = (value) => (typeof value === "string" ? value : "");
const asArray = (value) => (Array.isArray(value) ? value : []);

export function projectDraft(record) {
    if (!record) return emptyProject();
    return {
        title: asString(record.title),
        slug: asString(record.slug),
        category: asString(record.category),
        shortDescription: asString(record.shortDescription || record.description),
        problemStatement: asString(record.problemStatement || record.problem),
        solution: asString(record.solution),
        keyFeatures: asArray(record.keyFeatures),
        technologies: asArray(record.technologies),
        role: asString(record.role),
        developmentStatus: asString(record.developmentStatus),
        liveUrl: asString(record.liveUrl || record.site),
        githubUrl: asString(record.githubUrl || record.github),
        images: asArray(record.images)
            .map((image) =>
                typeof image === "string"
                    ? { src: image, alt: "", publicId: "" }
                    : {
                        src: asString(image?.src),
                        alt: asString(image?.alt),
                        publicId: asString(image?.publicId),
                    }
            )
            .filter((image) => image.src),
        status: asString(record.status) || "draft",
        featured: record.featured === true,
        order: Number.isFinite(Number(record.order)) ? Number(record.order) : 0,
    };
}

export function serviceDraft(record) {
    if (!record) return emptyService();
    const image = record.image && typeof record.image === "object" ? record.image : {};
    const seo = record.seo && typeof record.seo === "object" ? record.seo : {};
    return {
        title: asString(record.title),
        slug: asString(record.slug),
        shortDescription: asString(record.shortDescription),
        description: asString(record.description),
        category: asString(record.category),
        technologies: asArray(record.technologies),
        deliverables: asArray(record.deliverables),
        image: {
            src: asString(image.src),
            alt: asString(image.alt),
            publicId: asString(image.publicId),
        },
        seo: {
            metaTitle: asString(seo.metaTitle),
            metaDescription: asString(seo.metaDescription),
            ogImage: asString(seo.ogImage),
        },
        listings: asArray(record.listings).map((listing, index) => ({
            id: asString(listing?.id) || `listing-${index + 1}`,
            platform: PLATFORMS.includes(listing?.platform) ? listing.platform : "Other",
            label: asString(listing?.label),
            url: asString(listing?.url),
            preferred: listing?.preferred === true,
            order: Number.isFinite(Number(listing?.order)) ? Number(listing.order) : index,
        })),
        sections: asArray(record.sections).map((section, index) => ({
            id: asString(section?.id) || `section-${index + 1}`,
            type: SECTION_TYPES.includes(section?.type) ? section.type : "richText",
            heading: asString(section?.heading),
            intro: asString(section?.intro),
            enabled: section?.enabled !== false,
            order: Number.isFinite(Number(section?.order)) ? Number(section.order) : index,
            content:
                section?.content && typeof section.content === "object"
                    ? structuredClone(section.content)
                    : {},
        })),
        status: asString(record.status) || "draft",
        order: Number.isFinite(Number(record.order)) ? Number(record.order) : 0,
    };
}

export function certificateDraft(record) {
    if (!record) return emptyCertificate();
    const image = record.image && typeof record.image === "object" ? record.image : {};
    return {
        title: asString(record.title),
        slug: asString(record.slug),
        issuer: asString(record.issuer),
        description: asString(record.description),
        credentialId: asString(record.credentialId),
        category: asString(record.category),
        skills: asArray(record.skills),
        issueDate: asString(record.issueDate),
        expiryDate: asString(record.expiryDate),
        image: {
            src: asString(image.src),
            alt: asString(image.alt),
            publicId: asString(image.publicId),
        },
        verificationUrl: asString(record.verificationUrl),
        status: asString(record.status) || "draft",
        displayOrder: Number.isFinite(Number(record.displayOrder))
            ? Number(record.displayOrder)
            : 0,
    };
}

/* ----------------------------------------------------------------- payloads */

function stripIdentity(record) {
    if (!record) return {};
    const copy = { ...record };
    delete copy.id;
    delete copy._id;
    delete copy.__v;
    return copy;
}

export function projectPayload(draft, record) {
    return {
        ...stripIdentity(record),
        slug: draft.slug.trim(),
        title: draft.title.trim(),
        shortDescription: draft.shortDescription.trim(),
        description: draft.shortDescription.trim(),
        category: draft.category.trim(),
        problemStatement: draft.problemStatement.trim(),
        solution: draft.solution.trim(),
        keyFeatures: draft.keyFeatures.map((item) => item.trim()).filter(Boolean),
        technologies: draft.technologies.map((item) => item.trim()).filter(Boolean),
        role: draft.role.trim(),
        developmentStatus: draft.developmentStatus,
        liveUrl: draft.liveUrl.trim(),
        site: draft.liveUrl.trim(),
        githubUrl: draft.githubUrl.trim(),
        github: draft.githubUrl.trim(),
        images: draft.images
            .filter((image) => image.src.trim())
            .map((image) => {
                const next = { src: image.src.trim(), alt: image.alt.trim() };
                if (image.publicId) next.publicId = image.publicId;
                return next;
            }),
        status: draft.status,
        featured: draft.featured === true,
        order: Number(draft.order) || 0,
    };
}

export function servicePayload(draft, record) {
    return {
        ...stripIdentity(record),
        slug: draft.slug.trim(),
        title: draft.title.trim(),
        shortDescription: draft.shortDescription.trim(),
        description: draft.description.trim(),
        category: draft.category.trim(),
        technologies: draft.technologies.map((item) => item.trim()).filter(Boolean),
        deliverables: draft.deliverables.map((item) => item.trim()).filter(Boolean),
        image: draft.image.src.trim()
            ? {
                src: draft.image.src.trim(),
                alt: draft.image.alt.trim(),
                ...(draft.image.publicId ? { publicId: draft.image.publicId } : {}),
            }
            : null,
        seo: {
            metaTitle: draft.seo.metaTitle.trim(),
            metaDescription: draft.seo.metaDescription.trim(),
            ogImage: draft.seo.ogImage.trim(),
        },
        listings: draft.listings
            .filter((listing) => listing.url.trim() || listing.label.trim())
            .map((listing, index) => ({
                id: listing.id || `listing-${index + 1}`,
                platform: listing.platform,
                label: listing.label.trim(),
                url: listing.url.trim(),
                preferred: listing.preferred === true,
                order: index,
            })),
        sections: draft.sections.map((section, index) => ({
            ...section,
            order: index,
        })),
        status: draft.status,
        order: Number(draft.order) || 0,
    };
}

export function certificatePayload(draft, record) {
    return {
        ...stripIdentity(record),
        slug: draft.slug.trim(),
        title: draft.title.trim(),
        issuer: draft.issuer.trim(),
        description: draft.description.trim(),
        credentialId: draft.credentialId.trim(),
        category: draft.category.trim(),
        skills: draft.skills.map((item) => item.trim()).filter(Boolean),
        issueDate: draft.issueDate,
        expiryDate: draft.expiryDate,
        image: draft.image.src.trim()
            ? {
                src: draft.image.src.trim(),
                alt: draft.image.alt.trim(),
                provider: draft.image.publicId ? "cloudinary" : "external",
                ...(draft.image.publicId ? { publicId: draft.image.publicId } : {}),
            }
            : null,
        verificationUrl: draft.verificationUrl.trim(),
        status: draft.status,
        displayOrder: Number(draft.displayOrder) || 0,
    };
}

/* ---------------------------------------------------------------- validation */

export function validateProject(draft) {
    const errors = {};
    if (!draft.title.trim()) errors.title = "A project title is required.";
    if (!draft.slug.trim()) errors.slug = "A slug is required.";
    else if (!isValidSlug(draft.slug)) errors.slug = "Use lowercase letters, numbers and hyphens.";
    if (!draft.shortDescription.trim()) errors.shortDescription = "A short description is required.";
    if (draft.liveUrl.trim() && !isValidUrl(draft.liveUrl)) errors.liveUrl = "Enter a full http(s) URL.";
    if (draft.githubUrl.trim() && !isValidUrl(draft.githubUrl)) errors.githubUrl = "Enter a full http(s) URL.";
    if (draft.images.some((image) => !image.src.trim())) errors.images = "Every image needs a source.";
    return errors;
}

export function validateService(draft) {
    const errors = {};
    if (!draft.title.trim()) errors.title = "A service title is required.";
    if (!draft.slug.trim()) errors.slug = "A slug is required.";
    else if (!isValidSlug(draft.slug)) errors.slug = "Use lowercase letters, numbers and hyphens.";
    if (!draft.shortDescription.trim()) errors.shortDescription = "A short description is required.";
    const badListing = draft.listings.find(
        (listing) => listing.url.trim() && !isValidUrl(listing.url)
    );
    if (badListing) errors.listings = "Every listing URL must be a full http(s) URL.";
    if (draft.listings.filter((listing) => listing.preferred).length > 1) {
        errors.listings = "Mark exactly one listing as preferred.";
    }
    return errors;
}

export function validateCertificate(draft) {
    const errors = {};
    if (!draft.title.trim()) errors.title = "A certificate title is required.";
    if (!draft.issuer.trim()) errors.issuer = "An issuer is required.";
    if (!draft.slug.trim()) errors.slug = "A slug is required.";
    else if (!isValidSlug(draft.slug)) errors.slug = "Use lowercase letters, numbers and hyphens.";
    if (!draft.image.src.trim() && !draft.verificationUrl.trim()) {
        errors.verificationUrl = "Add an image or a verification URL.";
    }
    if (draft.verificationUrl.trim() && !isValidUrl(draft.verificationUrl)) {
        errors.verificationUrl = "Enter a full http(s) URL.";
    }
    if (draft.issueDate && draft.expiryDate && draft.expiryDate < draft.issueDate) {
        errors.expiryDate = "The expiry date must be after the issue date.";
    }
    return errors;
}

/** Publish rules the backend enforces — surfaced before the request is sent. */
export function servicePublishProblem(draft) {
    const withUrl = draft.listings.filter((listing) => listing.url.trim());
    if (!withUrl.length) return "Add at least one marketplace listing with a URL before publishing.";
    const preferred = draft.listings.filter((listing) => listing.preferred);
    if (preferred.length !== 1) return "Mark exactly one listing as preferred before publishing.";
    return "";
}