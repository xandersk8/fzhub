"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchWithAuth, API_URL } from '@/lib/api';
import { useLanguage } from './LanguageContext';
import { Bell, Menu, X, LogOut, Settings, Languages, User, Shield } from 'lucide-react';

export default function Navbar() {
    const pathname = usePathname();
    const { t } = useLanguage();
    const [user, setUser] = useState<any>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        setIsMenuOpen(false); // Close menu on route change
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
        <>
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

                    <div style={{ display: 'flex', gap: '2rem' }} className="hide-mobile">
                        <Link href="/events" style={{
                            fontFamily: 'var(--font-racing)',
                            color: pathname === '/events' ? 'var(--primary)' : 'var(--text)',
                            fontSize: '1.1rem'
                        }}>
                            EVENTOS
                        </Link>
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
                    </div>

                    {/* Mobile Quick Access */}
                    <div style={{ display: 'none' }} className="show-mobile-flex">
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                            <Link href="/rankings" style={{ color: pathname === '/rankings' ? 'var(--primary)' : 'var(--text)' }}><Trophy size={20} /></Link>
                            <Link href="/laps/register" style={{ color: pathname === '/laps/register' ? 'var(--primary)' : 'var(--text)' }}><Plus size={20} /></Link>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        {user ? (
                            <Link href="/profile" style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '0.4rem' }}>
                                <Bell size={20} color={unreadCount > 0 ? 'var(--primary)' : 'var(--text-muted)'} />
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute', top: '1px', right: '0px', background: 'var(--primary)',
                                        color: 'white', fontSize: '0.55rem', padding: '1px 4px', borderRadius: '10px',
                                        fontWeight: 800, border: '2px solid var(--background)'
                                    }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </Link>
                        ) : null}

                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', padding: '0.5rem' }}
                        >
                            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Side Menu Drawer */}
            <div style={{
                position: 'fixed',
                top: '70px',
                right: isMenuOpen ? '0' : '-100%',
                width: '300px',
                height: 'calc(100vh - 70px)',
                background: 'var(--surface)',
                borderLeft: '1px solid var(--border)',
                zIndex: 999,
                transition: 'right 0.3s ease-in-out',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.5)'
            }}>
                <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '0.5rem' }}>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, overflow: 'hidden' }}>
                                {user.avatar_url ? <img src={`${API_URL}${user.avatar_url}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.username[0]}
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.username.toUpperCase()}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>LVL {user.level} • {user.title}</div>
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block' }}>{t('nav_login')}</Link>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '1px' }}>NAVEGAÇÃO</div>
                    <MenuLink href="/events" icon={<Calendar size={18} />} label="EVENTOS" active={pathname === '/events'} />
                    <MenuLink href="/rankings" icon={<Trophy size={18} />} label={t('nav_rankings')} active={pathname === '/rankings'} />
                    <MenuLink href="/laps/register" icon={<Plus size={18} />} label={t('nav_register')} active={pathname === '/laps/register'} />
                    <MenuLink href="/profile" icon={<User size={18} />} label={t('nav_profile')} active={pathname === '/profile'} />
                </div>

                {user?.is_admin && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                        <div style={{ fontSize: '0.65rem', color: 'gold', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '1px' }}>ADMINISTRAÇÃO</div>
                        <MenuLink href="/admin" icon={<Shield size={18} />} label="PAINEL ADMIN" active={pathname === '/admin'} color="gold" />
                    </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                    {user && (
                        <button
                            onClick={() => { localStorage.removeItem('token'); window.location.href = '/login'; }}
                            style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0.8rem', fontWeight: 700, fontSize: '0.9rem' }}
                        >
                            <LogOut size={18} /> LOGOUT
                        </button>
                    )}
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>FZHub v1.2.0 • Build 2026.01.26</div>
                </div>
            </div>

            {/* Overlay */}
            {isMenuOpen && (
                <div
                    onClick={() => setIsMenuOpen(false)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 998, backdropFilter: 'blur(4px)' }}
                />
            )}
        </>
    );
}

function MenuLink({ href, icon, label, active, color }: any) {
    return (
        <Link href={href} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.8rem',
            borderRadius: '4px',
            background: active ? 'rgba(255,255,255,0.05)' : 'transparent',
            color: active ? (color || 'var(--primary)') : 'var(--text)',
            fontWeight: 700,
            fontSize: '1rem',
            textDecoration: 'none',
            fontFamily: 'var(--font-racing)',
            transition: 'all 0.2s'
        }}>
            {icon}
            {label.toUpperCase()}
        </Link>
    );
}
import { Calendar, Trophy, Plus } from 'lucide-react';
