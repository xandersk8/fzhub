"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { useLanguage } from './LanguageContext';

export default function Navbar() {
    const pathname = usePathname();
    const { t } = useLanguage();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchWithAuth('/auth/me')
                .then(res => res.ok ? res.json() : null)
                .then(data => setUser(data))
                .catch(() => setUser(null));
        } else {
            setUser(null);
        }
    }, [pathname]);

    return (
        <nav className="glass" style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 1000,
            borderBottom: '1px solid var(--border)'
        }}>
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '70px'
            }}>
                <Link href="/" style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: 'var(--primary)',
                    fontFamily: 'var(--font-display)',
                    textTransform: 'uppercase'
                }}>
                    FZ<span style={{ color: 'var(--text)' }}>HUB</span>
                </Link>

                <div style={{ display: 'flex', gap: '2rem' }}>
                    <Link href="/rankings" style={{
                        fontFamily: 'var(--font-racing)',
                        color: pathname === '/rankings' ? 'var(--primary)' : 'var(--text)',
                        fontSize: '1.1rem'
                    }}>
                        {t('nav_rankings')}
                    </Link>
                    <Link href="/laps/register" style={{
                        fontFamily: 'var(--font-racing)',
                        color: pathname === '/laps/register' ? 'var(--primary)' : 'var(--text)',
                        fontSize: '1.1rem'
                    }}>
                        {t('nav_register')}
                    </Link>
                    <Link href="/profile" style={{
                        fontFamily: 'var(--font-racing)',
                        color: pathname === '/profile' ? 'var(--primary)' : 'var(--text)',
                        fontSize: '1.1rem'
                    }}>
                        {t('nav_profile')}
                    </Link>
                    {user?.is_admin && (
                        <Link href="/admin" style={{
                            fontFamily: 'var(--font-racing)',
                            color: pathname === '/admin' ? 'gold' : 'gold',
                            fontSize: '1.1rem',
                            fontWeight: 700
                        }}>
                            {t('nav_admin')}
                        </Link>
                    )}
                </div>

                <div>
                    {user ? (
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user.username}</span>
                    ) : (
                        <Link href="/login" className="btn-primary" style={{ fontSize: '0.9rem' }}>
                            {t('nav_login')}
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
