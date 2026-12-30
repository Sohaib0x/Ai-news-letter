import {useEffect, useState, type FormEvent} from 'react';
import {AlertCircle, Info, Loader2, PenSquare} from 'lucide-react';
import {
  CORE_TOPICS,
  NEWSLETTER_LENGTHS,
  WRITING_TONES,
  isHealthEducationTopic,
  type GeneratorFormInput,
  type NewsletterLength,
  type WritingTone,
} from '../types';

interface GeneratorViewProps {
  initialInput: GeneratorFormInput;
  isGenerating: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onGenerate: (input: GeneratorFormInput) => void;
}

export function GeneratorView({
  initialInput,
  isGenerating,
  errorMessage,
  onClearError,
  onGenerate,
}: GeneratorViewProps) {
  const [topic, setTopic] = useState(initialInput.topic);
  const [title, setTitle] = useState(initialInput.title);
  const [audience, setAudience] = useState(initialInput.audience);
  const [tone, setTone] = useState<WritingTone>(initialInput.tone);
  const [length, setLength] = useState<NewsletterLength>(initialInput.length);
  const [instructions, setInstructions] = useState(initialInput.instructions);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setTopic(initialInput.topic);
    setTitle(initialInput.title);
    setAudience(initialInput.audience);
    setTone(initialInput.tone);
    setLength(initialInput.length);
    setInstructions(initialInput.instructions);
    setLocalError(null);
  }, [initialInput]);

  const showHealthNotice = isHealthEducationTopic(`${topic} ${title} ${instructions}`);

  const handleSelectCoreTopic = (name: string) => {
    const matched = CORE_TOPICS.find((t) => t.name === name);
    setTopic(name);
    if (matched) {
      if (!audience.trim()) {
        setAudience(matched.sampleAudience);
      }
    }
    setLocalError(null);
    onClearError();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedTopic = topic.trim();
    if (!cleanedTopic) {
      setLocalError('Please choose or enter a newsletter topic before generating.');
      return;
    }
    setLocalError(null);
    onClearError();
    onGenerate({
      topic: cleanedTopic,
      title: title.trim(),
      audience: audience.trim(),
      tone,
      length,
      instructions: instructions.trim(),
    });
  };

  const activeError = localError || errorMessage;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Generate Newsletter
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Set your topic, reader profile, tone, and length. Gemini Flash will draft a complete edition ready for editing and email preview.
        </p>
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/80 dark:bg-rose-950/40 px-4 py-3.5 text-sm text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <p className="leading-snug">{activeError}</p>
        </div>
      )}

      {isGenerating ? (
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] px-6 py-10 sm:px-10">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-[#4C1D95] dark:text-indigo-400 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Drafting your newsletter with Gemini
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Structuring the headline, introduction, core sections, key takeaways, and call to action for {topic || 'your topic'}.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-5 animate-pulse" aria-hidden="true">
            <div className="h-7 w-3/4 rounded-md bg-slate-200/80 dark:bg-slate-800" />
            <div className="h-4 w-1/2 rounded-md bg-slate-100 dark:bg-slate-800/70" />
            <div className="space-y-2.5 pt-2">
              <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3.5 w-11/12 rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3.5 w-4/5 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="pt-3 space-y-2.5">
              <div className="h-5 w-2/5 rounded bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#161B26] divide-y divide-slate-200/80 dark:divide-slate-800"
        >
          {/* Section 1: Topic */}
          <div className="p-6 sm:p-7 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="newsletter-topic"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                Newsletter Topic
              </label>
              <div className="flex flex-wrap gap-2">
                {CORE_TOPICS.map((item) => {
                  const selected = topic.trim().toLowerCase() === item.name.toLowerCase();
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleSelectCoreTopic(item.name)}
                      className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        selected
                          ? 'border-[#4C1D95] bg-[#4C1D95] text-white dark:border-indigo-500 dark:bg-indigo-600'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-600'
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
              <input
                id="newsletter-topic"
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="Or type a custom topic (e.g., B2B SaaS Onboarding, Sustainable Tech)"
                maxLength={120}
                className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {showHealthNotice && (
              <div className="flex items-start gap-2.5 rounded-lg border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/30 px-3.5 py-2.5 text-xs leading-relaxed text-sky-900 dark:text-sky-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  Health Education mode is active. Generated copy prioritizes responsible, evidence-aware educational information, avoids unsupported medical claims, and includes a brief reader disclaimer.
                </span>
              </div>
            )}
          </div>

          {/* Section 2: Title & Audience */}
          <div className="p-6 sm:p-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="newsletter-title"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                Newsletter Title{' '}
                <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
              </label>
              <input
                id="newsletter-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Leave blank for an AI-crafted headline"
                maxLength={180}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="newsletter-audience"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                Target Audience
              </label>
              <input
                id="newsletter-audience"
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., Startup founders, marketing leads, busy parents"
                maxLength={200}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Section 3: Tone & Length */}
          <div className="p-6 sm:p-7 space-y-6">
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                Writing Tone
              </span>
              <div
                role="radiogroup"
                aria-label="Writing tone"
                className="flex flex-wrap gap-2"
              >
                {WRITING_TONES.map((option) => {
                  const active = tone === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTone(option)}
                      className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? 'border-[#4338CA] bg-indigo-50 text-[#4338CA] dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                Newsletter Length
              </span>
              <div
                role="radiogroup"
                aria-label="Newsletter length"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {NEWSLETTER_LENGTHS.map((opt) => {
                  const active = length === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setLength(opt.value)}
                      className={`flex flex-col items-start rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? 'border-[#4338CA] bg-indigo-50/80 text-slate-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="text-sm font-semibold">{opt.label}</span>
                      <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {opt.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 4: Instructions & Submit */}
          <div className="p-6 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="newsletter-instructions"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                Additional Instructions{' '}
                <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
              </label>
              <textarea
                id="newsletter-instructions"
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                maxLength={1200}
                placeholder="Share key points to cover, examples to include, phrasing to avoid, or a specific call to action."
                className="w-full resize-y rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F141F] px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="text-right font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                {instructions.length} / 1200
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by Gemini Flash. You can edit every section after generation.
              </p>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#161B26]"
              >
                <PenSquare className="h-4 w-4 shrink-0" />
                <span>Generate Newsletter</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
