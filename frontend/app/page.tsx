'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import Login from '@/components/Login';
import Header from '@/components/Header';
import CourseFeed from '@/components/CourseFeed';
import SavedFeed from '@/components/SavedFeed';

export default function Home() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<'feed' | 'saved'>('feed');

  if (loading) {
    return (
      <div className="loader-container" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <span className="spinner"></span>
        <p style={{ fontSize: '14px', fontWeight: 550 }}>Loading forum profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-container login-page-wrap">
        <Login />
      </div>
    );
  }

  return (
    <>
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <div className="app-container">
        {currentTab === 'feed' ? <CourseFeed /> : <SavedFeed />}
      </div>
    </>
  );
}
