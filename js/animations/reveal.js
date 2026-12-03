const STATIC_GROUPS = [
    { selector: '.trust-item, .store-scrollytelling__step', offset: 22, stagger: 0.1 },
    { selector: '.holiday-bento-card', offset: 28, stagger: 0.12 }
];
const PRODUCT_SELECTOR = '.product-card';

function refreshScrollTrigger() {
    window.ScrollTrigger?.refresh();
}

function revealWithObserver(elements, offset) {
    if (!('IntersectionObserver' in window)) return () => {};

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.animate?.([
                { opacity: 0, transform: `translateY(${offset}px)` },
                { opacity: 1, transform: 'translateY(0)' }
            ], {
                duration: 620,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'both'
            });
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
}

export function initializeRevealAnimation() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let catalogContext = null;
    const fallbacks = [];

    const revealGroup = ({ selector, offset, stagger }) => {
        const elements = gsap?.utils.toArray(selector) ?? [...document.querySelectorAll(selector)];
        if (!elements.length) return;

        if (!gsap || !ScrollTrigger || reducedMotion) {
            if (!reducedMotion) fallbacks.push(revealWithObserver(elements, offset));
            return;
        }

        gsap.set(elements, { autoAlpha: 0, y: offset });
        ScrollTrigger.batch(elements, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 0.68,
                ease: 'power3.out',
                stagger
            })
        });
    };

    const rebuildProductReveals = () => {
        catalogContext?.revert();
        catalogContext = null;

        const cards = gsap?.utils.toArray(PRODUCT_SELECTOR) ?? [...document.querySelectorAll(PRODUCT_SELECTOR)];
        if (!cards.length || reducedMotion) {
            refreshScrollTrigger();
            return;
        }

        if (!gsap || !ScrollTrigger) {
            fallbacks.push(revealWithObserver(cards, 26));
            return;
        }

        catalogContext = gsap.context(() => {
            gsap.set(cards, { autoAlpha: 0, y: 26 });
            ScrollTrigger.batch(cards, {
                start: 'top 90%',
                once: true,
                onEnter: (batch) => gsap.to(batch, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.62,
                    ease: 'power3.out',
                    stagger: 0.08
                })
            });
        });

        refreshScrollTrigger();
    };

    STATIC_GROUPS.forEach(revealGroup);
    rebuildProductReveals();

    const onInventoryRendered = () => {
        rebuildProductReveals();
        // renderProducts() has replaced the catalog DOM; refresh in this same event turn.
        refreshScrollTrigger();
    };
    window.addEventListener('inventory:rendered', onInventoryRendered);
    refreshScrollTrigger();

    return {
        destroy() {
            window.removeEventListener('inventory:rendered', onInventoryRendered);
            catalogContext?.revert();
            fallbacks.forEach((disconnect) => disconnect());
        }
    };
}
