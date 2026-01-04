// ==========================================================================
// IMPRESSIVE EDUCATIONAL TOUR PORTFOLIO - JAVASCRIPT
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    // 1. Initialize Core Components
    initializePreloader();
    initializeNavigation();
    initializeHero();
    initializeStats();
    initializeGallery();
    initializeBackToTop();
    initializeAnimations();
    initializeParticles();
    initializeClickableImages();
    initializeJournalGallery(); // New function for journal gallery

    // 2. Add Event Listeners
    setupEventListeners();
    
    // 3. Load Initial Data
    loadInitialContent();
});

// ==========================================================================
// 1. INITIALIZATION FUNCTIONS
// ==========================================================================

function initializePreloader() {
    const preloader = document.querySelector('.preloader');
    if (!preloader) return;
    
    // Simulate loading progress
    let progress = 0;
    const progressBar = document.querySelector('.progress-bar::after');
    const progressText = document.querySelector('.progress-text');
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // Fade out preloader
            setTimeout(() => {
                preloader.classList.add('fade-out');
                
                setTimeout(() => {
                    preloader.style.display = 'none';
                    document.body.classList.remove('loading');
                }, 500);
            }, 300);
        }
    }, 100);
}

function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.querySelectorAll('.nav-link');
    const navWrapper = document.querySelector('.nav-wrapper');
    
    // Navbar scroll effect
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add/remove scrolled class
        if (scrollTop > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Update active nav link
        updateActiveNavLink();
        
        lastScrollTop = scrollTop;
    });
    
    // Mobile menu toggle
    mobileToggle?.addEventListener('click', function() {
        this.classList.toggle('active');
        navWrapper?.classList.toggle('active');
        document.body.style.overflow = navWrapper?.classList.contains('active') ? 'hidden' : '';
    });
    
    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            mobileToggle?.classList.remove('active');
            navWrapper?.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Close mobile menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navWrapper?.classList.contains('active')) {
            mobileToggle?.classList.remove('active');
            navWrapper?.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            
            const target = document.querySelector(href);
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;
    
    let currentSection = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSection = sectionId;
        }
    });
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

