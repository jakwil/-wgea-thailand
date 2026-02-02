
export interface WGEARecord {
  id: string;
  date: string;
  department: string;
  description: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  category: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  details: string;
  galleryUrl?: string;
  docLink?: string;
}

export interface DocumentItem {
  id: number | string;
  title: string;
  type: string;
  size: string;
  date: string;
  category: string;
  url?: string;
}

export interface CalendarEvent {
  id: string;
  day: number;
  month: number; // 0-11
  year: number;
  title: string;
  location: string;
  time: string;
  type: 'start' | 'visit' | 'deadline' | 'meeting';
  featured?: boolean;
  link?: string;
}

export interface ChatLogItem {
  id: string;
  timestamp: string;
  sender: 'user' | 'ai';
  message: string;
  evidenceUrl?: string;
}

export interface FocusAreaItem {
  id: number | string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  stats: string;
  image: string;
  type: string;
  link?: string;
  imagePosition?: string;
}

export type Language = 'TH' | 'EN';
export type AiMode = 'visual' | 'anomaly' | 'assistant' | 'general';

export interface Translations {
  title: string;
  subtitle: string;
  navHome: string;
  navFocusAreas: string;
  navDocs: string;
  navCalendar: string;
  navData: string;
  navChat: string;
  addRecord: string;
  editRecord: string;
  publish: string;
  delete: string;
  save: string;
  cancel: string;
  chatPlaceholder: string;
  chatWelcome: string;
  chatWelcomeVisual: string;
  chatWelcomeAnomaly: string;
  chatWelcomeAssistant: string;
  micHint: string;
  deptLabel: string;
  descLabel: string;
  amountLabel: string;
  statusLabel: string;
  categoryLabel: string;
  successPublish: string;
  addHighlight: string;
  highlightTitle: string;
  highlightDesc: string;
  highlightImage: string;
  highlightDetails: string;
  highlightGallery: string;
  viewGallery: string;
  dataTab: string;
  gasUrlLabel: string;
  gasUrlPlaceholder: string;
  syncNow: string;
  syncSuccess: string;
  syncError: string;
  aiScanBtn: string;
  aiScanTitle: string;
  docTitle: string;
  docSubtitle: string;
  calTitle: string;
  addDoc: string;
  docName: string;
  docType: string;
  docCategory: string;
  addEvent: string;
  eventTitle: string;
  eventLocation: string;
  eventTime: string;
  eventType: string;
  aiSystemActive: string;
  aiPowered: string;
  aiCapTitle: string;
  aiCapDesc: string;
  aiCap1Title: string;
  aiCap1Desc: string;
  aiCap2Title: string;
  aiCap2Desc: string;
  aiCap3Title: string;
  aiCap3Desc: string;
  navAiAudit: string;
  aiCap4Title: string;
  aiCap4Desc: string;
  surveyTitle: string;
  surveySearchPlaceholder: string;
  surveyStartDraw: string;
  surveyClear: string;
  surveyExport: string;
  surveyArea: string;
  surveyPoints: string;
  surveyUnitRai: string;
  surveyUnitSqM: string;
  surveyUnitHectare: string;
  backToAi: string;
  trainingDocLabel: string;
}