import {useMemo, useState} from 'react';
import {
  Copy,
  Download,
  Eye,
  FileText,
  PenSquare,
  Search,
  Trash2,
} from 'lucide-react';
import {type NewsletterRecord} from '../types';
import {
  countWords,
  estimateReadMinutes,
  formatShortDate,
} from '../utils/newsletterFormat';

type StatusFilter = 'all' | 'draft' | 'generated';

interface HistoryViewProps {
  newsletters: NewsletterRecord[];
  onOpenNewsletter: (item: NewsletterRecord, mode: 'editor' | 'preview') => void;
  onDeleteNewsletter: (id: string) => void;
  onCopyNewsletter: (item: NewsletterRecord) => void;
  onDownloadNewsletter: (item: NewsletterRecord) => void;
  onCreateNew: () => void;
}

export function HistoryView({
  newsletters,
  onOpenNewsletter,
  onDeleteNewsletter,
  onCopyNewsletter,
  onDownloadNewsletter,
  onCreateNew,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const topics = useMemo(() => {
    const unique = new Set<string>(newsletters.map((n) => n.topic));
    return ['all', ...Array.from(unique).sort()];
  }, [newsletters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...newsletters]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
        if (!q) return true;
        return (
          item.headline.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.audience.toLowerCase().includes(q) ||
          item.introduction.toLowerCase().includes(q)
        );
      });
  }, [newsletters, query, statusFilter, topicFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Newsletters
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse, edit, copy, export, or delete newsletters saved in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          <PenSquare className="h-4 w-4" />
          <span>New Newsletter</span>
        </button>
      </div>

      {/* Filters toolbar */}
      {newsletters.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by headline, topic, or audience..."
              aria-label="Search newsletters"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F141F] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter by status"
              className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1"
            >
              {(
                [
                  {id: 'all', label: 'All'},
                  {id: 'draft', label: 'Drafts'},
                  {id: 'generated', label: 'Generated'},
                ] as Array<{id: StatusFilter; label: string}>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#161B26] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {topics.length > 2 && (
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                aria-label="Filter by topic"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t === 'all' ? 'All topics' : t}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}

      {/* List / Empty State */}
      <section className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden">
        {newsletters.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300">
              <FileText className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Your library is empty
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Every newsletter you generate or save as a draft will appear here for easy editing and export.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              <PenSquare className="h-4 w-4" />
              <span>Generate Newsletter</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No matching newsletters found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your search or filter selections.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setTopicFilter('all');
              }}
              className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {filtered.map((item) => {
              const words = countWords(item);
              const readMins = estimateReadMinutes(words);
              const isConfirming = pendingDeleteId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => onOpenNewsletter(item, 'preview')}
                      className="text-left text-base font-semibold text-slate-900 dark:text-white hover:text-[#4C1D95] dark:hover:text-indigo-300 transition-colors truncate block max-w-full"
                    >
                      {item.headline}
                    </button>
                    {item.preheader && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.preheader}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.length}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {words} words ({readMins} min)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.status === 'draft'
                            ? 'text-[#4338CA] dark:text-blue-400 font-medium'
                            : 'text-emerald-700 dark:text-emerald-400 font-medium'
                        }
                      >
                        {item.status === 'draft' ? 'Draft' : 'Generated'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatShortDate(item.updatedAt)}</span>
                    </div>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-medium text-rose-700 dark:text-rose-300 mr-1">
                        Delete this newsletter?
                      </span>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNewsletter(item.id);
                          setPendingDeleteId(null);
                        }}
                        className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenNewsletter(item, 'preview')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenNewsletter(item, 'editor')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 px-3 py-1.5 text-xs font-medium text-[#4338CA] dark:text-indigo-200 transition-colors whitespace-nowrap"
                      >
                        <PenSquare className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyNewsletter(item)}
                        aria-label={`Copy ${item.headline}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadNewsletter(item)}
                        aria-label={`Download ${item.headline} as TXT`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(item.id)}
                        aria-label={`Delete ${item.headline}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
