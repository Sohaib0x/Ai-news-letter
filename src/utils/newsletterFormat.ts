import type {NewsletterRecord} from '../types';

export function countWords(newsletter: NewsletterRecord): number {
  const parts = [
    newsletter.headline,
    newsletter.preheader,
    newsletter.introduction,
    ...newsletter.sections.flatMap((s) => [s.heading, s.body]),
    ...newsletter.keyTakeaways,
    newsletter.conclusion,
    newsletter.ctaHeading,
    newsletter.ctaBody,
    newsletter.ctaLabel,
  ];
  const text = parts.join(' ').trim();
  if (!text) return 0;
  return text.split(/\s+/).length;
}

export function estimateReadMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 210));
}

export function formatNewsletterAsText(
  newsletter: NewsletterRecord,
  senderName: string,
): string {
  const lines: string[] = [];

  lines.push(`${newsletter.headline}`);
  if (newsletter.preheader) {
    lines.push(`${newsletter.preheader}`);
  }
  lines.push('');
  lines.push(
    `From: ${senderName || 'Letterly Digest'} | Topic: ${newsletter.topic} | Tone: ${newsletter.tone}`,
  );
  lines.push('='.repeat(60));
  lines.push('');

  if (newsletter.introduction) {
    lines.push(newsletter.introduction.trim());
    lines.push('');
  }

  for (const section of newsletter.sections) {
    lines.push(section.heading.trim().toUpperCase());
    lines.push('-'.repeat(Math.min(48, Math.max(16, section.heading.trim().length))));
    lines.push(section.body.trim());
    lines.push('');
  }

  if (newsletter.keyTakeaways.length > 0) {
    lines.push('KEY TAKEAWAYS');
    lines.push('-------------');
    for (const takeaway of newsletter.keyTakeaways) {
      if (takeaway.trim()) {
        lines.push(`• ${takeaway.trim()}`);
      }
    }
    lines.push('');
  }

  if (newsletter.conclusion) {
    lines.push('CONCLUSION');
    lines.push('----------');
    lines.push(newsletter.conclusion.trim());
    lines.push('');
  }

  if (newsletter.ctaHeading || newsletter.ctaBody || newsletter.ctaLabel) {
    lines.push('='.repeat(60));
    if (newsletter.ctaHeading) lines.push(newsletter.ctaHeading.trim());
    if (newsletter.ctaBody) lines.push(newsletter.ctaBody.trim());
    if (newsletter.ctaLabel) lines.push(`[ ${newsletter.ctaLabel.trim()} ]`);
    lines.push('');
  }

  if (newsletter.disclaimer) {
    lines.push(`Note: ${newsletter.disclaimer.trim()}`);
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildTxtFilename(headline: string): string {
  const slug = headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || 'letterly-newsletter'}.txt`;
}

export function formatShortDate(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 'Today';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Today';
  }
}

export function createId(prefix = 'nl'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
