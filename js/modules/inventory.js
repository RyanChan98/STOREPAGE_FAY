export const GOOGLE_SHEET_ID = '1_KDNRneDDkJ-0EsMC7NmYkmmAU3IR__ADL6cnTUWHK0';
export const SHEET_NAME_OR_INDEX = 'Sheet1';
export const INVENTORY_API_URL = `https://opensheet.elk.sh/${GOOGLE_SHEET_ID}/${SHEET_NAME_OR_INDEX}`;

const APPSHEET_APP_NAME = 'INVENTORY-679180464';
const APPSHEET_TABLE_NAME = 'INVENTORY';

export function resolveImageUrl(rawImage, itemType) {
    const raw = String(rawImage || '').trim();

    if (!raw) {
        const type = String(itemType || '').toLowerCase();
        if (type.includes('ref')) return 'p3.jpg';
        if (type.includes('wash') || type.includes('dry')) return 'p2.jpg';
        return 'p4.jpg';
    }

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
        if (raw.includes('drive.google.com')) {
            const idMatch = raw.match(/\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
            if (idMatch?.[1]) {
                return `https://drive.google.com/uc?export=view&id=${idMatch[1]}`;
            }
        }
        return raw;
    }

    return `https://www.appsheet.com/template/gettablefileurl?appName=${encodeURIComponent(APPSHEET_APP_NAME)}&tableName=${encodeURIComponent(APPSHEET_TABLE_NAME)}&fileName=${encodeURIComponent(raw)}`;
}

export function getCategoryKey(itemType) {
    const type = String(itemType || '').toLowerCase().trim();
    if (type.includes('dish')) return 'Dishwasher';
    if (type.includes('refrigerat') || type.includes('fridge')) return 'Refrigerator';
    if (type.includes('washer') || type === 'wash') return 'Washer';
    if (type.includes('dryer') || type === 'dry') return 'Dryer';
    return null;
}

export function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export function showroomPrice(item) {
    return item.outletPrice === null ? 'Ask for a price' : '$' + item.outletPrice.toLocaleString('en-US');
}

