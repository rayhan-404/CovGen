'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { FileStack, LayoutGrid, Loader2, LogOut, Paintbrush } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { AdminLogin } from '@/components/admin/admin-login';
import { StatsRow } from '@/components/admin/admin-stats';
import { StyleManager } from '@/components/admin/style-manager';
import { QuestionManager } from '@/components/admin/question-manager';
import { fetchJson } from '@/components/admin/admin-types';
import { clearStoredToken } from '@/lib/client-auth';
export default function AdminPage() {
    const [phase, setPhase] = useState('checking');
    const [admin, setAdmin] = useState(null);
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [styleTotal, setStyleTotal] = useState(null);
    const [publishedTotal, setPublishedTotal] = useState(null);
    const [activeTab, setActiveTab] = useState('styles');
    const [loggingOut, setLoggingOut] = useState(false);
    // Session gate: decide between the login card and the dashboard.
    useEffect(() => {
        let cancelled = false;
        const check = async () => {
            try {
                const data = await fetchJson('/api/auth/me');
                if (cancelled)
                    return;
                if (data.user && data.user.role === 'admin') {
                    setAdmin(data.user);
                    setPhase('ready');
                }
                else {
                    setPhase('login');
                }
            }
            catch {
                if (!cancelled)
                    setPhase('login');
            }
        };
        void check();
        return () => {
            cancelled = true;
        };
    }, []);
    const refreshStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            setStats(await fetchJson('/api/stats'));
        }
        catch {
            // Stats are cosmetic — keep whatever we already have.
        }
        finally {
            setStatsLoading(false);
        }
    }, []);
    useEffect(() => {
        if (phase === 'ready') {
            void refreshStats();
        }
        else {
            setStats(null);
            setStyleTotal(null);
            setPublishedTotal(null);
        }
    }, [phase, refreshStats]);
    const handleStyleCount = useCallback((total, published) => {
        setStyleTotal(total);
        setPublishedTotal(published);
    }, []);
    const handleAuthenticated = useCallback((user) => {
        setAdmin(user);
        setPhase('ready');
    }, []);
    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            clearStoredToken();
            setAdmin(null);
            setPhase('login');
            setActiveTab('styles');
            toast.success('Signed out of the admin panel.');
        }
        catch {
            toast.error('Logout failed. Please try again.');
        }
        finally {
            setLoggingOut(false);
        }
    };
    return (_jsxs("div", { className: "flex min-h-screen flex-col bg-cov-cream text-cov-ink", children: [_jsx(Toaster, { position: "top-right", richColors: true, closeButton: true }), phase === 'ready' && admin ? (_jsx("header", { className: "sticky top-0 z-40 border-b border-cov-line/80 bg-cov-cream/90 px-3 py-3 backdrop-blur sm:px-6", children: _jsxs("div", { className: "mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-cov-line bg-white px-4 py-3 shadow-[0_14px_34px_-20px_rgba(232,85,30,0.45)]", children: [_jsxs("div", { className: "flex min-w-0 items-center gap-3", children: [_jsx("div", { className: "cov-banner flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-[0_10px_24px_-10px_rgba(232,85,30,0.8)]", children: _jsx(LayoutGrid, { className: "h-5 w-5 text-white", "aria-hidden": "true" }) }), _jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-base font-bold leading-tight text-cov-orange", children: "CovGen Admin" }), _jsx("p", { className: "truncate text-[11px] text-muted-foreground", children: "Style & Question Manager" })] })] }), _jsxs("div", { className: "flex items-center gap-2 sm:gap-3", children: [_jsxs("div", { className: "hidden items-center gap-2 rounded-full bg-cov-cream-deep py-1.5 pl-1.5 pr-3 sm:flex", children: [_jsx("span", { className: "cov-banner flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white", children: admin.name.slice(0, 1).toUpperCase() }), _jsx("span", { className: "max-w-40 truncate text-sm font-medium", children: admin.name })] }), _jsxs(Button, { variant: "outline", size: "sm", className: "gap-1.5 border-cov-line hover:bg-cov-cream-deep hover:text-cov-orange-dark", onClick: () => void handleLogout(), disabled: loggingOut, children: [loggingOut ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": "true" })) : (_jsx(LogOut, { className: "h-4 w-4", "aria-hidden": "true" })), "Logout"] })] })] }) })) : null, phase === 'checking' ? (_jsx("main", { className: "flex flex-1 items-center justify-center px-4 py-10", children: _jsxs("div", { "aria-busy": "true", "aria-label": "Loading admin panel", className: "w-full max-w-md space-y-4 rounded-[28px] border border-cov-line bg-white p-8 shadow-[0_28px_60px_-28px_rgba(232,85,30,0.35)]", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx(Skeleton, { className: "h-14 w-14 rounded-2xl bg-cov-orange-light" }), _jsxs("div", { className: "flex-1 space-y-2", children: [_jsx(Skeleton, { className: "h-6 w-40 bg-cov-cream-deep" }), _jsx(Skeleton, { className: "h-3 w-56 bg-cov-cream" })] })] }), _jsx(Skeleton, { className: "h-10 w-full bg-cov-cream-deep" }), _jsx(Skeleton, { className: "h-10 w-full bg-cov-cream-deep" }), _jsx(Skeleton, { className: "h-11 w-full rounded-xl bg-cov-orange-light" })] }) })) : phase === 'login' ? (_jsx(AdminLogin, { onAuthenticated: handleAuthenticated })) : (_jsxs("main", { className: "mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-6 sm:py-6", children: [_jsx(StatsRow, { stats: stats, styleTotal: styleTotal, publishedTotal: publishedTotal, loading: statsLoading }), _jsxs(Tabs, { value: activeTab, onValueChange: setActiveTab, className: "mt-6", children: [_jsxs(TabsList, { className: "h-auto w-full justify-start gap-1 rounded-full border border-cov-line bg-white p-1 shadow-sm sm:w-fit", children: [_jsxs(TabsTrigger, { value: "styles", className: "gap-1.5 rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_8px_20px_-8px_rgba(232,85,30,0.7)] sm:px-5", children: [_jsx(Paintbrush, { className: "h-4 w-4", "aria-hidden": "true" }), "Cover Styles"] }), _jsxs(TabsTrigger, { value: "questions", className: "gap-1.5 rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_8px_20px_-8px_rgba(232,85,30,0.7)] sm:px-5", children: [_jsx(FileStack, { className: "h-4 w-4", "aria-hidden": "true" }), "Question Bank"] })] }), _jsx(TabsContent, { value: "styles", forceMount: true, className: "mt-5", children: _jsx(StyleManager, { onStyleCountChange: handleStyleCount }) }), _jsx(TabsContent, { value: "questions", forceMount: true, className: "mt-5", children: _jsx(QuestionManager, {}) })] })] })), _jsx("footer", { className: "mt-auto border-t border-cov-line bg-white/60", children: _jsxs("div", { className: "mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-1 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 text-[11px] text-muted-foreground sm:px-6", children: [_jsxs("span", { children: ["\u00A9 ", new Date().getFullYear(), " CovGen Admin"] }), _jsx("span", { children: "Cover styles and question papers, all in one place" })] }) })] }));
}
