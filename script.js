/* ===== Dreamers and Doers — app list + review form ===== */

(function () {
  const MIN_TEST_DAYS = 7; // Reviews only accepted after 1 week of testing

  const cards = Array.from(document.querySelectorAll('.app-card'));
  const groups = Array.from(document.querySelectorAll('.category-group'));
  const chips = Array.from(document.querySelectorAll('#filter-chips .chip'));
  const subChipRow = document.getElementById('filter-subchips');
  const subChips = Array.from(document.querySelectorAll('#filter-subchips .sub-chip'));
  const filterToggle = document.getElementById('filter-toggle');
  const filterPanel = document.getElementById('filter-panel');
  const filterBadge = document.getElementById('filter-badge');
  const activeFilterEl = document.getElementById('active-filter');
  const searchInput = document.getElementById('app-search');
  const searchClear = document.getElementById('search-clear');
  const searchCount = document.getElementById('search-count');

  /* =======================================================
     SEARCH + CATEGORY FILTER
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

    // Type counts for this group's sub-chips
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
  const typeLabels = {};
  cards.forEach(card => {
    const group = card.closest('.category-group');
    const category = group ? group.dataset.category : '';
    if (card.dataset.type && card.dataset.typeLabel) {
      typeLabels[card.dataset.type] = card.dataset.typeLabel;
    }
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
    if (activeFilterEl) {
      if (activeCount === 0) {
        activeFilterEl.hidden = true;
        activeFilterEl.textContent = '';
      } else {
        let text = filterState.category === 'apps' ? 'Apps' : (filterState.category === 'games' ? 'Games' : '');
        if (filterState.type !== 'all') {
          const label = typeLabels[filterState.type] || filterState.type;
          text = text ? text + ' › ' + label : label;
        }
        activeFilterEl.textContent = text;
        activeFilterEl.hidden = false;
      }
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

  chips.forEach(chip => {
    chip.addEventListener('click', () => selectCategory(chip.dataset.filter));
  });

  subChips.forEach(sub => {
    sub.addEventListener('click', () => selectType(sub.dataset.type));
  });

  // Filters are an optional add-on: opened on demand by the user
  if (filterToggle && filterPanel) {
    filterToggle.addEventListener('click', () => {
      const open = filterPanel.hidden;
      filterPanel.hidden = !open;
      filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  paintSubChips('all', 'all');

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
  }

  applyFilters();

  /* =======================================================
     REVIEW FORM
     ======================================================= */
  const form = document.getElementById('feedback-form');
  if (!form) return;

  const appSelect = document.getElementById('fb-app');
  const daysInput = document.getElementById('fb-days');
  const daysHint = document.getElementById('fb-days-hint');
  const textInput = document.getElementById('fb-text');
  const starWrap = document.getElementById('fb-stars');
  const errorEl = document.getElementById('fb-error');
  const successEl = document.getElementById('fb-success');
  const honestCheck = document.getElementById('fb-honest');
  let rating = 0;

  // Populate the app dropdown from the list
  cards.forEach(card => {
    const opt = document.createElement('option');
    opt.value = card.dataset.name;
    opt.textContent = card.dataset.name;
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

  // Live testing-days hint
  const updateDaysHint = () => {
    const days = parseInt(daysInput.value, 10);
    daysHint.classList.remove('ok', 'warn');

    if (!days || isNaN(days)) {
      daysHint.textContent = 'Minimum ' + MIN_TEST_DAYS + ' days of testing required before feedback.';
    } else if (days < MIN_TEST_DAYS) {
      daysHint.textContent = (MIN_TEST_DAYS - days) + ' more day' + (MIN_TEST_DAYS - days === 1 ? '' : 's') +
        ' of testing needed (minimum ' + MIN_TEST_DAYS + ' days).';
      daysHint.classList.add('warn');
    } else {
      daysHint.textContent = days + ' days of testing — you’re eligible to leave a review!';
      daysHint.classList.add('ok');
    }
  };
  daysInput.addEventListener('input', updateDaysHint);

  const showError = msg => {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    successEl.hidden = true;
  };

  // Review storage
  const STORAGE_KEY = 'app-promo-feedback';
  const loadReviews = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) { return []; }
  };
  const saveReviews = list => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  };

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
      showError('Please test the app for at least 1 week (' + MIN_TEST_DAYS + ' days) before giving feedback. You’ve tested it for ' +
        days + ' day' + (days === 1 ? '' : 's') + '.');
      return;
    }
    if (!rating) { showError('Please give a star rating out of 5.'); return; }
    if (text.length < 10) { showError('Please add a little more detail (at least 10 characters).'); return; }
    if (honestCheck && !honestCheck.checked) {
      showError('Please confirm you tested the app for at least 1 week and that your review is honest.');
      return;
    }

    const items = loadReviews();
    items.unshift({ app: appName, days: days, rating: rating, text: text, date: new Date().toISOString() });
    saveReviews(items);

    successEl.textContent = 'Thanks! Your review for ' + appName + ' has been recorded. Keep testing!';
    successEl.hidden = false;

    form.reset();
    rating = 0;
    paintStars(0);
    updateDaysHint();
    successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
