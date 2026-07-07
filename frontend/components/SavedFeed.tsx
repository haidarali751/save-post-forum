'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSavedPosts } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import PostCard from './PostCard';
import { Bookmark, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export default function SavedFeed() {
    const { user, token } = useAuth();
    const { t } = useI18n();
    const [page, setPage] = useState(1);

    const savedQuery = useQuery({
        queryKey: ['saved_posts', user?.id, page, token],
        queryFn: () => {
            if (!user) throw new Error('Not authenticated');
            return fetchSavedPosts(user.id, page, token);
        },
        enabled: !!user && !!token,
    });

    return (
        <div className="animate-fade-in" style={{ marginTop: '16px' }}>
            <div className="feed-heading">
                <h1 className="page-title">
                    <Bookmark size={24} color="var(--color-primary)" fill="var(--color-primary)" />
                    {t('saved.title')}
                </h1>
            </div>

            {savedQuery.isPending ? (
                <div className="loader-container">
                    <span className="spinner"></span>
                </div>
            ) : savedQuery.isError ? (
                <div className="empty-state" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                    <AlertCircle size={48} strokeWidth={1} color="var(--color-danger)" />
                    <h3 style={{ color: '#fca5a5' }}>Authorization Error</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>{savedQuery.error.message}</p>
                </div>
            ) : !savedQuery.data || savedQuery.data.posts.length === 0 ? (
                <div className="empty-state" style={{ padding: '60px 24px' }}>
                    <Bookmark size={48} strokeWidth={1} color="var(--text-muted)" />
                    <h3>{t('saved.emptyTitle')}</h3>
                    <p>{t('saved.emptyDesc')}</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="post-list">
                        {savedQuery.data.posts.map((post) => (
                            <PostCard key={post.id} post={post} showCourseTag={true} />
                        ))}
                    </div>

                    {/* Pagination view */}
                    {savedQuery.data.pagination && savedQuery.data.pagination.totalPages > 1 && (
                        <div className="pagination-controls">
                            <button
                                id="btn-saved-prev"
                                className="btn"
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                disabled={page === 1}
                                style={{ opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                            >
                                <ChevronLeft size={16} />
                                {t('feed.prev')}
                            </button>

                            <span id="txt-saved-page-info" className="pagination-info">
                                {t('feed.page', {
                                    current: savedQuery.data.pagination.page,
                                    total: savedQuery.data.pagination.totalPages,
                                })}
                            </span>

                            <button
                                id="btn-saved-next"
                                className="btn"
                                onClick={() =>
                                    setPage((prev) =>
                                        Math.min(savedQuery.data.pagination.totalPages, prev + 1)
                                    )
                                }
                                disabled={page === savedQuery.data.pagination.totalPages}
                                style={{
                                    opacity: page === savedQuery.data.pagination.totalPages ? 0.5 : 1,
                                    cursor: page === savedQuery.data.pagination.totalPages ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {t('feed.next')}
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
