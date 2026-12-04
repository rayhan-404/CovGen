'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Suspense, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { toast } from 'sonner';
import { DEPARTMENTS } from '@/data/departments';
import { DeptIcon } from '@/components/DeptIcon';
import { storeToken } from '@/lib/client-auth';
const emptyRegister = {
    fullName: '',
    studentId: '',
    department: '',
    section: '',
    semester: '',
    password: '',
};
export default function LoginPage() {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "flex min-h-screen items-center justify-center bg-cov-cream-deep", children: _jsx(Loader2, { className: "h-7 w-7 animate-spin text-primary" }) }), children: _jsx(LoginInner, {}) }));
}
function LoginInner() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    // only allow in-app paths as redirect target (never external URLs)
    const rawNext = params.get('next') || '/';
    const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';
    const [mode, setMode] = useState('login');
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [busy, setBusy] = useState(false);
    const [loginForm, setLoginForm] = useState({ studentId: '', password: '' });
    const [registerForm, setRegisterForm] = useState(emptyRegister);
    async function submitLogin(e) {
        e.preventDefault();
        setBusy(true);
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...loginForm, remember }),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.error || 'Login failed.');
                return;
            }
            if (data.token)
                storeToken(data.token);
            toast.success(`Welcome back, ${data.user.name}!`);
            navigate(next);
        }
        catch {
            toast.error('Network error. Please try again.');
        }
        finally {
            setBusy(false);
        }
    }
    async function submitRegister(e) {
        e.preventDefault();
        if (!registerForm.fullName.trim() || !registerForm.studentId.trim() || !registerForm.department || !registerForm.section.trim() || !registerForm.semester.trim()) {
            toast.error('Please fill all the required fields.');
            return;
        }
        setBusy(true);
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registerForm),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.error || 'Registration failed.');
                return;
            }
            if (data.token)
                storeToken(data.token);
            toast.success(`Account created. Welcome, ${data.user.name}!`);
            navigate(next);
        }
        catch {
            toast.error('Network error. Please try again.');
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("main", { className: "relative min-h-screen overflow-hidden bg-cov-cream-deep", children: [_jsx("div", { className: "pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-cov-orange-light/70", "aria-hidden": true }), _jsx("div", { className: "pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-cov-orange-light/50", "aria-hidden": true }), _jsx("div", { className: "pointer-events-none absolute top-1/3 left-6 h-10 w-10 rounded-full bg-white/40", "aria-hidden": true }), _jsx("div", { className: "relative mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-6", children: _jsxs("div", { className: "grid w-full overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_-30px_rgba(150,60,20,0.35)] lg:grid-cols-[1.15fr_1fr]", children: [_jsxs("section", { className: "cov-banner relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex", "aria-label": "About CovGen", children: [_jsx("span", { className: "pointer-events-none absolute -top-14 -left-10 h-44 w-44 rounded-full bg-white/10", "aria-hidden": true }), _jsx("span", { className: "pointer-events-none absolute right-8 -bottom-16 h-52 w-52 rounded-full bg-cov-orange-light/60", "aria-hidden": true }), _jsx("div", { className: "relative", children: _jsxs("h1", { className: "font-script text-[38px] font-bold leading-[1.15] drop-shadow-sm", children: ["University Cover Page Generator", _jsx("br", {}), "& Question Bank"] }) }), _jsxs("div", { className: "relative my-8 flex justify-center", children: [_jsxs("div", { className: "w-[240px] rotate-[-4deg] rounded-lg bg-[#f4f2ef] p-5 shadow-[0_24px_50px_-18px_rgba(80,30,5,0.55)] ring-1 ring-black/5", children: [_jsx("p", { className: "text-center text-[8px] font-semibold tracking-[0.18em] text-neutral-600", children: "NORTH WESTERN UNIVERSITY" }), _jsx("div", { className: "mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-neutral-800", children: _jsx("span", { className: "text-[9px] font-extrabold tracking-wide text-neutral-800", children: "NWU" }) }), _jsxs("p", { className: "mt-2 text-center text-[13px] font-extrabold leading-tight text-neutral-900", children: ["North Western", _jsx("br", {}), "University"] }), _jsx("div", { className: "mx-auto mt-2 h-px w-24 bg-neutral-800" }), _jsxs("p", { className: "mt-3 text-center text-[7px] font-bold tracking-[0.2em] text-neutral-700", children: ["ASSIGNMENT", _jsx("br", {}), "COVER PAGE"] }), _jsx("div", { className: "mt-4 space-y-1.5", children: ['Course: Software Engineering', 'Student Name: ..................', 'ID: ..................', 'Semester: ..................', 'Submitted To: ..................'].map((line, i) => (_jsx("p", { className: "text-[7px] text-neutral-600", children: line }, i))) }), _jsx("p", { className: "mt-5 text-center text-[6px] text-neutral-500", children: "Department of Computer Science & Engineering" })] }), _jsx("span", { className: "absolute right-8 top-6 text-lg", "aria-hidden": true, children: "\u2726" }), _jsx("span", { className: "absolute bottom-10 left-6 text-sm", "aria-hidden": true, children: "\u2726" })] }), _jsxs("div", { className: "relative flex items-end justify-between gap-6", children: [_jsxs("p", { className: "font-script text-[26px] font-bold leading-snug", children: ["Just fill the form.", _jsx("br", {}), "Download your", _jsx("br", {}), "beautiful cover page."] }), _jsx("p", { className: "max-w-[190px] text-[13px] font-medium leading-relaxed text-white/85", children: "Create clean, professional university cover pages in seconds." })] })] }), _jsx("section", { className: "flex flex-col justify-center px-6 py-10 sm:px-12", "aria-label": "Authentication", children: _jsxs("div", { className: "mx-auto w-full max-w-md", children: [_jsxs("h2", { className: "text-[52px] font-extrabold tracking-tight text-primary", children: ["Heyy", _jsx("span", { "aria-hidden": true, children: "..." })] }), _jsxs("div", { className: "mt-6 grid grid-cols-2 rounded-2xl border border-cov-line bg-cov-cream/60 p-1.5", role: "tablist", "aria-label": "Choose login or create account", children: [_jsx("button", { role: "tab", "aria-selected": mode === 'login', onClick: () => setMode('login'), className: `rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${mode === 'login' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`, children: "Log in" }), _jsx("button", { role: "tab", "aria-selected": mode === 'register', onClick: () => setMode('register'), className: `rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${mode === 'register' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`, children: "Create account" })] }), mode === 'login' ? (_jsxs("form", { className: "mt-7 space-y-4", onSubmit: submitLogin, children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "login-id", className: "sr-only", children: "Student ID" }), _jsxs("div", { className: "relative", children: [_jsx(UserRound, { className: "absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground", "aria-hidden": true }), _jsx(Input, { id: "login-id", placeholder: "Student ID", autoComplete: "username", value: loginForm.studentId, onChange: (e) => setLoginForm({ ...loginForm, studentId: e.target.value }), className: "h-12 rounded-xl border-input bg-cov-cream/50 pl-11 text-[15px]", required: true })] })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "login-password", className: "sr-only", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { className: "absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground", "aria-hidden": true }), _jsx(Input, { id: "login-password", type: showPassword ? 'text' : 'password', placeholder: "Password", autoComplete: "current-password", value: loginForm.password, onChange: (e) => setLoginForm({ ...loginForm, password: e.target.value }), className: "h-12 rounded-xl border-input bg-cov-cream/50 pl-11 pr-11 text-[15px]", required: true }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), "aria-label": showPassword ? 'Hide password' : 'Show password', className: "absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground", children: showPassword ? _jsx(EyeOff, { className: "h-4.5 w-4.5" }) : _jsx(Eye, { className: "h-4.5 w-4.5" }) })] })] }), _jsxs("div", { className: "flex items-center gap-2.5 pt-1", children: [_jsx(Checkbox, { id: "remember", checked: remember, onCheckedChange: (v) => setRemember(v === true), className: "h-4.5 w-4.5 rounded-md border-muted-foreground/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary" }), _jsx(Label, { htmlFor: "remember", className: "text-sm font-medium text-muted-foreground", children: "Remember me" })] }), _jsx(Button, { type: "submit", disabled: busy, className: "mt-2 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-primary text-lg font-semibold shadow-[0_14px_30px_-10px_rgba(232,85,30,0.6)] transition hover:bg-cov-orange-dark", children: busy ? _jsx(Loader2, { className: "h-5 w-5 animate-spin" }) : (_jsxs(_Fragment, { children: ["Continue", _jsx("span", { className: "flex h-7 w-7 items-center justify-center rounded-full bg-white/25", children: _jsx(ArrowRight, { className: "h-4 w-4" }) })] })) })] })) : (_jsxs("form", { className: "mt-7 space-y-3.5", onSubmit: submitRegister, children: [_jsxs("div", { className: "grid gap-3.5 sm:grid-cols-2", children: [_jsxs("div", { className: "sm:col-span-2", children: [_jsx(Label, { htmlFor: "reg-name", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Full Name" }), _jsx(Input, { id: "reg-name", placeholder: "e.g. M Rayhan", value: registerForm.fullName, onChange: (e) => setRegisterForm({ ...registerForm, fullName: e.target.value }), className: "h-11 rounded-xl bg-cov-cream/50", required: true })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "reg-id", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Student ID" }), _jsx(Input, { id: "reg-id", placeholder: "e.g. 20242025010", value: registerForm.studentId, onChange: (e) => setRegisterForm({ ...registerForm, studentId: e.target.value }), className: "h-11 rounded-xl bg-cov-cream/50", required: true })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "reg-dept", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Department" }), _jsxs(Select, { value: registerForm.department, onValueChange: (v) => setRegisterForm({ ...registerForm, department: v }), required: true, children: [_jsx(SelectTrigger, { id: "reg-dept", className: "h-11 w-full rounded-xl bg-cov-cream/50", children: _jsx(SelectValue, { placeholder: "Select" }) }), _jsx(SelectContent, { children: DEPARTMENTS.map((d) => (_jsx(SelectItem, { value: d.key, children: _jsxs("span", { className: "flex items-center gap-2", children: [_jsx(DeptIcon, { dept: d, className: "h-4 w-4", style: { color: d.color } }), d.short, " \u2014 ", d.label.replace('Department of ', '')] }) }, d.key))) })] })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "reg-section", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Section" }), _jsx(Input, { id: "reg-section", placeholder: "e.g. A", value: registerForm.section, onChange: (e) => setRegisterForm({ ...registerForm, section: e.target.value }), className: "h-11 rounded-xl bg-cov-cream/50", required: true })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "reg-semester", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Semester" }), _jsx(Input, { id: "reg-semester", placeholder: "e.g. Fall-24", value: registerForm.semester, onChange: (e) => setRegisterForm({ ...registerForm, semester: e.target.value }), className: "h-11 rounded-xl bg-cov-cream/50", required: true })] }), _jsxs("div", { className: "sm:col-span-2", children: [_jsx(Label, { htmlFor: "reg-password", className: "mb-1.5 text-sm font-semibold text-foreground", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { className: "absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground", "aria-hidden": true }), _jsx(Input, { id: "reg-password", type: showPassword ? 'text' : 'password', placeholder: "Minimum 6 characters", value: registerForm.password, onChange: (e) => setRegisterForm({ ...registerForm, password: e.target.value }), className: "h-11 rounded-xl bg-cov-cream/50 pl-11 pr-11", required: true, minLength: 6 }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), "aria-label": showPassword ? 'Hide password' : 'Show password', className: "absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground", children: showPassword ? _jsx(EyeOff, { className: "h-4.5 w-4.5" }) : _jsx(Eye, { className: "h-4.5 w-4.5" }) })] })] })] }), _jsx(Button, { type: "submit", disabled: busy, className: "flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-primary text-lg font-semibold shadow-[0_14px_30px_-10px_rgba(232,85,30,0.6)] transition hover:bg-cov-orange-dark", children: busy ? _jsx(Loader2, { className: "h-5 w-5 animate-spin" }) : (_jsxs(_Fragment, { children: ["Create my account", _jsx("span", { className: "flex h-7 w-7 items-center justify-center rounded-full bg-white/25", children: _jsx(ArrowRight, { className: "h-4 w-4" }) })] })) }), _jsx("p", { className: "text-center text-xs text-muted-foreground", children: "Your name, ID, department, section & semester auto-fill every cover page later." })] })), _jsxs("p", { className: "mt-6 text-center text-[13px] text-muted-foreground", children: ["Administrator?", ' ', _jsx(Link, { to: "/admin", className: "font-semibold text-primary underline-offset-2 hover:underline", children: "Go to Admin Panel" })] })] }) })] }) })] }));
}
