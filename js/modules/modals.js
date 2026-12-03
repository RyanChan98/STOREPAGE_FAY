import { escapeHtml, showroomPrice } from './inventory.js';

function getElement(id) {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing required modal element: #${id}`);
    return element;
}

export function createModalController({ getItemById = () => null } = {}) {
    const gradingOverlay = getElement('gradingModalOverlay');
    const detailOverlay = getElement('detailModalOverlay');
    const reserveOverlay = getElement('reserveModalOverlay');
    const detailContainer = getElement('detailModalContainer');
    const drawerOverlay = getElement('mobileDrawerOverlay');
    const toastElement = getElement('toastElement');
    const toastText = getElement('toastText');
    const holdModalTitle = getElement('holdModalTitle');
    const holdModalSub = getElement('holdModalSub');
    const holdProductSku = getElement('holdProductSku');
    let toastTimer;

    function openGradingModal() {
        gradingOverlay.classList.add('active');
    }

    function closeGradingModal() {
        gradingOverlay.classList.remove('active');
    }

    function closeDetailModal() {
        detailOverlay.classList.remove('active');
    }

    function openDetailModal(itemOrId) {
        const item = typeof itemOrId === 'string' ? getItemById(itemOrId) : itemOrId;
        if (!item) return;

        detailContainer.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                <span class="badge-condition" style="position: static;">${escapeHtml(item.conditionLabel)}</span>
                <span style="font-size: 0.8rem; font-weight: 700; color: var(--accent-emerald);">● In Showroom</span>
            </div>
            <h3 style="font-size: 1.35rem; line-height: 1.3; margin-bottom: 4px;">${escapeHtml(item.brand)} ${escapeHtml(item.model)}</h3>
            <div style="font-size: 0.78rem; color: var(--text-secondary); font-family: monospace; margin-bottom: 12px;">SKU: ${escapeHtml(item.id)} | Category: ${escapeHtml(item.type)}</div>
            <div style="text-align: center; margin-bottom: 16px; background: var(--bg-surface); border-radius: var(--radius-md); padding: 12px; border: var(--border-hairline);"><img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.model)}" style="max-height: 220px; max-width: 100%; object-fit: contain;" onerror="this.src='p4.jpg'"></div>
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.35); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 14px; font-size: 0.82rem; color: var(--text-primary);">🛡️ <strong>Warranty Included:</strong> ${escapeHtml(item.warrantyDesc)}</div>
            <div style="background: var(--bg-surface); border: var(--border-hairline); border-radius: var(--radius-md); padding: 14px; margin-bottom: 16px;"><strong style="font-size: 0.84rem; color: var(--text-primary); display: block; margin-bottom: 4px;">Inspection & Notes:</strong><p style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5;">${escapeHtml(item.note)}</p></div>
            <div class="price-section" style="margin-bottom: 20px;"><div class="sale-price">${showroomPrice(item)}</div></div>
            <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 10px;"><button class="btn-card-hold" type="button" data-modal-action="hold" data-item-id="${escapeHtml(item.id)}" style="padding: 12px;">Hold This Unit for 24h</button><button class="btn-card-view" type="button" data-modal-action="close-detail" style="padding: 12px;">Close</button></div>`;
        detailOverlay.classList.add('active');
    }

    function openReserveModal(itemOrId) {
        const item = typeof itemOrId === 'string' ? getItemById(itemOrId) : itemOrId;
        if (item) {
            holdModalTitle.textContent = `Hold ${item.brand} ${item.model}`;
            holdModalSub.textContent = `Showroom price: ${showroomPrice(item)}`;
            holdProductSku.value = item.id;
        }
        reserveOverlay.classList.add('active');
    }

    function closeReserveModal() {
        reserveOverlay.classList.remove('active');
    }

    function triggerToast(message) {
        toastText.textContent = message;
        toastElement.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toastElement.classList.remove('show'), 4500);
    }

    function toggleFaq(button) {
        const item = button.closest('.faq-item');
        if (!item) return;
        const answer = item.querySelector('.faq-answer');
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach((faqItem) => {
            faqItem.classList.remove('active');
            faqItem.querySelector('.faq-answer').style.maxHeight = null;
        });
        if (!isActive) {
            item.classList.add('active');
            answer.style.maxHeight = `${answer.scrollHeight}px`;
        }
    }

    function toggleMobileDrawer() {
        drawerOverlay.classList.toggle('active');
    }

    function closeMobileDrawer() {
        drawerOverlay.classList.remove('active');
    }

    function handleReserveSubmit(event) {
        event.preventDefault();
        const name = getElement('resName').value;
        const phone = getElement('resPhone').value;
        closeReserveModal();
        triggerToast(`24-Hour Hold Confirmed for ${name}! Voucher sent to ${phone}.`);
        event.currentTarget.reset();
    }

    function handleGeneralInquiry(event) {
        event.preventDefault();
        const name = getElement('formName').value;
        triggerToast(`Thank you ${name}! Call us anytime at 910-224-6282.`);
        event.currentTarget.reset();
    }

    function bindEvents() {
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal-overlay')) event.target.classList.remove('active');
        });
        detailContainer.addEventListener('click', (event) => {
            const action = event.target.closest('[data-modal-action]');
            if (!action) return;
            if (action.dataset.modalAction === 'close-detail') closeDetailModal();
            if (action.dataset.modalAction === 'hold') {
                closeDetailModal();
                openReserveModal(action.dataset.itemId);
            }
        });
    }

    return Object.freeze({
        bindEvents,
        closeDetailModal,
        closeGradingModal,
        closeMobileDrawer,
        closeReserveModal,
        handleGeneralInquiry,
        handleReserveSubmit,
        openDetailModal,
        openGradingModal,
        openReserveModal,
        toggleFaq,
        toggleMobileDrawer,
        triggerToast
    });
}
