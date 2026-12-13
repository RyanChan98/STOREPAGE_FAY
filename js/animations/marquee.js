const PROMO_MESSAGES = [
    'DECEMBER CHRISTMAS DEALS // OPEN-BOX LAUNDRY $50 OFF PER UNIT',
    'Ask about showroom availability',
    'GE // 1-YR FACTORY WARRANTY',
    'LG // 3-YR WARRANTY',
    'QUALIFYING FRIDGES // $100 STORE CREDIT + 50% OFF EXTENDED WARRANTY',
    'SNAP! FINANCE // IN-STORE ONLY • NO CREDIT NEEDED • LOW DOWN PAYMENT • 100-DAY EARLY BUYOUT'
];

function createMessageGroup() {
    const group = document.createElement('div');
    group.className = 'promo-ticker-group';
    Object.assign(group.style, {
        display: 'flex',
        alignItems: 'center',
        flex: '0 0 auto',
        whiteSpace: 'nowrap'
    });

    PROMO_MESSAGES.forEach((message) => {
        const item = document.createElement('span');
        item.textContent = message;
        Object.assign(item.style, {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '18px',
            padding: '0 22px',
            color: '#94A3B8',
            fontSize: '0.63rem',
            fontWeight: '800',
            letterSpacing: '0.1em',
            lineHeight: '42px',
            fontVariantNumeric: 'tabular-nums'
        });

        const marker = document.createElement('b');
        marker.textContent = '✦';
        marker.style.color = '#EF4444';
        marker.style.fontSize = '0.62rem';
        item.append(marker);
        group.append(item);
    });

    return group;
}

export function initializePromoMarquee() {
    const hero = document.querySelector('.journey-opening');
    if (!hero || document.querySelector('.promo-ticker-strip')) return null;

    const strip = document.createElement('section');
    strip.className = 'promo-ticker-strip';
    strip.setAttribute('aria-label', 'December holiday offers, warranties, and financing');
    Object.assign(strip.style, {
        position: 'relative',
        zIndex: '2',
        width: '100%',
        overflow: 'hidden',
        background: '#0C1018',
        borderTop: '1px solid rgba(255, 255, 255, 0.09)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.09)',
        cursor: 'default'
    });

    const track = document.createElement('div');
    track.className = 'promo-ticker-track';
    Object.assign(track.style, {
        display: 'flex',
        width: 'max-content',
        willChange: 'transform'
    });

    const firstGroup = createMessageGroup();
    const secondGroup = createMessageGroup();
    secondGroup.setAttribute('aria-hidden', 'true');
    track.append(firstGroup, secondGroup);
    strip.append(track);
    hero.insertAdjacentElement('afterend', strip);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return { destroy: () => strip.remove() };

    let groupWidth = 0;
    let position = 0;
    let velocity = 32;
    let lastScrollY = window.scrollY;
    let lastFrameTime = performance.now();
    let paused = false;
    let frameId = 0;

    const measure = () => {
        groupWidth = firstGroup.getBoundingClientRect().width;
        position = groupWidth ? -Math.abs(position % groupWidth) : 0;
    };
    const handleScroll = () => {
        const distance = Math.abs(window.scrollY - lastScrollY);
        lastScrollY = window.scrollY;
        velocity = Math.min(180, 32 + distance * 3.2);
    };
    const animate = (time) => {
        const deltaSeconds = Math.min((time - lastFrameTime) / 1000, 0.05);
        lastFrameTime = time;
        velocity += (32 - velocity) * Math.min(deltaSeconds * 3.8, 1);

        if (!paused && groupWidth) {
            position -= velocity * deltaSeconds;
            if (position <= -groupWidth) position += groupWidth;
            track.style.transform = `translate3d(${position}px, 0, 0)`;
        }
        frameId = window.requestAnimationFrame(animate);
    };
    const pause = () => { paused = true; };
    const resume = () => { paused = false; };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(firstGroup);
    strip.addEventListener('mouseenter', pause);
    strip.addEventListener('mouseleave', resume);
    strip.addEventListener('focusin', pause);
    strip.addEventListener('focusout', resume);
    window.addEventListener('scroll', handleScroll, { passive: true });

    measure();
    frameId = window.requestAnimationFrame(animate);

    return {
        destroy() {
            window.cancelAnimationFrame(frameId);
            resizeObserver.disconnect();
            strip.removeEventListener('mouseenter', pause);
            strip.removeEventListener('mouseleave', resume);
            strip.removeEventListener('focusin', pause);
            strip.removeEventListener('focusout', resume);
            window.removeEventListener('scroll', handleScroll);
            strip.remove();
        }
    };
}
