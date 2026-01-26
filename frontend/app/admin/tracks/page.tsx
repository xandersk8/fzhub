"use client";
import React, { useState, useEffect } from 'react';
import { fetchWithAuth, API_URL } from '@/lib/api';
import { Map, Upload, Search, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminTracksPage() {
    const [games, setGames] = useState<any[]>([]);
    const [selectedGame, setSelectedGame] = useState('');
    const [tracks, setTracks] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [uploadingId, setUploadingId] = useState<number | null>(null);

    useEffect(() => {
        fetch(`${API_URL}/metadata/games`)
            .then(res => res.json())
            .then(data => {
                setGames(data);
                if (data.length > 0) setSelectedGame(data[0].id.toString());
            });
    }, []);

    useEffect(() => {
        if (!selectedGame) return;
        fetch(`${API_URL}/metadata/tracks?game_id=${selectedGame}`)
            .then(res => res.json())
            .then(data => setTracks(data));
    }, [selectedGame]);

    const handleUploadMap = async (trackId: number, file: File) => {
        setUploadingId(trackId);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetchWithAuth(`/admin/tracks/${trackId}/map`, {
                method: 'POST',
                body: formData,
                // Don't set content-type for FormData
                headers: {}
            });

            if (res.ok) {
                const data = await res.json();
                setTracks(tracks.map((t: any) => t.id === trackId ? { ...t, image_url: data.url } : t));
                toast.success("Mapa atualizado!");
            } else {
                toast.error("Erro ao subir mapa.");
            }
        } catch (err) {
            toast.error("Erro de conexão.");
        } finally {
            setUploadingId(null);
        }
    };

    const filteredTracks = tracks.filter((t: any) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.layout?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <h1 style={{ fontSize: '3rem', marginBottom: '2rem' }}>ADMIN: <span style={{ color: 'var(--primary)' }}>TRACK MAPS</span></h1>

            <div className="card glass" style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>SELECIONAR JOGO</label>
                    <select
                        value={selectedGame}
                        onChange={(e) => setSelectedGame(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                    >
                        {games.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                </div>
                <div style={{ flex: 2 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>BUSCAR PISTA</label>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Nome ou layout..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                        />
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {filteredTracks.map((track: any) => (
                    <div key={track.id} className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem' }}>{track.name}</h3>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{track.layout}</p>
                            </div>
                            {track.image_url ? <Check size={18} color="var(--accent)" /> : <Map size={18} color="var(--text-muted)" />}
                        </div>

                        <div style={{
                            width: '100%', height: '150px', background: 'var(--surface-alt)', borderRadius: '4px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--border)',
                            position: 'relative'
                        }}>
                            {track.image_url ? (
                                <img src={`${API_URL}${track.image_url}`} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }} alt="Track Preview" />
                            ) : (
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>MAPPING REQUIRED</span>
                            )}
                            {uploadingId === track.id && (
                                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    ENVIANDO...
                                </div>
                            )}
                        </div>

                        <label className="btn-primary" style={{ textAlign: 'center', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <Upload size={14} /> {track.image_url ? 'ATUALIZAR MAPA' : 'SUBIR MAPA'}
                            <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(e) => e.target.files?.[0] && handleUploadMap(track.id, e.target.files[0])}
                            />
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
}
