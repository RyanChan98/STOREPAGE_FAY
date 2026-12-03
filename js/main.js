import { LIVE_INVENTORY_ENABLED } from './config/promo-config.js';
import { createInventoryModule } from './modules/inventory.js';
import { createModalController } from './modules/modals.js';
import { initializeJourneyOpening } from './animations/journey-opening.js';
import { initializeNavbar } from './animations/navbar.js';
import { initializeRevealAnimation } from './animations/reveal.js';

function scrollToElement(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const headerOffset = 65;
    const offset = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offset, behavior: 'smooth' });
}

function initializeStorefront() {
    initializeNavbar();
    initializeJourneyOpening();
    initializeRevealAnimation();
    let inventory;
    const modals = createModalController({
        getItemById: (id) => inventory?.getItems().find((item) => item.id === id)
    });

    inventory = createInventoryModule({
        onDetails: modals.openDetailModal,
        onHold: modals.openReserveModal,
        onScrollToCatalog: () => scrollToElement('catalog'),
        onRender: () => {
            window.dispatchEvent(new CustomEvent('inventory:rendered'));
            window.ScrollTrigger?.refresh();
        }
    });

    modals.bindEvents();
    Object.assign(window, {
        closeDetailModal: modals.closeDetailModal,
        closeGradingModal: modals.closeGradingModal,
        closeMobileDrawer: modals.closeMobileDrawer,
        closeReserveModal: modals.closeReserveModal,
        drawerFilterExact: (type) => {
            inventory.filterByType(type);
            modals.closeMobileDrawer();
        },
        filterByExactType: (type) => inventory.filterByType(type),
        handleGeneralInquiry: modals.handleGeneralInquiry,
        handleReserveSubmit: modals.handleReserveSubmit,
        handleSortSelect: (sort) => {
            const sortSelect = document.getElementById('sortSelect');
            sortSelect.value = sort;
            sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
        },
        openDetailModal: modals.openDetailModal,
        openGradingModal: modals.openGradingModal,
        openReserveModal: modals.openReserveModal,
        resetAllFilters: inventory.resetFilters,
        scrollToElement,
        selectExactType: (type) => inventory.filterByType(type),
        selectExactTypeFromDropdown: (type) => inventory.filterByType(type),
        toggleFaq: modals.toggleFaq,
        toggleMobileDrawer: modals.toggleMobileDrawer,
        triggerToast: modals.triggerToast
    });

    if (LIVE_INVENTORY_ENABLED) {
        document.querySelectorAll('[data-live-inventory]').forEach(element => { element.hidden = false; });
        inventory.initialize();
    } else if (location.hash === '#catalog') {
        document.getElementById('shop-by-category').scrollIntoView();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeStorefront, { once: true });
} else {
    initializeStorefront();
}
