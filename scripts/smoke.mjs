const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000';
const webBaseUrl = process.env.WEB_BASE_URL ?? 'http://localhost:3000';
const adminApiKey =
  process.env.ADMIN_API_KEY ?? 'local-admin-key-change-before-production-12345';

async function request(url, init = {}) {
  const response = await fetch(url, init);
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`${response.status} ${url}\n${body}`);
  }
  return body;
}

async function main() {
  await request(`${apiBaseUrl}/health`);
  await request(`${apiBaseUrl}/api/v1/admin/dashboard`, {
    headers: { 'x-admin-api-key': adminApiKey },
  });
  await request(`${apiBaseUrl}/api/v1/public/sites/studio-bilanca`);
  await request(`${webBaseUrl}/admin`);
  await request(`${webBaseUrl}/demo/studio-bilanca`);
  console.log('Smoke test passed: database, API, admin, and demo route are reachable.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
