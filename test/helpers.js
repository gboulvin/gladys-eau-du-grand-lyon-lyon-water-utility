// Stubbed portal: no test touches the network.
export function stubPortal({ days, index_m3 = 1234.5, loginStatus = 200 } = {}) {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    const json = (status, body) => ({ status, ok: status < 400, json: async () => body });
    if (url.endsWith('/api/auth/login')) {
      return loginStatus === 200 ? json(200, { token: 'tok' }) : json(loginStatus, {});
    }
    return json(200, {
      contract: 'C1',
      index_m3,
      daily: days ?? [
        { date: '2026-12-14', liters: 200 },
        { date: '2026-12-15', liters: 312 },
      ],
    });
  };
  return { fetchImpl, calls };
}
