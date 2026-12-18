import { initFit } from '../fit/smart.js';
const form = document.querySelector('#stock-check');
const input = form.querySelector('input');
const status = form.querySelector('[role=status]');
const list = form.querySelector('ul');
const dialog = document.getElementById('category-stock');
const heading = dialog.querySelector('h2');
const refine = dialog.querySelector('input');
const filters = dialog.querySelector('.laundry-filters');
const summary = dialog.querySelector('[role=status]');
const results = dialog.querySelector('ul');
const scrollArea = dialog.querySelector('.stock-scroll');
const empty = dialog.querySelector('.stock-empty');
const close = dialog.querySelector('.stock-close');
const footer = dialog.querySelector('.stock-browser-foot');
const defaultFooter = footer.textContent;
const normalize = value => String(value || '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '');
const modelQuery = value => normalize(value.trim().replace(/^model\s*#?\s*/i, ''));
const dollars = new Intl.NumberFormat('en-US', {
    style:'currency', currency:'USD', minimumFractionDigits:0
});
const laundry = ['Washer & Dryer Set', 'Washer', 'Dryer', 'Washer/Dryer'];
const appliances = new Set([...laundry, 'Refrigerator', 'WashTower', 'Dishwasher', 'Microwave', 'Electric Range', 'Gas Range']);
const sms = message => 'sms:+19102246282?body=' + encodeURIComponent(message);
let inventory;
let currentType;
let laundryType;
let categoryRequest = 0;
let searchRequest = 0;

// Both entry points use the same customer-facing export. Never fetch the source order sheet.
function loadStock() {
    if (!inventory) {
        inventory = fetch(new URL('../../assets/stock.json', import.meta.url), {cache:'no-cache'})
            .then(async response => {
                if (!response.ok) throw new Error('Inventory unavailable');
                const data = await response.json();
                if (!Array.isArray(data.models)) throw new Error('Invalid inventory');
                const date = new Date(data.updated + 'T12:00:00Z');
                return {
                    models: data.models.filter(row => (row.quantity ?? 1)>0 && row.inStock!==false && !/^(sold|out of stock|no)$/i.test(row.status)),
                    date: isNaN(date.getTime()) ? '' : date.toLocaleDateString(document.documentElement.lang === 'es' ? 'es-US' : 'en-US', {
                        month:'short', day:'numeric', year:'numeric', timeZone:'UTC'
                    })
                };
            })
            .catch(error => {
                inventory = undefined;
                throw error;
            });
    }
    return inventory;
}

function matches(item,query) {
    const range = item.type === 'Gas Range' || item.type === 'Electric Range';
    return [item.model, item.brand, item.type, item.description, item.condition,
        item.brand + ' ' + item.model, item.brand + ' ' + item.type,
        range && 'Oven Range', range && item.type + 's', range && item.type.replace('Range','Stove'),
        range && item.brand === 'Café' && 'GE Cafe',
        item.isSet && item.brand + ' Washer and Dryer Set']
        .some(field => field && normalize(field).includes(query));
}

function findItems(models,query,type,subtype) {
    const found = [];
    for (const item of models) {
        if (type === 'Brand New') {
            if (item.condition !== type) continue;
        } else if (type === 'Laundry' ? !laundry.includes(item.type) : type && item.type !== type) continue;
        const single = subtype === 'Washer' || subtype === 'Dryer';
        const parts = (item.components || []).map(part => ({
            ...part, brand:item.brand, condition:item.condition, source:item.source
        }));
        if (single && parts.length) {
            found.push(...parts.filter(part => part.type === subtype && matches(part,query)));
            continue;
        }
        if (subtype && subtype !== 'all' && item.type !== subtype) continue;
        const matchingParts = query ? parts.filter(part => matches(part,query)) : [];
        if (matchingParts.length === 1 && subtype !== 'Washer & Dryer Set') {
            found.push(matchingParts[0]);
        } else if (matches(item,query) || matchingParts.length) {
            found.push(item);
        }
    }
    return found.sort((a,b) => Number(normalize(b.model) === query) - Number(normalize(a.model) === query)
        || Number(Boolean(b.isSet)) - Number(Boolean(a.isSet)));
}

function element(tag, content, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = content;
    return node;
}

const conditionFilter = dialog.querySelector('.stock-condition-filter');
const quality = item => item.condition === 'Brand New' ? 'new' : 'open';
const setType = 'Washer & Dryer Set';
// Only offer known model pairs. A pairing is a shopping option, not an extra unit.
const matchingModels = [
    ['GFW350SSYWW','GFD35ESSYWW'],
    ['GFW550SSNWW','GFD55ESSNWW'],
    ['GFW655SSVWW','GFD65ESSVWW'],
    ['GTW485ASWWB','GTD48EASWWB'],
    ['HTW265ASWWW','HTX26EASWWW']
];

function categoryItems(models,query) {
    const selected = conditionFilter.value;
    const items = findItems(models,query,currentType,laundryType)
        .filter(item => selected === 'all' || quality(item) === selected);
    const pairs = [];
    if (currentType === 'Laundry' && ['all',setType].includes(laundryType)) {
        for (const [washer,dryer] of matchingModels) {
            for (const w of models.filter(i=>i.type==='Washer' && i.model===washer)) {
                for (const d of models.filter(i=>i.type==='Dryer' && i.model===dryer)) {
                    const mixed = quality(w) !== quality(d);
                    if (!mixed && quality(w)==='new') continue;
                    if (selected !== 'all' && selected !== (mixed?'mixed':'open')) continue;
                    if (query && !matches(w,query) && !matches(d,query) && !normalize('Washer Dryer Set').includes(query)) continue;
                    pairs.push({pair:[w,d],mixed});
                }
            }
        }
    }
    return [...pairs.sort((a,b)=>Number(a.mixed)-Number(b.mixed)),
        ...items.sort((a,b)=> Number(!!b.isSet)-Number(!!a.isSet) ||
            Number(quality(a)==='new')-Number(quality(b)==='new'))];
}

function pairRow({pair,mixed}) {
    const es = document.documentElement.lang === 'es';
    const row = element('li','','stock-item');
    const gallery = element('div','','model-preview stock-gallery');
    const info = element('div','','stock-details');
    const brand = pair[0].model==='HTW265ASWWW' ? 'Hotpoint' : pair[0].brand;
    info.append(element('div',brand + (es?' Lavadora y secadora':' Washer & dryer set'),'stock-name'),
        element('strong',mixed ? 'Open Box + Brand New' : 'Open Box','stock-condition'));
    const labels = [];
    for (const part of pair) {
        const url = part.photos?.[0] || part.imageUrl;
        if (url) {
            const preview = element('a','','stock-view');
            preview.href = url.split('?')[0];
            preview.target = '_blank';
            preview.rel = 'noopener noreferrer';
            const photo = new Image(144,144);
            photo.alt = part.model;
            photo.loading = 'lazy';
            photo.referrerPolicy = 'no-referrer';
            photo.addEventListener('error',()=>{
                preview.remove();
                if (!gallery.childElementCount) gallery.remove();
            },{once:true});
            preview.append(photo);
            gallery.append(preview);
            photo.src = url;
        }
        const type = part.type==='Washer' ? (es?'Lavadora':'Washer') : (es?'Secadora eléctrica':'Electric dryer');
        const state = quality(part)==='new' ? (es?'nueva':'Brand New') : (es?'caja abierta':'Open Box');
        labels.push(part.model + ' (' + state + ')');
        info.append(element('div',type+' · '+part.model,'stock-description'),element('small',state));
    }
    if (brand==='GE') info.append(element('small',es?'Ambos equipos tienen 1 año de garantía de GE.':'1-year GE factory warranty on both machines.'));
    const link = element('a',es?'Consultar precio del conjunto':'Text for the set price & photos','stock-quote');
    link.href = sms((es?'Hola, ¿me confirman el precio y la disponibilidad del conjunto ':'Hi! Can you confirm the set price and availability for ')+labels.join(' + ')+'?');
    info.append(link);
    if (gallery.childElementCount) row.append(gallery);
    row.append(info);
    return row;
}

function itemRow(item, inCategory) {
    const {brand, model, description, condition, type, isSet, imageUrl, productUrl, mapPrice} = item;
    const row = element('li', '', 'stock-item');
    const details = element('div', '', 'stock-details');
    const models = isSet ? item.components.map(part => part.model).join(' + ') : model;
    const title = isSet ? [brand, 'Washer & dryer set'].filter(Boolean).join(' ') : [brand, model].filter(Boolean).join(' ');
    const isOpenBox = appliances.has(type) && (!condition || normalize(condition) === 'OPENBOX');
    const name = element('div', title, 'stock-name');
    details.append(name);
    if (description || type) {
        const quantity = !isSet && item.quantity > 1 ? ' · ' + item.quantity + ' units' : '';
        details.append(element('div', (description || type) + quantity, 'stock-description'));
    }
    if (condition && !isOpenBox) {
        const label = item.source === 'independent' ? condition + ' · Independently sourced' : condition;
        details.append(element('strong', label, 'stock-condition'));
    }
    const priced = condition === 'Brand New' && Number.isFinite(item.salePrice) && item.salePrice > 0;
    if (priced) {
        const price = dollars.format(item.salePrice);
        const singles = isSet ? item.components.map(part => dollars.format(part.salePrice) + ' ' + part.type.toLowerCase()).join(' / ') : '';
        details.append(element('div', isSet ? price + ' per pair · ' + singles : price + ' each', 'stock-discount'));
        const accessory = {
            'Washer & Dryer Set': 'Free washer hoses and dryer cord. Vent duct excluded.',
            Washer: 'Free washer hoses.',
            Dryer: 'Free dryer cord. Vent duct excluded.',
            'Electric Range': 'Free range cord.'
        }[type];
        if (accessory) details.append(element('small', accessory));
        details.append(element('small', 'Free basic installation with local delivery. Delivery fees apply.'));
    } else if (Number.isFinite(mapPrice) && mapPrice > 0) {
        details.append(element('div', 'Reference price (MAP) ' + dollars.format(mapPrice), 'reference-price'));
    }
    if (isOpenBox) {
        details.append(element('div', 'Open-box · 40% off or more', 'stock-discount'));
    }
    if (!inCategory || priced) {
        const warranty = brand === 'GE' ? '1-year GE factory warranty' :
            brand === 'LG' ? (priced ? '3-year warranty' : '1-year limited store warranty') :
            brand === 'Whirlpool' && condition === 'Brand New' ? (isSet ? 'Factory warranty on both machines' : 'Factory warranty') : '';
        if (warranty) details.append(element('div', warranty, 'stock-coverage'));
    }

    const views = isSet
        ? item.components.map(part => ({model:part.model, url:part.photos?.[0] || part.imageUrl, fallback:part.imageUrl}))
        : (item.photos || []).map((url,index) => ({model,url,fallback:index === 0 ? imageUrl : null}));
    if (priced && views.some(view => view.url)) {
        const gallery = element('div', '', 'model-preview stock-gallery');
        const note = element('small', 'Reference photos from Lowe’s. Tap to enlarge.');
        for (const [index, view] of views.entries()) {
            if (!view.url) continue;
            const preview = element('a', '', 'stock-view');
            preview.href = view.url.split('?')[0];
            preview.target = '_blank';
            preview.rel = 'noopener noreferrer';
            const photo = new Image(144,144);
            photo.alt = view.model + ' · ' + (isSet ? item.components[index].type : 'View ' + (index + 1));
            photo.loading = 'lazy';
            photo.referrerPolicy = 'no-referrer';
            photo.addEventListener('error', () => {
                if (view.fallback && photo.src !== view.fallback) {
                    preview.href = view.fallback;
                    photo.src = view.fallback;
                    return;
                }
                preview.remove();
                if (!gallery.childElementCount) {
                    gallery.remove();
                    note.remove();
                }
            });
            preview.append(photo);
            gallery.append(preview);
            photo.src = view.url;
        }
        row.append(gallery);
        details.append(note);
    } else {
        const official = element('a', isSet ? 'View dryer photos' : 'View manufacturer photos', 'stock-official');
        if (productUrl) {
            official.href = productUrl;
            official.target = '_blank';
            official.rel = 'noopener noreferrer';
            official.hidden = Boolean(imageUrl);
            details.append(official);
        }
        if (imageUrl) {
            const preview = element('a', '', 'model-preview');
            preview.href = imageUrl;
            preview.target = '_blank';
            preview.rel = 'noopener noreferrer';
            preview.setAttribute('aria-label', 'Open manufacturer image for ' + model);
            const photo = new Image(112,112);
            photo.alt = model + ' manufacturer photo';
            photo.loading = 'lazy';
            photo.referrerPolicy = 'no-referrer';
            const note = element('small', isSet ? 'Manufacturer photo of dryer only.' :
                isOpenBox ? 'Stock photo. Actual condition may vary.' : 'Manufacturer photo.');
            photo.addEventListener('error', () => {
                preview.remove();
                note.remove();
                official.hidden = false;
            }, {once:true});
            preview.append(photo);
            row.append(preview);
            details.append(note);
            photo.src = imageUrl;
        }
    }
    const link = element('a', priced ? 'Text to confirm availability' : isSet ? 'Text for the set price & photos' : 'Text for price & actual photos', 'stock-quote');
    link.href = document.documentElement.lang === 'es' ? sms('¡Hola! ¿Me pueden confirmar el precio y la disponibilidad de '+models+' en Fayetteville y enviar fotos reales?') : sms('Hi! Can you confirm the price and availability of ' +
        (isSet ? 'the brand-new washer and dryer set ' : '') + models + ' in Fayetteville and send photos of the actual unit' + (isSet ? 's' : '') + '?');
    if (!isSet) {
        const fit = element('div', '', 'sf-badge');
        fit.dataset.fitModel = model;
        details.append(fit);
    }
    details.append(link);
    row.append(details);
    return row;
}

async function search() {
    const request = ++searchRequest;
    list.replaceChildren();
    list.scrollTop = 0;
    const value = input.value.trim();
    const query = modelQuery(value);
    status.textContent = '';
    if (!value) return;
    if (query.length < 2) {
        status.textContent = 'Enter at least two letters or numbers.';
        return;
    }
    status.textContent = 'Checking inventory…';
    let data;
    try {
        data = await loadStock();
    } catch {
        if (request !== searchRequest) return;
        status.textContent = 'Inventory unavailable. Please contact the store.';
    }
    if (request !== searchRequest) return;
    const items = data ? findItems(data.models,query) : [];
    if (data) {
        const date = data.date ? ' on ' + data.date : '';
        status.textContent = items.length
            ? items.length + (items.length === 1 ? ' listing' : ' listings') + ' in stock' + date + '. Confirm before visiting.'
            : 'No match on the inventory list' + date + '. Ask about new arrivals.';
    }
    if (items.length) {
        list.replaceChildren(...items.map(item => itemRow(item,false)));
        document.dispatchEvent(new Event('fit:stock'));
    } else {
        const row = element('li','');
        const link = element('a', 'Text us about ' + value);
        link.href = document.documentElement.lang === 'es' ? sms('¡Hola! ¿Tienen '+value+' en Fayetteville? ¿Cuánto cuesta?') : sms('Hi! Can you confirm availability and pricing for ' + value + ' in Fayetteville?');
        row.append(link);
        list.append(row);
    }
}

function showEmpty(message,action) {
    empty.hidden = false;
    empty.querySelector('p').textContent = message;
    const button = empty.querySelector('button');
    button.hidden = !action;
    button.textContent = action || '';
    const link = empty.querySelector('a');
    link.textContent = 'Text us about availability';
    const query = refine.value.trim();
    const type = laundryType === 'all' ? heading.textContent : laundryType;
    link.href = document.documentElement.lang === 'es' ? sms('¡Hola! ¿Qué modelos de '+heading.textContent.toLowerCase()+' tienen disponibles en Fayetteville?'+(query?' Busco '+query+'.':'')) : sms('Hi! What ' + type.toLowerCase() + ' models are available in Fayetteville?' +
        (query ? ' I’m looking for ' + query + '.' : ''));
}

async function browseCategory() {
    const request = ++categoryRequest;
    const query = modelQuery(refine.value);
    results.replaceChildren();
    empty.hidden = true;
    scrollArea.scrollTop = 0;
    summary.textContent = 'Checking inventory…';
    let data;
    try {
        data = await loadStock();
    } catch {
        if (request !== categoryRequest) return;
        summary.textContent = 'Inventory unavailable';
        dialog.classList.add('is-unlisted');
        showEmpty('We couldn’t load the inventory list.', 'Try again');
        return;
    }
    if (!dialog.open || request !== categoryRequest) return;
    const items = categoryItems(data.models,query);
    const options = items.some(item=>item.pair);
    if (currentType === 'Brand New') {
        summary.textContent = 'Brand new · Confirm availability before visiting.';
    }
    dialog.classList.toggle('is-unlisted', !items.length && !query && laundryType === 'all' && conditionFilter.value === 'all');
    const units = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const count = items.length + (items.length === 1 ? ' listing' : ' listings') +
        (units > items.length ? ' · ' + units + ' units' : '');
    if (currentType !== 'Brand New') summary.textContent = count + (data.date ? ' · Updated ' + data.date : '');
    if (options) summary.textContent = document.documentElement.lang==='es'
        ? 'Algunas combinaciones comparten equipos. Confirma disponibilidad.'
        : 'Some sets share a machine. Confirm availability before visiting.';
    if (!items.length) {
        showEmpty(query ? 'No matching models in this category.' :
            'No models in this category on the latest list. Ask us about new arrivals.', query ? 'Clear search' : '');
        return;
    }
    results.replaceChildren(...items.map(item => item.pair ? pairRow(item) : itemRow(item,true)));
    document.dispatchEvent(new Event('fit:stock'));
}

function selectLaundryType(type) {
    laundryType = type;
    const allowMixed = currentType === 'Laundry' && ['all',setType].includes(type);
    conditionFilter.querySelector('[value="mixed"]').hidden = !allowMixed;
    if (!allowMixed && conditionFilter.value==='mixed') conditionFilter.value='all';
    for (const button of filters.querySelectorAll('button')) {
        button.setAttribute('aria-pressed',String(button.dataset.type === type));
    }
}

for (const card of document.querySelectorAll('[data-stock-type]')) {
    card.addEventListener('click', event => {
        if (event.target.closest('a')) return;
        card.querySelector('.browse-stock').focus({preventScroll:true});
        dialog.classList.remove('is-unlisted');
        currentType = card.dataset.stockType;
        dialog.dataset.category = currentType;
        footer.textContent = currentType === 'Brand New'
            ? 'Prices shown are for new appliances. Open-box promotions do not apply.'
            : defaultFooter;
        heading.textContent = card.querySelector('h3').textContent;
        refine.value = '';
        conditionFilter.value = 'all';
        conditionFilter.hidden = !['Laundry','Refrigerator','Electric Range'].includes(currentType);
        filters.hidden = currentType !== 'Laundry';
        selectLaundryType('all');
        dialog.showModal();
        close.focus({preventScroll:true});
        browseCategory();
    });
}
conditionFilter.addEventListener('change',browseCategory);
filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    selectLaundryType(button.dataset.type);
    browseCategory();
});
refine.addEventListener('input',browseCategory);
empty.querySelector('button').addEventListener('click', () => {
    if (inventory) refine.value = '';
    dialog.classList.remove('is-unlisted');
    refine.focus();
    browseCategory();
});
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
    if (dialog.open) return;
    ++categoryRequest;
    results.replaceChildren();
});
form.addEventListener('submit', event => {
    event.preventDefault();
    search();
});
input.addEventListener('input', search);

initFit(loadStock);
