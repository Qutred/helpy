import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const YOUTUBE_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/|v\/)[\w-]{6,}|youtu\.be\/[\w-]{6,})(\S*)?$/i;

function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1);
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.split('/')[2];
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/')[2];
      }
      if (parsed.pathname.startsWith('/v/')) {
        return parsed.pathname.split('/')[2];
      }
      return parsed.searchParams.get('v');
    }
  } catch {
    // ignore
  }
  const match = url.match(
    /(?:v=|\/shorts\/|\/embed\/|\/v\/|youtu\.be\/)([\w-]{6,})/,
  );
  return match?.[1] ?? null;
}

type RequestBody = {
  url: string;
  language: 'uk' | 'en' | 'ru';
  mode: 'full' | 'summary';
};

function isValidBody(body: unknown): body is RequestBody {
  if (typeof body !== 'object' || body === null) return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.url === 'string' &&
    typeof b.language === 'string' &&
    ['uk', 'en', 'ru'].includes(b.language) &&
    typeof b.mode === 'string' &&
    ['full', 'summary'].includes(b.mode)
  );
}

function buildPrompt(params: {
  transcript: string;
  language: 'uk' | 'en' | 'ru';
  mode: 'full' | 'summary';
}): string {
  const langMap: Record<string, string> = {
    uk: 'Ukrainian',
    en: 'English',
    ru: 'Russian',
  };

  const lang = langMap[params.language] ?? params.language;

  if (params.mode === 'summary') {
    return (
      `You are given a YouTube video transcript. ` +
      `Create a concise, structured summary highlighting the main points, key insights, and conclusions. ` +
      `Use bullet points or short paragraphs. ` +
      `Respond in ${lang}.\n\nTranscript:\n${params.transcript}`
    );
  }

  return (
    `You are given a raw YouTube video transcript. ` +
    `Your task is to improve readability: fix punctuation, add paragraph breaks where topics change, ` +
    `and clean up any transcription artifacts. ` +
    `Do NOT summarize or remove content — preserve the full transcript. ` +
    `Respond in ${lang}.\n\nTranscript:\n${params.transcript}`
  );
}

type TranscriptItem = { text?: string; content?: string };

export async function POST(request: Request) {
  try {
    // ── Auth check ────────────────────────────────────────────────────
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Please login.' },
        { status: 401 },
      );
    }

    // Check credits
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single();

    if (!profile || profile.credits <= 0) {
      return NextResponse.json(
        { success: false, error: 'Insufficient credits. Please top up.' },
        { status: 403 },
      );
    }

    const body = (await request.json()) as unknown;

    if (!isValidBody(body)) {
      return NextResponse.json(
        { success: false, error: 'Invalid request body' },
        { status: 400 },
      );
    }

    const { url, language, mode } = body;

    if (!YOUTUBE_REGEX.test(url.trim())) {
      return NextResponse.json(
        { success: false, error: 'Invalid YouTube URL' },
        { status: 400 },
      );
    }

    const videoId = extractVideoId(url.trim());
    if (!videoId) {
      return NextResponse.json(
        { success: false, error: 'Could not extract video ID from URL' },
        { status: 400 },
      );
    }

    // ── 1. Fetch transcript from RapidAPI ────────────────────────────────
    const rapidApiKey = process.env.RAPID_API_KEY;
    if (!rapidApiKey) {
      console.error('Missing RAPID_API_KEY environment variable');
      return NextResponse.json(
        { success: false, error: 'Server configuration error' },
        { status: 500 },
      );
    }

    const rapidUrl = new URL(
      'https://youtube-transcript3.p.rapidapi.com/api/transcript',
    );
    rapidUrl.searchParams.set('videoId', videoId);

    const rapidRes = await fetch(rapidUrl.toString(), {
      method: 'GET',
      headers: {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': 'youtube-transcript3.p.rapidapi.com',
      },
      next: { revalidate: 0 },
    });

    if (!rapidRes.ok) {
      const text = await rapidRes.text().catch(() => null);
      console.error('RapidAPI error:', rapidRes.status, text);
      return NextResponse.json(
        {
          success: false,
          error:
            'Failed to fetch transcript. The video may not have subtitles.',
        },
        { status: 404 },
      );
    }

    const rapidData = (await rapidRes.json()) as unknown;

    // Extract transcript text — handle multiple possible shapes
    let transcriptText = '';

    if (Array.isArray(rapidData)) {
      transcriptText = rapidData
        .map((item: TranscriptItem) => item.text ?? item.content ?? '')
        .join(' ');
    } else if (typeof rapidData === 'object' && rapidData !== null) {
      const obj = rapidData as Record<string, unknown>;
      if (Array.isArray(obj.transcript)) {
        transcriptText = obj.transcript
          .map((item: TranscriptItem) => item.text ?? item.content ?? '')
          .join(' ');
      } else if (typeof obj.transcript === 'string') {
        transcriptText = obj.transcript;
      } else if (Array.isArray(obj.content)) {
        transcriptText = obj.content
          .map((item: TranscriptItem) => item.text ?? item.content ?? '')
          .join(' ');
      } else if (typeof obj.text === 'string') {
        transcriptText = obj.text;
      }
    }

    transcriptText = transcriptText.trim();

    if (!transcriptText) {
      return NextResponse.json(
        { success: false, error: 'No transcript available for this video.' },
        { status: 404 },
      );
    }

    // ── 2. Send to Gemini ────────────────────────────────────────────────
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      console.error('Missing GEMINI_API_KEY environment variable');
      return NextResponse.json(
        { success: false, error: 'Server configuration error' },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey: geminiApiKey });

    const prompt = buildPrompt({ transcript: transcriptText, language, mode });

    const geminiRes = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const generatedText = geminiRes.text ?? '';

    if (!generatedText.trim()) {
      return NextResponse.json(
        { success: false, error: 'AI returned empty response.' },
        { status: 502 },
      );
    }

    // ── 3. Deduct credit ──────────────────────────────────────────────
    const { error: deductError } = await supabase
      .from('profiles')
      .update({ credits: profile.credits - 1 })
      .eq('id', user.id)
      .eq('credits', profile.credits); // Atomic update to avoid race conditions

    if (deductError) {
      console.error('Failed to deduct credits:', deductError);
    }

    return NextResponse.json({ success: true, data: generatedText.trim() });
  } catch (err) {
    console.error('API /process error:', err);
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
