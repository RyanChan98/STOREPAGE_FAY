import { JOURNEY_CHAPTERS as chapters, JOURNEY_START, journeyChapter, PLAZA_START, PLAZA_END } from './journey-chapters.js';

// Stretch only the exterior drive. Buttons and reverse scrolling use the same time scale.
const driveScale = 5;
const driveLength = PLAZA_END - PLAZA_START;
function routeTime(t) {
    return t + Math.min(driveLength, Math.max(0, t - PLAZA_START)) * (driveScale - 1);
}
function storyTime(t) {
    return t - Math.min(driveLength, Math.max(0, t - PLAZA_START) / driveScale) * (driveScale - 1);
}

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
    const prices = opening.querySelector('.journey-shop');
    const title = opening.querySelector('.journey-title');
    const caption = opening.querySelector('.journey-caption');
    const location = opening.querySelector('.journey-location');
    const count = opening.querySelector('.journey-count');
    const header = document.querySelector('.site-header');
    const strip = document.querySelector('.top-strip');
    const bottomBar = document.querySelector('.mobile-bottom-bar');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const short = matchMedia('(max-height: 569px), (max-width: 768px)');
    const stillUrl = chapter => new URL('../../assets/models/journey-stills/' + chapter.still + '.webp' + new URL(import.meta.url).search, import.meta.url).href;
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
        if (!reduced.matches && caption.animate) {
            caption.animate([{opacity:.35, transform:'translateY(5px)'}, {opacity:1, transform:'none'}],
                {duration:260, easing:'ease-out'});
        }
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
            time = storyTime(JOURNEY_START + p * (routeTime(end) - JOURNEY_START));
        }
        const index = journeyChapter(time);
        showChapter(index);
        const chapterEnd = chapters[index + 1]?.start ?? end;
        const chapterStart = routeTime(chapters[index].start);
        const fill = Math.min(1, Math.max(0, (routeTime(time) - chapterStart) / (routeTime(chapterEnd) - chapterStart)));
        buttons.forEach((button, i) => button.style.setProperty('--fill', i < index ? 1 : i === index ? fill : 0));
        const atEnd = index === chapters.length - 1;
        if (atEnd && document.activeElement === next) prices.focus({preventScroll:true});
        next.hidden = atEnd;
        const hint = index === 0 && !reduced.matches && scene ? 'Watch it arrive' : 'Next chapter';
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
    let glide = 0;
    function stopGlide() {
        cancelAnimationFrame(glide);
        glide = 0;
    }
    // Yield immediately when a visitor takes over the scroll position.
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        window.addEventListener(event, () => { if (scrub && glide) stopGlide(); }, {passive:true});
    }
    function goToChapter(index) {
        stopGlide();
        measure();
        const target = chapters[index].pose;
        const adjacent = Math.abs(index - selected) === 1;
        const arrival = adjacent && (selected === 0 || index === 0);
        const drive = adjacent && [selected,index].some(i => chapters[i].still === 'freight');
        const showroom = adjacent && [selected,index].some(i => chapters[i].still === 'showroom');
        const origin = scrollY + opening.getBoundingClientRect().top - headerHeight;
        const scale = span() / (routeTime(end) - JOURNEY_START);
        const scrollTop = t => origin + scale * (t - JOURNEY_START);
        if (scene && !reduced.matches && adjacent && (!scrub || arrival || drive || showroom)) {
            const scrolling = scrub;
            const from = routeTime(time), to = routeTime(target);
            const start = performance.now();
            const distance = Math.abs(to - from);
            const duration = arrival ? Math.min(3600, distance * 380) :
                drive ? Math.min(5200, distance * 380) :
                showroom ? Math.min(4300, distance * 430) : 900;
            function advance(now) {
                if (scrolling !== scrub || reduced.matches || (scrolling && !visible)) return stopGlide();
                const t = !visible ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
                const position = from + (to - from) * t * t * (3 - 2 * t);
                if (scrolling) window.scrollTo({top:scrollTop(position), behavior:'instant'});
                else time = storyTime(position);
                requestPaint();
                glide = t < 1 ? requestAnimationFrame(advance) : 0;
            }
            glide = requestAnimationFrame(advance);
        } else if (scrub) {
            window.scrollTo({top:scrollTop(routeTime(target)), behavior:'smooth'});
        } else {
            time = target;
            requestPaint();
        }
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => goToChapter(i)));
    next.addEventListener('click', () => goToChapter(selected + 1));
    canvas.addEventListener('webglcontextlost', useStills);
    reduced.addEventListener('change', () => {
        stopGlide();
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
