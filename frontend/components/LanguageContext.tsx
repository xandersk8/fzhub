"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTranslation } from '@/lib/translations';
import { fetchWithAuth } from '@/lib/api';

type LanguageContextType = {
    language: string;
    setLanguage: (lang: string) => void;
    t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLang] = useState('pt-br');

    useEffect(() => {
        const stored = localStorage.getItem('language');
        if (stored) setLang(stored);

        // Fetch user preference if logged in
        fetchWithAuth('/auth/me').then(res => {
            if (res.ok) return res.json();
        }).then(user => {
            if (user?.language) {
                setLang(user.language);
                localStorage.setItem('language', user.language);
            }
        }).catch(() => { });
    }, []);

    const setLanguage = async (lang: string) => {
        setLang(lang);
        localStorage.setItem('language', lang);

        // Update on backend if logged in
        try {
            await fetchWithAuth('/auth/me', {
                method: 'PUT',
                body: JSON.stringify({ language: lang })
            });
        } catch (e) { }
    };

    const t = (key: string) => getTranslation(language, key);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
