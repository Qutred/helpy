import { describe, it, expect } from 'vitest';

// Replicate the functions from app/api/process/route.ts for testing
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

describe('YOUTUBE_REGEX', () => {
  it('matches standard YouTube watch URL', () => {
    expect(
      YOUTUBE_REGEX.test('https://www.youtube.com/watch?v=G50IAoZf35M'),
    ).toBe(true);
  });

  it('matches youtu.be short URL', () => {
    expect(YOUTUBE_REGEX.test('https://youtu.be/G50IAoZf35M')).toBe(true);
  });

  it('matches YouTube shorts URL', () => {
    expect(
      YOUTUBE_REGEX.test('https://www.youtube.com/shorts/G50IAoZf35M'),
    ).toBe(true);
  });

  it('matches YouTube embed URL', () => {
    expect(
      YOUTUBE_REGEX.test('https://www.youtube.com/embed/G50IAoZf35M'),
    ).toBe(true);
  });

  it('matches URL without protocol', () => {
    expect(YOUTUBE_REGEX.test('www.youtube.com/watch?v=G50IAoZf35M')).toBe(
      true,
    );
  });

  it('matches mobile YouTube URL', () => {
    expect(
      YOUTUBE_REGEX.test('https://m.youtube.com/watch?v=G50IAoZf35M'),
    ).toBe(true);
  });

  it('rejects non-YouTube URL', () => {
    expect(YOUTUBE_REGEX.test('https://vimeo.com/123456')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(YOUTUBE_REGEX.test('')).toBe(false);
  });

  it('rejects random text', () => {
    expect(YOUTUBE_REGEX.test('not a url')).toBe(false);
  });
});

describe('extractVideoId', () => {
  it('extracts from standard watch URL', () => {
    expect(extractVideoId('https://www.youtube.com/watch?v=G50IAoZf35M')).toBe(
      'G50IAoZf35M',
    );
  });

  it('extracts from youtu.be URL', () => {
    expect(extractVideoId('https://youtu.be/G50IAoZf35M')).toBe('G50IAoZf35M');
  });

  it('extracts from shorts URL', () => {
    expect(extractVideoId('https://www.youtube.com/shorts/G50IAoZf35M')).toBe(
      'G50IAoZf35M',
    );
  });

  it('extracts from embed URL', () => {
    expect(extractVideoId('https://www.youtube.com/embed/G50IAoZf35M')).toBe(
      'G50IAoZf35M',
    );
  });

  it('extracts from /v/ URL', () => {
    expect(extractVideoId('https://www.youtube.com/v/G50IAoZf35M')).toBe(
      'G50IAoZf35M',
    );
  });

  it('extracts from URL with extra params', () => {
    expect(
      extractVideoId('https://www.youtube.com/watch?v=G50IAoZf35M&t=120s'),
    ).toBe('G50IAoZf35M');
  });

  it('returns null for invalid URL', () => {
    expect(extractVideoId('not a url')).toBeNull();
  });

  it('returns null for non-YouTube URL', () => {
    expect(extractVideoId('https://vimeo.com/123456')).toBeNull();
  });
});

describe('isValidBody', () => {
  it('accepts valid body with uk language and summary mode', () => {
    expect(
      isValidBody({
        url: 'https://youtube.com/watch?v=test',
        language: 'uk',
        mode: 'summary',
      }),
    ).toBe(true);
  });

  it('accepts valid body with en language and full mode', () => {
    expect(
      isValidBody({
        url: 'https://youtube.com/watch?v=test',
        language: 'en',
        mode: 'full',
      }),
    ).toBe(true);
  });

  it('accepts valid body with ru language', () => {
    expect(
      isValidBody({
        url: 'https://youtube.com/watch?v=test',
        language: 'ru',
        mode: 'summary',
      }),
    ).toBe(true);
  });

  it('rejects body with invalid language', () => {
    expect(
      isValidBody({
        url: 'https://youtube.com/watch?v=test',
        language: 'fr',
        mode: 'summary',
      }),
    ).toBe(false);
  });

  it('rejects body with invalid mode', () => {
    expect(
      isValidBody({
        url: 'https://youtube.com/watch?v=test',
        language: 'en',
        mode: 'invalid',
      }),
    ).toBe(false);
  });

  it('rejects null body', () => {
    expect(isValidBody(null)).toBe(false);
  });

  it('rejects non-object body', () => {
    expect(isValidBody('string')).toBe(false);
  });

  it('rejects body with missing url', () => {
    expect(isValidBody({ language: 'en', mode: 'summary' })).toBe(false);
  });
});

describe('buildPrompt', () => {
  const transcript = 'This is a test transcript with some content.';

  it('builds summary prompt in Ukrainian', () => {
    const prompt = buildPrompt({ transcript, language: 'uk', mode: 'summary' });
    expect(prompt).toContain('Ukrainian');
    expect(prompt).toContain('summary');
    expect(prompt).toContain(transcript);
  });

  it('builds summary prompt in English', () => {
    const prompt = buildPrompt({ transcript, language: 'en', mode: 'summary' });
    expect(prompt).toContain('English');
    expect(prompt).toContain('summary');
    expect(prompt).toContain(transcript);
  });

  it('builds full transcript prompt', () => {
    const prompt = buildPrompt({ transcript, language: 'en', mode: 'full' });
    expect(prompt).toContain('improve readability');
    expect(prompt).toContain('Do NOT summarize');
    expect(prompt).toContain(transcript);
  });

  it('includes transcript text in prompt', () => {
    const prompt = buildPrompt({ transcript, language: 'en', mode: 'summary' });
    expect(prompt).toContain(transcript);
  });
});
