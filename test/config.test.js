import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the host and keeps user values', () => {
  const config = normalizeConfig({ host: ' 192.168.1.5 ', client_cert: 'c' });
  assert.equal(config.host, '192.168.1.5');
  assert.equal(config.client_cert, 'c');
});

test('normalizeConfig coerces numeric strings and falls back when missing', () => {
  assert.equal(normalizeConfig({ poll_frequency: '120' }).poll_frequency, 120);
  assert.equal(normalizeConfig({}).poll_frequency, DEFAULT_CONFIG.poll_frequency);
});
