'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useRef, useState, } from 'react';
import { Download, FilePlus2, FileText, Image as ImageIcon, Loader2, Pencil, Trash2, X, } from 'lucide-react';
import { toast } from 'sonner';
import { DEPARTMENTS, getDept } from '@/data/departments';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EXAM_TYPES, QUESTION_DEPARTMENTS, fetchJson, } from './admin-types';
const EMPTY_FORM = {
    title: '',
    department: 'CSE',
    courseCode: '',
    examType: 'MID TERM',
    year: '',
    term: 'Fall',
    driveLink: '',
    screenshot: '',
};
const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
/** Downscale an image client-side: max width 800px, JPEG quality 0.8. */
async function downscaleImage(file) {
    const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read the file.'));
        reader.readAsDataURL(file);
    });
    const image = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not load the image.'));
        el.src = dataUrl;
    });
    const maxWidth = 800;
    const scale = image.width > maxWidth ? maxWidth / image.width : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx)
        throw new Error('Canvas is not supported in this browser.');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
}
function QuestionThumb({ question }) {
    const [broken, setBroken] = useState(false);
    if (question.screenshot && !broken) {
        return (_jsx("img", { src: question.screenshot, alt: `${question.title} screenshot`, loading: "lazy", onError: () => setBroken(true), className: "h-20 w-full shrink-0 rounded-lg border border-cov-line bg-white object-cover sm:w-32" }));
    }
    return (_jsx("div", { "aria-hidden": "true", className: "flex h-20 w-full shrink-0 items-center justify-center rounded-lg border border-dashed border-cov-line bg-cov-cream-deep text-muted-foreground sm:w-32", children: _jsx(FileText, { className: "h-6 w-6" }) }));
}
function QuestionRow({ question, editing, busy, onEdit, onDelete, }) {
    const dept = getDept(question.department);
    return (_jsxs("div", { className: `rounded-2xl border p-3 transition-colors sm:flex sm:items-center sm:gap-3 ${editing
            ? 'border-cov-orange bg-cov-orange-light/40'
            : 'border-cov-line bg-white hover:bg-cov-cream'}`, children: [_jsx(QuestionThumb, { question: question }), _jsxs("div", { className: "mt-2 min-w-0 flex-1 sm:mt-0", children: [_jsx("p", { className: "truncate text-sm font-semibold text-cov-ink", title: question.title, children: question.title }), _jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-1.5", children: [_jsx("span", { className: "rounded-full px-2 py-0.5 text-[10px] font-bold text-white", style: { backgroundColor: dept.color }, children: dept.short }), _jsx(Badge, { variant: "outline", className: "border-cov-line text-[10px]", children: question.examType }), _jsxs(Badge, { variant: "secondary", className: "text-[10px]", children: [question.term, " ", question.year] }), question.courseCode ? (_jsx(Badge, { variant: "secondary", className: "text-[10px]", children: question.courseCode })) : null, _jsxs("span", { className: "flex items-center gap-1 text-[11px] text-muted-foreground", children: [_jsx(Download, { className: "h-3 w-3", "aria-hidden": "true" }), question.downloads ?? 0] })] })] }), _jsxs("div", { className: "mt-2.5 flex shrink-0 gap-1.5 sm:mt-0", children: [_jsxs(Button, { variant: "outline", size: "sm", className: "h-8 gap-1.5 border-cov-line", onClick: onEdit, disabled: busy, children: [_jsx(Pencil, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Edit"] }), _jsx(Button, { variant: "ghost", size: "sm", className: "h-8 text-destructive hover:bg-destructive/10 hover:text-destructive", onClick: onDelete, disabled: busy, "aria-label": `Delete ${question.title}`, children: _jsx(Trash2, { className: "h-3.5 w-3.5", "aria-hidden": "true" }) })] })] }));
}
export function QuestionManager({ refreshKey }) {
    const [questions, setQuestions] = useState([]);
    const [listLoading, setListLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    const [processingShot, setProcessingShot] = useState(false);
    const shotInputRef = useRef(null);
    const formRef = useRef(null);
    const loadQuestions = useCallback(async () => {
        setListLoading(true);
        try {
            const data = await fetchJson('/api/questions');
            setQuestions(data.questions);
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to load question papers.');
        }
        finally {
            setListLoading(false);
        }
    }, []);
    useEffect(() => {
        void loadQuestions();
    }, [loadQuestions, refreshKey]);
    const groups = useMemo(() => DEPARTMENTS.map((dept) => ({
        dept,
        items: questions.filter((q) => q.department === dept.key),
    })).filter((group) => group.items.length > 0), [questions]);
    const editingQuestion = useMemo(() => (editingId ? questions.find((q) => q._id === editingId) ?? null : null), [editingId, questions]);
    const resetForm = useCallback(() => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    }, []);
    const openEdit = (question) => {
        setEditingId(question._id);
        setForm({
            title: question.title,
            department: question.department,
            courseCode: question.courseCode || '',
            examType: EXAM_TYPES.includes(question.examType)
                ? question.examType
                : 'OTHER',
            year: question.year,
            term: question.term || 'Fall',
            driveLink: question.driveLink,
            screenshot: question.screenshot || '',
        });
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
    };
    const handleScreenshot = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file)
            return;
        if (file.size > MAX_SCREENSHOT_BYTES) {
            toast.error('Screenshot is too large. Maximum original size is 5 MB.');
            return;
        }
        setProcessingShot(true);
        try {
            const dataUrl = await downscaleImage(file);
            setForm((prev) => ({ ...prev, screenshot: dataUrl }));
            toast.success('Screenshot attached.');
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not process that image.');
        }
        finally {
            setProcessingShot(false);
        }
    };
    const handleSave = async () => {
        const title = form.title.trim();
        const link = form.driveLink.trim();
        if (!title) {
            toast.error('Give the paper a title.');
            return;
        }
        if (!form.year.trim()) {
            toast.error('Year is required, e.g. 2024.');
            return;
        }
        if (!/^https?:\/\//i.test(link)) {
            toast.error('Drive link must start with http:// or https://');
            return;
        }
        setSaving(true);
        try {
            const body = JSON.stringify({
                title,
                department: form.department,
                courseCode: form.courseCode.trim(),
                examType: form.examType,
                year: form.year.trim(),
                term: form.term.trim() || 'Fall',
                driveLink: link,
                screenshot: form.screenshot,
            });
            if (editingId) {
                await fetchJson(`/api/questions/${editingId}`, {
                    method: 'PUT',
                    body,
                });
                toast.success('Question paper updated.');
            }
            else {
                await fetchJson('/api/questions', { method: 'POST', body });
                toast.success('Question paper added.');
            }
            resetForm();
            await loadQuestions();
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not save the question paper.');
        }
        finally {
            setSaving(false);
        }
    };
    const handleConfirmDelete = async () => {
        if (!pendingDelete)
            return;
        const target = pendingDelete;
        setDeletingId(target._id);
        try {
            await fetchJson(`/api/questions/${target._id}`, { method: 'DELETE' });
            toast.success(`"${target.title}" deleted.`);
            setPendingDelete(null);
            if (editingId === target._id)
                resetForm();
            await loadQuestions();
        }
        catch (err) {
            toast.error(err instanceof Error ? err.message : 'Could not delete the question paper.');
        }
        finally {
            setDeletingId(null);
        }
    };
    return (_jsxs("div", { className: "space-y-5", children: [_jsx("div", { ref: formRef, children: _jsxs(Card, { className: "rounded-3xl border-cov-line bg-white shadow-[0_18px_40px_-18px_rgba(232,85,30,0.4)]", children: [_jsxs(CardHeader, { className: "pb-4", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs(CardTitle, { className: "flex items-center gap-2 text-base text-cov-ink", children: [_jsx(FilePlus2, { className: "h-4 w-4 text-cov-green", "aria-hidden": "true" }), editingId ? 'Edit question paper' : 'Add question paper'] }), editingId ? (_jsx(Button, { variant: "ghost", size: "sm", onClick: resetForm, disabled: saving, children: "Cancel edit" })) : null] }), editingQuestion ? (_jsxs("p", { className: "mt-2 rounded-lg bg-cov-amber/10 px-3 py-1.5 text-xs font-medium text-cov-amber", children: ["Editing: ", editingQuestion.title] })) : null] }), _jsxs(CardContent, { className: "space-y-5", children: [_jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-1.5 sm:col-span-2", children: [_jsx(Label, { htmlFor: "q-title", children: "Title" }), _jsx(Input, { id: "q-title", value: form.title, onChange: (e) => setForm((p) => ({ ...p, title: e.target.value })), placeholder: "Fall - 24 All Question" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "q-department", children: "Department" }), _jsxs(Select, { value: form.department, onValueChange: (value) => setForm((p) => ({ ...p, department: value })), children: [_jsx(SelectTrigger, { id: "q-department", className: "w-full", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: QUESTION_DEPARTMENTS.map((dept) => (_jsx(SelectItem, { value: dept, children: _jsxs("span", { className: "flex items-center gap-2", children: [_jsx("span", { className: "h-2.5 w-2.5 rounded-full", style: { backgroundColor: getDept(dept).color }, "aria-hidden": "true" }), dept] }) }, dept))) })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "q-course", children: "Course code (optional)" }), _jsx(Input, { id: "q-course", value: form.courseCode, onChange: (e) => setForm((p) => ({ ...p, courseCode: e.target.value })), placeholder: "CSE-1101" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "q-exam", children: "Exam type" }), _jsxs(Select, { value: form.examType, onValueChange: (value) => setForm((p) => ({ ...p, examType: value })), children: [_jsx(SelectTrigger, { id: "q-exam", className: "w-full", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: EXAM_TYPES.map((type) => (_jsx(SelectItem, { value: type, children: type }, type))) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "q-year", children: "Year" }), _jsx(Input, { id: "q-year", value: form.year, onChange: (e) => setForm((p) => ({ ...p, year: e.target.value })), placeholder: "2024", inputMode: "numeric" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "q-term", children: "Term" }), _jsx(Input, { id: "q-term", value: form.term, onChange: (e) => setForm((p) => ({ ...p, term: e.target.value })), placeholder: "Fall" })] })] }), _jsxs("div", { className: "space-y-1.5 sm:col-span-2", children: [_jsx(Label, { htmlFor: "q-drive", children: "Google Drive link" }), _jsx(Input, { id: "q-drive", value: form.driveLink, onChange: (e) => setForm((p) => ({ ...p, driveLink: e.target.value })), placeholder: "https://drive.google.com/...", inputMode: "url" })] }), _jsxs("div", { className: "space-y-1.5 sm:col-span-2", children: [_jsx(Label, { htmlFor: "q-screenshot", children: "Screenshot (optional)" }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsxs(Button, { type: "button", variant: "outline", className: "gap-2 border-cov-line", disabled: processingShot, onClick: () => shotInputRef.current?.click(), children: [processingShot ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" })) : (_jsx(ImageIcon, { className: "h-4 w-4", "aria-hidden": "true" })), "Upload image"] }), _jsx("span", { className: "text-xs text-muted-foreground", children: "JPG or PNG, max 5 MB \u2014 auto-resized to 800px wide" }), _jsx("input", { ref: shotInputRef, id: "q-screenshot", type: "file", accept: "image/*", className: "hidden", onChange: (e) => void handleScreenshot(e), "aria-hidden": "true", tabIndex: -1 })] }), form.screenshot ? (_jsxs("div", { className: "mt-2 flex items-center gap-3 rounded-xl border border-cov-line bg-cov-cream p-2", children: [_jsx("img", { src: form.screenshot, alt: "Question screenshot preview", className: "h-20 w-32 rounded-lg border border-cov-line object-cover" }), _jsxs(Button, { type: "button", variant: "ghost", size: "sm", className: "gap-1 text-destructive hover:bg-destructive/10 hover:text-destructive", onClick: () => setForm((p) => ({ ...p, screenshot: '' })), children: [_jsx(X, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Remove"] })] })) : null] })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-end gap-2 border-t border-cov-line pt-4", children: [editingId ? (_jsx(Button, { variant: "ghost", onClick: resetForm, disabled: saving, children: "Cancel" })) : null, _jsx(Button, { onClick: () => void handleSave(), disabled: saving, className: "min-w-40 gap-2", children: saving ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" }), " Saving\u2026"] })) : editingId ? ('Save changes') : ('Add question') })] })] })] }) }), listLoading ? (_jsx("div", { className: "space-y-2.5", children: [0, 1, 2, 3].map((i) => (_jsx(Skeleton, { className: "h-[104px] w-full rounded-2xl bg-cov-cream-deep" }, i))) })) : groups.length === 0 ? (_jsx(Card, { className: "rounded-3xl border-cov-line bg-white", children: _jsxs(CardContent, { className: "flex flex-col items-center gap-2 px-4 py-12 text-center", children: [_jsx(FileText, { className: "h-8 w-8 text-cov-orange-light", "aria-hidden": "true" }), _jsx("p", { className: "text-sm font-medium text-cov-ink", children: "No question papers yet" }), _jsx("p", { className: "text-xs text-muted-foreground", children: "Add the first paper with the form above." })] }) })) : (_jsx("div", { className: "cov-scroll max-h-[680px] space-y-6 overflow-y-auto pr-1", children: groups.map(({ dept, items }) => (_jsxs("section", { "aria-label": `${dept.label} question papers`, children: [_jsxs("div", { className: "mb-3 flex flex-wrap items-center gap-2", children: [_jsx("span", { className: "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-white", style: { backgroundColor: dept.color }, children: dept.short }), _jsx("span", { className: "text-sm font-semibold text-cov-ink", children: dept.label }), _jsxs(Badge, { variant: "secondary", className: "rounded-full", children: [items.length, " paper", items.length === 1 ? '' : 's'] })] }), _jsx("div", { className: "space-y-2.5", children: items.map((question) => (_jsx(QuestionRow, { question: question, editing: editingId === question._id, busy: deletingId !== null || saving, onEdit: () => openEdit(question), onDelete: () => setPendingDelete(question) }, question._id))) })] }, dept.key))) })), _jsx(AlertDialog, { open: pendingDelete !== null, onOpenChange: (open) => {
                    if (!open)
                        setPendingDelete(null);
                }, children: _jsxs(AlertDialogContent, { className: "rounded-2xl border-cov-line", children: [_jsxs(AlertDialogHeader, { children: [_jsxs(AlertDialogTitle, { children: ["Delete \u201C", pendingDelete?.title, "\u201D?"] }), _jsx(AlertDialogDescription, { children: "This permanently removes the question paper from the bank." })] }), _jsxs(AlertDialogFooter, { children: [_jsx(AlertDialogCancel, { disabled: deletingId !== null, children: "Keep it" }), _jsxs(AlertDialogAction, { className: "bg-destructive text-white hover:bg-destructive/90", disabled: deletingId !== null, onClick: (e) => {
                                        e.preventDefault();
                                        void handleConfirmDelete();
                                    }, children: [deletingId !== null ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" })) : null, "Delete paper"] })] })] }) })] }));
}
