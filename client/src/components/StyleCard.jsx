'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowRight } from 'lucide-react';
import { getDept } from '@/data/departments';
/**
 * Fallback miniature cover mockup (only used when a style has no thumbnail):
 * white tilted paper with NWU roundel, ASSIGNMENT caption, placeholder
 * lines and a department-colored accent bar.
 */
function MiniCoverMockup({ color }) {
    return (_jsxs("div", { className: "w-[116px] rotate-[-5deg] rounded-[4px] bg-white p-3.5 shadow-[0_12px_26px_-10px_rgba(90,40,10,0.45)] ring-1 ring-black/5 transition-transform duration-500 group-hover:rotate-[-3deg] group-hover:scale-[1.04]", children: [_jsx("div", { className: "mx-auto flex h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] border-neutral-400 bg-white", children: _jsx("span", { className: "text-[6px] font-extrabold tracking-[0.08em] text-neutral-500", children: "NWU" }) }), _jsx("p", { className: "mt-2.5 text-center text-[6.5px] font-extrabold tracking-[0.16em] text-neutral-700", children: "ASSIGNMENT" }), _jsx("div", { className: "mt-2.5 space-y-[4.5px]", children: [88, 70, 80, 58].map((w, i) => (_jsx("div", { className: "mx-auto h-[3px] rounded-full bg-neutral-200", style: { width: `${w}%` } }, i))) }), _jsx("div", { className: "mx-auto mt-3 h-[3.5px] w-[74%] rounded-full", style: { background: color } })] }));
}
export function StyleCard({ style, index, deptKey, }) {
    const dept = getDept(deptKey);
    const number = String(index + 1).padStart(2, '0');
    return (_jsxs("a", { href: `/editor?style=${style._id}`, className: "group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_-14px_rgba(80,40,15,0.25)] ring-1 ring-black/[0.04] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(80,40,15,0.35)]", "aria-label": `${style.name} — open in editor`, children: [_jsxs("div", { className: "relative h-[200px] overflow-hidden", style: { background: dept.tint }, children: [_jsx("span", { className: "pointer-events-none absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-black/[0.05]", "aria-hidden": true }), _jsx("span", { className: "cov-ghost-number pointer-events-none absolute -top-4 left-1 z-0 text-[92px] leading-none", style: { color: dept.ghost, opacity: 0.2 }, "aria-hidden": true, children: number }), _jsx("div", { className: "relative z-10 flex h-full items-center justify-center", children: style.thumbnail ? (
                        /* straight render — rotating a downscaled raster image makes edges/text jagged */
                        _jsx("img", { src: style.thumbnail, alt: `${style.name} cover preview`, className: "aspect-[794/1123] w-[120px] rounded-[4px] bg-white object-cover shadow-[0_12px_26px_-10px_rgba(90,40,10,0.45)] ring-1 ring-black/5 transition-transform duration-500 group-hover:scale-[1.04]", loading: "lazy" })) : (_jsx(MiniCoverMockup, { color: dept.color })) })] }), _jsxs("div", { className: "flex items-center justify-between gap-2.5 border-t border-black/[0.04] bg-white px-3.5 py-2.5", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-[13.5px] font-bold text-foreground", children: style.name }), _jsx("p", { className: "truncate text-[11px] font-medium text-muted-foreground", children: style.category })] }), _jsx("span", { className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-300 group-hover:translate-x-0.5", style: { background: dept.tint, color: dept.color }, children: _jsx(ArrowRight, { className: "h-4 w-4" }) })] })] }));
}
