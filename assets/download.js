/* Download page: keeps the buttons on /download/ pointing at the latest Grid
   release on GitHub. The page ships with a release written into its HTML, so it
   works without JavaScript or when the GitHub API is unreachable or rate
   limited (60 requests an hour per IP); this script only refreshes it.

   GitHub's "latest" release is the newest one that is neither a draft nor a
   pre-release, so pre-releases never appear here.

   Markup it fills in, inside [data-downloads]:
     a[data-asset="<key>"]     href, plus [data-size] and [data-name] inside it
     [data-version] [data-date] [data-release-link] */
(() => {
  'use strict';
  const API = 'https://api.github.com/repos/Linkiir/linkiir-releases/releases/latest';

  // Asset file names carry the version, so match on the rest of the name.
  const ASSETS = {
    windows: /^LinkiirSetup-.+-x64\.exe$/,
    'linux-kafka': /-linux-x64-kafka\.tar\.gz$/,
    'linux-external': /-linux-x64-external\.tar\.gz$/,
    'docker-kafka-amd64': /-linux-docker-kafka-amd64\.tar\.gz$/,
    'docker-kafka-arm64': /-linux-docker-kafka-arm64\.tar\.gz$/,
    'docker-external-amd64': /-linux-docker-external-amd64\.tar\.gz$/,
    'docker-external-arm64': /-linux-docker-external-arm64\.tar\.gz$/,
    sums: /^SHA256SUMS$/
  };

  function findAsset(release, key) {
    return release.assets.find(a => ASSETS[key].test(a.name)) || null;
  }

  function formatSize(bytes) {
    return bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${Math.round(bytes / 1048576)} MB`;
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  }

  function render(root, release) {
    root.querySelectorAll('[data-version]').forEach(el => { el.textContent = `Version ${release.tag_name.replace(/^v/, '')}`; });
    root.querySelectorAll('[data-date]').forEach(el => { el.textContent = `Released ${formatDate(release.published_at)}`; });
    root.querySelectorAll('[data-release-link]').forEach(a => { a.href = release.html_url; });
    root.querySelectorAll('a[data-asset]').forEach(link => {
      const asset = ASSETS[link.dataset.asset] && findAsset(release, link.dataset.asset);
      const size = link.querySelector('[data-size]');
      const name = link.querySelector('[data-name]');
      // A release without this file: send people to the release page instead.
      link.href = asset ? asset.browser_download_url : release.html_url;
      if (size) size.textContent = asset ? formatSize(asset.size) : '';
      if (name) name.textContent = asset ? asset.name : 'See the release on GitHub';
    });
  }

  // Chromium browsers can report an ARM machine; preselect the arm64 bundle there.
  function preselectArch(root) {
    const arm = root.querySelector('input[name="docker-arch"][value="arm64"]');
    const hints = navigator.userAgentData && navigator.userAgentData.getHighEntropyValues;
    if (!arm || !hints) return;
    navigator.userAgentData.getHighEntropyValues(['architecture'])
      .then(v => { if (v.architecture === 'arm') arm.checked = true; })
      .catch(() => {});
  }

  // Copy buttons ship hidden, so the page shows none where they can't work.
  function initCopy(root) {
    if (!navigator.clipboard || !window.isSecureContext) return;
    root.querySelectorAll('.dl-cmd').forEach(block => {
      const button = block.querySelector('.dl-copy');
      const command = block.querySelector('pre');
      if (!button || !command) return;
      let timer;
      button.hidden = false;
      button.addEventListener('click', () => {
        navigator.clipboard.writeText(command.textContent.trim()).then(() => {
          button.textContent = 'Copied';
          clearTimeout(timer);
          timer = setTimeout(() => { button.textContent = 'Copy'; }, 2000);
        }).catch(() => {});
      });
    });
  }

  function init() {
    const root = document.querySelector('[data-downloads]');
    if (!root) return;
    preselectArch(root);
    initCopy(root);
    fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(res => { if (!res.ok) throw new Error(`GitHub API ${res.status}`); return res.json(); })
      .then(release => { if (release && release.tag_name && Array.isArray(release.assets)) render(root, release); })
      // Keep the release written into the page.
      .catch(() => {});
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { findAsset, formatSize, formatDate };
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
