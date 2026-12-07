import { offices, serviceCategories, site } from '@/content/site';
import type { Case, Faq, Insight, Service } from '@/lib/content/schemas';

type LlmsInput = {
  services: Pick<Service, 'slug' | 'title' | 'description' | 'category'>[];
  cases: Pick<Case, 'slug' | 'title' | 'description'>[];
  insights?: Pick<Insight, 'slug' | 'title' | 'description'>[];
  faqs?: Pick<Faq, 'question' | 'answer' | 'services'>[];
  url: (path?: string) => string;
};

/** 여러 줄 답변을 한 줄로 합친다. */
function oneLine(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * `/llms.txt` 본문. 회사 개요 → 서비스별 한 줄 요약과 URL → FAQ·사례·인사이트 → 회사 정보 (PRD A-03)
 * FAQ는 공통 질문과 서비스별 질문으로 묶는다. 서비스 질문은 `services`의 첫 번째 서비스에 둔다.
 */
export function buildLlmsTxt({
  services,
  cases,
  insights = [],
  faqs = [],
  url,
}: LlmsInput) {
  const lines = [
    `# ${site.name} (${site.alternateNames.join(', ')})`,
    '',
    `> ${site.legalName}는 ${site.tagline}입니다. 대표번호: ${site.phone}.`,
    '',
    ...offices.map((office) => `- ${office.name}: ${office.address}`),
    '',
    '## 서비스',
    '',
    ...services.map(
      (item) =>
        `- [${item.title}](${url(`/services/${item.slug}`)}): [${serviceCategories[item.category]}] ${item.description}`,
    ),
    '',
    '## 주요 페이지',
    '',
    `- [회사소개](${url('/about')})`,
    `- [서비스 전체](${url('/services')})`,
    `- [자주 묻는 질문](${url('/faq')})`,
    `- [성공사례](${url('/cases')})`,
    `- [인사이트](${url('/insights')})`,
    `- [문의하기](${url('/contact')})`,
  ];

  if (faqs.length > 0) {
    const qa = (faq: Pick<Faq, 'question' | 'answer'>) =>
      `- **${oneLine(faq.question)}** ${oneLine(faq.answer)}`;
    const common = faqs.filter((faq) => faq.services.length === 0);

    lines.push('', '## 자주 묻는 질문');
    if (common.length > 0) {
      lines.push('', `### 공통 (${url('/faq')})`, '', ...common.map(qa));
    }
    for (const service of services) {
      const own = faqs.filter((faq) => faq.services[0] === service.slug);
      if (own.length === 0) continue;
      lines.push(
        '',
        `### ${service.title} (${url(`/services/${service.slug}`)})`,
        '',
        ...own.map(qa),
      );
    }
  }

  if (cases.length > 0) {
    lines.push(
      '',
      '## 성공사례',
      '',
      ...cases.map(
        (item) => `- [${item.title}](${url(`/cases/${item.slug}`)}): ${item.description}`,
      ),
    );
  }

  if (insights.length > 0) {
    lines.push(
      '',
      '## 인사이트',
      '',
      ...insights.map(
        (item) =>
          `- [${item.title}](${url(`/insights/${item.slug}`)}): ${item.description}`,
      ),
    );
  }

  lines.push(
    '',
    '## 회사 정보',
    '',
    `- 상호: ${site.legalName}`,
    `- 대표자: ${site.ceo}`,
    `- 사업자등록번호: ${site.bizRegNo}`,
    `- 통신판매업 신고번호: ${site.ecommerceRegNo}`,
    `- 대표번호: ${site.phone}`,
    ...offices.map((office) => `- ${office.name}: ${office.address}`),
  );

  return `${lines.join('\n')}\n`;
}
