import {useState} from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Loader2,
  Monitor,
  Plus,
  RefreshCw,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  getTopicBanner,
  type AppPreferences,
  type NewsletterRecord,
} from '../types';
import {
  countWords,
  createId,
  estimateReadMinutes,
  formatShortDate,
} from '../utils/newsletterFormat';
import {TopicImage} from './TopicImage';

type EditorPaneMode = 'split' | 'edit' | 'preview';

interface EditorPreviewViewProps {
  newsletter: NewsletterRecord;
  preferences: AppPreferences;
  initialMode: 'editor' | 'preview';
  isDirty: boolean;
  isRegenerating: boolean;
  onChange: (updated: NewsletterRecord) => void;
  onSaveDraft: (item: NewsletterRecord) => void;
  onRegenerate: (item: NewsletterRecord, note?: string) => void;
  onCopy: (item: NewsletterRecord) => void;
  onDownload: (item: NewsletterRecord) => void;
  onBack: () => void;
}

export function EditorPreviewView({
  newsletter,
  preferences,
  initialMode,
  isDirty,
  isRegenerating,
  onChange,
  onSaveDraft,
  onRegenerate,
  onCopy,
  onDownload,
  onBack,
}: EditorPreviewViewProps) {
  const [mode, setMode] = useState<EditorPaneMode>(
    initialMode === 'preview' ? 'preview' : 'split',
  );
  const [previewWidth, setPreviewWidth] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [showRegenBar, setShowRegenBar] = useState(false);
  const [regenNote, setRegenNote] = useState('');

  const words = countWords(newsletter);
  const readMins = estimateReadMinutes(words);
  const banner = getTopicBanner(newsletter.topic);

  const handleCopyClick = () => {
    onCopy(newsletter);
    setCopiedJustNow(true);
    window.setTimeout(() => setCopiedJustNow(false), 1800);
  };

  const updateField = <K extends keyof NewsletterRecord>(
    field: K,
    value: NewsletterRecord[K],
  ) => {
    onChange({
      ...newsletter,
      [field]: value,
    });
  };

  const updateSection = (id: string, field: 'heading' | 'body', value: string) => {
    updateField(
      'sections',
      newsletter.sections.map((section) =>
        section.id === id ? {...section, [field]: value} : section,
      ),
    );
  };

  const addSection = () => {
    updateField('sections', [
      ...newsletter.sections,
      {
        id: createId('sec'),
        heading: 'New Section',
        body: '',
      },
    ]);
  };

  const removeSection = (id: string) => {
    if (newsletter.sections.length <= 1) return;
    updateField(
      'sections',
      newsletter.sections.filter((section) => section.id !== id),
    );
  };

  const updateTakeaway = (index: number, value: string) => {
    const next = [...newsletter.keyTakeaways];
    next[index] = value;
    updateField('keyTakeaways', next);
  };

  const addTakeaway = () => {
    updateField('keyTakeaways', [...newsletter.keyTakeaways, '']);
  };

  const removeTakeaway = (index: number) => {
    updateField(
      'keyTakeaways',
      newsletter.keyTakeaways.filter((_, i) => i !== index),
    );
  };

  const triggerRegenerate = () => {
    const note = regenNote.trim();
    setShowRegenBar(false);
    setRegenNote('');
    onRegenerate(newsletter, note || undefined);
  };

  const previewBodyFont =
    preferences.previewFont === 'serif' ? 'font-serif' : 'font-sans';

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">{newsletter.topic}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{newsletter.tone}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums shrink-0">
                  {words} words
                </span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">
                  {isDirty
                    ? 'Unsaved edits'
                    : newsletter.status === 'draft'
                      ? 'Saved draft'
                      : 'Generated'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode segmented switch */}
            <div
              role="tablist"
              aria-label="Workspace view"
              className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1"
            >
              {(
                [
                  {id: 'split', label: 'Split'},
                  {id: 'edit', label: 'Edit'},
                  {id: 'preview', label: 'Preview'},
                ] as Array<{id: EditorPaneMode; label: string}>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => setMode(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    mode === tab.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#161B26] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowRegenBar((prev) => !prev)}
              disabled={isRegenerating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {isRegenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Regenerate</span>
            </button>

            <button
              type="button"
              onClick={handleCopyClick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {copiedJustNow ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedJustNow ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={() => onDownload(newsletter)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download TXT</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveDraft(newsletter)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Draft</span>
            </button>
          </div>
        </div>

        {/* Optional Regenerate refinement bar */}
        {showRegenBar && (
          <div className="flex flex-col gap-2.5 border-t border-slate-200/80 dark:border-slate-800 pt-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={regenNote}
              onChange={(e) => setRegenNote(e.target.value)}
              placeholder="Optional tweak (e.g., Make the intro punchier, add a practical example)"
              maxLength={400}
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F141F] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowRegenBar(false)}
                className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={triggerRegenerate}
                disabled={isRegenerating}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Generate New Version</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Panes */}
      {isRegenerating ? (
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] px-6 py-14 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#4C1D95] dark:text-indigo-400" />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            Regenerating a fresh edition with Gemini
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Crafting a new headline, angle, and takeaways while keeping your topic and audience.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 ${
            mode === 'split' ? 'xl:grid-cols-2 items-start' : ''
          }`}
        >
          {/* Editor Pane */}
          {(mode === 'split' || mode === 'edit') && (
            <section
              aria-label="Newsletter editor"
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] p-5 sm:p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Content Editor
                </h2>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                  {readMins} min read
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="edit-headline"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Headline
                  </label>
                  <input
                    id="edit-headline"
                    type="text"
                    value={newsletter.headline}
                    onChange={(e) => updateField('headline', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-base font-semibold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-preheader"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Inbox Preview Line (Preheader)
                  </label>
                  <input
                    id="edit-preheader"
                    type="text"
                    value={newsletter.preheader}
                    onChange={(e) => updateField('preheader', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-intro"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Introduction
                  </label>
                  <textarea
                    id="edit-intro"
                    rows={4}
                    value={newsletter.introduction}
                    onChange={(e) => updateField('introduction', e.target.value)}
                    className="w-full resize-y rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Content sections */}
              <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Main Content Sections
                  </h3>
                  <button
                    type="button"
                    onClick={addSection}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4338CA] hover:text-[#3730A3] dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add section</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {newsletter.sections.map((section, idx) => (
                    <div
                      key={section.id}
                      className="space-y-2 pb-5 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`sec-heading-${section.id}`}
                          className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums"
                        >
                          Section {idx + 1}
                        </label>
                        {newsletter.sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSection(section.id)}
                            aria-label={`Remove section ${idx + 1}`}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <input
                        id={`sec-heading-${section.id}`}
                        type="text"
                        value={section.heading}
                        onChange={(e) =>
                          updateSection(section.id, 'heading', e.target.value)
                        }
                        placeholder="Section heading"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <textarea
                        rows={5}
                        aria-label={`Section ${idx + 1} content`}
                        value={section.body}
                        onChange={(e) =>
                          updateSection(section.id, 'body', e.target.value)
                        }
                        placeholder="Section body text"
                        className="w-full resize-y rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Key takeaways */}
              <div className="space-y-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Key Takeaways
                  </h3>
                  <button
                    type="button"
                    onClick={addTakeaway}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4338CA] hover:text-[#3730A3] dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add takeaway</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {newsletter.keyTakeaways.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Key takeaway ${idx + 1}`}
                        value={item}
                        onChange={(e) => updateTakeaway(idx, e.target.value)}
                        className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => removeTakeaway(idx)}
                        aria-label={`Remove takeaway ${idx + 1}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conclusion & CTA */}
              <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div>
                  <label
                    htmlFor="edit-conclusion"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Conclusion
                  </label>
                  <textarea
                    id="edit-conclusion"
                    rows={3}
                    value={newsletter.conclusion}
                    onChange={(e) => updateField('conclusion', e.target.value)}
                    className="w-full resize-y rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-cta-heading"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                    >
                      Call to Action Heading
                    </label>
                    <input
                      id="edit-cta-heading"
                      type="text"
                      value={newsletter.ctaHeading}
                      onChange={(e) => updateField('ctaHeading', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-cta-label"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                    >
                      Button Label
                    </label>
                    <input
                      id="edit-cta-label"
                      type="text"
                      value={newsletter.ctaLabel}
                      onChange={(e) => updateField('ctaLabel', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-cta-body"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                  >
                    Call to Action Message
                  </label>
                  <input
                    id="edit-cta-body"
                    type="text"
                    value={newsletter.ctaBody}
                    onChange={(e) => updateField('ctaBody', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                {newsletter.disclaimer && (
                  <div>
                    <label
                      htmlFor="edit-disclaimer"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
                    >
                      Educational Disclaimer
                    </label>
                    <textarea
                      id="edit-disclaimer"
                      rows={2}
                      value={newsletter.disclaimer}
                      onChange={(e) => updateField('disclaimer', e.target.value)}
                      className="w-full resize-y rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Email Preview Pane */}
          {(mode === 'split' || mode === 'preview') && (
            <section
              aria-label="Email preview"
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0F141F] p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Email Preview
                </h2>
                <div className="flex items-center rounded-lg bg-white dark:bg-[#161B26] border border-slate-200/80 dark:border-slate-700 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewWidth('desktop')}
                    aria-label="Desktop email preview"
                    className={`rounded-md p-1.5 transition-colors ${
                      previewWidth === 'desktop'
                        ? 'bg-indigo-50 text-[#4338CA] dark:bg-indigo-950/70 dark:text-indigo-200'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewWidth('mobile')}
                    aria-label="Mobile email preview"
                    className={`rounded-md p-1.5 transition-colors ${
                      previewWidth === 'mobile'
                        ? 'bg-indigo-50 text-[#4338CA] dark:bg-indigo-950/70 dark:text-indigo-200'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Simulated email client frame */}
              <div
                className={`mx-auto transition-all duration-200 ${
                  previewWidth === 'mobile' ? 'max-w-[380px]' : 'max-w-[660px]'
                }`}
              >
                <article className="overflow-hidden rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#161B26] shadow-sm">
                  {/* Email envelope header */}
                  <div className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#121722] px-5 py-3.5 space-y-1 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {preferences.senderName || 'Letterly Digest'}
                      </p>
                      <span className="text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                        {formatShortDate(newsletter.updatedAt)}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 truncate">
                      Subject:{' '}
                      <span className="font-medium text-slate-900 dark:text-white">
                        {newsletter.headline || 'Untitled Newsletter'}
                      </span>
                    </p>
                    {newsletter.preheader && (
                      <p className="text-slate-400 dark:text-slate-500 truncate">
                        {newsletter.preheader}
                      </p>
                    )}
                  </div>

                  {/* Editorial banner */}
                  {preferences.showBannerInPreview && (
                    <div className="aspect-[16/7] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <TopicImage
                        src={banner.imageUrl}
                        alt={banner.imageAlt}
                        className="h-full w-full"
                      />
                    </div>
                  )}

                  {/* Newsletter body */}
                  <div className="px-6 py-8 sm:px-9 sm:py-9 space-y-7">
                    {/* Masthead */}
                    <header className="space-y-2.5 border-b border-slate-200/80 dark:border-slate-800 pb-6">
                      <p className="text-xs font-semibold text-[#4338CA] dark:text-blue-400">
                        {newsletter.topic}
                      </p>
                      <h1 className="text-2xl sm:text-[28px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white text-balance">
                        {newsletter.headline || 'Untitled Newsletter'}
                      </h1>
                      {newsletter.preheader && (
                        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                          {newsletter.preheader}
                        </p>
                      )}
                    </header>

                    {/* Intro */}
                    {newsletter.introduction && (
                      <div className={`space-y-3 text-[15px] leading-[1.7] text-slate-700 dark:text-slate-300 ${previewBodyFont}`}>
                        {newsletter.introduction.split(/\n{2,}/).map((para, i) => (
                          <p key={i}>{para.trim()}</p>
                        ))}
                      </div>
                    )}

                    {/* Main Sections */}
                    <div className="space-y-6">
                      {newsletter.sections.map((section) => (
                        <section key={section.id} className="space-y-2.5">
                          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                            {section.heading}
                          </h2>
                          <div
                            className={`space-y-3 text-[15px] leading-[1.7] text-slate-700 dark:text-slate-300 ${previewBodyFont}`}
                          >
                            {section.body
                              .split(/\n{2,}/)
                              .filter((p) => p.trim())
                              .map((para, pIdx) => (
                                <p key={pIdx}>{para.trim()}</p>
                              ))}
                          </div>
                        </section>
                      ))}
                    </div>

                    {/* Key Takeaways */}
                    {newsletter.keyTakeaways.filter((t) => t.trim()).length > 0 && (
                      <section className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 p-5 space-y-3">
                        <h3 className="text-sm font-bold text-[#4C1D95] dark:text-indigo-300">
                          Key Takeaways
                        </h3>
                        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {newsletter.keyTakeaways
                            .filter((t) => t.trim())
                            .map((takeaway, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="mt-2 h-1.5 w-1.5 rounded-full bg-[#4338CA] dark:bg-blue-400 shrink-0"
                                />
                                <span>{takeaway.trim()}</span>
                              </li>
                            ))}
                        </ul>
                      </section>
                    )}

                    {/* Conclusion */}
                    {newsletter.conclusion && (
                      <section className="space-y-2">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                          Final Thought
                        </h2>
                        <p
                          className={`text-[15px] leading-[1.7] text-slate-700 dark:text-slate-300 ${previewBodyFont}`}
                        >
                          {newsletter.conclusion}
                        </p>
                      </section>
                    )}

                    {/* Call to Action */}
                    {(newsletter.ctaHeading ||
                      newsletter.ctaBody ||
                      newsletter.ctaLabel) && (
                      <section className="rounded-xl bg-gradient-to-br from-[#4C1D95] to-[#3730A3] px-6 py-7 text-center text-white space-y-2.5">
                        {newsletter.ctaHeading && (
                          <h3 className="text-lg font-bold tracking-tight">
                            {newsletter.ctaHeading}
                          </h3>
                        )}
                        {newsletter.ctaBody && (
                          <p className="mx-auto max-w-md text-sm text-indigo-100/95 leading-relaxed">
                            {newsletter.ctaBody}
                          </p>
                        )}
                        {newsletter.ctaLabel && (
                          <div className="pt-2">
                            <span className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#4C1D95]">
                              {newsletter.ctaLabel}
                            </span>
                          </div>
                        )}
                      </section>
                    )}

                    {/* Disclaimer for health education */}
                    {newsletter.disclaimer && (
                      <p className="border-t border-slate-200/80 dark:border-slate-800 pt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {newsletter.disclaimer}
                      </p>
                    )}

                    {/* Quiet footer */}
                    <footer className="border-t border-slate-200/70 dark:border-slate-800 pt-5 text-center text-xs text-slate-400 dark:text-slate-500">
                      <p>
                        Sent by {preferences.senderName || 'Letterly Digest'} · Prepared with Letterly AI
                      </p>
                    </footer>
                  </div>
                </article>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
