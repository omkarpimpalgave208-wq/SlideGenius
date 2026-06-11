/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: 'free' | 'pro';
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodEnd: string;
  presentationsThisMonth: number;
  monthlyLimit: number;
}

export type PresentationType = 
  | 'Seminar' 
  | 'Assignment' 
  | 'Startup Pitch' 
  | 'Business Proposal' 
  | 'Marketing Plan' 
  | 'Research Report'
  | 'Investor Deck'
  | 'Sales Deck'
  | 'General';

export interface PresentationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Student' | 'Startup' | 'Professional' | '学术';
  theme: {
    bgColor: string;
    textColor: string;
    accentColor: string;
    fontFamily: string;
    gradient?: string;
  };
  sampleSlides: Array<{
    title: string;
    layout: string;
    content: string;
    keyPoints: string[];
  }>;
}

export interface Slide {
  id: string;
  presentationId: string;
  orderIndex: number;
  title: string;
  layout: 'title' | 'bullet' | 'twocol' | 'metrics' | 'problem_solution' | 'team' | 'roadmap' | 'conclusion' | 'quote' | 'grid';
  content: string;
  keyPoints: string[];
  speakerNotes: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
}

export interface Presentation {
  id: string;
  userId: string;
  title: string;
  topic: string;
  audience: string;
  type: PresentationType;
  language: string;
  templateId: string;
  slidesCount: number;
  createdAt: string;
  updatedAt: string;
  slides?: Slide[];
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string; // e.g., 'generate', 'edit', 'export_pptx', 'export_pdf'
  details: string;
  createdAt: string;
}

export interface GenerateRequest {
  topic: string;
  audience: string;
  type: PresentationType;
  slidesCount: number;
  language: string;
  templateId: string;
}
