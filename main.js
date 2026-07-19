/* ========================================================================
   BPATC School & College — Main JavaScript
   Version: 1.0 | July 2026
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initNoticeTicker();
  initHeroCarousel();
  initStatsCounter();
  initTabs();
  initNoticeBoard();
  initContactForm();
  initScrollAnimations();
});

/* ========================================================================
   NAVBAR — Sticky shadow on scroll
   ======================================================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      navbar.classList.toggle('scrolled', !entry.isIntersecting);
    },
    { threshold: 0, rootMargin: '-1px 0px 0px 0px' }
  );

  // Observe the top bar or a sentinel element
  const topBar = document.querySelector('.top-bar');
  if (topBar) {
    observer.observe(topBar);
  } else {
    // Create a sentinel if no top bar
    const sentinel = document.createElement('div');
    sentinel.style.height = '1px';
    document.body.prepend(sentinel);
    observer.observe(sentinel);
  }
}

/* ========================================================================
   MOBILE MENU — Hamburger + slide-out
   ======================================================================== */
function initMobileMenu() {
  const hamburger = document.querySelector('.navbar__hamburger');
  const navLinks = document.querySelector('.navbar__links');
  const overlay = document.querySelector('.mobile-overlay');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    if (overlay) overlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Mobile dropdowns — toggle on click
  const dropdownParents = navLinks.querySelectorAll('.has-dropdown');
  dropdownParents.forEach(parent => {
    const link = parent.querySelector(':scope > a');
    const dropdown = parent.querySelector('.navbar__dropdown');
    if (!link || !dropdown) return;

    link.addEventListener('click', (e) => {
      if (window.innerWidth < 992) {
        e.preventDefault();
        dropdown.classList.toggle('open');
        // Close other dropdowns
        dropdownParents.forEach(other => {
          if (other !== parent) {
            other.querySelector('.navbar__dropdown')?.classList.remove('open');
          }
        });
      }
    });
  });
}

/* ========================================================================
   NOTICE TICKER — Fetch from API + fallback
   ======================================================================== */
function initNoticeTicker() {
  const track = document.querySelector('.notice-ticker__track');
  if (!track) return;

  fetch('https://easyaccount-bpatcsc.easytechsolution.org/api-bpatcsc-scroll-news.php', {
    method: 'POST',
    signal: AbortSignal.timeout(5000)
  })
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        let html = '';
        data.forEach(item => {
          const text = item[0] || item.text || '';
          const link = item[1] || item.link || '#';
          html += `<a href="${link}" target="_blank" rel="noopener">${text}</a>`;
        });
        // Duplicate for seamless loop
        track.innerHTML = html + html;
      }
    })
    .catch(() => {
      // Use fallback content already in HTML
    });
}

/* ========================================================================
   HERO CAROUSEL — Auto-play crossfade
   ======================================================================== */
function initHeroCarousel() {
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  if (slides.length === 0) return;

  let currentSlide = 0;
  let interval;

  function goToSlide(index) {
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === index);
    });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
    currentSlide = index;
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startAutoplay() {
    interval = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    clearInterval(interval);
  }

  // Dot click handlers
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      stopAutoplay();
      startAutoplay();
    });
  });

  // Pause on hover
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', stopAutoplay);
    hero.addEventListener('mouseleave', startAutoplay);
  }

  goToSlide(0);
  startAutoplay();
}

/* ========================================================================
   STATS COUNTER — Animated count-up
   ======================================================================== */
function initStatsCounter() {
  const numbers = document.querySelectorAll('.stats-bar__number[data-target]');
  if (numbers.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  numbers.forEach(num => observer.observe(num));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1500;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = current + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ========================================================================
   TABS — Click-to-switch
   ======================================================================== */
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabsContainer => {
    const buttons = tabsContainer.querySelectorAll('.tabs__btn');
    const panels = tabsContainer.querySelectorAll('.tabs__panel');

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        panels[i]?.classList.add('active');
      });
    });
  });
}

/* ========================================================================
   NOTICE BOARD — Search & Pagination
   ======================================================================== */
function initNoticeBoard() {
  const noticeContainer = document.getElementById('notice-board');
  if (!noticeContainer) return;

  const searchInput = document.getElementById('notice-search');
  const noticeListEl = document.getElementById('notice-list');
  const paginationEl = document.getElementById('notice-pagination');

  // Notice data is embedded in a script tag on the notices page
  const noticeDataEl = document.getElementById('notice-data');
  if (!noticeDataEl) return;

  let notices;
  try {
    notices = JSON.parse(noticeDataEl.textContent);
  } catch (e) {
    return;
  }

  const PER_PAGE = 10;
  let filteredNotices = [...notices];
  let currentPage = 1;

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  function render() {
    const start = (currentPage - 1) * PER_PAGE;
    const pageNotices = filteredNotices.slice(start, start + PER_PAGE);
    const totalPages = Math.ceil(filteredNotices.length / PER_PAGE);

    // Render notices
    noticeListEl.innerHTML = pageNotices.map(n => `
      <li class="notice-item">
        <span class="notice-date">${formatDate(n.date)}</span>
        <span class="notice-title">${n.title}</span>
        <a href="${n.pdf}" target="_blank" rel="noopener" class="btn btn--outline btn--sm notice-download">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          PDF
        </a>
      </li>
    `).join('');

    // Render pagination
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }

    let paginationHTML = `<button class="pagination__btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">← Prev</button>`;

    for (let i = 1; i <= totalPages; i++) {
      if (totalPages > 7) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
          paginationHTML += `<button class="pagination__btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
          paginationHTML += `<span style="padding: 0 4px; color: var(--text-tertiary)">…</span>`;
        }
      } else {
        paginationHTML += `<button class="pagination__btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
      }
    }

    paginationHTML += `<button class="pagination__btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">Next →</button>`;

    paginationEl.innerHTML = paginationHTML;

    // Pagination click handlers
    paginationEl.querySelectorAll('.pagination__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const page = parseInt(btn.dataset.page, 10);
        if (page >= 1 && page <= totalPages) {
          currentPage = page;
          render();
          noticeContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // Search
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase().trim();
      filteredNotices = query
        ? notices.filter(n => n.title.toLowerCase().includes(query) || n.date.includes(query))
        : [...notices];
      currentPage = 1;
      render();
    });
  }

  render();
}

/* ========================================================================
   CONTACT FORM — Client-side handling
   ======================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();

    if (!name || !email || !message) {
      alert('Please fill in all required fields.');
      return;
    }

    // Show success feedback
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = '✓ Message Sent!';
    btn.style.background = 'var(--success)';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
}

/* ========================================================================
   SCROLL ANIMATIONS — Fade-in on scroll
   ======================================================================== */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in-up');
  if (elements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}
