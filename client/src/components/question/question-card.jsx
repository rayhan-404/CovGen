'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Eye, FileDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getDept } from '@/data/departments';
/** Mini CSS mock of an exam paper — used when a question has no screenshot. */
function QuestionMock() {
    return (_jsx("div", { className: "flex h-full w-full items-center justify-center bg-[#f2efe9] p-2.5", children: _jsxs("div", { className: "h-full w-full rotate-[-2deg] rounded-md bg-white p-2 shadow-[0_8px_20px_-10px_rgba(60,30,10,0.35)] ring-1 ring-black/5", children: [_jsx("p", { className: "text-center text-[4.5px] font-bold tracking-widest text-neutral-500", children: "NORTH WESTERN UNIVERSITY" }), _jsx("p", { className: "mt-1 text-center text-[5.5px] font-extrabold tracking-wide text-neutral-900", children: "FINAL EXAMINATION" }), _jsx("p", { className: "text-center text-[4px] text-neutral-500", children: "FALL SEMESTER 2024" }), _jsx("div", { className: "mt-1.5 space-y-1", children: [96, 92, 88, 94, 90, 86, 92, 84].map((w, i) => (_jsx("div", { className: "h-[2.5px] rounded-full bg-neutral-200", style: { width: `${w}%` } }, i))) })] }) }));
}
export function QuestionCard({ q }) {
    const dept = getDept(q.department);
    const [busy, setBusy] = useState(false);
    async function downloadPdf() {
        if (q.isSample)
            return;
        setBusy(true);
        try {
            const res = await fetch(`/api/questions/${q._id}/download`, { method: 'POST' });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.error || 'Could not start the download.');
                return;
            }
            window.open(data.downloadUrl, '_blank', 'noopener,noreferrer');
            toast.success('Opening PDF download…');
        }
        catch {
            toast.error('Network error. Please try again.');
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("article", { className: "group relative flex items-stretch gap-4 overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_28px_-14px_rgba(80,40,15,0.22)] ring-1 ring-black/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(80,40,15,0.32)]", children: [_jsxs("div", { className: "relative h-[110px] w-[88px] shrink-0 overflow-hidden rounded-xl", children: [q.screenshot ? (_jsx("img", { src: q.screenshot, alt: `${q.title} preview`, className: "h-full w-full object-cover object-top", loading: "lazy" })) : (_jsx(QuestionMock, {})), _jsx("span", { className: "absolute -bottom-1 -left-1 flex h-[46px] w-[46px] items-center justify-center rounded-full rounded-tl-none text-center text-[8px] font-extrabold leading-[1.15] text-white shadow-md", style: { background: `linear-gradient(140deg, ${dept.color}, ${dept.colorDark})` }, children: q.examType.split(' ').map((w) => (_jsx("span", { className: "block", children: w }, w))) })] }), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col justify-between py-0.5", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-[19px] font-extrabold leading-snug text-foreground", children: q.title }), _jsxs("p", { className: "mt-1 text-xs font-medium text-muted-foreground", children: [q.term, " ", q.year, q.courseCode ? ` · ${q.courseCode}` : '', " \u00B7 ", q.downloads, " downloads"] })] }), _jsxs("div", { className: "mt-2 flex items-center gap-2.5", children: [_jsxs("button", { type: "button", onClick: () => window.open(q.driveLink, '_blank', 'noopener,noreferrer'), className: "rounded-lg border border-cov-line px-5 py-1.5 text-[13px] font-semibold text-foreground/80 transition hover:border-cov-orange/50 hover:text-foreground", "aria-label": `View ${q.title} on Google Drive`, children: [_jsx(Eye, { className: "mr-1.5 inline h-3.5 w-3.5" }), " View"] }), _jsxs("button", { type: "button", onClick: downloadPdf, disabled: busy, className: "rounded-lg bg-[#1d1d1f] px-5 py-1.5 text-[13px] font-semibold text-white transition hover:bg-black disabled:opacity-60", "aria-label": `Download PDF of ${q.title}`, children: [busy ? _jsx(Loader2, { className: "mr-1.5 inline h-3.5 w-3.5 animate-spin" }) : _jsx(FileDown, { className: "mr-1.5 inline h-3.5 w-3.5" }), "PDF"] })] })] })] }));
}
