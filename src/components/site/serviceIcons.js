import { Bug, Code2, Gauge, LayoutTemplate, Plug, Sparkles, Wrench } from "lucide-react";

export const SERVICE_ICONS = {
    layout: LayoutTemplate,
    code: Code2,
    plug: Plug,
    bug: Bug,
    gauge: Gauge,
    sparkles: Sparkles,
    wrench: Wrench,
};

export function serviceIcon(name) {
    return SERVICE_ICONS[name] ?? Code2;
}