import {useCallback, useEffect, useState} from 'react';
import {Menu} from 'lucide-react';
import {DashboardView} from './components/DashboardView';
import {EditorPreviewView} from './components/EditorPreviewView';
import {GeneratorView} from './components/GeneratorView';
import {HistoryView} from './components/HistoryView';
import {SettingsView} from './components/SettingsView';
import {Sidebar} from './components/Sidebar';
import {Toast, type ToastKind, type ToastMessage} from './components/Toast';
import {
  type AppPreferences,
  type CoreTopicMeta,
  type GeneratorFormInput,
  type NavView,
  type NewsletterRecord,
} from './types';
import {
  buildTxtFilename,
  createId,
  downloadTextFile,
  formatNewsletterAsText,
} from './utils/newsletterFormat';
import {
  clearWorkspaceData,
  loadGeneratedCount,
  loadNewsletters,
  loadPreferences,
  saveGeneratedCount,
  saveNewsletters,
  savePreferences,
} from './utils/storage';

interface GeneratedApiResponse {
  newsletter?: {
    headline: string;
    preheader: string;
    introduction: string;
    sections: Array<{heading: string; body: string}>;
    keyTakeaways: string[];
    conclusion: string;
    ctaHeading: string;
    ctaBody: string;
    ctaLabel: string;
    disclaimer: string;
  };
  error?: string;
}

const VIEW_LABELS: Record<NavView, string> = {
  dashboard: 'Dashboard',
  generator: 'Generate Newsletter',
  editor: 'Editor & Preview',
  history: 'My Newsletters',
  settings: 'Settings',
};

