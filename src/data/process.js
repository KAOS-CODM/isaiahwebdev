// How a project runs. Describes the working method only — no invented
// clients, timelines or numbers.

export const processIntro = [
    "Most of the problems in a frontend project show up before a line of code is written: an unclear goal, a page nobody defined the states for, or a design that was never tested at 360px. So the work starts with the requirement, and the interface follows from it.",
    "This page describes how a project runs from the first message to launch — what happens at each stage, what you get, and what I need from you. It applies whether you're starting from nothing or fixing a site that already exists.",
];

export const processSteps = [
    {
        title: "First conversation",
        body: "We start with what the site is for: who uses it, what they need to be able to do, and what already exists. I ask for examples you like and ones you don't, because \"clean and modern\" means different things to different people. No code at this stage — just enough context to know whether the job is a build, a repair or a redesign.",
    },
    {
        title: "Scope and plan",
        body: "You get a written scope: the pages, the states each one needs, what's included and what isn't, and the order things ship in. Stack decisions follow from the requirement rather than habit — a brochure site doesn't need a database, and an existing backend stays exactly where it is if it already works.",
    },
    {
        title: "Build in stages",
        body: "Work moves in reviewable pieces instead of one large reveal: layout and design tokens first, then the components, then the data wiring. Each stage is something you can open in a browser and react to early, which keeps expensive surprises to a minimum.",
    },
    {
        title: "Test on real conditions",
        body: "Every flow is checked on a phone, with a keyboard, and on a slow connection — not just the happy path on a fast desktop. Contrast, focus states and tap targets are part of that pass rather than a cleanup afterwards.",
    },
    {
        title: "Launch and handover",
        body: "Deployment, a short note on how the site is built and how to change the content yourself, and the repository left in a state someone else can pick up. If you need changes six months later, you know where everything lives and why it was built that way.",
    },
];

export const processTools = [
    "HTML5",
    "CSS3",
    "JavaScript",
    "React",
    "Tailwind CSS",
    "Node.js",
    "Express",
    "MongoDB",
    "REST APIs",
    "Git & GitHub",
    "Figma",
    "Vite",
];

export const processExpectations = [
    {
        title: "What I need from you",
        body: "The goal, any content you already have, and access to the domain or repository if the site already exists. Decisions get asked for early rather than assumed.",
    },
    {
        title: "What you get back",
        body: "A responsive interface that holds up on a real device, a short written note on how it works, and the source code in your repository — not locked into a page builder.",
    },
    {
        title: "How changes are handled",
        body: "Fixes and small additions are quoted separately once the main build is done, so the scope of the first phase stays predictable for both sides.",
    },
];