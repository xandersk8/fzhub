"use client";
import React, { useState, useEffect } from 'react';
import { CheckCircle, Search, Map as MapIcon, Youtube } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageContext';
import { API_URL } from '@/lib/api';

export default function RankingsPage() {
    const { t } = useLanguage();
    const [games, setGames] = useState([]);
    const [selectedGame, setSelectedGame] = useState('');
    const [tracks, setTracks] = useState([]);
    const [classes, setClasses] = useState([]);
    const [selectedTrack, setSelectedTrack] = useState('0'); // Default to 0 (All)
    const [selectedClass, setSelectedClass] = useState('');
    const [carSearch, setCarSearch] = useState('');
    const [rankings, setRankings] = useState([]);
    const [myHistory, setMyHistory] = useState([]);
    const [viewMode, setViewMode] = useState('global'); // 'global' or 'history'
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [videoOnly, setVideoOnly] = useState(false);

    useEffect(() => {
        async function init() {
            const [gRes, cRes] = await Promise.all([
                fetch(`${API_URL}/metadata/games`),
                fetch(`${API_URL}/metadata/classes`)
            ]);
            if (gRes.ok && cRes.ok) {
                const gamesData = await gRes.json();
                setGames(gamesData);
                setClasses(await cRes.json());
                if (gamesData.length > 0) setSelectedGame(gamesData[0].id.toString());
            }
            const token = localStorage.getItem('token');
            if (token) {
                const uRes = await fetch(`${API_URL}/auth/me`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (uRes.ok) setCurrentUser(await uRes.json());
            }
        }
        init();
    }, []);

    useEffect(() => {
        if (!selectedGame) return;
        async function loadTracks() {
            const res = await fetch(`${API_URL}/metadata/tracks?game_id=${selectedGame}`);
            if (res.ok) {
                const tracksData = await res.json();
                setTracks(tracksData);
            }
        }
        loadTracks();
    }, [selectedGame]);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                // Global Rankings
                let rankUrl = `${API_URL}/laps/rankings?track_id=${selectedTrack}&game_id=${selectedGame}`;
                if (selectedClass) rankUrl += `&class_id=${selectedClass}`;

                const rankRes = await fetch(rankUrl);
                if (rankRes.ok) setRankings(await rankRes.json());

                // My History
                if (currentUser) {
                    let histUrl = `${API_URL}/laps/?user_id=${currentUser.id}&game_id=${selectedGame}`;
                    if (selectedTrack !== '0') histUrl += `&track_id=${selectedTrack}`;
                    if (selectedClass) histUrl += `&class_id=${selectedClass}`;
                    const histRes = await fetch(histUrl);
                    if (histRes.ok) setMyHistory(await histRes.json());
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [selectedTrack, selectedClass, currentUser, selectedGame]);

    const filteredRankings = rankings.filter((entry: any) => {
        const matchesSearch = (entry.car_make + " " + entry.car_model).toLowerCase().includes(carSearch.toLowerCase());
        const matchesVideo = videoOnly ? entry.video_url : true;
        return matchesSearch && matchesVideo;
    });

    const filteredHistory = myHistory.filter((lap: any) => {
        const matchesSearch = (lap.car.make + " " + lap.car.model).toLowerCase().includes(carSearch.toLowerCase());
        const matchesVideo = videoOnly ? lap.video_url : true;
        return matchesSearch && matchesVideo;
    });

    const currentTrack = tracks.find((t: any) => t.id.toString() === selectedTrack) as any;

    const getMedalColor = (medal: string) => {
        if (medal === 'gold') return 'gold';
        if (medal === 'silver') return '#C0C0C0';
        if (medal === 'bronze') return '#CD7F32';
        return 'transparent';
    };

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem', flexWrap: 'wrap', gap: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>
                        {t('rank_title')}<span style={{ color: 'var(--primary)' }}>{t('rank_global')}</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Sincronizando registros da comunidade global</p>
                </div>
            </div>

            <div className="grid-main" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2rem', alignItems: 'end', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{t('rank_filter_game')}</label>
                        <select
                            value={selectedGame}
                            onChange={(e) => setSelectedGame(e.target.value)}
                            style={{ padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', minWidth: '180px' }}
                        >
                            {games.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{t('rank_filter_track')}</label>
                        <select
                            value={selectedTrack}
                            onChange={(e) => setSelectedTrack(e.target.value)}
                            style={{ padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', minWidth: '220px' }}
                        >
                            <option value="0">{t('rank_all_circuits')}</option>
                            {tracks.map((t: any) => <option key={t.id} value={t.id}>{t.name} - {t.layout}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{t('rank_filter_class')}</label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            style={{ padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', minWidth: '120px' }}
                        >
                            <option value="">Todas</option>
                            {classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{t('rank_search_car')}</label>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                placeholder="Filtrar modelo..."
                                value={carSearch}
                                onChange={(e) => setCarSearch(e.target.value)}
                                style={{ padding: '0.8rem 0.8rem 0.8rem 2.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', width: '250px' }}
                            />
                        </div>
                    </div>

                    {/* Video Filter Toggle */}
                    <div style={{ alignSelf: 'flex-end', paddingBottom: '0.5rem' }}>
                        <button
                            onClick={() => setVideoOnly(!videoOnly)}
                            style={{
                                padding: '0.8rem 1.2rem', background: videoOnly ? 'rgba(255,0,0,0.1)' : 'var(--surface-alt)',
                                border: videoOnly ? '1px solid #ff0000' : '1px solid var(--border)', color: videoOnly ? '#ff0000' : 'var(--text)',
                                borderRadius: '4px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                                transition: 'all 0.2s'
                            }}
                        >
                            <Youtube size={16} /> REPLAY CENTER {videoOnly && "ON"}
                        </button>
                    </div>
                </div>

                <div style={{ width: '300px' }} className="hide-mobile">
                    {selectedTrack !== '0' && currentTrack?.image_url ? (
                        <div style={{
                            width: '100%', height: '140px', borderRadius: '8px', overflow: 'hidden', border: '2px solid var(--border)',
                            background: `url(${API_URL}${currentTrack.image_url}) center/cover`,
                            position: 'relative'
                        }}>
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.5rem 1rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', color: 'white', fontSize: '0.75rem', fontWeight: 700 }}>
                                {currentTrack.name.toUpperCase()}
                            </div>
                        </div>
                    ) : (
                        <div style={{ width: '100%', height: '140px', borderRadius: '8px', border: '2px dashed var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                            <MapIcon size={24} style={{ marginBottom: '0.5rem', opacity: 0.3 }} />
                            {selectedTrack === '0' ? 'VISTA GLOBAL' : 'SEM MAPA'}
                        </div>
                    )}
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', borderBottom: '1px solid var(--border)' }}>
                <button
                    onClick={() => setViewMode('global')}
                    style={{ padding: '1rem 2rem', background: 'transparent', border: 'none', color: viewMode === 'global' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: viewMode === 'global' ? '3px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}
                >
                    LEADERBOARD
                </button>
                {currentUser && (
                    <button
                        onClick={() => setViewMode('history')}
                        style={{ padding: '1rem 2rem', background: 'transparent', border: 'none', color: viewMode === 'history' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: viewMode === 'history' ? '3px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}
                    >
                        MEU HISTÓRICO
                    </button>
                )}
            </div>

            <div className="card glass" style={{ padding: 0, overflow: 'hidden', marginTop: '1.5rem' }}>
                <div className="table-container">
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--surface-alt)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>POS</th>
                                <th style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>PILOTO</th>
                                <th style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>TEMPO / DIFF</th>
                                <th style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>CARRO</th>
                                <th style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>DATA</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Synchronizing telemetry...</td></tr>
                            ) : viewMode === 'global' ? (
                                filteredRankings.length === 0 ? (
                                    <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center' }}>No records found.</td></tr>
                                ) : filteredRankings.map((entry: any) => (
                                    <tr key={entry.lap_id} style={{ borderBottom: '1px solid var(--border)', background: entry.username === currentUser?.username ? 'rgba(255, 60, 60, 0.05)' : 'transparent' }}>
                                        <td style={{ padding: '1.5rem', fontWeight: 700 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {entry.medal && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: getMedalColor(entry.medal), boxShadow: `0 0 10px ${getMedalColor(entry.medal)}` }} />}
                                                #{entry.rank}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.5rem' }}>
                                            <Link href={`/profile/${entry.user_id}`} style={{ color: 'inherit', fontWeight: 600, textDecoration: 'none' }}>
                                                {entry.username.toUpperCase()}
                                            </Link>
                                        </td>
                                        <td style={{ padding: '1.5rem' }}>
                                            <Link href={`/laps/${entry.lap_id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                                <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {entry.lap_time_str}
                                                    {entry.status === 'validated' && <CheckCircle size={14} color="#4caf50" />}
                                                    {entry.video_url && <Youtube size={14} color="#ff0000" />}
                                                </div>
                                                {entry.diff_to_first && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{entry.diff_to_first} do líder</div>}
                                            </Link>
                                        </td>
                                        <td style={{ padding: '1.5rem' }}>
                                            <div style={{ fontWeight: 600 }}>{entry.car_make} {entry.car_model}</div>
                                            {selectedTrack === '0' && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{entry.track_name}</div>}
                                        </td>
                                        <td style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(entry.date).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            ) : (
                                filteredHistory.length === 0 ? (
                                    <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center' }}>No records found.</td></tr>
                                ) : filteredHistory.map((lap: any) => (
                                    <tr key={lap.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(lap.date).toLocaleDateString()}</td>
                                        <td style={{ padding: '1.5rem', fontWeight: 600 }}>{currentUser.username.toUpperCase()}</td>
                                        <td style={{ padding: '1.5rem', color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                                            <Link href={`/laps/${lap.id}`} style={{ color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                                                {lap.lap_time_str}
                                                {lap.status === 'validated' && <CheckCircle size={16} color="#4caf50" />}
                                                {lap.video_url && <Youtube size={16} color="#ff0000" />}
                                            </Link>
                                        </td>
                                        <td style={{ padding: '1.5rem' }}>
                                            <div style={{ fontWeight: 600 }}>{lap.car.make} {lap.car.model}</div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>{lap.track.name} • Class {lap.car_class.name}</div>
                                        </td>
                                        <td style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(lap.date).toLocaleTimeString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
