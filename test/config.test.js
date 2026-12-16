import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, hasCredentials } from '../src/config.js';

test('normalizeConfig gives the defaults and empty credentials without argument', () => {
  const config = normalizeConfig();
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
  assert.equal(config.daily_threshold, 0);
  assert.equal(hasCredentials(config), false);
});

test('normalizeConfig coerces numeric strings and trims the email', () => {
  const config = normalizeConfig({
    username: ' a@b.fr ',
    password: 'x',
    daily_threshold: '500',
    poll_frequency: '600',
  });
  assert.equal(config.username, 'a@b.fr');
  assert.equal(config.daily_threshold, 500);
  assert.equal(config.poll_frequency, 600);
  assert.equal(hasCredentials(config), true);
});

test('GLADYS_PREFER_LOCAL is true unless explicitly false', () => {
  assert.equal(normalizeConfig({}).GLADYS_PREFER_LOCAL, true);
  assert.equal(normalizeConfig({ GLADYS_PREFER_LOCAL: false }).GLADYS_PREFER_LOCAL, false);
});
