// ==========================================================================
// MINIMALIST PORTFOLIO — JAVASCRIPT
// Jimwel Alferez
// ==========================================================================

document.addEventListener('DOMContentLoaded', function () {
    initializeTheme();
    initializeNavigation();
    initializeLightbox();
    initializeGallery();
    initializeJournalGallery();
    initializeClickableImages();
    initializeBackToTop();
    initializeFadeIns();
    initializeTypingTest();
    initializePixelCat();
});

// ==========================================================================
// THEME (light default, dark toggle, persisted)
// ==========================================================================

function initializeTheme() {
    const root = document.documentElement;
    const toggles = document.querySelectorAll('.theme-toggle');

    function apply(theme) {
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
        toggles.forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        });
    }

    let saved = 'light';
    try {
        saved = localStorage.getItem('theme') || 'light';
    } catch (e) { /* storage unavailable */ }
    apply(saved);

    toggles.forEach(btn => btn.addEventListener('click', function () {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        try {
            localStorage.setItem('theme', next);
        } catch (e) { /* storage unavailable */ }
    }));
}

// ==========================================================================
// NAVIGATION
// ==========================================================================

function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    const mobileToggle = document.getElementById('mobileToggle');
    const navWrapper = document.querySelector('.nav-wrapper');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', function () {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        navbar.classList.toggle('scrolled', scrollTop > 40);
        updateActiveNavLink();
    });

    function closeMobileMenu() {
        mobileToggle?.classList.remove('active');
        navWrapper?.classList.remove('active');
        document.body.style.overflow = '';
    }

    mobileToggle?.addEventListener('click', function () {
        this.classList.toggle('active');
        navWrapper?.classList.toggle('active');
    });

    navLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navWrapper?.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    document.addEventListener('click', function (e) {
        if (navWrapper?.classList.contains('active') &&
            !navWrapper.contains(e.target) &&
            !mobileToggle.contains(e.target)) {
            closeMobileMenu();
        }
    });

    // Smooth scroll with navbar offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - 76;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;
    let currentSection = '';

    sections.forEach(section => {
        if (scrollPosition >= section.offsetTop &&
            scrollPosition < section.offsetTop + section.clientHeight) {
            currentSection = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
    });
}

// ==========================================================================
// LIGHTBOX (shared by gallery, journal, and single clickable images)
// ==========================================================================

let lightboxItems = [];
let lightboxIndex = 0;

function initializeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-nav.next').addEventListener('click', () => stepLightbox(1));
    lightbox.querySelector('.lightbox-nav.prev').addEventListener('click', () => stepLightbox(-1));

    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
    });
}

function openLightbox(items, index) {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || !items.length) return;

    lightboxItems = items;
    lightboxIndex = index;

    lightbox.querySelectorAll('.lightbox-nav').forEach(nav => {
        nav.style.display = items.length > 1 ? 'flex' : 'none';
    });

    updateLightboxContent();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function updateLightboxContent() {
    const lightbox = document.getElementById('lightbox');
    const item = lightboxItems[lightboxIndex];
    if (!item) return;

    const image = lightbox.querySelector('.lightbox-image');
    image.classList.add('swap-out');

    setTimeout(() => {
        const reveal = () => image.classList.remove('swap-out');
        image.onload = reveal;
        image.src = item.image;
        image.alt = item.title;
        lightbox.querySelector('.lightbox-title').textContent = item.title;
        lightbox.querySelector('.lightbox-description').textContent = item.description || '';
        lightbox.querySelector('.lightbox-date').textContent = item.date || '';
        lightbox.querySelector('.lightbox-category').textContent =
            (item.category && item.category[0]) || '';

        // Cached images may not fire onload reliably; reveal regardless.
        if (image.complete) setTimeout(reveal, 40);
        setTimeout(reveal, 450);
    }, 200);
}

function stepLightbox(direction) {
    if (lightboxItems.length < 2) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    updateLightboxContent();
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lightboxItems = [];
    lightboxIndex = 0;
}

// ==========================================================================
// GALLERY
// ==========================================================================

function initializeGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    if (!galleryGrid) return;

    const galleryData = [
        { id: 1,  image: 'images/gallery/worldtech.jpg',   title: 'WorldTech Solutions',      description: 'Enterprise IT infrastructure tour',                 category: ['day1', 'it-company'],    date: 'Nov 19, 2025' },
        { id: 2,  image: 'images/gallery/baihotel.jpg',    title: 'Bai Hotel Cebu',           description: 'Cebu Accommodation',                                category: ['day1', 'accommodation'], date: 'Nov 19, 2025' },
        { id: 3,  image: 'images/gallery/panglao.jpg',     title: 'Panglao Vista Suites',     description: 'Bohol Accommodation',                               category: ['day1', 'accommodation'], date: 'Nov 22, 2025' },
        { id: 4,  image: 'images/gallery/rivanit.jpg',     title: 'RIVAN IT Cebu',            description: 'IT consulting and business solutions workshop',     category: ['day2', 'it-company'],    date: 'Nov 20, 2025' },
        { id: 5,  image: 'images/gallery/rivanitcebu.jpg', title: 'RIVAN IT Cebu',            description: 'Bus A Group photo',                                 category: ['day2', 'workshop'],      date: 'Nov 20, 2025' },
        { id: 6,  image: 'images/gallery/lapulapu.jpg',    title: 'Lapu Lapu',                description: 'Mactan Shrine Lapu Lapu',                           category: ['day2', 'cultural'],      date: 'Nov 19, 2025' },
        { id: 7,  image: 'images/gallery/somaclunch.jpg',  title: 'SOMAC Korean Restaurant',  description: 'Lunch',                                             category: ['day3', 'lunch'],         date: 'Nov 19, 2025' },
        { id: 8,  image: 'images/gallery/codechum.jpg',    title: 'Code Chum',                description: 'Educational technology platform demonstration',     category: ['day3', 'it-company'],    date: 'Nov 20, 2025' },
        { id: 9,  image: 'images/gallery/cit.jpg',         title: 'CIT University',           description: 'CIT University Visit',                              category: ['day3', 'workshop'],      date: 'Nov 20, 2025' },
        { id: 10, image: 'images/gallery/mata.jpg',        title: 'MATA Technologies',        description: 'Philippine VR, 360° tours, and digital mapping.', category: ['day4', 'it-company'], date: 'Nov 21, 2025' },
        { id: 11, image: 'images/gallery/loboc.jpg',       title: 'Loboc River Cruise',       description: 'Tourist attraction',                                category: ['day4', 'cultural'],      date: 'Nov 22, 2025' },
        { id: 12, image: 'images/gallery/baclayon.jpg',    title: 'Baclayon Church',          description: 'Baclayon Church',                                   category: ['day4', 'cultural'],      date: 'Nov 22, 2025' }
    ];

    const additionalImages = [
        { id: 13, image: 'images/gallery/chocolate.jpg',  title: 'Chocolate Hills',  description: 'Bohol-bound tour memory',            category: ['cultural'], date: 'Nov 22, 2025' },
        { id: 14, image: 'images/gallery/tagbilaran.jpg', title: 'Tagbilaran 911',   description: 'Local emergency response system',    category: ['visit'],    date: 'Nov 22, 2025' }
    ];

    function renderGallery(items) {
        galleryGrid.innerHTML = '';
        items.forEach((item, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `<img src="${item.image}" alt="${item.title}" loading="lazy">`;
            galleryItem.addEventListener('click', () => openLightbox(items, index));
            galleryGrid.appendChild(galleryItem);
        });
    }

    const loadMoreBtn = document.querySelector('.btn-load');
    loadMoreBtn?.addEventListener('click', function () {
        galleryData.push(...additionalImages);
        renderGallery(galleryData);
        this.textContent = 'all photos loaded';
        this.disabled = true;
    });

    renderGallery(galleryData);
}

// ==========================================================================
// TOUR JOURNAL
// ==========================================================================

