(function () {
  const MAX_POSTS = 10;

  function text(selector) {
    const el = document.querySelector(selector);
    return el ? (el.textContent || '').trim() : '';
  }

  function contentByMeta(name, attr = 'property') {
    const el = document.querySelector(`meta[${attr}="${name}"]`);
    return el ? (el.getAttribute('content') || '').trim() : '';
  }

  function extractEmail(input) {
    const m = (input || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return m ? m[0] : '';
  }

  function cleanText(input) {
    return (input || '')
      .replace(/\s+/g, ' ')
      .replace(/[\u200b-\u200f]/g, '')
      .trim();
  }

  function extractFollowerFromText(input) {
    const str = cleanText(input);
    const patterns = [
      /(\d+[\d,.]*\s*[KMBkmb]?\+?)\s*(followers?|subscribers?)/i,
      /(\d+[\d,.]*\s*[万wW]?\+?)\s*(粉丝|关注者)/i,
      /(\d+[\d,.]*\s*[KMBkmb]?\+?)/
    ];
    for (const p of patterns) {
      const m = str.match(p);
      if (m && m[1]) return m[1].trim();
    }
    return '';
  }

  function extractChineseFollowerCount(input) {
    const str = cleanText(input);
    const number = '(\\d+(?:\\.\\d+)?\\s*(?:万|w|W)?\\+?)';
    const candidates = [
      new RegExp(`${number}\\s*(?:粉丝|关注者)`, 'i'),
      new RegExp(`(?:粉丝|关注者)\\s*${number}`, 'i')
    ];

    for (const pattern of candidates) {
      const m = str.match(pattern);
      if (m && m[1]) return m[1].trim();
    }

    const fragments = str
      .split(/(?=粉丝|关注者)|(?<=粉丝|关注者)|[|｜,，\n]/)
      .map((x) => x.trim())
      .filter(Boolean);

    for (let i = 0; i < fragments.length; i += 1) {
      if (!/(粉丝|关注者)/.test(fragments[i])) continue;
      const nearby = [fragments[i - 1], fragments[i], fragments[i + 1]].filter(Boolean).join(' ');
      const m = nearby.match(new RegExp(number, 'i'));
      if (m && m[1]) return m[1].trim();
    }

    return '';
  }

  function firstNonEmptyText(selectors) {
    for (const s of selectors) {
      const v = text(s);
      if (v) return cleanText(v);
    }
    return '';
  }

  function absoluteUrl(href) {
    try {
      return new URL(href, location.origin).href;
    } catch (_err) {
      return location.href;
    }
  }

  function isUsefulPostText(value) {
    const v = cleanText(value);
    if (v.length < 8) return false;
    const noisy = [
      'log in', 'sign up', 'subscribe', 'following', 'followers',
      '在小红书上有', '查看更多', '打开小红书'
    ];
    return !noisy.some((n) => v.toLowerCase().includes(n.toLowerCase()));
  }

  function uniqPosts(posts) {
    const seen = new Set();
    const out = [];
    posts.forEach((post) => {
      const title = cleanText(post.title || post.text || '');
      const url = post.url || location.href;
      if (!isUsefulPostText(title) && !post.keepWithoutTitle) return;
      const safeTitle = isUsefulPostText(title) ? title : '[Needs Review] Open post to inspect content';
      const key = `${safeTitle}__${url}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({
        title: safeTitle.slice(0, 180),
        text: cleanText(post.text || safeTitle).slice(0, 260),
        url
      });
    });
    return out.slice(0, MAX_POSTS);
  }

  function collectPostsFromLinks(selectors) {
    const posts = [];
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => {
        const title = cleanText(
          node.getAttribute('aria-label') ||
          node.getAttribute('title') ||
          node.textContent ||
          ''
        );
        const href = node.getAttribute('href') || location.href;
        posts.push({ title, text: title, url: absoluteUrl(href) });
      });
    });
    return uniqPosts(posts);
  }

  function usefulTextFromNode(node) {
    if (!node) return '';
    const parts = [
      node.getAttribute?.('aria-label'),
      node.getAttribute?.('title'),
      node.getAttribute?.('alt'),
      node.textContent
    ];

    node.querySelectorAll?.('[title], [aria-label], img[alt], [class*="title"], [class*="desc"], [class*="content"]').forEach((child) => {
      parts.push(child.getAttribute('title'));
      parts.push(child.getAttribute('aria-label'));
      parts.push(child.getAttribute('alt'));
      parts.push(child.textContent);
    });

    return cleanText(parts.filter(Boolean).join(' '));
  }

  function nearestCard(node) {
    return node.closest?.('[class*="note-item"], [class*="noteItem"], [class*="feed"], [class*="cover"], [class*="card"], section, article, li, div') || node;
  }

  function collectXiaohongshuPosts() {
    const posts = [];
    const seenUrls = new Set();
    const selectors = [
      'a[href*="/explore/"]',
      'a[href*="/discovery/item/"]',
      '[class*="note-item"] a[href]',
      '[class*="cover"] a[href]',
      '[class*="content"] a[href]'
    ];

    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => {
        const href = node.getAttribute('href') || '';
        if (!href.includes('/explore/') && !href.includes('/discovery/item/')) return;

        const url = absoluteUrl(href);
        if (seenUrls.has(url)) return;
        seenUrls.add(url);

        const card = nearestCard(node);
        const title = usefulTextFromNode(node) || usefulTextFromNode(card);
        posts.push({
          title,
          text: title,
          url,
          keepWithoutTitle: true
        });
      });
    });

    return uniqPosts(posts);
  }

  function parseX() {
    const path = location.pathname.split('/').filter(Boolean);
    const handle = path[0] && !['home', 'explore', 'notifications', 'messages', 'search', 'i'].includes(path[0])
      ? path[0]
      : '';
    const name = text('[data-testid="UserName"] span') || contentByMeta('og:title');
    const bio = text('[data-testid="UserDescription"]') || contentByMeta('description', 'name');
    const followersText = text('a[href$="/verified_followers"] span') || text('a[href$="/followers"] span') || document.body.innerText;
    const profileLink = handle ? `${location.origin}/${handle}` : location.href;
    const recentPosts = uniqPosts(
      Array.from(document.querySelectorAll('article [data-testid="tweetText"]')).map((node) => {
        const article = node.closest('article');
        const link = article ? article.querySelector('a[href*="/status/"]') : null;
        return {
          title: node.textContent,
          text: node.textContent,
          url: link ? absoluteUrl(link.getAttribute('href')) : profileLink
        };
      })
    );

    return {
      platform: 'X',
      creator_name: name || (handle ? `@${handle}` : ''),
      profile_url: profileLink,
      follower_count: extractFollowerFromText(followersText),
      profile_bio: cleanText(bio),
      recent_posts: recentPosts,
      contact_info: extractEmail(bio),
      evidence_url: location.href
    };
  }

  function parseYouTube() {
    const ogUrl = contentByMeta('og:url') || location.href;
    const title = text('#channel-name #text') || contentByMeta('og:title') || document.title;
    const subs = text('#subscriber-count') || text('yt-formatted-string#subscriber-count') || document.body.innerText;
    const bio = text('#description') || contentByMeta('description', 'name');
    const recentPosts = collectPostsFromLinks([
      'a#video-title',
      'a.yt-simple-endpoint[href*="/watch"]',
      'a[href*="/shorts/"]'
    ]);

    return {
      platform: 'YouTube',
      creator_name: cleanText(title),
      profile_url: ogUrl,
      follower_count: extractFollowerFromText(subs),
      profile_bio: cleanText(bio),
      recent_posts: recentPosts,
      contact_info: extractEmail(bio),
      evidence_url: location.href
    };
  }

  function parseXiaohongshu() {
    const title = contentByMeta('og:title') || document.title;
    const bodyText = document.body.innerText;
    const visibleBio = firstNonEmptyText([
      '[class*="user-desc"]',
      '[class*="userDesc"]',
      '[class*="profile-desc"]',
      '[class*="profileDesc"]',
      '[data-testid*="desc"]',
      '[class*="signature"]'
    ]);
    const recentPosts = collectXiaohongshuPosts();

    return {
      platform: 'Xiaohongshu',
      creator_name: cleanText(title),
      profile_url: location.href,
      follower_count: extractChineseFollowerCount(bodyText),
      profile_bio: visibleBio,
      recent_posts: recentPosts,
      contact_info: extractEmail(bodyText),
      evidence_url: location.href
    };
  }

  function parseDouyin() {
    const title = contentByMeta('og:title') || document.title;
    const bodyText = document.body.innerText;
    const visibleBio = firstNonEmptyText([
      '[data-e2e*="user-desc"]',
      '[class*="user-desc"]',
      '[class*="userDesc"]',
      '[class*="signature"]',
      '[class*="info"] [class*="desc"]'
    ]);
    const recentPosts = collectPostsFromLinks([
      'a[href*="/video/"]',
      'a[href*="/note/"]',
      'a[href*="/discover"]'
    ]);

    return {
      platform: 'Douyin',
      creator_name: cleanText(title),
      profile_url: location.href,
      follower_count: extractChineseFollowerCount(bodyText),
      profile_bio: visibleBio,
      recent_posts: recentPosts,
      contact_info: extractEmail(bodyText),
      evidence_url: location.href
    };
  }

  function parseCurrentPage() {
    const host = location.hostname;
    let captured;

    if (host.includes('x.com') || host.includes('twitter.com')) {
      captured = parseX();
    } else if (host.includes('youtube.com')) {
      captured = parseYouTube();
    } else if (host.includes('douyin.com')) {
      captured = parseDouyin();
    } else if (host.includes('xiaohongshu.com') || host.includes('xhslink.com')) {
      captured = parseXiaohongshu();
    } else {
      captured = {
        platform: 'Unknown',
        creator_name: '',
        profile_url: location.href,
        follower_count: '',
        profile_bio: '',
        recent_posts: [],
        contact_info: '',
        evidence_url: location.href
      };
    }

    const missing = [];
    if (!captured.profile_url) missing.push('profile_url');
    if (!captured.follower_count) missing.push('follower_count');
    if (!captured.creator_name) missing.push('creator_name');
    if (!captured.profile_bio) missing.push('profile_bio');
    if (!captured.recent_posts.length) missing.push('recent_posts');

    return {
      captured_profile: captured,
      parse_result: {
        status: missing.length ? 'partial' : 'success',
        missing_fields: missing,
        raw_snapshot_meta: {
          title: document.title,
          url: location.href,
          host: location.hostname,
          recent_post_count: captured.recent_posts.length
        }
      }
    };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === 'PARSE_PROFILE') {
      try {
        sendResponse({ ok: true, data: parseCurrentPage() });
      } catch (err) {
        sendResponse({ ok: false, error: String(err) });
      }
      return true;
    }
    return false;
  });
})();
