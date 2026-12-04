// About page content. Drawn from Isaiah's own bio — nothing invented.

export const about = {
    intro: [
        "I'm a frontend web developer based in Abuja, Nigeria, and a Computer Science student at Abubakar Tafawa Balewa University, graduating in 2027. I started with the fundamentals — HTML, CSS and JavaScript — and moved into React, Tailwind and Node when a project needed more than a static page.",
        "Client work includes A.F. Bookstore, a bookstore inventory and availability application with a FastAPI and Node.js backend and a MongoDB database. My own builds cover authentication, dashboards, admin tooling and data handling — the unglamorous parts that make a site usable.",
        "Day to day that means turning a design into a responsive interface, fixing the layout that breaks at 768px, or improving an existing site that has become slow or hard to maintain. When the project needs it, I work across the stack too.",
    ],

    journey: [
        {
            title: "Foundations",
            body: "HTML, CSS and JavaScript first — semantic markup, layout, and getting a page to behave the same way in more than one browser.",
        },
        {
            title: "React and component work",
            body: "Moving from single pages to component-based interfaces, where structure and reuse matter as much as the visual result.",
        },
        {
            title: "Shipping full products",
            body: "Adding the backend when a project needed it: Node and Express services, MongoDB, authentication, admin tooling and payment integration.",
        },
        {
            title: "Hackathons and client work",
            body: "Building under a deadline — NimCircle for the Nimiq Mini Apps Competition, and client projects that had to work for real users.",
        },
    ],

    philosophy: [
        {
            title: "Start from the problem",
            body: "Before deciding on a layout, I want to know what the page is for and who has to use it. The interface follows from that.",
        },
        {
            title: "Build in small, maintainable pieces",
            body: "Components with clear boundaries, shared tokens instead of one-off values, and code that can be changed six months later without fear.",
        },
        {
            title: "Accessibility and performance are part of the work",
            body: "Not a final pass. Keyboard paths, contrast, focus states and page weight get checked while building, not after launch.",
        },
    ],

    approach: [
        {
            title: "Reproduce",
            body: "Understand the actual failure or requirement before touching code. Guessing costs more time than checking.",
        },
        {
            title: "Reduce",
            body: "Find the smallest change that solves the real problem, and keep the parts that already work.",
        },
        {
            title: "Verify",
            body: "Test the flow end to end — on a phone, with a keyboard, on a slow connection — not just the happy path.",
        },
        {
            title: "Document",
            body: "Leave a short note on what changed and why, so the next person isn't reconstructing decisions from commit history.",
        },
    ],

    interests: [
        "Frontend architecture and component design",
        "Accessibility and inclusive interfaces",
        "Web performance on low-bandwidth connections",
        "Developer tooling and AI-assisted workflows",
        "Fintech and payments interfaces",
        "Open-source contributions and learning in public",
    ],
};