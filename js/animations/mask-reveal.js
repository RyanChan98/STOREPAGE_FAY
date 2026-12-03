const POSTER_SELECTOR = '.spotlight-poster-img[src$="p3.jpg"], .spotlight-poster-img[src$="p2.jpg"]';
const HIDDEN_CLIP = 'inset(0 100% 0 0)';
const VISIBLE_CLIP = 'inset(0 0 0 0)';

export function initializeMaskReveal() {
    const posters = [...document.querySelectorAll(POSTER_SELECTOR)];
    if (!posters.length) return null;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return null;

    const originalStyles = new Map(posters.map((poster) => [poster, {
        clipPath: poster.style.clipPath,
        willChange: poster.style.willChange
    }]));
    const animations = new Set();

    posters.forEach((poster) => {
        poster.style.clipPath = HIDDEN_CLIP;
        poster.style.willChange = 'clip-path';
    });

    const reveal = (poster) => {
        if (typeof poster.animate !== 'function') {
            poster.style.clipPath = VISIBLE_CLIP;
            poster.style.willChange = 'auto';
            return;
        }

        const animation = poster.animate(
            [
                { clipPath: HIDDEN_CLIP },
                { clipPath: VISIBLE_CLIP }
            ],
            {
                duration: 920,
                delay: poster.currentSrc.endsWith('p2.jpg') ? 110 : 0,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'both'
            }
        );
        animations.add(animation);
        animation.finished.then(() => {
            poster.style.clipPath = VISIBLE_CLIP;
            poster.style.willChange = 'auto';
            animations.delete(animation);
        }).catch(() => animations.delete(animation));
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            reveal(entry.target);
        });
    }, {
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.2
    });

    posters.forEach((poster) => observer.observe(poster));

    return {
        destroy() {
            observer.disconnect();
            animations.forEach((animation) => animation.cancel());
            originalStyles.forEach((styles, poster) => {
                poster.style.clipPath = styles.clipPath;
                poster.style.willChange = styles.willChange;
            });
        }
    };
}
