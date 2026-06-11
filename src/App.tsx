/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import PresentationGenerator from './components/PresentationGenerator';
import PresentationEditor from './components/PresentationEditor';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('sgenius_token'));
  const [user, setUser] = useState<{ id: string; email: string; fullName: string } | null>(() => {
    const saved = localStorage.getItem('sgenius_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [view, setView] = useState<'landing' | 'auth' | 'dashboard' | 'generator' | 'editor'>(() => {
    // If we have a saved token, jump straight to dashboard, otherwise landing
    return localStorage.getItem('sgenius_token') ? 'dashboard' : 'landing';
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);
  const [selectedPresentationId, setSelectedPresentationId] = useState<string | null>(null);

  // Sync session metrics to client localStorage
  useEffect(() => {
    if (token && user) {
      localStorage.setItem('sgenius_token', token);
      localStorage.setItem('sgenius_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('sgenius_token');
      localStorage.removeItem('sgenius_user');
    }
  }, [token, user]);

  const handleAuthSuccess = (newToken: string, newUserProfile: { id: string; email: string; fullName: string }) => {
    setToken(newToken);
    setUser(newUserProfile);
    setView('dashboard');
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setView('landing');
  };

  const handleTriggerNewPresentation = (templateId?: string) => {
    setSelectedTemplateId(templateId);
    setView('generator');
  };

  const handleEditPresentation = (presentationId: string) => {
    setSelectedPresentationId(presentationId);
    setView('editor');
  };

  const handleGenerationComplete = (newPresId: string) => {
    setSelectedPresentationId(newPresId);
    setView('editor');
  };

  // View router coordinator
  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans selection:bg-indigo-600 selection:text-white">
      {view === 'landing' && (
        <LandingPage 
          onStart={() => setView('auth')} 
          onLogin={() => setView('auth')} 
        />
      )}

      {view === 'auth' && (
        <AuthScreen 
          onAuthSuccess={handleAuthSuccess} 
          onBack={() => setView('landing')} 
          initialMode="login"
        />
      )}

      {view === 'dashboard' && token && user && (
        <Dashboard 
          token={token} 
          user={user} 
          onNewPresentation={handleTriggerNewPresentation} 
          onEditPresentation={handleEditPresentation} 
          onLogout={handleLogout} 
        />
      )}

      {view === 'generator' && token && (
        <PresentationGenerator 
          token={token} 
          templateId={selectedTemplateId} 
          onBack={() => setView('dashboard')} 
          onGenerationComplete={handleGenerationComplete} 
        />
      )}

      {view === 'editor' && token && selectedPresentationId && (
        <PresentationEditor 
          token={token} 
          presentationId={selectedPresentationId} 
          onBack={() => setView('dashboard')} 
        />
      )}
    </div>
  );
}
