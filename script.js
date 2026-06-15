// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Force scroll to top on refresh
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

if (typeof ScrollTrigger.clearScrollMemory === 'function') {
    ScrollTrigger.clearScrollMemory("manual");
}

window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
});

// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

// Synchronize Lenis with GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Ensure we start at the top on full load
window.addEventListener('load', () => {
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true });
});

// ====== SECTION 01: HERO ======
const heroTl = gsap.timeline({
    scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
        pin: true
    }
});

// Initial Reveal Animation
gsap.to('.hero-title', {
    y: 0,
    opacity: 1,
    duration: 1.5,
    ease: "power4.out",
    delay: 0.2
});
gsap.to('.hero-subtitle', {
    opacity: 1,
    duration: 1.5,
    ease: "power3.out",
    delay: 0.8
});
gsap.to('.hero-cta', {
    opacity: 1,
    duration: 1.5,
    ease: "power3.out",
    delay: 1.2
});

// Scroll Zoom out
heroTl.to(".hero-img", {
    scale: 1.5,
    filter: "blur(10px)",
    opacity: 0.3,
    ease: "power1.inOut"
}, 0)
    .to(".hero-title", {
        scale: 1.2,
        opacity: 0,
        y: -50,
        ease: "power1.inOut"
    }, 0)
    .to(".hero-subtitle, .hero-cta", {
        opacity: 0,
        y: -30,
        ease: "power1.inOut"
    }, 0);


// ====== SECTION 02: STORY ======
gsap.to(".story-large", {
    yPercent: 20,
    ease: "none",
    scrollTrigger: {
        trigger: "#story",
        start: "top bottom",
        end: "bottom top",
        scrub: true
    }
});

gsap.to(".story-small", {
    yPercent: -20,
    ease: "none",
    scrollTrigger: {
        trigger: "#story",
        start: "top bottom",
        end: "bottom top",
        scrub: true
    }
});


// ====== SECTION 03: PROGRAMS (Horizontal Scroll) ======
const programsTrack = document.querySelector('.programs-track');

let scrollTween = gsap.to(programsTrack, {
    x: () => -(programsTrack.scrollWidth - window.innerWidth + window.innerWidth * 0.3),
    ease: "none",
    scrollTrigger: {
        trigger: "#programs",
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        pin: ".programs-sticky",
        invalidateOnRefresh: true
    }
});


// ====== SECTION 04: CINEMATIC CROP REVEAL ======
const cinematicContainer = document.getElementById('cinematic-panels-container');
const cinematicPanels = document.querySelectorAll('.cinematic-panel');

function updatePanelPositions() {
    if (!cinematicContainer) return;
    const width = cinematicContainer.offsetWidth;
    cinematicContainer.style.setProperty('--container-width', `${width}px`);
    cinematicPanels.forEach(panel => {
        panel.style.setProperty('--panel-offset-left', `${panel.offsetLeft}px`);
    });
}

if (cinematicContainer && cinematicPanels.length > 0) {
    // Initial calculation
    updatePanelPositions();
    
    // Add event listeners to update positions on load and resize
    window.addEventListener('resize', updatePanelPositions);
    window.addEventListener('load', updatePanelPositions);
    
    // Run after a slight delay to ensure full DOM styling/layout is calculated
    setTimeout(updatePanelPositions, 100);

    cinematicPanels.forEach((panel) => {
        const image = panel.querySelector('.panel-image');
        const overlay = panel.querySelector('.panel-overlay');
        const content = panel.querySelector('.panel-content');

        panel.addEventListener('mouseenter', () => {
            // Kill any active panel animations to avoid conflicts
            gsap.killTweensOf(cinematicPanels);
            
            // Animate flexGrow values
            cinematicPanels.forEach(p => {
                const isCurrent = p === panel;
                gsap.to(p, {
                    flexGrow: isCurrent ? 2.5 : 0.5,
                    duration: 0.8,
                    ease: "power2.out",
                    onUpdate: updatePanelPositions
                });

                // Animate overlay of other panels to make them darker, and hovered brighter
                const pOverlay = p.querySelector('.panel-overlay');
                if (pOverlay) {
                    gsap.to(pOverlay, {
                        opacity: isCurrent ? 0.15 : 0.75,
                        duration: 0.8,
                        ease: "power2.out"
                    });
                }

                // Animate zoom only on hovered
                const pImage = p.querySelector('.panel-image');
                if (pImage) {
                    gsap.to(pImage, {
                        scale: isCurrent ? 1.08 : 1.0,
                        duration: 0.8,
                        ease: "power2.out"
                    });
                }

                // Fade/slide content
                const pContent = p.querySelector('.panel-content');
                if (pContent) {
                    gsap.to(pContent, {
                        opacity: isCurrent ? 1 : 0,
                        y: isCurrent ? 0 : 15,
                        duration: 0.6,
                        ease: "power2.out"
                    });
                }
            });
        });
    });

    // Reset layout on leaving the panels container
    cinematicContainer.addEventListener('mouseleave', () => {
        gsap.killTweensOf(cinematicPanels);
        
        cinematicPanels.forEach(p => {
            gsap.to(p, {
                flexGrow: 1,
                duration: 0.8,
                ease: "power2.out",
                onUpdate: updatePanelPositions
            });

            const pOverlay = p.querySelector('.panel-overlay');
            if (pOverlay) {
                gsap.to(pOverlay, {
                    opacity: 0.6,
                    duration: 0.8,
                    ease: "power2.out"
                });
            }

            const pImage = p.querySelector('.panel-image');
            if (pImage) {
                gsap.to(pImage, {
                    scale: 1,
                    duration: 0.8,
                    ease: "power2.out"
                });
            }

            const pContent = p.querySelector('.panel-content');
            if (pContent) {
                gsap.to(pContent, {
                    opacity: 0,
                    y: 15,
                    duration: 0.6,
                    ease: "power2.out"
                });
            }
        });
    });
}


