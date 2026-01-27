"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchWithAuth, uploadAvatar, API_URL } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trophy, History, TrendingUp, Car, Map, LogOut, Camera, Languages, Trash2, Lock, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/components/LanguageContext';

export default function ProfilePage() {
    const { t, language, setLanguage } = useLanguage();
    const [user, setUser] = useState<any>(null);
    const [laps, setLaps] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [garageItems, setGarageItems] = useState<any[]>([]);
    const [allCars, setAllCars] = useState<any[]>([]);
    const [newGarageCar, setNewGarageCar] = useState({ car_id: '', description: '' });
    const [garageFile, setGarageFile] = useState<File | null>(null);
    const [activeTab, setActiveTab] = useState('telemetry'); // telemetry or garage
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

                    const [lapsRes, statsRes, notifRes, garageRes, carsRes] = await Promise.all([
                        fetchWithAuth(`/laps/?user_id=${userData.id}`),
                        fetchWithAuth(`/stats/user/${userData.id}`),
                        fetchWithAuth(`/notifications/`),
                        fetchWithAuth(`/garage/${userData.id}`),
                        fetch(`${API_URL}/metadata/cars`)
                    ]);

                    if (lapsRes.ok) setLaps(await lapsRes.json());
                    if (statsRes.ok) setStats(await statsRes.json());
                    if (notifRes.ok) setNotifications(await notifRes.json());
                    if (garageRes.ok) setGarageItems(await garageRes.json());
                    if (carsRes.ok) setAllCars(await carsRes.json());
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

    const handleMarkRead = async (id: number) => {
        const res = await fetchWithAuth(`/notifications/${id}/read`, { method: 'POST' });
        if (res.ok) {
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        }
    };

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
            <div className="card glass mobile-stack" style={{ marginBottom: '3rem', padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="mobile-stack">
                    <div style={{ position: 'relative' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', background: 'var(--surface-alt)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--primary)',
                            fontSize: '2.5rem', fontFamily: 'var(--font-display)', overflow: 'hidden'
                        }}>
                            {user.avatar_url?.startsWith('http') ? (
                                <img src={user.avatar_url} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : user.avatar_url ? (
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                            <h1 style={{ fontSize: '2.5rem', textTransform: 'uppercase', margin: 0 }}>{user.username}</h1>
                            <div style={{ padding: '0.3rem 0.8rem', background: 'var(--primary)', color: 'white', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 800 }}>
                                LVL {user.level}
                            </div>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '1rem', letterSpacing: '1px' }}>{user.title.toUpperCase()}</div>

                        {/* XP Bar */}
                        <div style={{ width: '300px', height: '6px', background: 'var(--surface-alt)', borderRadius: '10px', marginBottom: '1.5rem', overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <div style={{ width: `${(user.xp % 1000) / 10}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), #ff6b6b)', boxShadow: '0 0 10px var(--primary-glow)' }}></div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }} className="mobile-stack">
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user.email}</p>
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
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }} className="mobile-stack">
                    <div style={{ background: 'var(--surface-alt)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Languages size={18} color="var(--primary)" />
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text)', outline: 'none', fontSize: '0.8rem', fontWeight: 700 }}
                        >
                            <option value="pt-br">PORTUGUÊS</option>
                            <option value="en">ENGLISH</option>
                        </select>
                    </div>
                    <button
                        onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: '1px solid var(--border)', padding: '0.6rem 1.2rem' }}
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

            {/* Achievements & Notifications */}
            <div className="grid-main" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                <div className="card glass">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Trophy size={20} color="gold" /> ACHIEVEMENTS & MEDALS
                    </h3>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                        <div style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '8px', border: '1px solid var(--border)', flex: 1, textAlign: 'center' }}>
                            <div style={{ color: 'gold', fontWeight: 700, fontSize: '1.5rem' }}>{stats?.medals_count?.gold || 0}</div>
                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>GOLD</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '8px', border: '1px solid var(--border)', flex: 1, textAlign: 'center' }}>
                            <div style={{ color: '#C0C0C0', fontWeight: 700, fontSize: '1.5rem' }}>{stats?.medals_count?.silver || 0}</div>
                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>SILVER</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '8px', border: '1px solid var(--border)', flex: 1, textAlign: 'center' }}>
                            <div style={{ color: '#CD7F32', fontWeight: 700, fontSize: '1.5rem' }}>{stats?.medals_count?.bronze || 0}</div>
                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>BRONZE</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        {stats?.achievements?.map((ach: string) => (
                            <div key={ach} style={{
                                padding: '0.5rem 1rem', background: 'linear-gradient(45deg, var(--surface-alt), #2a2a2e)',
                                border: '1px solid gold', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700, color: 'gold'
                            }}>
                                {ach}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card glass" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Bell size={18} color="var(--primary)" /> NOTIFICATIONS
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {notifications.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No new messages.</p>
                        ) : (
                            notifications.map(n => (
                                <div key={n.id} style={{
                                    padding: '0.75rem', background: n.is_read ? 'transparent' : 'rgba(255,255,255,0.02)',
                                    borderLeft: `2px solid ${n.is_read ? 'var(--border)' : 'var(--primary)'}`, borderRadius: '4px',
                                    cursor: 'pointer'
                                }} onClick={() => handleMarkRead(n.id)}>
                                    <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{n.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.content}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
                <button
                    onClick={() => setActiveTab('telemetry')}
                    style={{ padding: '1rem 0', background: 'transparent', border: 'none', color: activeTab === 'telemetry' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'telemetry' ? '3px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: 700 }}
                >
                    MINHA TELEMETRIA
                </button>
                <button
                    onClick={() => setActiveTab('garage')}
                    style={{ padding: '1rem 0', background: 'transparent', border: 'none', color: activeTab === 'garage' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'garage' ? '3px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: 700 }}
                >
                    MINHA GARAGEM
                </button>
            </div>

            {activeTab === 'telemetry' ? (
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
            ) : (
                /* Garage Tab Content */
                <div>
                    <div className="card glass" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1.5rem', fontSize: '1rem', color: 'var(--primary)' }}>ADICIONAR À GARAGEM</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>CARRO</label>
                                <select
                                    value={newGarageCar.car_id}
                                    onChange={(e) => setNewGarageCar({ ...newGarageCar, car_id: e.target.value })}
                                    style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                >
                                    <option value="">Selecione um carro...</option>
                                    {allCars.map((c: any) => <option key={c.id} value={c.id}>{c.make} {c.model}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>DESCRIÇÃO / SETUP</label>
                                <input
                                    placeholder="Ex: Meu setup de Drift..."
                                    value={newGarageCar.description}
                                    onChange={(e) => setNewGarageCar({ ...newGarageCar, description: e.target.value })}
                                    style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>FOTO DO CARRO</label>
                                <input type="file" onChange={(e) => setGarageFile(e.target.files ? e.target.files[0] : null)} />
                            </div>
                            <button
                                onClick={async () => {
                                    if (!newGarageCar.car_id || !garageFile) return toast.error("Selecione o carro e a foto.");
                                    const formData = new FormData();
                                    formData.append('file', garageFile);
                                    const token = localStorage.getItem('token');
                                    const res = await fetch(`${API_URL}/garage/?car_id=${newGarageCar.car_id}&description=${newGarageCar.description}`, {
                                        method: 'POST',
                                        headers: { 'Authorization': `Bearer ${token}` },
                                        body: formData
                                    });
                                    if (res.ok) {
                                        const newItem = await res.json();
                                        setGarageItems([newItem, ...garageItems]);
                                        setNewGarageCar({ car_id: '', description: '' });
                                        setGarageFile(null);
                                        toast.success("Carro adicionado à vitrine!");
                                    }
                                }}
                                className="btn-primary"
                                style={{ padding: '0.8rem' }}
                            >
                                ADICIONAR
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                        {garageItems.length === 0 ? (
                            <div className="card glass" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '5rem' }}>
                                <Car size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', opacity: 0.2 }} />
                                <p style={{ color: 'var(--text-muted)' }}>Sua garagem está vazia. Adicione fotos dos seus carros favoritos!</p>
                            </div>
                        ) : (
                            garageItems.map((item: any) => (
                                <div key={item.id} className="card glass" style={{ padding: 0, overflow: 'hidden' }}>
                                    <div style={{ width: '100%', height: '180px', background: `url(${item.image_url.startsWith('http') ? item.image_url : API_URL + item.image_url}) center/cover` }}></div>
                                    <div style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.car_make}</div>
                                                <div style={{ fontWeight: 600 }}>{item.car_model}</div>
                                            </div>
                                            <button
                                                onClick={async () => {
                                                    if (!confirm("Remover da garagem?")) return;
                                                    const res = await fetchWithAuth(`/garage/${item.id}`, { method: 'DELETE' });
                                                    if (res.ok) {
                                                        setGarageItems(prev => prev.filter(i => i.id !== item.id));
                                                        toast.success("Removido com sucesso");
                                                    }
                                                }}
                                                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.2)', cursor: 'pointer' }}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        {item.description && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem' }}>{item.description}</p>}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
