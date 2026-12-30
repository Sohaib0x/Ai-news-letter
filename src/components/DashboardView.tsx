import {ArrowRight, FileEdit, PenSquare} from 'lucide-react';
import {
  CORE_TOPICS,
  type CoreTopicMeta,
  type NewsletterRecord,
} from '../types';
import {
  countWords,
  estimateReadMinutes,
  formatShortDate,
} from '../utils/newsletterFormat';
import {TopicImage} from './TopicImage';

interface DashboardViewProps {
  displayName: string;
  newsletters: NewsletterRecord[];
  totalGenerated: number;
  onQuickGenerate: (topicMeta?: CoreTopicMeta) => void;
  onOpenNewsletter: (item: NewsletterRecord, initialMode: 'editor' | 'preview') => void;
  onViewAllHistory: () => void;
}

export function DashboardView({
  displayName,
  newsletters,
  totalGenerated,
  onQuickGenerate,
  onOpenNewsletter,
  onViewAllHistory,
}: DashboardViewProps) {
  const savedDraftsCount = newsletters.filter((n) => n.status === 'draft').length;
  const totalWords = newsletters.reduce((sum, item) => sum + countWords(item), 0);
  const recentItems = [...newsletters]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const greetingName = displayName.trim() || 'there';

  return (
    <div className="space-y-8">
      {/* Welcome header block */}
      <section className="flex flex-col gap-5 rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 px-6 py-7 sm:px-8 sm:py-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Welcome back, {greetingName}
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            Turn a topic and audience into a structured, ready-to-send newsletter with Gemini. Edit every section, preview the inbox layout, and save drafts locally.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onQuickGenerate()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#161B26]"
          >
            <PenSquare className="h-4 w-4 shrink-0" />
            <span>Quick Generate Newsletter</span>
          </button>
        </div>
      </section>

      {/* Metrics row (real client-side numbers only) */}
      <section aria-label="Workspace overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 px-6 py-5">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Newsletters Generated
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {totalGenerated}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
            Created with Gemini Flash
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 px-6 py-5">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Saved Drafts
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {savedDraftsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
            {newsletters.length} total saved in library
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 px-6 py-5">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Words in Library
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {totalWords.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
            Across active drafts and editions
          </p>
        </div>
      </section>

      {/* Topic starters */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Start from a topic
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose one of the four core tracks to pre-fill the generator with suggested context.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CORE_TOPICS.map((topic) => (
            <button
              key={topic.name}
              type="button"
              onClick={() => onQuickGenerate(topic)}
              className="group flex flex-col overflow-hidden rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 text-left transition-all hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <TopicImage
                  src={topic.imageUrl}
                  alt={topic.imageAlt}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-[#4C1D95] dark:group-hover:text-indigo-300 transition-colors">
                  {topic.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {topic.summary}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#4338CA] dark:text-blue-400">
                  <span>Use template</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Recent newsletter activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pick up where you left off or review your latest generated editions.
            </p>
          </div>
          {newsletters.length > 0 && (
            <button
              type="button"
              onClick={onViewAllHistory}
              className="text-sm font-medium text-[#4338CA] hover:text-[#3730A3] dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0 transition-colors"
            >
              View all
            </button>
          )}
        </div>

        {recentItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300">
              <FileEdit className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              No newsletters yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Generate your first edition with Gemini to populate your history, edit content inline, and export clean plain text.
            </p>
            <button
              type="button"
              onClick={() => onQuickGenerate()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              <PenSquare className="h-4 w-4" />
              <span>Generate First Newsletter</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {recentItems.map((item) => {
              const words = countWords(item);
              const readMins = estimateReadMinutes(words);
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenNewsletter(item, 'preview')}
                      className="text-left text-[15px] font-semibold text-slate-900 dark:text-white hover:text-[#4C1D95] dark:hover:text-indigo-300 transition-colors truncate block max-w-full"
                    >
                      {item.headline}
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {words} words ({readMins} min read)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.status === 'draft' ? 'Saved draft' : 'Generated'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatShortDate(item.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenNewsletter(item, 'preview')}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenNewsletter(item, 'editor')}
                      className="rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 px-3 py-1.5 text-xs font-medium text-[#4338CA] dark:text-indigo-200 transition-colors whitespace-nowrap"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
