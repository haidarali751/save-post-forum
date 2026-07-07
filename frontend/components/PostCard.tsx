'use client';

import React from 'react';
import { FeedResponse, Post, savePost, unsavePost } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bookmark, BookmarkCheck, Calendar } from 'lucide-react';

interface PostCardProps {
    post: Post;
    showCourseTag?: boolean;
}

export default function PostCard({ post, showCourseTag = false }: PostCardProps) {
    const { token } = useAuth();
    const { t, tPlural } = useI18n();
    const queryClient = useQueryClient();

    const applyOptimisticToFeed = (data: FeedResponse | undefined, postId: number, nextSaved: boolean) => {
        if (!data) return data;
        return {
            ...data,
            posts: data.posts.map((p) => {
                if (p.id !== postId) return p;
                const nextCount = nextSaved ? p.savesCount + 1 : Math.max(0, p.savesCount - 1);
                return { ...p, hasSaved: nextSaved, savesCount: nextCount };
            }),
        };
    };

    const toggleMutation = useMutation({
        mutationFn: () => {
            if (post.hasSaved) {
                return unsavePost(post.id, token);
            } else {
                return savePost(post.id, token);
            }
        },
        onMutate: async () => {
            const nextSaved = !post.hasSaved;

            await queryClient.cancelQueries({ queryKey: ['posts'] });
            await queryClient.cancelQueries({ queryKey: ['saved_posts'] });

            const previousPosts = queryClient.getQueriesData<FeedResponse>({ queryKey: ['posts'] });
            const previousSaved = queryClient.getQueriesData<FeedResponse>({ queryKey: ['saved_posts'] });

            for (const [queryKey, data] of previousPosts) {
                queryClient.setQueryData(queryKey, applyOptimisticToFeed(data, post.id, nextSaved));
            }

            if (nextSaved) {
                for (const [queryKey, data] of previousSaved) {
                    queryClient.setQueryData(queryKey, applyOptimisticToFeed(data, post.id, true));
                }
            } else {
                for (const [queryKey, data] of previousSaved) {
                    if (!data) continue;
                    queryClient.setQueryData(queryKey, {
                        ...data,
                        posts: data.posts.filter((p) => p.id !== post.id),
                    });
                }
            }

            return { previousPosts, previousSaved };
        },
        onSuccess: () => {
            // Invalidate both feed lists and saves lists
            queryClient.invalidateQueries({ queryKey: ['posts'] });
            queryClient.invalidateQueries({ queryKey: ['saved_posts'] });
        },
        onError: (err: unknown, _variables, context) => {
            if (context?.previousPosts) {
                for (const [queryKey, data] of context.previousPosts) {
                    queryClient.setQueryData(queryKey, data);
                }
            }
            if (context?.previousSaved) {
                for (const [queryKey, data] of context.previousSaved) {
                    queryClient.setQueryData(queryKey, data);
                }
            }
            console.error('Bookmark action failed:', err);
        },
    });

    const handleBookmarkClick = () => {
        toggleMutation.mutate();
    };

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateStr;
        }
    };

    const isBookmarked = post.hasSaved;
    const displayCount = post.savesCount;

    return (
        <article className="glass-panel post-card animate-fade-in" style={{ padding: '20px' }}>
            <div className="post-header">
                <div className="post-meta">
                    <div className="avatar-circle" style={{ width: '32px', height: '32px', fontSize: '13px' }}>
                        {post.author.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <div className="post-author-name">{post.author.name}</div>
                        <div className="post-author-email">{post.author.email}</div>
                    </div>
                </div>

                <div className="post-header-side">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '11px' }}>
                        <Calendar size={12} />
                        <span>{formatDate(post.createdAt)}</span>
                    </div>
                    {showCourseTag && post.course && (
                        <span className="post-course-tag">
                            {t('saved.origin')}: {post.course.title.split(' ')[0]} {/* Abbrev prefix like CS-101 */}
                        </span>
                    )}
                </div>
            </div>

            <div className="post-content">
                <p>{post.content}</p>
            </div>

            <div className="post-actions">
                <button
                    id={`bookmark-toggle-${post.id}`}
                    onClick={handleBookmarkClick}
                    className={`save-btn ${isBookmarked ? 'saved' : ''}`}
                    disabled={toggleMutation.isPending}
                    style={{ cursor: toggleMutation.isPending ? 'not-allowed' : 'pointer' }}
                >
                    {isBookmarked ? (
                        <BookmarkCheck size={18} fill="currentColor" />
                    ) : (
                        <Bookmark size={18} />
                    )}
                    <span style={{ fontSize: '13px' }}>
                        {isBookmarked ? t('bookmarks.unsave') : t('bookmarks.save')}
                    </span>
                </button>

                <span className="saves-count">
                    {tPlural(displayCount)}
                </span>

                {post.savedAt && (
                    <span className="post-saved-at">
                        {t('saved.savedAt')} {formatDate(post.savedAt)}
                    </span>
                )}
            </div>
        </article>
    );
}
