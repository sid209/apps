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
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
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

  document.querySelectorAll('.app-card, .feature-card, .cta-inner > *').forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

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
      const randomCount = Math.floor(Math.random() * (100 - 50 + 1)) + 50; // 50‑100
      countSpan.textContent = randomCount;
    };
    // Initialise with a random number
    updateCount();
    // Update every 2 seconds
    setInterval(updateCount, 2000);
  }

  // Populate per‑app stats (testers & rating)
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

    statsDiv.innerHTML = `
      <span class="rating">${stars} ${rating}</span>
      <span class="testers">👥 ${testersFormatted} tested</span>
    `;
  });
})();