// ====== SECTION 05: TRAINERS ======
gsap.to(".float-anim-1", {
    y: -100,
    ease: "none",
    scrollTrigger: {
        trigger: "#trainers",
        start: "top bottom",
        end: "bottom top",
        scrub: true
    }
});

gsap.to(".float-anim-2", {
    y: -150,
    ease: "none",
    scrollTrigger: {
        trigger: "#trainers",
        start: "top bottom",
        end: "bottom top",
        scrub: true
    }
});


// ====== SECTION 06: GALLERY ======
const galleryItems = document.querySelectorAll('.gallery-item');
galleryItems.forEach((item) => {
    // Parallax on the image inside the container
    const img = item.querySelector('.gallery-img');
    const speed = item.dataset.speed || 1;

    gsap.to(img, {
        yPercent: 30 * speed,
        ease: "none",
        scrollTrigger: {
            trigger: item,
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
});

// ====== SECTION 06: GALLERY CONNECTION LINES ======
gsap.from(".conn-line-v", {
    scrollTrigger: {
        trigger: "#gallery",
        start: "top 50%",
        end: "bottom 80%",
        scrub: 1
    },
    scaleY: 0,
    ease: "none"
});

gsap.utils.toArray(".conn-line-h").forEach((line) => {
    gsap.from(line, {
        scrollTrigger: {
            trigger: line,
            start: "top 80%",
            end: "top 60%",
            scrub: 1
        },
        scaleX: 0,
        ease: "none"
    });
});

// ====== SECTION 08: TESTIMONIALS ======
const reviews = [
    {
        text: "This place ruined every other gym for me. The atmosphere, the equipment, the energy—it's unparalleled.",
        author: "JAMES W. — MEMBER SINCE '22",
        img: "assets/story_action.png"
    },
    {
        text: "It feels like stepping into a cinematic movie set every time I workout. The absolute pinnacle of fitness.",
        author: "SARAH M. — MEMBER SINCE '23",
        img: "assets/about.png"
    },
    {
        text: "I transformed not just my body, but my entire mindset. The trainers here are elite professionals.",
        author: "DAVID R. — MEMBER SINCE '24",
        img: "assets/trainer_portrait.png"
    }
];

const portraitsContainer = document.querySelector('.testimonials-portraits');
const reviewText = document.getElementById('review-text');
const reviewAuthor = document.getElementById('review-author');

// Initialize portraits
reviews.forEach((review, index) => {
    const el = document.createElement('div');
    // Base styles
    el.className = 'absolute rounded-full overflow-hidden border cursor-pointer transition-all duration-700 z-10 test-portrait';
    el.dataset.index = index;
    el.innerHTML = `<img src="${review.img}" class="w-full h-full object-cover transition-all duration-700">`;
    portraitsContainer.appendChild(el);
});

const portraits = document.querySelectorAll('.test-portrait');

function updateTestimonials(activeIndex) {
    portraits.forEach((portrait, index) => {
        const img = portrait.querySelector('img');

        if (index === activeIndex) {
            // Active state (Center, Large)
            portrait.style.width = '160px';
            portrait.style.height = '160px';
            portrait.style.transform = 'translate(0, 0) scale(1)';
            portrait.style.borderColor = '#ccff00';
            portrait.style.borderWidth = '2px';
            portrait.style.zIndex = '30';
            img.style.filter = 'grayscale(0%)';
            portrait.style.opacity = '1';
        } else {
            // Inactive state (Smaller, Floating around)
            portrait.style.width = '100px';
            portrait.style.height = '100px';
            portrait.style.borderColor = 'rgba(255,255,255,0.3)';
            portrait.style.borderWidth = '1px';
            portrait.style.zIndex = '10';
            img.style.filter = 'grayscale(100%)';
            portrait.style.opacity = '0.5';

            // Randomish placement
            const offsetX = (index - activeIndex) * 120;
            const offsetY = (index % 2 === 0) ? -80 : 80;
            portrait.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(0.8)`;
        }
    });

    // Animate text change
    gsap.to([reviewText, reviewAuthor], {
        opacity: 0,
        y: 20,
        duration: 0.3,
        onComplete: () => {
            reviewText.innerText = reviews[activeIndex].text;
            reviewAuthor.innerText = reviews[activeIndex].author;
            gsap.to([reviewText, reviewAuthor], {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.1
            });
        }
    });
}

// Click events
portraits.forEach(portrait => {
    portrait.addEventListener('click', () => {
        const index = parseInt(portrait.dataset.index);
        updateTestimonials(index);
    });
});

// Init first testimonial
updateTestimonials(0);


// ====== SECTION 09: FINAL CTA ======
gsap.to(".parallax-bg", {
    yPercent: 30,
    ease: "none",
    scrollTrigger: {
        trigger: "#cta",
        start: "top bottom",
        end: "bottom top",
        scrub: true
    }
});

