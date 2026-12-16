import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetState } from '../src/devices/waterMeter.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

beforeEach(resetState);

test('refresh_consumption reads the portal and returns only declared outputs', async (t) => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({ username: 'a@b.fr', password: 'x' });
  const { stubPortal } = await import('./helpers.js');
  const { fetchImpl } = stubPortal();
  t.mock.method(globalThis, 'fetch', fetchImpl);
  const outputs = await SCENE_ACTIONS.refresh_consumption(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { day: '2026-12-15', liters: 312 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_consumption')
    .outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key));
  }
});

test('refresh_consumption fails the action when credentials are missing', async () => {
  await assert.rejects(
    SCENE_ACTIONS.refresh_consumption(createFakeGladys(), {
      fields: {},
      config: normalizeConfig(),
    }),
    /missing/,
  );
});

test('trigger data only carries declared keys', async (t) => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({ username: 'a@b.fr', password: 'x', daily_threshold: 100 });
  const { stubPortal } = await import('./helpers.js');
  const { refresh } = await import('../src/devices/waterMeter.js');
  await refresh(gladys, config, stubPortal().fetchImpl);
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const event of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((x) => x.key === event.key);
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const key of Object.keys(event.data)) {
      assert.ok(declared.includes(key), `${event.key}: ${key} would be dropped`);
    }
  }
  void t;
});
