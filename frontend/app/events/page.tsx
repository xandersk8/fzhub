"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { API_URL } from '@/lib/api';
import { Calendar, Map, Trophy, ChevronRight, Clock } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function EventsPage() {
    const { t } = useLanguage();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchEvents() {
            try {
                const res = await fetch(`${API_URL}/events/`);
                if (res.ok) setEvents(await res.json());
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchEvents();
    }, []);

    if (loading) return <div className="container" style={{ paddingTop: '5rem' }}>Loading season events...</div>;

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>SEASONAL <span style={{ color: 'var(--primary)' }}>CHALLENGES</span></h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>
                    Participe dos eventos semanais, conquiste o topo do ranking e ganhe emblemas exclusivos para o seu perfil.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                {events.map((ev: any) => (
                    <div key={ev.id} className="card glass glow-hover" style={{ padding: 0, overflow: 'hidden', border: ev.is_active ? '1px solid var(--primary)' : '1px solid var(--border)' }}>
                        <div style={{ padding: '2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div style={{
                                    padding: '0.4rem 0.8rem', background: ev.is_active ? 'var(--primary)' : 'var(--surface-alt)',
                                    color: 'white', fontSize: '0.7rem', fontWeight: 800, borderRadius: '4px'
                                }}>
                                    {ev.is_active ? 'ACTIVE挑战' : 'FINISHED'}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Calendar size={12} /> {new Date(ev.end_date).toLocaleDateString()}
                                </div>
                            </div>

                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{ev.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem', height: '3rem', overflow: 'hidden' }}>{ev.description}</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <Map size={18} color="var(--primary)" />
                                    <div>
                                        <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>PISTA</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{ev.track_name}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <Trophy size={18} color="gold" />
                                    <div>
                                        <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>RESTRIÇÃO DE CLASSE</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>CLASSE {ev.class_name}</div>
                                    </div>
                                </div>
                            </div>

                            <Link href={`/rankings?track_id=${ev.track_id}&class_id=${ev.class_id}`} className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                VER RANKING DO EVENTO <ChevronRight size={18} />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {events.length === 0 && (
                <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
                    <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                    <p>Novos desafios estão sendo preparados. Aqueça os motores!</p>
                </div>
            )}
        </div>
    );
}
