/* ===== App Store Promo - Script ===== */

(function () {
  const MIN_TEST_DAYS = 7; // Feedback only accepted after 1 week of testing

  /* =======================================================
     APP DATA + STORE DETAIL PAGE
     ======================================================= */
  const cards = Array.from(document.querySelectorAll('.app-card'));
  const appData = new Map(); // name -> app object

  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const REVIEWERS = [
    { name: 'Alex M.', avatar: '😀' },
    { name: 'Priya S.', avatar: '😊' },
    { name: 'Sam K.', avatar: '😎' },
    { name: 'Jordan D.', avatar: '🤓' },
    { name: 'Riley T.', avatar: '🥳' },
  ];

  const REVIEW_TEXT = [
    'Been using this every day for a couple of weeks now — it saves me a ton of time and is super easy to get going.',
    'Really clean app. The interface is straightforward and it just works without any fuss. A few more presets would make it perfect.',
    'Gave it a solid week before writing this. Fast, no crashes, and the daily goal tracker keeps me consistent.',
    'Works well overall. Sync between my phone and tablet is instant, which I did not expect at this price point.',
    'Great little tool. I would love a widget for the home screen, but otherwise it has become part of my daily routine.',
  ];

  const FEATURES = [
    'Fast and lightweight — no bloat',
    'Works offline, syncs when you reconnect',
    'Dark mode and clean, simple design',
    'Free to use, no account required',
    'Regular updates based on tester feedback',
  ];

  cards.forEach(card => {
    const name = card.dataset.name;
    const rating = parseFloat(card.querySelector('.row-score').textContent) + (Math.random() * 0.2 - 0.1);
    const ratingText = rating.toFixed(1);
    const testers = randomInt(20, 400);
    const goalTarget = testers + randomInt(30, 150);

    const icon = card.querySelector('.row-icon');
    const g1 = icon.style.getPropertyValue('--g1') || '#7c3aed';
    const g2 = icon.style.getPropertyValue('--g2') || '#ec4899';

    const app = {
      name: name,
      emoji: card.dataset.emoji,
      cat: card.dataset.cat,
      desc: card.dataset.desc,
      dev: card.querySelector('.row-dev').textContent,
      url: card.querySelector('.install').getAttribute('href'),
      g1: g1,
      g2: g2,
      rating: ratingText,
      testers: testers,
      goalTarget: goalTarget,
      downloads: randomInt(12, 900) + 'K+',
      card: card,
    };
    appData.set(name, app);

    // Row rating + tester count
    card.querySelector('.row-rating').textContent = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
    card.querySelector('.row-score').textContent = ratingText;
    card.querySelector('.row-tests').textContent = '👥 ' + testers.toLocaleString();
  });

  /* ---- Render the store detail page ---- */
  const detail = {
    icon: document.getElementById('detail-icon'),
    topTitle: document.getElementById('detail-top-title'),
    name: document.getElementById('detail-name'),
    dev: document.getElementById('detail-dev'),
    category: document.getElementById('detail-category'),
    rating: document.getElementById('detail-rating'),
    downloads: document.getElementById('detail-downloads'),
    tests: document.getElementById('detail-tests'),
    install: document.getElementById('detail-install'),
    about: document.getElementById('detail-about'),
    features: document.getElementById('detail-features'),
    shots: document.getElementById('detail-shots'),
    bigRating: document.getElementById('detail-big-rating'),
    reviewCount: document.getElementById('detail-review-count'),
    bars: document.getElementById('detail-bars'),
    reviewAvatar: document.getElementById('review-avatar'),
    reviewName: document.getElementById('review-name'),
    reviewStars: document.getElementById('review-stars'),
    reviewText: document.getElementById('review-text'),
    goalCurrent: document.getElementById('detail-goal-current'),
    goalTarget: document.getElementById('detail-goal-target'),
    goalPct: document.getElementById('detail-goal-pct'),
    goalFill: document.getElementById('detail-goal-fill'),
  };

  const renderDetail = (app) => {
    if (!app || !detail.name) return;

    detail.icon.textContent = app.emoji;
    detail.icon.style.setProperty('--g1', app.g1);
    detail.icon.style.setProperty('--g2', app.g2);
    detail.topTitle.textContent = app.name;
    detail.name.textContent = app.name;
    detail.dev.textContent = app.dev;
    detail.category.textContent = app.cat;
    detail.rating.textContent = app.rating + '★';
    detail.downloads.textContent = app.downloads;
    detail.tests.textContent = app.testers.toLocaleString();
    detail.install.setAttribute('href', app.url);
    detail.about.textContent = app.desc;

    // Screenshots (emoji mockups)
    detail.shots.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const shot = document.createElement('div');
      shot.className = 'shot';
      shot.style.setProperty('--g1', app.g1);
      shot.style.setProperty('--g2', app.g2);
      shot.innerHTML =
        '<div class="shot-bar"><span></span><span></span></div>' +
        '<div class="shot-emoji">' + app.emoji + '</div>' +
        '<div class="shot-lines"><i></i><i></i><i></i></div>' +
        (i % 2 === 0 ? '<div class="shot-card"></div>' : '');
      detail.shots.appendChild(shot);
    }

    // Feature list
    detail.features.innerHTML = '';
    FEATURES.forEach(f => {
      const li = document.createElement('li');
      li.textContent = f;
      detail.features.appendChild(li);
    });

    // Ratings bars
    const r = parseFloat(app.rating);
    const dist = [
      Math.round(Math.max(6, (r - 3) * 34)),
      Math.round(Math.max(8, (r - 3.5) * 26)),
      Math.round(Math.max(6, (r - 2) * 14)),
      Math.round(Math.max(3, (r - 3) * 8)),
      Math.max(2, Math.round((5 - r) * 8)),
    ];
    const totalPct = dist.reduce((a, b) => a + b, 0);
    detail.bars.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const row = document.createElement('div');
      row.className = 'rbar';
      const pct = Math.round((dist[i] / totalPct) * 100);
      row.innerHTML =
        '<span>' + (5 - i) + '</span>' +
        '<span class="rbar-track"><span class="rbar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="rbar-label">' + pct + '%</span>';
      detail.bars.appendChild(row);
    }

    detail.bigRating.textContent = app.rating;
    detail.reviewCount.textContent = (randomInt(80, 4200)).toLocaleString() + ' reviews';

    // A sample review
    const rev = REVIEWERS[randomInt(0, REVIEWERS.length - 1)];
    detail.reviewAvatar.textContent = rev.avatar;
    detail.reviewName.textContent = rev.name;
    detail.reviewStars.textContent = '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
    detail.reviewText.textContent = REVIEW_TEXT[randomInt(0, REVIEW_TEXT.length - 1)];

    // Goal
    const pct = Math.min(100, Math.round((app.testers / app.goalTarget) * 100));
    detail.goalCurrent.textContent = app.testers.toLocaleString();
    detail.goalTarget.textContent = app.goalTarget.toLocaleString();
    detail.goalPct.textContent = pct + '%';
    detail.goalFill.style.width = pct + '%';

    // Highlight the selected row
    cards.forEach(c => c.classList.toggle('selected', c === app.card));
  };

  let selectedApp = null;
  const firstCard = cards[0];
  if (firstCard) {
    selectedApp = appData.get(firstCard.dataset.name);
    renderDetail(selectedApp);
  }

  // Tap a row to open its store page
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.install')) return; // let the Install button work
      const app = appData.get(card.dataset.name);
      if (!app) return;
      selectedApp = app;
      renderDetail(app);
      document.getElementById('store').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* =======================================================
     LIVE ONLINE COUNT
     ======================================================= */
  const countEl = document.getElementById('online-count');
  if (countEl) {
    const countSpan = countEl.querySelector('.count');
    const updateCount = () => {
      countSpan.textContent = randomInt(50, 100);
    };
    updateCount();
    setInterval(updateCount, 2000);
  }

  /* =======================================================
     OVERALL TESTER GOAL
     ======================================================= */
  const GOAL_TARGET = 500;
  const goalEl = document.getElementById('goal');
  if (goalEl) {
    const currentEl = document.getElementById('goal-current');
    const targetEl = document.getElementById('goal-target');
    const fillEl = document.getElementById('goal-fill');
    const badgeEl = document.getElementById('goal-badge');
    const noteEl = document.getElementById('goal-note');

    targetEl.textContent = GOAL_TARGET;
    let current = randomInt(300, 461);

    const renderGoal = () => {
      const pct = Math.min(100, Math.round((current / GOAL_TARGET) * 100));
      currentEl.textContent = current;
      fillEl.style.width = pct + '%';

      if (current >= GOAL_TARGET) {
        badgeEl.textContent = 'Goal reached! 🎉';
        noteEl.textContent = 'Amazing! You helped us hit the goal — keep testing!';
      } else {
        const remaining = GOAL_TARGET - current;
        badgeEl.textContent = pct >= 85 ? 'Almost there!' : (pct >= 60 ? 'Great progress' : 'Let’s go!');
        noteEl.textContent = 'Only ' + remaining + ' more tester' + (remaining === 1 ? '' : 's') +
          ' to reach the goal — test an app now!';
      }
    };

    renderGoal();
    setInterval(() => {
      if (current < GOAL_TARGET) {
        current += Math.random() < 0.5 ? 1 : 0;
        renderGoal();
      }
    }, 4000);
  }

  /* =======================================================
     CATEGORY FILTER + SEARCH
     ======================================================= */
  const chips = document.querySelectorAll('.chip');
  const groups = document.querySelectorAll('.category-group');
  const searchInput = document.getElementById('app-search');
  const searchClear = document.getElementById('search-clear');
  const searchCount = document.getElementById('search-count');

  if (chips.length && groups.length) {
    const filterState = { category: 'all', query: '' };

    groups.forEach(group => {
      const count = group.querySelectorAll('.app-card').length;
      const label = group.querySelector('.category-count');
      if (label) label.textContent = count + (count === 1 ? ' app' : ' apps');

      const chip = document.querySelector('.chip[data-filter="' + group.dataset.category + '"]');
      if (chip) {
        const badge = document.createElement('span');
        badge.className = 'chip-count';
        badge.textContent = count;
        chip.appendChild(badge);
      }
    });

    const total = cards.length;
    const allChip = document.querySelector('.chip[data-filter="all"]');
    if (allChip) {
      const badge = document.createElement('span');
      badge.className = 'chip-count';
      badge.textContent = total;
      allChip.appendChild(badge);
    }

    const cardMeta = new Map();
    cards.forEach(card => {
      cardMeta.set(card, (card.dataset.name + ' ' + card.dataset.desc + ' ' + card.dataset.cat + ' ' +
        card.querySelector('.row-dev').textContent).toLowerCase());
    });

    const applyFilters = () => {
      let visible = 0;

      groups.forEach(group => {
        const groupMatches = filterState.category === 'all' || group.dataset.category === filterState.category;
        let groupVisible = 0;

        group.querySelectorAll('.app-card').forEach(card => {
          const haystack = cardMeta.get(card) || '';
          const match = groupMatches && (!filterState.query || haystack.indexOf(filterState.query) !== -1);
          card.hidden = !match;
          if (match) groupVisible++;
        });

        group.hidden = groupVisible === 0;
        visible += groupVisible;
      });

      if (searchCount) {
        searchCount.textContent = visible + (visible === 1 ? ' app' : ' apps') +
          (filterState.query ? ' found' : '');
      }
    };

    const selectCategory = (filter) => {
      filterState.category = filter;
      chips.forEach(c => {
        const isActive = c.dataset.filter === filter;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      applyFilters();
    };

    chips.forEach(chip => {
      chip.addEventListener('click', () => selectCategory(chip.dataset.filter));
    });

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

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          searchInput.value = '';
          filterState.query = '';
          if (searchClear) searchClear.hidden = true;
          applyFilters();
        }
      });
    }

    applyFilters();
  }

  /* =======================================================
     BOTTOM NAVIGATION
     ======================================================= */
  const bnItems = document.querySelectorAll('.bn-item');
  const setActiveNav = (nav) => {
    bnItems.forEach(i => i.classList.toggle('active', i.dataset.nav === nav));
  };

  bnItems.forEach(item => {
    item.addEventListener('click', () => {
      const nav = item.dataset.nav;
      setActiveNav(nav);

      if (nav === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (nav === 'games') {
        const chip = document.querySelector('.chip[data-filter="games"]');
        if (chip) chip.click();
        document.getElementById('apps').scrollIntoView({ behavior: 'smooth' });
      } else if (nav === 'apps') {
        const chip = document.querySelector('.chip[data-filter="all"]');
        if (chip) chip.click();
        document.getElementById('apps').scrollIntoView({ behavior: 'smooth' });
      } else if (nav === 'search') {
        const s = document.getElementById('app-search');
        if (s) {
          s.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => s.focus(), 400);
        }
      } else if (nav === 'feedback') {
        document.getElementById('feedback').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Keep the nav in sync with where the user is on the page
  const navSections = {
    home: document.getElementById('store'),
    apps: document.getElementById('apps'),
    feedback: document.getElementById('feedback'),
  };
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      for (const key in navSections) {
        if (navSections[key] === entry.target && key !== 'search' && key !== 'games') {
          setActiveNav(key);
        }
      }
    });
  }, { threshold: 0.25 });
  Object.keys(navSections).forEach(key => {
    if (navSections[key]) navObserver.observe(navSections[key]);
  });

  /* =======================================================
     BACK TO TOP
     ======================================================= */
  const toTop = document.getElementById('to-top');
  if (toTop) {
    const toggleToTop = () => {
      if (window.scrollY > 600) {
        toTop.hidden = false;
        requestAnimationFrame(() => toTop.classList.add('show'));
      } else {
        toTop.classList.remove('show');
        setTimeout(() => { if (window.scrollY <= 600) toTop.hidden = true; }, 250);
      }
    };
    window.addEventListener('scroll', toggleToTop, { passive: true });
    toggleToTop();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* =======================================================
     FEEDBACK COLUMN
     Requires the tester to have used the app for >= 1 week
     ======================================================= */
  const form = document.getElementById('feedback-form');
  if (form) {
    const appSelect = document.getElementById('fb-app');
    const daysInput = document.getElementById('fb-days');
    const daysHint = document.getElementById('fb-days-hint');
    const textInput = document.getElementById('fb-text');
    const starWrap = document.getElementById('fb-stars');
    const errorEl = document.getElementById('fb-error');
    const successEl = document.getElementById('fb-success');
    const listEl = document.getElementById('fb-list');
    const honestCheck = document.getElementById('fb-honest');
    let rating = 0;

    // Populate app dropdown
    appData.forEach(app => {
      const opt = document.createElement('option');
      opt.value = app.name;
      opt.textContent = app.name;
      appSelect.appendChild(opt);
    });

    // Star picker
    const stars = starWrap.querySelectorAll('.star');
    const paintStars = value => {
      stars.forEach(s => {
        const v = Number(s.dataset.value);
        s.classList.toggle('active', v <= value);
        s.setAttribute('aria-checked', v === value ? 'true' : 'false');
      });
    };
    stars.forEach(star => {
      star.addEventListener('click', () => {
        rating = Number(star.dataset.value);
        paintStars(rating);
      });
      star.addEventListener('mouseenter', () => paintStars(Number(star.dataset.value)));
    });
    starWrap.addEventListener('mouseleave', () => paintStars(rating));

    // Live validation hint
    const updateDaysHint = () => {
      const days = parseInt(daysInput.value, 10);
      daysHint.classList.remove('ok', 'warn');
      if (!days || isNaN(days)) {
        daysHint.textContent = 'Minimum ' + MIN_TEST_DAYS + ' days of testing required before feedback.';
      } else if (days < MIN_TEST_DAYS) {
        daysHint.textContent = '⏳ ' + (MIN_TEST_DAYS - days) + ' more day' + (MIN_TEST_DAYS - days === 1 ? '' : 's') +
          ' of testing needed (minimum ' + MIN_TEST_DAYS + ' days).';
        daysHint.classList.add('warn');
      } else {
        daysHint.textContent = '✅ ' + days + ' days of testing — you’re eligible to give feedback!';
        daysHint.classList.add('ok');
      }
    };
    daysInput.addEventListener('input', updateDaysHint);

    // Selecting an app in the dropdown updates the store detail view too
    appSelect.addEventListener('change', () => {
      const app = appData.get(appSelect.value);
      if (app) {
        selectedApp = app;
        renderDetail(app);
      }
    });

    const showError = msg => {
      errorEl.textContent = msg;
      errorEl.hidden = false;
      successEl.hidden = true;
    };

    // Feedback storage
    const STORAGE_KEY = 'app-promo-feedback';
    const loadFeedback = () => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) { return []; }
    };
    const saveFeedback = list => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    };

    const renderFeedback = () => {
      const items = loadFeedback();
      listEl.innerHTML = '';
      if (!items.length) {
        const li = document.createElement('li');
        li.className = 'fb-empty';
        li.textContent = 'No feedback yet — be the first!';
        listEl.appendChild(li);
        return;
      }
      items.slice(0, 6).forEach(item => {
        const li = document.createElement('li');
        const head = document.createElement('div');
        head.className = 'fb-item-head';

        const app = document.createElement('span');
        app.className = 'fb-app';
        app.textContent = item.app;

        const starLine = document.createElement('span');
        starLine.className = 'fb-stars';
        starLine.textContent = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);

        const meta = document.createElement('span');
        meta.className = 'fb-meta';
        meta.textContent = item.days + ' days tested';

        head.appendChild(app);
        head.appendChild(starLine);
        head.appendChild(meta);

        const text = document.createElement('p');
        text.className = 'fb-text';
        text.textContent = item.text;

        li.appendChild(head);
        li.appendChild(text);
        listEl.appendChild(li);
      });
    };

    renderFeedback();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errorEl.hidden = true;
      successEl.hidden = true;

      const appName = appSelect.value;
      const days = parseInt(daysInput.value, 10);
      const text = textInput.value.trim();

      if (!appName) { showError('Please choose which app you tested.'); return; }
      if (!days || isNaN(days)) { showError('Please enter how many days you tested the app.'); return; }
      if (days < MIN_TEST_DAYS) {
        showError('⏳ Please test the app for at least 1 week (' + MIN_TEST_DAYS + ' days) before giving feedback. You’ve tested it for ' +
          days + ' day' + (days === 1 ? '' : 's') + '.');
        return;
      }
      if (!rating) { showError('Please give a star rating out of 5.'); return; }
      if (text.length < 10) { showError('Please add a little more detail (at least 10 characters).'); return; }
      if (honestCheck && !honestCheck.checked) {
        showError('Please confirm you tested the app for at least 1 week and that your feedback is honest.');
        return;
      }

      // Save
      const items = loadFeedback();
      items.unshift({ app: appName, days: days, rating: rating, text: text, date: new Date().toISOString() });
      saveFeedback(items);
      renderFeedback();

      // Bump that app's tester count + goal progress, and refresh the detail view
      const entry = appData.get(appName);
      if (entry) {
        entry.testers += 1;
        const formatted = entry.testers.toLocaleString();
        entry.card.querySelector('.row-tests').textContent = '👥 ' + formatted;
        if (selectedApp && selectedApp.name === appName) renderDetail(entry);
      }

      successEl.textContent = '🎉 Thanks! Your feedback for ' + appName + ' has been recorded. Keep testing!';
      successEl.hidden = false;

      form.reset();
      rating = 0;
      paintStars(0);
      updateDaysHint();
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
