/* ================================================================
   BazaarBD — script.js
   All JavaScript Interactions & Functionality
   ================================================================ */

'use strict';

/* ─── DOM READY ─── */
document.addEventListener('DOMContentLoaded', () => {
    initPromoBar();
    initNavbar();
    initHamburger();
    initCountdown();
    initWishlist();
    initAddToCart();
    initProductTabs();
    initScrollReveal();
    initScrollEffects();
    initNewsletterForm();
    initBackToTop();
});

/* ════════════════════════════════
   PROMO BAR
════════════════════════════════ */
function initPromoBar() {
    const closeBtn = document.querySelector('.promo-close');
    const promoBar = document.querySelector('.promo-bar');
    if (!closeBtn || !promoBar) return;

    closeBtn.addEventListener('click', () => {
        promoBar.style.height = promoBar.offsetHeight + 'px';
        promoBar.style.transition = 'all 0.4s ease';
        requestAnimationFrame(() => {
            promoBar.style.height = '0';
            promoBar.style.padding = '0';
            promoBar.style.opacity = '0';
        });
        setTimeout(() => promoBar.remove(), 420);
    });
}

/* ════════════════════════════════
   NAVBAR — scroll behaviour
════════════════════════════════ */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const current = window.scrollY;

        // add scrolled class for shadow
        navbar.classList.toggle('scrolled', current > 10);

        // hide/show on scroll direction (only past 120px)
        if (current > 120) {
            if (current > lastScroll + 5) {
                navbar.style.transform = 'translateY(-100%)';
            } else if (current < lastScroll - 5) {
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.style.transform = 'translateY(0)';
        }

        lastScroll = current;
    }, { passive: true });
}

/* ════════════════════════════════
   HAMBURGER MENU
════════════════════════════════ */
function initHamburger() {
    const btn = document.querySelector('.nav__hamburger');
    const links = document.querySelector('.nav__links');
    if (!btn || !links) return;

    btn.addEventListener('click', () => {
        const isOpen = links.classList.toggle('mobile-open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // close on link click
    links.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            links.classList.remove('mobile-open');
            btn.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });

    // close on outside click
    document.addEventListener('click', e => {
        if (!btn.contains(e.target) && !links.contains(e.target)) {
            links.classList.remove('mobile-open');
            btn.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
}

/* ════════════════════════════════
   COUNTDOWN TIMER
════════════════════════════════ */
function initCountdown() {
    const hoursEl = document.getElementById('hours');
    const minsEl = document.getElementById('mins');
    const secsEl = document.getElementById('secs');
    if (!hoursEl || !minsEl || !secsEl) return;

    // Save end time in sessionStorage so it persists on page reload
    const KEY = 'bazaarbd_flash_end';
    let endTime = sessionStorage.getItem(KEY);

    if (!endTime) {
        endTime = Date.now() + (8 * 3600 + 34 * 60 + 12) * 1000;
        sessionStorage.setItem(KEY, endTime);
    }

    function flipUpdate(el, val) {
        const str = String(val).padStart(2, '0');
        if (el.textContent !== str) {
            el.parentElement.classList.add('flip');
            el.textContent = str;
            setTimeout(() => el.parentElement.classList.remove('flip'), 300);
        }
    }

    function tick() {
        const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));

        if (remaining === 0) {
            // reset to 8 hours when reaches zero
            endTime = Date.now() + 8 * 3600 * 1000;
            sessionStorage.setItem(KEY, endTime);
        }

        flipUpdate(hoursEl, Math.floor(remaining / 3600));
        flipUpdate(minsEl, Math.floor((remaining % 3600) / 60));
        flipUpdate(secsEl, remaining % 60);
    }

    tick();
    setInterval(tick, 1000);
}

/* ════════════════════════════════
   WISHLIST TOGGLE
════════════════════════════════ */
function initWishlist() {
    const wishlistBadge = document.querySelector('.nav__icon-btn[data-type="wishlist"] .badge');
    let wishlistCount = parseInt(wishlistBadge?.textContent || '0');

    document.querySelectorAll('.prod-card__wishlist').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const isLiked = btn.dataset.liked === 'true';

            btn.dataset.liked = (!isLiked).toString();
            btn.textContent = isLiked ? '🤍' : '❤️';
            btn.classList.add('liked');
            setTimeout(() => btn.classList.remove('liked'), 700);

            // update badge count
            if (!isLiked) wishlistCount++;
            else wishlistCount = Math.max(0, wishlistCount - 1);

            if (wishlistBadge) {
                wishlistBadge.textContent = wishlistCount;
                wishlistBadge.classList.add('updated');
                setTimeout(() => wishlistBadge.classList.remove('updated'), 500);
            }
        });
    });
}

