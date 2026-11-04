
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    Injectable,
    PLATFORM_ID,
    inject,
    signal
} from '@angular/core';

export type AppTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'edumetrics-theme';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {

    private readonly document = inject(DOCUMENT);
    private readonly platformId = inject(PLATFORM_ID);

    readonly theme = signal<AppTheme>('light');

    constructor() {
        this.initializeTheme();
    }

    /**
     * Cambia entre modo claro y oscuro.
     */
    toggleTheme(): void {
        const nextTheme: AppTheme =
            this.theme() === 'light' ? 'dark' : 'light';

        this.setTheme(nextTheme);
    }

    /**
     * Establece un tema específico.
     */
    setTheme(theme: AppTheme): void {
        this.theme.set(theme);
        this.applyTheme(theme);

        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        try {
            this.document.defaultView?.localStorage.setItem(
                THEME_STORAGE_KEY,
                theme
            );
        } catch {
            // La aplicación sigue funcionando aunque
            // el navegador no permita utilizar localStorage.
        }
    }

    /**
     * Recupera el tema guardado o utiliza la preferencia
     * del sistema operativo como valor inicial.
     */
    private initializeTheme(): void {
        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        const browserWindow = this.document.defaultView;

        if (!browserWindow) {
            return;
        }

        let savedTheme: string | null = null;

        try {
            savedTheme = browserWindow.localStorage.getItem(
                THEME_STORAGE_KEY
            );
        } catch {
            // Se utilizará la preferencia del sistema.
        }

        const prefersDark =
            browserWindow.matchMedia?.('(prefers-color-scheme: dark)').matches
            ?? false;

        const initialTheme: AppTheme =
            savedTheme === 'dark' || savedTheme === 'light'
                ? savedTheme
                : prefersDark
                    ? 'dark'
                    : 'light';

        this.theme.set(initialTheme);
        this.applyTheme(initialTheme);
    }

    /**
     * Aplica el tema al documento completo.
     */
    private applyTheme(theme: AppTheme): void {
        const root = this.document.documentElement;

        root.setAttribute('data-theme', theme);
        root.style.colorScheme = theme;
    }
}
