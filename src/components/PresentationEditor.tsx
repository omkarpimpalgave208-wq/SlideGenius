/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Download, Eye, Sparkles, Plus, Trash2, Copy, MoveUp, MoveDown, Save, Check,
  ChevronLeft, ChevronRight, Wand2, RefreshCw, Palette, FileText, Loader2, BookOpen
} from 'lucide-react';
import { Presentation, Slide } from '../types';
import { exportToPPTX } from '../utils/pptxExport';
import { exportToPDF } from '../utils/pdfExport';

interface PresentationEditorProps {
  token: string;
  presentationId: string;
  onBack: () => void;
}

const TEMPLATE_THEMES = [
  { id: 'temp_student_seminar', name: 'Student Seminar', bgColor: '#f8fafc', textColor: '#0f172a', accentColor: '#2563eb', fontFamily: 'Inter' },
  { id: 'temp_startup_pitch', name: 'Startup Pitch Deck', bgColor: '#090d16', textColor: '#f8fafc', accentColor: '#3b82f6', fontFamily: 'Space Grotesk' },
  { id: 'temp_investor_deck', name: 'Investor Deck', bgColor: '#0f172a', textColor: '#f8fafc', accentColor: '#10b981', fontFamily: 'Inter' },
  { id: 'temp_research_paper', name: 'Research Paper', bgColor: '#ffffff', textColor: '#1e293b', accentColor: '#4f46e5', fontFamily: 'Georgia' },
  { id: 'temp_business_proposal', name: 'Business Proposal', bgColor: '#f8fafc', textColor: '#1e293b', accentColor: '#0ea5e9', fontFamily: 'Inter' },
  { id: 'temp_marketing_strategy', name: 'Marketing Strategy', bgColor: '#fffbeb', textColor: '#1e001e', accentColor: '#f59e0b', fontFamily: 'Outfit' },
  { id: 'temp_sales_deck', name: 'Sales Deck', bgColor: '#fafafa', textColor: '#171717', accentColor: '#dc2626', fontFamily: 'Inter' }
];

