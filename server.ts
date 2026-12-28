import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REFRESH_COOLDOWN_MS = 20_000;

interface LiveGameUpdate {
  id: 'lotto-max' | 'lotto-649' | 'daily-grand';
  currentJackpot: string;
  jackpotDetails: string;
  nextDrawDate: string;
  latestDrawDate: string;
  latestNumbers: number[];
  latestBonus: number | null;
  recentDraws: Array<{
    date: string;
    numbers: number[];
    bonus: number | null;
  }>;
}

interface GroundedSource {
  title: string;
  url: string;
}

interface LiveLotterySnapshot {
  fetchedAt: string;
  games: Record<'lotto-max' | 'lotto-649' | 'daily-grand', LiveGameUpdate>;
  sources: GroundedSource[];
}

const GAME_RULES: Record<
  'lotto-max' | 'lotto-649' | 'daily-grand',
  { pick: number; pool: number; bonusPool: number | null }
> = {
  'lotto-max': { pick: 7, pool: 52, bonusPool: null },
  'lotto-649': { pick: 6, pool: 49, bonusPool: null },
  'daily-grand': { pick: 5, pool: 49, bonusPool: 7 }
};

let cachedSnapshot: LiveLotterySnapshot | null = null;
let lastRefreshTimestamp = 0;
let inFlightRefresh: Promise<LiveLotterySnapshot> | null = null;

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeNumberArray(
  raw: unknown,
  expectedCount: number,
  maxPool: number
): number[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<number>();
  for (const item of raw) {
    const n = typeof item === 'number' ? Math.trunc(item) : Number.parseInt(String(item), 10);
    if (Number.isInteger(n) && n >= 1 && n <= maxPool) {
      valid.add(n);
    }
  }
  const sorted = Array.from(valid).sort((a, b) => a - b);
  return sorted.length === expectedCount ? sorted : [];
}

function sanitizeBonus(raw: unknown, maxPool: number | null): number | null {
  if (maxPool === null || raw === null || raw === undefined || raw === '') return null;
  const n = typeof raw === 'number' ? Math.trunc(raw) : Number.parseInt(String(raw), 10);
  if (Number.isInteger(n) && n >= 1 && n <= maxPool) {
    return n;
  }
  return null;
}

function sanitizeText(raw: unknown, fallback: string, maxLen = 140): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function parseJsonFromOutput(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>;
    }
    throw new Error('Could not parse structured lottery data from search response.');
  }
}

