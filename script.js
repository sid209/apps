/* ===== Simple Text-Only App Promo - Script ===== */

(function () {
  const MIN_TEST_DAYS = 7; // Feedback only accepted after 1 week of testing

  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      navLinks.style.display = isExpanded ? 'none' : 'flex';

      // Animate hamburger to X
      const bars = menuToggle.querySelectorAll('span');
      if (!isExpanded) {
        bars[0].style.transform = 'translateY(7px) rotate(45deg)';
        bars[1].style.opacity = '0';
        bars[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        bars[0].style.transform = 'none';
        bars[1].style.opacity = '1';
        bars[2].style.transform = 'none';
      }
    });

    // Close menu when clicking a link (mobile)
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        navLinks.style.display = 'none';
        const bars = menuToggle.querySelectorAll('span');
        bars[0].style.transform = 'none';
        bars[1].style.opacity = '1';
        bars[2].style.transform = 'none';
      });
    });
  }

  // Smooth reveal on scroll (Intersection Observer)
  const observerOptions = {
    threshold: 0.05,
    rootMargin: '0px 0px 120px 0px',
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const revealTargets = document.querySelectorAll('.app-card, .feature-card, .cta-inner > *');
  revealTargets.forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  // Safety fallback: make sure nothing stays hidden if the observer misses it
  setTimeout(function () {
    revealTargets.forEach(function (el) {
      if (el.style.opacity !== '1') {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        observer.unobserve(el);
      }
    });
  }, 1500);

  // Simulate live online count
  const countEl = document.getElementById('online-count');
  if (countEl) {
    const countSpan = countEl.querySelector('.count');
    const updateCount = () => {
      const randomCount = Math.floor(Math.random() * (100 - 50 + 1)) + 50; // 50-100
      countSpan.textContent = randomCount;
    };
    updateCount();
    setInterval(updateCount, 2000);
  }

  // Overall tester goal tracker (hero)
  const GOAL_TARGET = 500;
  const goalEl = document.getElementById('goal');
  if (goalEl) {
    const currentEl = document.getElementById('goal-current');
    const targetEl = document.getElementById('goal-target');
    const fillEl = document.getElementById('goal-fill');
    const badgeEl = document.getElementById('goal-badge');
    const noteEl = document.getElementById('goal-note');

    targetEl.textContent = GOAL_TARGET;

    // Start somewhere believable (60% - 92%)
    let current = Math.floor(Math.random() * (461 - 300 + 1)) + 300;

    const renderGoal = () => {
      const pct = Math.min(100, Math.round((current / GOAL_TARGET) * 100));
      currentEl.textContent = current;
      fillEl.style.width = pct + '%';

      if (current >= GOAL_TARGET) {
        badgeEl.textContent = 'Goal reached! 🎉';
        noteEl.textContent = 'Amazing! You helped us hit the goal — keep testing!';
      } else {
        const remaining = GOAL_TARGET - current;
        if (pct >= 85) {
          badgeEl.textContent = 'Almost there!';
        } else if (pct >= 60) {
          badgeEl.textContent = 'Great progress';
        } else {
          badgeEl.textContent = 'Let’s go!';
        }
        noteEl.textContent =
          'Only ' + remaining + ' more tester' + (remaining === 1 ? '' : 's') +
          ' to reach the goal — test an app now!';
      }
    };

    renderGoal();
    // Slowly creep toward the goal
    setInterval(() => {
      if (current < GOAL_TARGET) {
        current += Math.random() < 0.5 ? 1 : 0;
        renderGoal();
      }
    }, 4000);
  }

  // Per-app stats (rating + testers) and per-app tester goal
  const appRegistry = [];

  document.querySelectorAll('.app-card').forEach(card => {
    const statsDiv = card.querySelector('.stats');
    if (!statsDiv) return;

    const appName = card.querySelector('h3').textContent.trim();

    // Random rating between 3.0 and 5.0 (one decimal)
    const rating = (Math.random() * (5 - 3) + 3).toFixed(1);
    const filled = Math.floor(rating);
    const empty = 5 - filled;
    const stars = '★'.repeat(filled) + '☆'.repeat(empty);

    // Random number of testers between 20 and 400
    const testers = Math.floor(Math.random() * (400 - 20 + 1)) + 20;
    const testersFormatted = testers.toLocaleString();

    statsDiv.innerHTML =
      '<span class="rating">' + stars + ' ' + rating + '</span>' +
      '<span class="testers">👥 ' + testersFormatted + ' tested</span>';

    // Per-app tester goal: goal is testers + a random remaining amount
    const goalBox = card.querySelector('.goal-sm');
    let goalTarget = testers + 100;
    if (goalBox) {
      goalTarget = testers + Math.floor(Math.random() * (150 - 30 + 1)) + 30;
      const goalCurrent = goalBox.querySelector('.goal-current');
      const goalTargetEl = goalBox.querySelector('.goal-target');
      const goalPct = goalBox.querySelector('.goal-pct');
      const goalFill = goalBox.querySelector('.goal-fill');

      const pct = Math.round((testers / goalTarget) * 100);
      goalCurrent.textContent = testersFormatted;
      goalTargetEl.textContent = goalTarget.toLocaleString();
      goalPct.textContent = pct + '%';
      goalFill.style.width = pct + '%';
    }

    appRegistry.push({
      name: appName,
      testers: testers,
      goalTarget: goalTarget,
      statsDiv: statsDiv,
      goalBox: goalBox,
    });
  });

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

    // Fill in per-category app counts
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

    const total = document.querySelectorAll('.app-card').length;
    const allChip = document.querySelector('.chip[data-filter="all"]');
    if (allChip) {
      const badge = document.createElement('span');
      badge.className = 'chip-count';
      badge.textContent = total;
      allChip.appendChild(badge);
    }

    // Searchable text for each card (name + developer + description only)
    const cardMeta = new Map();
    document.querySelectorAll('.app-card').forEach(card => {
      const parts = [
        card.querySelector('h3'),
        card.querySelector('.dev'),
        card.querySelector('.desc'),
      ].filter(Boolean).map(el => el.textContent);
      cardMeta.set(card, parts.join(' ').toLowerCase());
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
          if (match) {
            groupVisible++;
            // make sure cards hidden by the scroll animation are visible again
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }
        });

        group.hidden = groupVisible === 0;
        visible += groupVisible;
      });

      if (searchCount) {
        if (filterState.query) {
          searchCount.textContent = visible + (visible === 1 ? ' app' : ' apps') + ' found';
        } else {
          searchCount.textContent = visible + (visible === 1 ? ' app' : ' apps');
        }
      }
    };

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterState.category = chip.dataset.filter;

        chips.forEach(c => {
          const isActive = c === chip;
          c.classList.toggle('active', isActive);
          c.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        filterState.query = searchInput.value.trim().toLowerCase();
        if (searchClear) searchClear.hidden = !searchInput.value;
        applyFilters();
      });

      // Quick clear button
      if (searchClear) {
        searchClear.addEventListener('click', () => {
          searchInput.value = '';
          filterState.query = '';
          searchClear.hidden = true;
          applyFilters();
          searchInput.focus();
        });
      }

      // Clear the search with the keyboard's X / Escape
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

    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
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

    // Populate app dropdown from the app cards
    appRegistry.forEach(app => {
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

    // Live validation hint for days tested
    const updateDaysHint = () => {
      const days = parseInt(daysInput.value, 10);
      daysHint.classList.remove('ok', 'warn');
      if (!days || isNaN(days)) {
        daysHint.textContent = 'Minimum ' + MIN_TEST_DAYS + ' days of testing required before feedback.';
      } else if (days < MIN_TEST_DAYS) {
        daysHint.textContent = '⏳ ' + (MIN_TEST_DAYS - days) + ' more day' + (MIN_TEST_DAYS - days === 1 ? '' : 's') + ' of testing needed (minimum ' + MIN_TEST_DAYS + ' days).';
        daysHint.classList.add('warn');
      } else {
        daysHint.textContent = '✅ ' + days + ' days of testing — you’re eligible to give feedback!';
        daysHint.classList.add('ok');
      }
    };
    daysInput.addEventListener('input', updateDaysHint);

    // Preselect app when clicking a card's "Leave feedback" link
    document.querySelectorAll('.feedback-link').forEach(link => {
      link.addEventListener('click', () => {
        appSelect.value = link.dataset.app || '';
        errorEl.hidden = true;
        successEl.hidden = true;
      });
    });

    const showError = msg => {
      errorEl.textContent = msg;
      errorEl.hidden = false;
      successEl.hidden = true;
    };

    // Render saved feedback (localStorage) + newest first
    const STORAGE_KEY = 'app-promo-feedback';
    const loadFeedback = () => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      } catch (e) {
        return [];
      }
    };
    const saveFeedback = list => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch (e) { /* storage unavailable — ignore */ }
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

        const meta = document.createElement('span');
        meta.className = 'fb-meta';
        meta.textContent = item.days + ' days tested';

        const starLine = document.createElement('span');
        starLine.className = 'fb-stars';
        starLine.textContent = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);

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

      if (!appName) {
        showError('Please choose which app you tested.');
        return;
      }
      if (!days || isNaN(days)) {
        showError('Please enter how many days you tested the app.');
        return;
      }
      if (days < MIN_TEST_DAYS) {
        showError('⏳ Please test the app for at least 1 week (' + MIN_TEST_DAYS + ' days) before giving feedback. You’ve tested it for ' + days + ' day' + (days === 1 ? '' : 's') + '.');
        return;
      }
      if (!rating) {
        showError('Please give a star rating out of 5.');
        return;
      }
      if (text.length < 10) {
        showError('Please add a little more detail (at least 10 characters).');
        return;
      }
      if (honestCheck && !honestCheck.checked) {
        showError('Please confirm you tested the app for at least 1 week and that your feedback is honest.');
        return;
      }

      // Save
      const items = loadFeedback();
      items.unshift({ app: appName, days: days, rating: rating, text: text, date: new Date().toISOString() });
      saveFeedback(items);
      renderFeedback();

      // Bump that app's tester count + goal progress
      const entry = appRegistry.find(a => a.name === appName);
      if (entry) {
        entry.testers += 1;
        const formatted = entry.testers.toLocaleString();
        const pct = Math.min(100, Math.round((entry.testers / entry.goalTarget) * 100));
        const testersSpan = entry.statsDiv.querySelector('.testers');
        if (testersSpan) testersSpan.textContent = '👥 ' + formatted + ' tested';
        if (entry.goalBox) {
          entry.goalBox.querySelector('.goal-current').textContent = formatted;
          entry.goalBox.querySelector('.goal-pct').textContent = pct + '%';
          entry.goalBox.querySelector('.goal-fill').style.width = pct + '%';
        }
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
