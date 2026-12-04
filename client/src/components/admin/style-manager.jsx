'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useRef, useState, } from 'react';
import html2canvas from 'html2canvas-pro';
import { Braces, Camera, ChevronDown, Eye, Image as ImageIcon, Info, Loader2, Paintbrush, Pencil, Plus, Sparkles, Trash2, Upload, } from 'lucide-react';
import { toast } from 'sonner';
import { MANUAL_FIELD_KEYS, STARTER_TEMPLATE, buildPreviewDocument, extractFields, } from '@/lib/cover-template';
import { getDept } from '@/data/departments';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { fetchJson, SAMPLE_PREVIEW_VALUES, STYLE_DEPARTMENTS, } from './admin-types';
const EMPTY_FORM = {
    name: '',
    category: 'Cover Academic',
    department: 'ALL',
    htmlCode: '',
    thumbnail: '',
    published: true,
    sortOrder: 0,
};
// Raw preview canvas: A4 794x1123 + preview document padding (8px sides, 24px vertical).
const PREVIEW_RAW_W = 810;
const PREVIEW_RAW_H = 1180;
const AUTO_TOKENS = '{{studentName}} {{studentId}} {{department}} {{section}} {{semester}} {{universityName}}';
const MANUAL_TOKENS = '{{assignmentType}} {{courseTitle}} {{courseCode}} {{teacherName}} {{teacherDesignation}} {{submissionDate}} {{departmentFull}}';
function StyleThumb({ style }) {
    const [broken, setBroken] = useState(false);
    if (style.thumbnail && !broken) {
        return (_jsx("img", { src: style.thumbnail, alt: `${style.name} thumbnail`, loading: "lazy", onError: () => setBroken(true), className: "h-20 w-16 shrink-0 rounded-lg border border-cov-line bg-white object-cover" }));
    }
    return (_jsxs("div", { "aria-hidden": "true", className: "flex h-20 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-cov-line bg-cov-cream-deep p-1 text-center", children: [_jsx(ImageIcon, { className: "h-5 w-5 text-cov-orange" }), _jsx("span", { className: "w-full truncate text-[9px] font-semibold leading-tight text-cov-ink", children: style.name })] }));
}
function FieldChip({ field }) {
    const kind = field.auto ? 'AUTO' : field.key in MANUAL_FIELD_KEYS ? 'MANUAL' : 'CUSTOM';
    const toneClass = kind === 'AUTO'
        ? 'bg-cov-orange-light text-cov-orange-dark'
        : kind === 'MANUAL'
            ? 'bg-cov-green/10 text-cov-green'
            : 'bg-cov-teal/10 text-cov-teal';
    return (_jsxs("span", { className: `inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${toneClass}`, title: field.label, children: [_jsx("span", { className: "rounded-full bg-white/70 px-1.5 py-px text-[9px] tracking-wide", children: kind }), _jsx("span", { className: "truncate", children: field.label })] }));
}
export function StyleManager({ onStyleCountChange }) {
    const [styles, setStyles] = useState([]);
    const [listLoading, setListLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [togglingId, setTogglingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    const [generatingThumb, setGeneratingThumb] = useState(false);
    const [previewCode, setPreviewCode] = useState('');
    const [previewScale, setPreviewScale] = useState(0.5);
    const fileInputRef = useRef(null);
    const previewRef = useRef(null);
    const previewBoxRef = useRef(null);
    const editorRef = useRef(null);
    const loadStyles = useCallback(async () => {
        setListLoading(true);
        try {
            const data = await fetchJson('/api/styles?all=1');
            setStyles(data.styles);
            onStyleCountChange?.(data.styles.length, data.styles.filter((s) => s.published).length);
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to load cover styles.');
        }
        finally {
            setListLoading(false);
        }
    }, [onStyleCountChange]);
    useEffect(() => {
        void loadStyles();
    }, [loadStyles]);
    // Debounced preview source (400ms) so typing does not reload the iframe every keystroke.
    useEffect(() => {
        const timer = setTimeout(() => setPreviewCode(form.htmlCode), 400);
        return () => clearTimeout(timer);
    }, [form.htmlCode]);
    // Keep the scaled preview responsive: shrink below 0.5 on narrow screens.
    useEffect(() => {
        const box = previewBoxRef.current;
        if (!box)
            return;
        const update = () => {
            const scale = Math.min(0.5, Math.max(0.25, (box.clientWidth - 24) / PREVIEW_RAW_W));
            setPreviewScale(scale);
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(box);
        return () => observer.disconnect();
    }, []);
    const detectedFields = useMemo(() => extractFields(form.htmlCode), [form.htmlCode]);
    const previewDoc = useMemo(() => (previewCode.trim() ? buildPreviewDocument(previewCode, SAMPLE_PREVIEW_VALUES) : ''), [previewCode]);
    const resetEditor = useCallback(() => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    }, []);
    const openEdit = (style) => {
        setEditingId(style._id);
        setForm({
            name: style.name,
            category: style.category || 'Cover Academic',
            department: style.department || 'ALL',
            htmlCode: style.htmlCode || '',
            thumbnail: style.thumbnail || '',
            published: Boolean(style.published),
            sortOrder: Number(style.sortOrder) || 0,
        });
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            requestAnimationFrame(() => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
    };
    const handleTogglePublished = async (style, next) => {
        setTogglingId(style._id);
        try {
            const data = await fetchJson(`/api/styles/${style._id}`, {
                method: 'PUT',
                body: JSON.stringify({ published: next }),
            });
            setStyles((prev) => prev.map((s) => (s._id === style._id ? { ...s, published: data.style.published } : s)));
            onStyleCountChange?.(styles.length, styles.filter((s) => (s._id === style._id ? data.style.published : s.published)).length);
            toast.success(`"${style.name}" is now ${next ? 'published' : 'hidden from students'}.`);
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not update the publish state.');
        }
        finally {
            setTogglingId(null);
        }
    };
    const handleConfirmDelete = async () => {
        if (!pendingDelete)
            return;
        const target = pendingDelete;
        setDeletingId(target._id);
        try {
            await fetchJson(`/api/styles/${target._id}`, { method: 'DELETE' });
            toast.success(`"${target.name}" deleted.`);
            setPendingDelete(null);
            if (editingId === target._id)
                resetEditor();
            await loadStyles();
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not delete the style.');
        }
        finally {
            setDeletingId(null);
        }
    };
    const handleSave = async () => {
        const name = form.name.trim();
        if (!name) {
            toast.error('Give the style a name.');
            return;
        }
        if (!form.htmlCode.trim()) {
            toast.error('HTML code is required.');
            return;
        }
        setSaving(true);
        try {
            const body = JSON.stringify({
                name,
                category: form.category.trim() || 'Cover Academic',
                department: form.department,
                htmlCode: form.htmlCode,
                thumbnail: form.thumbnail,
                published: form.published,
                sortOrder: form.sortOrder,
            });
            if (editingId) {
                await fetchJson(`/api/styles/${editingId}`, {
                    method: 'PUT',
                    body,
                });
                toast.success(`"${name}" updated.`);
            }
            else {
                await fetchJson('/api/styles', { method: 'POST', body });
                toast.success(`"${name}" created.`);
            }
            resetEditor();
            await loadStyles();
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not save the style.');
        }
        finally {
            setSaving(false);
        }
    };
    const handleInsertStarter = () => {
        setForm((prev) => ({ ...prev, htmlCode: STARTER_TEMPLATE }));
        toast.success('Starter template inserted — customize it freely.');
    };
    const handleHtmlFile = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result ?? '');
            setForm((prev) => ({
                ...prev,
                htmlCode: text,
                name: prev.name.trim() || file.name.replace(/\.html?$/i, ''),
            }));
            toast.success(`Imported ${file.name}.`);
        };
        reader.onerror = () => toast.error('Could not read that file.');
        reader.readAsText(file);
    };
    const handleGenerateThumbnail = async () => {
        const frame = previewRef.current;
        const doc = frame?.contentDocument;
        const target = doc?.querySelector('.a4-sheet') ?? doc?.body;
        if (!doc || !target) {
            toast.error('Preview is not ready yet. Wait a moment and try again.');
            return;
        }
        setGeneratingThumb(true);
        try {
            // Let the freshly written srcDoc settle before rasterizing.
            await new Promise((resolve) => setTimeout(resolve, 200));
            const canvas = await html2canvas(target, {
                scale: 0.5,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
            });
            const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
            setForm((prev) => ({ ...prev, thumbnail: dataUrl }));
            toast.success('Thumbnail captured from the live preview.');
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Thumbnail generation failed.');
        }
        finally {
            setGeneratingThumb(false);
        }
    };
    return (_jsxs("div", { className: "grid gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start", children: [_jsxs(Card, { className: "rounded-3xl border-cov-line bg-white shadow-[0_16px_40px_-26px_rgba(34,26,21,0.4)]", children: [_jsxs(CardHeader, { className: "flex-row items-center justify-between space-y-0 pb-3", children: [_jsxs(CardTitle, { className: "flex items-center gap-2 text-base text-cov-ink", children: [_jsx(Paintbrush, { className: "h-4 w-4 text-cov-orange", "aria-hidden": "true" }), "Cover styles", _jsx(Badge, { variant: "secondary", className: "rounded-full", children: styles.length })] }), _jsxs(Button, { size: "sm", className: "gap-1.5", onClick: resetEditor, disabled: saving, children: [_jsx(Plus, { className: "h-4 w-4", "aria-hidden": "true" }), "New"] })] }), _jsx(CardContent, { className: "p-3 pt-0", children: _jsx("div", { className: "cov-scroll max-h-[420px] space-y-2.5 overflow-y-auto pr-1 lg:max-h-[calc(100vh-340px)]", children: listLoading ? ([0, 1, 2].map((i) => (_jsx(Skeleton, { className: "h-[104px] w-full rounded-2xl bg-cov-cream-deep" }, i)))) : styles.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center gap-2 rounded-2xl border border-dashed border-cov-line bg-cov-cream px-4 py-10 text-center", children: [_jsx(Paintbrush, { className: "h-7 w-7 text-cov-orange-light", "aria-hidden": "true" }), _jsx("p", { className: "text-sm font-medium text-cov-ink", children: "No cover styles yet" }), _jsx("p", { className: "text-xs text-muted-foreground", children: "Create your first style with the editor panel." })] })) : (styles.map((style) => {
                                const dept = getDept(style.department);
                                return (_jsxs("div", { className: `rounded-2xl border p-3 transition-colors ${editingId === style._id
                                        ? 'border-cov-orange bg-cov-orange-light/40'
                                        : 'border-cov-line bg-white hover:bg-cov-cream'}`, children: [_jsxs("div", { className: "flex gap-3", children: [_jsx(StyleThumb, { style: style }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsx("p", { className: "truncate text-sm font-semibold text-cov-ink", title: style.name, children: style.name }), _jsx("span", { className: "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white", style: { backgroundColor: dept.color }, children: dept.short })] }), _jsx("p", { className: "mt-0.5 truncate text-xs text-muted-foreground", children: style.category }), _jsxs("p", { className: "mt-1 text-[11px] text-muted-foreground", children: [style.fields?.length ?? 0, " bound field", (style.fields?.length ?? 0) === 1 ? '' : 's'] })] })] }), _jsxs("div", { className: "mt-2.5 flex items-center justify-between gap-2 border-t border-cov-line pt-2.5", children: [_jsxs("label", { className: "flex items-center gap-2 text-xs font-medium text-muted-foreground", children: [_jsx(Switch, { checked: style.published, disabled: togglingId === style._id, onCheckedChange: (value) => void handleTogglePublished(style, value), "aria-label": `Toggle publishing for ${style.name}` }), togglingId === style._id ? (_jsx(Loader2, { className: "h-3.5 w-3.5 animate-spin text-cov-orange", "aria-hidden": "true" })) : style.published ? ('Published') : ('Draft')] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs(Button, { variant: "outline", size: "sm", className: "h-8 gap-1.5 border-cov-line", onClick: () => openEdit(style), children: [_jsx(Pencil, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Edit"] }), _jsx(Button, { variant: "ghost", size: "sm", className: "h-8 text-destructive hover:bg-destructive/10 hover:text-destructive", onClick: () => setPendingDelete(style), "aria-label": `Delete ${style.name}`, children: _jsx(Trash2, { className: "h-3.5 w-3.5", "aria-hidden": "true" }) })] })] })] }, style._id));
                            })) }) })] }), _jsx("div", { ref: editorRef, className: "space-y-5", children: _jsxs(Card, { className: "rounded-3xl border-cov-line bg-white shadow-[0_18px_40px_-18px_rgba(232,85,30,0.4)]", children: [_jsx(CardHeader, { className: "pb-4", children: _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs(CardTitle, { className: "flex items-center gap-2 text-base text-cov-ink", children: [_jsx(Pencil, { className: "h-4 w-4 text-cov-orange", "aria-hidden": "true" }), editingId ? 'Edit cover style' : 'New cover style'] }), editingId ? (_jsx(Button, { variant: "ghost", size: "sm", onClick: resetEditor, disabled: saving, children: "Cancel edit" })) : null] }) }), _jsxs(CardContent, { className: "space-y-5", children: [_jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "style-name", children: "Style name" }), _jsx(Input, { id: "style-name", value: form.name, onChange: (e) => setForm((p) => ({ ...p, name: e.target.value })), placeholder: "Classic Serif Academic" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "style-department", children: "Department" }), _jsxs(Select, { value: form.department, onValueChange: (value) => setForm((p) => ({ ...p, department: value })), children: [_jsx(SelectTrigger, { id: "style-department", className: "w-full", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: STYLE_DEPARTMENTS.map((dept) => (_jsx(SelectItem, { value: dept, children: _jsxs("span", { className: "flex items-center gap-2", children: [_jsx("span", { className: "h-2.5 w-2.5 rounded-full", style: { backgroundColor: dept === 'ALL' ? '#e8551e' : getDept(dept).color }, "aria-hidden": "true" }), dept === 'ALL' ? 'All departments' : dept] }) }, dept))) })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "style-category", children: "Category" }), _jsx(Input, { id: "style-category", value: form.category, onChange: (e) => setForm((p) => ({ ...p, category: e.target.value })), placeholder: "Cover Academic" })] }), _jsx("div", { className: "flex items-end", children: _jsxs("div", { className: "flex w-full items-center justify-between gap-3 rounded-xl border border-cov-line bg-cov-cream px-3.5 py-2.5", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-cov-ink", children: "Published" }), _jsx("p", { className: "text-[11px] text-muted-foreground", children: "Visible to students" })] }), _jsx(Switch, { checked: form.published, onCheckedChange: (value) => setForm((p) => ({ ...p, published: value })), "aria-label": "Publish this style" })] }) })] }), _jsxs("details", { className: "group rounded-2xl border border-cov-line bg-cov-cream open:pb-4", children: [_jsxs("summary", { className: "flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold text-cov-ink [&::-webkit-details-marker]:hidden", children: [_jsx(Info, { className: "h-4 w-4 shrink-0 text-cov-orange", "aria-hidden": "true" }), "Template convention \u2014 how tokens work", _jsx(ChevronDown, { className: "ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180", "aria-hidden": "true" })] }), _jsxs("div", { className: "space-y-2 border-t border-cov-line px-4 pt-3 text-xs leading-relaxed text-muted-foreground", children: [_jsxs("p", { children: ["Write one HTML file: a ", _jsx("code", { className: "font-mono text-cov-ink", children: "<style>" }), " block plus markup. Bind data with", ' ', _jsx("code", { className: "font-mono text-cov-ink", children: '{{token}}' }), " placeholders \u2014 the server extracts the form fields automatically."] }), _jsxs("p", { children: [_jsx("span", { className: "font-semibold text-cov-orange-dark", children: "Auto tokens" }), " (prefilled from the student profile):", ' ', _jsx("code", { className: "break-all font-mono text-cov-ink", children: AUTO_TOKENS })] }), _jsxs("p", { children: [_jsx("span", { className: "font-semibold text-cov-green", children: "Manual tokens" }), " (form fields):", ' ', _jsx("code", { className: "break-all font-mono text-cov-ink", children: MANUAL_TOKENS })] }), _jsxs("p", { children: ["Any other ", _jsx("code", { className: "font-mono text-cov-ink", children: '{{customKey}}' }), " becomes a custom form field automatically. The root element of the cover must use class", ' ', _jsx("code", { className: "font-mono text-cov-ink", children: "a4-sheet" }), " sized 794px \u00D7 1123px (A4 at 96dpi)."] })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs(Label, { htmlFor: "style-html", className: "flex items-center gap-2", children: [_jsx(Braces, { className: "h-4 w-4 text-cov-orange", "aria-hidden": "true" }), "HTML code"] }), _jsxs("span", { className: "text-xs text-muted-foreground", children: [form.htmlCode.length.toLocaleString(), " characters"] })] }), _jsx(Textarea, { id: "style-html", value: form.htmlCode, onChange: (e) => setForm((p) => ({ ...p, htmlCode: e.target.value })), placeholder: "Paste your cover HTML here, or insert the starter template\u2026", spellCheck: false, "aria-describedby": "style-html-hint", className: "cov-scroll min-h-[320px] resize-y rounded-2xl border-[#3a2d24] bg-[#221a15] font-mono text-[13px] leading-relaxed text-[#f7f2ec] caret-[#f7c9b4] placeholder:text-[#8a7a6e] focus-visible:ring-cov-orange" }), _jsx("p", { id: "style-html-hint", className: "sr-only", children: "Single-file cover HTML with placeholder tokens." }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsxs(Button, { type: "button", variant: "outline", size: "sm", className: "gap-1.5 border-cov-line", onClick: handleInsertStarter, children: [_jsx(Sparkles, { className: "h-3.5 w-3.5 text-cov-orange", "aria-hidden": "true" }), "Insert starter template"] }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", className: "gap-1.5 border-cov-line", onClick: () => fileInputRef.current?.click(), children: [_jsx(Upload, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Upload .html file"] }), _jsx("input", { ref: fileInputRef, type: "file", accept: ".html,text/html", className: "hidden", onChange: handleHtmlFile, "aria-hidden": "true", tabIndex: -1 })] })] }), _jsxs("div", { className: "rounded-2xl border border-cov-line bg-cov-cream p-4", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs("p", { className: "flex flex-wrap items-center gap-2 text-sm font-semibold text-cov-ink", children: [_jsx(Eye, { className: "h-4 w-4 text-cov-teal", "aria-hidden": "true" }), "Live preview", _jsx("span", { className: "text-xs font-normal text-muted-foreground", children: "sample data fills the tokens" })] }), _jsxs(Button, { type: "button", size: "sm", variant: "outline", className: "gap-1.5 border-cov-line", disabled: generatingThumb || !previewCode.trim(), onClick: () => void handleGenerateThumbnail(), children: [generatingThumb ? (_jsx(Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": "true" })) : (_jsx(Camera, { className: "h-3.5 w-3.5 text-cov-green", "aria-hidden": "true" })), "Generate thumbnail from preview"] })] }), detectedFields.length > 0 ? (_jsx("div", { className: "mt-3 flex flex-wrap gap-1.5", "aria-label": "Detected form fields", children: detectedFields.map((field) => (_jsx(FieldChip, { field: field }, field.key))) })) : null, _jsx("div", { ref: previewBoxRef, className: "cov-scroll mt-3 h-[620px] overflow-y-auto overflow-x-hidden rounded-xl border border-cov-line bg-[#f0ece6] p-3", children: previewDoc ? (_jsx("div", { className: "mx-auto", style: { width: PREVIEW_RAW_W * previewScale, height: PREVIEW_RAW_H * previewScale }, children: _jsx("iframe", { ref: previewRef, title: "Cover style live preview", sandbox: "allow-same-origin", srcDoc: previewDoc, className: "border-0 bg-white shadow-md", style: {
                                                        width: PREVIEW_RAW_W,
                                                        height: PREVIEW_RAW_H,
                                                        transform: `scale(${previewScale})`,
                                                        transformOrigin: 'top left',
                                                    } }) })) : (_jsxs("div", { className: "flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground", children: [_jsx(ImageIcon, { className: "h-8 w-8 text-cov-orange-light", "aria-hidden": "true" }), "Start typing HTML above to see the cover preview here."] })) }), form.thumbnail ? (_jsxs("div", { className: "mt-3 flex items-center gap-3 rounded-xl border border-cov-line bg-white p-2.5", children: [_jsx("img", { src: form.thumbnail, alt: "Style thumbnail", className: "h-24 w-[68px] rounded-lg border border-cov-line object-cover" }), _jsxs("div", { className: "min-w-0 flex-1 text-xs", children: [_jsx("p", { className: "font-semibold text-cov-ink", children: "Thumbnail ready" }), _jsx("p", { className: "text-muted-foreground", children: "Saved with the style and shown in the student gallery." })] }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", className: "text-destructive hover:bg-destructive/10 hover:text-destructive", onClick: () => setForm((p) => ({ ...p, thumbnail: '' })), children: "Remove" })] })) : null] }), _jsxs("div", { className: "flex flex-wrap items-center justify-end gap-2 border-t border-cov-line pt-4", children: [editingId ? (_jsx(Button, { variant: "ghost", onClick: resetEditor, disabled: saving, children: "Cancel" })) : null, _jsx(Button, { onClick: () => void handleSave(), disabled: saving, className: "min-w-40 gap-2", children: saving ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" }), " Saving\u2026"] })) : editingId ? ('Save changes') : ('Create style') })] })] })] }) }), _jsx(AlertDialog, { open: pendingDelete !== null, onOpenChange: (open) => {
                    if (!open)
                        setPendingDelete(null);
                }, children: _jsxs(AlertDialogContent, { className: "rounded-2xl border-cov-line", children: [_jsxs(AlertDialogHeader, { children: [_jsxs(AlertDialogTitle, { children: ["Delete \u201C", pendingDelete?.name, "\u201D?"] }), _jsx(AlertDialogDescription, { children: "This permanently removes the cover style. Students immediately lose access to it." })] }), _jsxs(AlertDialogFooter, { children: [_jsx(AlertDialogCancel, { disabled: deletingId !== null, children: "Keep it" }), _jsxs(AlertDialogAction, { className: "bg-destructive text-white hover:bg-destructive/90", disabled: deletingId !== null, onClick: (e) => {
                                        e.preventDefault();
                                        void handleConfirmDelete();
                                    }, children: [deletingId !== null ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" })) : null, "Delete style"] })] })] }) })] }));
}
