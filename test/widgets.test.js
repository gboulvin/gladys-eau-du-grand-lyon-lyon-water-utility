import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { refresh, resetState } from '../src/devices/waterMeter.js';
import { WATER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { stubPortal } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[WATER_STATUS_WIDGET];
const get = (config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

beforeEach(resetState);

test('the content is valid before configuration and after a reading', async () => {
  const bare = normalizeConfig();
  assert.deepEqual(validateWidgetContent(await get(bare)), []);
  const config = normalizeConfig({ username: 'a@b.fr', password: 'x' });
  await refresh(gladys, config, stubPortal().fetchImpl);
  const content = await get(config);
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.ok(status.items.some((i) => i.value === '2026-12-15'));
});

test('the live tiles reference published features', async () => {
  const config = normalizeConfig();
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await get(config)).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(ids.has(tile.device_feature));
  }
});

test('a portal error shows in the widget', async () => {
  const config = normalizeConfig({ username: 'a@b.fr', password: 'x' });
  await assert.rejects(refresh(gladys, config, stubPortal({ loginStatus: 401 }).fetchImpl));
  const status = (await get(config)).components.find((c) => c.type === 'status');
  assert.ok(status.items.some((i) => i.color === 'danger'));
});

test('the refresh button action updates the meter and answers a short toast', async (t) => {
  const fresh = createFakeGladys();
  const config = normalizeConfig({ username: 'a@b.fr', password: 'x' });
  t.mock.method(globalThis, 'fetch', stubPortal().fetchImpl);
  const buttons = (await get(config)).components.filter((c) => c.type === 'button');
  const message = await widget.action(fresh, {
    actionKey: buttons[0].action.key,
    params: {},
    settings: {},
    config,
  });
  assert.ok(message.en.length <= 200);
  assert.equal(fresh.fake.states.length, 2);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(gladys, {
      actionKey: 'nope',
      params: {},
      settings: {},
      config: normalizeConfig(),
    }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
