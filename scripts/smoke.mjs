const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000';
const webBaseUrl = process.env.WEB_BASE_URL ?? 'http://localhost:3000';
const accessToken = process.env.SMOKE_ACCESS_TOKEN;

async function fetchText(url, init = {}) {
  const response = await fetch(url, { redirect: 'manual', ...init });
  const body = await response.text();
  return { response, body };
}

async function requireStatus(url, expected, init = {}) {
  const { response, body } = await fetchText(url, init);
  const expectedStatuses = Array.isArray(expected) ? expected : [expected];
  if (!expectedStatuses.includes(response.status)) {
    throw new Error(
      `Expected ${expectedStatuses.join('/')} from ${url}, got ${response.status}\n${body}`,
    );
  }
  return { response, body };
}

async function main() {
  await requireStatus(`${apiBaseUrl}/health`, 200);
  await requireStatus(`${apiBaseUrl}/api/v1/admin/dashboard`, 401);
  await requireStatus(`${webBaseUrl}/auth/login`, 200);

  const admin = await requireStatus(`${webBaseUrl}/admin`, [302, 303, 307, 308]);
  const location = admin.response.headers.get('location') ?? '';
  if (!location.includes('/auth/login')) {
    throw new Error(`Unauthenticated /admin did not redirect to /auth/login: ${location}`);
  }

  // The seed normally contains this public demo. A missing seed should not make
  // authentication smoke checks fail, so 404 is accepted as well.
  await requireStatus(`${apiBaseUrl}/api/v1/public/sites/studio-bilanca`, [200, 404]);
  await requireStatus(`${webBaseUrl}/demo/studio-bilanca`, [200, 404]);

  if (accessToken) {
    await requireStatus(`${apiBaseUrl}/api/v1/admin/dashboard`, 200, {
      headers: { authorization: `Bearer ${accessToken}` },
    });
  }

  console.log(
    accessToken
      ? 'Smoke test passed: public routes, auth gate, and authenticated admin API are reachable.'
      : 'Smoke test passed: public routes and the closed admin auth gate are reachable. Set SMOKE_ACCESS_TOKEN to test an authenticated API call.',
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
