/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Sparkles, LogOut, Clock, Layers, Award, Trash2, Copy, Play, ArrowRight,
  User, Check, Loader2, RefreshCw, BarChart2, BookOpen, AlertCircle, FileText
} from 'lucide-react';
import { Presentation, ActivityLog, Subscription } from '../types';

interface DashboardProps {
  token: string;
  user: { id: string; email: string; fullName: string };
  onNewPresentation: (templateId?: string) => void;
  onEditPresentation: (id: string) => void;
  onLogout: () => void;
}

export default function Dashboard({ token, user, onNewPresentation, onEditPresentation, onLogout }: DashboardProps) {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'library' | 'logs' | 'templates'>('library');

  // Hardcoded list of templates for immediate browsing
  const templates = [
    { id: 'temp_student_seminar', name: 'Student Seminar', description: 'Academic focused theme with structured concepts and references section.', category: 'Student', color: 'from-blue-500 to-indigo-500' },
    { id: 'temp_startup_pitch', name: 'Startup Pitch Deck', description: 'Impactful slides with Problem, Solution, Model, and Funding layouts.', category: 'Startup', color: 'from-indigo-600 to-indigo-800' },
    { id: 'temp_investor_deck', name: 'Investor Deck', description: 'High-contrast finance alignment with grids and metric Callouts.', category: 'Startup', color: 'from-emerald-500 to-teal-500' },
    { id: 'temp_research_paper', name: 'Research Proposal', description: 'Formal monochrome layout suited for scientific and medical seminar panels.', category: 'Student', color: 'from-[#1a1a1a] to-gray-600' },
    { id: 'temp_business_proposal', name: 'Business Proposal', description: 'Cohesive branding for client plans, deliverables, and projections.', category: 'Professional', color: 'from-blue-600 to-indigo-600' },
    { id: 'temp_marketing_strategy', name: 'Marketing Strategy', description: 'Vibrant and bold visual cues for audience demographics and goals.', category: 'Professional', color: 'from-indigo-650 to-indigo-800' },
    { id: 'temp_sales_deck', name: 'Sales Deck', description: 'Fast benefits-driven panels highlighting metrics and success ratios.', category: 'Professional', color: 'from-indigo-500 to-purple-600' }
  ];

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch presentations
      const presRes = await fetch('/api/presentations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const presData = await presRes.json();
      if (!presRes.ok) throw new Error(presData.error || 'Failed to fetch presentations');
      setPresentations(presData);

      // 2. Fetch session / subscription details
      const meRes = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const meData = await meRes.json();
      if (meRes.ok) {
        setSubscription(meData.subscription);
      }

      // 3. Fetch activity logs
      const logsRes = await fetch('/api/activity_logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const logsData = await logsRes.json();
      if (logsRes.ok) {
        setActivityLogs(logsData);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDuplicate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActionLoading(id);
    try {
      const res = await fetch(`/api/presentations/${id}/duplicate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to duplicate presentation.');
      
      // Update local listing
      setPresentations([data, ...presentations]);
      fetchData(); // reload log counts
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you absolutely certain you want to delete this presentation and purge all associated slides?')) {
      return;
    }
    setActionLoading(id);
    try {
      const res = await fetch(`/api/presentations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete presentation.');

      setPresentations(presentations.filter(p => p.id !== id));
      fetchData(); // refresh active counts
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpgrade = async () => {
    if (!window.confirm('Ready to activate Unlimited Pro? You will receive unlimited presentation generations and pro designer templates.')) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upgrade unsuccessful.');
      
      setSubscription(data);
      fetchData();
      alert('SaaS Pro Level activated! You now have Unlimited Generating Capabilities.');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter presentation library by search box
  const filteredPresentations = presentations.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCreated = presentations.length;
  const currentMonthCount = subscription?.presentationsThisMonth || 0;
  const limitCount = subscription?.monthlyLimit === 99999 ? 'Unlimited' : subscription?.monthlyLimit || 5;

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans">
      
      {/* Upper header action area */}
      <header className="border-b border-[#ececeb] bg-white/80 sticky top-0 backdrop-blur-md z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow shadow-indigo-100">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-800 tracking-tight">SlideGenius</span>
            <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold px-1.5 py-0.5 rounded tracking-wide font-mono uppercase">AI</span>
          </div>

          <div className="flex items-center gap-6">
            {subscription?.plan === 'free' && (
              <button 
                id="upgrade-pro-navbar-btn"
                onClick={handleUpgrade}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-all cursor-pointer active:scale-95"
              >
                <Award className="w-4 h-4 text-indigo-600" />
                Upgrade to Pro
              </button>
            )}

            <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
              <div className="text-right">
                <div className="text-xs font-semibold text-gray-800">{user.fullName}</div>
                <div className="text-[10px] text-gray-500">{user.email}</div>
              </div>
              <button 
                id="logout-btn"
                onClick={onLogout}
                className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main core content area */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Statistics Dashboard Banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          
          <div className="p-5 rounded-xl bg-white border border-[#ececeb] shadow-sm">
            <div className="flex items-center justify-between text-gray-500 text-xs font-semibold mb-2.5">
              <span>PRESENTATIONS CREATED</span>
              <Layers className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-3xl font-black text-gray-900">{totalCreated}</div>
            <p className="text-[10px] text-gray-400 mt-1">Durable templates registered</p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#ececeb] shadow-sm">
            <div className="flex items-center justify-between text-gray-500 text-xs font-semibold mb-2.5">
              <span>LIMIT USAGE (THIS MONTH)</span>
              <BarChart2 className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-3xl font-black text-gray-900">
              {currentMonthCount} <span className="text-sm font-semibold text-gray-405 text-gray-400">/ {limitCount}</span>
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-indigo-600 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (currentMonthCount / (subscription?.monthlyLimit || 5)) * 100)}%` }} 
              />
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#ececeb] shadow-sm">
            <div className="flex items-center justify-between text-gray-500 text-xs font-semibold mb-2.5">
              <span>PRO MEMBERSHIP STATUS</span>
              <Award className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-black uppercase tracking-wide text-indigo-600 mt-0.5">
              {subscription?.plan === 'pro' ? (
                <span>UNLIMITED PRO</span>
              ) : (
                <span className="text-gray-400">STARTER FREE</span>
              )}
            </div>
            {subscription?.plan === 'free' ? (
              <button onClick={handleUpgrade} className="text-[10px] text-indigo-600 hover:underline mt-1 font-semibold block text-left">
                Unlock pro layouts & unlimited gen ➔
              </button>
            ) : (
              <p className="text-[10px] text-green-600 mt-1 font-semibold">Active plan with no restrictions</p>
            )}
          </div>

          <div className="p-5 rounded-xl bg-indigo-50/40 border border-indigo-100 flex flex-col justify-between shadow-sm">
            <div>
              <span className="block text-indigo-600 text-[10px] font-mono tracking-widest uppercase mb-0.5">QUICK ACTIONS</span>
              <h4 className="text-gray-800 text-xs font-bold font-sans">Ready next pitch deck?</h4>
            </div>
            <button 
              id="new-presentation-stat-btn"
              onClick={() => onNewPresentation()}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer mt-3 shadow-sm shadow-indigo-150"
            >
              <Plus className="w-4 h-4" />
              Generate Slides
            </button>
          </div>

        </div>

        {/* Search and Tabs Controller */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-5">
          <div className="flex items-center gap-1 bg-gray-100 p-1 border border-[#ececeb] rounded-xl w-full md:w-auto">
            <button 
              id="tab-library"
              onClick={() => setActiveTab('library')}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${activeTab === 'library' ? 'bg-white text-indigo-600 border border-gray-200 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Saved Presentations ({totalCreated})
            </button>
            <button 
              id="tab-templates"
              onClick={() => setActiveTab('templates')}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${activeTab === 'templates' ? 'bg-white text-indigo-600 border border-gray-200 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Core Themes
            </button>
            <button 
              id="tab-logs"
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${activeTab === 'logs' ? 'bg-white text-indigo-600 border border-gray-200 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Audit Activity Logs
            </button>
          </div>

          {activeTab === 'library' && (
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                id="search-presentations-input"
                type="text" 
                placeholder="Search presentations..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-900 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}
        </div>

        {/* Tab content conditional screens */}
        {loading ? (
          <div className="py-20 text-center text-gray-500 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            <p className="text-xs font-semibold text-gray-600">Querying SlideGenius local PostgreSQL database elements...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        ) : activeTab === 'library' ? (
          filteredPresentations.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-[#ececeb] rounded-2xl bg-white shadow-sm">
              <FileText className="w-12 h-12 text-gray-305 text-gray-300 mx-auto mb-4" />
              <h3 className="font-bold text-base text-gray-800 mb-1">No presentations discovered</h3>
              <p className="text-xs text-gray-550 max-w-sm mx-auto mb-6 leading-relaxed">
                You haven't generated any presentations yet, or search queried filters fetched zero results!
              </p>
              <button 
                id="empty-state-btn"
                onClick={() => onNewPresentation()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 mx-auto transition-all cursor-pointer shadow-sm shadow-indigo-100"
              >
                <Plus className="w-4 h-4" />
                Generate Your First Slideshow
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPresentations.map((pres) => {
                const matchedTheme = templates.find(t => t.id === pres.templateId);
                const displayType = pres.type;

                return (
                  <div 
                    key={pres.id}
                    onClick={() => onEditPresentation(pres.id)}
                    className="p-5 rounded-xl bg-white border border-[#ececeb] hover:border-indigo-400 cursor-pointer shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 uppercase">
                          {displayType}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {pres.slidesCount} slides
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-gray-850 group-hover:text-indigo-600 transition-colors mb-2 line-clamp-2">
                        {pres.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 mb-4 line-clamp-2 leading-relaxed">
                        Topic: "{pres.topic}"
                      </p>
                    </div>

                    <div className="border-t border-gray-100 pt-3.5 flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-1 font-mono text-[10px]">
                        <Clock className="w-3.5 h-3.5 text-gray-405 text-gray-400" />
                        <span>{new Date(pres.updatedAt || pres.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button 
                          id={`duplicate-presentation-${pres.id}`}
                          onClick={(e) => handleDuplicate(pres.id, e)}
                          disabled={actionLoading === pres.id}
                          className="p-1 px-1.5 text-[10px] uppercase font-bold tracking-wider hover:text-indigo-600 hover:border-indigo-200 flex items-center gap-0.5 rounded border border-[#ececeb] bg-gray-50 text-gray-600 transition-all cursor-pointer"
                          title="Duplicate copy"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                        <button 
                          id={`delete-presentation-${pres.id}`}
                          onClick={(e) => handleDelete(pres.id, e)}
                          disabled={actionLoading === pres.id}
                          className="p-1.5 text-rose-500 hover:text-rose-750 hover:bg-rose-50 rounded transition-all cursor-pointer"
                          title="Delete slideshow context"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === 'templates' ? (
          <div>
            <div className="mb-6">
              <h3 className="font-bold text-base text-gray-800">SlideGenius Premium Designer Templates</h3>
              <p className="text-xs text-gray-500">
                Each theme utilizes optimized responsive layouts, bespoke fonts, and color gradients to make statements pop.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((temp) => (
                <div 
                  key={temp.id}
                  onClick={() => onNewPresentation(temp.id)}
                  className="rounded-xl bg-white border border-[#ececeb] p-5 cursor-pointer hover:border-indigo-400 hover:shadow-md transition-all group flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className={`h-24 w-full rounded-lg bg-gradient-to-tr ${temp.color} mb-4 flex items-center justify-center relative p-3`}>
                      <span className="font-sans font-bold text-indigo-700 tracking-wider text-[9px] uppercase bg-white/95 px-2 py-1 rounded shadow-sm">
                        {temp.category} CATEGORY
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-850 group-hover:text-indigo-600 transition-colors mb-1.5">
                      {temp.name}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed mb-4">
                      {temp.description}
                    </p>
                  </div>
                  <button className="w-full py-2 rounded-lg border border-indigo-100 bg-indigo-50/50 text-indigo-600 text-xs font-bold hover:bg-indigo-50 hover:border-indigo-200 transition-colors flex items-center justify-center gap-1 cursor-pointer">
                    <span>Generate With Theme</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#ececeb] rounded-xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs md:text-sm text-gray-800">System Security & Operation Audits</h4>
                <p className="text-[10px] text-gray-450 text-gray-550 leading-normal">Row level security (RLS) actions log synced with local PostgreSQL tables.</p>
              </div>
              <button 
                id="refresh-logs-btn"
                onClick={fetchData} 
                className="p-1 px-2.5 text-[10px] uppercase font-bold text-gray-505 text-gray-550 border border-[#ececeb] bg-white hover:text-indigo-600 hover:bg-gray-50 rounded flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Refresh
              </button>
            </div>
            <div className="divide-y divide-gray-100">
              {activityLogs.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs font-medium">
                  Zero audits logged yet. Generate a slide deck to record persistent operations!
                </div>
              ) : (
                activityLogs.map((log) => (
                  <div key={log.id} className="p-4 px-5 flex items-center justify-between hover:bg-gray-50/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 shadow shadow-indigo-150" />
                      <div>
                        <span className="text-[10px] text-gray-700 font-bold uppercase font-mono px-1.5 py-0.5 rounded bg-gray-50 border border-gray-200 mr-2">
                          {log.action}
                        </span>
                        <span className="text-xs text-gray-600 font-sans">{log.details}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
