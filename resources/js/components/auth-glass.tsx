import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Handshake, type LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
export function AuthGlass({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="jm-public-icons jm-glass jm-login">
            <Head title={title} />
            <Link href="/" className="jm-back">
                <ArrowLeft size={17} />
                Beranda
            </Link>
            <svg className="jm-tide" aria-hidden="true" viewBox="0 0 1440 540" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="tide" x1="0" y1="0" x2="0.2" y2="1">
                        <stop stopColor="#fff" stopOpacity=".85" />
                        <stop offset=".04" stopColor="#80bbc9" stopOpacity=".66" />
                        <stop offset="1" stopColor="#17426a" stopOpacity=".78" />
                    </linearGradient>
                </defs>
                {['M-20 80 C330 480 780 520 1460 30', 'M-20 340 C480 580 970 -60 1460 250', 'M-20 260 C320 10 890 680 1460 215'].map((d) => (
                    <path key={d} d={d + ' V560 H-20 Z'} fill="url(#tide)" stroke="#ffffffaa" strokeWidth="2" />
                ))}
            </svg>
            <main>
                <div className="jm-signin">
                    <Link className="jm-login-brand" href="/">
                        <Handshake size={40} />
                        JobMate
                    </Link>
                    {children}
                </div>
            </main>
        </div>
    );
}
export function AuthField({
    id,
    label,
    icon: Icon,
    error,
    ...props
}: Omit<ComponentProps<'input'>, 'id'> & { id: string; label: string; icon: LucideIcon; error?: string }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-[#0F1115]">
                {label}
            </label>
            <div className="relative">
                <Icon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" size={17} aria-hidden="true" />
                <input
                    id={id}
                    name={id}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-galat` : undefined}
                    className="h-12 w-full rounded-xl border border-[#D4D4D8] bg-white pr-3.5 pl-10 text-sm text-[#0F1115] transition-colors placeholder:text-[#71717A] read-only:text-[#52525B] focus:border-[#105B80] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0A4463]"
                    {...props}
                />
            </div>
            {error && (
                <p id={`${id}-galat`} role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {error}
                </p>
            )}
        </div>
    );
}
export function AuthSubmit({ processing, children }: { processing: boolean; children: ReactNode }) {
    return (
        <button
            type="submit"
            onClick={(event) => {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const button = event.currentTarget;
                const rect = button.getBoundingClientRect();
                const wave = button.querySelector<HTMLElement>('.jm-wave');
                if (!wave) return;
                wave.style.left = event.detail ? event.clientX - rect.left + 'px' : '50%';
                wave.getAnimations().forEach((animation) => animation.cancel());
                wave.animate(
                    [
                        { transform: 'translate(-50%, -50%) scale(.03,.12)', opacity: 0.85 },
                        { transform: 'translate(-50%, -50%) scale(.52,.85)', opacity: 0.54, offset: 0.45 },
                        { transform: 'translate(-50%, -50%) scale(1.12,1.25)', opacity: 0 },
                    ],
                    { duration: 520, easing: 'cubic-bezier(.18,.65,.27,1)' },
                );
            }}
            onPointerMove={(event) => {
                if (event.pointerType !== 'mouse') return;
                const button = event.currentTarget;
                const bounds = button.getBoundingClientRect();
                button.style.setProperty('--glint', ((event.clientX - bounds.left) / bounds.width) * 100 + '%');
            }}
            disabled={processing}
            aria-busy={processing}
            className="mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-[#105B80] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0A4463] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A4463] disabled:cursor-not-allowed disabled:opacity-60"
        >
            <i className="jm-wave" aria-hidden="true" />
            <span>{children}</span>
            <ArrowRight size={19} aria-hidden="true" />
        </button>
    );
}
