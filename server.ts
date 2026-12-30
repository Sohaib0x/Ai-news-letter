import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_TONES = new Set([
  'Professional',
  'Friendly',
  'Educational',
  'Conversational',
  'Persuasive',
]);

const ALLOWED_LENGTHS = new Set(['Short', 'Medium', 'Long']);

interface GenerateNewsletterBody {
  topic?: unknown;
  title?: unknown;
  audience?: unknown;
  tone?: unknown;
  length?: unknown;
  instructions?: unknown;
  previousHeadline?: unknown;
  regenerationNote?: unknown;
}

interface GeneratedNewsletterPayload {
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
}

const NEWSLETTER_SCHEMA = {
  type: 'object',
  properties: {
    headline: {
      type: 'string',
      description: 'Compelling, clear newsletter headline.',
    },
    preheader: {
      type: 'string',
      description: 'Concise 1-sentence email inbox preview line.',
    },
    introduction: {
      type: 'string',
      description: 'Engaging opening paragraph setting context and hook.',
    },
    sections: {
      type: 'array',
      description: 'Main content sections with clear subheadings and informative body paragraphs.',
      items: {
        type: 'object',
        properties: {
          heading: {type: 'string'},
          body: {
            type: 'string',
            description: 'Well-structured, readable prose. Separate multiple paragraphs with a blank line.',
          },
        },
        required: ['heading', 'body'],
      },
    },
    keyTakeaways: {
      type: 'array',
      description: '3 to 5 concise, actionable takeaways.',
      items: {type: 'string'},
    },
    conclusion: {
      type: 'string',
      description: 'Strong closing paragraph tying the newsletter together.',
    },
    ctaHeading: {
      type: 'string',
      description: 'Short engaging heading for the call-to-action block.',
    },
    ctaBody: {
      type: 'string',
      description: 'One concise sentence motivating the reader to act.',
    },
    ctaLabel: {
      type: 'string',
      description: 'Short 2 to 4 word button label.',
    },
    disclaimer: {
      type: 'string',
      description: 'For Health Education topics, a brief evidence-aware educational disclaimer. Otherwise an empty string.',
    },
  },
  required: [
    'headline',
    'preheader',
    'introduction',
    'sections',
    'keyTakeaways',
    'conclusion',
    'ctaHeading',
    'ctaBody',
    'ctaLabel',
    'disclaimer',
  ],
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function getLengthGuidance(length: string): string {
  if (length === 'Short') {
    return 'Target roughly 350 to 450 words total with exactly 2 focused main sections and 3 key takeaways.';
  }
  if (length === 'Long') {
    return 'Target roughly 850 to 1,100 words total with 4 to 5 deep, well-developed sections and 5 key takeaways.';
  }
  return 'Target roughly 550 to 700 words total with 3 substantive main sections and 4 key takeaways.';
}

function isHealthTopic(topic: string, title: string, instructions: string): boolean {
  const combined = `${topic} ${title} ${instructions}`.toLowerCase();
  return /\b(health|medical|clinical|wellness|nutrition|mental health|disease|symptom|medicine|therapy|fitness|sleep|public health)\b/.test(
    combined,
  );
}

function extractApiErrorMessage(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 401,
      message: 'The Gemini API key could not be verified. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      message: 'The configured Gemini model returned not found. Please try again later.',
    };
  }
  return {
    status: 500,
    message: 'Unable to generate the newsletter right now. Please try again.',
  };
}