function initializeJournalGallery() {
    const journalRows = document.querySelectorAll('.journal-page-card');
    if (!journalRows.length) return;

    const journalData = [
        { id: 1, image: 'images/gallery/journal/tj2.jpg', title: 'Journal Page 1 - WorldTech Solutions', description: 'First day at WorldTech Information Solutions - Enterprise infrastructure insights', category: ['journal'], date: 'November 19, 2025' },
        { id: 2, image: 'images/gallery/journal/tj3.jpg', title: 'Journal Page 2 - RIVAN IT Cebu',       description: 'Second day at RIVAN IT Cebu - Networking and certification training',              category: ['journal'], date: 'November 20, 2025' },
        { id: 3, image: 'images/gallery/journal/tj4.jpg', title: 'Journal Page 3 - CodeChum',            description: 'CodeChum platform visit - Programming education insights',                        category: ['journal'], date: 'November 20, 2025' },
        { id: 4, image: 'images/gallery/journal/tj5.jpg', title: 'Journal Page 4 - MATA Technologies',   description: 'MATA Technologies visit - VR and digital solutions',                              category: ['journal'], date: 'November 21, 2025' },
        { id: 5, image: 'images/gallery/journal/tj6.jpg', title: 'Journal Page 5 - Tagbilaran 911',      description: 'Tagbilaran 911 visit - Emergency response technology',                            category: ['journal'], date: 'November 22, 2025' },
        { id: 6, image: 'images/gallery/journal/tj7.jpg', title: 'Journal Page 6 - Impression Sheet',    description: 'Impression Sheet',                                                                 category: ['journal'], date: 'November 22, 2025' }
    ];

    journalRows.forEach((row, index) => {
        row.addEventListener('click', () => openLightbox(journalData, index));
    });
}

// ==========================================================================
// SINGLE CLICKABLE IMAGES (profile, certificate)
// ==========================================================================

function initializeClickableImages() {
    document.querySelectorAll('.clickable-image').forEach(el => {
        el.addEventListener('click', function () {
            openLightbox([{
                image: `images/${this.getAttribute('data-image')}`,
                title: this.getAttribute('data-title'),
                description: this.getAttribute('data-description'),
                category: [''],
                date: ''
            }], 0);
        });
    });
}

// ==========================================================================
// BACK TO TOP
// ==========================================================================

function initializeBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', function () {
        backToTopBtn.classList.toggle('visible', window.pageYOffset > 400);
    });

    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ==========================================================================
// SCROLL FADE-INS
// ==========================================================================