export default function App() {
  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    loadPreferences(),
  );
  const [newsletters, setNewsletters] = useState<NewsletterRecord[]>(() =>
    loadNewsletters(),
  );
  const [totalGenerated, setTotalGenerated] = useState<number>(() =>
    loadGeneratedCount(),
  );

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [previousView, setPreviousView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [generatorInput, setGeneratorInput] = useState<GeneratorFormInput>(() => {
    const initial = loadPreferences();
    return {
      topic: 'Marketing',
      title: '',
      audience: '',
      tone: initial.defaultTone,
      length: initial.defaultLength,
      instructions: '',
    };
  });

  const [activeNewsletter, setActiveNewsletter] =
    useState<NewsletterRecord | null>(null);
  const [editorInitialMode, setEditorInitialMode] = useState<'editor' | 'preview'>(
    'editor',
  );
  const [isDirty, setIsDirty] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((kind: ToastKind, text: string) => {
    setToast({id: createId('toast'), kind, text});
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Sync Tailwind v4 class-based dark mode
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveNewsletters(newsletters);
  }, [newsletters]);

  useEffect(() => {
    saveGeneratedCount(totalGenerated);
  }, [totalGenerated]);

  const navigate = (view: NavView) => {
    if (view === 'generator') {
      setGeneratorError(null);
    }
    if (activeView !== view) {
      setPreviousView(activeView === 'editor' ? 'history' : activeView);
      setActiveView(view);
    }
  };

  const handleQuickGenerate = (topicMeta?: CoreTopicMeta) => {
    setGeneratorInput({
      topic: topicMeta ? topicMeta.name : 'Marketing',
      title: topicMeta ? topicMeta.sampleTitle : '',
      audience: topicMeta ? topicMeta.sampleAudience : '',
      tone: preferences.defaultTone,
      length: preferences.defaultLength,
      instructions: '',
    });
    setGeneratorError(null);
    navigate('generator');
  };

  const requestGeminiNewsletter = async (
    payload: Record<string, string | undefined>,
  ): Promise<NonNullable<GeneratedApiResponse['newsletter']>> => {
    const response = await fetch('/api/generate-newsletter', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as GeneratedApiResponse;

    if (!response.ok || !data.newsletter) {
      throw new Error(
        data.error || 'Could not generate the newsletter. Please try again.',
      );
    }

    return data.newsletter;
  };

  const handleGenerate = async (input: GeneratorFormInput) => {
    setIsGenerating(true);
    setGeneratorError(null);
    setGeneratorInput(input);

    try {
      const generated = await requestGeminiNewsletter({
        topic: input.topic,
        title: input.title,
        audience: input.audience,
        tone: input.tone,
        length: input.length,
        instructions: input.instructions,
      });

      const now = new Date().toISOString();
      const record: NewsletterRecord = {
        id: createId('nl'),
        topic: input.topic,
        requestedTitle: input.title,
        audience: input.audience,
        tone: input.tone,
        length: input.length,
        instructions: input.instructions,
        headline: generated.headline,
        preheader: generated.preheader,
        introduction: generated.introduction,
        sections: generated.sections.map((s) => ({
          id: createId('sec'),
          heading: s.heading,
          body: s.body,
        })),
        keyTakeaways: generated.keyTakeaways,
        conclusion: generated.conclusion,
        ctaHeading: generated.ctaHeading,
        ctaBody: generated.ctaBody,
        ctaLabel: generated.ctaLabel,
        disclaimer: generated.disclaimer,
        status: 'generated',
        createdAt: now,
        updatedAt: now,
      };

      setNewsletters((prev) => [record, ...prev]);
      setTotalGenerated((prev) => prev + 1);
      setActiveNewsletter(record);
      setEditorInitialMode('editor');
      setIsDirty(false);
      setPreviousView('generator');
      setActiveView('editor');
      showToast('success', 'Newsletter generated with Gemini Flash.');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to generate newsletter. Please try again.';
      setGeneratorError(message);
      showToast('error', message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async (
    current: NewsletterRecord,
    regenerationNote?: string,
  ) => {
    setIsRegenerating(true);
    try {
      const generated = await requestGeminiNewsletter({
        topic: current.topic,
        title: current.requestedTitle || current.headline,
        audience: current.audience,
        tone: current.tone,
        length: current.length,
        instructions: current.instructions,
        previousHeadline: current.headline,
        regenerationNote,
      });

      const updated: NewsletterRecord = {
        ...current,
        headline: generated.headline,
        preheader: generated.preheader,
        introduction: generated.introduction,
        sections: generated.sections.map((s) => ({
          id: createId('sec'),
          heading: s.heading,
          body: s.body,
        })),
        keyTakeaways: generated.keyTakeaways,
        conclusion: generated.conclusion,
        ctaHeading: generated.ctaHeading,
        ctaBody: generated.ctaBody,
        ctaLabel: generated.ctaLabel,
        disclaimer: generated.disclaimer,
        updatedAt: new Date().toISOString(),
      };

      setActiveNewsletter(updated);
      setNewsletters((prev) => {
        const exists = prev.some((n) => n.id === updated.id);
        return exists
          ? prev.map((n) => (n.id === updated.id ? updated : n))
          : [updated, ...prev];
      });
      setTotalGenerated((prev) => prev + 1);
      setIsDirty(false);
      showToast('success', 'Generated a fresh version of your newsletter.');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to regenerate right now. Please try again.';
      showToast('error', message);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleOpenNewsletter = (
    item: NewsletterRecord,
    mode: 'editor' | 'preview',
  ) => {
    setActiveNewsletter(item);
    setEditorInitialMode(mode);
    setIsDirty(false);
    setPreviousView(activeView);
    setActiveView('editor');
  };

  const handleEditorChange = (updated: NewsletterRecord) => {
    setActiveNewsletter(updated);
    setIsDirty(true);
  };

  const handleSaveDraft = (item: NewsletterRecord) => {
    const saved: NewsletterRecord = {
      ...item,
      status: 'draft',
      updatedAt: new Date().toISOString(),
    };
    setActiveNewsletter(saved);
    setNewsletters((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      return exists
        ? prev.map((n) => (n.id === saved.id ? saved : n))
        : [saved, ...prev];
    });
    setIsDirty(false);
    showToast('success', 'Draft saved to your browser library.');
  };

  const handleCopyNewsletter = async (item: NewsletterRecord) => {
    const text = formatNewsletterAsText(item, preferences.senderName);
    try {
      await navigator.clipboard.writeText(text);
      showToast('success', 'Newsletter copied to clipboard.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('success', 'Newsletter copied to clipboard.');
      } catch {
        showToast('error', 'Could not copy to clipboard. Use Download TXT instead.');
      }
      document.body.removeChild(textarea);
    }
  };

  const handleDownloadNewsletter = (item: NewsletterRecord) => {
    const text = formatNewsletterAsText(item, preferences.senderName);
    downloadTextFile(buildTxtFilename(item.headline), text);
    showToast('success', 'Downloaded newsletter as TXT.');
  };

  const handleDeleteNewsletter = (id: string) => {
    setNewsletters((prev) => prev.filter((item) => item.id !== id));
    if (activeNewsletter?.id === id) {
      setActiveNewsletter(null);
      setActiveView('history');
    }
    showToast('info', 'Newsletter deleted from local history.');
  };

  const handleClearAllData = () => {
    clearWorkspaceData();
    setNewsletters([]);
    setTotalGenerated(0);
    setActiveNewsletter(null);
    setIsDirty(false);
    showToast('info', 'Cleared saved newsletters from this browser.');
  };

  const draftCount = newsletters.length;

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0D111A] text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        draftCount={draftCount}
        mobileOpen={mobileMenuOpen}
        onNavigate={navigate}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-[252px] flex min-h-screen flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-[#0D111A]/90 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
                Letterly AI
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-700 hidden sm:inline"
              >
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {VIEW_LABELS[activeView]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'generator' && activeView !== 'editor' && (
              <button
                type="button"
                onClick={() => handleQuickGenerate()}
                className="rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                Generate Newsletter
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'dashboard' && (
            <DashboardView
              displayName={preferences.displayName}
              newsletters={newsletters}
              totalGenerated={totalGenerated}
              onQuickGenerate={handleQuickGenerate}
              onOpenNewsletter={handleOpenNewsletter}
              onViewAllHistory={() => navigate('history')}
            />
          )}

          {activeView === 'generator' && (
            <GeneratorView
              initialInput={generatorInput}
              isGenerating={isGenerating}
              errorMessage={generatorError}
              onClearError={() => setGeneratorError(null)}
              onGenerate={handleGenerate}
            />
          )}

          {activeView === 'editor' && activeNewsletter && (
            <EditorPreviewView
              key={`${activeNewsletter.id}-${editorInitialMode}`}
              newsletter={activeNewsletter}
              preferences={preferences}
              initialMode={editorInitialMode}
              isDirty={isDirty}
              isRegenerating={isRegenerating}
              onChange={handleEditorChange}
              onSaveDraft={handleSaveDraft}
              onRegenerate={handleRegenerate}
              onCopy={handleCopyNewsletter}
              onDownload={handleDownloadNewsletter}
              onBack={() =>
                navigate(previousView === 'editor' ? 'history' : previousView)
              }
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              newsletters={newsletters}
              onOpenNewsletter={handleOpenNewsletter}
              onDeleteNewsletter={handleDeleteNewsletter}
              onCopyNewsletter={handleCopyNewsletter}
              onDownloadNewsletter={handleDownloadNewsletter}
              onCreateNew={() => handleQuickGenerate()}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              preferences={preferences}
              newsletterCount={newsletters.length}
              onUpdatePreferences={setPreferences}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
