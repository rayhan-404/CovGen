'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calendar, Download, Loader2, LockKeyhole, RotateCcw, UserRound, BookOpen, GraduationCap, FileText, UserCheck, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { toast } from 'sonner';
import { SiteHeader, useSessionUser } from '@/components/SiteHeader';
import { CoffeeFooter } from '@/components/CoffeeFooter';
import { buildPreviewDocument } from '@/lib/cover-template';
import { DEPT_FULL_NAMES, getDept } from '@/data/departments';
import { getLocalCoverStyle } from '@/data/cover-styles';
import { canvasToA4Pdf } from '@/components/editor/pdf-export';
const A4_W = 794;
const A4_H = 1123;
const GUEST_PROFILE = { name: '' };
function draftKey(styleId) {
    return `covgen_draft_${styleId}`;
}
function todayDDMMYYYY() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
function fieldIcon(key) {
    const k = key.toLowerCase();
    if (k.includes('teacher') || k.includes('sir'))
        return _jsx(UserCheck, { className: "h-4 w-4" });
    if (k.includes('course') || k.includes('title'))
        return _jsx(BookOpen, { className: "h-4 w-4" });
    if (k.includes('date'))
        return _jsx(Calendar, { className: "h-4 w-4" });
    if (k.includes('name'))
        return _jsx(UserRound, { className: "h-4 w-4" });
    if (k.includes('sem') || k.includes('section'))
        return _jsx(GraduationCap, { className: "h-4 w-4" });
    return _jsx(FileText, { className: "h-4 w-4" });
}
function StepIndicator({ step }) {
    return (_jsxs("div", { className: "flex items-center gap-2 text-[11px] font-bold tracking-wider", "aria-label": `Step ${step} of 2`, children: [_jsxs("span", { className: step === 1 ? 'text-cov-green' : 'text-muted-foreground/50', children: ["STEP ", step === 1 ? '01' : '01'] }), _jsx("span", { className: `h-[3px] w-12 rounded-full transition-colors ${step >= 1 ? 'bg-cov-orange' : 'bg-cov-line'}` }), _jsx("span", { className: `h-[3px] w-12 rounded-full transition-colors ${step >= 2 ? 'bg-cov-orange' : 'bg-cov-line'}` }), _jsx("span", { className: step === 2 ? 'text-cov-green' : 'text-muted-foreground/50', children: "02" })] }));
}
function FieldInput({ field, value, onChange, error, }) {
    const key = field.key.toLowerCase();
    const inputCls = `h-11 rounded-xl border-input bg-cov-cream/40 pl-10 text-[15px] ${error ? 'border-destructive ring-2 ring-destructive/30' : ''}`;
    if (field.options) {
        return (_jsxs(Select, { value: value, onValueChange: onChange, children: [_jsx(SelectTrigger, { className: `${inputCls} pl-3`, children: _jsx(SelectValue, { placeholder: field.label }) }), _jsx(SelectContent, { children: field.options.map((option) => (_jsx(SelectItem, { value: option.value, children: option.label }, option.value))) })] }));
    }
    if (key === 'assignmenttype') {
        return (_jsxs(Select, { value: value, onValueChange: onChange, children: [_jsx(SelectTrigger, { className: `${inputCls} pl-3`, children: _jsxs("span", { className: "flex w-full items-center gap-2", children: [_jsx(FileText, { className: "h-4 w-4 shrink-0 text-muted-foreground" }), _jsx(SelectValue, { placeholder: "Select type" })] }) }), _jsx(SelectContent, { children: ['Assignment', 'Lab Report', 'Presentation', 'Term Paper', 'Project Report'].map((t) => (_jsx(SelectItem, { value: t, children: t }, t))) })] }));
    }
    if (key.includes('designation')) {
        return (_jsx(Textarea, { value: value, onChange: (e) => onChange(e.target.value), placeholder: "e.g. Assistant Professor", rows: 2, className: `rounded-xl border-input bg-cov-cream/40 pl-10 pt-3 text-[15px] ${error ? 'border-destructive ring-2 ring-destructive/30' : ''}` }));
    }
    return (_jsx(Input, { value: value, onChange: (e) => onChange(e.target.value), placeholder: key.includes('date')
            ? 'dd/mm/yyyy'
            : key.includes('code')
                ? 'e.g. CSE 1101'
                : field.label, "aria-invalid": error || undefined, className: inputCls }));
}
function EditorInner() {
    const [params] = useSearchParams();
    const styleId = params.get('style');
    const localStyle = getLocalCoverStyle(styleId);
    const { user: sessionUser, loading: userLoading } = useSessionUser();
    const user = sessionUser || (localStyle ? GUEST_PROFILE : null);
    const [remoteStyle, setRemoteStyle] = useState(null);
    const style = localStyle || remoteStyle;
    const [styleLoading, setStyleLoading] = useState(() => Boolean(styleId && !localStyle));
    const [step, setStep] = useState(1);
    const [values, setValues] = useState({});
    const [downloading, setDownloading] = useState(false);
    const [showErrors, setShowErrors] = useState(false);
    const iframeRef = useRef(null);
    const previewWrapRef = useRef(null);
    const [scale, setScale] = useState(1);
    const [previewH, setPreviewH] = useState(1123);
    const autoFields = useMemo(
        () => (sessionUser ? style?.fields.filter((f) => f.auto) : []) ?? [],
        [style, sessionUser],
    );
    const manualFields = useMemo(
        () => style?.fields.filter((f) => !f.auto || !sessionUser) ?? [],
        [style, sessionUser],
    );
    // load style
    useEffect(() => {
        if (localStyle)
            return;
        if (!styleId)
            return;
        let alive = true;
        fetch(`/api/styles/${styleId}`)
            .then((r) => r.json())
            .then((d) => {
            if (alive && d.style)
                setRemoteStyle(d.style);
        })
            .catch(() => alive && setRemoteStyle(null))
            .finally(() => alive && setStyleLoading(false));
        return () => {
            alive = false;
        };
    }, [localStyle, styleId]);
    // initialize values when both style + profile ready (restoring saved draft)
    useEffect(() => {
        if (!style)
            return;
        const profile = user;
        const init = {};
        for (const f of style.fields) {
            const k = f.key.toLowerCase();
            if (f.auto) {
                if (k === 'studentname')
                    init[f.key] = profile?.name || f.defaultValue || '';
                else if (k === 'studentid')
                    init[f.key] = profile?.studentId || f.defaultValue || '';
                else if (k === 'department')
                    init[f.key] = profile?.department || f.defaultValue || '';
                else if (k === 'section')
                    init[f.key] = profile?.section || f.defaultValue || '';
                else if (k === 'semester')
                    init[f.key] = profile?.semester || f.defaultValue || '';
                else if (k === 'universityname')
                    init[f.key] = profile?.university || f.defaultValue || 'North Western University';
                else
                    init[f.key] = '';
            }
            else if (k === 'assignmenttype')
                init[f.key] = f.defaultValue || 'Assignment';
            else if (k === 'submissiondate')
                init[f.key] = f.defaultValue || todayDDMMYYYY();
            else if (k === 'departmentfull')
                init[f.key] = DEPT_FULL_NAMES[profile?.department || ''] || f.defaultValue || '';
            else
                init[f.key] = f.defaultValue || '';
        }
        // overlay the user's saved draft (if any) so a refresh keeps their work
        if (styleId) {
            try {
                const saved = localStorage.getItem(draftKey(styleId));
                if (saved) {
                    const draft = JSON.parse(saved);
                    for (const [k, v] of Object.entries(draft)) {
                        if (typeof v === 'string' && v) {
                            init[k] = k === 'assignmentType' && v.toUpperCase() === 'ASSIGNMENT'
                                ? 'Assignment'
                                : v;
                        }
                    }
                }
            }
            catch {
                /* corrupt draft — start fresh */
            }
        }
        setValues(init);
    }, [style, user, styleId]);
    // update a field value and persist the draft as we type
    const updateValue = useCallback((key, v) => {
        setValues((s) => {
            // Radix Select emits an empty string right after mount — never let it wipe a filled value
            if (key.toLowerCase() === 'assignmenttype' && !v && s[key])
                return s;
            const nextVals = { ...s, [key]: v };
            if (styleId) {
                try {
                    localStorage.setItem(draftKey(styleId), JSON.stringify(nextVals));
                }
                catch {
                    /* storage full/blocked — ignore */
                }
            }
            return nextVals;
        });
    }, [styleId]);
    // validate required fields, then move to the preview step
    function goPreview() {
        if (!style)
            return;
        const missing = style.fields.filter((f) => f.required && !(values[f.key] ?? '').trim());
        if (missing.length > 0) {
            setShowErrors(true);
            const names = missing.map((f) => f.label).join(', ');
            toast.error(`Please fill: ${names}`);
            document
                .getElementById(`f-${missing[0].key}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        setShowErrors(false);
        setStep(2);
    }
    const refreshPreview = useCallback(() => {
        if (!style || !iframeRef.current)
            return;
        const doc = buildPreviewDocument(style.htmlCode, values);
        iframeRef.current.srcdoc = doc;
    }, [style, values]);
    // update iframe when entering preview step or values change
    useEffect(() => {
        if (step !== 2)
            return;
        let frameId;
        const updateWhenMounted = () => {
            if (iframeRef.current) {
                refreshPreview();
                return;
            }
            frameId = requestAnimationFrame(updateWhenMounted);
        };
        frameId = requestAnimationFrame(updateWhenMounted);
        return () => cancelAnimationFrame(frameId);
    }, [step, refreshPreview]);
    // keep viewport at the top when moving between steps
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [step]);
    // scale preview to container width AND viewport height so the whole A4
    // page stays visible at once (zoom-to-fit), never larger than 100%
    useEffect(() => {
        function onResize() {
            const wrap = previewWrapRef.current;
            if (!wrap)
                return;
            const scaleW = Math.min(1, wrap.clientWidth / A4_W);
            // reserve space for header, toolbar, paddings and caption around the sheet
            const reserved = 240;
            const scaleH = Math.max(0.3, (window.innerHeight - reserved) / A4_H);
            setScale(Math.min(scaleW, scaleH));
        }
        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [step]);
    function handleIframeLoad() {
        try {
            const doc = iframeRef.current?.contentDocument;
            if (!doc)
                return;
            const sheet = doc.querySelector('.a4-sheet');
            const h = Math.max(sheet?.scrollHeight ?? 0, doc.body?.scrollHeight ?? 0, 1123);
            setPreviewH(Math.max(h, 1123));
        }
        catch {
            /* cross-origin guard — same-origin anyway */
        }
    }
    async function downloadPdf() {
        const iframe = iframeRef.current;
        if (!iframe || !style)
            return;
        setDownloading(true);
        try {
            const doc = iframe.contentDocument;
            const target = doc?.querySelector('.a4-sheet') || doc?.body;
            if (!doc || !target)
                throw new Error('Preview not ready');
            const { default: html2canvas } = await import('html2canvas-pro');
            const canvas = await html2canvas(target, {
                scale: 2.4,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
            });
            canvasToA4Pdf(canvas, { studentId: values.studentId || '', styleName: style.name });
            toast.success('Cover page downloaded as PDF!');
        }
        catch (err) {
            console.error(err);
            toast.error('Could not generate the PDF. Please try again.');
        }
        finally {
            setDownloading(false);
        }
    }
    function resetForm() {
        if (!style)
            return;
        const profile = user;
        if (styleId) {
            try {
                localStorage.removeItem(draftKey(styleId));
            }
            catch {
                /* ignore */
            }
        }
        setShowErrors(false);
        const init = {};
        for (const f of style.fields) {
            const k = f.key.toLowerCase();
            if (f.auto) {
                if (k === 'studentname')
                    init[f.key] = profile?.name || f.defaultValue || '';
                else if (k === 'studentid')
                    init[f.key] = profile?.studentId || f.defaultValue || '';
                else if (k === 'department')
                    init[f.key] = profile?.department || f.defaultValue || '';
                else if (k === 'section')
                    init[f.key] = profile?.section || f.defaultValue || '';
                else if (k === 'semester')
                    init[f.key] = profile?.semester || f.defaultValue || '';
                else if (k === 'universityname')
                    init[f.key] = profile?.university || f.defaultValue || 'North Western University';
                else
                    init[f.key] = '';
            }
            else if (k === 'assignmenttype')
                init[f.key] = f.defaultValue || 'Assignment';
            else if (k === 'submissiondate')
                init[f.key] = f.defaultValue || todayDDMMYYYY();
            else if (k === 'departmentfull')
                init[f.key] = DEPT_FULL_NAMES[profile?.department || ''] || f.defaultValue || '';
            else
                init[f.key] = f.defaultValue || '';
        }
        setValues(init);
        toast.info('Form reset to defaults.');
    }
    // ── loading gate ──
    if (userLoading || styleLoading) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-cov-cream", children: _jsxs("div", { className: "flex items-center gap-3 text-muted-foreground", children: [_jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }), _jsx("span", { className: "font-medium", children: "Loading editor\u2026" })] }) }));
    }
    // ── auth gate ──
    if (!user && !localStyle) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-cov-cream px-4", children: _jsxs("div", { className: "w-full max-w-md rounded-[28px] border border-cov-line bg-white px-8 py-12 text-center shadow-[0_24px_60px_-24px_rgba(150,60,20,0.35)]", children: [_jsx("span", { className: "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary", children: _jsx(LockKeyhole, { className: "h-7 w-7" }) }), _jsx("h1", { className: "mt-5 font-script text-3xl font-bold text-cov-green", children: "Login first, please\u2026" }), _jsx("p", { className: "mt-3 text-[15px] leading-relaxed text-muted-foreground", children: "Cover page editing needs your student profile so name, ID, department, section and semester can auto-fill." }), _jsx(Button, { asChild: true, className: "mt-6 h-12 w-full rounded-2xl bg-primary text-[15px] font-semibold hover:bg-cov-orange-dark", children: _jsx(Link, { to: styleId ? `/login?next=${encodeURIComponent(`/editor?style=${styleId}`)}` : '/login', children: "Log in / Create account" }) })] }) }));
    }
    // ── missing / invalid style ──
    if (!style) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-cov-cream px-4", children: _jsxs("div", { className: "w-full max-w-md rounded-[28px] border border-cov-line bg-white px-8 py-12 text-center shadow-[0_24px_60px_-24px_rgba(150,60,20,0.35)]", children: [_jsx("h1", { className: "font-script text-3xl font-bold text-primary", children: "Style not found\u2026" }), _jsx("p", { className: "mt-3 text-[15px] text-muted-foreground", children: "This cover style may have been removed by the admin." }), _jsx(Button, { asChild: true, className: "mt-6 h-12 w-full rounded-2xl bg-primary hover:bg-cov-orange-dark", children: _jsx(Link, { to: "/", children: "Back to Home" }) })] }) }));
    }
    const dept = getDept(style.department);
    return (_jsxs("div", { className: "flex min-h-screen flex-col bg-cov-cream", children: [_jsx(SiteHeader, { user: user }), _jsx("main", { className: "mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8", children: _jsx(AnimatePresence, { mode: "wait", initial: false, children: step === 1 ? (
                    /* ══════════ STEP 01 — form card (Figma "Form" frame) ══════════ */
                    _jsx(motion.div, { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -28 }, transition: { duration: 0.3, ease: 'easeOut' }, className: "mx-auto max-w-4xl", children: _jsxs("div", { className: "relative overflow-hidden rounded-[28px] border-2 border-cov-orange/80 bg-white shadow-[0_24px_60px_-24px_rgba(150,60,20,0.4)]", children: [_jsx("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-br from-cov-orange/[0.06] via-transparent to-cov-green/[0.05]", "aria-hidden": true }), _jsxs("div", { className: "relative px-6 py-7 sm:px-10 sm:py-9", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [_jsxs("h1", { className: "text-[30px] leading-tight sm:text-[36px]", children: [_jsx("span", { className: "font-script font-bold text-cov-green", children: "Enter Academic " }), _jsx("span", { className: "font-script font-bold text-primary", children: "Information..." })] }), _jsx(StepIndicator, { step: 1 })] }), _jsxs("p", { className: "mt-1 text-sm text-muted-foreground", children: [_jsx("span", { className: "font-semibold text-cov-green", children: style.name }), " \u00B7 ", dept.label] }), _jsxs("form", { className: "mt-7 rounded-2xl bg-white p-5 shadow-[0_10px_30px_-18px_rgba(80,40,15,0.35)] ring-1 ring-cov-line sm:p-7", onSubmit: (e) => {
                                                e.preventDefault();
                                                goPreview();
                                            }, noValidate: true, children: [autoFields.length > 0 && (_jsxs(_Fragment, { children: [_jsx("div", { className: "mb-4 flex items-center gap-2", children: _jsx("span", { className: "rounded-full bg-cov-green/10 px-3 py-1 text-[11px] font-bold tracking-wide text-cov-green", children: "AUTO-FILLED FROM YOUR PROFILE \u2014 STILL EDITABLE" }) }), _jsx("div", { className: "grid gap-x-8 gap-y-4 sm:grid-cols-2", children: autoFields.map((f) => (_jsxs("div", { id: `f-${f.key}`, className: f.key.toLowerCase() === 'universityname' ? 'sm:col-span-2' : '', children: [_jsx(Label, { htmlFor: `f-${f.key}`, className: "mb-1.5 text-[15px] font-bold text-foreground", children: f.label }), _jsxs("div", { className: "relative", children: [_jsx("span", { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground", children: fieldIcon(f.key) }), _jsx(FieldInput, { field: f, value: values[f.key] ?? '', onChange: (v) => updateValue(f.key, v), error: showErrors && f.required && !(values[f.key] ?? '').trim() })] })] }, f.key))) })] })), manualFields.length > 0 && (_jsxs(_Fragment, { children: [_jsx("div", { className: "my-6 border-t border-dashed border-cov-line" }), _jsx("div", { className: "mb-4 flex items-center gap-2", children: _jsx("span", { className: "rounded-full bg-cov-orange/10 px-3 py-1 text-[11px] font-bold tracking-wide text-primary", children: "FILL THE REST FOR THIS SUBMISSION" }) }), _jsx("div", { className: "grid gap-x-8 gap-y-4 sm:grid-cols-2", children: manualFields.map((f) => (_jsxs("div", { id: `f-${f.key}`, className: f.key.toLowerCase().includes('date') || f.key.toLowerCase().includes('designation') ? 'sm:col-span-2' : '', children: [_jsx(Label, { htmlFor: `f-${f.key}`, className: "mb-1.5 text-[15px] font-bold text-foreground", children: f.label }), _jsxs("div", { className: "relative", children: [_jsx("span", { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground", children: fieldIcon(f.key) }), _jsx(FieldInput, { field: f, value: values[f.key] ?? '', onChange: (v) => updateValue(f.key, v), error: showErrors && f.required && !(values[f.key] ?? '').trim() })] })] }, f.key))) })] })), _jsxs("div", { className: "mt-8 flex items-center justify-end gap-3", children: [_jsxs(Button, { type: "button", variant: "outline", onClick: resetForm, className: "h-12 rounded-xl border-cov-line bg-white px-6 font-semibold text-foreground hover:bg-cov-cream", children: [_jsx(RotateCcw, { className: "mr-2 h-4 w-4" }), " Reset"] }), _jsxs(Button, { type: "submit", className: "h-12 rounded-xl bg-cov-green px-6 font-semibold text-white shadow-[0_12px_26px_-10px_rgba(29,92,70,0.7)] hover:bg-cov-green-dark", children: ["Preview Cover ", _jsx(ArrowRight, { className: "ml-2 h-4 w-4" })] })] })] })] })] }) }, "step-form")) : (
                    /* ══════════ STEP 02 — preview + PDF ══════════ */
                    _jsxs(motion.div, { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -28 }, transition: { duration: 0.3, ease: 'easeOut' }, className: "space-y-5", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs(Button, { variant: "outline", onClick: () => setStep(1), className: "h-11 rounded-xl border-cov-line bg-white font-semibold hover:bg-cov-cream", children: [_jsx(ArrowLeft, { className: "mr-2 h-4 w-4" }), " Edit Info"] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(StepIndicator, { step: 2 }), _jsx("span", { className: "hidden text-[15px] font-bold text-foreground sm:block", children: style.name })] })] }), _jsx(Button, { onClick: downloadPdf, disabled: downloading, className: "h-12 rounded-xl bg-cov-green px-6 font-semibold text-white shadow-[0_12px_26px_-10px_rgba(29,92,70,0.7)] hover:bg-cov-green-dark", children: downloading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "mr-2 h-4.5 w-4.5 animate-spin" }), " Preparing PDF\u2026"] })) : (_jsxs(_Fragment, { children: [_jsx(Download, { className: "mr-2 h-4.5 w-4.5" }), " Download PDF (A4)"] })) })] }), _jsxs("div", { className: "overflow-hidden rounded-[28px] border border-cov-line bg-[#efe9e1] p-4 shadow-inner sm:p-8", children: [_jsx("div", { ref: previewWrapRef, className: "mx-auto w-full", style: { maxWidth: A4_W }, children: _jsx("div", { className: "mx-auto overflow-hidden rounded-sm", style: { width: A4_W * scale, maxWidth: '100%', height: previewH * scale }, children: _jsx("div", { style: {
                                                    width: A4_W,
                                                    transform: `scale(${scale})`,
                                                    transformOrigin: 'top left',
                                                }, children: _jsx("iframe", { ref: iframeRef, title: "Cover page preview", onLoad: handleIframeLoad, sandbox: "allow-same-origin", style: {
                                                        width: A4_W,
                                                        height: previewH,
                                                        border: 'none',
                                                        background: '#fff',
                                                        boxShadow: '0 18px 50px -20px rgba(60,30,10,0.4)',
                                                    } }) }) }) }), _jsx("p", { className: "mt-4 text-center text-xs text-muted-foreground", children: "Preview at A4 (210 \u00D7 297 mm). The downloaded PDF matches exactly what you see." })] })] }, "step-preview")) }) }), _jsx(CoffeeFooter, { userName: user.name })] }));
}
export default function EditorPage() {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "flex min-h-screen items-center justify-center bg-cov-cream", children: _jsx(Loader2, { className: "h-7 w-7 animate-spin text-primary" }) }), children: _jsx(EditorInner, {}) }));
}
