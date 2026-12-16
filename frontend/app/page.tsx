"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Users, Zap, Clock, ChevronRight, Activity, Map, Star, Car, Flag, Timer } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { API_URL } from '@/lib/api';

export default function Home() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ total_drivers: 0, total_laps: 0, validated_laps: 0, total_games: 0, total_cars: 0, total_tracks: 0, fastest_driver: 'N/A' });
  const [recentLaps, setRecentLaps] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [highlights, setHighlights] = useState([]);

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
      } catch (err) {
        console.error(err);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const statItems = [
    { icon: <Users color="var(--primary)" />, value: stats.total_drivers, label: t('home_drivers_online'), bg: 'rgba(235, 30, 42, 0.1)' },
    { icon: <Zap color="var(--accent)" />, value: stats.total_laps, label: t('home_laps_total'), bg: 'rgba(45, 156, 219, 0.1)' },
    { icon: <Car color="var(--primary)" />, value: stats.total_cars, label: t('home_cars'), bg: 'rgba(235, 30, 42, 0.1)' },
    { icon: <Map color="var(--accent)" />, value: stats.total_tracks, label: t('home_tracks'), bg: 'rgba(45, 156, 219, 0.1)' },
  ];

  const lapRow = (lap: any, accent: string) => (
    <Link href={`/laps/${lap.id}`} key={lap.id} className="card glass glow-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderLeft: `4px solid ${accent}`, gap: '1rem', flexWrap: 'wrap' }}>
      <div>
        <h4 style={{ fontSize: '1.05rem' }}>{lap.user?.username?.toUpperCase()}</h4>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {lap.car?.make} {lap.car?.model} • {lap.track?.name}{lap.track?.layout ? ` (${lap.track.layout})` : ''} • {lap.car_class?.name}
        </p>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--primary)' }}>{lap.lap_time_str}</div>
        <div style={{ fontSize: '0.65rem', letterSpacing: '1px', color: lap.status === 'validated' ? '#4ade80' : 'var(--text-muted)' }}>
          {lap.status === 'validated' ? t('home_validated') : t('home_pending')}
        </div>
      </div>
    </Link>
  );

  return (
    <div style={{ paddingBottom: '5rem', background: '#0a0a0b' }}>
      {/* Hero Section */}
      <section style={{
        minHeight: '62vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: '4rem 0 6rem',
        background: 'radial-gradient(circle at center, rgba(235, 30, 42, 0.1) 0%, transparent 70%), linear-gradient(rgba(10, 10, 11, 0.6), rgba(10, 10, 11, 0.95)), url("https://images.unsplash.com/photo-1547915707-1463a8a0765c?q=80&w=2070&auto=format&fit=crop") center/cover no-repeat',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ zIndex: 1 }}>
          <div style={{ display: 'inline-block', padding: '0.4rem 1rem', background: 'rgba(235, 30, 42, 0.1)', border: '1px solid var(--primary)', borderRadius: '20px', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px', marginBottom: '2rem' }}>
            {t('home_badge')}
          </div>
          <h1 className="display-text" style={{ fontSize: 'clamp(2.4rem, 7vw, 5rem)', marginBottom: '1.5rem', lineHeight: 1 }}>
            {t('home_title')}<span style={{ color: 'var(--primary)', WebkitTextStroke: '1px var(--primary)', textShadow: '0 0 30px rgba(235, 30, 42, 0.3)' }}>BEYOND</span><br />LIMITS
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
            {t('home_subtitle')}
          </p>
          <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/laps/register" className="btn-primary" style={{ padding: '1.1rem 2.5rem', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Timer size={18} /> {t('home_register_lap')}
            </Link>
            <Link href="/rankings" style={{
              padding: '1.1rem 2.5rem',
              fontSize: '1.05rem',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-racing)',
              fontWeight: 700,
              clipPath: 'polygon(15px 0%, 100% 0%, calc(100% - 15px) 100%, 0% 100%)',
              background: 'rgba(255,255,255,0.05)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }} className="glow-hover">
              <Trophy size={18} /> {t('home_see_rankings')} <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <div style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '1.75rem 0', marginTop: '-3.5rem', position: 'relative', zIndex: 5 }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
          {statItems.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.9rem', background: item.bg, borderRadius: '8px' }}>{item.icon}</div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{item.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container grid-main" style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '4rem' }}>

        {/* Recent laps + Hall of Fame */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Flag size={28} color="var(--primary)" />
            <h2 style={{ fontSize: '2rem' }}>{t('home_recent')}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '3.5rem' }}>
            {recentLaps.length > 0 ? recentLaps.map((lap: any) => lapRow(lap, 'var(--primary)')) : (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '8px' }}>
                <p style={{ marginBottom: '1.25rem' }}>{t('home_recent_empty')}</p>
                <Link href="/laps/register" className="btn-primary" style={{ padding: '0.8rem 1.8rem', display: 'inline-block' }}>{t('home_register_lap')}</Link>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Star size={28} color="gold" />
            <h2 style={{ fontSize: '2rem' }}>{t('home_hall_fame')}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
            {highlights.length > 0 ? highlights.map((lap: any) => lapRow(lap, 'gold')) : (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '8px' }}>
                {t('home_hall_empty')}
              </div>
            )}
          </div>
        </div>

        {/* Live Activity Feed + Events */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '2rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgb(0, 255, 0)', boxShadow: '0 0 10px rgb(0, 255, 0)' }}></div>
            <h2 style={{ fontSize: '1.5rem', letterSpacing: '2px' }}>{t('home_live_feed')}</h2>
          </div>

          <div className="glass" style={{ borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '3rem' }}>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {activities.length > 0 ? activities.map((act: any) => (
                <div key={act.id} style={{ display: 'block', padding: '1.25rem', borderBottom: '1px solid var(--border)', animation: 'slideIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem' }}>{act.username?.toUpperCase()}</span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{new Date(act.created_at).toLocaleTimeString()}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem' }}>{act.content}</div>
                  {act.lap_id && (
                    <Link href={`/laps/${act.lap_id}`} style={{ fontSize: '0.7rem', color: 'var(--accent)', textDecoration: 'none', marginTop: '0.5rem', display: 'inline-block' }}>
                      {t('home_see_telemetry')}
                    </Link>
                  )}
                </div>
              )) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>{t('home_feed_empty')}</div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
            <Clock size={20} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem' }}>{t('home_events')}</h2>
          </div>
          <div className="card glass" style={{ border: '1px solid var(--primary)' }}>
            {events.filter((e: any) => e.is_active).length > 0 ? events.filter((e: any) => e.is_active).map((ev: any) => (
              <div key={ev.id}>
                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>{ev.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.5rem 0' }}>{ev.description}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{ev.track_name} • {ev.class_name}</div>
                <Link href="/rankings" style={{ display: 'block', marginTop: '1rem', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700 }}>{t('home_join_event')}</Link>
              </div>
            )) : (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('home_events_empty')}</div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
            from { transform: translateX(20px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