function initializeHero() {
    // Canvas animation for hero background
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: 0, y: 0, radius: 100 };
    
    // Set canvas dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.color = `rgba(76, 201, 240, ${Math.random() * 0.3 + 0.1})`;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Bounce off walls
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
            
            // Mouse interaction
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= dx * force * 0.05;
                this.y -= dy * force * 0.05;
            }
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw connections
            particles.forEach(particle => {
                const dx = this.x - particle.x;
                const dy = this.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    ctx.strokeStyle = `rgba(76, 201, 240, ${0.1 * (1 - distance/100)})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(this.x, this.y);
                    ctx.lineTo(particle.x, particle.y);
                    ctx.stroke();
                }
            });
        }
    }
    
    // Initialize particles
    function initParticles() {
        particles = [];
        const particleCount = Math.floor((canvas.width * canvas.height) / 10000);
        
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    // Mouse move event
    canvas.addEventListener('mousemove', function(e) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    
    // Initialize and animate
    initParticles();
    animate();
    
    // Handle window resize
    window.addEventListener('resize', function() {
        resizeCanvas();
        initParticles();
    });
}

function initializeStats() {
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    
    if (!statNumbers.length) return;
    
    // Check if stats are in viewport
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const suffix = element.getAttribute('data-suffix') || '';
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + suffix;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + suffix;
        }
    }, 16);
}

function initializeClickableImages() {
    const clickableImages = document.querySelectorAll('.clickable-image');
    
    clickableImages.forEach(image => {
        image.addEventListener('click', function() {
            const imageSrc = this.getAttribute('data-image');
            const title = this.getAttribute('data-title');
            const description = this.getAttribute('data-description');
            
            // Create custom data for lightbox
            const customData = {
                id: 'custom-' + Date.now(),
                image: `images/${imageSrc}`,
                title: title,
                description: description,
                category: ['custom'],
                date: 'Click to view details'
            };
            
            // Open lightbox with this image
            openLightboxWithCustomData(customData);
        });
        
        // Add hover effect
        image.addEventListener('mouseenter', function() {
            this.style.cursor = 'pointer';
            this.style.transform = this.style.transform ? this.style.transform + ' scale(1.05)' : 'scale(1.05)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        image.addEventListener('mouseleave', function() {
            this.style.transform = this.style.transform.replace(' scale(1.05)', '');
        });
    });
}

function openLightboxWithCustomData(data) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxTitle = lightbox.querySelector('.lightbox-title');
    const lightboxDesc = lightbox.querySelector('.lightbox-description');
    const lightboxDate = lightbox.querySelector('.lightbox-date');
    const lightboxCategory = lightbox.querySelector('.lightbox-category');
    
    // Fade out current content
    lightboxImage.style.opacity = '0';
    
    setTimeout(() => {
        lightboxImage.src = data.image;
        lightboxImage.alt = data.title;
        lightboxTitle.textContent = data.title;
        lightboxDesc.textContent = data.description;
        lightboxDate.textContent = data.date;
        lightboxCategory.textContent = data.category[0] || 'Custom';
        
        // Hide navigation buttons for single image
        lightbox.querySelectorAll('.lightbox-nav').forEach(nav => nav.style.display = 'none');
        
        // Fade in new content
        setTimeout(() => {
            lightboxImage.style.opacity = '1';
        }, 50);
    }, 300);
    
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Close button functionality
    const closeBtn = lightbox.querySelector('.lightbox-close');
    closeBtn.onclick = function() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        lightbox.querySelectorAll('.lightbox-nav').forEach(nav => nav.style.display = 'flex');
    };
}

function initializeJournalGallery() {
    const journalPages = document.querySelectorAll('.journal-page-card');
    const lightbox = document.getElementById('lightbox');
    
    if (!journalPages.length || !lightbox) return;
    
    // Journal page data
// Journal page data - Updated to match your actual image paths
const journalData = [
    {
        id: 1,
        image: 'images/gallery/journal/tj2.jpg',  // Changed from 'images/journal/journal1.jpg'
        title: 'Journal Page 1 - WorldTech Solutions',
        description: 'First day at WorldTech Information Solutions - Enterprise infrastructure insights',
        category: ['journal', 'day1'],
        date: 'November 19, 2025'
    },
    {
        id: 2,
        image: 'images/gallery/journal/tj3.jpg',  // Changed from 'images/journal/journal2.jpg'
        title: 'Journal Page 2 - RIVAN IT Cebu',
        description: 'Second day at RIVAN IT Cebu - Networking and certification training',
        category: ['journal', 'day2'],
        date: 'November 20, 2025'
    },
    {
        id: 3,
        image: 'images/gallery/journal/tj4.jpg',  // Changed from 'images/journal/journal3.jpg'
        title: 'Journal Page 3 - CodeChum',
        description: 'CodeChum platform visit - Programming education insights',
        category: ['journal', 'day2'],
        date: 'November 20, 2025'
    },
    {
        id: 4,
        image: 'images/gallery/journal/tj5.jpg',  // Changed from 'images/journal/journal4.jpg'
        title: 'Journal Page 4 - MATA Technologies',
        description: 'MATA Technologies visit - VR and digital solutions',
        category: ['journal', 'day3'],
        date: 'November 21, 2025'
    },
    {
        id: 5,
        image: 'images/gallery/journal/tj6.jpg',  // Changed from 'images/journal/journal5.jpg'
        title: 'Journal Page 5 - Tagbilaran 911',
        description: 'Tagbilaran 911 visit - Emergency response technology',
        category: ['journal', 'day4'],
        date: 'November 22, 2025'
    },
    {
        id: 6,
        image: 'images/gallery/journal/tj7.jpg',  // Changed from 'images/journal/journal6.jpg'
        title: 'Journal Page 6 - Impression Sheet',
        description: 'Impression Sheet',
        category: ['journal', 'cultural'],
        date: 'November 22, 2025'
    }
];
    
    let currentJournalIndex = 0;
    
    // Add click events to journal pages
    journalPages.forEach((page, index) => {
        page.addEventListener('click', () => openJournalLightbox(index));
    });
    
    function openJournalLightbox(index) {
        currentJournalIndex = index;
        updateJournalLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Show navigation buttons for journal
        lightbox.querySelectorAll('.lightbox-nav').forEach(nav => nav.style.display = 'flex');
    }
    
    function updateJournalLightboxContent() {
        const item = journalData[currentJournalIndex];
        if (!item) return;
        
        const lightboxImage = lightbox.querySelector('.lightbox-image');
        const lightboxTitle = lightbox.querySelector('.lightbox-title');
        const lightboxDesc = lightbox.querySelector('.lightbox-description');
        const lightboxDate = lightbox.querySelector('.lightbox-date');
        const lightboxCategory = lightbox.querySelector('.lightbox-category');
        
        // Fade out current content
        lightboxImage.style.opacity = '0';
        
        setTimeout(() => {
            lightboxImage.src = item.image;
            lightboxImage.alt = item.title;
            lightboxTitle.textContent = item.title;
            lightboxDesc.textContent = item.description;
            lightboxDate.textContent = item.date;
            lightboxCategory.textContent = 'Journal Page ' + (currentJournalIndex + 1);
            
            // Fade in new content
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
            }, 50);
        }, 300);
    }
    
    function closeJournalLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        currentJournalIndex = 0;
    }
    
    function nextJournalPage() {
        currentJournalIndex = (currentJournalIndex + 1) % journalData.length;
        updateJournalLightboxContent();
    }
    
    function prevJournalPage() {
        currentJournalIndex = (currentJournalIndex - 1 + journalData.length) % journalData.length;
        updateJournalLightboxContent();
    }
    
    // Lightbox navigation for journal
    const nextBtn = lightbox.querySelector('.lightbox-nav.next');
    const prevBtn = lightbox.querySelector('.lightbox-nav.prev');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    
    if (nextBtn && prevBtn && closeBtn) {
        nextBtn.addEventListener('click', nextJournalPage);
        prevBtn.addEventListener('click', prevJournalPage);
        closeBtn.addEventListener('click', closeJournalLightbox);
    }
    
    // Keyboard navigation for journal
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeJournalLightbox();
        if (e.key === 'ArrowRight') nextJournalPage();
        if (e.key === 'ArrowLeft') prevJournalPage();
    });
}

function initializeGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    const lightbox = document.getElementById('lightbox');
    
    if (!galleryGrid || !lightbox) return;
    
    // Gallery data with local images
    const galleryData = [
        // Day 1 images
        {
            id: 1,
            image: 'images/gallery/worldtech.jpg',
            title: 'WorldTech Solutions',
            description: 'Enterprise IT infrastructure tour',
            category: ['day1', 'it-company'],
            date: 'Nov 19, 2025'
        },
        {
            id: 2,
            image: 'images/gallery/baihotel.jpg',
            title: 'Bai Hotel Cebu',
            description: 'Cebu Accommodation',
            category: ['day1', 'accommodation'],
            date: 'Nov 19, 2025'
        },
        {
            id: 3,
            image: 'images/gallery/panglao.jpg',
            title: 'Panglao Vista Suites',
            description: 'Bohol Accommodation',
            category: ['day1', 'accommodation'],
            date: 'Nov 22, 2025'
        },
        
        // Day 2 images
        {
            id: 4,
            image: 'images/gallery/rivanit.jpg',
            title: 'RIVAN IT Cebu',
            description: 'IT consulting and business solutions workshop',
            category: ['day2', 'it-company'],
            date: 'Nov 20, 2025'
        },
        {
            id: 5,
            image: 'images/gallery/rivanitcebu.jpg',
            title: 'RIVAN IT Cebu',
            description: 'Bus A Group photo',
            category: ['day2', 'workshop'],
            date: 'Nov 20, 2025'
        },
        {
            id: 6,
            image: 'images/gallery/lapulapu.jpg',
            title: 'Lapu Lapu',
            description: 'Mactan Shrine Lapu Lapu',
            category: ['day2', 'cultural'],
            date: 'Nov 19, 2025'
        },

        {
            id: 7,
            image: 'images/gallery/somaclunch.jpg',
            title: 'SOMAC Korean Restaurant',
            description: 'Lunch',
            category: ['day3', 'lunch'],
            date: 'Nov 19, 2025'
        },        
        
        // Day 3 images

        {
            id: 8,
            image: 'images/gallery/codechum.jpg',
            title: 'Code Chum',
            description: 'Educational technology platform demonstration',
            category: ['day3', 'it-company'],
            date: 'Nov 20, 2025'
        },
        {
            id: 9,
            image: 'images/gallery/cit.jpg',
            title: 'CIT University',
            description: 'CIT University Visit',
            category: ['day3', 'workshop'],
            date: 'Nov 20, 2025'
        },
        
        // Day 4 images
        {
            id: 10,
            image: 'images/gallery/mata.jpg',
            title: 'MATA Technologies',
            description: 'Philippine VR, 360° tours, and digital mapping.',
            category: ['day4', 'it-company'],
            date: 'Nov 21, 2025'
        },
        {
            id: 11,
            image: 'images/gallery/loboc.jpg',
            title: 'Loboc River Cruise',
            description: 'Tourist attraction',
            category: ['day4', 'cultural'],
            date: 'Nov 22, 2025'
        },
        {
            id: 12,
            image: 'images/gallery/baclayon.jpg',
            title: 'Baclayon Church',
            description: 'Baclayon Church',
            category: ['day4', 'cultural'],
            date: 'Nov 22, 2025'
        }
    ];
    
    // Fallback images from Unsplash if local images don't exist
    const fallbackImages = [
        'https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1573848953297-3fd5c50c5f41?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    ];
    
    // Function to check if image exists
    async function checkImageExists(url) {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    // Render gallery items with fallback
    async function renderGallery(items) {
        galleryGrid.innerHTML = '';
        
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            let finalImage = item.image;
            
            // Check if local image exists, otherwise use fallback
            if (item.image.startsWith('images/')) {
                const exists = await checkImageExists(item.image);
                if (!exists) {
                    // Use a fallback image from Unsplash
                    finalImage = fallbackImages[i % fallbackImages.length];
                }
            }
            
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.dataset.category = item.category.join(' ');
            galleryItem.dataset.id = item.id;
            
            galleryItem.innerHTML = `
                <img src="${finalImage}" alt="${item.title}" loading="lazy">
                <div class="gallery-overlay">
                    <div class="overlay-content">
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                    </div>
                    <button class="gallery-expand">
                        <i class="fas fa-expand"></i>
                    </button>
                </div>
            `;
            
            galleryGrid.appendChild(galleryItem);
        }
        
        // Add click events to expand buttons
        document.querySelectorAll('.gallery-expand').forEach((btn, index) => {
            btn.addEventListener('click', () => openLightbox(index, items));
        });
        
        // Add click events to gallery items
        document.querySelectorAll('.gallery-item').forEach((item, index) => {
            item.addEventListener('click', () => openLightbox(index, items));
        });
    }
    
    // Lightbox functionality
    let currentLightboxIndex = 0;
    let currentLightboxItems = [];
    
    function openLightbox(index, items) {
        currentLightboxIndex = index;
        currentLightboxItems = items;
        
        updateLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Show navigation buttons for gallery
        lightbox.querySelectorAll('.lightbox-nav').forEach(nav => nav.style.display = 'flex');
    }
    
    function updateLightboxContent() {
        const item = currentLightboxItems[currentLightboxIndex];
        if (!item) return;
        
        const lightboxImage = lightbox.querySelector('.lightbox-image');
        const lightboxTitle = lightbox.querySelector('.lightbox-title');
        const lightboxDesc = lightbox.querySelector('.lightbox-description');
        const lightboxDate = lightbox.querySelector('.lightbox-date');
        const lightboxCategory = lightbox.querySelector('.lightbox-category');
        
        // Fade out current content
        lightboxImage.style.opacity = '0';
        
        setTimeout(() => {
            // Check if we need to use fallback for lightbox too
            let finalImage = item.image;
            if (item.image.startsWith('images/')) {
                // For simplicity, we'll use the same image
                finalImage = item.image;
            }
            
            lightboxImage.src = finalImage;
            lightboxImage.alt = item.title;
            lightboxTitle.textContent = item.title;
            lightboxDesc.textContent = item.description;
            lightboxDate.textContent = item.date;
            
            // Fade in new content
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
            }, 50);
        }, 300);
    }
    
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        currentLightboxIndex = 0;
        currentLightboxItems = [];
    }
    
    function nextImage() {
        currentLightboxIndex = (currentLightboxIndex + 1) % currentLightboxItems.length;
        updateLightboxContent();
    }
    
    function prevImage() {
        currentLightboxIndex = (currentLightboxIndex - 1 + currentLightboxItems.length) % currentLightboxItems.length;
        updateLightboxContent();
    }
    
    // Lightbox navigation
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-nav.next').addEventListener('click', nextImage);
    lightbox.querySelector('.lightbox-nav.prev').addEventListener('click', prevImage);
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });
    
    // Close lightbox on background click
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    
    // Load more functionality
    const loadMoreBtn = document.querySelector('.btn-load');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            // Additional images for load more
            const additionalImages = [
                {
                    id: galleryData.length + 1,
                    image: 'images/gallery/chocolate.jpg',
                    title: 'Additional Tour Memory',
                    description: 'bound',
                    category: ['all'],
                    date: 'Nov 22, 2025'
                },
                {
                    id: galleryData.length + 2,
                    image: 'images/gallery/tagbilaran.jpg',
                    title: 'Tagbilaran 911',
                    description: 'Local emergency response system',
                    category: ['visit'],
                    date: 'Nov 22, 2025'
                }
            ];
            
            galleryData.push(...additionalImages);
            renderGallery(galleryData);
            
            // Update button text
            this.innerHTML = '<i class="fas fa-check"></i><span>All Photos Loaded</span>';
            this.disabled = true;
        });
    }
    
    // Initial render
    renderGallery(galleryData);
}

function initializeBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (!backToTopBtn) return;
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });
    
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

function initializeAnimations() {
    // Initialize Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Add delay for staggered animations
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, delay);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });
    
    // Observe elements for animation
    document.querySelectorAll('.feature-card, .gallery-item, .journal-page-card, .certificate-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.6s ease';
        el.dataset.delay = index * 100;
        observer.observe(el);
    });
}

function initializeParticles() {
    // Additional particles for sections
    const sections = document.querySelectorAll('.section-dark');
    
    sections.forEach(section => {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'section-particles';
        particlesContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
        `;
        
        section.style.position = 'relative';
        section.appendChild(particlesContainer);
        
        // Create particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 1}px;
                height: ${Math.random() * 4 + 1}px;
                background: rgba(76, 201, 240, ${Math.random() * 0.2 + 0.05});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 20 + 10}s linear infinite ${Math.random() * 5}s;
            `;
            particlesContainer.appendChild(particle);
        }
    });
    
    // Add float animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0% { transform: translateY(0) rotate(0deg); }
            100% { transform: translateY(-100px) rotate(180deg); }
        }
    `;
    document.head.appendChild(style);
}

