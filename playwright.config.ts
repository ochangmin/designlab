import { defineConfig } from '@playwright/test';

/**
 * These tests cover what the unit tests cannot reach: the app in a real
 * browser, talking to real IndexedDB and localStorage. That is where the
 * sweep's one serious bug lived — every unit test passed while the browser
 * was being handed an empty list of documents.
 *
 * They run against the dev server rather than a build, because what is under
 * test is the app's behaviour, not the bundler's output, and a build would put
 * a minute between a change and its answer.
 */

const PORT = 5190;

/**
 * The environment, reached through `globalThis` rather than a bare `process`.
 *
 * This project deliberately carries no Node type definitions: `src/` is a
 * browser app, and leaving `process` undeclared is part of what stops a Node
 * API from quietly appearing in it. This config is the only file that needs
 * them, so it asks here instead of opening the door for everything.
 */
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const onCI = Boolean(env['CI']);

export default defineConfig({
  testDir: './e2e',

  /**
   * No retries. These guard against deleting somebody's pictures, and a pass
   * that only happened on the second try is not evidence of anything.
   */
  retries: 0,

  forbidOnly: onCI,
  reporter: onCI ? [['github'], ['list']] : [['list']],

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },

  webServer: {
    // --strictPort so a port already in use fails here, rather than quietly
    // serving the tests something else on another port.
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !onCI,
    timeout: 120_000,
  },
});
