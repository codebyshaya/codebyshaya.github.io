
document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------- */
  /* Loader                                                                  */
  /* ---------------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('is-hidden'), 500);
  });
  // Fallback in case 'load' already fired
  setTimeout(() => loader && loader.classList.add('is-hidden'), 2500);

  /* ---------------------------------------------------------------------- */
  /* Theme toggle                                                            */
  /* ---------------------------------------------------------------------- */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const storedTheme = localStorage.getItem('ss-theme');
  if (storedTheme) root.setAttribute('data-theme', storedTheme);

  function updateThemeButton() {
    const isLight = root.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }
  updateThemeButton();

  themeToggle.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    root.setAttribute('data-theme', isLight ? 'dark' : 'light');
    localStorage.setItem('ss-theme', isLight ? 'dark' : 'light');
    updateThemeButton();
  });

  /* ---------------------------------------------------------------------- */
  /* Custom cursor (desktop only)                                            */
  /* ---------------------------------------------------------------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  if (!isTouchDevice) {
    let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });
    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    document.querySelectorAll('a, button, .project-card, .quality-card, .service-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Scroll progress bar                                                     */
  /* ---------------------------------------------------------------------- */
  const scrollProgressBar = document.querySelector('.scroll-progress span');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgressBar.style.width = pct + '%';
  }

  /* ---------------------------------------------------------------------- */
  /* Navbar scroll state + active link highlighting                         */
  /* ---------------------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    updateScrollProgress();
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
    backToTop.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = Array.from(navLinks)
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = '#' + entry.target.id;
        document.querySelectorAll('.nav__link').forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ---------------------------------------------------------------------- */
  /* Mobile menu                                                             */
  /* ---------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));

  /* ---------------------------------------------------------------------- */
  /* Smooth scroll for all nav-style anchors                                 */
  /* ---------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('nav').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight + 1;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Hero typing effect                                                      */
  /* ---------------------------------------------------------------------- */
  const typingText = document.getElementById('typingText');
  const roles = ['Frontend Developer', 'Creative Web Developer'];

  if (prefersReducedMotion) {
    typingText.textContent = roles[0];
  } else {
    let roleIndex = 0, charIndex = 0, deleting = false;

    function typeLoop() {
      const currentRole = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typingText.textContent = currentRole.slice(0, charIndex);
        if (charIndex === currentRole.length) {
          deleting = true;
          setTimeout(typeLoop, 1600);
          return;
        }
      } else {
        charIndex--;
        typingText.textContent = currentRole.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      setTimeout(typeLoop, deleting ? 40 : 80);
    }
    typeLoop();
  }

  /* ---------------------------------------------------------------------- */
  /* Reveal-on-scroll (Intersection Observer)                                */
  /* ---------------------------------------------------------------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  function observeReveals(root = document) {
    root.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));
  }
  observeReveals();

  /* ---------------------------------------------------------------------- */
  /* Animated counters (About section)                                       */
  /* ---------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-counter]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.counter, 10);
      const duration = 1400;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(progress * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------------------------------------------------------------------- */
  /* Skill bars + circles                                                    */
  /* ---------------------------------------------------------------------- */
  const skillRows = document.querySelectorAll('.skill-row');
  const skillRowObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const row = entry.target;
      const value = parseInt(row.dataset.skill, 10);
      const fill = row.querySelector('.skill-row__fill');
      const pct = row.querySelector('.skill-row__pct');
      requestAnimationFrame(() => { fill.style.width = value + '%'; });
      animateNumber(pct, value);
      skillRowObserver.unobserve(row);
    });
  }, { threshold: 0.4 });
  skillRows.forEach(r => skillRowObserver.observe(r));

  const skillCircles = document.querySelectorAll('.skill-circle');
  const circumference = 2 * Math.PI * 52;
  const circleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const circle = entry.target;
      const value = parseInt(circle.dataset.skill, 10);
      const fillEl = circle.querySelector('.skill-circle__fill');
      const label = circle.querySelector('.skill-circle__center span');
      const offset = circumference - (value / 100) * circumference;
      requestAnimationFrame(() => { fillEl.style.strokeDashoffset = offset; });
      animateNumber(label, value);
      circleObserver.unobserve(circle);
    });
  }, { threshold: 0.4 });
  skillCircles.forEach(c => circleObserver.observe(c));

  function animateNumber(el, target) {
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(progress * target) + '%';
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + '%';
    }
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------------------- */
  /* Projects data + rendering                                               */
  /* ---------------------------------------------------------------------- */
  const projects = [
    {
      id: 'student-portal',
      title: 'Student Registration Portal',
      category: ['fullstack'],
      tags: ['Express', 'MySQL', 'JavaScript'],
      img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&q=80',
      desc: 'A registration system for course enrollment, schedules, and student records.',
      problem: 'A training center managed enrollment through spreadsheets and email.',
      solution: 'Delivered a portal for students to register, view schedules, and track progress.',
      features: ['Course enrollment flow', 'Conflict-free scheduling', 'Student records dashboard', 'Email confirmations'],
      challenges: 'Preventing double-booking when many students registered for the same slot at once.',
      github: '#', demo: '#'
    },
    {
      id: 'calculator',
      title: 'Modern Calculator',
      category: ['frontend', 'javascript'],
      tags: ['JavaScript', 'CSS'],
      img: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600&q=80',
      desc: 'A sleek calculator with keyboard support and calculation history.',
      problem: 'Wanted a lightweight, well-designed calculator as a JS fundamentals showcase.',
      solution: 'Built a dependency-free calculator with proper operator precedence handling.',
      features: ['Full keyboard support', 'Calculation history', 'Light/dark themes', 'Zero dependencies'],
      challenges: 'Handling chained operations and floating-point precision correctly.',
      github: '#', demo: '#'
    },
    {
      id: 'restaurant',
      title: 'Restaurant Website',
      category: ['frontend'],
      tags: ['HTML', 'CSS', 'JavaScript'],
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
      desc: 'A warm, elegant site for a local restaurant with menu and reservations.',
      problem: 'A restaurant had no online presence and relied entirely on walk-ins.',
      solution: 'Designed a responsive site with digital menu, gallery, and a reservation form.',
      features: ['Interactive digital menu', 'Photo gallery', 'Reservation form', 'Google Maps integration'],
      challenges: 'Balancing rich imagery with fast load times on mobile.',
      github: '#', demo: '#'
    },
    {
      id: 'portfolio',
      title: 'Portfolio Website',
      category: ['frontend', 'javascript'],
      tags: ['JavaScript', 'CSS'],
      img: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&q=80',
      desc: 'A minimalist portfolio template for creatives, with scroll-based animations.',
      problem: 'Designers needed a fast, customizable portfolio without a page builder.',
      solution: 'Built a themeable static template driven by a single config file.',
      features: ['Scroll-triggered reveals', 'Configurable theme tokens', 'Project filtering', 'Fully responsive'],
      challenges: 'Keeping animations smooth on lower-end mobile devices.',
      github: '#', demo: '#'
    }
  ];

  const projectsGrid = document.getElementById('projectsGrid');

  function renderProjects(filter = 'all') {
    projectsGrid.innerHTML = '';
    projects
      .filter(p => filter === 'all' || p.category.includes(filter))
      .forEach(p => {
        const card = document.createElement('article');
        card.className = 'project-card';
        card.setAttribute('data-reveal', '');
        card.innerHTML = `
          <div class="project-card__media">
            <img src="${p.img}" alt="${p.title} screenshot" loading="lazy" width="600" height="450">
            <div class="project-card__overlay">
              <a href="${p.github}" target="_blank" rel="noopener noreferrer" aria-label="${p.title} GitHub repository"><i class="fa-brands fa-github" aria-hidden="true"></i></a>
              <a href="${p.demo}" target="_blank" rel="noopener noreferrer" aria-label="${p.title} live demo"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
            </div>
          </div>
          <div class="project-card__body">
            <h3>${p.title}</h3>
            <p>${p.desc}</p>
            <div class="project-card__tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
            <button class="project-card__details" data-project-id="${p.id}">View Details <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
          </div>
        `;
        projectsGrid.appendChild(card);
      });
    observeReveals(projectsGrid);
  }
  renderProjects();

  document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn[data-filter]').forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderProjects(btn.dataset.filter);
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Project modal                                                           */
  /* ---------------------------------------------------------------------- */
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');
  let lastFocusedEl = null;

  function openModal(project) {
    modalBody.innerHTML = `
      <img src="${project.img}" alt="${project.title} preview">
      <div class="modal__content">
        <h2 id="modalTitle">${project.title}</h2>
        <p class="modal__meta">${project.tags.join(' · ')}</p>
        <p>${project.desc}</p>
        <h4>Problem</h4><p>${project.problem}</p>
        <h4>Solution</h4><p>${project.solution}</p>
        <h4>Features</h4><ul>${project.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <h4>Challenges</h4><p>${project.challenges}</p>
        <h4>Technologies</h4><div class="modal__tags">${project.tags.map(t => `<span>${t}</span>`).join('')}</div>
        <div class="modal__links">
          <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn btn--outline"><i class="fa-brands fa-github" aria-hidden="true"></i> GitHub</a>
          <a href="${project.demo}" target="_blank" rel="noopener noreferrer" class="btn btn--primary"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Live Demo</a>
        </div>
      </div>
    `;
    lastFocusedEl = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal__close').focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  projectsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-project-id]');
    if (!btn) return;
    const project = projects.find(p => p.id === btn.dataset.projectId);
    if (project) openModal(project);
  });

  modal.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  /* ---------------------------------------------------------------------- */
  /* Blog data + rendering                                                   */
  /* ---------------------------------------------------------------------- */
  const articles = [
    {
      category: 'frontend',
      label: 'Frontend',
      title: 'Writing CSS That Doesn\u2019t Fight Back',
      summary: 'A few conventions that keep specificity sane on larger projects.',
      date: 'Jun 12, 2026',
      readTime: '6 min read',
      img: 'https://images.unsplash.com/photo-1621839673705-6617adf9e890?w=500&q=80'
    },
    {
      category: 'career',
      label: 'Career',
      title: 'What I Wish I Knew Before My First Freelance Client',
      summary: 'Scoping, pricing, and setting expectations without burning out.',
      date: 'May 28, 2026',
      readTime: '8 min read',
      img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&q=80'
    },
    {
      category: 'tools',
      label: 'Tools',
      title: 'A Minimal VS Code Setup for Front-End Work',
      summary: 'The handful of extensions and settings that actually earn their keep.',
      date: 'May 10, 2026',
      readTime: '5 min read',
      img: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=500&q=80'
    },
    {
      category: 'frontend',
      label: 'Frontend',
      title: 'Debouncing, Throttling, and When to Use Which',
      summary: 'Two techniques that solve very different performance problems.',
      date: 'Apr 22, 2026',
      readTime: '7 min read',
      img: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=500&q=80'
    },
    {
      category: 'career',
      label: 'Career',
      title: 'Reading Job Descriptions Like a Developer',
      summary: 'Separating real requirements from wish-list filler.',
      date: 'Apr 3, 2026',
      readTime: '4 min read',
      img: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=500&q=80'
    },
    {
      category: 'tools',
      label: 'Tools',
      title: 'Git Aliases That Save Me Real Time',
      summary: 'Small shortcuts that make the daily Git workflow less repetitive.',
      date: 'Mar 19, 2026',
      readTime: '5 min read',
      img: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=500&q=80'
    }
  ];

  const blogGrid = document.getElementById('blogGrid');

  function renderBlog(filter = 'all') {
    blogGrid.innerHTML = '';
    articles
      .filter(a => filter === 'all' || a.category === filter)
      .forEach(a => {
        const card = document.createElement('article');
        card.className = 'blog-card';
        card.setAttribute('data-reveal', '');
        card.innerHTML = `
          <div class="blog-card__media">
            <img src="${a.img}" alt="${a.title}" loading="lazy" width="500" height="313">
            <span class="blog-card__category">${a.label}</span>
          </div>
          <div class="blog-card__body">
            <div class="blog-card__meta"><span>${a.date}</span><span>${a.readTime}</span></div>
            <h3>${a.title}</h3>
            <p>${a.summary}</p>
            <a href="#" class="blog-card__link">Read More <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
          </div>
        `;
        blogGrid.appendChild(card);
      });
    observeReveals(blogGrid);
  }
  renderBlog();

  document.querySelectorAll('.filter-btn[data-blog-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn[data-blog-filter]').forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderBlog(btn.dataset.blogFilter);
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Testimonials carousel                                                   */
  /* ---------------------------------------------------------------------- */
  const testimonials = [
    {
      name: 'Amara Chen',
      role: 'Founder, Northwind Studio',
      rating: 5,
      quote: 'Shaiya turned a rough set of ideas into a polished product in weeks. Communication was clear the entire way through.',
      img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80'
    },
    {
      name: 'Daniel Osei',
      role: 'CTO, Brightloop Technologies',
      rating: 5,
      quote: 'One of the most detail-oriented developers I\u2019ve worked with. The code was clean and easy for our team to maintain.',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80'
    },
    {
      name: 'Priya Nair',
      role: 'Product Manager, Cedarworks',
      rating: 5,
      quote: 'Deadlines were always met, and Shaiya flagged UX issues we hadn\u2019t even considered. Would hire again in a heartbeat.',
      img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80'
    },
    {
      name: 'Marcus Bell',
      role: 'Owner, Bell & Co.',
      rating: 4,
      quote: 'Great communication and a genuinely nice person to work with. Our site finally feels like it matches our brand.',
      img: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=200&q=80'
    }
  ];

  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialDots = document.getElementById('testimonialDots');
  let currentTestimonial = 0;
  let testimonialTimer = null;

  function renderTestimonials() {
    testimonialTrack.innerHTML = testimonials.map((t, i) => `
      <div class="testimonial-slide${i === 0 ? ' is-active' : ''}" data-index="${i}">
        <img src="${t.img}" alt="${t.name}" loading="lazy" width="68" height="68">
        <div class="stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
        <p class="quote">\u201C${t.quote}\u201D</p>
        <h4>${t.name}</h4>
        <span>${t.role}</span>
      </div>
    `).join('');

    testimonialDots.innerHTML = testimonials.map((_, i) =>
      `<button aria-label="Go to testimonial ${i + 1}" class="${i === 0 ? 'is-active' : ''}" data-index="${i}"></button>`
    ).join('');
  }
  renderTestimonials();

  function goToTestimonial(index) {
    currentTestimonial = (index + testimonials.length) % testimonials.length;
    testimonialTrack.querySelectorAll('.testimonial-slide').forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentTestimonial);
    });
    testimonialDots.querySelectorAll('button').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentTestimonial);
    });
  }

  document.getElementById('testPrev').addEventListener('click', () => { goToTestimonial(currentTestimonial - 1); resetAutoplay(); });
  document.getElementById('testNext').addEventListener('click', () => { goToTestimonial(currentTestimonial + 1); resetAutoplay(); });
  testimonialDots.addEventListener('click', (e) => {
    const dot = e.target.closest('button');
    if (!dot) return;
    goToTestimonial(parseInt(dot.dataset.index, 10));
    resetAutoplay();
  });

  function startAutoplay() {
    if (prefersReducedMotion) return;
    testimonialTimer = setInterval(() => goToTestimonial(currentTestimonial + 1), 6000);
  }
  function resetAutoplay() {
    clearInterval(testimonialTimer);
    startAutoplay();
  }
  startAutoplay();

  /* ---------------------------------------------------------------------- */
  /* Contact form validation                                                 */
  /* ---------------------------------------------------------------------- */
 const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

function setFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(
    'err-' + fieldId.replace('c', '').toLowerCase()
  );

  field.closest('.form-field').classList.toggle(
    'has-error',
    Boolean(message)
  );

  if (errorEl) {
    errorEl.textContent = message || '';
  }
}

function validateForm() {
  let valid = true;

  const name = document.getElementById('cName').value.trim();
  const email = document.getElementById('cEmail').value.trim();
  const subject = document.getElementById('cSubject').value.trim();
  const message = document.getElementById('cMessage').value.trim();

  if (!name) {
    setFieldError('cName', 'Name is required.');
    valid = false;
  } else {
    setFieldError('cName', '');
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    setFieldError('cEmail', 'Email is required.');
    valid = false;
  } else if (!emailPattern.test(email)) {
    setFieldError('cEmail', 'Enter a valid email address.');
    valid = false;
  } else {
    setFieldError('cEmail', '');
  }

  if (!subject) {
    setFieldError('cSubject', 'Subject is required.');
    valid = false;
  } else {
    setFieldError('cSubject', '');
  }

  if (!message) {
    setFieldError('cMessage', 'Message is required.');
    valid = false;
  } else if (message.length < 10) {
    setFieldError(
      'cMessage',
      'Message should be at least 10 characters.'
    );
    valid = false;
  } else {
    setFieldError('cMessage', '');
  }

  return valid;
}

contactForm.addEventListener('submit', (e) => {
  if (!validateForm()) {
    e.preventDefault();
    formSuccess.classList.remove('is-visible');
    return;
  }

  // FormSubmit ko normally submit hone do
  // e.preventDefault() YAHAN nahi lagana
});

['cName', 'cEmail', 'cSubject', 'cMessage'].forEach((id) => {
  document.getElementById(id).addEventListener('blur', validateForm);
});
  /* ---------------------------------------------------------------------- */
  /* Resume / CV download buttons (placeholder behavior)                     */
  /* ---------------------------------------------------------------------- */
  ['downloadResumeBtn', 'downloadCvBtn', 'resumeDownloadBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Add a link to your resume PDF here (update the href in index.html).');
      });
    }
  });

  /* ---------------------------------------------------------------------- */
  /* Footer year                                                             */
  /* ---------------------------------------------------------------------- */
  document.getElementById('year').textContent = new Date().getFullYear();

});
