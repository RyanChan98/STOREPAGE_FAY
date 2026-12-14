import {axes,options,inches} from './engine.js';
import {t,label,choices,extra} from './labels.js';

export const escape=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const button=(k,title=label(k))=>'<button type="button" data-fit="'+k+'">'+escape(title)+'</button>';
export const modes=['size','replace','path'];
export const pathFields=['door','high','hall','narrow','turns'];
export const fields=type=>[...axes,...(extra[type]||[]),'budget','brand'];
export const numeric=n=>Number.isFinite(n)?Number(n.toFixed(4))+'″':'—';
const choice=k=>k==='no'?'No':label(k);
const dimensions=s=>axes.map(k=>numeric(s?.[k])).join(' × ');
export function field(k,value='',list=choices[k],title=label(k)){
    const name='name="'+k+'"';
    const control=list?'<select '+name+'>'+list.map(v=>'<option value="'+escape(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+escape(choice(v))+'</option>').join('')+'</select>':
        '<input '+name+' maxlength="32" autocomplete="off" value="'+escape(value)+'" placeholder="'+(k==='model'?'GFE28GYNFS':k==='budget'?'$':'35 3/4')+'">';
    return '<label>'+escape(title)+control+'</label>';
}
export function clean(names,source){
    const out={};
    for(const k of names){
        const v=source[k];
        if(v==null||v==='') continue;
        if(choices[k]){
            if(choices[k].includes(v)) out[k]=v;
        }else{
            const n=k==='budget'&&/^\d+(\.\d{1,2})?$/.test(v)?Number(v):inches(v);
            if(n==null||n>1000000||(!n&&!['wall','vent'].includes(k))) throw Error(k);
            out[k]=n;
        }
    }
    return out;
}
export function facts(s){
    if(s?.verification_status!=='verified') return label('verify');
    return [dimensions(s),s.capacity?s.capacity+' ft³':'',...options.filter(k=>s[k]).map(k=>label(k)+' · '+choice(s[k])),
        s.compatible_stacking_kit,s.electrical_requirements].filter(Boolean).map(escape).join(' · ');
}
export function explanation(s,r){
    const lines=[facts(s)];
    if(s?.verification_status==='verified'){
        lines.push(t('Required space','Espacio requerido')+' · '+dimensions(r.req));
        if(Object.keys(r.left).length) lines.push(t('Remaining','Sobra')+' · '+Object.entries(r.left).map(([k,n])=>label(k)+' '+numeric(n)).join(', '));
        for(const [group,msg] of [[r.fail,t('Does not meet','No cumple')],[r.unknown,t('Unverified','Sin verificar')],[r.missing,t('Not provided','Sin indicar')]]){
            if(group?.length) lines.push(msg+' · '+group.map(label).join(', '));
        }
        if(r.status==='fits') lines.push(t('Required space is within your limits.','El espacio requerido está dentro de tus límites.'));
    }
    for(const [url,title] of [[s?.source_url,t('Manufacturer specifications','Especificaciones del fabricante')],[s?.installation_url,t('Installation instructions','Instrucciones de instalación')]]){
        if(url?.startsWith('https://')) lines.push('<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+title+' ↗</a>');
    }
    return lines.join('<br>');
}
export function measurements(type,names,values,locked){
    const opening=[t('Opening width','Ancho del hueco'),t('Opening height','Altura del hueco'),t('Installation depth','Fondo de instalación')];
    const summary=Object.entries(values).filter(([,v])=>v!=null).map(([k,v])=>label(k)+' '+(choices[k]?choice(v):k==='budget'?'$'+v:numeric(v))).join(' · ');
    const controls=names.map(k=>{
        const name=['Dishwasher','Range'].includes(type)&&axes.includes(k)?opening[axes.indexOf(k)]:label(k);
        return field(k,values[k],choices[k]?['',...choices[k]]:null,name);
    }).join('');
    return '<p>'+t('Inches · Width × height × depth. Use decimals or fractions.','Pulgadas · Ancho × alto × fondo. Usa decimales o fracciones.')+'</p>'+
        (locked?'<p class="sf-lock">✓ '+t('Locked','Fijado')+' · '+escape(summary)+'</p>':'')+
        '<div class="sf-grid">'+controls+'</div><div class="sf-tools">'+(names===pathFields?'':locked?button('edit')+button('unlock'):button('lock'))+button('clear')+'</div>';
}
export function card({model,spec:s,result:r,salePrice,brand},p,old){
    const price=salePrice>0?'$'+Number(salePrice)+(p.budget&&salePrice>p.budget?' · '+t('Over budget','Supera el presupuesto'):''):t('Confirm price','Consultar precio');
    const sms=encodeURIComponent(t('Please confirm price and fit for ','Confirmen precio y medidas de ')+model);
    const status=!Object.keys(p).length&&!old?t('Compare dimensions','Comparar medidas'):label(r.status);
    return '<article data-status="'+r.status+'"><strong>'+escape([['GE','LG'].includes(brand)?brand:'',model].join(' '))+'</strong> <b>'+status+'</b><p>'+
        (old?escape(old.model_number)+' · '+facts(old)+'<br>→ ':'')+facts(s)+'</p><details><summary>'+t('Why this result?','¿Por qué este resultado?')+'</summary>'+explanation(s,r)+'</details>'+
        '<div class="sf-tools"><a href="sms:+19102246282?body='+sms+'">'+price+'</a><button type="button" data-path="'+escape(model)+'">'+label('path')+'</button></div></article>';
}
export function pathResult(s,status){
    return '<article><strong>'+label(status)+'</strong><p>'+facts(s)+'</p>'+
        (s?.verification_status==='verified'?'<p>'+t('Depth without handles / doors','Fondo sin manijas / puertas')+' · '+numeric(s.depth_without_handles)+' / '+numeric(s.depth_without_doors)+'</p>':'')+
        '<p>'+t('Straight, upright passage only. The delivery team must confirm turns, stairs, tilting and any removal.','Solo paso recto y vertical. El equipo debe confirmar giros, escaleras, inclinación y desmontaje.')+'</p></article>';
}
