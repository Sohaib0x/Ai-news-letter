export type NavView = 'dashboard' | 'generator' | 'editor' | 'history' | 'settings';

export type WritingTone =
  | 'Professional'
  | 'Friendly'
  | 'Educational'
  | 'Conversational'
  | 'Persuasive';

export type NewsletterLength = 'Short' | 'Medium' | 'Long';

export type NewsletterStatus = 'draft' | 'generated';

export type ThemeMode = 'light' | 'dark';

export type PreviewFontMode = 'serif' | 'sans';

export interface NewsletterSection {
  id: string;
  heading: string;
  body: string;
}

export interface NewsletterRecord {
  id: string;
  topic: string;
  requestedTitle: string;
  audience: string;
  tone: WritingTone;
  length: NewsletterLength;
  instructions: string;
  headline: string;
  preheader: string;
  introduction: string;
  sections: NewsletterSection[];
  keyTakeaways: string[];
  conclusion: string;
  ctaHeading: string;
  ctaBody: string;
  ctaLabel: string;
  disclaimer: string;
  status: NewsletterStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratorFormInput {
  topic: string;
  title: string;
  audience: string;
  tone: WritingTone;
  length: NewsletterLength;
  instructions: string;
}

export interface AppPreferences {
  displayName: string;
  senderName: string;
  defaultTone: WritingTone;
  defaultLength: NewsletterLength;
  theme: ThemeMode;
  showBannerInPreview: boolean;
  previewFont: PreviewFontMode;
}

export interface CoreTopicMeta {
  name: string;
  summary: string;
  sampleAudience: string;
  sampleTitle: string;
  imageUrl: string;
  imageAlt: string;
}

export const WRITING_TONES: WritingTone[] = [
  'Professional',
  'Friendly',
  'Educational',
  'Conversational',
  'Persuasive',
];

export const NEWSLETTER_LENGTHS: Array<{
  value: NewsletterLength;
  label: string;
  detail: string;
}> = [
  {value: 'Short', label: 'Short', detail: '350–450 words · 2 sections'},
  {value: 'Medium', label: 'Medium', detail: '550–700 words · 3 sections'},
  {value: 'Long', label: 'Long', detail: '850–1,100 words · 4–5 sections'},
];

export const CORE_TOPICS: CoreTopicMeta[] = [
  {
    name: 'Marketing',
    summary: 'Campaign strategy, brand storytelling, and practical growth lessons.',
    sampleAudience: 'Marketing leads, founders, and content strategists',
    sampleTitle: 'Why Quiet Authority Outperforms Loud Campaigns',
    imageUrl: '/src/assets/images/topic_marketing_banner_1798650742759.jpg',
    imageAlt: 'Minimalist folded paper stationery, brass pen, and indigo fabric on gray stone',
  },
  {
    name: 'Artificial Intelligence',
    summary: 'Clear breakdowns of applied AI workflows, tools, and evaluation.',
    sampleAudience: 'Product builders, operators, and curious professionals',
    sampleTitle: 'Practical AI Habits Saving Teams Five Hours a Week',
    imageUrl: '/src/assets/images/topic_ai_banner_1798650741954.jpg',
    imageAlt: 'Frosted glass prisms refracting soft deep purple and blue light',
  },
  {
    name: 'Technology',
    summary: 'Product engineering, infrastructure trends, and modern software craft.',
    sampleAudience: 'Engineers, technical leaders, and tech enthusiasts',
    sampleTitle: 'The Quiet Shift Toward Faster, Simpler Software',
    imageUrl: '/src/assets/images/topic_tech_banner_1798650743456.jpg',
    imageAlt: 'Overhead studio photo of brushed aluminum curve, glass lens, and metal ruler',
  },
  {
    name: 'Health Education',
    summary: 'Responsible, evidence-aware education on everyday wellbeing.',
    sampleAudience: 'Health-conscious readers and community wellness educators',
    sampleTitle: 'Understanding Sleep Consistency and Daily Energy',
    imageUrl: '/src/assets/images/topic_health_banner_1798650743527.jpg',
    imageAlt: 'Clear glass water carafe, eucalyptus branch, and ceramic bowl in soft sunlight',
  },
];

export const DEFAULT_PREFERENCES: AppPreferences = {
  displayName: 'Alex',
  senderName: 'Letterly Digest',
  defaultTone: 'Professional',
  defaultLength: 'Medium',
  theme: 'light',
  showBannerInPreview: true,
  previewFont: 'serif',
};

export function getTopicBanner(topic: string): CoreTopicMeta {
  const lower = topic.toLowerCase();
  if (lower.includes('health') || lower.includes('wellness') || lower.includes('medical') || lower.includes('nutrition')) {
    return CORE_TOPICS[3];
  }
  if (lower.includes('ai') || lower.includes('artificial intelligence') || lower.includes('machine learning')) {
    return CORE_TOPICS[1];
  }
  if (lower.includes('tech') || lower.includes('software') || lower.includes('engineering')) {
    return CORE_TOPICS[2];
  }
  return CORE_TOPICS[0];
}

export function isHealthEducationTopic(topic: string): boolean {
  const lower = topic.toLowerCase();
  return /\b(health|medical|clinical|wellness|nutrition|mental health|medicine|fitness|sleep|public health)\b/.test(
    lower,
  );
}
