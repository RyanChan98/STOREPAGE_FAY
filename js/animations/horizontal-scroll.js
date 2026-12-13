const MOBILE_QUERY = '(max-width: 768px)';

const CURATOR_PICKS = [
    {
        index: '01',
        label: 'LAUNDRY // OPEN-BOX',
        title: '$50 off each individual unit',
        detail: 'Open-box washers and dryers receive $50 OFF per individual unit. Select single washers may receive a complimentary 3-year warranty upgrade.',
        metric: '$50 OFF',
        accent: '#EF4444'
    },
    {
        index: '02',
        label: 'REFRIGERATION // SELECT MODELS',
        title: 'Refrigerator selection',
        detail: 'Call for today’s available models and prices.',
        metric: 'ASK IN STORE',
        accent: '#F59E0B'
    },
    {
        index: '03',
        label: 'QUALIFYING FRIDGES // BENEFITS',
        title: '$100 credit + precision extras',
        detail: 'Eligible refrigerators include a $100 Store Credit and 50% OFF extended warranty plans, plus a free water line, washer hoses, or dryer power cord as applicable.',
        metric: '$100 CREDIT',
        accent: '#10B981'
    },
    {
        index: '04',
        label: 'SHOWROOM // FINANCING',
        title: 'Snap! Finance at the showroom',
        detail: 'In-store only: no credit needed, a low down payment, and a 100-day early buyout option. Minimum steady monthly income for lease-to-own: $750.',
        metric: '100-DAY',
        accent: '#EF4444'
    }
];

function setStyles(element, styles) {
    Object.assign(element.style, styles);
    return element;
}

function createPickCard(pick) {
    const card = setStyles(document.createElement('article'), {
        position: 'relative',
        display: 'flex',
        flex: '0 0 clamp(278px, 31vw, 390px)',
        minHeight: '340px',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(22px, 2.5vw, 34px)',
        overflow: 'hidden',
        scrollSnapAlign: 'start',
        background: '#0C1018',
        border: '1px solid rgba(255, 255, 255, 0.09)'
    });

    const index = setStyles(document.createElement('span'), {
        color: pick.accent,
        fontSize: '0.66rem',
        fontWeight: '800',
        letterSpacing: '0.16em',
        fontVariantNumeric: 'tabular-nums'
    });
    index.textContent = `// ${pick.index}`;

    const label = setStyles(document.createElement('p'), {
        margin: '28px 0 12px',
        color: '#94A3B8',
        fontSize: '0.64rem',
        fontWeight: '800',
        letterSpacing: '0.12em'
    });
    label.textContent = pick.label;

    const title = setStyles(document.createElement('h3'), {
        margin: '0',
        color: '#F8FAFC',
        fontFamily: 'Outfit, sans-serif',
        fontSize: 'clamp(1.55rem, 2.5vw, 2.3rem)',
        letterSpacing: '-0.045em',
        lineHeight: '1'
    });
    title.textContent = pick.title;

    const detail = setStyles(document.createElement('p'), {
        margin: '16px 0 0',
        color: '#94A3B8',
        fontSize: '0.84rem',
        lineHeight: '1.65'
    });
    detail.textContent = pick.detail;

    const metric = setStyles(document.createElement('strong'), {
        display: 'block',
        marginTop: '28px',
        paddingTop: '14px',
        borderTop: `1px solid ${pick.accent}`,
        color: '#F8FAFC',
        fontFamily: 'Outfit, sans-serif',
        fontSize: '1.05rem',
        letterSpacing: '0.04em',
        fontVariantNumeric: 'tabular-nums'
    });
    metric.textContent = pick.metric;

    card.append(index, label, title, detail, metric);
    return card;
}

