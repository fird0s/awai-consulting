/* Awai Consulting — main.js
   Vanilla JS, no dependencies. Semua fitur interaktif ada di sini. */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  function msg(key, fallback) {
    return window.AwaiI18n ? window.AwaiI18n.t(key) : fallback;
  }
  function currentLang() {
    return root.getAttribute('data-lang') === 'en' ? 'en' : 'id';
  }

  /* Tahun copyright otomatis */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------ Tema */
  var themeBtn = $('#themeToggle');
  var navToggle = $('#navToggle');
  var nav = $('#nav');
  var storedTheme = null;
  try { storedTheme = localStorage.getItem('awai-theme'); } catch (e) {}

  function refreshLabels() {
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', root.dataset.theme === 'dark'
        ? msg('theme.toLight', 'Aktifkan tema terang')
        : msg('theme.toDark', 'Aktifkan tema gelap'));
    }
    if (navToggle && nav) {
      navToggle.setAttribute('aria-label', nav.classList.contains('is-open')
        ? msg('nav.close', 'Tutup menu navigasi')
        : msg('nav.open', 'Buka menu navigasi'));
    }
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    refreshLabels();
    if (persist) {
      try { localStorage.setItem('awai-theme', theme); } catch (e) {}
    }
  }
  applyTheme(root.dataset.theme || 'light', false);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }
  var colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  if (colorScheme.addEventListener) {
    colorScheme.addEventListener('change', function (e) {
      if (!storedTheme) applyTheme(e.matches ? 'dark' : 'light', false);
    });
  }

  /* -------------------------------------------------- Header & tombol atas */
  var header = $('.site-header');
  var toTop = $('#toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------ Menu mobile */
  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
    refreshLabels();
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
  }
  if (nav) {
    $$('#nav a').forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });
  var desktopQuery = window.matchMedia('(min-width: 1201px)');
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener('change', function (e) { if (e.matches) setNav(false); });
  }
  refreshLabels();

  /* ------------------------------------------------- Scrollspy navigasi */
  var sections = $$('main section[id]');
  var navLinks = $$('#nav a');
  if (sections.length && navLinks.length) {
    var updateSpy = function () {
      var current = '';
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top <= 130) current = s.id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
      });
    };
    updateSpy();
    window.addEventListener('scroll', updateSpy, { passive: true });
    window.addEventListener('resize', updateSpy);
  }

  /* ------------------------------------------------ Animasi muncul saat scroll */
  var revealEls = $$('[data-reveal]');
  $$('.stagger').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (el, i) {
      if (el.hasAttribute('data-reveal')) el.style.transitionDelay = ((i % 6) * 70) + 'ms';
    });
  });
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* --------------------------------------------------------- Angka statistik */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (prefersReduced) { el.textContent = String(target); return; }
    var duration = 1200;
    var start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { countIO.observe(c); });
  } else {
    counters.forEach(animateCount);
  }

  /* ------------------------------------------------- Rotator kata di hero */
  var rotator = $('.rotator');
  if (rotator && !prefersReduced) {
    setInterval(function () {
      var words = (rotator.getAttribute('data-words') || '').split(',').map(function (w) { return w.trim(); }).filter(Boolean);
      if (words.length < 2) return;
      var current = words.indexOf(rotator.textContent.trim());
      var next = words[(current + 1) % words.length];
      rotator.classList.add('is-out');
      setTimeout(function () {
        rotator.textContent = next;
        rotator.classList.remove('is-out');
      }, 250);
    }, 2800);
  }

  /* ------------------------------------------------------ Efek tilt & spotlight */
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer && !prefersReduced) {
    $$('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }
  $$('.spotlight').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* --------------------------------------------- Progress garis proses kerja */
  var process = $('#process');
  var processProgress = $('.process-progress');
  if (process && processProgress) {
    var updateProcess = function () {
      var r = process.getBoundingClientRect();
      if (!r.height) return;
      var passed = Math.min(Math.max(window.innerHeight * 0.55 - r.top, 0), r.height);
      processProgress.style.transform = 'scaleY(' + (passed / r.height).toFixed(3) + ')';
    };
    updateProcess();
    window.addEventListener('scroll', updateProcess, { passive: true });
    window.addEventListener('resize', updateProcess);
  }

  /* ------------------------------------------------------- Data portofolio */
  var projects = {
    soya: {
      title: 'Soya — Sistem Keuangan Digital',
      cat: 'Web Development',
      desc: 'Platform keuangan digital untuk mencatat transaksi, mengelola laporan, dan memantau kondisi bisnis secara real-time. Data yang tersaji rapi membantu pemilik usaha mengambil keputusan lebih cepat dan tepat.',
      tags: ['Web App', 'Dashboard', 'Keuangan'],
      link: 'https://soya.co.id',
      c1: '#0ea5e9', c2: '#14b8a6'
    },
    bimbel: {
      title: 'Bimbel Khalifah',
      cat: 'Web Development',
      desc: 'Sistem informasi untuk operasional Bimbel Khalifah: administrasi siswa, pengelolaan keuangan, dan layanan belajar dalam satu platform yang mudah dipakai tim sehari-hari.',
      tags: ['Web', 'Sistem Informasi', 'Pendidikan'],
      link: 'https://krsbimbelkhalifah.com',
      c1: '#f59e0b', c2: '#ef4444'
    },
    feb: {
      title: 'FEB Universitas Syiah Kuala',
      cat: 'Web & Branding',
      desc: 'Website resmi Fakultas Ekonomi dan Bisnis Universitas Syiah Kuala beserta identitas digitalnya — informatif, responsif, dan mudah diakses civitas akademika.',
      tags: ['Web', 'Branding', 'Universitas'],
      link: 'https://feb.usk.ac.id',
      c1: '#6366f1', c2: '#0ea5e9'
    },
    ict: {
      title: 'ICT Center Universitas Syiah Kuala',
      cat: 'Web & Branding',
      desc: 'Website ICT Center USK dengan tampilan yang informatif dan navigasi yang mudah, mendukung penyampaian layanan teknologi kampus kepada mahasiswa dan staf.',
      tags: ['Web', 'Branding', 'Layanan IT'],
      link: 'https://ict.usk.ac.id',
      c1: '#8b5cf6', c2: '#ec4899'
    },
    halal: {
      title: 'Halal Aceh',
      cat: 'Web Development',
      desc: 'Portal informasi wisata halal di Aceh untuk membantu wisatawan menemukan destinasi, kuliner, dan layanan yang ramah. Konten disusun agar mudah dipahami dan diakses dari mana saja.',
      tags: ['Web', 'Pariwisata', 'Informasi'],
      link: null,
      c1: '#10b981', c2: '#84cc16'
    },
    ecommerce: {
      title: 'E-Commerce Development',
      cat: 'Web Development',
      desc: 'Pengembangan platform belanja online lengkap dengan katalog produk, halaman detail, dan alur transaksi yang dirancang untuk pengalaman belanja yang nyaman.',
      tags: ['E-Commerce', 'Web App'],
      link: null,
      c1: '#f97316', c2: '#f43f5e'
    },
    branding: {
      title: 'Logo & Branding',
      cat: 'Branding',
      desc: 'Eksplorasi identitas visual: logo, palet warna, tipografi, dan sistem branding yang konsisten untuk berbagai brand dan produk.',
      tags: ['Logo', 'Identitas Visual'],
      link: null,
      c1: '#e11d48', c2: '#f59e0b'
    },
    packaging: {
      title: 'Desain Kemasan',
      cat: 'Desain',
      desc: 'Desain kemasan produk yang menarik, informatif, dan siap produksi — dirancang untuk bekerja baik di rak toko maupun di layar marketplace.',
      tags: ['Kemasan', 'Desain Grafis'],
      link: null,
      c1: '#0ea5e9', c2: '#a855f7'
    },
    rskpj: {
      title: 'RS KPJ Malaysia',
      cat: 'Web Development',
      desc: 'Website informasi dan pendampingan pasien KPJ Healthcare Malaysia oleh Anagata Tuah Medika: direktori dokter dan rumah sakit, alur berobat, estimasi biaya, hingga konsultasi lewat WhatsApp untuk pasien dari Indonesia.',
      tags: ['Web', 'Kesehatan', 'Formulir'],
      link: 'https://www.rskpjmalaysia.id/',
      c1: '#0f766e', c2: '#d4a72c'
    },
    utaceh: {
      title: 'Universitas Terbuka Aceh',
      cat: 'Web Development',
      desc: 'Website resmi Universitas Terbuka Aceh yang menyatukan informasi akademik, layanan mahasiswa, program studi, berita, dan pendaftaran mahasiswa baru dalam satu portal.',
      tags: ['Web', 'Pendidikan', 'Portal'],
      link: 'https://aceh.ut.ac.id/',
      c1: '#1d4ed8', c2: '#db2777'
    },
    fbadisys: {
      title: 'FBAdisys',
      cat: 'Web Development',
      desc: 'Sistem informasi dan dashboard admin untuk Yayasan Forum Bangun Aceh: pengelolaan data desa binaan, kerjasama, beneficiary, dan daftar ODGJ dalam satu aplikasi.',
      tags: ['Web App', 'Dashboard', 'Sistem Informasi'],
      link: null,
      c1: '#3c8dbc', c2: '#222d32'
    },
    inmedicall: {
      title: 'Inmedicall',
      cat: 'Web Development',
      desc: 'Platform pendamping perjalanan berobat ke Malaysia oleh CV Anagata Tuah Medika: direktori rumah sakit dan dokter, panduan kota, estimasi biaya, blog edukasi, hingga konsultasi lewat WhatsApp.',
      tags: ['Web', 'Kesehatan', 'Direktori'],
      link: 'https://www.inmedicall.id/',
      c1: '#0d9488', c2: '#0ea5e9'
    },
    pondopos: {
      title: 'Pondo POS',
      cat: 'Web Development',
      desc: 'Aplikasi kasir dan manajemen toko: transaksi penjualan, stok produk, member, pembelian, hingga laporan keuangan dalam satu dashboard.',
      tags: ['Web App', 'POS', 'Dashboard'],
      link: null,
      c1: '#0f766e', c2: '#334155'
    },
    investaceh: {
      title: 'Invest in Aceh',
      cat: 'Web Development',
      desc: 'Portal resmi Invest in Aceh dari DPMPTSP Aceh: profil potensi investasi, direktori proyek, panduan sektor prioritas, peta investasi interaktif, berita, dan layanan perizinan dalam satu platform.',
      tags: ['Web', 'Investasi', 'Portal'],
      link: 'https://www.investaceh.id/',
      c1: '#0891b2', c2: '#1d4ed8'
    }
  };

  var projectEn = {
    soya: {
      title: 'Soya — Digital Finance System',
      cat: 'Web Development',
      desc: 'A digital finance platform to record transactions, manage reports, and monitor business performance in real time. Clean, well-presented data helps owners make faster, better decisions.',
      tags: ['Web App', 'Dashboard', 'Finance']
    },
    bimbel: {
      title: 'Bimbel Khalifah',
      cat: 'Web Development',
      desc: 'An information system for Bimbel Khalifah operations: student administration, finance management, and learning services in one platform the team can use every day.',
      tags: ['Web', 'Information System', 'Education']
    },
    feb: {
      title: 'FEB Universitas Syiah Kuala',
      cat: 'Web & Branding',
      desc: 'The official website of the Faculty of Economics and Business at Universitas Syiah Kuala, along with its digital identity — informative, responsive, and easy for the academic community to access.',
      tags: ['Web', 'Branding', 'University']
    },
    ict: {
      title: 'ICT Center Universitas Syiah Kuala',
      cat: 'Web & Branding',
      desc: 'The ICT Center USK website with an informative layout and easy navigation, supporting campus technology services for students and staff.',
      tags: ['Web', 'Branding', 'IT Services']
    },
    halal: {
      title: 'Halal Aceh',
      cat: 'Web Development',
      desc: 'A halal tourism information portal for Aceh, helping travelers find destinations, food, and friendly services. Content is written to be easy to understand and access from anywhere.',
      tags: ['Web', 'Tourism', 'Information']
    },
    ecommerce: {
      title: 'E-Commerce Development',
      cat: 'Web Development',
      desc: 'An online shopping platform with a product catalog, detail pages, and a checkout flow designed for a comfortable shopping experience.',
      tags: ['E-Commerce', 'Web App']
    },
    branding: {
      title: 'Logo & Branding',
      cat: 'Branding',
      desc: 'Visual identity exploration: logos, color palettes, typography, and consistent branding systems for various brands and products.',
      tags: ['Logo', 'Visual Identity']
    },
    packaging: {
      title: 'Packaging Design',
      cat: 'Design',
      desc: 'Attractive, informative, production-ready product packaging — designed to work on store shelves and on marketplace screens.',
      tags: ['Packaging', 'Graphic Design']
    },
    rskpj: {
      title: 'RS KPJ Malaysia',
      cat: 'Web Development',
      desc: 'An information and patient support website for KPJ Healthcare Malaysia, run by Anagata Tuah Medika: doctor and hospital directory, treatment flow, cost estimates, and WhatsApp consultation for patients from Indonesia.',
      tags: ['Web', 'Healthcare', 'Form']
    },
    utaceh: {
      title: 'Universitas Terbuka Aceh',
      cat: 'Web Development',
      desc: 'The official Universitas Terbuka Aceh website, bringing academic information, student services, study programs, news, and new student admissions together in one portal.',
      tags: ['Web', 'Education', 'Portal']
    },
    fbadisys: {
      title: 'FBAdisys',
      cat: 'Web Development',
      desc: 'An information system and admin dashboard for Forum Bangun Aceh: managing assisted villages, partnerships, beneficiaries, and ODGJ data in one application.',
      tags: ['Web App', 'Dashboard', 'Information System']
    },
    inmedicall: {
      title: 'Inmedicall',
      cat: 'Web Development',
      desc: 'A medical travel companion platform for Malaysia, run by CV Anagata Tuah Medika: hospital and doctor directory, city guides, cost estimates, educational blog, and WhatsApp consultation.',
      tags: ['Web', 'Healthcare', 'Directory']
    },
    pondopos: {
      title: 'Pondo POS',
      cat: 'Web Development',
      desc: 'A point-of-sale and store management app: sales transactions, product stock, members, purchases, and financial reports in one dashboard.',
      tags: ['Web App', 'POS', 'Dashboard']
    },
    investaceh: {
      title: 'Invest in Aceh',
      cat: 'Web Development',
      desc: 'The official Invest in Aceh portal by DPMPTSP Aceh: investment potential profiles, project directory, priority sector guides, an interactive investment map, news, and licensing services in one platform.',
      tags: ['Web', 'Investment', 'Portal']
    }
  };

  var projectImages = {
    soya: 'assets/images/portfolio/soya/1.jpg',
    bimbel: 'assets/images/portfolio/bimbel-khalifah/1.jpg',
    feb: 'assets/images/portfolio/feb/1.jpg',
    ict: 'assets/images/portfolio/ict-center/1.jpg',
    halal: 'assets/images/portfolio/halalaceh/1.jpg',
    ecommerce: 'assets/images/portfolio/e-commerce/1.jpg',
    branding: 'assets/images/portfolio/logo-branding/1.jpg',
    packaging: 'assets/images/portfolio/packaging-design/1.jpg',
    rskpj: 'assets/images/portfolio/rskpj-malaysia/1.jpg',
    utaceh: 'assets/images/portfolio/ut-aceh/1.jpg',
    fbadisys: 'assets/images/portfolio/fbadisys/1.jpg',
    inmedicall: 'assets/images/portfolio/inmedicall/1.jpg',
    pondopos: 'assets/images/portfolio/pondopos/1.jpg',
    investaceh: 'assets/images/portfolio/investaceh/1.jpg'
  };

  function localizedProject(key) {
    var p = projects[key];
    if (!p) return null;
    var en = projectEn[key];
    if (currentLang() === 'en' && en) {
      return {
        title: en.title || p.title,
        cat: en.cat || p.cat,
        desc: en.desc || p.desc,
        tags: en.tags || p.tags,
        link: p.link,
        c1: p.c1,
        c2: p.c2
      };
    }
    return p;
  }

  var dialog = $('#projectDialog');
  var dTitle = $('#dialogTitle');
  var dDesc = $('#dialogDesc');
  var dCat = $('#dialogCat');
  var dTags = $('#dialogTags');
  var dLink = $('#dialogLink');
  var dNote = $('#dialogNote');
  var dBanner = $('#dialogBanner');
  var activeProject = null;

  function renderProject(key) {
    var p = localizedProject(key);
    if (!p || !dialog) return;
    dTitle.textContent = p.title;
    dDesc.textContent = p.desc;
    dCat.textContent = p.cat;
    dTags.innerHTML = p.tags.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    dLink.href = p.link || '#';
    dLink.hidden = !p.link;
    dNote.hidden = !!p.link;
    var shot = projectImages[key];
    dBanner.style.background = shot
      ? 'linear-gradient(135deg, ' + p.c1 + 'cc, ' + p.c2 + 'a6), url("' + shot + '") center / cover no-repeat'
      : 'linear-gradient(135deg, ' + p.c1 + ', ' + p.c2 + ')';
  }

  function openProject(key) {
    activeProject = key;
    renderProject(key);
    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
      document.body.classList.add('modal-open');
    }
  }

  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openProject(btn.getAttribute('data-open')); });
  });
  var dialogClose = $('#dialogClose');
  if (dialogClose) {
    dialogClose.addEventListener('click', function () { dialog.close(); });
  }
  if (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
    });
  }

  /* ------------------------------------------------------- Dialog studi kasus */
  var caseData = {
    bimbel: 'assets/case-studies/bimbel-khalifah.pdf',
    fba: 'assets/case-studies/forum-bangun-aceh.pdf'
  };
  var caseDialog = $('#caseDialog');
  var caseFrame = $('#caseFrame');
  var caseOpenTab = $('#caseOpenTab');
  var caseTitle = $('#caseDialogTitle');
  var caseTrigger = null;

  function caseTitleFrom(trigger) {
    if (!caseTitle || !trigger) return;
    var card = trigger.closest('.case-card');
    var heading = card ? card.querySelector('h3') : null;
    caseTitle.textContent = heading ? heading.textContent : '';
  }

  $$('[data-case-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var file = caseData[btn.getAttribute('data-case-open')];
      if (!file || !caseDialog || !caseFrame) return;
      caseTrigger = btn;
      caseTitleFrom(btn);
      caseFrame.src = file;
      if (caseOpenTab) caseOpenTab.href = file;
      if (typeof caseDialog.showModal === 'function') {
        caseDialog.showModal();
        document.body.classList.add('modal-open');
      }
    });
  });

  var caseClose = $('#caseClose');
  if (caseClose) {
    caseClose.addEventListener('click', function () { caseDialog.close(); });
  }
  if (caseDialog) {
    caseDialog.addEventListener('click', function (e) {
      if (e.target === caseDialog) caseDialog.close();
    });
    caseDialog.addEventListener('close', function () {
      if (caseFrame) caseFrame.src = 'about:blank';
      document.body.classList.remove('modal-open');
      if (caseTrigger) {
        caseTrigger.focus();
        caseTrigger = null;
      }
    });
  }

  document.addEventListener('awai:languagechange', function () {
    refreshLabels();
    if (dialog && dialog.open && activeProject) renderProject(activeProject);
    if (caseDialog && caseDialog.open && caseTrigger) caseTitleFrom(caseTrigger);
  });

  /* ---------------------------------------------------- Filter portofolio */
  var filters = $$('.filter');
  var projectCards = $$('.project-card');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projectCards.forEach(function (card) {
        var cats = (card.getAttribute('data-cat') || '').split(' ');
        var show = f === 'semua' || cats.indexOf(f) !== -1;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.remove('pop');
          void card.offsetWidth;
          card.classList.add('pop');
        }
      });
    });
  });

  /* ---------------------------------------------------------- Slider testimoni */
  var slider = $('[data-slider]');
  if (slider) {
    var track = $('.slider-track', slider);
    var slides = $$('.slide', slider);
    var dots = $$('.dot', slider);
    var index = 0;
    var timer = null;

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (d, j) {
        d.classList.toggle('is-active', j === index);
        d.setAttribute('aria-selected', String(j === index));
      });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      if (prefersReduced) return;
      stop();
      timer = setInterval(function () { go(index + 1); }, 6000);
    }

    var next = $('[data-next]', slider);
    var prev = $('[data-prev]', slider);
    if (next) next.addEventListener('click', function () { go(index + 1); start(); });
    if (prev) prev.addEventListener('click', function () { go(index - 1); start(); });
    dots.forEach(function (d, j) {
      d.addEventListener('click', function () { go(j); start(); });
    });
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);

    var swipeX = null;
    slider.addEventListener('pointerdown', function (e) { swipeX = e.clientX; });
    slider.addEventListener('pointerup', function (e) {
      if (swipeX === null) return;
      var dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); start(); }
    });

    go(0);
    start();
  }

  /* ------------------------------------------------------------- Accordion FAQ */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    if (!q) return;
    q.addEventListener('click', function () {
      var wasOpen = item.classList.contains('is-open');
      $$('.faq-item').forEach(function (other) {
        other.classList.remove('is-open');
        var otherQ = $('.faq-q', other);
        if (otherQ) otherQ.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------- Form kontak */
  var form = $('#contactForm');
  var note = $('#formNote');
  if (form) {
    var captchaQuestion = $('#captchaQuestion');

    function loadCaptcha() {
      if (!captchaQuestion) return;
      fetch('captcha.php', { headers: { 'X-Requested-With': 'XMLHttpRequest' }, cache: 'no-store' })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.question) captchaQuestion.textContent = data.question;
        })
        .catch(function () {
          captchaQuestion.textContent = '?';
        });
    }
    loadCaptcha();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var submitBtn = form.querySelector('button[type="submit"]');
      var endpoint = form.getAttribute('action') || 'contact.php';
      if (submitBtn) submitBtn.disabled = true;
      if (note) {
        note.textContent = '';
        note.classList.remove('is-success');
      }
      fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      })
        .then(function (res) {
          return res.json().catch(function () {
            return { ok: res.ok, message: '' };
          }).then(function (data) {
            return { ok: res.ok && data.ok !== false, message: data.message || '' };
          });
        })
        .then(function (result) {
          if (note) {
            note.textContent = result.ok
              ? msg('form.noteSuccess', 'Terima kasih! Pesan Anda sudah diterima.')
              : msg('form.noteError', 'Maaf, pesan gagal dikirim. Silakan coba lagi.');
            note.classList.toggle('is-success', result.ok);
          }
          if (result.ok) form.reset();
          if (submitBtn) submitBtn.disabled = false;
          loadCaptcha();
        })
        .catch(function () {
          if (note) {
            note.textContent = msg('form.noteError', 'Maaf, pesan gagal dikirim. Silakan coba lagi.');
            note.classList.remove('is-success');
          }
          if (submitBtn) submitBtn.disabled = false;
          loadCaptcha();
        });
    });
  }
})();
