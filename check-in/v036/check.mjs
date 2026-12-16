import {channel} from '../channel.mjs';
const $=s=>document.querySelector(s);
import {todayET,validRequest} from './delivery.mjs';
const form=$('form');
let session, deadline, idle, expiry, pending, closed=false, sending=false;
const api='https://tmgciwdzqlitbovugoml.supabase.co/rest/v1/rpc/a4l_mobile';
const apikey='sb_publishable_dJ7odXiTJQWYnObLKDVzvw_L10PawDL';
async function rpc(op,box=null){
 const r=await fetch(api,{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({op,ref:session.ref,box}),cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error();
 return r.json();
}
function finish(title,message){
 closed=true;session=pending=null;clearTimeout(idle);clearTimeout(expiry);
 form.reset();form.remove();$('#quote').replaceChildren();
 $('#checkout').hidden=$('#entry').hidden=true;
 $('#title').textContent=title;$('#message').textContent=message;$('#done').hidden=false;scrollTo(0,0);
}
function clear(){finish('Session cleared','Ask your sales associate for a new link if needed.')}
function resetIdle(){if(!closed){clearTimeout(idle);idle=setTimeout(clear,120000)}}
function row(label,cents){
 const r=document.createElement('div'),n=document.createElement('span'),v=document.createElement('b');
 r.className='row';n.textContent=label;v.textContent=(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
 r.append(n,v);$('#quote').append(r);
}
async function open(){
 const secret=location.hash.slice(1);
 if(!secret)return;
 history.replaceState(null,'',location.pathname);
 $('#note').textContent='Checking your quote…';
 try{
  session=await channel(secret);
  const r=await rpc('open');
  if(!r)return finish('Link unavailable','This link may have expired or already received a reply. Check with the sales desk.');
  const q=await session.unpack('quote',r.quote);
  if(closed)return;
  deadline=Math.min(Date.parse(r.deadline),q.expires);
  if(!Number.isFinite(deadline)||deadline<=Date.now())return clear();
  expiry=setTimeout(clear,deadline-Date.now());resetIdle();
  for(const i of q.items)row(i.brand+' '+i.model,i.price_cents);
  if(q.delivery){row('Delivery',q.fees.delivery);row('Installation',q.fees.installation);row('Haul-away',q.fees.haul_away)}
  else row('Showroom pickup',0);
  row('Before tax',q.total);
  $('#policy').textContent=q.policy;
  $('#expiry').textContent=q.ref+' · Complete by '+new Date(deadline).toLocaleTimeString();
  $('fieldset').hidden=$('fieldset').disabled=!q.delivery;
  if(q.delivery&&q.requestDelivery===true){
   $('#delivery-request').hidden=false;
   form.elements.deliveryDay.min=todayET();
   form.elements.deliveryDay.disabled=form.elements.deliveryTime.disabled=false;
  }
  $('#entry').hidden=true;$('#checkout').hidden=false;
 }catch{finish('Unable to open quote','Check your connection and ask staff to confirm your link. Do not enter personal details.')}
}
$('#sample').onclick=()=>{
 const sample={name:'Alex Sample',phone:'9105550142',email:'alex@example.com',street:'123 Example Lane',city:'Fayetteville',region:'NC',zip:'28303',access:'Ground floor'};
 for(const [k,v] of Object.entries(sample))if(!form.elements[k].matches(':disabled'))form.elements[k].value=v;
 resetIdle();
};
$('#exit').onclick=clear;
form.addEventListener('input',resetIdle);
form.onsubmit=async e=>{
 e.preventDefault();
 if(closed||sending)return;
 if(Date.now()>=deadline)return clear();
 const error=$('#error');error.textContent='';
 sending=true;
 try{
  if(!pending){
   const d=Object.fromEntries(new FormData(form));
   for(const k of Object.keys(d))d[k]=d[k].trim();
   if(d.name.length<2||d.name.toLowerCase()!==d.signature.toLowerCase()||d.phone.replace(/\D/g,'').length!==10||
       ('street'in d&&(d.street.length<2||d.city.length<2))||d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){
    error.textContent='Check the full name, matching signature, 10-digit phone number and address.';return;
   }
   if(!$('#delivery-request').hidden&&!validRequest(d.deliveryDay,d.deliveryTime)){
    error.textContent='Choose a future Eastern date and time outside the daylight saving clock change.';return;
   }
   d.agree=d.agree==='on';d.requestId=crypto.randomUUID();
   for(const el of form.elements)if(el.id!=='exit')el.disabled=true;
   const box=await session.pack('reply',d);
   if(closed)return;
   pending=box;
  }
  $('#submit').disabled=true;
  const r=await rpc('reply',pending);
  if(closed)return;
  if(r?.ok)finish('Reply sent','Your details were cleared from this screen. Ask the associate to confirm receipt. No payment was taken.');
  else finish('Link closed','Check with your sales associate before trying again.');
 }catch{
  if(closed)return;
  if(!pending)return clear();
  error.textContent='Receipt not confirmed. Retry this same reply or ask the sales desk.';
  $('#submit').disabled=false;$('#submit').textContent='Retry encrypted reply';
 }finally{sending=false}
};
window.addEventListener('pagehide',clear);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)clear()});
open();
