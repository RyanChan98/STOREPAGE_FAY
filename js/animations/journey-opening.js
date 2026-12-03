import { JOURNEY_CHAPTERS as chapters, JOURNEY_START, journeyChapter } from './journey-chapters.js';

export function initializeJourneyOpening() {
    const opening = document.querySelector('.journey-opening');
    if (!opening) return;
    const pin = opening.querySelector('.journey-pin');
    const shell = opening.querySelector('.journey-shell');
    const frame = opening.querySelector('.journey-screen');
    const canvas = frame.querySelector('canvas');
    const marker = frame.querySelector('.journey-marker');
    const still = frame.querySelector('img');
    const controls = opening.querySelector('.journey-controls');
    const buttons = [...controls.querySelectorAll('nav button')];
    const next = opening.querySelector('.journey-next');
    const title = opening.querySelector('.journey-title');
    const caption = opening.querySelector('.journey-caption');
    const location = opening.querySelector('.journey-location');
    const count = opening.querySelector('.journey-count');
    const header = document.querySelector('.site-header');
    const strip = document.querySelector('.top-strip');
    const bottomBar = document.querySelector('.mobile-bottom-bar');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const short = matchMedia('(max-height: 569px)');
    const stillUrl = chapter => new URL('../../assets/models/journey-stills/' + chapter.still + '.webp', import.meta.url).href;
    let scene, loadAttempted = false, visible = true, scrub = false;
    let end = 38.999, time = JOURNEY_START, selected = -1, frameId = 0;
    let lastDrawn = NaN, resizeNeeded = true, headerHeight = 0;
    const preload = new Image();
    controls.hidden = false;
    next.hidden = false;

    function showChapter(index) {
        if (selected === index) return;
        selected = index;
        const chapter = chapters[index];
        title.firstElementChild.textContent = chapter.title[0] + ' ';
        title.lastElementChild.textContent = chapter.title[1];
        caption.textContent = chapter.caption;
        location.textContent = chapter.place;
        count.textContent = String(index + 1).padStart(2, '0') + ' / 07';
        buttons.forEach((button, i) => {
            if (i === index) button.setAttribute('aria-current', 'step');
            else button.removeAttribute('aria-current');
        });
        if (!scene || reduced.matches) {
            still.src = stillUrl(chapter);
            still.alt = chapter.alt;
            if (index + 1 < chapters.length && !navigator.connection?.saveData) {
                preload.src = stillUrl(chapters[index + 1]);
            }
        }
    }

    function measure() {
        headerHeight = Math.round(header.getBoundingClientRect().height);
        const stripHeight = Math.max(0, Math.ceil(strip.getBoundingClientRect().bottom));
        const foot = Math.ceil(bottomBar.getBoundingClientRect().height);
        opening.style.setProperty('--journey-top', headerHeight + 'px');
        opening.style.setProperty('--journey-strip', stripHeight + 'px');
        opening.style.setProperty('--journey-foot', foot + 'px');
        // A short landscape window or large accessibility text gets chapter controls in normal flow.
        scrub = !reduced.matches && !short.matches && shell.offsetHeight <= innerHeight - headerHeight - foot + 1;
        opening.toggleAttribute('data-scroll', scrub);
    }
    function span() { return Math.max(1, opening.offsetHeight - pin.offsetHeight); }

    function paint() {
        frameId = 0;
        if (!visible) return;
        measure();
        if (scrub) {
            const p = Math.min(1, Math.max(0, (headerHeight - opening.getBoundingClientRect().top) / span()));
            time = JOURNEY_START + p * (end - JOURNEY_START);
        }
        const index = journeyChapter(time);
        showChapter(index);
        const chapterEnd = chapters[index + 1]?.start ?? end;
        const fill = Math.min(1, Math.max(0, (time - chapters[index].start) / (chapterEnd - chapters[index].start)));
        buttons.forEach((button, i) => button.style.setProperty('--fill', i < index ? 1 : i === index ? fill : 0));
        const hint = index === chapters.length - 1 ? 'See starting prices' : index === 0 && scrub ? 'Scroll to explore' : 'Next chapter';
        if (next.firstChild.nodeValue !== hint + ' ') next.firstChild.nodeValue = hint + ' ';
        if (scene && !reduced.matches && (lastDrawn !== time || resizeNeeded)) {
            scene.draw(time);
            lastDrawn = time;
            opening.dataset.render = 'live';
        }
        resizeNeeded = false;
    }
    function requestPaint() {
        if (visible && !frameId) frameId = requestAnimationFrame(paint);
    }
    function useStills() {
        scene = null;
        opening.dataset.render = 'stills';
        marker.hidden = true;
        selected = -1;
        showChapter(journeyChapter(time));
        requestPaint();
    }
    async function loadScene() {
        if (loadAttempted || !visible || reduced.matches || navigator.connection?.saveData) return;
        loadAttempted = true;
        try {
            // Keep inventory and the photographic fallback independent of WebGL initialization.
            const {loadJourneyScene} = await import('./journey-scene.js');
            scene = await loadJourneyScene({canvas, frame, marker});
            end = scene.duration;
            resizeNeeded = true;
            requestPaint();
        } catch { useStills(); }
    }
    function goToChapter(index) {
        measure();
        const target = chapters[index].pose;
        if (scrub) {
            const start = scrollY + opening.getBoundingClientRect().top - headerHeight;
            const top = start + span() * (target - JOURNEY_START) / (end - JOURNEY_START);
            window.scrollTo({top, behavior:'smooth'});
        } else {
            time = target;
            requestPaint();
        }
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => goToChapter(i)));
    next.addEventListener('click', () => {
        if (selected === chapters.length - 1) {
            document.getElementById('shop-by-category').scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth'});
        } else goToChapter(selected + 1);
    });
    canvas.addEventListener('webglcontextlost', useStills);
    reduced.addEventListener('change', () => {
        if (reduced.matches) {
            opening.dataset.render = 'stills';
            marker.hidden = true;
        }
        selected = -1;
        resizeNeeded = true;
        requestPaint();
        loadScene();
    });
    const resize = new ResizeObserver(() => { resizeNeeded = true; requestPaint(); });
    [frame, header, bottomBar, shell].forEach(element => resize.observe(element));
    window.addEventListener('resize', requestPaint, {passive:true});
    window.addEventListener('scroll', requestPaint, {passive:true});
    window.addEventListener('pageshow', requestPaint);
    measure();
    paint();
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) { requestPaint(); loadScene(); }
    }, {rootMargin:'64px 0px'}).observe(opening);
}
