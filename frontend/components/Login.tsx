'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { loginApi } from '@/lib/api';
import { ShieldAlert, LogIn } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const { t } = useI18n();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const data = await loginApi(email, password);
            login(data.token, data.user);
        } catch (err: any) {
            setError(err.message || t('login.error'));
        } finally {
            setLoading(false);
        }
    };

    const handleQuickLogin = async (quickEmail: string) => {
        setError(null);
        setLoading(true);
        try {
            const data = await loginApi(quickEmail, 'password123');
            login(data.token, data.user);
        } catch (err: any) {
            setError(err.message || t('login.error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container animate-fade-in">
            <div className="login-card glass-panel">
                <h1 className="login-title-bg">{t('login.title')}</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
                    {t('login.subtitle')}
                </p>

                {error && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '20px',
                        color: '#fca5a5',
                        fontSize: '13px',
                        textAlign: 'left'
                    }}>
                        <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Quick Logins */}
                <h2 style={{ fontSize: '15px', color: 'var(--text-primary)', textAlign: 'left', marginBottom: '12px' }}>
                    {t('login.quickTitle')}
                </h2>
                <div className="quick-login-grid">
                    <button
                        id="login-btn-alice"
                        type="button"
                        className="quick-login-btn"
                        disabled={loading}
                        onClick={() => handleQuickLogin('alice@example.com')}
                    >
                        <span className="name">{t('login.alice')}</span>
                        <span className="email">alice@example.com</span>
                    </button>

                    <button
                        id="login-btn-bob"
                        type="button"
                        className="quick-login-btn"
                        disabled={loading}
                        onClick={() => handleQuickLogin('bob@example.com')}
                    >
                        <span className="name">{t('login.bob')}</span>
                        <span className="email">bob@example.com</span>
                    </button>

                    <button
                        id="login-btn-charlie"
                        type="button"
                        className="quick-login-btn"
                        disabled={loading}
                        onClick={() => handleQuickLogin('charlie@example.com')}
                    >
                        <span className="name">{t('login.charlie')}</span>
                        <span className="email">charlie@example.com</span>
                    </button>
                </div>

                <div style={{ margin: '24px 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                        {t('login.customTitle')}
                    </span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                </div>

                {/* Custom Login Form */}
                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                            {t('login.emailLabel')}
                        </label>
                        <input
                            id="input-email"
                            type="email"
                            required
                            className="input-field"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="student@example.com"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                            {t('login.passwordLabel')}
                        </label>
                        <input
                            id="input-password"
                            type="password"
                            required
                            className="input-field"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={loading}
                        />
                    </div>

                    <button
                        id="btn-login-submit"
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: '8px', padding: '12px' }}
                        disabled={loading}
                    >
                        {loading ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></span>
                                {t('login.loading')}
                            </span>
                        ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                <LogIn size={16} />
                                {t('login.submit')}
                            </span>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
