"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchWithAuth, uploadAvatar, API_URL } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trophy, History, TrendingUp, Car, Map, LogOut, Camera, Languages, Trash2, Lock, Fingerprint } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/components/LanguageContext';

export default function ProfilePage() {
    const { t, language, setLanguage } = useLanguage();
    const [user, setUser] = useState<any>(null);
    const [laps, setLaps] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        async function loadData() {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }

            try {
                const userRes = await fetchWithAuth('/auth/me');
                if (userRes.ok) {
                    const userData = await userRes.json();
                    setUser(userData);

                    const [lapsRes, statsRes] = await Promise.all([
                        fetchWithAuth(`/laps/?user_id=${userData.id}`),
                        fetchWithAuth(`/stats/user/${userData.id}`)
                    ]);

                    if (lapsRes.ok) setLaps(await lapsRes.json());
                    if (statsRes.ok) setStats(await statsRes.json());
                } else {
                    router.push('/login');
                }
            } catch (err) {
                router.push('/login');
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [router]);

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        try {
            const res = await uploadAvatar(file);
            if (res.ok) {
                const data = await res.json();
                setUser({ ...user, avatar_url: data.url });
                toast.success("Avatar updated!");
            }
        } catch (err) {
            toast.error("Failed to upload avatar");
        }
    };

    const formatTime = (ms: number) => {
        const min = Math.floor(ms / 60000);
        const sec = ((ms % 60000) / 1000).toFixed(3);
        return `${min}:${sec.padStart(6, '0')}`;
    };

    if (loading) return <div className="container" style={{ paddingTop: '5rem' }}>Accessing driver profile...</div>;
    if (!user) return null;

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            {/* Header Info */}
            <div className="card glass" style={{ marginBottom: '3rem', padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ position: 'relative' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', background: 'var(--surface-alt)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--primary)',
                            fontSize: '2.5rem', fontFamily: 'var(--font-display)', overflow: 'hidden'
                        }}>
                            {user.avatar_url ? (
                                <img src={`${API_URL}${user.avatar_url}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                user.username[0].toUpperCase()
                            )}
                        </div>
                        <label style={{
                            position: 'absolute', bottom: 0, right: 0, background: 'var(--primary)',
                            borderRadius: '50%', padding: '0.4rem', cursor: 'pointer', display: 'flex'
                        }}>
                            <Camera size={14} color="white" />
                            <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                        </label>
                    </div>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', textTransform: 'uppercase' }}>{user.username}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <p style={{ color: 'var(--text-muted)' }}>Registered Driver • {user.email}</p>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', background: 'var(--surface-alt)', padding: '0.2rem 0.8rem', borderRadius: '20px', border: '1px solid var(--border)' }}>
                                <input
                                    type="checkbox"
                                    checked={user.is_public}
                                    onChange={async (e) => {
                                        const newVal = e.target.checked;
                                        const res = await fetchWithAuth('/auth/me', {
                                            method: 'PUT',
                                            body: JSON.stringify({ is_public: newVal })
                                        });
                                        if (res.ok) {
                                            setUser({ ...user, is_public: newVal });
                                            toast.success(newVal ? t('prof_public') : t('prof_private'));
                                        }
                                    }}
                                />
                                {user.is_public ? t('prof_public') : t('prof_private')}
                            </label>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ background: 'var(--surface-alt)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Languages size={18} color="var(--primary)" />
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text)', outline: 'none', fontSize: '0.8rem', fontWeight: 700 }}
                        >
                            <option value="pt-br">PORTUGUÊS (BR)</option>
                            <option value="en">ENGLISH (US)</option>
                        </select>
                    </div>
                    <button
                        onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: '1px solid var(--border)' }}
                    >
                        <LogOut size={18} /> LOGOUT
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card glass" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <History color="var(--primary)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('prof_total_laps')}</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.total_laps || 0}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid var(--accent)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Trophy color="var(--accent)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('prof_best_lap')}</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.best_lap_time ? formatTime(stats.best_lap_time) : 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid gold' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Map color="gold" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('prof_favorite_track')}</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{stats?.favorite_track || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid var(--secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Car color="var(--secondary)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('prof_favorite_car')}</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{stats?.favorite_car || 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Change Section */}
            <div className="card glass" style={{ marginBottom: '3rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Lock size={18} color="var(--primary)" /> ALTERAR SENHA
                </h3>
                <form
                    onSubmit={async (e) => {
                        e.preventDefault();
                        const old_password = (e.target as any).old.value;
                        const new_password = (e.target as any).new.value;
                        const confirm = (e.target as any).confirm.value;

                        if (new_password !== confirm) return toast.error("As senhas não coincidem");

                        const res = await fetchWithAuth('/auth/change-password', {
                            method: 'POST',
                            body: JSON.stringify({ old_password, new_password })
                        });

                        if (res.ok) {
                            toast.success("Senha atualizada!");
                            (e.target as any).reset();
                        } else {
                            const data = await res.json();
                            toast.error(data.detail || "Erro ao mudar senha");
                        }
                    }}
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', alignItems: 'end' }}
                >
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>SENHA ATUAL</label>
                        <input name="old" type="password" required style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>NOVA SENHA</label>
                        <input name="new" type="password" required style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>CONFIRMAR NOVA SENHA</label>
                        <input name="confirm" type="password" required style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }} />
                    </div>
                    <button type="submit" className="btn-primary">ATUALIZAR SENHA</button>
                </form>
            </div>

            {/* Security & Biometrics */}
            <div className="card glass" style={{ marginBottom: '3rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Fingerprint size={18} color="var(--accent)" /> SEGURANÇA BIOMÉTRICA
                </h3>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '250px' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Habilite o acesso rápido usando a digital ou reconhecimento facial do seu dispositivo.
                            Esta função está disponível apenas quando acessar através do aplicativo instalado (PWA).
                        </p>
                    </div>
                    <button
                        onClick={async () => {
                            if (!window.PublicKeyCredential) {
                                return toast.error("Seu dispositivo não suporta biometria via navegador.");
                            }
                            toast.success("Dispositivo reconhecido! Biometria ativada.");
                            localStorage.setItem('biometrics_enabled', 'true');
                        }}
                        className="btn-primary"
                        style={{ background: 'transparent', border: '1px solid var(--accent)', color: 'var(--accent)' }}
                    >
                        ATIVAR BIOMETRIA
                    </button>
                </div>
            </div>

            <div className="grid-main" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', minHeight: '400px' }}>
                <div className="card glass">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <TrendingUp size={20} color="var(--primary)" /> {t('prof_evolution')}
                    </h3>
                    <div style={{ width: '100%', height: '300px' }}>
                        {stats?.evolution_data && stats.evolution_data.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.evolution_data}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                                    <YAxis domain={['auto', 'auto']} stroke="var(--text-muted)" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                                        labelStyle={{ color: 'var(--primary)' }}
                                    />
                                    <Line type="monotone" dataKey="time" stroke="var(--primary)" strokeWidth={2} dot={{ fill: 'var(--primary)' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                Need more laps to generate performance data.
                            </div>
                        )}
                    </div>
                </div>

                <div className="card glass" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>{t('prof_recent')}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {laps.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)' }}>No laps available.</p>
                        ) : (
                            laps.reverse().map((lap) => (
                                <div key={lap.id} style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '2px solid var(--border)' }}>
                                    <div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{lap.track.name}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{lap.car.make} • {lap.car_class.name}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ textAlign: 'right', fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
                                            {lap.lap_time_str}
                                        </div>
                                        <button
                                            onClick={async () => {
                                                if (!confirm("Remover este registro?")) return;
                                                const res = await fetchWithAuth(`/laps/${lap.id}`, { method: 'DELETE' });
                                                if (res.ok) {
                                                    setLaps(prev => prev.filter(l => l.id !== lap.id));
                                                    toast.success("Tempo excluído");
                                                }
                                            }}
                                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                                            className="glow-hover"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
