(function () {
  const api = typeof browser !== 'undefined' ? browser : chrome;

  function parseNumber(text) {
    if (!text) return null;
    const cleaned = String(text).replace(/,/g, '');
    const m = cleaned.match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
  }

  function extractLeetCode() {
    const solvedProblems = [];
    const seen = new Set();

    // Match problem links on leetcode.com/progress/ and leetcode.com/problemset/
    const links = document.querySelectorAll('a[href*="/problems/"]');
    links.forEach((a) => {
      const href = a.getAttribute('href') || '';
      const slugMatch = href.match(/\/problems\/([^/?#]+)/i);
      const slug = slugMatch ? slugMatch[1] : undefined;
      const rawText = (a.textContent || '').trim();
      if (!rawText && !slug) return;

      const idMatch = rawText.match(/^(\d{1,5})\s*\.\s*(.+)$/);
      const externalId = idMatch ? idMatch[1] : undefined;
      const title = idMatch ? idMatch[2].trim() : rawText;
      const dedupeKey = slug || title.toLowerCase();
      if (!dedupeKey || seen.has(dedupeKey)) return;
      seen.add(dedupeKey);

      solvedProblems.push({ externalId, title, slug });
    });

    return {
      platformId: 'leetcode',
      solvedProblems,
    };
  }

  function extractCodeChef() {
    const pathMatch = window.location.pathname.match(/\/users\/([^/?#]+)/i);
    const username = pathMatch ? decodeURIComponent(pathMatch[1]) : undefined;
    const ratingEl = document.querySelector('.rating-number');
    const rating = ratingEl ? parseNumber(ratingEl.textContent) : null;

    const starEl = document.querySelector('.rating-star');
    const rankLabel = starEl ? (starEl.textContent || '').trim() : null;

    let solvedCount = null;
    const headings = document.querySelectorAll('h3, h5, .rating-data-section');
    headings.forEach((el) => {
      const t = (el.textContent || '').trim();
      if (/total problems solved|fully solved/i.test(t)) {
        const num = parseNumber(t);
        if (num !== null) solvedCount = num;
      }
    });

    return {
      platformId: 'codechef',
      username,
      rating,
      rankLabel: rankLabel || null,
      solvedCount,
      solvedProblems: [],
    };
  }

  function extractGeeksforGeeks() {
    const pathMatch = window.location.pathname.match(/\/(?:user|profile)\/([^/?#]+)/i);
    const username = pathMatch ? decodeURIComponent(pathMatch[1]) : undefined;

    let solvedCount = null;
    const bodyText = document.body ? document.body.innerText : '';
    const solvedMatch = bodyText.match(/Problem(?:s)?\s+Solved\s*[:\n\r\s]*(\d+)/i);
    if (solvedMatch) {
      solvedCount = parseInt(solvedMatch[1], 10);
    }

    const solvedProblems = [];
    const seen = new Set();
    document.querySelectorAll('a[href*="/problems/"]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const slugMatch = href.match(/\/problems\/([^/?#]+)/i);
      const slug = slugMatch ? slugMatch[1] : undefined;
      const title = (a.textContent || '').trim();
      if (!slug || seen.has(slug)) return;
      seen.add(slug);
      solvedProblems.push({ externalId: slug, title: title || slug, slug });
    });

    return {
      platformId: 'geeksforgeeks',
      username,
      solvedCount,
      solvedProblems,
    };
  }

  function extractHackerRank() {
    const pathMatch = window.location.pathname.match(/\/(?:profile\/)?([^/?#]+)/i);
    const username = pathMatch ? decodeURIComponent(pathMatch[1]) : undefined;

    let solvedCount = null;
    const bodyText = document.body ? document.body.innerText : '';
    const solvedMatch = bodyText.match(/(\d+)\s+Challenges?\s+Solved/i);
    if (solvedMatch) {
      solvedCount = parseInt(solvedMatch[1], 10);
    }

    return {
      platformId: 'hackerrank',
      username,
      solvedCount,
      solvedProblems: [],
    };
  }

  function extractCurrentPage() {
    const host = window.location.hostname.toLowerCase();
    if (host.includes('leetcode.com')) return extractLeetCode();
    if (host.includes('codechef.com')) return extractCodeChef();
    if (host.includes('geeksforgeeks.org')) return extractGeeksforGeeks();
    if (host.includes('hackerrank.com')) return extractHackerRank();
    return null;
  }

  api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && message.type === 'BAKACODES_EXTRACT') {
      try {
        const data = extractCurrentPage();
        sendResponse({ ok: true, data });
      } catch (err) {
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : 'Extraction failed',
        });
      }
    }
    return true;
  });
})();
