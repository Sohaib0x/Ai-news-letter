import {useState} from 'react';
import {Moon, Sun, Trash2} from 'lucide-react';
import {
  NEWSLETTER_LENGTHS,
  WRITING_TONES,
  type AppPreferences,
  type NewsletterLength,
  type PreviewFontMode,
  type ThemeMode,
  type WritingTone,
} from '../types';

interface SettingsViewProps {
  preferences: AppPreferences;
  newsletterCount: number;
  onUpdatePreferences: (next: AppPreferences) => void;
  onClearAllData: () => void;
}

export function SettingsView({
  preferences,
  newsletterCount,
  onUpdatePreferences,
  onClearAllData,
}: SettingsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const update = <K extends keyof AppPreferences>(
    key: K,
    value: AppPreferences[K],
  ) => {
    onUpdatePreferences({
      ...preferences,
      [key]: value,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize interface preferences and generation defaults. Everything is stored locally in your browser with no account required.
        </p>
      </div>

      {/* Appearance & Preview */}
      <section className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] divide-y divide-slate-200/70 dark:divide-slate-800">
        <div className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Appearance
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Interface theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between light and dark workspace surfaces.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
              {(['light', 'dark'] as ThemeMode[]).map((mode) => {
                const active = preferences.theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => update('theme', mode)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-[#161B26] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {mode === 'light' ? (
                      <Sun className="h-3.5 w-3.5" />
                    ) : (
                      <Moon className="h-3.5 w-3.5" />
                    )}
                    <span>{mode}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Email preview typography
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose editorial serif or clean sans-serif for newsletter body copy.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
              {(
                [
                  {id: 'serif', label: 'Editorial Serif'},
                  {id: 'sans', label: 'Modern Sans'},
                ] as Array<{id: PreviewFontMode; label: string}>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('previewFont', opt.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    preferences.previewFont === opt.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#161B26] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Show topic masthead image
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Display the editorial header photograph inside the Email Preview.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.showBannerInPreview}
              aria-label="Toggle topic masthead image in email preview"
              onClick={() =>
                update('showBannerInPreview', !preferences.showBannerInPreview)
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                preferences.showBannerInPreview
                  ? 'bg-[#4C1D95] dark:bg-indigo-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  preferences.showBannerInPreview ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Defaults */}
        <div className="p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Newsletter Defaults
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="pref-display-name"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Greeting Name
              </label>
              <input
                id="pref-display-name"
                type="text"
                maxLength={40}
                value={preferences.displayName}
                onChange={(e) => update('displayName', e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pref-sender-name"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Default Sender / Publication Name
              </label>
              <input
                id="pref-sender-name"
                type="text"
                maxLength={60}
                value={preferences.senderName}
                onChange={(e) => update('senderName', e.target.value)}
                placeholder="Letterly Digest"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pref-default-tone"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Default Writing Tone
              </label>
              <select
                id="pref-default-tone"
                value={preferences.defaultTone}
                onChange={(e) =>
                  update('defaultTone', e.target.value as WritingTone)
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {WRITING_TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pref-default-length"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Default Length
              </label>
              <select
                id="pref-default-length"
                value={preferences.defaultLength}
                onChange={(e) =>
                  update('defaultLength', e.target.value as NewsletterLength)
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {NEWSLETTER_LENGTHS.map((len) => (
                  <option key={len.value} value={len.value}>
                    {len.label} ({len.detail})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Local Storage */}
        <div className="p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Local Browser Data
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Letterly AI saves drafts and history only inside your browser&apos;s local storage. Currently storing{' '}
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {newsletterCount}
            </span>{' '}
            saved {newsletterCount === 1 ? 'newsletter' : 'newsletters'}.
          </p>

          {confirmClear ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                Remove all saved newsletters and reset counters?
              </span>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                Confirm Clear
              </button>
            </div>
          ) : (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900/70 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Saved Newsletters</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
