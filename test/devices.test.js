import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  CONSUMPTION_UPDATED_TRIGGER,
  HIGH_CONSUMPTION_TRIGGER,
  getLastReading,
  refresh,
  resetState,
  waterMeter,
} from '../src/devices/waterMeter.js';
import { normalizeConfig } from '../src/config.js';
import { stubPortal } from './helpers.js';

const config = normalizeConfig({ username: 'a@b.fr', password: 'secret' });

beforeEach(resetState);

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.external_id);
    for (const f of device.features) {
      assert.equal(typeof f.name, 'string');
      for (const key of ['min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[key], undefined, `${f.name}.${key}`);
      }
    }
  }
});

test('findBlueprintByDevice routes a device to the water meter', () => {
  const gladys = createFakeGladys();
  const device = { external_id: waterMeter.deviceExternalId(gladys) };
  assert.equal(findBlueprintByDevice(gladys, device), DEVICE_BLUEPRINTS[0]);
});

test('refresh publishes both states and fires consumption_updated once per day', async () => {
  const gladys = createFakeGladys();
  const { fetchImpl } = stubPortal();
  const reading = await refresh(gladys, config, fetchImpl);
  assert.equal(reading.liters, 312);
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [312, 1234.5],
  );
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, CONSUMPTION_UPDATED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.device, waterMeter.deviceExternalId(gladys));
  await refresh(gladys, config, fetchImpl);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'same day: no second event');
  assert.equal(getLastReading().day, '2026-12-15');
});

test('high_consumption fires above the threshold only, once per day', async () => {
  const gladys = createFakeGladys();
  const { fetchImpl } = stubPortal();
  await refresh(gladys, { ...config, daily_threshold: 500 }, fetchImpl);
  assert.ok(!gladys.fake.sceneEvents.some((e) => e.key === HIGH_CONSUMPTION_TRIGGER));
  const alert = { ...config, daily_threshold: 300 };
  await refresh(gladys, alert, fetchImpl);
  await refresh(gladys, alert, fetchImpl);
  const alerts = gladys.fake.sceneEvents.filter((e) => e.key === HIGH_CONSUMPTION_TRIGGER);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].data.threshold, 300);
});

test('refresh without credentials or data fails clearly', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(refresh(gladys, normalizeConfig(), stubPortal().fetchImpl), /missing/);
  const empty = stubPortal({ days: [] });
  await assert.rejects(refresh(gladys, config, empty.fetchImpl), /no consumption/);
});

test('the poller skips a device polled again before the configured interval', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: waterMeter.deviceExternalId(gladys) };
  // No credentials: onPoll returns quietly, the poller still counts the read.
  const bare = normalizeConfig();
  assert.equal(await poll(gladys, device, bare), true);
  assert.equal(await poll(gladys, device, bare), false);
  assert.equal(await poll(gladys, { external_id: 'other' }, bare), false);
});

test('test_connection explains missing credentials in four languages', async () => {
  const gladys = createFakeGladys();
  const message = await waterMeter.actions.test_connection(gladys, { config: normalizeConfig() });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang]);
  }
});
