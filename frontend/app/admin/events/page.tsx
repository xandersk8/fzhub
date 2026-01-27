"use client";
import React, { useState, useEffect } from 'react';
import { fetchWithAuth, API_URL } from '@/lib/api';
import toast from 'react-hot-toast';
import { Calendar, Trophy, Trash2, Map, Plus, Clock, Edit } from 'lucide-react';

export default function AdminEventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [tracks, setTracks] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        track_id: '',
        class_id: '',
        start_date: new Date().toISOString().slice(0, 16),
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
    });

    const loadData = async () => {
        setLoading(true);
        try {
            const [evRes, trackRes, classRes] = await Promise.all([
                fetchWithAuth('/events/'),
                fetch(`${API_URL}/metadata/tracks`),
                fetch(`${API_URL}/metadata/classes`)
            ]);

            if (evRes.ok) setEvents(await evRes.json());
            if (trackRes.ok) setTracks(await trackRes.json());
            if (classRes.ok) setClasses(await classRes.json());
        } catch (err) {
            toast.error("Erro ao carregar dados oficiais.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const onCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetchWithAuth('/events/', {
                method: 'POST',
                body: JSON.stringify({
                    ...formData,
                    track_id: parseInt(formData.track_id),
                    class_id: parseInt(formData.class_id),
                    start_date: new Date(formData.start_date).toISOString(),
                    end_date: new Date(formData.end_date).toISOString()
                })
            });
            if (res.ok) {
                toast.success("Evento de temporada criado!");
                setShowForm(false);
                loadData();
            } else {
                toast.error("Falha ao criar evento.");
            }
        } catch (err) {
            toast.error("Erro de conexão.");
        }
    };

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3rem' }}>ADMIN: <span style={{ color: 'var(--primary)' }}>EVENTOS</span></h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={18} /> {showForm ? 'CANCELAR' : 'NOVO EVENTO'}
                </button>
            </div>

            {showForm && (
                <div className="card glass" style={{ marginBottom: '3rem', animation: 'fadeIn 0.3s ease-out' }}>
                    <form onSubmit={onCreateEvent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>TÍTULO DO EVENTO</label>
                            <input
                                required
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Ex: Time Attack Semanal: Fujimi Kaido"
                                style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>DESCRIÇÃO / REGRAS</label>
                            <textarea
                                required
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Descreva as condições e prêmios do evento..."
                                style={{ width: '100%', height: '100px', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', resize: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>PISTA</label>
                            <select
                                required
                                value={formData.track_id}
                                onChange={e => setFormData({ ...formData, track_id: e.target.value })}
                                style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                            >
                                <option value="">Selecione...</option>
                                {tracks.map(t => <option key={t.id} value={t.id}>{t.name} ({t.layout})</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>CLASSE PERMITIDA</label>
                            <select
                                required
                                value={formData.class_id}
                                onChange={e => setFormData({ ...formData, class_id: e.target.value })}
                                style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                            >
                                <option value="">Selecione...</option>
                                {classes.map(c => <option key={c.id} value={c.id}>Classe {c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>DATA DE INÍCIO</label>
                            <input
                                type="datetime-local"
                                value={formData.start_date}
                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>DATA DE TÉRMINO</label>
                            <input
                                type="datetime-local"
                                value={formData.end_date}
                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1', padding: '1rem' }}>PUBLICAR EVENTO DE TEMPORADA</button>
                    </form>
                </div>
            )}

            <div className="card glass" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'var(--surface-alt)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1.25rem' }}>STATUS</th>
                            <th style={{ padding: '1.25rem' }}>EVENTO</th>
                            <th style={{ padding: '1.25rem' }}>PISTA / CLASSE</th>
                            <th style={{ padding: '1.25rem' }}>VALIDADE</th>
                            <th style={{ padding: '1.25rem', textAlign: 'right' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}>Sincronizando temporadas...</td></tr>
                        ) : events.map(ev => (
                            <tr key={ev.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1.25rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: ev.is_active ? 'var(--primary)' : 'var(--text-muted)' }} />
                                        {ev.is_active ? 'ATIVO' : 'ENCERRADO'}
                                    </div>
                                </td>
                                <td style={{ padding: '1.25rem', fontWeight: 700 }}>{ev.title}</td>
                                <td style={{ padding: '1.25rem' }}>
                                    <div style={{ fontSize: '0.9rem' }}>{ev.track_name}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>CLASSE {ev.class_name}</div>
                                </td>
                                <td style={{ padding: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    <Clock size={12} style={{ marginRight: '0.4rem' }} />
                                    Até {new Date(ev.end_date).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                                    {/* Event actions like delete or manage would go here */}
                                    <Trash2 size={18} style={{ color: 'rgba(255,255,255,0.2)', cursor: 'pointer' }} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
