import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  validateContactPayload,
  readSmtpConfig,
  buildContactMailtoHref,
} = require('./contactMail.ts') as typeof import('./contactMail');

test('validateContactPayload rejects invalid inputs and sanitizes valid messages', () => {
  const bad = validateContactPayload({ name: 'A', email: 'nope', message: 'hi' });
  assert.equal(bad.ok, false);

  const ok = validateContactPayload({
    name: '  Ece Yılmaz  ',
    email: 'ece@agency.com ',
    message: '  Reklam jingle çalışması için görüşmek istiyoruz.  ',
    channel: 'collaboration',
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.data.name, 'Ece Yılmaz');
    assert.equal(ok.data.email, 'ece@agency.com');
    assert.equal(ok.data.channel, 'collaboration');
  }
});

test('readSmtpConfig returns null when SMTP credentials are absent and parses valid env', () => {
  assert.equal(readSmtpConfig({}), null);
  assert.equal(readSmtpConfig({ SMTP_HOST: 'mail.korumtas.com' }), null);

  const cfg = readSmtpConfig({
    SMTP_HOST: 'mail.korumtas.com',
    SMTP_PORT: '465',
    SMTP_USER: 'info@korumtas.com',
    SMTP_PASS: 'secret',
  });
  assert.ok(cfg);
  assert.equal(cfg.port, 465);
  assert.equal(cfg.secure, true);
  assert.equal(cfg.to, 'korumtashuseyin@gmail.com');
});

test('buildContactMailtoHref encodes subject and sender metadata cleanly', () => {
  const href = buildContactMailtoHref({
    name: 'Ece Yılmaz',
    email: 'ece@agency.com',
    message: 'Yeni proje hakkında',
    channel: 'collaboration',
  });
  assert.ok(href.startsWith('mailto:korumtashuseyin@gmail.com?subject='));
  assert.ok(href.includes(encodeURIComponent('Ece Yılmaz')));
  assert.ok(href.includes(encodeURIComponent('Yeni proje hakkında')));
});
