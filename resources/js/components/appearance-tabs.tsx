import { cn } from '@/lib/utils';
import { readWorkspaceTheme, saveWorkspaceTheme, THEME_EVENT, type WorkspaceTheme } from '@/lib/workspace-theme';
import { LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes, useEffect, useState } from 'react';

export default function AppearanceToggleTab({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const [appearance, setAppearance] = useState<WorkspaceTheme>(readWorkspaceTheme);

    useEffect(() => {
        const sync = () => setAppearance(readWorkspaceTheme());
        window.addEventListener(THEME_EVENT, sync);
        return () => window.removeEventListener(THEME_EVENT, sync);
    }, []);

    const tabs: { value: WorkspaceTheme; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Terang' },
        { value: 'dark', icon: Moon, label: 'Gelap' },
        { value: 'system', icon: Monitor, label: 'Sistem' },
    ];

    return (
        <div
            role="group"
            aria-label="Pilihan tema tampilan"
            className={cn('border-ws-edge bg-ws-tint inline-flex gap-1 rounded-full border p-1', className)}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => {
                const isActive = appearance === value;
                return (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => saveWorkspaceTheme(value)}
                        className={cn(
                            'focus-visible:outline-ws-action flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4',
                            isActive ? 'bg-ws-paper text-ws-action ring-ws-edge shadow-xs ring-1' : 'text-ws-soft hover:text-ws-ink',
                        )}
                    >
                        <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                        <span>{label}</span>
                    </button>
                );
            })}
        </div>
    );
}
