export type SlideLayout = 
  | 'title-hero'
  | 'split-image-text'
  | '3-column-cards'
  | 'stat-callouts'
  | 'timeline-roadmap'
  | 'comparison-table'
  | 'quote-highlight'
  | 'bullet-checklist'
  | 'chart-data'
  | 'conclusion-cta';

export interface CardItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
  badge?: string;
  stat?: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface TimelineItem {
  id: string;
  phase: string;
  title: string;
  description: string;
  date?: string;
  status?: 'completed' | 'in-progress' | 'upcoming';
}

export interface ComparisonItem {
  id: string;
  feature: string;
  optionA: string;
  optionB: string;
  highlighted?: boolean;
}

export interface QuoteItem {
  text: string;
  author: string;
  role?: string;
  company?: string;
}

export interface ChartDataItem {
  label: string;
  value: number;
  category?: string;
}

export interface Slide {
  id: string;
  slideNumber: number;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  category?: string;
  bulletPoints?: string[];
  cards?: CardItem[];
  stats?: StatItem[];
  timeline?: TimelineItem[];
  comparison?: ComparisonItem[];
  quote?: QuoteItem;
  chartData?: ChartDataItem[];
  imageUrl?: string;
  imagePrompt?: string;
  speakerNotes?: string;
  accentColor?: string;
}

export interface PresentationTheme {
  id: string;
  name: string;
  description: string;
  mode: 'dark' | 'light';
  bgClass: string;
  cardBgClass: string;
  textPrimaryClass: string;
  textSecondaryClass: string;
  textMutedClass: string;
  accentGradientClass: string;
  accentBgClass: string;
  accentTextClass: string;
  borderClass: string;
  badgeClass: string;
  fontFamily: string;
  colors: {
    bg: string;
    card: string;
    text: string;
    accent: string;
    accentSecondary: string;
  };
}

export interface PresentationOptions {
  topic: string;
  additionalDetails?: string;
  slideCount: number;
  targetAudience: string;
  tone: 'Professional' | 'Startup Pitch' | 'Creative & Modern' | 'Educational' | 'Minimalist' | 'Tech & AI';
  language: 'Arabic' | 'English' | 'French' | 'Spanish' | 'German' | 'Auto-detect';
  themeId: string;
}

export interface PresentationDeck {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  themeId: string;
  createdAt: string;
  slides: Slide[];
}
