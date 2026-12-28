/* ===== Dreamers and Doers — updates feed ===== */

(function () {
  /* =======================================================
     HELPERS
     ======================================================= */
  const esc = str => String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const TAG_LABELS = { release: 'Release', dev: 'Development', news: 'News' };
  const TAG_CLASSES = { release: 'is-release', dev: 'is-dev', news: 'is-news' };
  const TAB_LABELS = { all: 'News', release: 'Releases' };

  const ADMIN = { name: 'Dreamers and Doers', handle: '@dreamersanddoers', initial: 'D' };

  /* =======================================================
     DAY / NIGHT MODE
     ======================================================= */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  const applyTheme = theme => {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('dd-theme', theme); } catch (e) { /* ignore */ }
    if (themeToggle) {
      const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1220' : '#ffffff');
  };

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  /* =======================================================
     SIMULATED LIVE VIEWER COUNT (50–200, drifts over time)
     ======================================================= */
  const onlineEl = document.getElementById('online-count');

  const ONLINE_MIN = 50;
  const ONLINE_MAX = 200;

  if (onlineEl) {
    let online = ONLINE_MIN + Math.floor(Math.random() * (ONLINE_MAX - ONLINE_MIN + 1));
    onlineEl.textContent = online;

    const renderOnline = next => {
      if (next === online) return;
      online = next;
      onlineEl.textContent = online;
      // restart the tick animation on every change
      onlineEl.classList.remove('tick');
      void onlineEl.offsetWidth;
      onlineEl.classList.add('tick');
    };

    const stepOnline = () => {
      // Mostly small moves, occasional bigger jumps — like a real viewer count
      let delta;
      if (Math.random() < 0.12) {
        delta = Math.round(6 + Math.random() * 14) * (Math.random() < 0.5 ? -1 : 1);
      } else {
        delta = Math.round(Math.random() * 7 - 3);
        if (delta === 0) delta = Math.random() < 0.5 ? -1 : 1;
      }
      let next = online + delta;
      // Bounce softly off the range edges instead of pinning to them
      if (next < ONLINE_MIN) next = ONLINE_MIN + Math.floor(Math.random() * 6);
      if (next > ONLINE_MAX) next = ONLINE_MAX - Math.floor(Math.random() * 6);
      renderOnline(next);
      scheduleOnline();
    };

    const scheduleOnline = () => {
      setTimeout(stepOnline, 2500 + Math.random() * 3500); // 2.5–6 s
    };

    scheduleOnline();
  }

  /* =======================================================
     DATA: apps.json (app info) + posts.json (posts & replies)
     ======================================================= */
  const loadJson = async url => {
    try {
      const res = await fetch(url + '?v=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  };

  // App lookup: pkg / exact name / partial name
  let APP_LIST = [];
  const appIndex = { byPkg: {}, byName: {} };

  const indexApps = list => {
    APP_LIST = list || [];
    APP_LIST.forEach(a => {
      if (a.pkg) appIndex.byPkg[a.pkg] = a;
      if (a.name) appIndex.byName[a.name.toLowerCase()] = a;
    });
  };

  const findApp = key => {
    if (!key) return null;
    const k = String(key).trim();
    if (appIndex.byPkg[k]) return appIndex.byPkg[k];
    const lower = k.toLowerCase();
    if (appIndex.byName[lower]) return appIndex.byName[lower];
    const exact = APP_LIST.find(a => (a.name || '').toLowerCase() === lower);
    if (exact) return exact;
    return APP_LIST.find(a => (a.name || '').toLowerCase().indexOf(lower) !== -1) || null;
  };

  /* =======================================================
     LOCAL STATE (likes + user replies), keyed by post index
     ======================================================= */
  const LOCAL_KEY = 'dd-feed-state';
  const loadLocal = () => {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') || {}; } catch (e) { return {}; }
  };
  const saveLocal = state => {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };
  let localState = loadLocal();

  /* =======================================================
     FEED RENDER
     ======================================================= */
  const postList = document.getElementById('post-list');
  const emptyState = document.getElementById('empty-state');
  const feedTabs = Array.from(document.querySelectorAll('.feed-tab'));
  const sideLinks = Array.from(document.querySelectorAll('.side-link'));

  let allPosts = [];
  let activeTab = 'all';

  // open state per post (whether replies are shown)
  const openReplies = new Set();
  // expanded app description per post
  const expandedDesc = new Set();

  const formatDate = iso => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const sameYear = d.getFullYear() === new Date().getFullYear();
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      ...(sameYear ? {} : { year: 'numeric' }),
    });
  };

  const timeAgo = iso => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const secs = Math.max(0, (Date.now() - d.getTime()) / 1000);
    if (secs < 60) return 'just now';
    if (secs < 3600) return Math.floor(secs / 60) + 'm';
    if (secs < 86400) return Math.floor(secs / 3600) + 'h';
    if (secs < 86400 * 7) return Math.floor(secs / 86400) + 'd';
    return formatDate(iso);
  };

  // Escape text, then turn bare URLs into links
  const linkify = text => esc(text).replace(/(https?:\/\/[^\s<]+)/g, url => {
    const clean = url.replace(/[.,;:!?)]+$/, '');
    const trail = url.slice(clean.length);
    return '<a href="' + clean + '" target="_blank" rel="noopener noreferrer">' + clean + '</a>' + trail;
  });

  const postId = post => post.id || (post.key || (post.text || '').slice(0, 60));

  // Normalise a post object
  const normalisePost = (post, i) => {
    if (typeof post === 'string') post = { text: post };
    const p = Object.assign({}, post);
    p._id = p.id || ('p' + i);
    p.replies = Array.isArray(post.replies) ? post.replies.map(r => {
      if (typeof r === 'string') return { text: r, admin: true };
      return Object.assign({}, r, { admin: r.admin === true || (!r.name && !r.date) });
    }) : [];
    return p;
  };

  // Replies: server-provided replies (admin) + local user replies (stored in localStorage)
  const getReplies = post => {
    const local = localState[post._id] && Array.isArray(localState[post._id].replies) ? localState[post._id].replies : [];
    const merged = post.replies.map(r => Object.assign({}, r));
    local.forEach(r => merged.push(r));
    merged.sort((a, b) => {
      const ta = new Date(a.date || 0).getTime() || 0;
      const tb = new Date(b.date || 0).getTime() || 0;
      return ta - tb;
    });
    return merged;
  };

  const renderAppCard = post => {
    const app = findApp(post.app || post.pkg);
    if (!app) return '';

    const desc = app.desc || '';
    const expanded = expandedDesc.has(post._id);
    const char = (app.name || 'A').charAt(0).toUpperCase();

    let html = '<div class="app-card">';
    html += '<div class="app-cover">' +
      '<div class="app-icon" aria-hidden="true">' + esc(char) + '</div>' +
      '<div class="app-cover-text">' +
        '<div class="app-title">' + esc(app.name) + '</div>' +
        '<div class="app-sub">' +
          (app.category ? '<span class="app-chip">' + esc(app.category) + '</span>' : '') +
          (app.rating ? '<span class="app-chip">Rated ' + esc(app.rating) + '</span>' : '') +
          '<span>Free on Google Play</span>' +
        '</div>' +
      '</div>' +
    '</div>';

    html += '<div class="app-card-body">';
    if (post.tag) {
      html += '<span class="post-tag ' + (TAG_CLASSES[post.tag] || '') + '">' +
        esc(TAG_LABELS[post.tag] || post.tag) + '</span>';
    }
    if (desc) {
      html += '<div class="app-desc-wrap' + (expanded ? ' expanded' : '') + '" data-desc-wrap>' +
        '<div class="app-desc" data-desc>' + esc(desc) + '</div>' +
      '</div>';
      if (desc.length > 180) {
        html += '<button type="button" class="app-expand" data-expand="' + esc(post._id) + '" aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
          (expanded ? 'Show less' : 'Read more') + '</button>';
      }
    }
    html += '<div class="app-actions">' +
      '<a class="app-install" href="' + esc(app.url) + '" target="_blank" rel="noopener noreferrer">Install on Google Play</a>' +
      '<a class="app-store-link" href="' + esc(app.url) + '" target="_blank" rel="noopener noreferrer">App details</a>' +
    '</div>';
    html += '</div>';
    html += '</div>';
    return html;
  };

  const renderReplies = post => {
    const replies = getReplies(post);
    const count = replies.length;

    let html = '<div class="replies" data-replies hidden>';
    if (!count) {
      html += '<p class="replies-empty">No replies yet — be the first to reply.</p>';
    } else {
      replies.forEach(r => {
        const name = r.name || 'Tester';
        const initial = (r.initial || name.charAt(0) || 'T').toUpperCase();
        html += '<div class="reply' + (r.admin ? ' is-admin' : '') + '">' +
          '<div class="reply-avatar" aria-hidden="true">' + esc(initial) + '</div>' +
          '<div class="reply-body">' +
            '<div class="reply-meta">' +
              '<span class="reply-name">' + esc(name) + '</span>' +
              (r.admin ? '<span class="reply-badge">Admin</span>' : '') +
              (r.date ? '<span class="reply-time">' + esc(timeAgo(r.date)) + '</span>' : '') +
            '</div>' +
            '<p class="reply-text">' + linkify(r.text || '') + '</p>' +
          '</div>' +
        '</div>';
      });
    }
    html += '</div>';

    html += '<form class="reply-form" data-reply-form="' + esc(post._id) + '">' +
      '<span class="reply-avatar-me" aria-hidden="true">You</span>' +
      '<input type="text" class="reply-input" name="reply" placeholder="Post your reply…" aria-label="Post your reply" maxlength="280" autocomplete="off" enterkeyhint="send">' +
      '<button type="submit" class="reply-send" disabled>Reply</button>' +
    '</form>';

    return html;
  };

  const renderPosts = () => {
    if (!postList) return;
    postList.innerHTML = '';

    // Pinned posts float to the top of the current tab
    // "all" is shown as the News tab — it contains every post
    const shown = allPosts
      .filter(p => activeTab === 'all' || p.tag === activeTab)
      .slice()
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    if (!allPosts.length) {
      if (emptyState) emptyState.hidden = false;
      postList.hidden = true;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    postList.hidden = false;

    if (!shown.length) {
      const end = document.createElement('p');
      end.className = 'feed-end';
      end.textContent = 'No ' + (TAB_LABELS[activeTab] || TAG_LABELS[activeTab] || '').toLowerCase() + ' updates yet.';
      postList.appendChild(end);
      return;
    }

    shown.forEach(post => {
      const article = document.createElement('article');
      article.className = 'post' + (post.pinned ? ' is-pinned' : '');
      article.dataset.post = post._id;

      const local = localState[post._id] || {};
      const liked = !!local.liked;
      const baseLikes = Number(post.likes) || 0;
      const baseRetweets = Number(post.retweets) || 0;
      const replies = getReplies(post);
      const repliesOpen = openReplies.has(post._id);

      let html = '<div class="post-avatar" aria-hidden="true">D</div><div class="post-body">';

      if (post.pinned) {
        html += '<div class="post-pinned">' +
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>' +
          'Pinned</div>';
      }

      html += '<div class="post-meta">' +
        '<span class="post-name">' + esc(ADMIN.name) + '</span>' +
        '<span class="post-handle">' + esc(ADMIN.handle) + '</span>' +
        '<span class="post-dot">·</span>' +
        '<span class="post-time">' + esc(post.timeText || formatDate(post.date)) + '</span>' +
        '</div>';

      html += '<p class="post-text">' + linkify(post.text || '') + '</p>';

      // App info card
      html += renderAppCard(post);

      // Tags row (only if a tag exists and there's no app card, otherwise tag sits above card)
      if (post.tag && !(post.app || post.pkg)) {
        html += '<div class="post-tags"><span class="post-tag ' + (TAG_CLASSES[post.tag] || '') + '">' +
          esc(TAG_LABELS[post.tag] || post.tag) + '</span></div>';
      }

      // Actions
      html += '<div class="post-actions">' +
        '<button type="button" class="action-btn" data-action="reply" data-post="' + esc(post._id) + '" aria-expanded="' + (repliesOpen ? 'true' : 'false') + '" aria-label="Reply">' +
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>' +
          '<span data-reply-count>' + replies.length + '</span>' +
        '</button>' +
        '<button type="button" class="action-btn' + (liked ? ' liked' : '') + '" data-action="like" data-post="' + esc(post._id) + '" aria-pressed="' + (liked ? 'true' : 'false') + '" aria-label="Like">' +
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="' + (liked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>' +
          '<span data-like-count>' + (baseLikes + (liked ? 1 : 0)) + '</span>' +
        '</button>' +
        '<button type="button" class="action-btn" data-action="share" data-post="' + esc(post._id) + '" aria-label="Share">' +
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13"/></svg>' +
          '<span>' + baseRetweets + '</span>' +
        '</button>' +
      '</div>';

      html += renderReplies(post);
      if (repliesOpen) {
        // will unhide below
      }

      html += '</div>';
      article.innerHTML = html;

      if (repliesOpen) {
        const box = article.querySelector('[data-replies]');
        if (box) box.hidden = false;
      }

      postList.appendChild(article);
    });
  };

  /* =======================================================
     POST INTERACTIONS (event delegation)
     ======================================================= */
  const findPost = id => allPosts.find(p => p._id === id);

  const updateReplyCount = (article, count) => {
    const el = article.querySelector('[data-reply-count]');
    if (el) el.textContent = count;
  };

  if (postList) {
    // Like / reply toggle
    postList.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const action = btn.dataset.action;
        const id = btn.dataset.post;
        const post = findPost(id);
        if (!post) return;
        const article = btn.closest('.post');

        if (action === 'like') {
          localState[id] = localState[id] || {};
          localState[id].liked = !localState[id].liked;
          saveLocal(localState);
          renderPosts();
          return;
        }

        if (action === 'reply') {
          if (openReplies.has(id)) openReplies.delete(id); else openReplies.add(id);
          renderPosts();
          if (openReplies.has(id)) {
            const form = postList.querySelector('.post[data-post="' + CSS.escape(id) + '"] .reply-form');
            if (form) {
              const input = form.querySelector('.reply-input');
              const box = form.closest('.post').querySelector('[data-replies]');
              if (box) box.hidden = false;
              if (input) input.focus();
            }
          }
          return;
        }

        if (action === 'share') {
          const url = location.href.split('#')[0] + '#post-' + encodeURIComponent(id);
          const share = async () => {
            try {
              if (navigator.share) { await navigator.share({ title: 'Dreamers and Doers', text: (post.text || '').slice(0, 120), url: url }); }
              else if (navigator.clipboard) { await navigator.clipboard.writeText(url); }
            } catch (err) { /* ignore */ }
          };
          share();
          return;
        }
      }

      // Expand/collapse app description
      const expandBtn = e.target.closest('[data-expand]');
      if (expandBtn) {
        const id = expandBtn.dataset.expand;
        if (expandedDesc.has(id)) expandedDesc.delete(id); else expandedDesc.add(id);
        renderPosts();
        return;
      }
    });

    // Reply form input: enable/disable send button
    postList.addEventListener('input', e => {
      const input = e.target.closest('.reply-input');
      if (!input) return;
      const form = input.closest('.reply-form');
      const send = form && form.querySelector('.reply-send');
      if (send) send.disabled = !input.value.trim();
    });

    // Submit reply
    postList.addEventListener('submit', e => {
      const form = e.target.closest('.reply-form');
      if (!form) return;
      e.preventDefault();
      const id = form.dataset.replyForm;
      const post = findPost(id);
      if (!post) return;
      const input = form.querySelector('.reply-input');
      const text = (input.value || '').trim();
      if (!text) return;

      localState[id] = localState[id] || {};
      localState[id].replies = localState[id].replies || [];
      localState[id].replies.push({
        name: 'You',
        initial: 'Y',
        text: text,
        date: new Date().toISOString(),
        admin: false,
      });
      saveLocal(localState);
      openReplies.add(id);
      renderPosts();

      // keep focus on the reply input for the same post
      const newForm = postList.querySelector('.post[data-post="' + CSS.escape(id) + '"] .reply-form .reply-input');
      if (newForm) newForm.focus();
    });
  }

  /* =======================================================
     TABS
     ======================================================= */
  const setTab = tab => {
    activeTab = tab;
    renderPosts();

    feedTabs.forEach(t => {
      const isActive = t.dataset.tab === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    sideLinks.forEach(link => link.classList.toggle('active', link.dataset.tab === tab));

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  feedTabs.forEach(tab => tab.addEventListener('click', () => setTab(tab.dataset.tab)));
  sideLinks.forEach(link => link.addEventListener('click', () => setTab(link.dataset.tab)));

  /* =======================================================
     BOOT
     ======================================================= */
  const boot = async () => {
    const [appsData, postsData] = await Promise.all([loadJson('apps.json'), loadJson('posts.json')]);

    if (appsData && Array.isArray(appsData.apps)) indexApps(appsData.apps);

    let list = [];
    if (Array.isArray(postsData)) list = postsData;
    else if (postsData && Array.isArray(postsData.posts)) list = postsData.posts;

    allPosts = list
      .filter(p => p && (typeof p === 'string' || p.text))
      .map((p, i) => normalisePost(p, i));

    // One post per app: add an app post for any app that doesn't have one yet
    const covered = new Set(allPosts.map(p => findApp(p.app || p.pkg)).filter(Boolean).map(a => a.pkg));
    const missing = APP_LIST.filter(a => !covered.has(a.pkg));
    missing.reverse().forEach(a => {
      const first = (a.desc || '').split('\n')[0].trim().replace(/\s+/g, ' ');
      const summary = first.length > 150
        ? first.slice(0, first.slice(0, 150).lastIndexOf(' ')) + '…'
        : first;
      allPosts.push(normalisePost({
        id: 'auto-' + a.pkg,
        text: 'New on Google Play: ' + a.name + (summary ? '\n' + summary : '') +
          '\n\nFree to install. Test it for 7 days, then tell us what you think.',
        tag: 'release',
        app: a.name,
        date: '2026-12-28T09:00:00',
        likes: 0,
        retweets: 0,
        replies: [],
      }, allPosts.length));
    });

    renderPosts();
  };

  boot();
})();
