'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Building2, FileStack, Paintbrush, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
const TONES = {
    orange: { icon: 'bg-cov-orange-light text-cov-orange-dark', value: 'text-cov-orange' },
    green: { icon: 'bg-cov-green/10 text-cov-green', value: 'text-cov-green' },
    teal: { icon: 'bg-cov-teal/10 text-cov-teal', value: 'text-cov-teal' },
    amber: { icon: 'bg-cov-amber/10 text-cov-amber', value: 'text-cov-amber' },
};
export function StatsRow({ stats, styleTotal, publishedTotal, loading }) {
    const cards = [
        {
            label: 'Total Cover Styles',
            value: styleTotal,
            sub: publishedTotal !== null && styleTotal !== null
                ? `${publishedTotal} of ${styleTotal} published`
                : 'Drafts plus published',
            icon: Paintbrush,
            tone: 'orange',
        },
        {
            label: 'Question Papers',
            value: stats?.papers ?? null,
            sub: stats ? `Latest: ${stats.latest}` : 'Uploaded papers',
            icon: FileStack,
            tone: 'green',
        },
        {
            label: 'Registered Students',
            value: stats?.students ?? null,
            sub: 'Signed-up accounts',
            icon: Users,
            tone: 'teal',
        },
        {
            label: 'Departments',
            value: stats?.departments ?? null,
            sub: 'CSE · EEE · CIVIL · BBA',
            icon: Building2,
            tone: 'amber',
        },
    ];
    return (_jsx("section", { "aria-label": "Admin dashboard statistics", className: "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4", children: cards.map((card) => {
            const tone = TONES[card.tone];
            const Icon = card.icon;
            return (_jsx(Card, { className: "rounded-2xl border-cov-line bg-white shadow-[0_16px_36px_-24px_rgba(34,26,21,0.35)]", children: _jsx(CardContent, { className: "p-4 sm:p-5", children: _jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[11px]", children: card.label }), loading ? (_jsx(Skeleton, { className: "mt-2 h-8 w-14 bg-cov-cream-deep" })) : (_jsx("p", { className: `mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl ${tone.value}`, children: card.value ?? '—' })), _jsx("p", { className: "mt-1 truncate text-[10px] text-muted-foreground sm:text-[11px]", children: card.sub })] }), _jsx("span", { className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone.icon}`, "aria-hidden": "true", children: _jsx(Icon, { className: "h-4.5 w-4.5" }) })] }) }) }, card.label));
        }) }));
}
