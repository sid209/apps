/* ===== Dreamers and Doers — updates feed + apps list ===== */

(function () {
  /* =======================================================
     HELPERS
     ======================================================= */
  const esc = str => String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const TAG_LABELS = { release: 'Release', dev: 'Development', news: 'News' };
  const TAG_CLASSES = { release: 'is-release', dev: 'is-dev', news: 'is-news' };

  /* =======================================================
     APPS (directory used for post app cards)
     ======================================================= */
  const cards = Array.from(document.querySelectorAll('.app-card'));
  const groups = Array.from(document.querySelectorAll('.category-group'));
  const chips = Array.from(document.querySelectorAll('#filter-chips .chip'));
  const subChipRow = document.getElementById('filter-subchips');
  const subChips = Array.from(document.querySelectorAll('#filter-subchips .sub-chip'));
  const filterToggle = document.getElementById('filter-toggle');
  const filterPanel = document.getElementById('filter-panel');
  const filterBadge = document.getElementById('filter-badge');
  const searchInput = document.getElementById('app-search');
  const searchClear = document.getElementById('search-clear');
  const searchCount = document.getElementById('search-count');
  const appsCount = document.getElementById('apps-count');

  const appIndex = new Map(); // lowercase name -> { name, url }
  cards.forEach(card => {
    const link = card.querySelector('.install');
    appIndex.set(card.dataset.name.toLowerCase(), {
      name: card.dataset.name,
      url: link ? link.getAttribute('href') : '',
    });
  });

  const findApp = name => {
    if (!name) return null;
    const key = String(name).toLowerCase();
    if (appIndex.has(key)) return appIndex.get(key);
    // partial match fallback
    for (const entry of appIndex.values()) {
      if (entry.name.toLowerCase().indexOf(key) !== -1) return entry;
    }
    return null;
  };

  /* =======================================================
     SEARCH + CATEGORY FILTER (apps)
     ======================================================= */
  groups.forEach(group => {
    const groupCards = Array.from(group.querySelectorAll('.app-card'));
    const count = groupCards.length;
    const label = group.querySelector('.category-count');
    if (label) label.textContent = count + (count === 1 ? ' app' : ' apps');

    const chip = document.querySelector('.chip[data-filter="' + group.dataset.category + '"]');
    if (chip) {
      const badge = document.createElement('span');
      badge.className = 'chip-count';
      badge.textContent = count;
      chip.appendChild(badge);
    }

    const typeCounts = {};
    groupCards.forEach(card => {
      const t = card.dataset.type || '';
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });
    subChips.forEach(sub => {
      if (sub.dataset.parent !== group.dataset.category) return;
      const n = sub.dataset.type === 'all' ? count : (typeCounts[sub.dataset.type] || 0);
      const badge = document.createElement('span');
      badge.className = 'chip-count';
      badge.textContent = n;
      sub.appendChild(badge);
    });
  });

  const allChip = document.querySelector('.chip[data-filter="all"]');
  if (allChip) {
    const badge = document.createElement('span');
    badge.className = 'chip-count';
    badge.textContent = cards.length;
    allChip.appendChild(badge);
  }

  const cardMeta = new Map();
  cards.forEach(card => {
    const group = card.closest('.category-group');
    const category = group ? group.dataset.category : '';
    cardMeta.set(card, (
      card.dataset.name + ' ' +
      card.querySelector('.row-dev').textContent + ' ' +
      category + ' ' +
      (card.dataset.typeLabel || '')
    ).toLowerCase());
  });

  const filterState = { category: 'all', type: 'all', query: '' };

  const updateFilterUI = () => {
    const activeCount = (filterState.category !== 'all' ? 1 : 0) + (filterState.type !== 'all' ? 1 : 0);
    if (filterBadge) {
      filterBadge.hidden = activeCount === 0;
      filterBadge.textContent = activeCount;
    }
    if (filterToggle) {
      filterToggle.classList.toggle('has-filter', activeCount > 0);
    }
  };

  const applyFilters = () => {
    let visible = 0;

    groups.forEach(group => {
      const groupMatches = filterState.category === 'all' || group.dataset.category === filterState.category;
      let groupVisible = 0;

      group.querySelectorAll('.app-card').forEach(card => {
        const haystack = cardMeta.get(card) || '';
        const typeMatches = filterState.category === 'all' ||
          filterState.type === 'all' ||
          card.dataset.type === filterState.type;
        const match = groupMatches && typeMatches && (!filterState.query || haystack.indexOf(filterState.query) !== -1);
        card.hidden = !match;
        if (match) groupVisible++;
      });

      group.hidden = groupVisible === 0;
      visible += groupVisible;

      const countLabel = group.querySelector('.category-count');
      if (countLabel) {
        countLabel.textContent = groupVisible + (groupVisible === 1 ? ' app' : ' apps');
      }
    });

    if (searchCount) {
      searchCount.textContent = visible + (visible === 1 ? ' app' : ' apps') +
        (filterState.query ? ' found' : '');
    }
    if (appsCount) {
      appsCount.textContent = visible + ' of ' + cards.length;
    }
    updateFilterUI();
  };

  const paintSubChips = (parent, type) => {
    subChips.forEach(sub => {
      const show = parent !== 'all' && sub.dataset.parent === parent;
      sub.hidden = !show;
      const isActive = show && sub.dataset.type === type;
      sub.classList.toggle('active', isActive);
      sub.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    if (subChipRow) subChipRow.hidden = parent === 'all';
  };

  const selectCategory = filter => {
    filterState.category = filter;
    filterState.type = 'all';
    chips.forEach(chip => {
      const isActive = chip.dataset.filter === filter;
      chip.classList.toggle('active', isActive);
      chip.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    paintSubChips(filter, 'all');
    applyFilters();
  };

  const selectType = type => {
    filterState.type = type;
    paintSubChips(filterState.category, type);
    applyFilters();
  };

  chips.forEach(chip => chip.addEventListener('click', () => selectCategory(chip.dataset.filter)));
  subChips.forEach(sub => sub.addEventListener('click', () => selectType(sub.dataset.type)));

  if (filterToggle && filterPanel) {
    filterToggle.addEventListener('click', () => {
      const open = filterPanel.hidden;
      filterPanel.hidden = !open;
      filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterState.query = searchInput.value.trim().toLowerCase();
      if (searchClear) searchClear.hidden = !searchInput.value;
      applyFilters();
    });

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        filterState.query = '';
        searchClear.hidden = true;
        applyFilters();
        searchInput.focus();
      });
    }

    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        filterState.query = '';
        if (searchClear) searchClear.hidden = true;
        applyFilters();
      }
    });

    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') searchInput.blur();
    });
  }

  paintSubChips('all', 'all');
  applyFilters();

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

  const setTab = (tab, scrollToFeed) => {
    if (tab === 'apps') {
      activeTab = 'apps';
      const appsSection = document.getElementById('apps');
      if (appsSection) appsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      activeTab = tab;
      renderPosts();
      if (scrollToFeed !== false) {
        const feedEl = document.getElementById('top');
        if (feedEl) window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    const tabKey = activeTab === 'apps' ? 'apps' : activeTab;
    feedTabs.forEach(t => {
      const isActive = t.dataset.tab === tabKey;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    sideLinks.forEach(link => link.classList.toggle('active', link.dataset.tab === tabKey));
    bottomNav.forEach(item => item.classList.toggle('active', item.dataset.tab === tabKey));
  };

  feedTabs.forEach(tab => tab.addEventListener('click', () => setTab(tab.dataset.tab)));
  sideLinks.forEach(link => link.addEventListener('click', () => setTab(link.dataset.tab)));
  bottomNav.forEach(item => item.addEventListener('click', () => setTab(item.dataset.tab)));

  // Scrolling back above the apps section returns the tab to the feed view
  const feedObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && activeTab === 'apps') {
        setTab('all', false);
      }
    });
  }, { threshold: 0.05 });
  const topEl = document.getElementById('top');
  if (topEl) feedObserver.observe(topEl);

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
