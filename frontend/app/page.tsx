"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Users, Zap, Clock, ChevronRight, Activity, Map, Star } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { API_URL } from '@/lib/api';

export default function Home() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ total_drivers: 0, total_laps: 0, total_games: 0, fastest_driver: 'N/A' });
  const [recentLaps, setRecentLaps] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, lapsRes, highlightsRes, actsRes, eventsRes] = await Promise.all([
          fetch(`${API_URL}/stats/global`),
          fetch(`${API_URL}/laps/?limit=6`),
          fetch(`${API_URL}/laps/highlights/`),
          fetch(`${API_URL}/activities/`),
          fetch(`${API_URL}/events/`)
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        if (lapsRes.ok) setRecentLaps(await lapsRes.json());
        if (highlightsRes.ok) setHighlights(await highlightsRes.json());
        if (actsRes.ok) setActivities(await actsRes.json());
        if (eventsRes.ok) setEvents(await eventsRes.json());
        setLastUpdate(new Date());
      } catch (err) {
        console.error(err);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 10000); // Fast refresh for testing
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ paddingBottom: '5rem', background: '#0a0a0b' }}>
      {/* Hero Section */}
      <section style={{
        height: '85vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        background: 'radial-gradient(circle at center, rgba(235, 30, 42, 0.1) 0%, transparent 70%), linear-gradient(rgba(10, 10, 11, 0.6), rgba(10, 10, 11, 0.95)), url("https://images.unsplash.com/photo-1547915707-1463a8a0765c?q=80&w=2070&auto=format&fit=crop") center/cover no-repeat',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ zIndex: 1 }}>
          <div style={{ display: 'inline-block', padding: '0.4rem 1rem', background: 'rgba(235, 30, 42, 0.1)', border: '1px solid var(--primary)', borderRadius: '20px', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px', marginBottom: '2rem', animation: 'pulse 2s infinite' }}>
            {t('nav_admin')} HUB SYSTEM • ACTIVE
          </div>
          <h1 className="display-text" style={{ fontSize: '5rem', marginBottom: '1.5rem', lineHeight: 1 }}>
            {t('home_title')}<span style={{ color: 'var(--primary)', WebkitTextStroke: '1px var(--primary)', textShadow: '0 0 30px rgba(235, 30, 42, 0.3)' }}>BEYOND</span><br />LIMITS
          </h1>
          <p style={{ fontSize: '1.3rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
            {t('home_subtitle')}
          </p>
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
            <Link href="/rankings" className="btn-primary" style={{ padding: '1.25rem 3rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {t('home_see_rankings')} <ChevronRight size={18} />
            </Link>
            <Link href="/laps/register" style={{
              padding: '1.25rem 3rem',
              fontSize: '1.1rem',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-racing)',
              fontWeight: 700,
              clipPath: 'polygon(15px 0%, 100% 0%, calc(100% - 15px) 100%, 0% 100%)',
              background: 'rgba(255,255,255,0.05)',
              transition: 'all 0.3s ease'
            }} className="glow-hover">
              {t('home_join_hub')}
            </Link>
          </div>
        </div>
      </section>

      {/* Real-time Stats Strip */}
      <div style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '2rem 0', marginTop: '-4rem', position: 'relative', zIndex: 5 }}>
        <div className="container mobile-stack" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(235, 30, 42, 0.1)', borderRadius: '8px' }}><Users color="var(--primary)" /></div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.total_drivers}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>{t('home_drivers_online')}</div>
            </div>
          </div>
          <div style={{ width: '1px', height: '40px', background: 'var(--border)' }} className="hide-mobile"></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(45, 156, 219, 0.1)', borderRadius: '8px' }}><Zap color="var(--accent)" /></div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.total_laps}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>{t('home_records_verified')}</div>
            </div>
          </div>
          <div style={{ width: '1px', height: '40px', background: 'var(--border)' }} className="hide-mobile"></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(235, 30, 42, 0.1)', borderRadius: '8px' }}><Activity color="var(--primary)" /></div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.total_games}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>{t('home_games_supported')}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container grid-main" style={{ marginTop: '5rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '4rem' }}>

        {/* Hall of Fame */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
            <Star size={32} color="gold" />
            <h2 style={{ fontSize: '2.5rem' }}>{t('home_hall_fame')}</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
            {highlights.length > 0 ? highlights.map((lap: any) => (
              <Link href={`/laps/${lap.id}`} key={lap.id} className="card glass glow-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderLeft: '4px solid gold' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'gold' }}>10.0</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>SCORE</div>
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>{lap.user.username.toUpperCase()}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{lap.car.make} {lap.car.model} • {lap.track.name}</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--primary)' }}>{lap.lap_time_str}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>VALIDATED RECORD</div>
                </div>
              </Link>
            )) : (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)' }}>
                No gold records yet. Submit your perfect run!
              </div>
            )}
          </div>
        </div>

        {/* Live Activity Feed */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgb(0, 255, 0)', boxShadow: '0 0 10px rgb(0, 255, 0)' }}></div>
              <h2 style={{ fontSize: '1.5rem', letterSpacing: '2px' }}>{t('home_live_feed')}</h2>
            </div>
          </div>

          <div className="glass" style={{ borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '3rem' }}>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {activities.length > 0 ? activities.map((act: any) => (
                <div key={act.id} style={{ display: 'block', padding: '1.25rem', borderBottom: '1px solid var(--border)', animation: 'slideIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem' }}>{act.username?.toUpperCase()}</span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{new Date(act.created_at).toLocaleTimeString()}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem' }}>
                    {act.content}
                  </div>
                  {act.lap_id && (
                    <Link href={`/laps/${act.lap_id}`} style={{ fontSize: '0.7rem', color: 'var(--accent)', textDecoration: 'none', marginTop: '0.5rem', display: 'inline-block' }}>
                      VER TELEMETRIA →
                    </Link>
                  )}
                </div>
              )) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Silêncio nos boxes por enquanto...</div>
              )}
            </div>
          </div>

          {/* Seasonal Events Teaser */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
            <Clock size={20} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem' }}>EVENTOS ATIVOS</h2>
          </div>
          <div className="card glass" style={{ border: '1px solid var(--primary)' }}>
            {events.filter((e: any) => e.is_active).length > 0 ? events.filter((e: any) => e.is_active).map((ev: any) => (
              <div key={ev.id}>
                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>{ev.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.5rem 0' }}>{ev.description}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{ev.track_name} • Classe {ev.class_name}</div>
                <Link href="/rankings" style={{ display: 'block', marginTop: '1rem', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700 }}>PARTICIPAR DO EVENTO →</Link>
              </div>
            )) : (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nenhum desafio ativo no momento. Volte em breve!</div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
            0% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.6; transform: scale(0.98); }
            100% { opacity: 1; transform: scale(1); }
        }
        @keyframes slideIn {
            from { transform: translateX(20px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
