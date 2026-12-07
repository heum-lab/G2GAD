import type { MetadataRoute } from 'next';
import { absoluteUrl, isIndexable } from '@/lib/env';

// 주요 AI 크롤러 허용을 명시한다. (PRD A-04, ARCHITECTURE §6.3)
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'ClaudeBot',
  'Google-Extended',
  'Yeti',
];

// llms.txt는 `/`에 이미 포함되지만 AI 크롤러용 요약임을 드러내려 명시한다.
const ALLOW = ['/', '/llms.txt'];

const DISALLOW = ['/contact/thanks', '/api/', '/admin'];

export default function robots(): MetadataRoute.Robots {
  // Preview·Staging은 전체 차단한다.
  if (!isIndexable) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: [
      { userAgent: '*', allow: ALLOW, disallow: DISALLOW },
      { userAgent: AI_CRAWLERS, allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
