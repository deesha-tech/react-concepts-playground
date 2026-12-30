// Runs the Playwright gate against the app with the deliberate regression switched on.
// It is expected to FAIL: that's the point. Works on macOS, Linux and Windows.
import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['playwright', 'test'], { stdio: 'inherit', shell: true, env: { ...process.env, REGRESSION: 'true' } });
process.exit(result.status ?? 1);
