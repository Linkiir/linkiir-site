const { test } = require('node:test');
const assert = require('node:assert/strict');
const { findAsset, formatSize, formatDate } = require('../assets/download.js');

const release = (tag, published_at, extra = {}) => ({
  tag_name: tag, published_at, draft: false, prerelease: false, assets: [], ...extra
});

test('assets are found by platform whatever the version', () => {
  const r = release('v2.0.0', '2027-01-01T00:00:00Z', { assets: [
    { name: 'linkiir-2.0.0-linux-docker-kafka-amd64.tar.gz' },
    { name: 'linkiir-2.0.0-linux-docker-kafka-arm64.tar.gz' },
    { name: 'linkiir-2.0.0-linux-x64-kafka.tar.gz' },
    { name: 'LinkiirSetup-2.0.0-x64.exe' },
    { name: 'SHA256SUMS' }
  ] });
  assert.equal(findAsset(r, 'windows').name, 'LinkiirSetup-2.0.0-x64.exe');
  assert.equal(findAsset(r, 'linux-kafka').name, 'linkiir-2.0.0-linux-x64-kafka.tar.gz');
  assert.equal(findAsset(r, 'docker-kafka-arm64').name, 'linkiir-2.0.0-linux-docker-kafka-arm64.tar.gz');
  assert.equal(findAsset(r, 'sums').name, 'SHA256SUMS');
  assert.equal(findAsset(r, 'linux-external'), null);
});

test('sizes and dates read like the rest of the site', () => {
  assert.equal(formatSize(271753240), '259 MB');
  assert.equal(formatSize(756), '1 KB');
  assert.equal(formatDate('2026-11-06T15:56:41Z'), 'November 6, 2026');
});