// ==========================================================================
// 2. EVENT LISTENER SETUP
// ==========================================================================

function setupEventListeners() {
    // Window resize events
    window.addEventListener('resize', debounce(handleResize, 250));
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Click outside to close mobile menu
    document.addEventListener('click', handleClickOutside);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function handleResize() {
    // Update any layout-dependent elements
    updateResponsiveElements();
}

function handleKeyboardShortcuts(e) {
    // Escape to close lightbox/mobile menu
    if (e.key === 'Escape') {
        const lightbox = document.getElementById('lightbox');
        if (lightbox?.classList.contains('active')) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
        
        const mobileMenu = document.querySelector('.nav-wrapper.active');
        if (mobileMenu) {
            document.getElementById('mobileToggle')?.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
}

function handleClickOutside(e) {
    const mobileToggle = document.getElementById('mobileToggle');
    const navWrapper = document.querySelector('.nav-wrapper');
    
    if (mobileToggle && navWrapper && 
        !mobileToggle.contains(e.target) && 
        !navWrapper.contains(e.target) &&
        navWrapper.classList.contains('active')) {
        
        mobileToggle.classList.remove('active');
        navWrapper.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ==========================================================================
// 3. CONTENT LOADING FUNCTIONS
// ==========================================================================

function loadInitialContent() {
    // Initialize any lazy-loaded content
    initializeLazyLoad();
}

function initializeLazyLoad() {
    // Lazy load images
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
        });
    }
}

// ==========================================================================
// UTILITY FUNCTIONS
// ==========================================================================

function updateResponsiveElements() {
    // Update any elements that need recalculation on resize
    const heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas) {
        heroCanvas.width = window.innerWidth;
        heroCanvas.height = window.innerHeight;
    }
}

// Export functions for debugging (optional)
if (typeof window !== 'undefined') {
    window.portfolio = {
        initializePreloader,
        initializeNavigation,
        initializeHero,
        initializeStats,
        initializeGallery,
        initializeBackToTop,
        initializeAnimations,
        initializeParticles,
        initializeClickableImages,
        initializeJournalGallery
    };
}