'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { GraduationCap, Bookmark, LogOut, Globe } from 'lucide-react';

interface HeaderProps {
    currentTab: 'feed' | 'saved';
    setCurrentTab: (tab: 'feed' | 'saved') => void;
}

export default function Header({ currentTab, setCurrentTab }: HeaderProps) {
    const { user, logout } = useAuth();
    const { locale, setLocale, t } = useI18n();

    return (
        <header className="main-header">
            <div className="header-content">
                <div className="header-row-top">
                    <a href="#" className="logo" onClick={(e) => { e.preventDefault(); setCurrentTab('feed'); }}>
                        <GraduationCap size={24} color="#6366f1" />
                        <span>Forum<span>Hub</span></span>
                    </a>

                    <div className="header-actions">
                        <div className="locale-switcher">
                            <button
                                id="lang-en"
                                className={`locale-btn ${locale === 'en' ? 'active' : ''}`}
                                onClick={() => setLocale('en')}
                            >
                                EN
                            </button>
                            <button
                                id="lang-es"
                                className={`locale-btn ${locale === 'es' ? 'active' : ''}`}
                                onClick={() => setLocale('es')}
                            >
                                ES
                            </button>
                        </div>

                        {user && (
                            <div className="header-user-group">
                                <div className="user-profile-badge">
                                    <div className="avatar-circle">
                                        {user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <span className="user-profile-name">{user.name}</span>
                                </div>

                                <button
                                    id="btn-logout"
                                    className="btn btn-ghost"
                                    style={{ padding: '8px', color: '#ff8a8a' }}
                                    onClick={logout}
                                    title={t('nav.logout')}
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {user && (
                    <nav className="nav-links">
                        <a
                            href="#"
                            id="nav-feed"
                            className={`nav-item ${currentTab === 'feed' ? 'active' : ''}`}
                            onClick={(e) => {
                                e.preventDefault();
                                setCurrentTab('feed');
                            }}
                        >
                            {t('nav.feed')}
                        </a>
                        <a
                            href="#"
                            id="nav-saved"
                            className={`nav-item ${currentTab === 'saved' ? 'active' : ''}`}
                            onClick={(e) => {
                                e.preventDefault();
                                setCurrentTab('saved');
                            }}
                        >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                                <Bookmark size={14} />
                                {t('nav.saved')}
                            </span>
                        </a>
                    </nav>
                )}
            </div>
        </header>
    );
}
