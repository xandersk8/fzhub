"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchWithAuth, API_URL } from '@/lib/api';
import toast from 'react-hot-toast';
import { Camera, Youtube, Clock, Car as CarIcon, Map as MapIcon } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function RegisterLapPage() {
    const { t } = useLanguage();
    const [games, setGames] = useState<any[]>([]);
    const [tracks, setTracks] = useState<any[]>([]);
    const [cars, setCars] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        game_id: '',
        track_id: '',
        car_id: '',
        class_id: '',
        lap_time_min: '',
        lap_time_sec: '',
        lap_time_ms: '',
        type: 'Hotlap',
        notes: '',
        video_url: '',
        setup_data: ''
    });

    const [screenshot, setScreenshot] = useState<File | null>(null);
    const [carSearch, setCarSearch] = useState('');
    const [trackSearch, setTrackSearch] = useState('');
    const [error, setError] = useState('');
    const [ocrCandidates, setOcrCandidates] = useState<any[]>([]);
    const [showOcrCandidates, setShowOcrCandidates] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const fillTimeFromCandidate = (c: any) => {
        setFormData(prev => ({
            ...prev,
            lap_time_min: c.min.toString(),
            lap_time_sec: c.sec.toString().padStart(2, '0'),
            lap_time_ms: c.ms.toString().padStart(3, '0')
        }));
        setShowOcrCandidates(false);
        setOcrCandidates([]);
        toast.success(`Tempo ${c.label} preenchido`);
    };

    useEffect(() => {
        async function loadInitialData() {
            try {
                const [gamesRes, classesRes] = await Promise.all([
                    fetch(`${API_URL}/metadata/games`),
                    fetch(`${API_URL}/metadata/classes`)
                ]);

                if (gamesRes.ok && classesRes.ok) {
                    const gamesData = await gamesRes.json();
                    setGames(gamesData);
                    setClasses(await classesRes.json());
                    if (gamesData.length > 0) setFormData(prev => ({ ...prev, game_id: gamesData[0].id.toString() }));
                }
            } catch (err) {
                console.error("Failed to load metadata", err);
            } finally {
                setLoading(false);
            }
        }
        loadInitialData();
    }, []);

    useEffect(() => {
        if (!formData.game_id) return;
        async function loadGameMetadata() {
            try {
                const [tracksRes, carsRes] = await Promise.all([
                    fetch(`${API_URL}/metadata/tracks?game_id=${formData.game_id}`),
                    fetch(`${API_URL}/metadata/cars?game_id=${formData.game_id}`)
                ]);
                if (tracksRes.ok && carsRes.ok) {
                    setTracks(await tracksRes.json());
                    setCars(await carsRes.json());
                }
            } catch (err) {
                console.error(err);
            }
        }
        loadGameMetadata();
    }, [formData.game_id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            let screenshotUrl = '';
            if (screenshot) {
                const token = localStorage.getItem('token');
                const shotData = new FormData();
                shotData.append('file', screenshot);

                const shotRes = await fetch(`${API_URL}/laps/screenshot`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: shotData
                });

                if (shotRes.ok) {
                    const shotResult = await shotRes.json();
                    screenshotUrl = shotResult.url;
                }
            }

            const totalMs = (parseInt(formData.lap_time_min) * 60 * 1000) +
                (parseInt(formData.lap_time_sec) * 1000) +
                parseInt(formData.lap_time_ms);

            const lapTimeStr = `${formData.lap_time_min}:${formData.lap_time_sec.padStart(2, '0')}.${formData.lap_time_ms.padStart(3, '0')}`;

            const payload = {
                track_id: parseInt(formData.track_id),
                car_id: parseInt(formData.car_id),
                class_id: parseInt(formData.class_id),
                lap_time: totalMs,
                lap_time_str: lapTimeStr,
                type: formData.type,
                notes: formData.notes,
                video_url: formData.video_url,
                screenshot_url: screenshotUrl,
                setup_data: formData.setup_data
            };

            const response = await fetchWithAuth('/laps/', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                toast.success("Lap time submitted!");
                router.push('/profile');
            } else {
                const errData = await response.json();
                setError(errData.detail || 'Failed to submit lap');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="container" style={{ paddingTop: '5rem' }}>Loading metadata...</div>;

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                {t('reg_title')}<span style={{ color: 'var(--primary)' }}>TELEMETRIA</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>{t('reg_subtitle')}</p>

            <div className="card glass">
                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem' }}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapIcon size={18} color="var(--primary)" /> {t('reg_sec_car')}
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>GAME</label>
                                    <select
                                        value={formData.game_id}
                                        onChange={(e) => setFormData({ ...formData, game_id: e.target.value })}
                                        style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                        required
                                    >
                                        {games.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('rank_filter_track')}</label>
                                    <input
                                        type="text"
                                        value={trackSearch}
                                        onChange={(e) => setTrackSearch(e.target.value)}
                                        placeholder="Buscar pista... (ex.: Suzuka, Nordschleife)"
                                        style={{ width: '100%', padding: '0.7rem 0.8rem', marginBottom: '0.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                    />
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                        <select
                                            value={formData.track_id}
                                            onChange={(e) => setFormData({ ...formData, track_id: e.target.value })}
                                            style={{ flex: 1, padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                            required
                                        >
                                            <option value="">Select Track</option>
                                            {tracks.filter((t: any) => `${t.name} ${t.layout}`.toLowerCase().includes(trackSearch.toLowerCase())).map((t: any) => <option key={t.id} value={t.id}>{t.name} ({t.layout})</option>)}
                                        </select>

                                        {formData.track_id && tracks.find((t: any) => t.id.toString() === formData.track_id) && (
                                            <div style={{
                                                width: '100px', height: '60px', borderRadius: '4px', border: '1px solid var(--border)',
                                                overflow: 'hidden', background: 'var(--surface-alt)',
                                                animation: 'fadeIn 0.5s ease-out'
                                            }}>
                                                {(() => {
                                                    const t = tracks.find((track: any) => track.id.toString() === formData.track_id) as any;
                                                    return t?.image_url ? (
                                                        <img src={`${API_URL}${t.image_url}`} alt="Track map" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem', color: 'var(--text-muted)' }}>NO MAP</div>
                                                    );
                                                })()}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>CAR</label>
                                        <input
                                            type="text"
                                            value={carSearch}
                                            onChange={(e) => setCarSearch(e.target.value)}
                                            placeholder="Buscar carro... (ex.: BMW M3, Ferrari)"
                                            style={{ width: '100%', padding: '0.7rem 0.8rem', marginBottom: '0.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                        />
                                        <select
                                            value={formData.car_id}
                                            onChange={(e) => setFormData({ ...formData, car_id: e.target.value })}
                                            style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                            required
                                        >
                                            <option value="">Select Car</option>
                                            {cars.filter((c: any) => `${c.make} ${c.model}`.toLowerCase().includes(carSearch.toLowerCase())).map((c: any) => <option key={c.id} value={c.id}>{c.make} {c.model}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('rank_filter_class')}</label>
                                        <select
                                            value={formData.class_id}
                                            onChange={(e) => setFormData({ ...formData, class_id: e.target.value })}
                                            style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                            required
                                        >
                                            <option value="">{t('rank_filter_class')}</option>
                                            {classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Camera size={18} color="var(--primary)" /> {t('reg_sec_media')}
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('reg_label_screenshot')}</label>
                                    <div style={{ border: '2px dashed var(--border)', padding: '1rem', textAlign: 'center', borderRadius: '4px', background: 'rgba(255,255,255,0.02)' }}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            capture="environment"
                                            onChange={(e) => setScreenshot(e.target.files ? e.target.files[0] : null)}
                                        />
                                        {screenshot && (
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    const loadingToast = toast.loading("AI: Reading HUD telemetry...");
                                                    try {
                                                        const token = localStorage.getItem('token');
                                                        const formDataOcr = new FormData();
                                                        formDataOcr.append('file', screenshot);

                                                        const res = await fetch(`${API_URL}/laps/ocr`, {
                                                            method: 'POST',
                                                            headers: { 'Authorization': `Bearer ${token}` },
                                                            body: formDataOcr
                                                        });

                                                        const result = await res.json();
                                                        console.log("OCR Match Result:", result);
                                                        if (result.success) {
                                                            const candidates = result.candidates || [];
                                                            if (candidates && candidates.length > 1) {
                                                                setOcrCandidates(candidates);
                                                                setShowOcrCandidates(true);
                                                                toast.success("AI: Varios tempos encontrados. Escolha o seu abaixo.", { id: loadingToast });
                                                            } else if (candidates && candidates.length === 1) {
                                                                const c = candidates[0];
                                                                setFormData(prev => {
                                                                    const newFormData = { ...prev };
                                                                    newFormData.lap_time_min = c.min.toString();
                                                                    newFormData.lap_time_sec = c.sec.toString().padStart(2, '0');
                                                                    newFormData.lap_time_ms = c.ms.toString().padStart(3, '0');

                                                                    if (result.class_letter) {
                                                                        console.log("Attempting class match for:", result.class_letter);
                                                                        const matchedClass = classes.find((c: any) => c.name.trim().toLowerCase() === result.class_letter.trim().toLowerCase());
                                                                        if (matchedClass) {
                                                                            console.log("Matched Class:", matchedClass);
                                                                            newFormData.class_id = (matchedClass as any).id.toString();
                                                                        }
                                                                    }

                                                                    if (result.car_name) {
                                                                        console.log("Attempting car match for:", result.car_name);
                                                                        const search = result.car_name.toLowerCase();
                                                                        let matchedCar = cars.find((c: any) =>
                                                                            search.includes(c.make.toLowerCase()) &&
                                                                            search.includes(c.model.toLowerCase())
                                                                        );

                                                                        if (!matchedCar) {
                                                                            matchedCar = cars.find((c: any) =>
                                                                                search.includes(c.model.toLowerCase())
                                                                            );
                                                                        }

                                                                        if (matchedCar) {
                                                                            console.log("Matched Car:", matchedCar);
                                                                            newFormData.car_id = (matchedCar as any).id.toString();
                                                                        }
                                                                    }

                                                                    newFormData.notes = result.notes || `[AI OCR] Extraído: ${result.car_name || ''} em ${c.min}:${c.sec}.${c.ms}`;
                                                                    return newFormData;
                                                                });
                                                                toast.success("AI: Telemetria extraída com sucesso!", { id: loadingToast });
                                                            } else {
                                                                toast.error("AI: Nao consegui ler nenhum tempo na imagem.", { id: loadingToast, duration: 6000 });
                                                            }
                                                        } else {
                                                            const errMsg = result.help
                                                                ? `AI: ${result.error} Clique para ajuda.`
                                                                : `AI: ${result.error || 'Falha ao ler imagem'}`;

                                                            toast.error(errMsg, {
                                                                id: loadingToast,
                                                                duration: 6000
                                                            });

                                                            if (result.help) {
                                                                window.open(result.help, '_blank');
                                                            }
                                                        }
                                                    } catch (err) {
                                                        toast.error("AI: OCR Service unavailable", { id: loadingToast });
                                                    }
                                                }}
                                                style={{ marginTop: '1rem', background: 'var(--primary)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700, width: '100%', cursor: 'pointer' }}
                                            >
                                                {t('reg_ai_fill')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('reg_label_video')}</label>
                                    <div style={{ position: 'relative' }}>
                                        <Youtube size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input type="text" placeholder="https://youtube.com/..." value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} style={{ width: '100%', padding: '0.8rem 0.8rem 0.8rem 2.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={18} color="var(--primary)" /> {t('reg_sec_time')}
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>TIME (M:S.MS)</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <input type="number" placeholder="Min" value={formData.lap_time_min} onChange={(e) => setFormData({ ...formData, lap_time_min: e.target.value })} style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', textAlign: 'center', fontSize: '1.2rem' }} required />
                                        :
                                        <input type="number" placeholder="Sec" value={formData.lap_time_sec} onChange={(e) => setFormData({ ...formData, lap_time_sec: e.target.value })} style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', textAlign: 'center', fontSize: '1.2rem' }} required />
                                        .
                                        <input type="number" placeholder="Ms" value={formData.lap_time_ms} onChange={(e) => setFormData({ ...formData, lap_time_ms: e.target.value })} style={{ width: '100%', padding: '0.8rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', textAlign: 'center', fontSize: '1.2rem' }} required />
                                    </div>
                                    {showOcrCandidates && ocrCandidates.length > 1 && (
                                        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Escolha o seu tempo:</span>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {ocrCandidates.map((c, i) => (
                                                    <button
                                                        key={i}
                                                        type="button"
                                                        onClick={() => fillTimeFromCandidate(c)}
                                                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', cursor: 'pointer' }}
                                                    >
                                                        {c.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('reg_label_notes')}</label>
                                    <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} style={{ width: '100%', height: '100px', padding: '1rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', resize: 'none' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('SETUP DO CARRO (OPCIONAL)')}</label>
                                    <textarea
                                        placeholder="Pneus, Cambagem, Suspensão..."
                                        value={formData.setup_data}
                                        onChange={(e) => setFormData({ ...formData, setup_data: e.target.value })}
                                        style={{ width: '100%', height: '140px', padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', color: 'var(--accent)', borderRadius: '4px', resize: 'none', fontFamily: 'monospace' }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto' }}>
                            {error && <p style={{ color: 'var(--primary)', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}
                            <button type="submit" className="btn-primary" disabled={isSubmitting} style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem', opacity: isSubmitting ? 0.7 : 1 }}>
                                {isSubmitting ? 'TRANSMITTING...' : t('reg_btn_submit')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