export default function PresentationEditor({ token, presentationId, onBack }: PresentationEditorProps) {
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [activeThemeId, setActiveThemeId] = useState('temp_student_seminar');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [regenPrompt, setRegenPrompt] = useState('');
  const [regenLoading, setRegenLoading] = useState(false);

  // Load presentation slides from DB
  const fetchPresentation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/presentations/${presentationId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch presentation slides.');
      setPresentation(data);
      setSlides(data.slides || []);
      setActiveThemeId(data.templateId || 'temp_student_seminar');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPresentation();
  }, [presentationId, token]);

  const activeTheme = TEMPLATE_THEMES.find(t => t.id === activeThemeId) || TEMPLATE_THEMES[0];

  // Auto-Save modifications handler back to SQL/JSON server
  const handleSave = async (updatedSlidesList = slides) => {
    if (!presentation) return;
    setSaveStatus('saving');
    try {
      const res = await fetch(`/api/presentations/${presentationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: presentation.title,
          slides: updatedSlidesList
        })
      });
      if (!res.ok) throw new Error('Database write operation failed.');
      setSaveStatus('saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('dirty');
    }
  };

  // Modify current slide fields safely
  const updateSlideField = (field: keyof Slide, value: any) => {
    const updated = [...slides];
    const item = { ...updated[currentSlideIdx], [field]: value };
    updated[currentSlideIdx] = item;
    setSlides(updated);
    setSaveStatus('dirty');
    
    // Lazy auto save triggers
    setTimeout(() => handleSave(updated), 500);
  };

  const updateBulletPoints = (bulletIdx: number, value: string) => {
    const updatedBullets = [...slides[currentSlideIdx].keyPoints];
    updatedBullets[bulletIdx] = value;
    updateSlideField('keyPoints', updatedBullets);
  };

  const addBulletPoint = () => {
    const bullets = [...(slides[currentSlideIdx].keyPoints || [])];
    bullets.push('New key highlight summary point');
    updateSlideField('keyPoints', bullets);
  };

  const removeBulletPoint = (bulletIdx: number) => {
    const bullets = slides[currentSlideIdx].keyPoints.filter((_, idx) => idx !== bulletIdx);
    updateSlideField('keyPoints', bullets);
  };

  // Slide order manipulations
  const moveSlide = (dir: 'up' | 'down') => {
    if (dir === 'up' && currentSlideIdx === 0) return;
    if (dir === 'down' && currentSlideIdx === slides.length - 1) return;

    const swapIdx = dir === 'up' ? currentSlideIdx - 1 : currentSlideIdx + 1;
    const updated = [...slides];
    
    // Swap indexes
    const temp = updated[currentSlideIdx];
    updated[currentSlideIdx] = updated[swapIdx];
    updated[swapIdx] = temp;

    // Redo ordered indicators
    const finalSlides = updated.map((s, idx) => ({ ...s, orderIndex: idx }));

    setSlides(finalSlides);
    setCurrentSlideIdx(swapIdx);
    setSaveStatus('dirty');
    handleSave(finalSlides);
  };

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: 'slide_' + Math.random().toString(36).substring(2, 9),
      presentationId,
      orderIndex: slides.length,
      title: 'New Slide Title Node',
      layout: 'bullet',
      content: 'This represents a new presentation slide concept block. Edit this detailed description inline.',
      keyPoints: ['Core theme feature item', 'Supporting metric target', 'Statistical bibliography indicator'],
      speakerNotes: 'Speak clearly and welcome questions on this newly introduced segment.'
    };

    const updated = [...slides, newSlide];
    setSlides(updated);
    setCurrentSlideIdx(updated.length - 1);
    setSaveStatus('dirty');
    handleSave(updated);
  };

  const handleDuplicateSlide = () => {
    if (slides.length === 0) return;
    const original = slides[currentSlideIdx];
    const duplicated: Slide = {
      ...original,
      id: 'slide_' + Math.random().toString(36).substring(2, 9),
      orderIndex: currentSlideIdx + 1
    };

    const updated = [...slides];
    updated.splice(currentSlideIdx + 1, 0, duplicated);

    // Re-index slides
    const reordered = updated.map((s, idx) => ({ ...s, orderIndex: idx }));
    setSlides(reordered);
    setCurrentSlideIdx(currentSlideIdx + 1);
    setSaveStatus('dirty');
    handleSave(reordered);
  };

  const handleDeleteSlide = () => {
    if (slides.length <= 1) {
      alert('A presentation requires at least one active slide.');
      return;
    }

    if (!window.confirm('Delete currently selected slide?')) return;

    const updated = slides.filter((_, idx) => idx !== currentSlideIdx);
    const reordered = updated.map((s, idx) => ({ ...s, orderIndex: idx }));
    
    setSlides(reordered);
    // Boundary safe setting
    setCurrentSlideIdx(Math.max(0, currentSlideIdx - 1));
    setSaveStatus('dirty');
    handleSave(reordered);
  };

  // Trigger server-wise AI single slide text re-generater
  const handleRegenerateSlide = async () => {
    if (!regenPrompt.trim()) {
      alert('Please enter a custom instruction prompt to direct the slide regeneration.');
      return;
    }
    setRegenLoading(true);
    try {
      const activeSlide = slides[currentSlideIdx];
      const res = await fetch(`/api/presentations/${presentationId}/slides/${activeSlide.id}/regenerate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          promptText: regenPrompt,
          slideTitle: activeSlide.title,
          currentContent: activeSlide.content
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to regenerate slide with AI');

      // Update slide local state details
      const updated = [...slides];
      updated[currentSlideIdx] = data;
      setSlides(updated);
      setRegenPrompt('');
      alert('Slide details updated successfully using AI!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setRegenLoading(false);
    }
  };

  // Exporters Triggers
  const triggerPPTXExport = () => {
    if (!presentation || slides.length === 0) return;
    setIsExporting('pptx');
    try {
      exportToPPTX(presentation, slides, activeTheme);
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsExporting(null), 1000);
    }
  };

  const triggerPDFExport = () => {
    if (!presentation || slides.length === 0) return;
    setIsExporting('pdf');
    try {
      exportToPDF(presentation, slides, activeTheme);
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsExporting(null), 1000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfdfd] flex flex-col justify-center items-center text-gray-500 gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-650" />
        <p className="text-xs font-mono">Loading SlideGenius editorial workspace...</p>
      </div>
    );
  }

  const currentSlide: Slide | undefined = slides[currentSlideIdx];

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] flex flex-col">
      
      {/* Editorial Header bar */}
      <header className="h-16 border-b border-[#ececeb] bg-white px-6 flex items-center justify-between shrink-0 sticky top-0 z-10 shadow-sm shadow-gray-50/20">
        <div className="flex items-center gap-4">
          <button 
            id="editor-back-dashboard-btn"
            onClick={onBack}
            className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all cursor-pointer"
            title="Return to library"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="border-l border-gray-100 pl-4">
            <span className="block text-[9px] font-mono text-indigo-600 uppercase font-bold">WORKSPACE EDITOR</span>
            <input 
              id="presentation-title-edit"
              type="text"
              value={presentation?.title || ''}
              onChange={e => {
                if (presentation) {
                  setPresentation({ ...presentation, title: e.target.value });
                  setSaveStatus('dirty');
                  setTimeout(() => handleSave(), 1000);
                }
              }}
              className="font-bold text-sm text-gray-850 bg-transparent border-b border-transparent hover:border-[#ececeb] focus:outline-none focus:border-indigo-500 w-64 px-1 py-0.5 transition-colors text-ellipsis overflow-hidden text-gray-800"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Save indicator status */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 rounded-full border border-gray-150 text-[10px] font-mono text-gray-500">
            {saveStatus === 'saved' && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>ALL CHANGES AUTO-SAVED</span>
              </>
            )}
            {saveStatus === 'saving' && (
              <>
                <RefreshCw className="w-3 h-3 text-indigo-600 animate-spin" />
                <span>SAVING TO POSTGRES RLS...</span>
              </>
            )}
            {saveStatus === 'dirty' && (
              <>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>CHANGES PENDING SAVE</span>
              </>
            )}
          </div>

          {/* Export selectors */}
          <div className="flex items-center gap-1.5">
            <button 
              id="export-pptx-btn"
              onClick={triggerPPTXExport}
              disabled={isExporting !== null}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              {isExporting === 'pptx' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>Download PPTX</span>
            </button>
            <button 
              id="export-pdf-btn"
              onClick={triggerPDFExport}
              disabled={isExporting !== null}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#ececeb] hover:bg-gray-50 text-gray-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
            >
              {isExporting === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5 text-gray-550" />}
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main split viewport workspace */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Drawer rail: Slide thumbnails lists */}
        <aside className="w-64 border-r border-[#ececeb] bg-[#fdfdfd] p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">Presentation Slides</span>
              <button 
                id="add-slide-sidebar-btn"
                onClick={handleAddSlide}
                className="p-1 px-1.5 bg-indigo-50 border border-indigo-150 hover:bg-indigo-600 hover:text-white rounded text-[10px] font-mono font-bold text-indigo-700 transition-colors flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>

            <div className="space-y-2">
              {slides.map((s, idx) => {
                const isActive = idx === currentSlideIdx;
                return (
                  <div 
                    key={s.id}
                    onClick={() => setCurrentSlideIdx(idx)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isActive 
                      ? 'bg-indigo-50/50 border-indigo-600 shadow-sm' 
                      : 'bg-white border-gray-150 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono text-gray-400 mb-1">
                      <span>SLIDE 0{idx + 1}</span>
                      <span className="uppercase text-[8px] bg-indigo-50 px-1 rounded text-indigo-600 border border-indigo-100 font-semibold">{s.layout}</span>
                    </div>
                    <div className="font-bold text-xs truncate text-gray-800">{s.title || 'Untitled Node'}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick controls keys for active slide inside the rail list */}
          {currentSlide && (
            <div className="mt-8 border-t border-gray-100 pt-4 text-center">
              <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2">SLIDE CONTROLS</span>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <button 
                  id="move-slide-up-btn"
                  onClick={() => moveSlide('up')}
                  disabled={currentSlideIdx === 0}
                  className="p-2 bg-white border border-[#ececeb] rounded-lg text-xs hover:bg-gray-50 disabled:opacity-25 flex items-center justify-center gap-1 cursor-pointer text-gray-600"
                >
                  <MoveUp className="w-3.5 h-3.5 text-gray-500" />
                  <span>Up</span>
                </button>
                <button 
                  id="move-slide-down-btn"
                  onClick={() => moveSlide('down')}
                  disabled={currentSlideIdx === slides.length - 1}
                  className="p-2 bg-white border border-[#ececeb] rounded-lg text-xs hover:bg-gray-50 disabled:opacity-25 flex items-center justify-center gap-1 cursor-pointer text-gray-600"
                >
                  <MoveDown className="w-3.5 h-3.5 text-gray-500" />
                  <span>Down</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  id="duplicate-slide-btn"
                  onClick={handleDuplicateSlide}
                  className="p-2 bg-white border border-[#ececeb] rounded-lg text-xs hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer text-gray-600 font-medium"
                >
                  <Copy className="w-3.5 h-3.5 text-gray-450 text-gray-500" />
                  <span>Copy</span>
                </button>
                <button 
                  id="delete-slide-btn"
                  onClick={handleDeleteSlide}
                  disabled={slides.length <= 1}
                  className="p-2 bg-white border border-[#ececeb] rounded-lg text-xs hover:bg-rose-50 text-rose-600 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-25font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Trash</span>
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* Center Canvas Stage: Displays active slide with styling */}
        <div className="flex-1 bg-gray-50/50 p-8 overflow-y-auto flex flex-col items-center">
          
          {/* Selected themes selector triggers */}
          <div className="max-w-3xl w-full mb-6 bg-white border border-[#ececeb] rounded-xl p-3 flex items-center gap-3 shadow-sm">
            <Palette className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-semibold">SWAP PRESENTATION PALETTE:</span>
            <div className="flex items-center gap-2 overflow-x-auto shrink-0 py-0.5">
              {TEMPLATE_THEMES.map(theme => (
                <button 
                  id={`theme-btn-${theme.id}`}
                  key={theme.id}
                  onClick={() => {
                    setActiveThemeId(theme.id);
                    setSaveStatus('dirty');
                    // auto save back
                    setTimeout(() => handleSave(), 100);
                  }}
                  className={`px-2 py-1 text-[10px] rounded border font-semibold tracking-tight cursor-pointer transition-all ${
                    activeThemeId === theme.id 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                    : 'border-gray-200 text-gray-500 hover:text-indigo-600 hover:bg-gray-50 bg-white'
                  }`}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {currentSlide ? (
            <div className="w-full max-w-3xl space-y-6">
              
              {/* Actual Slide graphic mockup card stage matching presentation data */}
              <div 
                className="aspect-[16/9] w-full border border-gray-150/80 rounded-xl relative shadow p-10 flex flex-col justify-between overflow-hidden transition-all bg-white"
                style={{ 
                  backgroundColor: activeTheme.bgColor, 
                  color: activeTheme.textColor,
                  fontFamily: activeTheme.fontFamily || 'sans-serif'
                }}
              >
                {/* Decorative theme background accent bubbles */}
                {activeThemeId === 'temp_startup_pitch' && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
                )}
                {activeThemeId === 'temp_sales_deck' && (
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#dc2626]/5 rounded-full blur-2xl" />
                )}

                {/* Cover / Title Slide layout */}
                {currentSlide.layout === 'title' ? (
                  <div className="my-auto text-center space-y-4">
                    {/* Tiny visual bar */}
                    <div className="w-12 h-1 mx-auto" style={{ backgroundColor: activeTheme.accentColor }} />
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                      {currentSlide.title || 'Welcome slide'}
                    </h2>
                    <p className="text-xs md:text-sm max-w-lg mx-auto opacity-80 leading-relaxed">
                      {currentSlide.content}
                    </p>
                  </div>
                ) : currentSlide.layout === 'problem_solution' ? (
                  // Left Problem / Right bullets split
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-auto h-full items-center">
                    <div className="space-y-3">
                      <h2 className="text-lg md:text-xl font-bold" style={{ color: activeTheme.accentColor }}>
                        {currentSlide.title}
                      </h2>
                      <div className="w-8 h-0.5" style={{ backgroundColor: activeTheme.accentColor }} />
                      <p className="text-xs leading-relaxed opacity-85">
                        {currentSlide.content}
                      </p>
                    </div>
                    {/* Visual box panel highlights */}
                    <div className="p-4 rounded-lg space-y-2 border" style={{ borderColor: `${activeTheme.accentColor}20`, backgroundColor: `${activeTheme.accentColor}05` }}>
                      <span className="block text-[8px] font-mono font-bold tracking-widest opacity-50">CORRESPONDENCE KEYS</span>
                      {currentSlide.keyPoints.map((pt, idx) => (
                        <div key={idx} className="text-xs font-semibold leading-relaxed" style={{ color: activeTheme.textColor }}>
                          <span style={{ color: activeTheme.accentColor }}>{idx + 1}.</span> {pt}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : currentSlide.layout === 'metrics' ? (
                  // Numerical statistics highlight
                  <div className="my-auto space-y-3">
                    <h2 className="text-lg md:text-xl font-bold">{currentSlide.title}</h2>
                    <p className="text-xs opacity-80 leading-relaxed">{currentSlide.content}</p>
                    <div className="grid grid-cols-3 gap-4 pt-3">
                      {currentSlide.keyPoints.map((pt, idx) => {
                        const parts = pt.split(':');
                        const bigVal = parts[0]?.trim() || '10x';
                        const label = parts[1]?.trim() || 'Speedup ratio';
                        return (
                          <div key={idx} className="p-3 rounded-lg border text-left" style={{ borderColor: `${activeTheme.textColor}15` }}>
                            <div className="text-xl font-black" style={{ color: activeTheme.accentColor }}>{bigVal}</div>
                            <div className="text-[9px] font-semibold leading-tight opacity-75 mt-1">{label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : currentSlide.layout === 'twocol' ? (
                  // Two columns style split
                  <div className="space-y-3 my-auto h-full justify-center flex flex-col">
                    <h2 className="text-lg md:text-xl font-bold">{currentSlide.title}</h2>
                    <div className="grid grid-cols-2 gap-8 pt-2">
                      <p className="text-xs opacity-80 leading-relaxed">{currentSlide.content}</p>
                      <div className="space-y-1.5">
                        {currentSlide.keyPoints.map((pt, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs">
                            <span className="shrink-0" style={{ color: activeTheme.accentColor }}>✓</span>
                            <span className="opacity-90">{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Standard list description outline
                  <div className="my-auto space-y-3">
                    <h2 className="text-lg md:text-xl font-bold">{currentSlide.title}</h2>
                    <p className="text-xs opacity-80 leading-relaxed">{currentSlide.content}</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {currentSlide.keyPoints.map((pt, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: activeTheme.accentColor }} />
                          <span className="opacity-85">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* slide index tracker pagination footer */}
                <span className="text-[9px] font-mono absolute bottom-4 right-6 opacity-50 tracking-wider font-semibold">
                  SLIDE {currentSlideIdx + 1} OF {slides.length}
                </span>

              </div>

              {/* Slide Navigation Pagination arrows */}
              <div className="flex items-center justify-between">
                <button 
                  id="slide-prev-nav"
                  onClick={() => setCurrentSlideIdx(Math.max(0, currentSlideIdx - 1))}
                  disabled={currentSlideIdx === 0}
                  className="p-2.5 border border-[#ececeb] hover:bg-gray-50 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer bg-white text-gray-600 disabled:opacity-25"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Slide</span>
                </button>
                <div className="text-xs font-mono text-gray-500 font-bold">
                  Active Slide Index: {currentSlideIdx + 1} of {slides.length}
                </div>
                <button 
                  id="slide-next-nav"
                  onClick={() => setCurrentSlideIdx(Math.min(slides.length - 1, currentSlideIdx + 1))}
                  disabled={currentSlideIdx === slides.length - 1}
                  className="p-2.5 border border-[#ececeb] hover:bg-gray-50 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer bg-white text-gray-600 disabled:opacity-25"
                >
                  <span>Next Slide</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Rich Editorial controls panel - Dynamic Inputs */}
              <div className="p-6 rounded-xl bg-white border border-[#ececeb] space-y-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h4 className="font-bold text-sm text-gray-800">Content Editor</h4>
                    <p className="text-[10px] text-gray-450 font-mono text-gray-400">Syncs automatically with layout fields as you write</p>
                  </div>
                  <div className="text-[10px] font-bold text-indigo-700 px-2 py-0.5 rounded bg-indigo-50 uppercase tracking-widest border border-indigo-100">
                    Layout: {currentSlide.layout}
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Title node */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Slide Header</label>
                    <input 
                      id="slide-header-input"
                      type="text"
                      value={currentSlide.title}
                      onChange={e => updateSlideField('title', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] font-bold text-xs text-gray-900 focus:outline-none focus:border-indigo-500 transition-colors shadow-sm"
                    />
                  </div>

                  {/* Narrative details */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Narrative Explanation Content</label>
                    <textarea 
                      id="slide-narrative-input"
                      rows={4}
                      value={currentSlide.content}
                      onChange={e => updateSlideField('content', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 leading-relaxed focus:outline-none focus:border-indigo-500 transition-colors resize-none font-mono shadow-sm"
                    />
                  </div>

                  {/* Bullet Highlights lists */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider">Bullets & highlights array</label>
                      <button 
                        id="add-bullet-item-btn"
                        onClick={addBulletPoint}
                        className="text-[10px] font-bold text-indigo-650 hover:underline hover:text-indigo-700 flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Bullet Item</span>
                      </button>
                    </div>
                    {currentSlide.layout === 'metrics' && (
                      <p className="text-[9px] text-indigo-600 font-mono mb-2">💡 Tips: Stat indicators use "Major Number : Supporting Label" syntax. (e.g., "$1.2M : Total sorted")</p>
                    )}
                    <div className="space-y-2">
                      {currentSlide.keyPoints.map((pt, pIdx) => (
                        <div key={pIdx} className="flex items-center gap-2">
                          <input 
                            id={`bullet-item-input-${pIdx}`}
                            type="text"
                            value={pt}
                            onChange={e => updateBulletPoints(pIdx, e.target.value)}
                            className="flex-grow px-3 py-2 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 focus:outline-none focus:border-indigo-500 shadow-sm"
                          />
                          <button 
                            id={`delete-bullet-btn-${pIdx}`}
                            onClick={() => removeBulletPoint(pIdx)}
                            className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all cursor-pointer bg-white border border-gray-150 rounded-lg"
                            title="Delete Bullet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Speaker Notes */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Speaker commentary notes</label>
                    <textarea 
                      id="slide-speaker-notes-input"
                      rows={3}
                      value={currentSlide.speakerNotes || ''}
                      placeholder="Commentary guidelines to show during slideshow presentation modes..."
                      onChange={e => updateSlideField('speakerNotes', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-700 focus:outline-none focus:border-indigo-500 transition-colors font-mono resize-none leading-relaxed shadow-sm"
                    />
                  </div>

                </div>

              </div>

              {/* AI REGENERATOR SECTION */}
              <div className="p-6 rounded-xl bg-indigo-50/50 border border-indigo-150 shadow-sm">
                <div className="flex items-center gap-2 border-b border-indigo-100 pb-3 mb-4">
                  <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 border border-indigo-150 shadow-sm">
                    <Wand2 className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-gray-850 text-gray-800">Smart Slide AI Optimizations</h4>
                    <p className="text-[10px] text-gray-450 text-gray-500 font-mono">Regenerate current slide elements using dedicated server-side Gemini prompts</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input 
                    id="regenerate-prompt-input"
                    type="text"
                    required
                    placeholder="e.g., 'rewrite in formal academic tone with citations' or 'emphasize revenue projections model'"
                    value={regenPrompt}
                    onChange={e => setRegenPrompt(e.target.value)}
                    className="flex-grow px-4 py-2.5 rounded-lg bg-white border border-[#ececeb] text-xs text-gray-800 placeholder-gray-450 focus:outline-none focus:border-indigo-500 transition-colors shadow-sm"
                  />
                  <button 
                    id="regenerate-submit-btn"
                    onClick={handleRegenerateSlide}
                    disabled={regenLoading}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50 shadow-sm shadow-indigo-100"
                  >
                    {regenLoading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
                    <span>Regenerate Slide</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="py-20 text-center text-gray-505 font-medium">
              No active slide discovered. Trigger Add Slide in sidebar.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
