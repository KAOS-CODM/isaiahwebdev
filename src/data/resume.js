// Résumé content. Everything here is verifiable from Isaiah's own portfolio,
// résumé page and public profiles — no employers, dates or awards are invented.
// Certificates themselves are published by the backend and read on /certificates.

export const resume = {
    summary:
        "Frontend-focused web developer based in Abuja, Nigeria, building responsive interfaces with HTML, CSS, JavaScript and React, with enough backend experience in Node, Express and MongoDB to finish a product. Currently studying Computer Science at Abubakar Tafawa Balewa University, graduating in 2027.",

    // Real file hosted on the existing site.
    download: {
        href: "/docs/Isaiah_Adelowo_CV.pdf",
        label: "Download résumé (PDF)",
        note: "PDF copy of my résumé.",
    },

    education: [
        {
            qualification: "B.Tech, Computer Science",
            institution: "Abubakar Tafawa Balewa University (ATBU)",
            period: "Expected 2027",
            location: "Nigeria",
            points: ["Computer science fundamentals alongside frontend development work."],
        },
    ],

    experience: [
        {
            role: "Frontend developer — client and personal projects",
            org: "Independent",
            period: "Ongoing",
            points: [
                "Client work on A.F. Bookstore, a bookstore inventory and availability application with a FastAPI and Node.js backend and a MongoDB database.",
                "Built PRAROZ, a recipe platform with submissions, admin approval and Cloudinary image handling.",
                "Built Kaossub and Kaostech, both with authentication, dashboards, admin panels and profile management.",
                "Entered NimCircle, a group savings mini app, in the Nimiq Mini Apps Competition.",
            ],
        },
    ],

    certifications: {
        note: "Certificates are published through the content API and listed on the certificates page, with issuer, dates and verification links where the issuer provides them.",
        href: "/certificates",
    },
};