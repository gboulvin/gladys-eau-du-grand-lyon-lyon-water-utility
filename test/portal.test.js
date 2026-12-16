import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchConsumption, login, PortalError } from '../src/portal.js';
import { stubPortal } from './helpers.js';

const creds = { username: 'a@b.fr', password: 'secret' };

test('login sends the credentials and returns the token', async () => {
  const { fetchImpl, calls } = stubPortal();
  assert.equal(await login(creds, fetchImpl), 'tok');
  assert.deepEqual(JSON.parse(calls[0].options.body), { email: 'a@b.fr', password: 'secret' });
});

test('fetchConsumption sorts days, drops invalid rows and reads the index', async () => {
  const { fetchImpl } = stubPortal({
    days: [
      { date: '2026-12-15', liters: 312 },
      { date: 'bad', liters: 1 },
      { date: '2026-12-14', liters: 'x' },
      { date: '2026-12-13', liters: 90 },
    ],
  });
  const data = await fetchConsumption(creds, fetchImpl);
  assert.deepEqual(
    data.days.map((d) => d.date),
    ['2026-12-13', '2026-12-15'],
  );
  assert.equal(data.indexM3, 1234.5);
});

test('bad credentials raise a PortalError', async () => {
  const { fetchImpl } = stubPortal({ loginStatus: 401 });
  await assert.rejects(fetchConsumption(creds, fetchImpl), PortalError);
});

test('a network failure raises a PortalError', async () => {
  const fetchImpl = async () => {
    throw new Error('boom');
  };
  await assert.rejects(login(creds, fetchImpl), /unreachable/);
});
