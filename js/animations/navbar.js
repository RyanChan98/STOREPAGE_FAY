const DESKTOP_QUERY = '(min-width: 769px)';

function getScrollProgress() {
    const documentHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    const scrollableHeight = Math.max(documentHeight - window.innerHeight, 1);
    return Math.min(Math.max(window.scrollY / scrollableHeight, 0), 1);
}

export function initializeNavbar() {
    const header = document.querySelector('.site-header');
    const readout = document.querySelector('.nav-scroll-readout');
    const progressBar = document.querySelector('.nav-scroll-progress');
    const megaTrigger = document.querySelector('.nav-mega-menu-trigger');
    const megaMenu = megaTrigger?.querySelector('.nav-mega-menu');
    const desktopMedia = window.matchMedia(DESKTOP_QUERY);

    if (!header || !readout || !progressBar) return null;

    let frameId = 0;
    let closeTimer = 0;
    const updateScrollTelemetry = () => {
        frameId = 0;
        const progress = getScrollProgress();
        const percent = Math.round(progress * 100);
        readout.textContent = `SCROLL // ${String(percent).padStart(2, '0')}%`;
        progressBar.style.transform = `scaleX(${progress})`;
        header.style.height = window.scrollY > 60 ? '56px' : '72px';
        header.dataset.scrolled = String(window.scrollY > 60);
    };
    const requestTelemetryUpdate = () => {
        if (!frameId) frameId = window.requestAnimationFrame(updateScrollTelemetry);
    };

    const updateMegaPrices = () => {
        if (!megaMenu) return;
        megaMenu.querySelectorAll('button').forEach((button) => {
            const category = button.querySelector('span')?.textContent
                .toLowerCase()
                .replace(/s$/, '');
            const categoryMap = {
                refrigerator: 'Refrigerator',
                washer: 'Washer',
                dryer: 'Dryer',
                dishwasher: 'Dishwasher'
            };
            const quickPrice = categoryMap[category]
                ? document.getElementById(`quickPrice-${categoryMap[category]}`)?.textContent
                : '';
            const priceLabel = quickPrice && quickPrice !== 'Loading...' ? quickPrice.toUpperCase() : 'Check availability';
            const small = button.querySelector('small');
            if (small) small.textContent = priceLabel;
        });
    };

    const setMegaOpen = (open) => {
        if (!megaMenu || !desktopMedia.matches) return;
        window.clearTimeout(closeTimer);
        megaTrigger?.setAttribute('aria-expanded', String(open));
        megaMenu.style.opacity = open ? '1' : '0';
        megaMenu.style.pointerEvents = open ? 'auto' : 'none';
        megaMenu.style.transform = open ? 'translate(-50%, 0)' : 'translate(-50%, -8px)';
    };
    const scheduleMegaClose = () => {
        if (!desktopMedia.matches) return;
        closeTimer = window.setTimeout(() => setMegaOpen(false), 140);
    };
    const resetMegaForViewport = () => {
        if (desktopMedia.matches) return;
        window.clearTimeout(closeTimer);
        megaTrigger?.setAttribute('aria-expanded', 'false');
        if (megaMenu) {
            megaMenu.style.removeProperty('opacity');
            megaMenu.style.removeProperty('pointer-events');
            megaMenu.style.removeProperty('transform');
        }
    };

    const handlePointerEnter = () => setMegaOpen(true);
    const handlePointerLeave = () => scheduleMegaClose();
    const handleFocusIn = () => setMegaOpen(true);
    const handleFocusOut = () => window.setTimeout(() => {
        if (megaTrigger && !megaTrigger.contains(document.activeElement)) scheduleMegaClose();
    }, 0);

    window.addEventListener('scroll', requestTelemetryUpdate, { passive: true });
    window.addEventListener('resize', requestTelemetryUpdate, { passive: true });
    window.addEventListener('inventory:rendered', updateMegaPrices);
    desktopMedia.addEventListener('change', resetMegaForViewport);
    megaTrigger?.addEventListener('pointerenter', handlePointerEnter);
    megaTrigger?.addEventListener('pointerleave', handlePointerLeave);
    megaTrigger?.addEventListener('focusin', handleFocusIn);
    megaTrigger?.addEventListener('focusout', handleFocusOut);

    updateMegaPrices();
    updateScrollTelemetry();

    return {
        destroy() {
            window.cancelAnimationFrame(frameId);
            window.clearTimeout(closeTimer);
            window.removeEventListener('scroll', requestTelemetryUpdate);
            window.removeEventListener('resize', requestTelemetryUpdate);
            window.removeEventListener('inventory:rendered', updateMegaPrices);
            desktopMedia.removeEventListener('change', resetMegaForViewport);
            megaTrigger?.removeEventListener('pointerenter', handlePointerEnter);
            megaTrigger?.removeEventListener('pointerleave', handlePointerLeave);
            megaTrigger?.removeEventListener('focusin', handleFocusIn);
            megaTrigger?.removeEventListener('focusout', handleFocusOut);
        }
    };
}