/* ════════════════════════════════
   ADD TO CART
════════════════════════════════ */
function initAddToCart() {
    const cartBadge = document.querySelector('.nav__icon-btn[data-type="cart"] .badge');
    let cartCount = parseInt(cartBadge?.textContent || '5');

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            if (btn.dataset.adding === 'true') return;

            btn.dataset.adding = 'true';
            btn.textContent = '✓';
            btn.classList.add('added', 'pop');

            // ripple effect
            createRipple(btn, e);

            setTimeout(() => {
                btn.textContent = '+';
                btn.classList.remove('added', 'pop');
                btn.dataset.adding = 'false';
            }, 1400);

            // update cart badge
            cartCount++;
            if (cartBadge) {
                cartBadge.textContent = cartCount;
                cartBadge.classList.add('updated');
                setTimeout(() => cartBadge.classList.remove('updated'), 500);
            }

            // show toast
            showToast('পণ্যটি কার্টে যোগ হয়েছে! 🛒');
        });
    });
}

/* ─── Ripple helper ─── */
function createRipple(el, e) {
    const existing = el.querySelector('.ripple-effect');
    if (existing) existing.remove();

    const rect = el.getBoundingClientRect();
    const size = Math.max(el.offsetWidth, el.offsetHeight) * 2;
    const x = (e.clientX - rect.left) - size / 2;
    const y = (e.clientY - rect.top) - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    left: ${x}px;
    top: ${y}px;
    border-radius: 50%;
    background: rgba(255,255,255,0.35);
    transform: scale(0);
    animation: ripple 0.55s ease-out forwards;
    pointer-events: none;
  `;
    el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
}

/* ─── Toast notification ─── */
let toastTimeout;
function showToast(message) {
    let toast = document.getElementById('bazaarbd-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'bazaarbd-toast';
        toast.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%) translateY(20px);
      background: #0D1B2A;
      color: white;
      padding: 12px 24px;
      border-radius: 50px;
      font-family: 'Hind Siliguri', sans-serif;
      font-size: 0.9rem;
      font-weight: 600;
      z-index: 9999;
      box-shadow: 0 8px 32px rgba(0,0,0,0.22);
      opacity: 0;
      transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
      pointer-events: none;
      white-space: nowrap;
    `;
        document.body.appendChild(toast);
    }

    clearTimeout(toastTimeout);
    toast.textContent = message;
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    toastTimeout = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2600);
}

/* ════════════════════════════════
   PRODUCT TABS
════════════════════════════════ */
function initProductTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const cards = document.querySelectorAll('.prod-card');
    if (!tabs.length) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filter = tab.dataset.filter;

            cards.forEach((card, i) => {
                const cat = card.dataset.category || 'all';
                const show = (filter === 'all') || (cat === filter);

                card.style.transition = `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s`;

                if (show) {
                    card.style.display = '';
                    requestAnimationFrame(() => {
                        card.style.opacity = '1';
                        card.style.transform = '';
                    });
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.94)';
                    setTimeout(() => {
                        if (tab.dataset.filter === filter && (card.dataset.category || 'all') !== filter && filter !== 'all') {
                            card.style.display = 'none';
                        }
                    }, 320);
                }
            });
        });
    });
}

/* ════════════════════════════════
   SCROLL REVEAL (Intersection Observer)
════════════════════════════════ */
function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-scale');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    targets.forEach(el => observer.observe(el));
}

/* ════════════════════════════════
   SCROLL EFFECTS (parallax, active nav)
════════════════════════════════ */
function initScrollEffects() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__links a');

    if (!sections.length) return;

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, { rootMargin: '-50% 0px -50% 0px' });

    sections.forEach(sec => sectionObserver.observe(sec));
}

/* ════════════════════════════════
   NEWSLETTER FORM
════════════════════════════════ */
function initNewsletterForm() {
    const form = document.querySelector('.nl-form');
    const input = form?.querySelector('input[type="email"]');
    const btn = form?.querySelector('button');
    if (!form || !input || !btn) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        handleNewsletterSubmit(input, btn);
    });

    // also trigger on button click (not inside a <form>)
    btn.addEventListener('click', e => {
        e.preventDefault();
        handleNewsletterSubmit(input, btn);
    });
}

function handleNewsletterSubmit(input, btn) {
    const email = input.value.trim();

    if (!email || !isValidEmail(email)) {
        shakeEl(input);
        input.focus();
        showToast('সঠিক ইমেইল ঠিকানা দিন! ✉️');
        return;
    }

    const originalText = btn.textContent;
    btn.textContent = '✓ সম্পন্ন হয়েছে!';
    btn.style.background = 'var(--teal)';
    btn.disabled = true;
    input.value = '';
    input.placeholder = 'সাবস্ক্রাইব করার জন্য ধন্যবাদ!';

    showToast('সাবস্ক্রাইব সফল! ৫০০ টাকার ভাউচার পাঠানো হয়েছে 🎉');

    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
        input.placeholder = 'আপনার ইমেইল লিখুন...';
    }, 5000);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function shakeEl(el) {
    el.style.animation = 'none';
    el.style.borderColor = 'rgba(255,100,100,0.8)';
    const keyframes = [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-5px)' },
        { transform: 'translateX(5px)' },
        { transform: 'translateX(0)' }
    ];
    el.animate(keyframes, { duration: 380, easing: 'ease-in-out' });
    setTimeout(() => { el.style.borderColor = ''; }, 1500);
}

/* ════════════════════════════════
   BACK TO TOP
════════════════════════════════ */
function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