function initializeFadeIns() {
    const elements = document.querySelectorAll('[data-fade]');
    if (!elements.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
                // Clear the inline animation styles once revealed so CSS
                // hover/active transforms aren't stuck on the slow transition.
                setTimeout(() => {
                    el.style.transition = '';
                    el.style.transform = '';
                    el.style.opacity = '';
                }, 600);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(14px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}

// ==========================================================================
// TYPING TEST
// ==========================================================================

function initializeTypingTest() {
    const overlay = document.getElementById('typingOverlay');
    if (!overlay) return;

    const wordsEl = document.getElementById('typingWords');
    const wpmEl = document.getElementById('typingWpm');
    const accEl = document.getElementById('typingAcc');
    const timeEl = document.getElementById('typingTime');
    const keyboardEl = document.getElementById('typingKeyboard');
    const input = document.getElementById('typingInput');
    const trigger = document.getElementById('typingTrigger');
    const closeBtn = document.getElementById('typingClose');

    const WORDS = (
        'the be to of and a in that have it for not on with he as you do at this but his by from they ' +
        'we say her she or an will my one all would there their what so up out if about who get which ' +
        'go me when make can like time no just him know take people into year your good some could ' +
        'them see other than then now look only come its over think also back after use two how our ' +
        'work first well way even new want because any these give day most us is was are been has had ' +
        'were said did having may should call world over school still try last ask need too feel ' +
        'three state never become between high really something most another much family own leave ' +
        'put old while mean keep student great same big group begin seem country help talk where turn ' +
        'problem every start hand might show part against place such again few case week company ' +
        'system each right program hear question during play run small number off always move night ' +
        'live point believe hold today bring happen next without before large all million must home ' +
        'under water room write mother area national money story young fact month different lot study ' +
        'book eye job word though business issue side kind four head far black both long house yes ' +
        'since provide service around friend important father sit away until power hour game often ' +
        'yet line end among ever stand bad lose however member pay law meet car city almost include ' +
        'continue set later community name five once white least learn real change team minute best ' +
        'several idea kid body information nothing ago lead social understand whether watch together ' +
        'follow parent stop face anything create public already speak others read level allow add ' +
        'office spend door health person art sure war history party within grow result open morning ' +
        'walk reason low win research girl guy early food moment himself air teacher force offer'
    ).split(/\s+/).filter(Boolean);

    const WORD_COUNT = 40;

    let target = '';
    let chars = [];
    let wordsInner = null;
    let pos = 0;
    let correctChars = 0;
    let keystrokes = 0;
    let correctKeystrokes = 0;
    let started = false;
    let finished = false;
    let startTime = 0;
    let timerId = null;

    buildKeyboard();

    function buildKeyboard() {
        keyboardEl.innerHTML = '';
        ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(rowKeys => {
            const row = document.createElement('div');
            row.className = 'kb-row';
            rowKeys.split('').forEach(k => {
                const key = document.createElement('div');
                key.className = 'kb-key';
                key.dataset.key = k;
                key.textContent = k;
                row.appendChild(key);
            });
            keyboardEl.appendChild(row);
        });
        const spaceRow = document.createElement('div');
        spaceRow.className = 'kb-row';
        const space = document.createElement('div');
        space.className = 'kb-key space';
        space.dataset.key = ' ';
        space.textContent = 'SPACE';
        spaceRow.appendChild(space);
        keyboardEl.appendChild(spaceRow);
    }

    function setKeyState(key, pressed) {
        const k = key === ' ' ? ' ' : key.toLowerCase();
        const el = keyboardEl.querySelector(`.kb-key[data-key="${k}"]`);
        if (el) el.classList.toggle('pressed', pressed);
    }

    function clearPressed() {
        keyboardEl.querySelectorAll('.kb-key.pressed').forEach(el => el.classList.remove('pressed'));
    }

    function newTest() {
        const picked = [];
        for (let i = 0; i < WORD_COUNT; i++) {
            picked.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
        }
        target = picked.join(' ');

        wordsEl.innerHTML = '';
        wordsEl.classList.remove('done');
        wordsInner = document.createElement('div');
        wordsInner.className = 'typing-words-inner';
        wordsEl.appendChild(wordsInner);
        chars = target.split('').map(ch => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = ch;
            wordsInner.appendChild(span);
            return span;
        });

        pos = 0;
        correctChars = 0;
        keystrokes = 0;
        correctKeystrokes = 0;
        started = false;
        finished = false;
        clearInterval(timerId);
        timerId = null;

        wpmEl.textContent = '0';
        accEl.textContent = '100%';
        timeEl.textContent = '0s';

        chars[0].classList.add('current');
        wordsInner.style.transform = 'translateY(0)';
    }

    function updateStats() {
        if (started && !finished) {
            const seconds = Math.floor((Date.now() - startTime) / 1000);
            timeEl.textContent = seconds + 's';
            const minutes = (Date.now() - startTime) / 60000;
            if (minutes > 0) {
                wpmEl.textContent = String(Math.round((correctChars / 5) / minutes));
            }
        }
        accEl.textContent = keystrokes
            ? Math.round((correctKeystrokes / keystrokes) * 100) + '%'
            : '100%';
    }

    function updateScroll() {
        const span = chars[Math.min(pos, chars.length - 1)];
        if (!span || !wordsInner) return;
        const lineHeight = parseFloat(getComputedStyle(wordsEl).lineHeight) || 38;
        wordsInner.style.transform =
            'translateY(' + (-Math.max(0, span.offsetTop - lineHeight)) + 'px)';
    }

    function finish() {
        clearInterval(timerId);
        timerId = null;
        updateStats();
        finished = true;
        wordsEl.classList.add('done');
    }

    function openTyping() {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        newTest();
        setTimeout(() => input.focus(), 60);
    }

    function closeTyping() {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        clearInterval(timerId);
        timerId = null;
        clearPressed();
        input.blur();
    }

    function processChar(ch) {
        if (finished || !chars[pos]) return;

        if (!started) {
            started = true;
            startTime = Date.now();
            timerId = setInterval(updateStats, 250);
        }

        const span = chars[pos];
        keystrokes++;
        if (ch === target[pos]) {
            span.classList.add('correct');
            correctChars++;
            correctKeystrokes++;
        } else {
            span.classList.add('wrong');
        }
        span.classList.remove('current');
        pos++;

        if (pos >= target.length) {
            finish();
            return;
        }

        chars[pos].classList.add('current');
        updateScroll();
        updateStats();
    }

    function doBackspace() {
        if (finished || pos === 0) return;
        if (chars[pos]) chars[pos].classList.remove('current');
        pos--;
        const span = chars[pos];
        if (span.classList.contains('correct')) correctChars--;
        span.classList.remove('correct', 'wrong');
        span.classList.add('current');
        updateScroll();
        updateStats();
    }

    function handleKey(e) {
        if (!overlay.classList.contains('active')) {
            // Alt+T opens the test from anywhere
            if (e.altKey && (e.code === 'KeyT' || e.key === 't' || e.key === 'T')) {
                e.preventDefault();
                openTyping();
            }
            return;
        }

        if (e.key === 'Escape') {
            e.preventDefault();
            closeTyping();
            return;
        }
        if (e.key === 'Tab') {
            e.preventDefault();
            newTest();
            return;
        }

        setKeyState(e.key, true);

        if (e.key === 'Backspace') {
            e.preventDefault();
            doBackspace();
            return;
        }

        if (e.key.length !== 1 || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        processChar(e.key);
    }

    document.addEventListener('keydown', handleKey);
    document.addEventListener('keyup', function (e) {
        setKeyState(e.key, false);
    });

    // Fallback for keyboards that don't emit per-key keydown events
    // (mobile virtual keyboards, IME/insertText input). Desktop keydown
    // calls preventDefault(), so no double handling happens here.
    input.addEventListener('input', function (e) {
        if (!overlay.classList.contains('active')) {
            input.value = '';
            return;
        }
        if (e.inputType === 'deleteContentBackward') {
            doBackspace();
        } else {
            const data = e.data || input.value;
            for (const ch of data) processChar(ch);
        }
        input.value = '';
    });

    trigger?.addEventListener('click', openTyping);
    closeBtn?.addEventListener('click', closeTyping);

    // Keep the hidden input focused (mobile keyboards) while the overlay is open
    overlay.addEventListener('click', function (e) {
        if (e.target.closest('.typing-close')) return;
        if (overlay.classList.contains('active')) input.focus();
    });
}

// ==========================================================================
// PIXEL CAT — walks along the footer line.
// Scrolling scares it into a Halloween-cat stance; clicking it triggers
// zoomies. Drawn with box-shadow pixels in currentColor, so it is black
// in light theme and white in dark theme automatically.
// ==========================================================================

function initializePixelCat() {
    const home = document.querySelector('.footer .container');
    if (!home) return;

    const SCALE = 2;
    const COLS = 16;
    const ROWS = 13;

    const FRAMES = {
        walkA: [
            '................',
            '................',
            '..........#..#..',
            '..........####..',
            '..........####..',
            '.#.........###..',
            '.#.......#####..',
            '..#.....######..',
            '..############..',
            '..############..',
            '...##########...',
            '...##.....##....',
            '..##........##..'
        ],
        walkB: [
            '................',
            '................',
            '..........#..#..',
            '..........####..',
            '..........####..',
            '..#........###..',
            '.##......#####..',
            '..#.....######..',
            '..############..',
            '..############..',
            '...##########...',
            '....##...##.....',
            '....##...##.....'
        ],
        scare: [
            '..#.............',
            '..#.............',
            '...#...####.....',
            '...#..######..#.',
            '....#########.##',
            '....############',
            '.....###########',
            '.....##########.',
            '.....#########..',
            '....##########..',
            '....##.....##...',
            '....##.....##...',
            '...###....###...'
        ],
        runA: [
            '................',
            '................',
            '..........#..#..',
            '..........####..',
            '..........####..',
            '#...........##..',
            '##.........####.',
            '.##############.',
            '.##############.',
            '..############..',
            '.###........###.',
            '##............##',
            '................'
        ],
        runB: [
            '................',
            '................',
            '..........#..#..',
            '..........####..',
            '..........####..',
            '.#..........##..',
            '.##.........####',
            '..##############',
            '..##############',
            '...###########..',
            '....###..###....',
            '....##....##....',
            '................'
        ]
    };

    function toShadow(map) {
        const parts = [];
        map.forEach((row, y) => {
            for (let x = 0; x < row.length; x++) {
                if (row[x] === '#') {
                    parts.push((x * SCALE) + 'px ' + (y * SCALE) + 'px');
                }
            }
        });
        return parts.join(', ');
    }

    const SHADOWS = {};
    Object.keys(FRAMES).forEach(name => { SHADOWS[name] = toShadow(FRAMES[name]); });

    const cat = document.createElement('div');
    cat.className = 'pixel-cat';
    cat.setAttribute('aria-hidden', 'true');
    const sprite = document.createElement('div');
    sprite.className = 'pixel-cat-sprite';
    cat.appendChild(sprite);
    home.appendChild(cat);

    const W = COLS * SCALE;
    const H = ROWS * SCALE;
    cat.style.width = W + 'px';
    cat.style.height = H + 'px';
    cat.style.top = (1 - H) + 'px'; // feet resting on the footer's top hairline

    let x = 16;
    let dir = 1;                    // 1 → walking right, -1 → walking left
    let mode = 'walk';              // walk | scare | run
    let flip = false;               // frame alternator
    let frameTimer = 0;
    let lastTime = 0;
    let runUntil = 0;
    let rafId = null;
    let footerVisible = false;
    let scareTimer = null;

    const SPEED = { walk: 22, run: 200 };      // px per second
    const FRAME_MS = { walk: 240, run: 90 };   // frame swap cadence

    function applyFrame() {
        let s;
        if (mode === 'scare') s = SHADOWS.scare;
        else if (mode === 'run') s = flip ? SHADOWS.runA : SHADOWS.runB;
        else s = flip ? SHADOWS.walkA : SHADOWS.walkB;
        sprite.style.boxShadow = s;
    }

    function tick(now) {
        rafId = requestAnimationFrame(tick);
        if (!lastTime) lastTime = now;
        const dt = Math.min(64, now - lastTime);
        lastTime = now;

        if (mode === 'run' && now >= runUntil) {
            mode = 'walk';
            frameTimer = 0;
            applyFrame();
        }

        if (mode !== 'scare') {
            x += dir * SPEED[mode] * dt / 1000;
            const maxX = Math.max(0, home.clientWidth - W);
            if (x <= 0) { x = 0; dir = 1; }
            else if (x >= maxX) { x = maxX; dir = -1; }

            frameTimer += dt;
            if (frameTimer >= FRAME_MS[mode]) {
                frameTimer = 0;
                flip = !flip;
                applyFrame();
            }
        }

        cat.style.transform = 'translate3d(' + x + 'px,0,0) scaleX(' + dir + ')';
    }

    // Scrolling startles the cat into its Halloween stance
    window.addEventListener('scroll', function () {
        if (!footerVisible || mode === 'run') return;
        if (mode !== 'scare') {
            mode = 'scare';
            applyFrame();
        }
        clearTimeout(scareTimer);
        scareTimer = setTimeout(function () {
            if (mode === 'scare') {
                mode = 'walk';
                frameTimer = 0;
                applyFrame();
            }
        }, 800);
    }, { passive: true });

    // Clicking the cat gives it the zoomies
    cat.addEventListener('click', function () {
        clearTimeout(scareTimer);
        mode = 'run';
        runUntil = performance.now() + 1600;
        frameTimer = FRAME_MS.run;
        applyFrame();
    });

    // Only animate while the footer is on screen
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                footerVisible = entry.isIntersecting;
                if (footerVisible && rafId === null) {
                    lastTime = 0;
                    rafId = requestAnimationFrame(tick);
                } else if (!footerVisible && rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            });
        });
        io.observe(home);
    } else {
        rafId = requestAnimationFrame(tick);
    }

    applyFrame();
}

