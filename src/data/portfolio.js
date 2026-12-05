
// All content here is taken from Isaiah's existing portfolio (isaiahweb.pages.dev),
// his resume page and his public GitHub profile. Nothing invented.

export const profile = {
    name: "Isaiah Yemi Adelowo",
    role: "Frontend Web Developer",
    location: "Abuja, Nigeria",
    timezone: "Africa/Lagos",
    email: "c2162677@gmail.com",
    photo: "/images/profile.jpg",
    availability: "Open to new projects",
    github: "https://github.com/KAOS-CODM",
    x: "https://x.com/De_Ice1",
    whatsapp: "https://wa.me/2349135012572",
    fiverr: "https://www.fiverr.com/isaiahwebdev",
};

// Route-based navigation. `to` is a real route, so every link works on refresh.
export const navItems = [
    { label: "Home", to: "/", num: "01" },
    { label: "About", to: "/about", num: "02" },
    { label: "Projects", to: "/projects", num: "03" },
    { label: "Services", to: "/services", num: "04" },
    { label: "Certificates", to: "/certificates", num: "05" },
    { label: "Résumé", to: "/resume", num: "06" },
    { label: "Contact", to: "/contact", num: "07" },
];

export const socials = [
    { label: "GitHub", handle: "KAOS-CODM", href: profile.github, icon: "github" },
    { label: "X", handle: "@De_Ice1", href: profile.x, icon: "x" },
    { label: "Email", handle: profile.email, href: `mailto:${profile.email}`, icon: "mail" },
    { label: "WhatsApp", handle: "+234 913 501 2572", href: profile.whatsapp, icon: "message" },
    { label: "Fiverr", handle: "isaiahwebdev", href: profile.fiverr, icon: "external" },
];

export const heroSpecs = [
    { label: "Focus", value: "Frontend & responsive UI" },
    { label: "Stack", value: "React · JS · Tailwind" },
    { label: "Education", value: "B.Tech CS, ATBU · 2027" },
    { label: "Base", value: "Abuja, NG · GMT+1" },
];

export const aboutFacts = [
    { label: "Based in", value: "Abuja, Nigeria" },
    { label: "Studying", value: "B.Tech Computer Science, ATBU" },
    { label: "Building for the web", value: "3+ years" },
    { label: "Focus", value: "Frontend, accessibility, performance" },
];

export const skillGroups = [
    {
        id: "frontend",
        index: "01",
        title: "Frontend",
        icon: "code",
        note: "Building responsive, accessible web interfaces with HTML, CSS, JavaScript, TypeScript, React and Tailwind CSS. Focused on usability, clear layouts and consistent experiences across screen sizes.",
        primary: true,
        items: [
            "HTML5",
            "CSS3",
            "JavaScript (ES6+)",
            "TypeScript",
            "React",
            "Tailwind CSS",
            "Responsive design",
            "Accessibility",
        ],
    },
    {
        id: "backend",
        index: "02",
        title: "Backend",
        icon: "server",
        note: "Developing the server-side functionality behind web applications, including REST APIs, application logic and authentication workflows using Node.js, Express.js, Python and FastAPI.",
        items: [
            "Node.js",
            "Express.js",
            "REST APIs",
            "JWT auth",
            "Python",
            "FastAPI",
        ],
    },
    {
        id: "data",
        index: "03",
        title: "Data & services",
        icon: "database",
        note: "Connecting applications to databases, managing structured data, integrating external APIs and working with cloud and payment services to support real application workflows.",
        items: [
            "MongoDB",
            "Mongoose",
            "JSON",
            "API integration",
            "Cloudinary",
            "Supabase",
            "Firebase",
            "Paystack",
        ],
    },
    {
        id: "tools",
        index: "04",
        title: "Tools & workflow",
        icon: "wrench",
        note: "Using development tools and workflows for source control, project building, debugging, interface planning and application delivery, from local development through deployment.",
        items: [
            "Git & GitHub",
            "Vite",
            "Docker",
            "VS Code",
            "DevTools",
            "Figma",
            "PWA",
        ],
    },
    {
        id: "exploring",
        index: "05",
        title: "Currently exploring",
        icon: "compass",
        note: "Areas of ongoing learning and experimentation, including advanced React patterns, AI-assisted development, developer tooling and secure web development practices. These are learning interests, not claims of established expertise.",
        items: [
            "Deeper React patterns",
            "AI-assisted development workflows",
            "Developer tooling",
            "Secure web practices",
        ],
    },
];

// Projects, services and certificates are published by the existing portfolio
// backend and read through src/api/content.js — no local copies here.

export const images = {
    hero: "/images/fdd57332cf40b1b51adb6f9af54fb12a_generated_d971b2a1.png",
    about:
        "/images/2599667c01cc8b72575977cd7aa3a6f0_generated_0a3c3f2b.png",
    social:
        "/images/05867a345d5dc68996b37095b1f13c92_generated_a9ff9a7e.png",
};
