const MOBILE_QUERY = '(max-width: 768px)';

const PILLARS = [
    {
        metric: 'PASS',
        eyebrow: '01 // SELECT REFRIGERATION',
        title: 'Function-tested appliances.',
        detail: 'Ask our showroom team about available refrigerators.',
        telemetry: 'RETAIL DELTA // VERIFIED',
        accent: '#EF4444'
    },
    {
        metric: '3-YR',
        eyebrow: '02 // WARRANTY SIGNAL',
        title: 'Factory-backed coverage from GE and LG.',
        detail: 'GE appliances include a 1-year official manufacturer factory warranty. LG appliances include a 3-year warranty.',
        telemetry: 'COVERAGE // 01–03 YEARS',
        accent: '#F59E0B'
    },
    {
        metric: '$100',
        eyebrow: '03 // DELIVERY INTERFACE',
        title: 'Free hookup essentials, plus qualifying-fridge credit.',
        detail: 'Water lines, washer hoses, or dryer power cords are included as applicable; dryer vent ducts are excluded. Qualifying refrigerators also receive a $100 Store Credit.',
        telemetry: 'STORE CREDIT // QUALIFYING UNITS',
        accent: '#10B981'
    },
    {
        metric: '1-WK',
        eyebrow: '04 // SHOWROOM LOGISTICS',
        title: 'Snap! financing in store; large fridges within one week.',
        detail: 'Snap! Finance is available only at the showroom desk, with no credit needed, low down payment, and a 100-day early buyout option. Lease-to-own requires at least $750 in steady monthly income. Large refrigerators deliver within 1 week.',
        telemetry: 'DELIVERY WINDOW // LARGE FRIDGES',
        accent: '#EF4444'
    }
];

function createElement(tagName, className, textContent) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (textContent) element.textContent = textContent;
    return element;
}

function injectStyles() {
    const style = document.createElement('style');
    style.className = 'scrollytelling-runtime-styles';
    style.textContent = `
        .store-scrollytelling { background: #06080D; border-block: 1px solid rgba(255, 255, 255, .09); padding: clamp(64px, 10vw, 132px) 0; }
        .store-scrollytelling__shell { display: grid; grid-template-columns: minmax(280px, .8fr) minmax(0, 1.2fr); gap: clamp(40px, 10vw, 148px); align-items: start; }
        .store-scrollytelling__telemetry { position: sticky; top: 104px; min-height: 390px; padding: clamp(24px, 3vw, 40px); overflow: hidden; background: #0C1018; border: 1px solid rgba(255, 255, 255, .09); }
        .store-scrollytelling__telemetry::before, .store-scrollytelling__telemetry::after { position: absolute; width: 22%; height: 22%; content: ''; pointer-events: none; }
        .store-scrollytelling__telemetry::before { top: 0; left: 0; border-top: 1px solid var(--telemetry-accent, #EF4444); border-left: 1px solid var(--telemetry-accent, #EF4444); }
        .store-scrollytelling__telemetry::after { right: 0; bottom: 0; border-right: 1px solid var(--telemetry-accent, #EF4444); border-bottom: 1px solid var(--telemetry-accent, #EF4444); }
        .store-scrollytelling__kicker, .store-scrollytelling__step-kicker { margin: 0; color: #94A3B8; font-size: .64rem; font-weight: 800; letter-spacing: .14em; }
        .store-scrollytelling__metric { margin: clamp(54px, 8vw, 96px) 0 12px; color: #F8FAFC; font-family: Outfit, sans-serif; font-size: clamp(4.6rem, 9vw, 8.2rem); font-weight: 800; letter-spacing: -.09em; line-height: .8; font-variant-numeric: tabular-nums; }
        .store-scrollytelling__signal { display: inline-flex; margin: 0; padding-top: 14px; border-top: 1px solid var(--telemetry-accent, #EF4444); color: var(--telemetry-accent, #EF4444); font-size: .67rem; font-weight: 800; letter-spacing: .12em; }
        .store-scrollytelling__blueprint { position: absolute; right: -10%; bottom: 12%; width: 56%; aspect-ratio: 1; opacity: .45; border: 1px solid rgba(148, 163, 184, .32); border-radius: 50%; pointer-events: none; }
        .store-scrollytelling__blueprint::before, .store-scrollytelling__blueprint::after { position: absolute; top: 50%; left: -18%; width: 136%; border-top: 1px solid rgba(148, 163, 184, .24); content: ''; }
        .store-scrollytelling__blueprint::after { transform: rotate(90deg); }
        .store-scrollytelling__steps { display: grid; gap: 18px; }
        .store-scrollytelling__step { min-height: 260px; padding: clamp(26px, 4vw, 48px); background: rgba(12, 16, 24, .58); border: 1px solid rgba(255, 255, 255, .09); opacity: .45; transform: translate3d(0, 14px, 0); transition: opacity .45s ease, transform .45s ease, border-color .45s ease; }
        .store-scrollytelling__step.is-active { border-color: var(--step-accent); opacity: 1; transform: translate3d(0, 0, 0); }
        .store-scrollytelling__step-index { display: block; margin-bottom: 48px; color: var(--step-accent); font-size: .72rem; font-weight: 800; letter-spacing: .12em; font-variant-numeric: tabular-nums; }
        .store-scrollytelling__step h3 { max-width: 620px; margin: 0; color: #F8FAFC; font-family: Outfit, sans-serif; font-size: clamp(1.8rem, 3.2vw, 3.4rem); letter-spacing: -.05em; line-height: .98; }
        .store-scrollytelling__step p { max-width: 600px; margin: 18px 0 0; color: #94A3B8; font-size: .94rem; line-height: 1.72; }
        @media (max-width: 768px) {
            .store-scrollytelling { padding: 64px 0; }
            .store-scrollytelling__shell { grid-template-columns: 1fr; gap: 26px; }
            .store-scrollytelling__telemetry { position: relative; top: auto; min-height: 270px; }
            .store-scrollytelling__metric { margin-top: 58px; }
            .store-scrollytelling__step { min-height: 0; opacity: 1; transform: none; }
            .store-scrollytelling__step-index { margin-bottom: 28px; }
        }
        @media (prefers-reduced-motion: reduce) { .store-scrollytelling__step { transition: none; } }
    `;
    document.head.append(style);
    return style;
}

