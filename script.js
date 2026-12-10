/* ===== Simple Text-Only App Promo - Script ===== */

(function () {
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

  // Prevent default on placeholder download links
  document.querySelectorAll('a[href="#download"], a[href="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      // You can replace this with an actual store link or modal
      const target = document.getElementById('download');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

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
  document.querySelectorAll('.app-card').forEach(card => {
    const statsDiv = card.querySelector('.stats');
    if (!statsDiv) return;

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
    if (goalBox) {
      const goalTarget = testers + Math.floor(Math.random() * (150 - 30 + 1)) + 30;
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
  });
})();
