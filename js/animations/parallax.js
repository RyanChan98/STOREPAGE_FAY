const MOBILE_QUERY = '(max-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
}

function captureStyle(element, property) {
    return element.style[property];
}

export function initializeParallax() {
    const spotlightImages = [...document.querySelectorAll('.spotlight-poster-img')];

    if (!spotlightImages.length) return null;

    const mobileMedia = window.matchMedia(MOBILE_QUERY);
    const reducedMotionMedia = window.matchMedia(REDUCED_MOTION_QUERY);
    const originalStyles = new Map([
        ...spotlightImages.map((image) => [image, {
            transform: captureStyle(image, 'transform'),
            willChange: captureStyle(image, 'willChange')
        }])
    ]);

    let active = false;
    let frameId = 0;

    const restoreStyles = () => {
        originalStyles.forEach((styles, element) => {
            Object.entries(styles).forEach(([property, value]) => {
                element.style[property] = value;
            });
        });
    };

    const render = () => {
        frameId = 0;
        if (!active) return;

        spotlightImages.forEach((image, index) => {
            const wrapper = image.parentElement;
            if (!wrapper) return;

            const rect = wrapper.getBoundingClientRect();
            const visualOffset = clamp((window.innerHeight * 0.5 - rect.top) * (index ? 0.035 : 0.045), -16, 16);
            const originalTransform = originalStyles.get(image).transform;
            const baseTransform = originalTransform && originalTransform !== 'none' ? `${originalTransform} ` : '';
            image.style.transform = `${baseTransform}translate3d(0, ${visualOffset}px, 0)`;
        });
    };

    const requestRender = () => {
        if (!active || frameId) return;
        frameId = window.requestAnimationFrame(render);
    };

    const start = () => {
        if (active || mobileMedia.matches || reducedMotionMedia.matches) return;
        active = true;
        spotlightImages.forEach((image) => { image.style.willChange = 'transform'; });
        window.addEventListener('scroll', requestRender, { passive: true });
        window.addEventListener('resize', requestRender, { passive: true });
        requestRender();
    };

    const stop = () => {
        if (!active) return;
        active = false;
        window.removeEventListener('scroll', requestRender);
        window.removeEventListener('resize', requestRender);
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        restoreStyles();
    };

    const syncMotionPreference = () => {
        if (mobileMedia.matches || reducedMotionMedia.matches) stop();
        else start();
    };

    mobileMedia.addEventListener('change', syncMotionPreference);
    reducedMotionMedia.addEventListener('change', syncMotionPreference);
    syncMotionPreference();

    return {
        destroy() {
            stop();
            mobileMedia.removeEventListener('change', syncMotionPreference);
            reducedMotionMedia.removeEventListener('change', syncMotionPreference);
        }
    };
}
