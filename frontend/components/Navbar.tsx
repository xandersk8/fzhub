"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchWithAuth, API_URL } from '@/lib/api';
import { useLanguage } from './LanguageContext';
import { Bell } from 'lucide-react';

export default function Navbar() {
    const pathname = usePathname();
    const { t } = useLanguage();
    const [user, setUser] = useState<any>(null);
    const [notifications, setNotifications] = useState<any[]>([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchWithAuth('/auth/me')
                .then(res => res.ok ? res.json() : null)
                .then(data => setUser(data))
                .catch(() => setUser(null));

            fetchWithAuth('/notifications/')
                .then(res => res.ok ? res.json() : [])
                .then(data => setNotifications(data))
                .catch(() => { });
        } else {
            setUser(null);
            setNotifications([]);
        }
    }, [pathname]);

    const unreadCount = notifications.filter(n => !n.is_read).length;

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

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }} className="hide-mobile">
                                {user.username.toUpperCase()}
                            </span>

                            {/* Notification Bell */}
                            <Link href="/profile" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <Bell size={20} color={unreadCount > 0 ? 'var(--primary)' : 'var(--text-muted)'} />
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute', top: '-5px', right: '-8px', background: 'var(--primary)',
                                        color: 'white', fontSize: '0.6rem', padding: '1px 5px', borderRadius: '10px',
                                        fontWeight: 700
                                    }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </Link>

                            <button
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    window.location.href = '/login';
                                }}
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--text)',
                                    padding: '0.4rem 0.8rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.75rem',
                                    fontWeight: 700
                                }}
                            >
                                LOGOFF
                            </button>
                        </div>
                    ) : (
                        <Link href="/login" className="btn-primary" style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem' }}>
                            {t('nav_login')}
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
