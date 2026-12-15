import {axes,options,inches,rollingClearance} from './engine.js';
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
    const variant=s.alternates? t('Published dimensions vary. Check this unit.','Las medidas publicadas varían. Verifica esta unidad.'):'';
    const bucket=s.bucket_dimensions?t('Separate bucket','Recipiente aparte')+' '+s.bucket_dimensions.map(numeric).join(' × ')+t(' · Check refrigerator compatibility',' · Verifica la compatibilidad del refrigerador'):'';
    const hoses=s.requires_elbows?t('Check hose clearance','Verifica el espacio de las mangueras'):'';
    return [dimensions(s),variant,bucket,hoses,s.capacity?s.capacity+' ft³':'',...options.filter(k=>s[k]).map(k=>label(k)+' · '+choice(s[k])),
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
    if(r.profile){
        const {body,front,underCabinet,covered}=r.profile;
        lines.push(t('Rear case','Cuerpo trasero')+' '+numeric(body)+' + '+t('top clearance','espacio superior')+' '+numeric(s.top_clearance)+' = '+numeric(underCabinet));
        lines.push(t('Front height','Altura frontal')+' '+numeric(front)+' · '+t('If the cabinet covers the hinges','Si el gabinete cubre las bisagras')+' '+numeric(covered));
    }
    if(s?.alternates){
        const variants=Object.entries(s.alternates).map(([k,v])=>{
            const field={height:t('Height','Altura'),depth:t('Depth','Fondo'),depth_without_doors:t('Without doors','Sin puertas'),depth_without_handles:t('Without handles','Sin manijas')}[k];
            return field+' '+numeric(s[k])+' / '+numeric(v);
        });
        lines.push(variants.join(' · '));
    }
    if(s?.requires_elbows){
        lines.push(t('Zero rear clearance requires 90° elbow hoses. Allow service access and closet ventilation.','Se requieren mangueras con codo de 90° para dejar cero espacio atrás. Deja acceso para servicio y ventilación.'));
        lines.push(label('level')+' · '+numeric(s.height)+' – '+numeric(s.level_height));
        if(s.stacked_height) lines.push(t('Stacked minimum with legs retracted','Altura mínima apilada con patas retraídas')+' · '+numeric(s.stacked_height));
    }
    if(s?.vent_clearance!=null) lines.push(t('Rear vent clearance','Espacio para ducto trasero')+' · '+numeric(s.vent_clearance));
    for(const [url,title] of [[s?.alternate_url,t('Product page','Página del producto')],[s?.source_url,t('Manufacturer specifications','Especificaciones del fabricante')],[s?.installation_url,t('Installation instructions','Instrucciones de instalación')]]){
        if(url?.startsWith('https://')) lines.push('<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+title+' ↗</a>');
    }
    return lines.join('<br>');
}
export function measurements(type,names,values,locked,quick=false,options=''){
    const opening=[t('Opening width','Ancho del hueco'),t('Opening height','Altura del hueco'),t('Installation depth','Fondo de instalación')];
    const summary=Object.entries(values).filter(([,v])=>v!=null).map(([k,v])=>label(k)+' '+(choices[k]?choice(v):k==='budget'?'$'+v:numeric(v))).join(' · ');
    const controls=names.filter(k=>!quick||!['width','height'].includes(k)).map(k=>{
        const name=['Dishwasher','Range'].includes(type)&&axes.includes(k)?opening[axes.indexOf(k)]:label(k);
        return field(k,values[k],choices[k]?['',...choices[k]]:null,name);
    }).join('');
    if(quick){
        return (locked?'<p class="sf-lock">✓ '+t('Locked','Fijado')+' · '+escape(summary)+'</p>':'')+
            '<div class="sf-tools sf-actions">'+(locked?button('edit')+button('unlock'):button('lock'))+button('clear')+'</div>'+
            options+'<div class="sf-grid">'+controls+'</div></details>';
    }
    return '<p>'+t('Inches · Width × height × depth. Use decimals or fractions.','Pulgadas · Ancho × alto × fondo. Usa decimales o fracciones.')+'</p>'+
        (locked?'<p class="sf-lock">✓ '+t('Locked','Fijado')+' · '+escape(summary)+'</p>':'')+
        '<div class="sf-grid">'+controls+'</div><div class="sf-tools">'+(names===pathFields?'':locked?button('edit')+button('unlock'):button('lock'))+button('clear')+'</div>';
}
function comparison(old,s){
    if(s?.verification_status!=='verified') return '';
    const diff=(n,unit)=>(n>0?'+':'')+Number(n.toFixed(4))+unit;
    const delta=axes.map(k=>diff(s[k]-old[k],'″')).join(' × ');
    const capacity=old.capacity&&s.capacity?' · '+diff(s.capacity-old.capacity,' ft³'):'';
    return '<p>'+t('Change in W × H × D','Cambio en ancho × alto × fondo')+' · '+delta+capacity+'</p>';
}
export function card({model,spec:s,result:r,salePrice,brand},p,old){
    const price=salePrice>0?'$'+Number(salePrice)+(p.budget&&salePrice>p.budget?' · '+t('Over budget','Supera el presupuesto'):''):t('Confirm price','Consultar precio');
    const sms=encodeURIComponent(t('Please confirm price and fit for ','Confirmen precio y medidas de ')+model);
    const measured=['width','height'].filter(k=>p[k]!=null);
    const simple=!old && measured.length && p.depth==null && r.status==='partial';
    const checkFront=r.profile?.conditional && r.status!=='no';
    const tight=simple && measured.some(k=>r.left[k]<0.5);
    const fitText=measured.length===2?t('Width & height fit','Ancho y altura compatibles'):
        p.width!=null?t('Width fits','Ancho compatible'):t('Height fits','Altura compatible');
    const status=checkFront?t('Check front hinge clearance','Verifica el espacio de las bisagras'):simple?(tight?t('Tight fit · Check clearance','Ajuste justo · Verifica el espacio'):fitText):
        !Object.keys(p).length&&!old?t('Compare dimensions','Comparar medidas'):label(r.status);
    const hingeNote=checkFront?'<br>'+t('Front','Frente')+' '+numeric(r.profile.front)+' · '+t('Rear case','Cuerpo trasero')+' '+numeric(r.profile.body)+
        '<br>'+t('Confirm the hinges sit in front of the cabinet.','Confirma que las bisagras queden delante del gabinete.'):'';
    const rearSpace=checkFront?t('Above rear case','Sobre el cuerpo trasero')+' '+numeric(p.height-r.profile.body)+
        ' · '+t('Required','Requerido')+' '+numeric(s.top_clearance):'';
    const sizeLine=simple?t('Space needed','Espacio necesario')+' · '+
        measured.map(k=>numeric(r.req[k])).join(' × ')+'<br>'+
        measured.map(k=>k==='height'&&checkFront?rearSpace:(k==='width'?t('Extra width','Ancho extra'):t('Extra height','Altura extra'))+' '+numeric(r.left[k])).join(' · '):facts(s);
    return '<article data-status="'+r.status+'"><strong>'+escape([['GE','LG'].includes(brand)?brand:'',model].join(' '))+'</strong> <b>'+status+'</b><p>'+
        (old?escape(old.model_number)+' · '+facts(old)+'<br>→ ':'')+sizeLine+hingeNote+'</p>'+(old?comparison(old,s):'')+'<details><summary>'+t('Why this result?','¿Por qué este resultado?')+'</summary>'+explanation(s,r)+'</details>'+
        '<div class="sf-tools"><a href="sms:+19102246282?body='+sms+'">'+price+'</a><button type="button" data-path="'+escape(model)+'">'+label('path')+'</button></div></article>';
}
export function pathResult(s,status,p){
    const rolling=s?.appliance_category==='Refrigerator'&&s.verification_status==='verified';
    let clearance='';
    if(rolling && status==='straight'){
        const {sideways,remaining,tight}=rollingClearance(s,p);
        const direction=sideways?t('Sideways','De lado'):t('Straight ahead','De frente');
        const note=tight?t('Tight fit. Recheck the narrowest point.','Paso justo. Vuelve a medir el punto más estrecho.'):'';
        clearance='<p>'+direction+' · '+t('Total width left','Ancho libre total')+' '+numeric(remaining)+'</p>'+
            (note?'<p><b>'+note+'</b></p>':'');
    }
    return '<article><strong>'+label(status)+'</strong>'+clearance+'<p>'+facts(s)+'</p>'+
        (rolling?'<p>'+t('Upright height','Altura vertical')+' · '+numeric(Math.max(s.height,s.height_to_top_of_hinge??s.height))+
            t(' including the highest point. Measure the clear opening at the threshold.',' incluido el punto más alto. Mide el paso libre desde el umbral.')+'</p>':'')+
        (s?.verification_status==='verified'?'<p>'+t('Depth without handles / doors','Fondo sin manijas / puertas')+' · '+numeric(s.depth_without_handles)+' / '+numeric(s.depth_without_doors)+'</p>':'')+
        '<p>'+t('Straight, upright passage only. The delivery team must confirm turns, stairs, tilting and any removal.','Solo paso recto y vertical. El equipo debe confirmar giros, escaleras, inclinación y desmontaje.')+'</p></article>';
}
