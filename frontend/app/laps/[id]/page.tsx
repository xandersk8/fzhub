"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchWithAuth, API_URL } from '@/lib/api';
import { MessageSquare, Car, Map, User, Send, CheckCircle, AlertTriangle, ThumbsUp, Flag, Youtube, Clock, Trash2, Star, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/components/LanguageContext';

export default function LapDetailPage() {
    const { id } = useParams();
    const { t } = useLanguage();
    const [lap, setLap] = useState<any>(null);
    const [commentContent, setCommentContent] = useState('');
    const [editingComment, setEditingComment] = useState<any>(null);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [trackBest, setTrackBest] = useState<any>(null);
    const [error, setError] = useState('');
    const router = useRouter();

    const loadLap = async () => {
        try {
            const res = await fetch(`${API_URL}/laps/${id}`);
            if (res.ok) {
                const lapData = await res.json();
                setLap(lapData);

                // Fetch best time for comparison (Ghost Duel)
                const rankRes = await fetch(`${API_URL}/laps/rankings?track_id=${lapData.track_id}&class_id=${lapData.class_id}`);
                if (rankRes.ok) {
                    const rankings = await rankRes.json();
                    if (rankings.length > 0) setTrackBest(rankings[0]);
                }
            } else {
                setError('Lap not found');
            }
        } catch (err) {
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLap();
        fetchWithAuth('/auth/me')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                setCurrentUser(data);
                setIsAdmin(data?.is_admin || false);
            })
            .catch(() => setIsAdmin(false));
    }, [id]);

    const handleVote = async (type: string) => {
        try {
            const res = await fetchWithAuth('/votes/', {
                method: 'POST',
                body: JSON.stringify({ lap_id: parseInt(id as string), vote_type: type })
            });
            if (res.ok || res.status === 200) {
                loadLap();
            }
        } catch (err) {
            toast.error("Please login to validate times");
        }
    };

    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentContent.trim()) return;

        try {
            const res = await fetchWithAuth('/comments/', {
                method: 'POST',
                body: JSON.stringify({ lap_id: parseInt(id as string), content: commentContent })
            });

            if (res.ok) {
                setCommentContent('');
                loadLap();
            } else {
                toast.error("Please login to comment");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingComment.content.trim()) return;

        try {
            const res = await fetchWithAuth(`/comments/${editingComment.id}`, {
                method: 'PUT',
                body: JSON.stringify({ content: editingComment.content })
            });

            if (res.ok) {
                setEditingComment(null);
                loadLap();
                toast.success("Comment updated");
            }
        } catch (err) {
            toast.error("Failed to update comment");
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        if (!confirm("Delete this comment?")) return;
        try {
            const res = await fetchWithAuth(`/comments/${commentId}`, { method: 'DELETE' });
            if (res.ok) {
                loadLap();
                toast.success("Comment removed");
            }
        } catch (err) {
            toast.error("Failed to delete comment");
        }
    };

    const handleDeleteLap = async () => {
        if (!confirm("Delete this lap record permanently?")) return;
        const res = await fetchWithAuth(`/admin/laps/${id}`, { method: 'DELETE' });
        if (res.ok) {
            toast.success("Lap deleted by Admin");
            router.push('/rankings');
        }
    };

    const handleToggleHighlight = async () => {
        const res = await fetchWithAuth(`/admin/laps/${id}/highlight`, { method: 'POST' });
        if (res.ok) {
            toast.success("Highlight status updated");
            loadLap();
        }
    };

    const getYouTubeId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    if (loading) return <div className="container" style={{ paddingTop: '5rem' }}>Loading telemetry...</div>;
    if (error || !lap) return <div className="container" style={{ paddingTop: '5rem' }}>{error || 'Error'}</div>;

    const getStatusStyle = () => {
        switch (lap.status) {
            case 'validated': return { color: '#4caf50', icon: <CheckCircle size={18} /> };
            case 'rejected': return { color: '#f44336', icon: <AlertTriangle size={18} /> };
            default: return { color: '#ff9800', icon: <Clock size={16} /> };
        }
    };

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            {isAdmin && (
                <div className="card glass mobile-stack" style={{ marginBottom: '1.5rem', borderColor: 'gold', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span style={{ color: 'gold', fontWeight: 700, fontSize: '0.8rem' }}>ADMIN TOOLS:</span>
                    <button onClick={handleToggleHighlight} className="btn-primary" style={{ background: lap.is_highlighted ? 'gold' : 'transparent', color: lap.is_highlighted ? 'black' : 'white', border: '1px solid gold', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Star size={14} /> {lap.is_highlighted ? 'Remove Highlight' : 'Mark as Highlight'}
                    </button>
                    <button onClick={handleDeleteLap} className="btn-primary" style={{ background: 'rgba(255,0,0,0.1)', border: '1px solid var(--primary)', color: 'var(--primary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Trash2 size={14} /> Delete Record
                    </button>
                </div>
            )}

            <div className="grid-main" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
                <div>
                    <div className="card glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
                        <div className="mobile-stack" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                            <div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    marginBottom: '0.5rem',
                                    color: getStatusStyle().color,
                                    textTransform: 'uppercase'
                                }}>
                                    {getStatusStyle().icon} {lap.status}
                                    {lap.is_highlighted && <Star size={14} color="gold" fill="gold" style={{ marginLeft: '0.5rem' }} />}
                                </div>
                                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                                    LAP <span style={{ color: 'var(--primary)' }}>DETAILS</span>
                                </h1>
                                <p style={{ color: 'var(--text-muted)' }}>Recorded on {new Date(lap.date).toLocaleString()}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '3.5rem', fontFamily: 'var(--font-display)', color: 'var(--primary)', lineHeight: 1 }}>
                                    {lap.lap_time_str}
                                </div>
                                <div style={{ color: 'var(--accent)', fontWeight: 700, marginTop: '0.5rem' }}>{lap.type.toUpperCase()}</div>
                            </div>
                        </div>

                        <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '2rem 0', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Map size={24} color="var(--primary)" />
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>TRACK</span>
                                    <span style={{ fontWeight: 600 }}>{lap.track.name}</span>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{lap.track.layout}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Car size={24} color="var(--primary)" />
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>CAR & CLASS</span>
                                    <span style={{ fontWeight: 600 }}>{lap.car.make} {lap.car.model}</span>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>Class {lap.car_class.name}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <User size={24} color="var(--primary)" />
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>DRIVER</span>
                                    <span style={{ fontWeight: 600 }}>{lap.user.username}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                            <button onClick={() => handleVote('upvote')} style={{ flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(76, 175, 80, 0.1)', border: '1px solid #4caf50', color: '#4caf50', cursor: 'pointer', borderRadius: '4px', fontWeight: 600 }}>
                                <ThumbsUp size={18} /> VALID ({lap.upvotes_count})
                            </button>
                            <button onClick={() => handleVote('report')} style={{ flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(244, 67, 54, 0.1)', border: '1px solid #f44336', color: '#f44336', cursor: 'pointer', borderRadius: '4px', fontWeight: 600 }}>
                                <Flag size={18} /> REPORT ({lap.reports_count})
                            </button>
                        </div>

                        {/* Ghost Duel Logic */}
                        {trackBest && trackBest.lap_id !== lap.id && (
                            <div style={{ padding: '1.5rem', background: 'rgba(0, 242, 255, 0.05)', borderRadius: '4px', border: '1px solid var(--accent)', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                    <Zap size={18} color="var(--accent)" />
                                    <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)' }}>GHOST DUEL / COMPARATIVO</h4>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>LÍDER ATUAL</div>
                                        <div style={{ fontWeight: 700 }}>{trackBest.username.toUpperCase()}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>DIFERENÇA</div>
                                        <div style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
                                            +{((lap.lap_time - trackBest.lap_time) / 1000).toFixed(3)}s
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {lap.notes && (
                            <div style={{ padding: '1.5rem', background: 'var(--surface-alt)', borderRadius: '4px', marginBottom: '2rem' }}>
                                <h4 style={{ marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>DRIVER NOTES</h4>
                                <p>{lap.notes}</p>
                            </div>
                        )}

                        {lap.setup_data && (
                            <div style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '4px', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                    <Zap size={18} color="var(--primary)" />
                                    <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>CONFIGURAÇÃO / SETUP</h4>
                                </div>
                                <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'monospace' }}>
                                    {lap.setup_data}
                                </div>
                            </div>
                        )}
                    </div>

                    <section>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MessageSquare size={20} /> COMMENTS ({lap.comments.length})
                        </h3>
                        {currentUser && (
                            <form onSubmit={handlePostComment} style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
                                <input value={commentContent} onChange={(e) => setCommentContent(e.target.value)} placeholder="Share setup tips..." style={{ flex: 1, padding: '1rem', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px', outline: 'none' }} />
                                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 2rem' }}><Send size={18} /></button>
                            </form>
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {lap.comments.map((comment: any) => (
                                <div key={comment.id} className="card glass" style={{ padding: '1.25rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{comment.username}</span>
                                            {(comment.user_id === currentUser?.id || isAdmin) && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button onClick={() => setEditingComment(comment)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.7rem' }}>Edit</button>
                                                    <button onClick={() => handleDeleteComment(comment.id)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.7rem' }}>Delete</button>
                                                </div>
                                            )}
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(comment.created_at).toLocaleString()}</span>
                                    </div>

                                    {editingComment?.id === comment.id ? (
                                        <form onSubmit={handleUpdateComment} style={{ display: 'flex', gap: '0.5rem' }}>
                                            <input
                                                value={editingComment.content}
                                                onChange={(e) => setEditingComment({ ...editingComment, content: e.target.value })}
                                                style={{ flex: 1, padding: '0.5rem', background: 'var(--surface-alt)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '4px' }}
                                            />
                                            <button type="submit" className="btn-primary" style={{ padding: '0 1rem', fontSize: '0.8rem' }}>Save</button>
                                            <button type="button" onClick={() => setEditingComment(null)} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', padding: '0 1rem', fontSize: '0.8rem' }}>Cancel</button>
                                        </form>
                                    ) : (
                                        <p style={{ fontSize: '0.95rem' }}>{comment.content}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <aside>
                    <div className="card glass" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {lap.video_url && (
                                <div>
                                    <div style={{ marginBottom: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>YouTube Evidence</div>
                                    {getYouTubeId(lap.video_url) ? (
                                        <div style={{ aspectRatio: '16/9', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                            <iframe
                                                width="100%"
                                                height="100%"
                                                src={`https://www.youtube.com/embed/${getYouTubeId(lap.video_url)}`}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            ></iframe>
                                        </div>
                                    ) : (
                                        <div style={{ aspectRatio: '16/9', background: '#000', borderRadius: '4px', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                                            <Youtube size={48} color="var(--primary)" />
                                            <a href={lap.video_url} target="_blank" style={{ fontSize: '0.7rem', color: 'var(--accent)', marginTop: '1rem', textDecoration: 'none', fontWeight: 700 }}>WATCH ON YOUTUBE</a>
                                        </div>
                                    )}
                                </div>
                            )}

                            {lap.track.image_url && (
                                <div>
                                    <div style={{ marginBottom: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Track Map</div>
                                    <div style={{ borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--surface-alt)', padding: '1rem' }}>
                                        <img src={`${API_URL}${lap.track.image_url}`} alt="Track Map" style={{ width: '100%', display: 'block', objectFit: 'contain', maxHeight: '200px' }} />
                                    </div>
                                </div>
                            )}

                            {lap.screenshot_url && (
                                <div>
                                    <div style={{ marginBottom: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Telemetry Screenshot</div>
                                    <div style={{ borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'zoom-in' }} onClick={() => window.open(`${API_URL}${lap.screenshot_url}`, '_blank')}>
                                        <img src={`${API_URL}${lap.screenshot_url}`} alt="Telemetry Screenshot" style={{ width: '100%', display: 'block' }} />
                                    </div>
                                </div>
                            )}

                            {!lap.video_url && !lap.screenshot_url && (
                                <div style={{ padding: '3rem 1rem', textAlign: 'center', background: 'var(--surface-alt)', borderRadius: '4px', color: 'var(--text-muted)', border: '1px dashed var(--border)' }}>
                                    <div style={{ fontSize: '0.8rem' }}>No media provided.</div>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
