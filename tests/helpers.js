const fs = require('fs'); const os = require('os'); const path = require('path');
const { createApp } = require('../src/app');
module.exports.makeApp = (overrides = {}, deps = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  return { dir, ...createApp({ NODE_ENV: 'test', STORAGE_DIR: dir, ...overrides }, deps) };
};