export function initializeHorizontalScroll() {
    if (document.querySelector('.curator-picks-section')) return null;

    const holidaySection = document.querySelector('.holiday-bento-section');
    if (!holidaySection) return null;

    const section = setStyles(document.createElement('section'), {
        width: '100%',
        padding: 'clamp(56px, 8vw, 112px) 0',
        overflow: 'hidden',
        background: '#06080D',
        borderTop: '1px solid rgba(255, 255, 255, 0.09)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.09)'
    });
    section.className = 'curator-picks-section';
    section.setAttribute('aria-labelledby', 'curator-picks-title');

    const container = setStyles(document.createElement('div'), {
        width: 'min(1240px, calc(100% - 40px))',
        margin: '0 auto'
    });
    container.className = 'container';

    const eyebrow = setStyles(document.createElement('p'), {
        margin: '0 0 12px',
        color: '#EF4444',
        fontSize: '0.66rem',
        fontWeight: '800',
        letterSpacing: '0.14em'
    });
    eyebrow.textContent = 'DECEMBER // CURATED FLOOR EDITS';

    const header = setStyles(document.createElement('div'), {
        display: 'flex',
        alignItems: 'end',
        justifyContent: 'space-between',
        gap: '24px',
        marginBottom: '28px'
    });
    const heading = setStyles(document.createElement('h2'), {
        maxWidth: '680px',
        margin: '0',
        color: '#F8FAFC',
        fontFamily: 'Outfit, sans-serif',
        fontSize: 'clamp(2.25rem, 5vw, 4.6rem)',
        letterSpacing: '-0.06em',
        lineHeight: '.94'
    });
    heading.id = 'curator-picks-title';
    heading.textContent = 'December Holiday Curator Picks';

    const readout = setStyles(document.createElement('output'), {
        color: '#94A3B8',
        fontSize: '0.66rem',
        fontWeight: '800',
        letterSpacing: '0.12em',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap'
    });
    readout.textContent = 'TRACK // 01 / 04';
    header.append(heading, readout);

    const track = setStyles(document.createElement('div'), {
        display: 'flex',
        gap: '14px',
        overflowX: 'auto',
        overscrollBehaviorX: 'contain',
        paddingBottom: '12px',
        scrollSnapType: 'x mandatory',
        scrollbarWidth: 'none'
    });
    track.className = 'curator-picks-track';
    track.setAttribute('aria-label', 'December Holiday Curator Picks');
    CURATOR_PICKS.forEach((pick) => track.append(createPickCard(pick)));

    container.append(eyebrow, header, track);
    section.append(container);
    holidaySection.insertAdjacentElement('afterend', section);

    const desktopMedia = window.matchMedia(MOBILE_QUERY);
    let dragging = false;
    let pointerId = null;
    let dragStartX = 0;
    let scrollStart = 0;

    const updateReadout = () => {
        const maxScroll = Math.max(track.scrollWidth - track.clientWidth, 1);
        const progress = track.scrollLeft / maxScroll;
        const activeIndex = Math.min(CURATOR_PICKS.length, Math.max(1, Math.round(progress * (CURATOR_PICKS.length - 1)) + 1));
        readout.textContent = `TRACK // ${String(activeIndex).padStart(2, '0')} / ${String(CURATOR_PICKS.length).padStart(2, '0')}`;
    };

    const handleWheel = (event) => {
        if (desktopMedia.matches) return;
        const maxScroll = track.scrollWidth - track.clientWidth;
        const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        const next = Math.min(Math.max(track.scrollLeft + delta, 0), maxScroll);
        if (maxScroll <= 0 || next === track.scrollLeft) return;
        event.preventDefault();
        track.scrollLeft = next;
    };

    const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        pointerId = null;
        track.style.cursor = desktopMedia.matches ? 'auto' : 'grab';
    };

    const handlePointerDown = (event) => {
        if (desktopMedia.matches || event.pointerType === 'touch') return;
        dragging = true;
        pointerId = event.pointerId;
        dragStartX = event.clientX;
        scrollStart = track.scrollLeft;
        track.setPointerCapture(pointerId);
        track.style.cursor = 'grabbing';
    };

    const handlePointerMove = (event) => {
        if (!dragging || event.pointerId !== pointerId) return;
        event.preventDefault();
        track.scrollLeft = scrollStart - (event.clientX - dragStartX);
    };

    const handlePointerEnd = (event) => {
        if (event.pointerId !== pointerId) return;
        if (track.hasPointerCapture(pointerId)) track.releasePointerCapture(pointerId);
        endDrag();
    };

    const syncMode = () => {
        track.style.cursor = desktopMedia.matches ? 'auto' : 'grab';
        if (desktopMedia.matches) endDrag();
    };

    section.addEventListener('wheel', handleWheel, { passive: false });
    track.addEventListener('pointerdown', handlePointerDown);
    track.addEventListener('pointermove', handlePointerMove);
    track.addEventListener('pointerup', handlePointerEnd);
    track.addEventListener('pointercancel', handlePointerEnd);
    track.addEventListener('scroll', updateReadout, { passive: true });
    desktopMedia.addEventListener('change', syncMode);
    window.addEventListener('resize', updateReadout, { passive: true });
    syncMode();
    updateReadout();

    return {
        destroy() {
            section.removeEventListener('wheel', handleWheel);
            track.removeEventListener('pointerdown', handlePointerDown);
            track.removeEventListener('pointermove', handlePointerMove);
            track.removeEventListener('pointerup', handlePointerEnd);
            track.removeEventListener('pointercancel', handlePointerEnd);
            track.removeEventListener('scroll', updateReadout);
            desktopMedia.removeEventListener('change', syncMode);
            window.removeEventListener('resize', updateReadout);
            section.remove();
        }
    };
}