function parsePrice(value) {
    const parsed = Number(String(value || '').replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function normalizeInventory(rows) {
    return rows
        .filter((row) => {
            const code = String(row['A4L Code'] || row.Code || '').trim();
            const stockStatus = String(row['In Stock?'] || row.Status || 'YES').toUpperCase().trim();
            return Boolean(code) && !['others', 'none'].includes(code.toLowerCase()) && ['YES', 'IN STOCK', 'TRUE'].includes(stockStatus);
        })
        .map((row) => {
            const type = String(row['Type'] || 'Other').trim();
            const brand = String(row['Brand'] || '').trim();
            const model = String(row['Model'] || 'Floor Model').trim();
            const msrp = parsePrice(row['MAP price']);
            const outletPrice = parsePrice(row['Sale Price']);
            const conditionLabel = 'Open Box / Scratch & Dent';

            return {
                id: String(row['A4L Code'] || '').trim(),
                type,
                brand,
                model,
                grade: conditionLabel,
                conditionLabel,
                msrp,
                outletPrice,
                imageUrl: resolveImageUrl(row['Image'], type),
                warrantyDesc: brand.toUpperCase().includes('GE')
                    ? '7-Day In-Store Guarantee + 1-Year Official GE Warranty'
                    : 'Ask the showroom about coverage for this model.',
                note: row['Item Note'] || 'Certified 100% mechanically functional and test-bench run inspected.'
            };
        });
}

export function createInventoryModule({
    productGridContainer = document.getElementById('productGridContainer'),
    dynamicCategoryPills = document.getElementById('dynamicCategoryPills'),
    mobileCategorySelect = document.getElementById('mobileCategorySelect'),
    liveSearchInput = document.getElementById('liveSearchInput'),
    sortSelect = document.getElementById('sortSelect'),
    onHold = () => {},
    onDetails = () => {},
    onScrollToCatalog = () => {},
    onRender = () => window.dispatchEvent(new CustomEvent('inventory:rendered'))
} = {}) {
    if (!productGridContainer || !dynamicCategoryPills || !mobileCategorySelect || !liveSearchInput || !sortSelect) {
        throw new Error('Inventory module requires catalog controls and a product grid container.');
    }

    const state = {
        items: [],
        selectedType: 'ALL',
        searchQuery: '',
        sort: 'featured'
    };

    const getItemById = (id) => state.items.find((item) => item.id === id);

    function filteredItems() {
        const query = state.searchQuery.toLowerCase();
        const products = state.items.filter((item) => {
            const matchesType = state.selectedType === 'ALL' || item.type.toLowerCase() === state.selectedType.toLowerCase();
            const matchesSearch = [item.model, item.brand, item.id, item.type]
                .some((value) => value.toLowerCase().includes(query));
            return matchesType && matchesSearch;
        });

        if (state.sort === 'discount') {
            const savingsRate = item => item.msrp && item.outletPrice ? 1 - item.outletPrice / item.msrp : -Infinity;
            products.sort((a, b) => savingsRate(b) - savingsRate(a));
        } else if (state.sort === 'price-asc') {
            products.sort((a, b) => (a.outletPrice ?? Infinity) - (b.outletPrice ?? Infinity));
        } else if (state.sort === 'price-desc') {
            products.sort((a, b) => (b.outletPrice ?? -Infinity) - (a.outletPrice ?? -Infinity));
        }

        return products;
    }

    function updateMinimumPrices() {
        const minimums = {};
        state.items.forEach((item) => {
            const category = getCategoryKey(item.type);
            if (category && item.outletPrice !== null && (!minimums[category] || item.outletPrice < minimums[category])) {
                minimums[category] = item.outletPrice;
            }
        });

        ['Refrigerator', 'Washer', 'Dryer', 'Dishwasher'].forEach((category) => {
            const quickPrice = document.getElementById(`quickPrice-${category}`);
            if (quickPrice) quickPrice.textContent = minimums[category] ? `From $${minimums[category].toLocaleString()}` : 'Top Deals';
        });

        const refrigeratorSpotlight = document.getElementById('spotlightPrice-Refrigerator');
        if (refrigeratorSpotlight && minimums.Refrigerator) {
            refrigeratorSpotlight.textContent = `Starting at $${minimums.Refrigerator.toLocaleString()}`;
        }

        const washerSpotlight = document.getElementById('spotlightPrice-Washer');
        const laundryMinimum = Math.min(minimums.Washer || Infinity, minimums.Dryer || Infinity);
        if (washerSpotlight && laundryMinimum !== Infinity) {
            washerSpotlight.textContent = `Starting at $${laundryMinimum.toLocaleString()}`;
        }
    }

    function renderCategoryFilters() {
        const typeCounts = state.items.reduce((counts, item) => {
            counts[item.type] = (counts[item.type] || 0) + 1;
            return counts;
        }, {});
        const types = Object.keys(typeCounts);

        dynamicCategoryPills.innerHTML = [
            `<button class="pill-btn ${state.selectedType === 'ALL' ? 'active' : ''}" type="button" data-inventory-type="ALL">All Appliances (${state.items.length})</button>`,
            ...types.map((type) => `<button class="pill-btn ${state.selectedType.toLowerCase() === type.toLowerCase() ? 'active' : ''}" type="button" data-inventory-type="${escapeHtml(type)}">${escapeHtml(type)} (${typeCounts[type]})</button>`)
        ].join('');

        mobileCategorySelect.innerHTML = [
            `<option value="ALL">All Appliances (${state.items.length})</option>`,
            ...types.map((type) => `<option value="${escapeHtml(type)}" ${state.selectedType.toLowerCase() === type.toLowerCase() ? 'selected' : ''}>${escapeHtml(type)} (${typeCounts[type]})</option>`)
        ].join('');
    }

    function renderProducts() {
        const products = filteredItems();

        if (!products.length) {
            productGridContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 64px 20px; background: var(--bg-surface); border-radius: var(--radius-lg); border: var(--border-hairline);">
                    <h4 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin-bottom: 6px;">No units currently match this criteria</h4>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 440px; margin: 0 auto 18px;">Call 910-224-6282 or visit our showroom at 3621 Sycamore Dairy Rd, Fayetteville NC.</p>
                    <button class="btn-hero-primary" type="button" data-inventory-action="reset">Reset All Filters</button>
                </div>`;
            onRender();
            return;
        }

        productGridContainer.innerHTML = products.map((item) => {
            return `
                <article class="product-card">
                    <div class="product-media-wrap">
                        <span class="badge-condition">${escapeHtml(item.conditionLabel)}</span>
                        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.brand)} ${escapeHtml(item.model)}" loading="lazy" onerror="this.src='p4.jpg'">
                    </div>
                    <div class="product-info-wrap">
                        <div class="brand-meta-row"><span>${escapeHtml(item.brand)}</span><span class="stock-indicator"><span class="stock-dot"></span> In Showroom</span></div>
                        <h3 class="product-title">${escapeHtml(item.brand)} ${escapeHtml(item.model)}</h3>
                        <span class="product-model-code">SKU: ${escapeHtml(item.id)} | Type: ${escapeHtml(item.type)}</span>
                        <div style="font-size: 0.75rem; color: var(--accent-emerald); font-weight: 700; margin-bottom: 10px; display: flex; align-items: center; gap: 4px;">✓ ${escapeHtml(item.warrantyDesc)}</div>
                        <div class="price-section"><div class="sale-price">${showroomPrice(item)}</div></div>
                        <div class="card-actions-grid"><button class="btn-card-hold" type="button" data-inventory-action="hold" data-item-id="${escapeHtml(item.id)}">Hold for 24h</button><button class="btn-card-view" type="button" data-inventory-action="details" data-item-id="${escapeHtml(item.id)}">Details</button></div>
                    </div>
                </article>`;
        }).join('');
        onRender();
    }

    function setSelectedType(type) {
        state.selectedType = type;
        mobileCategorySelect.value = type;
        renderCategoryFilters();
        renderProducts();
    }

    function resetFilters() {
        state.selectedType = 'ALL';
        state.searchQuery = '';
        state.sort = 'featured';
        liveSearchInput.value = '';
        sortSelect.value = 'featured';
        renderCategoryFilters();
        renderProducts();
    }

    async function fetchLiveInventory() {
        productGridContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;"><div class="pulse-dot" style="width: 14px; height: 14px; margin: 0 auto 16px;"></div><p style="color: var(--text-primary); font-weight: 700; font-size: 1.05rem;">Loading live showroom inventory...</p><p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 4px;">Synchronizing floor items...</p></div>';
        try {
            const response = await fetch(INVENTORY_API_URL);
            if (!response.ok) throw new Error(`Inventory request failed with status ${response.status}`);
            const rows = await response.json();
            state.items = normalizeInventory(Array.isArray(rows) ? rows : []);
            renderCategoryFilters();
            updateMinimumPrices();
            renderProducts();
        } catch (error) {
            console.error('Failed to load inventory from Google Sheets:', error);
            productGridContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px 20px;"><p style="color: var(--accent-crimson); font-weight: 700;">Could not connect to live spreadsheet inventory.</p><p style="color: var(--text-secondary); font-size: 0.9rem;">Please verify Google Sheet link permission is set to “Anyone with the link can view”.</p></div>';
        }
    }

    const handleGridClick = (event) => {
        const actionButton = event.target.closest('[data-inventory-action]');
        if (!actionButton) return;
        const { inventoryAction: action, itemId } = actionButton.dataset;
        if (action === 'reset') resetFilters();
        if (action === 'hold') onHold(getItemById(itemId));
        if (action === 'details') onDetails(getItemById(itemId));
    };

    const handleCategoryClick = (event) => {
        const button = event.target.closest('[data-inventory-type]');
        if (button) setSelectedType(button.dataset.inventoryType);
    };

    const handleSearch = (event) => {
        state.searchQuery = event.target.value.trim();
        renderProducts();
    };

    const handleSort = (event) => {
        state.sort = event.target.value;
        renderProducts();
    };

    function initialize() {
        productGridContainer.addEventListener('click', handleGridClick);
        dynamicCategoryPills.addEventListener('click', handleCategoryClick);
        mobileCategorySelect.addEventListener('change', (event) => setSelectedType(event.target.value));
        liveSearchInput.addEventListener('input', handleSearch);
        sortSelect.addEventListener('change', handleSort);
        return fetchLiveInventory();
    }

    function filterByType(type) {
        onScrollToCatalog();
        setSelectedType(type);
    }

    return Object.freeze({
        fetchLiveInventory,
        filterByType,
        getItems: () => [...state.items],
        getSelectedType: () => state.selectedType,
        initialize,
        renderProducts,
        resetFilters,
        updateMinimumPrices
    });
}
