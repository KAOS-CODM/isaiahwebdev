import { ArrowUpRight, Github, Mail, MessageCircle } from "lucide-react";

export default function SocialIcon({ name, className = "h-4 w-4" }) {
    if (name === "github") return <Github className={className} aria-hidden="true" />;
    if (name === "mail") return <Mail className={className} aria-hidden="true" />;
    if (name === "message") return <MessageCircle className={className} aria-hidden="true" />;
    if (name === "x") {
        return (
            <span className={`${className} flex items-center justify-center font-mono text-[0.95em] leading-none`} aria-hidden="true">
                X
            </span>
        );
    }
    return <ArrowUpRight className={className} aria-hidden="true" />;
}