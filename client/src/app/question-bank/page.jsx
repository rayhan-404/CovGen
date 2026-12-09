'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { SiteHeader, useSessionUser } from '@/components/SiteHeader';
import { HeroBanner } from '@/components/HeroBanner';
import { CoffeeFooter } from '@/components/CoffeeFooter';
import { DEPARTMENTS } from '@/data/departments';
import { QuestionCard } from '@/components/question/question-card';
const SAMPLE_QUESTIONS = [
    { _id: 'sample-fall-26', department: 'CSE', year: '2026', term: 'FALL', title: 'FALL-26 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-spring-26', department: 'EEE', year: '2026', term: 'SPRING', title: 'SPRING-26 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-fall-25', department: 'CIVIL', year: '2025', term: 'FALL', title: 'FALL-25 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-spring-25', department: 'BBA', year: '2025', term: 'SPRING', title: 'SPRING-25 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-fall-24', department: 'CSE', year: '2024', term: 'FALL', title: 'FALL-24 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-spring-24', department: 'EEE', year: '2024', term: 'SPRING', title: 'SPRING-24 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-fall-23', department: 'CIVIL', year: '2023', term: 'FALL', title: 'FALL-23 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
    { _id: 'sample-spring-23', department: 'BBA', year: '2023', term: 'SPRING', title: 'SPRING-23 all question', examType: 'SEM FINAL', downloads: 0, isSample: true },
];
/** Tilted final-examination paper visual (Figma stats section). */
function ExamPaperVisual() {
    return (_jsx("div", { className: "relative hidden h-[120px] w-[120px] shrink-0 md:block", "aria-hidden": true, children: _jsxs("div", { className: "absolute inset-0 rotate-[-9deg] rounded-lg bg-white p-3 shadow-[0_18px_36px_-14px_rgba(90,30,5,0.4)] ring-1 ring-black/5", children: [_jsx("p", { className: "text-center text-[6px] font-bold tracking-widest text-neutral-500", children: "NORTH WESTERN UNIVERSITY" }), _jsx("p", { className: "mt-1 text-center text-[8px] font-extrabold tracking-wide text-neutral-900", children: "FINAL EXAMINATION" }), _jsx("p", { className: "text-center text-[5px] text-neutral-500", children: "FALL SEMESTER" }), _jsx("div", { className: "mt-2 space-y-1.5", children: Array.from({ length: 9 }).map((_, i) => (_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("span", { className: "text-[5px] font-bold text-neutral-400", children: [i + 1, "."] }), _jsx("div", { className: "h-[2.5px] flex-1 rounded-full bg-neutral-200" })] }, i))) }), _jsx("p", { className: "mt-2 text-center text-[4.5px] text-neutral-400", children: "Course: CSE-1101 \u00B7 Time: 3 Hours" })] }) }));
}
function StatChip({ value, label, accent }) {
    return (_jsxs("div", { className: "rounded-2xl bg-white px-4 py-2 shadow-[0_10px_24px_-14px_rgba(80,40,15,0.3)] ring-1 ring-black/[0.04]", children: [_jsx("p", { className: "text-[11px] font-bold uppercase tracking-wide text-muted-foreground", children: label }), _jsx("p", { className: "text-[22px] font-extrabold leading-tight", style: { color: accent }, children: value })] }));
}
export default function QuestionBankPage() {
    const { user } = useSessionUser();
    const questions = SAMPLE_QUESTIONS;
    const stats = {
        papers: questions.length,
        latest: 'FALL 2026',
        departments: new Set(questions.map((question) => question.department)).size,
    };
    const loading = false;
    const [deptFilter, setDeptFilter] = useState('ALL');
    const [yearFilter, setYearFilter] = useState('ALL');
    const [termFilter, setTermFilter] = useState('ALL');
    const [query, setQuery] = useState('');
    // distinct years/terms present in the data (sorted newest first)
    const years = useMemo(() => Array.from(new Set(questions.map((q) => q.year).filter(Boolean))).sort((a, b) => Number(a) && Number(b) ? Number(b) - Number(a) : b.localeCompare(a)), [questions]);
    const terms = useMemo(() => Array.from(new Set(questions.map((q) => q.term).filter(Boolean))), [questions]);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return questions.filter((item) => {
            const matchDept = deptFilter === 'ALL' || item.department === deptFilter;
            const matchYear = yearFilter === 'ALL' || item.year === yearFilter;
            const matchTerm = termFilter === 'ALL' || item.term === termFilter;
            const matchQuery = !q ||
                item.title.toLowerCase().includes(q) ||
                (item.courseCode || '').toLowerCase().includes(q) ||
                item.year.toLowerCase().includes(q) ||
                item.term.toLowerCase().includes(q);
            return matchDept && matchYear && matchTerm && matchQuery;
        });
    }, [questions, deptFilter, yearFilter, termFilter, query]);
    const sections = useMemo(() => DEPARTMENTS.map((dept) => ({
        deptKey: dept.key,
        items: filtered
            .filter((item) => item.department === dept.key)
            .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0)),
    })).filter((sec) => sec.items.length > 0), [filtered]);
    const hasActiveFilters = deptFilter !== 'ALL' || yearFilter !== 'ALL' || termFilter !== 'ALL' || query.trim() !== '';
    function clearFilters() {
        setDeptFilter('ALL');
        setYearFilter('ALL');
        setTermFilter('ALL');
        setQuery('');
    }
    return (_jsxs("div", { className: "flex min-h-screen flex-col bg-cov-cream", children: [_jsx(SiteHeader, { user: user }), _jsxs("main", { className: "mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8", children: [_jsx(Link, { to: "/", className: "block transition-transform hover:scale-[1.005] focus-visible:outline-none", children: _jsx(HeroBanner, { title: "Cover Page Generator", subtitle: "Design your assignment cover in seconds \u2014 pick a style and download.", visual: _jsx("div", { className: "relative h-[110px] w-[92px]", "aria-hidden": true, children: _jsxs("div", { className: "absolute inset-0 rotate-[-5deg] rounded-lg bg-[#f4f2ef] p-2.5 shadow-[0_16px_32px_-12px_rgba(90,30,5,0.5)]", children: [_jsx("p", { className: "text-center text-[5px] font-bold tracking-widest text-neutral-500", children: "NORTH WESTERN UNIVERSITY" }), _jsx("div", { className: "mx-auto mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-neutral-800", children: _jsx("span", { className: "text-[4px] font-extrabold text-neutral-800", children: "NWU" }) }), _jsxs("p", { className: "mt-1 text-center text-[7px] font-extrabold leading-tight text-neutral-900", children: ["North Western", _jsx("br", {}), "University"] }), _jsx("div", { className: "mx-auto mt-1 h-px w-14 bg-neutral-800" }), _jsxs("p", { className: "mt-1.5 text-center text-[4px] font-bold tracking-[0.2em] text-neutral-700", children: ["ASSIGNMENT", _jsx("br", {}), "COVER PAGE"] }), _jsx("div", { className: "mt-1.5 space-y-1", children: [92, 80, 88, 70].map((w, i) => (_jsx("div", { className: "h-[2.5px] rounded-full bg-neutral-300", style: { width: `${w}%` } }, i))) })] }) }) }) }), _jsxs("div", { className: "flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { className: "flex items-center gap-5", children: [_jsx(ExamPaperVisual, {}), _jsxs("div", { className: "flex gap-3", children: [_jsx(StatChip, { value: String(stats?.papers ?? '—'), label: "Available Papers", accent: "#e8551e" }), _jsx(StatChip, { value: stats?.latest ?? '—', label: "Latest Update", accent: "#e8551e" }), _jsx(StatChip, { value: String(stats?.departments ?? '—'), label: "Departments", accent: "#e8551e" })] })] }), _jsxs("div", { className: "flex flex-col gap-4 lg:items-end", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("span", { className: "text-xl font-extrabold tracking-wide text-foreground/85", children: "DEPARTMENT" }), _jsx("div", { className: "flex flex-wrap gap-2", role: "group", "aria-label": "Filter questions by department", children: [{ key: 'ALL', short: 'All', color: '#9fd6b9' }, ...DEPARTMENTS].map((d) => {
                                                    const active = deptFilter === d.key;
                                                    return (_jsx("button", { type: "button", onClick: () => setDeptFilter(d.key), "aria-pressed": active, className: `rounded-full border px-4 py-1.5 text-[13px] font-bold transition-all ${active
                                                            ? 'border-transparent bg-[#1d1d1f] text-white shadow-md'
                                                            : 'border-cov-line bg-white text-foreground/75 hover:border-cov-orange/40 hover:text-foreground'}`, children: d.short }, d.key));
                                                }) })] }), _jsxs("div", { className: "flex w-full max-w-xl items-center gap-3", children: [_jsx("span", { className: "text-xl font-extrabold tracking-wide text-foreground/85", children: "SEARCH" }), _jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground", "aria-hidden": true }), _jsx(Input, { value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Search course, title or year", "aria-label": "Search questions", className: "h-11 rounded-xl border-cov-line bg-white pl-10 text-[15px] shadow-sm" })] })] }), years.length > 1 && (_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("span", { className: "text-xl font-extrabold tracking-wide text-foreground/85", children: "YEAR" }), _jsx("div", { className: "flex flex-wrap gap-2", role: "group", "aria-label": "Filter questions by year", children: ['ALL', ...years].map((y) => {
                                                    const active = yearFilter === y;
                                                    return (_jsx("button", { type: "button", onClick: () => setYearFilter(y), "aria-pressed": active, className: `rounded-full border px-4 py-1.5 text-[13px] font-bold transition-all ${active
                                                            ? 'border-transparent bg-[#1d1d1f] text-white shadow-md'
                                                            : 'border-cov-line bg-white text-foreground/75 hover:border-cov-orange/40 hover:text-foreground'}`, children: y === 'ALL' ? 'All' : y }, y));
                                                }) })] })), terms.length > 1 && (_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("span", { className: "text-xl font-extrabold tracking-wide text-foreground/85", children: "TERM" }), _jsx("div", { className: "flex flex-wrap gap-2", role: "group", "aria-label": "Filter questions by term", children: ['ALL', ...terms].map((t) => {
                                                    const active = termFilter === t;
                                                    return (_jsx("button", { type: "button", onClick: () => setTermFilter(t), "aria-pressed": active, className: `rounded-full border px-4 py-1.5 text-[13px] font-bold transition-all ${active
                                                            ? 'border-transparent bg-[#1d1d1f] text-white shadow-md'
                                                            : 'border-cov-line bg-white text-foreground/75 hover:border-cov-orange/40 hover:text-foreground'}`, children: t === 'ALL' ? 'All' : t }, t));
                                                }) })] }))] })] }), loading ? (_jsxs("div", { className: "space-y-8", "aria-hidden": true, children: [_jsx(Skeleton, { className: "h-[130px] w-full rounded-[28px]" }), _jsx("div", { className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3", children: Array.from({ length: 6 }).map((_, i) => (_jsx(Skeleton, { className: "h-[220px] rounded-2xl" }, i))) })] })) : sections.length === 0 && hasActiveFilters ? (_jsxs("div", { className: "mx-auto max-w-lg rounded-[28px] border border-dashed border-cov-line bg-white/70 px-8 py-14 text-center", children: [_jsx("p", { className: "font-script text-3xl font-bold text-primary", children: "No papers match your filters\u2026" }), _jsx("p", { className: "mt-3 text-[15px] leading-relaxed text-muted-foreground", children: "Try a different year, term or department \u2014 or clear the filters to see everything." }), _jsx("button", { type: "button", onClick: clearFilters, className: "mt-6 rounded-xl bg-primary px-6 py-3 text-[15px] font-semibold text-white shadow-md transition hover:bg-cov-orange-dark", children: "Clear all filters" })] })) : sections.length === 0 ? (_jsxs("div", { className: "mx-auto max-w-lg rounded-[28px] border border-dashed border-cov-line bg-white/70 px-8 py-14 text-center", children: [_jsx("p", { className: "font-script text-3xl font-bold text-primary", children: "No papers here yet\u2026" }), _jsx("p", { className: "mt-3 text-[15px] leading-relaxed text-muted-foreground", children: "Admins can upload previous years' questions from the Admin Panel \u2014 with a preview screenshot and a Google Drive PDF link." })] })) : (_jsx("div", { className: "space-y-12", children: sections.map((sec) => {
                            const dept = DEPARTMENTS.find((d) => d.key === sec.deptKey);
                            return (_jsxs("section", { className: "space-y-5", "aria-label": `${dept.short} question papers`, children: [_jsxs("h2", { className: "text-4xl font-black tracking-tight sm:text-5xl", style: { color: dept.color }, children: [_jsx(Sparkles, { className: "mb-2 inline h-7 w-7", "aria-hidden": true }), " ", dept.short] }), _jsx("div", { className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3", children: sec.items.map((q) => (_jsx(QuestionCard, { q: q }, q._id))) })] }, sec.deptKey));
                        }) }))] }), _jsx(CoffeeFooter, { userName: user?.name })] }));
}
