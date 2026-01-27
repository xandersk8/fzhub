"use client";
import React, { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/api';
import toast from 'react-hot-toast';
import { Users, MessageSquare, Trophy, Trash2, CheckCircle, XCircle, AlertCircle, Map, Lock, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('users');
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res = await fetchWithAuth('/admin/users');
            if (res.ok) setUsers(await res.json());
            else toast.error("Unauthorized access");
        } catch (err) {
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleDeleteUser = async (id: number) => {
        if (!confirm("Are you sure? This will delete all user data.")) return;
        try {
            const res = await fetchWithAuth(`/admin/users/${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success("User removed");
                loadUsers();
            }
        } catch (err) {
            toast.error("Error deleting user");
        }
    };

    return (
        <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
                <AlertCircle size={32} color="var(--primary)" />
                <h1 style={{ fontSize: '3rem' }}>ADMIN <span style={{ color: 'var(--primary)' }}>PANEL</span></h1>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveTab('users')}
                    className={activeTab === 'users' ? 'btn-primary' : ''}
                    style={{ padding: '0.75rem 2rem', border: '1px solid var(--border)', background: activeTab === 'users' ? 'var(--primary)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Users size={18} /> DRIVERS
                </button>
                <Link
                    href="/admin/tracks"
                    style={{ padding: '0.75rem 2rem', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'inherit', textDecoration: 'none', fontFamily: 'var(--font-racing)', fontWeight: 700 }}
                    className="glow-hover"
                >
                    <Map size={18} /> TRACK MAPS
                </Link>
                <Link
                    href="/admin/events"
                    style={{ padding: '0.75rem 2rem', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'inherit', textDecoration: 'none', fontFamily: 'var(--font-racing)', fontWeight: 700 }}
                    className="glow-hover"
                >
                    <Calendar size={18} /> SEASON EVENTS
                </Link>
            </div>

            <div className="card glass" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'var(--surface-alt)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1.25rem' }}>ID</th>
                            <th style={{ padding: '1.25rem' }}>DRIVER</th>
                            <th style={{ padding: '1.25rem' }}>EMAIL</th>
                            <th style={{ padding: '1.25rem' }}>ROLE</th>
                            <th style={{ padding: '1.25rem', textAlign: 'right' }}>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}>Loading database...</td></tr>
                        ) : users.map(user => (
                            <tr key={user.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1.25rem' }}>{user.id}</td>
                                <td style={{ padding: '1.25rem', fontWeight: 600 }}>{user.username}</td>
                                <td style={{ padding: '1.25rem', color: 'var(--text-muted)' }}>{user.email}</td>
                                <td style={{ padding: '1.25rem' }}>
                                    {user.is_admin ?
                                        <span style={{ color: 'gold', fontSize: '0.8rem', fontWeight: 700 }}>ADMIN</span> :
                                        <span style={{ fontSize: '0.8rem' }}>DRIVER</span>
                                    }
                                </td>
                                <td style={{ padding: '1.1rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                        {!user.is_admin && (
                                            <button
                                                onClick={async () => {
                                                    const newPass = prompt(`Nova senha para ${user.username}:`);
                                                    if (!newPass) return;
                                                    const res = await fetchWithAuth(`/admin/users/${user.id}/password`, {
                                                        method: 'POST',
                                                        body: JSON.stringify({ new_password: newPass })
                                                    });
                                                    if (res.ok) toast.success("Senha alterada!");
                                                    else toast.error("Erro ao alterar senha");
                                                }}
                                                style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                                                title="Alterar Senha"
                                            >
                                                <Lock size={18} />
                                            </button>
                                        )}
                                        {!user.is_admin && (
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
