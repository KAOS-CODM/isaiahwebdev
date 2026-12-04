/**
 * Contact enquiry taxonomy. The first dropdown lists a category; the second
 * lists only that category's subcategories. The pair also builds the email
 * subject that EmailJS prepends "Contact Us:" to.
 */

export const ENQUIRY_CATEGORIES = [
    {
        value: "Website Development",
        options: ["New website", "Business website", "Portfolio website", "Web application"],
    },
    {
        value: "Website Support",
        options: [
            "Bug fixing",
            "Website audit",
            "Performance optimization",
            "Responsive design",
            "Existing website improvements",
        ],
    },
    {
        value: "Collaboration",
        options: ["Project collaboration", "Technical partnership", "Open-source contribution"],
    },
    {
        value: "Employment",
        options: ["Freelance opportunity", "Contract work", "Full-time opportunity", "Internship"],
    },
    {
        value: "Other Enquiries",
        options: ["General question", "Something else"],
    },
];

export function subcategoriesFor(category) {
    return ENQUIRY_CATEGORIES.find((entry) => entry.value === category)?.options ?? [];
}

export function enquirySubject(category, subcategory) {
    if (!category) return "";
    return subcategory ? `${category} - ${subcategory}` : category;
}