"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { API_URL, fetchWithAuth } from '@/lib/api';
import toast from 'react-hot-toast';
import { Fingerprint } from 'lucide-react';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [hasBiometrics, setHasBiometrics] = useState(false);
    const router = useRouter();

    React.useEffect(() => {
        if (localStorage.getItem('biometrics_enabled')) {
            setHasBiometrics(true);
        }
    }, []);

    const handleBiometricLogin = async () => {
        // Mock biometric successful login
        // In a real app, this would use WebAuthn and a backend token
        const token = localStorage.getItem('token');
        if (token) {
            toast.success("Login biométrico realizado!");
            router.push('/profile');
        } else {
            toast.error("Por favor, faça login com senha primeiro uma vez.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('token', data.access_token);
                toast.success(`Welcome back, Driver!`);
                router.push('/profile');
            } else {
                const errData = await response.json();
                setError(errData.detail || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        }
    };

    return (
        <div className="container" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '80vh'
        }}>
            <div className="card glass" style={{ width: '100%', maxWidth: '450px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>
                    DRIVER <span style={{ color: 'var(--primary)' }}>LOGIN</span>
                </h2>

                {error && (
                    <div style={{
                        background: 'rgba(255, 0, 0, 0.1)',
                        border: '1px solid var(--primary)',
                        color: 'var(--primary)',
                        padding: '1rem',
                        borderRadius: '4px',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Username / Gamertag</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'var(--surface-alt)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                color: 'var(--text)',
                                outline: 'none'
                            }}
                            required
                        />
                    </div>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'var(--surface-alt)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                color: 'var(--text)',
                                outline: 'none'
                            }}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1rem' }}>
                        ENTER HUB
                    </button>

                    {hasBiometrics && (
                        <button
                            type="button"
                            onClick={handleBiometricLogin}
                            style={{
                                width: '100%', marginTop: '1rem', padding: '1rem', background: 'transparent',
                                border: '1px solid var(--accent)', color: 'var(--accent)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                borderRadius: '4px', fontWeight: 600
                            }}
                        >
                            <Fingerprint size={18} /> ACESSO BIOMÉTRICO
                        </button>
                    )}
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Not a driver yet? </span>
                    <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create Account</Link>
                </div>
            </div>
        </div>
    );
}
