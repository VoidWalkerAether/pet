module.exports = {
  testDir: '.',
  timeout: 30000,
  use: {
    baseURL: 'file:///Users/caiwei/workbench/claude-agent-sdk-demos/others/pet/',
    headless: true,
  },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
};
