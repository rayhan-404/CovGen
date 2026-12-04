'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { KeyRound, Loader2, ShieldCheck, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchJson } from './admin-types';
import { storeToken } from '@/lib/client-auth';
export function AdminLogin({ onAuthenticated }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting)
            return;
        setError('');
        setSubmitting(true);
        try {
            const login = await fetchJson('/api/auth/admin', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });
            if (login.token)
                storeToken(login.token);
            // Re-check the session so the UI trusts the httpOnly cookie, not the login payload.
            const me = await fetchJson('/api/auth/me');
            const user = me.user ?? login.user;
            if (!user || user.role !== 'admin') {
                throw new Error('Session could not be established. Please try again.');
            }
            toast.success(`Welcome back, ${user.name}.`);
            onAuthenticated(user);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
            setError(message);
            toast.error(message);
        }
        finally {
            setSubmitting(false);
        }
    };
    return (_jsx("main", { className: "flex flex-1 items-center justify-center px-4 py-10", children: _jsx("section", { "aria-label": "Admin login", className: "w-full max-w-md", children: _jsxs("div", { className: "rounded-[28px] border border-cov-line bg-white p-6 shadow-[0_28px_60px_-28px_rgba(232,85,30,0.4)] sm:p-8", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "cov-banner flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-[0_14px_30px_-12px_rgba(232,85,30,0.7)]", children: _jsx(ShieldCheck, { className: "h-7 w-7 text-white", "aria-hidden": "true" }) }), _jsxs("div", { className: "min-w-0", children: [_jsx("h1", { className: "font-script text-3xl leading-tight text-cov-ink", children: "Admin Panel\u2026" }), _jsx("p", { className: "mt-0.5 text-xs text-muted-foreground", children: "Sign in to manage cover styles and the question bank." })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "mt-6 space-y-4", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "admin-username", children: "Username" }), _jsx(Input, { id: "admin-username", name: "username", autoComplete: "username", placeholder: "admin", value: username, onChange: (e) => setUsername(e.target.value), required: true })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { htmlFor: "admin-password", children: "Password" }), _jsx(Input, { id: "admin-password", name: "password", type: "password", autoComplete: "current-password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", value: password, onChange: (e) => setPassword(e.target.value), required: true })] }), error ? (_jsx("p", { role: "alert", className: "rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive", children: error })) : null, _jsx(Button, { type: "submit", disabled: submitting, className: "h-11 w-full text-[15px] font-semibold", children: submitting ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "animate-spin", "aria-hidden": "true" }), " Signing in\u2026"] })) : ('Sign in') })] }), _jsxs("div", { className: "mt-5 rounded-2xl border border-cov-line bg-cov-cream p-3.5", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-cov-amber", children: [_jsx(KeyRound, { className: "h-3.5 w-3.5", "aria-hidden": "true" }), "Seed credentials \u2014 change later"] }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", className: "h-7 gap-1 border-cov-line px-2 text-[11px]", onClick: () => {
                                            setUsername('admin');
                                            setPassword('admin123');
                                        }, children: [_jsx(Wand2, { className: "h-3 w-3", "aria-hidden": "true" }), "Fill"] })] }), _jsx("p", { className: "mt-2 font-mono text-xs text-cov-ink", children: "admin / admin123" })] })] }) }) }));
}
