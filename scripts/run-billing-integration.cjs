const { spawnSync } = require('node:child_process');

const vitestEntry = require.resolve('vitest/vitest.mjs');
const result = spawnSync(
  process.execPath,
  [vitestEntry, 'run', 'tests/billing.postgres.integration.test.ts'],
  {
    stdio: 'inherit',
    env: { ...process.env, RUN_POSTGRES_INTEGRATION: 'true' }
  }
);

if (result.error) {
  console.error('Could not start PostgreSQL billing integration tests:', result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
