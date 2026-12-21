import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { PORTFOLIO_COPY, splitTextWithItalicTerms } = require('./portfolioCopy.ts') as typeof import('./portfolioCopy');

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

test('PORTFOLIO_COPY contains no raw markdown formatting or forbidden titles', () => {
  const allStrings = collectStrings(PORTFOLIO_COPY);
  const markdownPattern = /\*\*|\*|\\\.|\\\||^#+\s/m;
  const forbiddenPattern =
    /Creative Producer|Sound Lead|Audio Lead|Audio Director|Yaratıcı Yapımcı|Ses Lideri|Ses Yönetmeni|Ideas into experiences/i;

  for (const str of allStrings) {
    assert.equal(markdownPattern.test(str), false, `Markdown syntax found in: ${str}`);
    assert.equal(forbiddenPattern.test(str), false, `Forbidden phrase found in: ${str}`);
  }
});

test('PORTFOLIO_COPY preserves Turkish characters and required TR/EN sections', () => {
  assert.equal(PORTFOLIO_COPY.tr.desktopReadme.heading, 'Merhaba, ben Hüseyin Korumtaş. 👋');
  assert.equal(PORTFOLIO_COPY.en.desktopReadme.heading, 'Hi, I’m Hüseyin Korumtaş. 👋');
  assert.equal(PORTFOLIO_COPY.tr.desktopReadme.paragraphs.length, 4);
  assert.equal(PORTFOLIO_COPY.en.desktopReadme.paragraphs.length, 4);
  assert.notEqual(
    PORTFOLIO_COPY.tr.messagesContact.desktopCardBody,
    PORTFOLIO_COPY.tr.messagesContact.appMessages[0]
  );
  assert.equal(PORTFOLIO_COPY.tr.seo.title, 'Hüseyin Korumtaş | Reklamcılık, müzik ve yazılım');
  assert.equal(PORTFOLIO_COPY.en.seo.title, 'Hüseyin Korumtaş | Advertising, music and software');
  assert.equal(PORTFOLIO_COPY.tr.finder.projects.length, 4);
  assert.equal(PORTFOLIO_COPY.en.finder.projects.length, 4);
  assert.equal(PORTFOLIO_COPY.tr.finder.projects[3].title, 'Medipol Bahçelievler Üniversite Hastanesi');
  assert.equal(PORTFOLIO_COPY.en.finder.projects[3].title, 'Medipol Bahçelievler University Hospital');
  assert.equal(PORTFOLIO_COPY.tr.finder.projects[3].date, '2023');
  assert.equal(PORTFOLIO_COPY.tr.finder.projects[3].relatedTrackId, 'track-heard');
  assert.equal(
    PORTFOLIO_COPY.tr.finder.projects[3].externalUrl,
    'https://www.instagram.com/reel/CwX5hKRNwUN/'
  );
  assert.equal(PORTFOLIO_COPY.tr.finder.projects[3].externalUrlLabel, 'Instagram’da İzle ↗');
  assert.equal(PORTFOLIO_COPY.en.finder.projects[3].externalUrlLabel, 'Watch on Instagram ↗');
  assert.equal(PORTFOLIO_COPY.tr.notesAbout.paragraphs.length, 3);
  assert.equal(PORTFOLIO_COPY.en.notesAbout.paragraphs.length, 3);
  assert.ok(PORTFOLIO_COPY.tr.notesAbout.paragraphs[1].includes('hâlini'));
  assert.ok(PORTFOLIO_COPY.tr.desktopReadme.paragraphs[3].includes('dijital masaüstüm'));
});

test('splitTextWithItalicTerms highlights Perde and Eşik without raw asterisks', () => {
  const trSegments = splitTextWithItalicTerms(
    PORTFOLIO_COPY.tr.finder.projects[2].body,
    PORTFOLIO_COPY.tr.finder.projects[2].italicTerms
  );
  const trItalics = trSegments.filter((s) => s.italic).map((s) => s.text);
  assert.deepEqual(trItalics, ['Perde', 'Eşik']);

  const enSegments = splitTextWithItalicTerms(
    PORTFOLIO_COPY.en.finder.projects[2].body,
    PORTFOLIO_COPY.en.finder.projects[2].italicTerms
  );
  const enItalics = enSegments.filter((s) => s.italic).map((s) => s.text);
  assert.deepEqual(enItalics, ['Perde', 'Eşik']);
});
