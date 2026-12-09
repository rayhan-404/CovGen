import { useState } from 'react';
import { Check, ChevronDown, Coffee, Copy } from 'lucide-react';

/**
 * Warm footer strip (Figma "Coffee support section") + sticky footer bar.
 * Place inside a `min-h-screen flex flex-col` page wrapper; uses mt-auto.
 */
export function CoffeeFooter({ userName }) {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState('');

    const paymentMethods = [
        { name: 'bKash', number: '01633323083', logoClass: 'bg-[#df1684]', logoText: 'b', textClass: 'text-[#df1684]' },
        { name: 'Nagad', number: '01633323083', logoClass: 'bg-[#ef6c23]', logoText: 'ন', textClass: 'text-[#ef6c23]' },
        { name: 'Rocket', number: '01633323083', logoClass: 'bg-[#7b2cbf]', logoText: 'R', textClass: 'text-[#7b2cbf]' },
    ];

    async function copyNumber(method, number) {
        try {
            await navigator.clipboard.writeText(number);
            setCopied(method);
            window.setTimeout(() => setCopied(''), 1600);
        } catch {
            setCopied('');
        }
    }

    return (
        <footer className="mt-auto">
            <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6">
                <section
                    className="cov-banner relative overflow-hidden rounded-[28px] px-8 py-10 text-white shadow-[0_18px_40px_-18px_rgba(232,85,30,0.5)] sm:px-14"
                    aria-label="Support CovGen"
                >
                    <span className="pointer-events-none absolute -top-14 -left-6 h-44 w-44 rounded-full bg-cov-orange-light/90" aria-hidden="true" />
                    <span className="pointer-events-none absolute -bottom-20 right-16 h-56 w-56 rounded-full bg-cov-orange-light/60" aria-hidden="true" />

                    <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                        <h2 className="font-script text-3xl font-bold sm:text-4xl">Heyy... Enjoying This Tool?</h2>

                        <button
                            type="button"
                            className="group flex items-center gap-4 text-left"
                            aria-label="Buy me a coffee"
                            aria-expanded={isOpen}
                            onClick={() => setIsOpen((open) => !open)}
                        >
                            <span className="hidden text-right leading-tight sm:block">
                                <span className="block text-lg font-extrabold tracking-widest">BUY ME A</span>
                                <span className="block text-lg font-extrabold tracking-widest">COFFEE</span>
                            </span>
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cov-orange-light transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                                {isOpen ? (
                                    <ChevronDown className="h-8 w-8 rotate-180 text-cov-orange-dark transition-transform" strokeWidth={2.2} />
                                ) : (
                                    <Coffee className="h-8 w-8 text-cov-orange-dark" strokeWidth={2.2} />
                                )}
                            </span>
                        </button>
                    </div>

                    {isOpen && (
                        <div className="relative mt-7 rounded-2xl border border-white/25 bg-white p-4 shadow-xl sm:p-5">
                            <p className="mb-4 text-center text-sm font-semibold text-slate-700 sm:text-left">
                                পছন্দের মাধ্যমে কফির জন্য সাপোর্ট করুন
                            </p>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {paymentMethods.map((method) => (
                                    <button
                                        type="button"
                                        key={method.name}
                                        onClick={() => copyNumber(method.name, method.number)}
                                        className="flex min-h-20 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md"
                                        aria-label={`${method.name} number ${method.number}. Click to copy`}
                                    >
                                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${method.logoClass} text-xl font-black text-white shadow-sm`}>
                                            {method.logoText}
                                        </span>
                                        <span className="min-w-0">
                                            <span className={`block text-sm font-extrabold ${method.textClass}`}>{method.name}</span>
                                            <span className="mt-0.5 block font-mono text-[15px] font-bold text-slate-800">{method.number}</span>
                                        </span>
                                        <span className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-500">
                                            {copied === method.name ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                <div className="flex flex-col items-center justify-between gap-2 pt-5 text-[13px] text-muted-foreground sm:flex-row">
                    <p>&copy; {new Date().getFullYear()} CovGen - University Cover Page Generator &amp; Question Bank</p>
                    <p>
                        Made with care{userName ? ` for ${userName}` : ''} - Clean covers in seconds
                    </p>
                </div>
            </div>
        </footer>
    );
}
