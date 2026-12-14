import {category,key,listings,match,rank,delivery} from './engine.js';
import {label,t,types,choices} from './labels.js';
import {modes,pathFields,fields,field,clean,button,escape,facts,explanation,measurements,card,pathResult} from './views.js';

const storage='a4l.smartfit.v1';
const blank=()=>({active:0,profiles:[{name:t('My space','Mi espacio'),spaces:{}}]});
export function initFit(loadStock){
    const dialog=document.querySelector('#smart-fit'),stock=document.querySelector('#category-stock');
    dialog.querySelector('[data-fit=close]').setAttribute('aria-label',label('close'));
    const host=dialog.querySelector('.sf-content');
    const $=k=>host.querySelector('[name="'+k+'"]');
    const message=text=>{host.querySelector('.sf-message').textContent=text;};
    let db,items=[],date='',loading,mode='size',old=null,order='best',view='possible',focusModel='',shareURL='';
    let state=blank(),persistent=true,shared=null;
    try{
        const saved=JSON.parse(localStorage.getItem(storage));
        if(saved?.profiles?.[saved.active]?.spaces) state=saved;
    }catch{persistent=false;}
    const current=()=>state.profiles[state.active];
    let type=current().lastType||types[0];
    const space=()=>current().spaces[type]||{};
    const names=()=>mode==='path'?pathFields:fields(type);
    function persist(){
        if(shared) return;
        try{localStorage.setItem(storage,JSON.stringify(state));}catch{persistent=false;}
        badges();
    }
    function ensure(){
        if(!loading) loading=Promise.all([loadStock(),fetch(new URL('../../assets/specs.json',import.meta.url),{cache:'no-cache'}).then(r=>{
            if(!r.ok) throw Error();
            return r.json();
        })]).then(([data,catalog])=>{
            db=catalog;
            items=listings(data.models,db);
            date=data.date;
        }).catch(err=>{loading=null;throw err;});
        return loading;
    }
    function badges(){
        for(const el of document.querySelectorAll('[data-fit-model]')){
            const s=db?.[key(el.dataset.fitModel)];
            const saved=current().spaces[category(s?.appliance_category)];
            const r=match(s,saved?.locked?saved.values:{});
            el.innerHTML='<details><summary>'+escape(saved?.locked?label(r.status):t('Smart Fit · Dimensions','Smart Fit · Medidas'))+'</summary>'+explanation(s,r)+'</details>';
        }
    }
    document.addEventListener('fit:stock',()=>ensure().then(badges).catch(()=>{}));
    function draft(){
        const p=clean(names(),Object.fromEntries(new FormData(host.querySelector('form'))));
        if(mode==='path'||!space().locked) return p;
        const values={...space().values};
        delete values.brand;delete values.budget;
        return {...values,...p};
    }
    function draw(){
        const path=mode==='path',locked=space().locked&&!path;
        const values=path?current().path||{}:space().values||{};
        const pathList=items.filter(i=>category(i.type)===type).map(i=>i.model);
        const profiles=state.profiles.map((p,i)=>'<option value="'+i+'" '+(state.active===i?'selected':'')+'>'+escape(p.name)+'</option>').join('');
        host.innerHTML='<nav>'+modes.map(k=>'<button type="button" data-fit="'+k+'" aria-pressed="'+(mode===k)+'">'+label(k)+'</button>').join('')+'</nav>'+
            (!persistent?'<p>'+t('Storage unavailable. Changes last only this visit.','Sin almacenamiento. Los cambios duran solo esta visita.')+'</p>':'')+
            (shared?'<p>'+t('Shared preview · saved spaces unchanged','Vista compartida · espacios guardados sin cambios')+'</p>':
            '<div class="sf-tools"><label>'+label('profile')+'<select name="profile">'+profiles+'</select></label>'+button('save')+button('rename')+(state.profiles.length>1?button('remove'):'')+'</div>')+
            (mode==='replace'?'<p>'+t('The old body size is not the installation opening. Measure your space separately.','El tamaño anterior no equivale al hueco de instalación. Mide el espacio por separado.')+'</p><div class="sf-tools">'+field('model',old?.model_number)+button('lookup')+'</div><div id="sf-old">'+(old?facts(old):'')+'</div>':'')+
            '<form><div class="sf-grid">'+field('type',type)+(path?field('pathModel',focusModel,pathList):field('sort',order)+field('view',view))+'</div>'+
            measurements(type,names(),values,locked)+'</form><p class="sf-message" role="alert"></p><div class="sf-count" role="status"></div><div class="sf-share"></div><section class="sf-results"></section>';
        if(!path && !items.some(i=>category(i.type)===type&&i.salePrice>0)){
            $('sort').querySelector('[value="price"]').disabled=true;
            $('budget').disabled=true;
            $('budget').placeholder=t('Ask store','Consultar');
            const note=document.createElement('p');
            note.textContent=t('Ask the store for current prices. Budget and price sorting need store prices.','Consulta los precios en la tienda. El presupuesto y el orden por precio requieren precios de la tienda.');
            $('budget').closest('.sf-grid').after(note);
        }
        if(locked) for(const k of names().filter(k=>!['budget','brand'].includes(k))) $(k).disabled=true;
        render();
    }
    function render(){
        const out=host.querySelector('.sf-results'),count=host.querySelector('.sf-count'),links=host.querySelector('.sf-share');
        out.replaceChildren();links.replaceChildren();count.textContent='';message('');
        let p;
        try{p=draft();}catch{message(t('Check your measurements. Try 35.75 or 35 3/4.','Revisa las medidas. Prueba 35.75 o 35 3/4.'));return;}
        let models=items.filter(i=>category(i.type)===type);
        if(mode==='path'){
            const item=models.find(i=>i.model===$('pathModel').value);
            if(shared && focusModel && !models.some(i=>key(i.model)===key(focusModel))){
                out.textContent=t('Shared model unavailable. Choose another model.','Modelo compartido no disponible. Elige otro.');
                return;
            }
            out.innerHTML=pathResult(item?.spec,delivery(item?.spec,p));
            models=item?[item]:[];
        }else{
            if(mode==='replace'&&!old&&!Object.keys(p).length){
                links.innerHTML='<a href="sms:+19102246282">'+label('text')+'</a>';
                return;
            }
            const criteria={...p};
            if(old) for(const k of ['fuel_type','vent_type','style','water_connection']){
                if(!criteria[k]&&old[k]) criteria[k]=old[k];
            }

            models=models.filter(i=>!old||key(i.model)!==old.normalized_model_number).map(i=>({...i,result:match(i.spec,criteria)}));
            rank(models,p,order,old);
            models=models.filter(i=>view==='all'||(view==='pending'?i.result.status==='verify':i.result.status!=='no'));
            const possible=models.filter(i=>['fits','partial','tight'].includes(i.result.status)).length;
            count.textContent=possible+' '+label('possible')+' · '+models.length+' '+t('shown','visibles')+' · '+date;
            if(!Object.keys(p).length&&!old) count.textContent=t('Enter a measurement to check fit.','Ingresa una medida para comprobar el ajuste.')+' · '+date;
            if(!possible) out.innerHTML='<p>'+t('No confirmed candidates. Adjust measurements or review unverified models.','Sin candidatos confirmados. Ajusta las medidas o revisa modelos sin verificar.')+'</p><div class="sf-tools">'+button('edit')+button('pending',label('pending'))+'<a href="tel:9102246282">910-224-6282</a></div>';
            out.insertAdjacentHTML('beforeend',models.map(i=>card(i,p,old)).join(''));
            if(shared) for(const el of out.querySelectorAll('article')){
                if(shared.has(key(el.querySelector('[data-path]').dataset.path))) el.classList.add('sf-shared');
            }
        }
        if(!models.length) return;
        const url=new URL(location.pathname,location.origin);
        url.searchParams.set('lang',document.documentElement.lang);
        url.hash='fit='+encodeURIComponent(JSON.stringify({type,mode,p,order,view,old:old?.normalized_model_number,models:models.map(i=>key(i.model)).slice(0,8)}));
        shareURL=url.href;
        const body=encodeURIComponent(shareURL);
        links.innerHTML='<div class="sf-tools">'+button('copy')+'<a href="sms:+19102246282?body='+body+'">'+label('text')+'</a><a href="mailto:?body='+body+'">'+label('email')+'</a>'+(navigator.share?button('share'):'')+'</div>';
    }
    async function open(next,selection,model,prior){
        mode=next;
        if(types.includes(selection)) type=selection;
        if(next!=='replace') old=null;
        focusModel=model||'';
        if(!dialog.open) dialog.showModal();
        host.textContent=t('Loading…','Cargando…');
        try{await ensure();}catch{
            host.innerHTML='<p>'+t('Catalog unavailable','Catálogo no disponible')+' · <a href="tel:9102246282">910-224-6282</a></p>'+button(mode,t('Retry','Reintentar'));
            return;
        }
        const candidate=db[key(prior)];
        if(next==='replace'&&candidate?.verification_status==='verified'&&category(candidate.appliance_category)===type) old=candidate;
        if(model) focusModel=items.find(i=>key(i.model)===key(model))?.model||model;
        draw();dialog.scrollTop=0;
    }
    function lookup(){
        const model=$('model').value,s=db[key(model)];
        if(s?.verification_status!=='verified'){
            old=null;draw();$('model').value=model;
            const notice=host.querySelector('#sf-old');
            notice.textContent=t('Model unverified. Enter measurements below or ask the store to research it.','Modelo sin verificar. Ingresa las medidas o pide a la tienda que lo investigue.');
            if(/^[a-z0-9][a-z0-9 ._-]{3,29}$/i.test(model.trim()) && /[0-9]/.test(model)){
                const request=document.createElement('a');
                const text=t('Please look up appliance dimensions and replacement options for model ','Por favor, consulten medidas y opciones de reemplazo para el modelo ')+model.trim().toUpperCase();
                request.href='sms:+19102246282?body='+encodeURIComponent(text);
                request.textContent=t('Request model lookup','Solicitar consulta de modelo')+' · '+model.trim().toUpperCase();
                notice.append(document.createElement('br'),request);
            }
            return;
        }
        old=s;type=category(s.appliance_category);draw();
    }
    host.addEventListener('submit',e=>e.preventDefault());
    host.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.name==='model') lookup();});
    host.addEventListener('input',e=>{if(e.target.name==='model'){
            old=null;
            host.querySelector('#sf-old').replaceChildren();
            render();
        }else if(e.target.tagName==='INPUT') render();});
    host.addEventListener('change',e=>{
        const {name,value}=e.target;
        if(name==='profile'){state.active=Number(value);type=current().lastType||types[0];old=null;persist();draw();return;}
        if(name==='type'){type=value;if(order==='price'&&!items.some(i=>category(i.type)===type&&i.salePrice>0)) order='best';old=null;focusModel='';draw();return;}
        if(name==='sort') order=value;
        if(name==='view') view=value;
        if(name==='pathModel') focusModel=value;
        if(name==='model') return;
        if(!['view','sort','pathModel'].includes(name)){
            try{
                const values=draft();
                if(mode==='path') current().path=values;
                else current().spaces[type]={locked:space().locked,values};
                persist();
            }catch{render();return;}
        }
        if(e.target.tagName!=='INPUT') render();
    });
    document.addEventListener('click',async e=>{
        const el=e.target.closest('[data-fit],[data-path]');
        if(!el) return;
        const action=el.dataset.fit;
        if(el.dataset.path) return open('path',type,el.dataset.path);
        if(modes.includes(action)){
            const laundry=stock.querySelector('.laundry-filters [aria-pressed=true]')?.dataset.type;
            const selected=stock.open&&!dialog.open?(stock.dataset.category==='Laundry'&&types.includes(laundry)?laundry:category(stock.dataset.category)):type;
            return open(action,selected==='Laundry'?'Washer':selected);
        }
        if(action==='close') return dialog.close();
        if(action==='lookup') return lookup();
        if(action==='pending'){view='pending';$('view').value=view;return render();}
        if(action==='copy'){
            try{await navigator.clipboard.writeText(shareURL);message(t('Link copied','Enlace copiado'));}
            catch{prompt(label('copy'),shareURL);}
            return;
        }
        if(action==='share'){
            try{await navigator.share({url:shareURL});}catch(err){if(err.name!=='AbortError') message(label('copy'));}
            return;
        }
        if(action==='lock'){
            let values;
            try{values=draft();}catch{return render();}
            if(!fields(type).some(k=>k!=='budget'&&Number.isFinite(values[k]))) return message(t('Enter at least one measurement.','Ingresa al menos una medida.'));
            current().spaces[type]={locked:true,values};
            current().lastType=type;
        }
        if(['unlock','edit'].includes(action)){
            current().spaces[type]={values:space().values};
            if(view==='pending') view='possible';
        }
        if(action==='clear'){
            if(mode==='path') delete current().path;
            else delete current().spaces[type];
        }
        if(['save','rename'].includes(action)){
            const name=prompt(label(action),action==='rename'?current().name:'')?.trim().slice(0,45);
            if(!name) return;
            if(action==='save') state.active=state.profiles.push({...structuredClone(current()),name})-1;
            else current().name=name;
        }
        if(action==='remove'){
            if(!confirm(label('remove')+' '+current().name+'?')) return;
            state.profiles.splice(state.active,1);state.active=0;
        }
        persist();draw();
        if(action==='edit') $('width').focus();
    });
    const menu=modes.map(k=>button(k)).join('');
    document.querySelector('#sf-home').innerHTML='<strong>Smart Fit</strong><a href="#shop-by-category">'+label('browse')+'</a>'+menu;
    document.querySelector('#sf-stock').innerHTML=menu;
    if(location.hash.startsWith('#fit=')){
        try{
            const params=JSON.parse(decodeURIComponent(location.hash.slice(5)));
            if(!types.includes(params.type)||!modes.includes(params.mode)) return;
            const values=clean(params.mode==='path'?pathFields:fields(params.type),params.p);
            const previous=state;
            state=blank();
            shared=new Set(Array.isArray(params.models)?params.models:[]);
            if(params.mode==='path') current().path=values;
            else current().spaces[params.type]={values,locked:Object.keys(values).length>0};
            if(choices.sort.includes(params.order)) order=params.order;
            if(choices.view.includes(params.view)) view=params.view;
            dialog.addEventListener('close',()=>{
                state=previous;shared=null;old=null;type=current().lastType||types[0];view='possible';order='best';
                history.replaceState(null,'',location.pathname+location.search);badges();
            },{once:true});
            open(params.mode,params.type,params.models?.[0],params.old);
        }catch{/* Ignore malformed fragments without importing them into saved spaces. */}
    }
}
