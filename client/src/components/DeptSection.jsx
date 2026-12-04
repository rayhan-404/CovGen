'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { getDept } from '@/data/departments';
import { DeptIcon } from '@/components/DeptIcon';
import { StyleCard } from '@/components/StyleCard';
/** Department gradient banner (Figma section headers). */
export function DeptBanner({ deptKey, count }) {
    const dept = getDept(deptKey);
    const bannerClass = dept.key === 'CSE'
        ? 'cov-banner'
        : dept.key === 'EEE'
            ? 'cov-green-banner'
            : dept.key === 'CIVIL'
                ? 'cov-teal-banner'
                : 'cov-amber-banner';
    return (_jsxs("div", { className: `${bannerClass} flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white shadow-[0_12px_26px_-14px_rgba(80,40,15,0.45)] sm:px-6`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "flex h-8 w-8 items-center justify-center rounded-lg bg-white/15", children: _jsx(DeptIcon, { dept: dept, className: "h-4.5 w-4.5" }) }), _jsx("h3", { className: "font-script text-xl font-bold sm:text-2xl", children: dept.label })] }), _jsxs("span", { className: "text-xs font-semibold text-white/85 sm:text-[13px]", children: [count, " style", count === 1 ? '' : 's', " available"] })] }));
}
/**
 * Department section: banner + responsive vertical grid showing ALL styles.
 * No MORE expander — every cover is visible at once, stacked up-down.
 */
export function DeptSection({ deptKey, styles, }) {
    const dept = getDept(deptKey);
    return (_jsxs("section", { className: "space-y-4", "aria-label": dept.label, children: [_jsx(DeptBanner, { deptKey: deptKey, count: styles.length }), _jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4", children: styles.map((style, i) => (_jsx(StyleCard, { style: style, index: i, deptKey: deptKey }, style._id))) })] }));
}
