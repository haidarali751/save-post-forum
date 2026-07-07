'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCourses, fetchCoursePosts } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import PostCard from './PostCard';
import { BookOpen, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CourseFeed() {
    const { token } = useAuth();
    const { t } = useI18n();

    const [activeCourseId, setActiveCourseId] = useState<number | null>(null);
    const [page, setPage] = useState(1);

    // 1. Fetch list of enrolled courses
    const coursesQuery = useQuery({
        queryKey: ['courses', token],
        queryFn: () => fetchCourses(token),
        enabled: !!token,
    });

    const courses = coursesQuery.data || [];

    // Reset page and switch context when active course changes
    useEffect(() => {
        if (courses.length > 0 && activeCourseId === null) {
            setActiveCourseId(courses[0].id);
        }
    }, [courses, activeCourseId]);

    const handleCourseSelect = (id: number) => {
        setActiveCourseId(id);
        setPage(1); // Reset to page 1
    };

    // 2. Fetch posts in the selected course
    const postsQuery = useQuery({
        queryKey: ['posts', activeCourseId, page, token],
        queryFn: () => {
            if (activeCourseId === null) throw new Error('No course selected');
            return fetchCoursePosts(activeCourseId, page, token);
        },
        enabled: activeCourseId !== null && !!token,
    });

    const activeCourse = courses.find((c) => c.id === activeCourseId);

    return (
        <div className="dashboard-grid animate-fade-in">
            {/* Sidebar - Course List */}
            <aside className="glass-panel course-sidebar">
                <h2 style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} color="var(--color-primary)" />
                    {t('feed.selectCourse')}
                </h2>

                {coursesQuery.isPending ? (
                    <div className="loader-container" style={{ padding: '24px 0' }}>
                        <span className="spinner" style={{ width: '20px', height: '20px' }}></span>
                    </div>
                ) : coursesQuery.isError ? (
                    <div style={{ color: 'var(--color-danger)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertCircle size={14} />
                        <span>Failed to load courses</span>
                    </div>
                ) : courses.length === 0 ? (
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No courses enrolled</p>
                ) : (
                    <div className="sidebar-list">
                        {courses.map((course) => (
                            <button
                                key={course.id}
                                id={`course-select-${course.id}`}
                                className={`sidebar-item ${activeCourseId === course.id ? 'active' : ''}`}
                                onClick={() => handleCourseSelect(course.id)}
                            >
                                {course.title}
                            </button>
                        ))}
                    </div>
                )}
            </aside>

            {/* Main Panel - Course Feed Posts */}
            <main>
                {activeCourseId === null ? (
                    <div className="empty-state">
                        <BookOpen size={48} strokeWidth={1} color="var(--text-muted)" />
                        <h3>{t('feed.title')}</h3>
                        <p>{t('feed.notEnrolled')}</p>
                    </div>
                ) : (
                    <div>
                        <div style={{ marginBottom: '20px' }}>
                            <span className="post-course-tag" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                {activeCourse?.title.split(' ').pop()} {/* Show abbreviation code like CS-101 */}
                            </span>
                            <h1 style={{ fontSize: '24px', color: 'var(--text-primary)', marginTop: '8px' }}>
                                {activeCourse?.title}
                            </h1>
                        </div>

                        {postsQuery.isPending ? (
                            <div className="loader-container">
                                <span className="spinner"></span>
                            </div>
                        ) : postsQuery.isError ? (
                            <div className="empty-state" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                                <AlertCircle size={48} strokeWidth={1} color="var(--color-danger)" />
                                <h3 style={{ color: '#fca5a5' }}>Authorization Error</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{postsQuery.error.message}</p>
                            </div>
                        ) : !postsQuery.data || postsQuery.data.posts.length === 0 ? (
                            <div className="empty-state">
                                <BookOpen size={48} strokeWidth={1} color="var(--text-muted)" />
                                <h3>No Discussions Yet</h3>
                                <p>{t('feed.empty')}</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div className="post-list">
                                    {postsQuery.data.posts.map((post) => (
                                        <PostCard key={post.id} post={post} />
                                    ))}
                                </div>

                                {/* Pagination Footer */}
                                {postsQuery.data.pagination && postsQuery.data.pagination.totalPages > 1 && (
                                    <div className="pagination-controls">
                                        <button
                                            id="btn-prev-page"
                                            className="btn"
                                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                            disabled={page === 1}
                                            style={{ opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                                        >
                                            <ChevronLeft size={16} />
                                            {t('feed.prev')}
                                        </button>

                                        <span id="txt-page-info" className="pagination-info">
                                            {t('feed.page', {
                                                current: postsQuery.data.pagination.page,
                                                total: postsQuery.data.pagination.totalPages,
                                            })}
                                        </span>

                                        <button
                                            id="btn-next-page"
                                            className="btn"
                                            onClick={() =>
                                                setPage((prev) =>
                                                    Math.min(postsQuery.data.pagination.totalPages, prev + 1)
                                                )
                                            }
                                            disabled={page === postsQuery.data.pagination.totalPages}
                                            style={{
                                                opacity: page === postsQuery.data.pagination.totalPages ? 0.5 : 1,
                                                cursor: page === postsQuery.data.pagination.totalPages ? 'not-allowed' : 'pointer',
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
                )}
            </main>
        </div>
    );
}
