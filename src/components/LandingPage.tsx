/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, Play, BookOpen, User, HelpCircle, Mail, MessageSquare, Terminal, ChevronDown, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onStart, onLogin }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const features = [
    {
      title: 'AI Structured Slides',
      description: 'SlideGenius structures your entire story from a single prompt, matching standard professional flows.',
      icon: Sparkles
    },
    {
      title: 'Editable PowerPoint Export',
      description: 'Generates real PPTX format with fully editable texts, text colors, and shapes rather than static images.',
      icon: Terminal
    },
    {
      title: 'Specialist Workflows',
      description: 'Dedicated modes for venture pitch decks, business proposals, academic slides, other custom models.',
      icon: BookOpen
    },
    {
      title: 'Premium Design Themes',
      description: 'Optimized spacing, matching typography pairings, and clean palettes representing current design styles.',
      icon: CheckCircle
    }
  ];

  const pricingPlans = [
    {
      name: 'Free Starter',
      price: '$0',
      description: 'Perfect for students and casual creators.',
      features: [
        '5 presentations / month',
        'Standard structured templates',
        'Fully editable PPTX exports',
        'Standard PDF exports',
        'Support for basic languages'
      ],
      cta: 'Start Free Now',
      pro: false
    },
    {
      name: 'Unlimited Pro',
      price: '$19',
      period: '/month',
      description: 'Designed for professionals and executives.',
      features: [
        'Pure Unlimited slide generation',
        'All premium designer templates',
        'Priority high-accuracy AI modeling',
        'Dedicated Startup pitch generator',
        'First-look release features access',
        'Round-the-clock priority assistance'
      ],
      cta: 'Go Unlimited Pro',
      pro: true
    }
  ];

  const faqs = [
    {
      question: 'Are the exported PowerPoint files fully editable?',
      answer: 'Yes! Unlike legacy screen-capture tools, SlideGenius exports real, native, vector PPTX presentations. You can modify every line of text, resize containers, change slide color schemes, and reorder elements directly inside Microsoft PowerPoint, Google Slides, or Apple Keynote.'
    },
    {
      question: 'How does the bibliography references feature work in student mode?',
      answer: 'Our educational generator enforces a strict bibliography compliance protocol. The AI references real academic research papers and standard literature relevant to your topic rather than synthesizing fictitious citations.'
    },
    {
      question: 'How do you handle presentation themes and branding?',
      answer: 'We provide unique palette and typography templates out-of-the-box (e.g., Space Grotesk for Tech Startups, Georgia for Academic Papers, and Outfit for Marketing Sprints). You can adjust background colors, headers, and accents dynamically inside the visual slide editor before triggers export.'
    },
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Absolutely. There are no contracts, and you can cancel or switch tiers directly from the Account screen with a single click. There are no hidden setup fees.'
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setContactSubmitted(true);
      setTimeout(() => {
        setContactSubmitted(false);
        setContactForm({ name: '', email: '', message: '' });
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
      
      {/* Subtle ambient blur accents for clean minimalism */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-100/40 rounded-full pointer-events-none blur-[140px] -z-10" />
      <div className="absolute top-[800px] right-0 w-[400px] h-[400px] bg-indigo-50/60 rounded-full pointer-events-none blur-[120px] -z-10" />

      {/* Header / Nav */}
      <header className="relative max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-[#ececeb] z-10 bg-white/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm shadow-indigo-100">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-gray-800">SlideGenius</span>
            <span className="text-xs ml-1.5 text-indigo-600 font-semibold uppercase tracking-wider">AI</span>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <button 
            id="nav-login-btn"
            onClick={onLogin} 
            className="text-gray-500 hover:text-indigo-600 transition-colors text-sm font-medium"
          >
            Sign In
          </button>
          <button 
            id="nav-get-started-btn"
            onClick={onStart} 
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-100 active:scale-95 cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 max-w-5xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>New: Core Slide Re-generation Engine Live</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.12] mb-6">
          Create Professional Presentations <br />
          <span className="text-indigo-600">in Minutes with AI</span>
        </h1>
        <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          Generate presentations, pitch decks, seminar slides, and project reports instantly. Receive native editable slides you can export directly to PPTX and PDF.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-14">
          <button 
            id="hero-start-btn"
            onClick={onStart} 
            className="w-full sm:w-auto px-7 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95 group cursor-pointer"
          >
            Start Free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <a 
            href="#how-it-works" 
            className="w-full sm:w-auto px-7 py-3 rounded-lg bg-white border border-[#ececeb] hover:bg-gray-50 text-gray-600 font-medium text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            How It Works
          </a>
        </div>

        {/* Dashboard Preview mockup container */}
        <div className="relative border border-[#ececeb] bg-white rounded-xl p-4 shadow-md overflow-hidden max-w-4xl mx-auto">
          <div className="absolute top-0 left-0 right-0 h-11 bg-gray-50 border-b border-[#ececeb] flex items-center px-4 gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
            <div className="h-6 w-80 bg-gray-100 rounded-md mx-auto text-[10px] text-gray-400 flex items-center justify-center font-mono">
              app.slidegeniusai.io/dashboard
            </div>
            <div className="w-5" />
          </div>
          <div className="pt-10 px-4 pb-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="p-4 bg-gray-50 border border-[#ececeb] rounded-lg">
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-wide">AI PIPELINE ENGINE</span>
                <div className="text-indigo-600 font-bold text-base mt-0.5">Multi-Layout Matrix</div>
              </div>
              <div className="p-4 bg-gray-50 border border-[#ececeb] rounded-lg">
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-wide">PPTX COMPILE SUITE</span>
                <div className="text-orange-600 font-bold text-base mt-0.5">Fully Editable Output</div>
              </div>
              <div className="p-4 bg-gray-50 border border-[#ececeb] rounded-lg">
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-wide">STRIPE INTEGRATION</span>
                <div className="text-emerald-600 font-bold text-base mt-0.5">Production Standard Ready</div>
              </div>
            </div>
            {/* Visual representation of a created slide */}
            <div className="p-6 bg-[#f8f9fb] border border-[#ececeb] rounded-lg">
              <div className="text-indigo-600 uppercase tracking-widest font-mono text-[10px] font-bold mb-1.5">PROBLEM RESOLUTION</div>
              <div className="text-gray-800 text-lg font-bold mb-3">Manual Deck Creation Takes Too Much Value</div>
              <div className="text-gray-500 text-xs leading-relaxed mb-5">
                Engineers, students, and salespeople wasting up to 10 hours preparing weekly decks. SlideGenius replaces hours of slide drafting with clean structured designs compiling slides in seconds.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="p-2 border border-indigo-100 bg-indigo-50/50 rounded text-xs text-indigo-700 font-medium">✔ Native bullet arrays</div>
                <div className="p-2 border border-indigo-100 bg-indigo-50/50 rounded text-xs text-indigo-700 font-medium">✔ Fully scalable vector containers</div>
                <div className="p-2 border border-indigo-100 bg-indigo-50/50 rounded text-xs text-indigo-700 font-medium">✔ Export as true editable PPTX</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-16 bg-gray-50 border-y border-[#ececeb]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-3 tracking-tight text-gray-800">Engineered for Fast Delivery</h2>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Real functional capabilities designed to give founders, professionals, and academic students the ultimate leverage.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feat, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-white border border-[#ececeb] hover:border-indigo-300 transition-all flex gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                  <feat.icon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-800 mb-1.5">{feat.title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{feat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold mb-3 text-gray-800 tracking-tight">Simple 4-Step Slide Workflow</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Get from a rough mental draft to a finalized, high-fidelity standalone presentation deck with clicks.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Enter Topic', desc: 'Provide your core ideas, presentation type, audience, slide counts, and localized language preferences.' },
            { step: '02', title: 'AI Generates slides', desc: 'Secure server-side LLMs compile dynamic layouts, matching structured keys, lists, and speaker commentary.' },
            { step: '03', title: 'Edit details', desc: 'Refine titles, rewrite outlines, re-order indexes, or trigger AI slide regeneration in the workspace.' },
            { step: '04', title: 'Export format', desc: 'Download native vector editable PPTX files or printable PDF copies with matched dimensions instantly.' }
          ].map((item, idx) => (
            <div key={idx} className="relative p-5 rounded-xl bg-white border border-[#ececeb]">
              <span className="font-mono text-2xl font-black text-indigo-600/20 absolute top-4 right-5">{item.step}</span>
              <h3 className="font-bold text-base text-gray-800 mt-3 mb-1">{item.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="px-6 py-16 bg-gray-50 border-t border-[#ececeb]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-3 tracking-tight text-gray-800">Pricing Suited for Everyone</h2>
            <p className="text-gray-500 text-sm">
              Transparent, flat rates. No automated fake price multipliers or artificial scarcity counters.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {pricingPlans.map((plan, idx) => (
              <div 
                key={idx} 
                className={`p-7 rounded-xl relative flex flex-col justify-between ${
                  plan.pro 
                  ? 'bg-white border-2 border-indigo-600 shadow-md shadow-indigo-100' 
                  : 'bg-white border border-[#ececeb] shadow-sm'
                }`}
              >
                {plan.pro && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-bold uppercase py-0.5 px-2.5 rounded-full tracking-wider">
                    MOST POPULAR
                  </span>
                )}
                <div>
                  <h3 className="font-bold text-lg text-gray-800 mb-1.5">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-3xl font-black text-gray-950">{plan.price}</span>
                    {plan.period && <span className="text-gray-400 text-xs">{plan.period}</span>}
                  </div>
                  <p className="text-gray-500 text-xs mb-5">{plan.description}</p>
                  <ul className="space-y-2 border-t border-gray-100 pt-4 mb-6 text-xs text-gray-600">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button 
                  id={`pricing-cta-${idx}`}
                  onClick={onStart} 
                  className={`w-full py-2.5 rounded-lg font-bold text-xs tracking-wide transition-all active:scale-95 cursor-pointer ${
                    plan.pro 
                    ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 shadow-indigo-100' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-6 py-16 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-8 tracking-tight text-center text-gray-850">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="border border-[#ececeb] rounded-xl bg-white overflow-hidden transition-all shadow-sm"
            >
              <button 
                id={`faq-toggle-${idx}`}
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-xs md:text-sm hover:bg-gray-50 transition-colors text-gray-800"
              >
                <span>{faq.question}</span>
                <ChevronDown className={`w-4 h-4 text-gray-450 transition-transform duration-200 ${activeFaq === idx ? 'rotate-180 text-indigo-650' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-5 pb-4 pt-1 text-gray-500 text-xs leading-relaxed border-t border-gray-100">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="px-6 py-16 bg-gray-50 border-t border-[#ececeb]">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold mb-2 text-gray-800">Contact Our Team</h2>
            <p className="text-gray-500 text-xs leading-relaxed">
              Questions regarding billing or custom enterprise models? Drop us a line. We reply within 12 hours.
            </p>
          </div>
          {contactSubmitted ? (
            <div className="p-5 rounded-lg bg-[#f0f9ff] border border-blue-100 text-center text-blue-800">
              <CheckCircle className="w-8 h-8 mx-auto text-indigo-600 mb-2" />
              <h3 className="font-bold text-sm mb-0.5">Message Dispatched!</h3>
              <p className="text-xs">Your inquiry was received. An advisor will reach out shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-500 mb-1 uppercase tracking-wider">FULL NAME</label>
                <input 
                  id="contact-name"
                  type="text" 
                  required
                  placeholder="Omkar Pimpalgave" 
                  value={contactForm.name}
                  onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#ececeb] rounded-lg text-gray-900 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-gray-500 mb-1 uppercase tracking-wider">EMAIL ADDRESS</label>
                <input 
                  id="contact-email"
                  type="email" 
                  required
                  placeholder="omkarpimpalgave208@gmail.com" 
                  value={contactForm.email}
                  onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#ececeb] rounded-lg text-gray-900 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-gray-500 mb-1 uppercase tracking-wider">ENQUIRY DETAILS</label>
                <textarea 
                  id="contact-message"
                  required
                  rows={4}
                  placeholder="A short description of what you are looking to solve..." 
                  value={contactForm.message}
                  onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#ececeb] rounded-lg text-gray-900 text-xs focus:outline-none focus:border-indigo-500 transition-all resize-none"
                />
              </div>
              <button 
                id="contact-submit-btn"
                type="submit" 
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-bold text-xs tracking-wide text-white transition-all active:scale-95 cursor-pointer shadow-sm shadow-indigo-100"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-10 text-center text-xs text-gray-500 border-t border-[#ececeb] bg-white">
        <p className="mb-1.5">© 2026 SlideGenius AI Inc. Built for students, founders, and professionals.</p>
        <p className="font-mono text-[9px] text-gray-400">Development Environment active on Port 3000</p>
      </footer>
    </div>
  );
}
