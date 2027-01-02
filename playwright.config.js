// Release gate: every push runs the editor through real Chromium against the exact index.html in the repo.
const { defineConfig } = require('@playwright/test');
const port = process.env.CI_PORT || '8127';
module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:' + port, viewport: { width: 1280, height: 800 }, acceptDownloads: true, trace: 'retain-on-failure' },
  webServer: { command: 'python3 -m http.server ' + port, port: Number(port), reuseExistingServer: true, timeout: 30_000 }
});
