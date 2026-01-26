"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchWithAuth, API_URL } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trophy, History, TrendingUp, Car, Map, User as UserIcon } from 'lucide-react';

export default function PublicProfilePage() {
    const { id } = useParams();
    const [user, setUser] = useState<any>(null);
    const [laps, setLaps] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        async function loadData() {
            try {
                const userRes = await fetch(`${API_URL}/auth/user/${id}`);
                if (userRes.ok) {
                    const userData = await userRes.json();
                    setUser(userData);

                    const [lapsRes, statsRes] = await Promise.all([
                        fetch(`${API_URL}/laps/?user_id=${id}`),
                        fetch(`${API_URL}/stats/user/${id}`)
                    ]);

                    if (lapsRes.ok) setLaps(await lapsRes.json());
                    if (statsRes.ok) setStats(await statsRes.json());
                } else {
                    setError(userRes.status === 403 ? "This profile is private." : "User not found.");
                }
            } catch (err) {
                setError("Failed to load profile.");
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [id]);

    const formatTime = (ms: number) => {
        const min = Math.floor(ms / 60000);
        const sec = ((ms % 60000) / 1000).toFixed(3);
        return `${min}:${sec.padStart(6, '0')}`;
    };

    if (loading) return <div className="container" style={{ paddingTop: '5rem' }}>Accessing driver profile...</div>;
    if (error) return <div className="container" style={{ paddingTop: '5rem', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--primary)' }}>{error}</h2>
        <button onClick={() => router.back()} className="btn-primary" style={{ marginTop: '2rem' }}>Go Back</button>
    </div>;
    if (!user) return null;

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <div className="card glass" style={{ marginBottom: '3rem', padding: '2rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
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
                <div>
                    <h1 style={{ fontSize: '2.5rem', textTransform: 'uppercase' }}>{user.username}</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Registered Driver • {user.username}'s Public Profile</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card glass" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <History color="var(--primary)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL LAPS</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.total_laps || 0}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid var(--accent)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Trophy color="var(--accent)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>PERSONAL BEST</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats?.best_lap_time ? formatTime(stats.best_lap_time) : 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid gold' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Map color="gold" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>FAVORITE CIRCUIT</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{stats?.favorite_track || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div className="card glass" style={{ borderLeft: '4px solid var(--secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Car color="var(--secondary)" />
                        <div>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>FAVORITE CAR</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{stats?.favorite_car || 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', minHeight: '400px' }}>
                <div className="card glass">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <TrendingUp size={20} color="var(--primary)" /> PERFORMANCE EVOLUTION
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
                        ) : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No performance data available.</div>}
                    </div>
                </div>

                <div className="card glass" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>RECENT HISTORY</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {laps.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No laps available.</p> :
                            laps.slice(0, 10).map((lap) => (
                                <div key={lap.id} style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', borderLeft: '2px solid var(--border)' }}>
                                    <div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{lap.track.name}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{lap.car.make} • {lap.car_class.name}</div>
                                    </div>
                                    <div style={{ textAlign: 'right', fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>{lap.lap_time_str}</div>
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}