// ==========================================================================
// PDF CV GENERATOR
// ==========================================================================

function generateCV(btn) {
    if (typeof html2pdf === 'undefined') {
        alert('PDF library is still loading. Please try again in a moment.');
        return;
    }

    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>generating...</span>';
    btn.disabled = true;

    const dateEl = document.getElementById('cv-gen-date');
    if (dateEl) {
        dateEl.textContent = new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    }

    const template = document.getElementById('cv-template');
    template.classList.add('pdf-mode');

    const options = {
        margin:      [0, 0, 0, 0],
        filename:    'Jimwel-Alferez-CV.pdf',
        image:       { type: 'jpeg', quality: 0.98 },
        html2canvas: {
            scale:           2,
            useCORS:         true,
            letterRendering: true,
            backgroundColor: '#ffffff'
        },
        jsPDF: {
            unit:        'mm',
            format:      'a4',
            orientation: 'portrait',
            compress:    true
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf()
        .set(options)
        .from(template)
        .save()
        .then(() => {
            template.classList.remove('pdf-mode');
            btn.innerHTML = '<i class="fas fa-check"></i><span>downloaded!</span>';
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            }, 2500);
        })
        .catch(() => {
            template.classList.remove('pdf-mode');
            btn.innerHTML = originalHTML;
            btn.disabled = false;
            alert('Could not generate PDF. Please try again.');
        });
}
