export type WorkspaceTheme = 'light' | 'dark' | 'system';

export const THEME_EVENT = 'jobmate:theme';
const KEY = 'jobmate-m3-theme';

export function readWorkspaceTheme(): WorkspaceTheme {
    try {
        const saved = window.localStorage.getItem(KEY);
        return saved === 'dark' || saved === 'system' ? saved : 'light';
    } catch {
        return 'light';
    }
}

export function readWorkspaceDark(): boolean {
    const theme = readWorkspaceTheme();
    return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

export function saveWorkspaceTheme(theme: WorkspaceTheme) {
    try {
        window.localStorage.setItem(KEY, theme);
        window.localStorage.setItem('appearance', theme);
    } catch {
        return;
    }
    window.dispatchEvent(new Event(THEME_EVENT));
}
