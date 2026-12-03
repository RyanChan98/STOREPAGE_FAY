const INTRO_SESSION_KEY = 'a4l-hero-intro-played';

function hasPlayedIntro() {
    try {
        return window.sessionStorage.getItem(INTRO_SESSION_KEY) === 'true';
    } catch {
        return true;
    }
}

function markIntroPlayed() {
    try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
        // Storage access can be blocked in private browsing; the page remains fully visible.
    }
}

export function initializeIntroAnimation() {
    const gsap = window.gsap;
    const hero = document.querySelector('.hero-section');
    const headline = document.querySelector('.hero-heading');
    const stage = document.querySelector('.hero-3d-stage');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!hero || !headline || !stage || !gsap || reducedMotion || hasPlayedIntro()) return null;

    const headlineLines = Array.from(headline.children).filter((element) => element.nodeType === Node.ELEMENT_NODE);
    const revealTargets = [
        ...headlineLines,
        hero.querySelector('.hero-desc'),
        hero.querySelector('.hero-cta-group'),
        hero.querySelector('.hero-quick-grid'),
        hero.querySelector('.hero-brand-list')
    ].filter(Boolean);

    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    timeline
        .set(stage, { transformOrigin: '58% 52%' })
        .from(stage, { autoAlpha: 0, scale: 0.94, duration: 0.9 }, 0)
        .from(revealTargets, {
            autoAlpha: 0,
            y: 24,
            duration: 0.58,
            stagger: 0.1,
            clearProps: 'opacity,visibility,transform'
        }, 0.16)
        .call(markIntroPlayed);

    return timeline;
}
