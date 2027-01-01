(function () {
  const api = typeof browser !== 'undefined' ? browser : chrome;

  const DEFAULT_API_BASE = 'https://bakacodes-api.bakaprince-dev.workers.dev/api/v1';
  const LOCAL_API_BASE = 'http://127.0.0.1:8787/api/v1';

  const connBadge = document.getElementById('conn-badge');
  const pageStatus = document.getElementById('page-status');
  const syncBtn = document.getElementById('sync-btn');
  const linkTabBtn = document.getElementById('link-tab-btn');
  const feedback = document.getElementById('feedback');

  let activeTab = null;
  let storedToken = null;
  let storedApiBase = DEFAULT_API_BASE;

  function showFeedback(text, isError) {
    feedback.textContent = text;
    feedback.className = `feedback ${isError ? 'err' : 'ok'}`;
  }

  function detectSupportedSite(url) {
    if (!url) return null;
    if (url.includes('leetcode.com')) return 'LeetCode';
    if (url.includes('codechef.com')) return 'CodeChef';
    if (url.includes('geeksforgeeks.org')) return 'GeeksforGeeks';
    if (url.includes('hackerrank.com')) return 'HackerRank';
    return null;
  }

  async function init() {
    const stored = await api.storage.local.get(['token', 'apiBase']);
    storedToken = stored.token || null;
    storedApiBase = stored.apiBase || DEFAULT_API_BASE;

    if (storedToken) {
      connBadge.textContent = 'Linked';
      connBadge.className = 'badge badge-on';
    }

    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    activeTab = tabs[0] || null;
    const siteName = detectSupportedSite(activeTab && activeTab.url);

    if (siteName) {
      pageStatus.textContent = `Ready to sync from ${siteName}.`;
      syncBtn.disabled = !storedToken;
      if (!storedToken) {
        pageStatus.textContent = `${siteName} detected. Link your BakaCodes account below first.`;
      }
    } else {
      pageStatus.textContent =
        'Open your LeetCode Progress, CodeChef, GeeksforGeeks, or HackerRank profile tab to sync.';
      syncBtn.disabled = true;
    }
  }

  linkTabBtn.addEventListener('click', async () => {
    try {
      const allTabs = await api.tabs.query({});
      const bakaTab = allTabs.find(
        (t) =>
          t.url &&
          (t.url.startsWith('http://localhost:5173') ||
            t.url.startsWith('https://bakacodes.bakaprince-dev.workers.dev'))
      );

      if (!bakaTab || !bakaTab.id) {
        showFeedback('Open BakaCodes in a browser tab and sign in first.', true);
        return;
      }

      const results = await api.scripting.executeScript({
        target: { tabId: bakaTab.id },
        func: () => window.localStorage.getItem('bakacodes_session_token'),
      });

      const token = results && results[0] ? results[0].result : null;
      if (!token) {
        showFeedback('Please sign in to BakaCodes in that tab first.', true);
        return;
      }

      const apiBase = bakaTab.url.startsWith('http://localhost:5173')
        ? LOCAL_API_BASE
        : DEFAULT_API_BASE;

      await api.storage.local.set({ token, apiBase });
      storedToken = token;
      storedApiBase = apiBase;

      connBadge.textContent = 'Linked';
      connBadge.className = 'badge badge-on';
      showFeedback('BakaCodes account linked!', false);
      await init();
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Could not link BakaCodes tab.',
        true
      );
    }
  });

  syncBtn.addEventListener('click', async () => {
    if (!activeTab || !activeTab.id || !storedToken) return;
    syncBtn.disabled = true;
    syncBtn.textContent = 'Syncing…';

    try {
      const extractRes = await api.tabs.sendMessage(activeTab.id, {
        type: 'BAKACODES_EXTRACT',
      });

      if (!extractRes || !extractRes.ok || !extractRes.data) {
        throw new Error(
          (extractRes && extractRes.error) || 'Could not read this page.'
        );
      }

      const res = await fetch(`${storedApiBase}/extension/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${storedToken}`,
        },
        body: JSON.stringify(extractRes.data),
      });

      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(
          (payload.error && payload.error.message) || 'Sync failed.'
        );
      }

      const info = payload.data;
      showFeedback(
        `Synced ${info.platformId}: ${info.matchedProblemsCount} sheet problem(s) matched${
          info.profileUpdated ? ' & profile stats updated' : ''
        }.`,
        false
      );
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Sync failed. Refresh the page and retry.',
        true
      );
    } finally {
      syncBtn.disabled = false;
      syncBtn.textContent = 'Sync Current Page';
    }
  });

  void init();
})();
