import { useState } from 'react';
import { ChevronDown, Coffee } from 'lucide-react';

/**
 * Warm footer strip (Figma "Coffee support section") + sticky footer bar.
 * Place inside a `min-h-screen flex flex-col` page wrapper; uses mt-auto.
 */
export function CoffeeFooter({ userName }) {
    const [isOpen, setIsOpen] = useState(false);

    const paymentMethods = [
        { name: 'bKash', number: '01633323083', logo: '/payments/bkash.svg' },
        { name: 'Nagad', number: '01633323083', logo: '/payments/nagad.webp' },
        { name: 'Rocket', number: '01633323083', logo: '/payments/rocket.webp' },
    ];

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
                            aria-controls="coffee-payment-options"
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

                    <div
                        id="coffee-payment-options"
                        aria-hidden={!isOpen}
                        className={`relative grid overflow-hidden transition-[grid-template-rows,opacity,margin] duration-500 ease-in-out motion-reduce:transition-none ${
                            isOpen ? 'mt-7 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
                        }`}
                    >
                        <div className="min-h-0 overflow-hidden">
                            <div className="rounded-2xl border border-cov-orange-light/60 bg-cov-cream-deep p-4 shadow-xl sm:p-5">
                                <div className="grid gap-3 sm:grid-cols-3">
                                    {paymentMethods.map((method) => (
                                        <div
                                            key={method.name}
                                            className="flex min-h-20 items-center justify-center gap-4 rounded-xl border border-cov-line bg-cov-cream px-4 py-3"
                                        >
                                            <img src={method.logo} alt={`${method.name} logo`} className="h-10 w-16 object-contain" />
                                            <span className="font-mono text-[15px] font-bold text-slate-800">{method.number}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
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
