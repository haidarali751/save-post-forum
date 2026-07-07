'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Locale = 'en' | 'es';

export const locales = {
    en: {
        login: {
            title: 'Saved Posts Forum',
            subtitle: 'Log in to discuss and save posts',
            quickTitle: 'Quick Login as Seed Student',
            alice: 'Alice Smith (CS-101 & CS-102)',
            bob: 'Bob Johnson (CS-102 & CS-201)',
            charlie: 'Charlie Brown (CS-101)',
            loading: 'Logging in...',
            customTitle: 'Or enter credentials',
            emailLabel: 'Email Address',
            passwordLabel: 'Password',
            submit: 'Sign In',
            error: 'Invalid email or password',
        },
        nav: {
            feed: 'Discussion Feed',
            saved: 'Saved Bookmarks',
            logout: 'Sign Out',
        },
        feed: {
            title: 'Course Discussion Feed',
            selectCourse: 'Select a Course',
            notEnrolled: 'Select a course in the sidebar to view discussions.',
            empty: 'No posts in this course yet.',
            by: 'by',
            next: 'Next',
            prev: 'Previous',
            page: 'Page {current} of {total}',
        },
        saved: {
            title: 'My Saved Bookmarks',
            emptyTitle: 'No bookmarks yet',
            emptyDesc: 'Posts you save from your enrolled courses will appear here.',
            savedAt: 'Saved on',
            origin: 'Course',
        },
        bookmarks: {
            save: 'Bookmark',
            unsave: 'Saved',
            saves_0: 'No bookmarks',
            saves_1: '1 bookmark',
            saves_other: '{count} bookmarks',
        }
    },
    es: {
        login: {
            title: 'Foro de Temas Guardados',
            subtitle: 'Inicia sesión para debatir y guardar posts',
            quickTitle: 'Acceso Rápido Estudiante de Semilla',
            alice: 'Alice Smith (CS-101 y CS-102)',
            bob: 'Bob Johnson (CS-102 y CS-201)',
            charlie: 'Charlie Brown (CS-101)',
            loading: 'Iniciando sesión...',
            customTitle: 'O ingresa tus credenciales',
            emailLabel: 'Dirección de Correo',
            passwordLabel: 'Contraseña',
            submit: 'Iniciar Sesión',
            error: 'Correo electrónico o contraseña incorrectos',
        },
        nav: {
            feed: 'Feed de Discusión',
            saved: 'Marcadores Guardados',
            logout: 'Cerrar Sesión',
        },
        feed: {
            title: 'Feed de Discusión del Curso',
            selectCourse: 'Selecciona un Curso',
            notEnrolled: 'Seleccione un curso en la barra lateral para ver discusiones.',
            empty: 'Aún no hay publicaciones en este curso.',
            by: 'por',
            next: 'Siguiente',
            prev: 'Anterior',
            page: 'Página {current} de {total}',
        },
        saved: {
            title: 'Mis Marcadores Guardados',
            emptyTitle: 'Sin marcadores aún',
            emptyDesc: 'Los posts que guardes de tus cursos aparecerán aquí.',
            savedAt: 'Guardado el',
            origin: 'Curso',
        },
        bookmarks: {
            save: 'Guardar',
            unsave: 'Guardado',
            saves_0: 'Sin marcadores',
            saves_1: '1 marcador',
            saves_other: '{count} marcadores',
        }
    }
};

interface I18nContextProps {
    locale: Locale;
    setLocale: (lang: Locale) => void;
    t: (path: string, args?: Record<string, string | number>) => string;
    tPlural: (count: number) => string;
}

const I18nContext = createContext<I18nContextProps | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>('en');

    // Load saved locale choice
    useEffect(() => {
        const saved = localStorage.getItem('locale') as Locale;
        if (saved === 'en' || saved === 'es') {
            setLocaleState(saved);
        }
    }, []);

    const setLocale = (lang: Locale) => {
        setLocaleState(lang);
        localStorage.setItem('locale', lang);
    };

    const t = (path: string, args?: Record<string, string | number>): string => {
        const parts = path.split('.');
        let current: any = locales[locale];

        for (const part of parts) {
            if (current && typeof current === 'object' && part in current) {
                current = current[part];
            } else {
                return path;
            }
        }

        if (typeof current !== 'string') {
            return path;
        }

        let text = current;
        if (args) {
            Object.entries(args).forEach(([key, val]) => {
                text = text.replaceAll(`{${key}}`, String(val));
            });
        }
        return text;
    };

    const tPlural = (count: number): string => {
        if (count === 0) return t('bookmarks.saves_0');
        if (count === 1) return t('bookmarks.saves_1');
        return t('bookmarks.saves_other', { count });
    };

    return (
        <I18nContext.Provider value={{ locale, setLocale, t, tPlural }}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const ctx = useContext(I18nContext);
    if (!ctx) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return ctx;
}
