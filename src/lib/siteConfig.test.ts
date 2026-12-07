import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  getSiteUrl,
  buildPortfolioDeepLink,
  SOCIAL_LINKS,
} = require('./siteConfig.ts') as typeof import('./siteConfig');

test('getSiteUrl normalizes trailing slashes and defaults to https://korumtas.com', () => {
  assert.equal(getSiteUrl(undefined), 'https://korumtas.com');
  assert.equal(getSiteUrl('https://korumtas.com/'), 'https://korumtas.com');
  assert.equal(getSiteUrl('https://macos-portfolio-tan.vercel.app///'), 'https://macos-portfolio-tan.vercel.app');
  assert.equal(SOCIAL_LINKS.github, 'https://github.com/strovem');
});

test('buildPortfolioDeepLink builds direct links for studio, finder sections, and powerpoint decks', () => {
  assert.equal(
    buildPortfolioDeepLink('https://korumtas.com/', 'studio'),
    'https://korumtas.com/?app=studio'
  );
  assert.equal(
    buildPortfolioDeepLink('https://korumtas.com', 'finder', 'music'),
    'https://korumtas.com/?app=finder&section=music'
  );
  assert.equal(
    buildPortfolioDeepLink('https://korumtas.com', 'powerpoint', undefined, 'brand-campaign'),
    'https://korumtas.com/?app=powerpoint&deck=brand-campaign'
  );
  assert.equal(
    buildPortfolioDeepLink('https://korumtas.com', 'powerpoint'),
    'https://korumtas.com/?app=powerpoint'
  );
});