export function initializeScrollytelling() {
    const source = document.querySelector('.trust-strip');
    if (!source || source.dataset.scrollytellingReady === 'true') return null;

    const originalChildren = [...source.childNodes];
    const originalClassName = source.className;
    const originalStyle = source.getAttribute('style');
    const styles = injectStyles();
    const shell = createElement('div', 'container store-scrollytelling__shell');
    const telemetry = createElement('aside', 'store-scrollytelling__telemetry');
    const kicker = createElement('p', 'store-scrollytelling__kicker', 'LIVE VALUE // 01 OF 04');
    const metric = createElement('strong', 'store-scrollytelling__metric', PILLARS[0].metric);
    const signal = createElement('p', 'store-scrollytelling__signal', PILLARS[0].telemetry);
    const blueprint = createElement('span', 'store-scrollytelling__blueprint');
    blueprint.setAttribute('aria-hidden', 'true');
    telemetry.append(kicker, metric, signal, blueprint);

    const steps = createElement('div', 'store-scrollytelling__steps');
    const stepElements = PILLARS.map((pillar, index) => {
        const step = createElement('article', 'store-scrollytelling__step');
        step.style.setProperty('--step-accent', pillar.accent);
        step.dataset.index = String(index);
        step.setAttribute('aria-current', index === 0 ? 'step' : 'false');

        const stepIndex = createElement('span', 'store-scrollytelling__step-index', `// ${String(index + 1).padStart(2, '0')}`);
        const stepKicker = createElement('p', 'store-scrollytelling__step-kicker', pillar.eyebrow);
        const title = createElement('h3', '', pillar.title);
        const detail = createElement('p', '', pillar.detail);
        step.append(stepIndex, stepKicker, title, detail);
        return step;
    });
    steps.append(...stepElements);
    shell.append(telemetry, steps);

    source.replaceChildren(shell);
    source.className = 'trust-strip store-scrollytelling';
    source.dataset.scrollytellingReady = 'true';

    const mobileMedia = window.matchMedia(MOBILE_QUERY);
    const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeIndex = 0;
    let frameId = 0;
    let scrollBound = false;

    const activate = (index) => {
        const nextIndex = Math.min(Math.max(index, 0), PILLARS.length - 1);
        if (nextIndex === activeIndex && telemetry.style.getPropertyValue('--telemetry-accent')) return;
        activeIndex = nextIndex;
        const pillar = PILLARS[activeIndex];
        telemetry.style.setProperty('--telemetry-accent', pillar.accent);
        kicker.textContent = `LIVE VALUE // ${String(activeIndex + 1).padStart(2, '0')} OF ${String(PILLARS.length).padStart(2, '0')}`;
        metric.textContent = pillar.metric;
        signal.textContent = pillar.telemetry;
        stepElements.forEach((step, stepIndex) => {
            const isActive = stepIndex === activeIndex;
            step.classList.toggle('is-active', isActive);
            step.setAttribute('aria-current', isActive ? 'step' : 'false');
        });
    };

    const updateActiveStep = () => {
        frameId = 0;
        if (mobileMedia.matches) return;
        const targetLine = window.innerHeight * 0.47;
        let closestIndex = 0;
        let shortestDistance = Number.POSITIVE_INFINITY;
        stepElements.forEach((step, index) => {
            const rect = step.getBoundingClientRect();
            const distance = Math.abs(rect.top + rect.height * 0.5 - targetLine);
            if (distance < shortestDistance) {
                shortestDistance = distance;
                closestIndex = index;
            }
        });
        activate(closestIndex);
    };

    const requestUpdate = () => {
        if (frameId || mobileMedia.matches) return;
        frameId = window.requestAnimationFrame(updateActiveStep);
    };

    const bindDesktopScroll = () => {
        if (scrollBound || mobileMedia.matches) return;
        scrollBound = true;
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate, { passive: true });
        requestUpdate();
    };

    const unbindDesktopScroll = () => {
        if (!scrollBound) return;
        scrollBound = false;
        window.removeEventListener('scroll', requestUpdate);
        window.removeEventListener('resize', requestUpdate);
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
    };

    const syncMode = () => {
        unbindDesktopScroll();
        if (mobileMedia.matches) {
            activate(0);
            stepElements.forEach((step) => step.classList.add('is-active'));
            return;
        }
        bindDesktopScroll();
    };

    const refresh = () => {
        if (reducedMotionMedia.matches) activate(0);
        else requestUpdate();
    };

    mobileMedia.addEventListener('change', syncMode);
    reducedMotionMedia.addEventListener('change', refresh);
    activate(0);
    syncMode();
    window.ScrollTrigger?.refresh();

    return {
        destroy() {
            unbindDesktopScroll();
            mobileMedia.removeEventListener('change', syncMode);
            reducedMotionMedia.removeEventListener('change', refresh);
            styles.remove();
            source.replaceChildren(...originalChildren);
            source.className = originalClassName;
            if (originalStyle === null) source.removeAttribute('style');
            else source.setAttribute('style', originalStyle);
            delete source.dataset.scrollytellingReady;
        }
    };
}