async function fetchLiveCanadianLotteryData(): Promise<LiveLotterySnapshot> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });

  const todayStr = new Date().toISOString().slice(0, 10);

  const prompt = `Search official Canadian lottery sources (OLG, BCLC/PlayNow, WCLC, Loto-Québec, ALC) as of ${todayStr} and return the latest verified data for Canada's three national draw lotteries:
1. LOTTO MAX (id: "lotto-max") — 7 main numbers (range 1 to 52, or 1 to 50 for older draws). Include current estimated next jackpot, MAXMILLIONS/details if any, next draw date, latest draw date, latest winning numbers, and up to 5 most recent official draws (YYYY-MM-DD date and sorted main numbers only, excluding bonus ball).
2. LOTTO 6/49 (id: "lotto-649") — 6 main numbers (range 1 to 49). Include current Gold Ball jackpot + $5M Classic summary, next draw date, latest draw date, latest 6 main winning numbers (excluding bonus), and up to 5 most recent official draws.
3. Daily Grand (id: "daily-grand") — 5 main numbers (range 1 to 49) plus 1 Grand Number (range 1 to 7). Include top prize ($1,000/Day for Life), next draw date, latest draw date, latest 5 main numbers + Grand Number, and up to 5 most recent official draws.

Return ONLY valid JSON matching the required schema. Do not invent numbers—only include real draws found in search results.`;

  const responseSchema = {
    type: 'object',
    properties: {
      lottoMax: {
        type: 'object',
        properties: {
          currentJackpot: { type: 'string', description: 'e.g. "$65 Million" or "$50M"' },
          jackpotDetails: { type: 'string', description: 'Short subtitle e.g. "Est. jackpot + 8 MAXMILLIONS"' },
          nextDrawDate: { type: 'string', description: 'e.g. "Tue, Dec 29, 2026"' },
          latestDrawDate: { type: 'string', description: 'YYYY-MM-DD' },
          latestNumbers: { type: 'array', items: { type: 'integer' } },
          recentDraws: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                date: { type: 'string' },
                numbers: { type: 'array', items: { type: 'integer' } }
              },
              required: ['date', 'numbers']
            }
          }
        },
        required: ['currentJackpot', 'jackpotDetails', 'nextDrawDate', 'latestDrawDate', 'latestNumbers', 'recentDraws']
      },
      lotto649: {
        type: 'object',
        properties: {
          currentJackpot: { type: 'string', description: 'e.g. "$5M Classic + $34M Gold Ball"' },
          jackpotDetails: { type: 'string', description: 'Short subtitle about Gold Ball draw' },
          nextDrawDate: { type: 'string' },
          latestDrawDate: { type: 'string' },
          latestNumbers: { type: 'array', items: { type: 'integer' } },
          recentDraws: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                date: { type: 'string' },
                numbers: { type: 'array', items: { type: 'integer' } }
              },
              required: ['date', 'numbers']
            }
          }
        },
        required: ['currentJackpot', 'jackpotDetails', 'nextDrawDate', 'latestDrawDate', 'latestNumbers', 'recentDraws']
      },
      dailyGrand: {
        type: 'object',
        properties: {
          currentJackpot: { type: 'string', description: 'e.g. "$1,000 / Day for Life"' },
          jackpotDetails: { type: 'string', description: 'e.g. "Or $7M lump-sum cash option"' },
          nextDrawDate: { type: 'string' },
          latestDrawDate: { type: 'string' },
          latestNumbers: { type: 'array', items: { type: 'integer' } },
          latestBonus: { type: 'integer', description: 'Grand Number 1-7' },
          recentDraws: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                date: { type: 'string' },
                numbers: { type: 'array', items: { type: 'integer' } },
                bonus: { type: 'integer' }
              },
              required: ['date', 'numbers', 'bonus']
            }
          }
        },
        required: ['currentJackpot', 'jackpotDetails', 'nextDrawDate', 'latestDrawDate', 'latestNumbers', 'latestBonus', 'recentDraws']
      }
    },
    required: ['lottoMax', 'lotto649', 'dailyGrand']
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction:
      'You are an accurate Canadian lottery data lookup assistant. Always verify current jackpots and recent winning numbers via Google Search from official Canadian lottery sources (OLG, BCLC, WCLC, Loto-Québec, ALC) and output strict JSON.',
    tools: [{ type: 'google_search' }],
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: responseSchema
    },
    store: false
  });

  const outputText = interaction.output_text?.trim();
  if (!outputText) {
    throw new Error('No live lottery data was returned by the search query.');
  }

  const parsed = parseJsonFromOutput(outputText);

  const normalizeGame = (
    id: 'lotto-max' | 'lotto-649' | 'daily-grand',
    rawObj: unknown,
    fallbackJackpot: string,
    fallbackDetails: string
  ): LiveGameUpdate => {
    const obj = (rawObj && typeof rawObj === 'object' ? rawObj : {}) as Record<string, unknown>;
    const rules = GAME_RULES[id];

    const latestNumbers = sanitizeNumberArray(obj.latestNumbers, rules.pick, rules.pool);
    const latestBonus = sanitizeBonus(obj.latestBonus, rules.bonusPool);

    const rawDraws = Array.isArray(obj.recentDraws) ? obj.recentDraws : [];
    const seenDates = new Set<string>();
    const recentDraws: Array<{ date: string; numbers: number[]; bonus: number | null }> = [];

    for (const d of rawDraws) {
      if (!d || typeof d !== 'object') continue;
      const drawRec = d as Record<string, unknown>;
      const dateStr = sanitizeText(drawRec.date, '', 24);
      const nums = sanitizeNumberArray(drawRec.numbers, rules.pick, rules.pool);
      const bonus = sanitizeBonus(drawRec.bonus, rules.bonusPool);
      if (dateStr && nums.length === rules.pick && !seenDates.has(dateStr)) {
        if (rules.bonusPool === null || bonus !== null) {
          seenDates.add(dateStr);
          recentDraws.push({ date: dateStr, numbers: nums, bonus });
        }
      }
    }

    const latestDrawDate = sanitizeText(
      obj.latestDrawDate,
      recentDraws[0]?.date ?? '',
      32
    );

    // Ensure latest draw is included in recentDraws if valid and not already present
    if (
      latestDrawDate &&
      latestNumbers.length === rules.pick &&
      !seenDates.has(latestDrawDate) &&
      (rules.bonusPool === null || latestBonus !== null)
    ) {
      recentDraws.unshift({
        date: latestDrawDate,
        numbers: latestNumbers,
        bonus: latestBonus
      });
    }

    return {
      id,
      currentJackpot: sanitizeText(obj.currentJackpot, fallbackJackpot, 80),
      jackpotDetails: sanitizeText(obj.jackpotDetails, fallbackDetails, 140),
      nextDrawDate: sanitizeText(obj.nextDrawDate, '', 48),
      latestDrawDate,
      latestNumbers: latestNumbers.length > 0 ? latestNumbers : (recentDraws[0]?.numbers ?? []),
      latestBonus: latestBonus !== null ? latestBonus : (recentDraws[0]?.bonus ?? null),
      recentDraws: recentDraws.slice(0, 6)
    };
  };

  // Extract and validate grounded web citation URLs from interaction steps
  const sourceMap = new Map<string, GroundedSource>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && isSafeHttpUrl(ann.url)) {
              if (!sourceMap.has(ann.url)) {
                let fallbackHost = 'Official Source';
                try {
                  fallbackHost = new URL(ann.url).hostname.replace(/^www\./, '');
                } catch {
                  // keep default
                }
                sourceMap.set(ann.url, {
                  url: ann.url,
                  title: sanitizeText(ann.title, fallbackHost, 80)
                });
              }
            }
          }
        }
      }
    }
  }

  return {
    fetchedAt: new Date().toISOString(),
    games: {
      'lotto-max': normalizeGame(
        'lotto-max',
        parsed.lottoMax,
        'Up to $90M',
        '+ MAXMILLIONS at $50M+ & $100K MAXPLUS prizes'
      ),
      'lotto-649': normalizeGame(
        'lotto-649',
        parsed.lotto649,
        '$5M Classic + Gold Ball',
        'Guaranteed $1M or rolling Gold Ball prize every draw'
      ),
      'daily-grand': normalizeGame(
        'daily-grand',
        parsed.dailyGrand,
        '$1,000 / Day for Life',
        'Or $7M lump-sum cash option'
      )
    },
    sources: Array.from(sourceMap.values()).slice(0, 8)
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  // Return cached live snapshot without triggering a new upstream call
  app.get('/api/lottery/live', (_req, res) => {
    res.json({
      snapshot: cachedSnapshot
    });
  });

  // Trigger a manual live refresh grounded via Google Search
  app.post('/api/lottery/refresh', async (_req, res) => {
    const now = Date.now();
    if (cachedSnapshot && now - lastRefreshTimestamp < REFRESH_COOLDOWN_MS && !inFlightRefresh) {
      const waitSeconds = Math.ceil((REFRESH_COOLDOWN_MS - (now - lastRefreshTimestamp)) / 1000);
      res.status(429).json({
        error: `Live data was just refreshed. Please wait ${waitSeconds}s before refreshing again.`,
        snapshot: cachedSnapshot
      });
      return;
    }

    try {
      if (!inFlightRefresh) {
        inFlightRefresh = fetchLiveCanadianLotteryData().finally(() => {
          inFlightRefresh = null;
        });
      }
      const snapshot = await inFlightRefresh;
      cachedSnapshot = snapshot;
      lastRefreshTimestamp = Date.now();
      res.json({ snapshot });
    } catch (err) {
      const status =
        typeof (err as { statusCode?: number; status?: number })?.statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 502;

      const rawMessage = err instanceof Error ? err.message : 'Unable to refresh live lottery data.';
      let userMessage = 'Could not fetch live lottery data right now. Please try again in a moment.';

      if (status === 503 || rawMessage.includes('GEMINI_API_KEY')) {
        userMessage =
          'Live search refresh requires GEMINI_API_KEY to be configured in Settings > Secrets.';
      } else if (status === 403 || status === 400 || rawMessage.includes('API_KEY_INVALID')) {
        userMessage =
          'Please verify your GEMINI_API_KEY in Settings > Secrets and try refreshing again.';
      } else if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        userMessage =
          'Search refresh quota was temporarily reached. Please try again later or check Settings > Secrets.';
      }

      res.status(status >= 400 && status < 600 ? status : 502).json({
        error: userMessage
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`lotteryComparison server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
