import { execSync } from 'node:child_process';

/** Every run starts from the same demo practice, so tests never depend on the last run. */
export default function globalSetup() {
  execSync('pnpm -s db:reset-demo', { stdio: 'inherit' });
}
