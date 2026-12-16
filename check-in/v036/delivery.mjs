// Match ERP wall time regardless of the phone's time zone.
const eastern=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
export const todayET=(now=Date.now())=>eastern.format(now).slice(0,10);
export function validRequest(day,time,now=Date.now()){
 if(typeof day!=='string'||typeof time!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return false;
 const utc=Date.parse(day+'T'+time+':00Z');
 if(!Number.isFinite(utc))return false;
 // Reject both nonexistent and ambiguous wall times during DST transitions.
 const hits=[4,5].map(h=>utc+h*3600000).filter(t=>eastern.format(t)===day+' '+time);
 return hits.length===1&&hits[0]>now;
}
