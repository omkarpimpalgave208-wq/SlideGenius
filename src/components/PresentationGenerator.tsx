/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, Sliders, Layers, ChevronLeft, ArrowRight, Library, ShieldCheck,
  CheckCircle, HelpCircle, Loader2, BookOpen, Send, Globe, MessageSquare, Briefcase
} from 'lucide-react';
import { PresentationType } from '../types';

interface PresentationGeneratorProps {
  token: string;
  templateId?: string; // Preselected template if any
  onBack: () => void;
  onGenerationComplete: (presentationId: string) => void;
}

export default function PresentationGenerator({ token, templateId, onBack, onGenerationComplete }: PresentationGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Investors');
  const [type, setType] = useState<PresentationType>(templateId === 'temp_student_seminar' ? 'Seminar' : templateId === 'temp_startup_pitch' ? 'Startup Pitch' : 'Business Proposal');
  const [slidesCount, setSlidesCount] = useState(8);
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('');

  // Reassuring messages cycled through during AI presentation compilation
  const reassuringMessages = [
    'Initializing SlideGenius secure token pipeline...',
    'Analyzing structural prompt parameters & audience demographics...',
    'Synthesizing presentation copy (no placeholders)...',
    'Applying layout constraints to slides array...',
    'Validating JSON outputs against strict TypeScript definitions...',
    'Saving final structures to local database...'
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('A topic is required to initiate generation.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatusText(reassuringMessages[0]);

    // Interval to cycle reassuring status texts to make the user experience outstanding
    let msgIdx = 1;
    const msgInterval = setInterval(() => {
      setStatusText(reassuringMessages[msgIdx]);
      msgIdx = (msgIdx + 1) % reassuringMessages.length;
    }, 2800);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          topic,
          audience,
          type,
          slidesCount,
          language,
          templateId
        })
      });

      const data = await res.json();
      clearInterval(msgInterval);

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate presentation. API Key might be invalid.');
      }

      // Success callback
      onGenerationComplete(data.id);
    } catch (err: any) {
      clearInterval(msgInterval);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const audiences = ['Students', 'Teachers', 'Investors', 'Clients', 'Employees', 'Executives', 'General Public'];
  const presentationTypes: PresentationType[] = [
    'Seminar', 'Assignment', 'Startup Pitch', 'Business Proposal', 
    'Marketing Plan', 'Research Report', 'Investor Deck', 'Sales Deck'
  ];
  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Hindi'];

  // Check which specialty banner to show
  const isStartupMode = type === 'Startup Pitch' || type === 'Investor Deck';
  const isStudentMode = type === 'Seminar' || type === 'Assignment' || type === 'Research Report';

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans py-14 px-4 relative flex flex-col justify-center items-center">
      
      {/* Decorative gradient orb */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-50/40 rounded-full pointer-events-none blur-[100px] -z-10" />

      <button 
        id="generator-back-btn"
        onClick={onBack}
        className="absolute top-6 left-6 flex items-center gap-2 text-xs text-gray-550 hover:text-indigo-600 font-mono uppercase tracking-wider transition-all cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Back To Dashboard
      </button>

      {loading ? (
        <div className="w-full max-w-lg p-10 rounded-xl bg-white border border-[#ececeb] text-center relative z-10 shadow-md">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-xl bg-indigo-100/50 animate-ping" />
            <div className="relative w-16 h-16 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-indigo-600 animate-spin" />
            </div>
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 mb-1">Generating Presentation</h3>
          <p className="text-xs text-indigo-600 font-mono tracking-wider animate-pulse mb-6 uppercase">
            {statusText}
          </p>

          <div className="space-y-2.5 max-w-sm mx-auto text-left py-4 px-5 bg-gray-50 border border-[#ececeb] rounded-lg">
            <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600">
              <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Target Topic: "{topic}"</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600">
              <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Audience Demographics: {audience}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600">
              <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Slide Sequence: {slidesCount} items</span>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-6 font-mono">Usually takes 5-15 seconds depending on connection traffic.</p>
        </div>
      ) : (
        <form onSubmit={handleCreate} className="w-full max-w-2xl bg-white border border-[#ececeb] p-8 rounded-xl shadow-md relative z-10">
          
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-indigo-650 bg-indigo-600 flex items-center justify-center shadow shadow-indigo-100">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-955 text-gray-900">Create AI Presentation</h2>
              <p className="text-xs text-gray-500">Enter a topic below to compile complete professional editable slides.</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-850 text-xs flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-indigo-650" />
              <div>
                <p className="font-bold text-indigo-900">Generation Blocked</p>
                <p className="mt-0.5 text-indigo-700 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* Topic Input Box */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 mb-2 uppercase tracking-wider">
                WHAT TOPIC ARE WE DISCUSSING TODAY?
              </label>
              <textarea 
                id="generator-topic-input"
                required
                rows={3}
                placeholder='e.g., "Artificial Intelligence in Medical Diagnostics" or "SaaS Unit Economics & Pricing Strategies"'
                value={topic}
                onChange={e => setTopic(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#ececeb] text-gray-900 text-xs leading-relaxed focus:outline-none focus:border-indigo-500 transition-colors font-mono resize-none shadow-sm"
              />
              <div className="flex items-center gap-1.5 mt-2.5">
                <span className="text-[10px] text-gray-400 font-mono">Popular:</span>
                <button 
                  id="tag-ai"
                  type="button" 
                  onClick={() => setTopic('Artificial Intelligence and Machine Learning in 2026')}
                  className="text-[10px] px-2 py-0.5 rounded bg-gray-50 border border-[#ececeb] text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  Artificial Intelligence
                </button>
                <button 
                  id="tag-startup"
                  type="button" 
                  onClick={() => setTopic('EcoSphere Smart Waste Management Pitches')}
                  className="text-[10px] px-2 py-0.5 rounded bg-gray-50 border border-[#ececeb] text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  Waste Recycling Pitch
                </button>
              </div>
            </div>

            {/* Selectors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Audience Select */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-500 mb-2 uppercase tracking-wider">TARGET AUDIENCE</label>
                <select 
                  id="generator-audience-select"
                  value={audience}
                  onChange={e => setAudience(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 focus:outline-none focus:border-indigo-500 font-mono"
                >
                  {audiences.map(aud => (
                    <option key={aud} className="bg-white" value={aud}>{aud}</option>
                  ))}
                </select>
              </div>

              {/* Presentation Type */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-500 mb-2 uppercase tracking-wider">PRESENTATION TYPE</label>
                <select 
                  id="generator-type-select"
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 focus:outline-none focus:border-indigo-500 font-mono"
                >
                  {presentationTypes.map(pt => (
                    <option key={pt} className="bg-white" value={pt}>{pt}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Slides Count & Languages */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Language Selector */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-gray-500 mb-2 uppercase tracking-wider">OUTPUT LANGUAGE</label>
                <select 
                  id="generator-language-select"
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 focus:outline-none focus:border-indigo-500 font-mono"
                >
                  {languages.map(lang => (
                    <option key={lang} className="bg-white" value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              {/* Number of Slides (5-30) */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider">SLIDES QUANTITY</label>
                  <span className="text-xs font-bold text-indigo-600 font-mono">{slidesCount} slides</span>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    id="generator-slidesCount-range"
                    type="range"
                    min={5}
                    max={30}
                    value={slidesCount}
                    onChange={e => setSlidesCount(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 h-1 rounded-full cursor-pointer bg-gray-100"
                  />
                  <div className="text-[10px] text-gray-500 font-mono px-2 py-1 rounded bg-gray-50 border border-gray-100">
                    5–30
                  </div>
                </div>
              </div>

            </div>

            {/* Specialty contextual mode helpers with visual check */}
            {isStartupMode && (
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 flex items-start gap-3 shadow-inner">
                <Briefcase className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-indigo-900">Activated: Special Startup Pitch Deck Matrix</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">
                    Automatically configures key executive nodes: Cover, Problem Statement, Solution, Market, Product Features, Business Monetization Model, Competition, Go-To-Market, Executive Team profiles, Roadmap, and Capital Asking points.
                  </p>
                </div>
              </div>
            )}

            {isStudentMode && (
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 flex items-start gap-3 shadow-inner">
                <BookOpen className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-indigo-900">Activated: Student Academic Seminar Mode</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">
                    Appends exact scholar structures (Title, Introduction, Core Concepts objectives, Case Studies, Conclusion) and compiles genuine literature bibliography reference charts. No fake or invented citations.
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* Core submit button */}
          <button 
            id="generator-submit-btn"
            type="submit"
            className="w-full mt-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs tracking-wider rounded-lg uppercase transition-all shadow shadow-indigo-100 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <span>Compile Presentation Slides</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>
      )}

    </div>
  );
}