function normalizeNewsletter(parsed: unknown, fallbackTitle: string): GeneratedNewsletterPayload {
  const data = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  const rawSections = Array.isArray(data.sections) ? data.sections : [];
  const sections = rawSections
    .map((item) => {
      if (typeof item !== 'object' || item === null) return null;
      const s = item as Record<string, unknown>;
      const heading = typeof s.heading === 'string' ? s.heading.trim() : '';
      const body = typeof s.body === 'string' ? s.body.trim() : '';
      if (!heading || !body) return null;
      return {heading, body};
    })
    .filter((item): item is {heading: string; body: string} => item !== null);

  const rawTakeaways = Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [];
  const keyTakeaways = rawTakeaways
    .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    .map((t) => t.trim());

  const headline = typeof data.headline === 'string' && data.headline.trim()
    ? data.headline.trim()
    : fallbackTitle || 'Your Latest Briefing';

  if (!sections.length) {
    throw new Error('Incomplete newsletter structure returned by Gemini.');
  }

  return {
    headline,
    preheader: typeof data.preheader === 'string' ? data.preheader.trim() : '',
    introduction: typeof data.introduction === 'string' ? data.introduction.trim() : '',
    sections,
    keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : ['Review the key ideas above and share one actionable insight with your team.'],
    conclusion: typeof data.conclusion === 'string' ? data.conclusion.trim() : '',
    ctaHeading: typeof data.ctaHeading === 'string' && data.ctaHeading.trim() ? data.ctaHeading.trim() : 'Keep the conversation going',
    ctaBody: typeof data.ctaBody === 'string' && data.ctaBody.trim() ? data.ctaBody.trim() : 'Reply to this edition with the topic you want us to explore next.',
    ctaLabel: typeof data.ctaLabel === 'string' && data.ctaLabel.trim() ? data.ctaLabel.trim() : 'Share Feedback',
    disclaimer: typeof data.disclaimer === 'string' ? data.disclaimer.trim() : '',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '100kb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.post('/api/generate-newsletter', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please set it in Settings > Secrets to generate newsletters.',
      });
      return;
    }

    const body = (req.body ?? {}) as GenerateNewsletterBody;
    const topic = sanitizeString(body.topic, 120);
    const title = sanitizeString(body.title, 180);
    const audience = sanitizeString(body.audience, 200);
    const toneRaw = sanitizeString(body.tone, 40);
    const lengthRaw = sanitizeString(body.length, 40);
    const instructions = sanitizeString(body.instructions, 1200);
    const previousHeadline = sanitizeString(body.previousHeadline, 180);
    const regenerationNote = sanitizeString(body.regenerationNote, 500);

    if (!topic) {
      res.status(400).json({error: 'Please enter or select a newsletter topic.'});
      return;
    }

    const tone = ALLOWED_TONES.has(toneRaw) ? toneRaw : 'Professional';
    const length = ALLOWED_LENGTHS.has(lengthRaw) ? lengthRaw : 'Medium';
    const healthFocus = isHealthTopic(topic, title, instructions);

    const systemInstruction = [
      'You are a senior editorial writer and newsletter strategist crafting crisp, high-retention email newsletters for Letterly AI.',
      'Write original, practical, well-paced prose that reads naturally for human subscribers.',
      'Requirements:',
      '- Open with an engaging headline and a punchy 1-sentence preheader.',
      '- Write a compelling introduction that hooks the reader immediately.',
      '- Organize the body into clear, informative sections with strong subheadings and easy-to-read paragraphs (avoid wall-of-text paragraphs and unnecessary repetition).',
      '- Do NOT include Markdown symbols like **, ##, or leading bullet characters inside JSON strings; return clean plain text paragraphs separated by blank lines where helpful.',
      '- Avoid clichés, fluff, fabricated statistics, or overly hyped marketing buzzwords.',
      '- Conclude thoughtfully and include a relevant, natural call to action.',
      healthFocus
        ? '- HEALTH EDUCATION STANDARD: Prioritize responsible, evidence-aware educational writing. Never make unsupported medical claims, guarantee outcomes, or prescribe treatments. Include a concise, reassuring educational disclaimer in the `disclaimer` field noting the content is informational and not a substitute for professional medical advice.'
        : '- Set the `disclaimer` field to an empty string.',
    ].join('\n');

    const promptLines = [
      `Topic: ${topic}`,
      title ? `Preferred Newsletter Title / Angle: ${title}` : 'Preferred Newsletter Title: Craft an original, engaging headline tailored to the topic.',
      audience ? `Target Audience: ${audience}` : 'Target Audience: Curious professionals and regular newsletter readers.',
      `Writing Tone: ${tone}`,
      `Length: ${length}. ${getLengthGuidance(length)}`,
    ];

    if (instructions) {
      promptLines.push(`Additional Instructions: ${instructions}`);
    }
    if (previousHeadline) {
      promptLines.push(
        `Regeneration Request: Produce a fresh edition with a distinct angle and phrasing from the previous headline "${previousHeadline}".`,
      );
    }
    if (regenerationNote) {
      promptLines.push(`Refinement Focus: ${regenerationNote}`);
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: promptLines.join('\n'),
        generation_config: {thinking_level: 'low'},
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: NEWSLETTER_SCHEMA,
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Please try generating again.',
        });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(outputText);
      } catch {
        const cleaned = outputText.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
        parsed = JSON.parse(cleaned);
      }

      const newsletter = normalizeNewsletter(parsed, title);
      res.json({newsletter, model: 'gemini-helium'});
    } catch (err) {
      console.error('[Letterly AI] Generation error:', err);
      const {status, message} = extractApiErrorMessage(err);
      res.status(status).json({error: message});
    }
  });

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({error: 'Not found'});
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Letterly AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Letterly AI server:', err);
  process.exit(1);
});
