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

  /* =======================================================
     APP LOOKUP (for post app chips — names + links only)
     ======================================================= */
  const APPS = [
    { name: 'Keyword Research', url: 'https://play.google.com/store/apps/details?id=com.ytkeyword.research' },
    { name: 'Open Amazon Keyword Research', url: 'https://play.google.com/store/apps/details?id=com.openamazon.keywordresearch' },
    { name: 'Open Keyword Research Tool', url: 'https://play.google.com/store/apps/details?id=com.totallyfreekeywordresearchtool' },
    { name: 'Viral Score', url: 'https://play.google.com/store/apps/details?id=com.mediumviralscoretool.app' },
    { name: 'RedSpy • Marketplace Demand', url: 'https://play.google.com/store/apps/details?id=com.redspy.app' },
    { name: 'Open Chat 4 All', url: 'https://play.google.com/store/apps/details?id=com.develop.allchat' },
    { name: 'Open 4 All Image Enlarger', url: 'https://play.google.com/store/apps/details?id=org.example.aiimageenlarger' },
    { name: 'Focus Buddy Interval Timer', url: 'https://play.google.com/store/apps/details?id=com.focusbuddyintervaltimer.app' },
    { name: 'Daily Bible', url: 'https://play.google.com/store/apps/details?id=com.biblefirstgodfirst.daily' },
    { name: 'MANGA PICK', url: 'https://play.google.com/store/apps/details?id=com.mangapick.app' },
    { name: 'Wheel of Emotions app', url: 'https://play.google.com/store/apps/details?id=com.wheelofemotionapp.app' },
    { name: 'NumberFall: Merge Block Puzzle', url: 'https://play.google.com/store/apps/details?id=com.numberfallmergeblockpuzzle.app' },
    { name: 'Neon Smash Free Game', url: 'https://play.google.com/store/apps/details?id=com.neonsmashfreegame.app' },
    { name: 'Neon Blast: It All Free Game', url: 'https://play.google.com/store/apps/details?id=com.neonblastitallfreegame.app' },
    { name: 'Jump Baby Ghost', url: 'https://play.google.com/store/apps/details?id=com.jumpbabyghost.app' },
    { name: 'Genius Memory Pro', url: 'https://play.google.com/store/apps/details?id=com.geniusmemorypro.app' },
    { name: 'Retro Bird Migration Game', url: 'https://play.google.com/store/apps/details?id=com.retrobirdmigrationgame.app' },
  ];

  const findApp = name => {
    if (!name) return null;
    const key = String(name).toLowerCase();
    const exact = APPS.find(a => a.name.toLowerCase() === key);
    if (exact) return exact;
    return APPS.find(a => a.name.toLowerCase().indexOf(key) !== -1) || null;
  };

  /* =======================================================
     FEED (posts from posts.json)
     ======================================================= */
  const postList = document.getElementById('post-list');
  const emptyState = document.getElementById('empty-state');
  const feedTabs = Array.from(document.querySelectorAll('.feed-tab'));
  const sideLinks = Array.from(document.querySelectorAll('.side-link'));
  const bottomNav = Array.from(document.querySelectorAll('.bn-item'));

  let allPosts = [];
  let activeTab = 'all';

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

  // Escape text, then turn bare URLs into links
  const linkify = text => esc(text).replace(/(https?:\/\/[^\s<]+)/g, url => {
    const clean = url.replace(/[.,;:!?)]+$/, '');
    const trail = url.slice(clean.length);
    return '<a href="' + clean + '" target="_blank" rel="noopener noreferrer">' + clean + '</a>' + trail;
  });

  const renderPosts = () => {
    if (!postList) return;
    postList.innerHTML = '';

    const shown = allPosts.filter(p => activeTab === 'all' || p.tag === activeTab);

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
      end.textContent = 'No ' + (TAG_LABELS[activeTab] || '').toLowerCase() + ' updates yet.';
      postList.appendChild(end);
      return;
    }

    shown.forEach(post => {
      const article = document.createElement('article');
      article.className = 'post';

      let html = '<div class="post-avatar" aria-hidden="true">D</div><div class="post-body">';
      html += '<div class="post-meta">' +
        '<span class="post-name">Dreamers and Doers</span>' +
        '<span class="post-handle">@dreamersanddoers</span>' +
        '<span class="post-dot">·</span>' +
        '<span class="post-time">' + esc(post.timeText || formatDate(post.date)) + '</span>' +
        '</div>';

      html += '<p class="post-text">' + linkify(post.text || '') + '</p>';

      if (post.tag || post.app) {
        html += '<div class="post-tags">';
        if (post.tag) {
          html += '<span class="post-tag ' + (TAG_CLASSES[post.tag] || '') + '">' +
            esc(post.tagLabel || TAG_LABELS[post.tag] || post.tag) + '</span>';
        }
        const app = findApp(post.app);
        if (app) {
          html += '<a class="post-app" href="' + esc(app.url) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="post-app-mark" aria-hidden="true">' + esc(app.name.charAt(0)) + '</span>' +
            esc(app.name) + '</a>';
        } else if (post.app) {
          html += '<span class="post-app"><span class="post-app-mark" aria-hidden="true">' +
            esc(String(post.app).charAt(0).toUpperCase()) + '</span>' + esc(post.app) + '</span>';
        }
        html += '</div>';
      }

      if (post.link) {
        let linkUrl = post.link;
        if (!/^https?:\/\//i.test(linkUrl)) {
          const app = findApp(post.link);
          linkUrl = app ? app.url : '';
        }
        if (linkUrl) {
          html += '<a class="post-link" href="' + esc(linkUrl) + '" target="_blank" rel="noopener noreferrer">' +
            esc(post.linkText || 'View on Google Play') + '</a>';
        }
      }

      html += '</div>';
      article.innerHTML = html;
      postList.appendChild(article);
    });
  };

  const setTab = (tab) => {
    activeTab = tab;
    renderPosts();

    feedTabs.forEach(t => {
      const isActive = t.dataset.tab === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    sideLinks.forEach(link => link.classList.toggle('active', link.dataset.tab === tab));
    bottomNav.forEach(item => item.classList.toggle('active', item.dataset.tab === tab));

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  feedTabs.forEach(tab => tab.addEventListener('click', () => setTab(tab.dataset.tab)));
  sideLinks.forEach(link => link.addEventListener('click', () => setTab(link.dataset.tab)));
  bottomNav.forEach(item => item.addEventListener('click', () => setTab(item.dataset.tab)));

  // Load posts
  const loadPosts = async () => {
    try {
      const res = await fetch('posts.json?v=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return [];
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data.posts) ? data.posts : []);
      return list
        .filter(p => p && (typeof p === 'string' || p.text))
        .map(p => (typeof p === 'string' ? { text: p } : p));
    } catch (err) {
      return [];
    }
  };

  loadPosts().then(posts => {
    allPosts = posts;
    renderPosts();
  });

  renderPosts();
})();
