const encoder=new TextEncoder();
function encode(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
function decode(text){
 if(!/^[\w-]+$/.test(text))throw Error('Invalid message');
 return Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
}
export function newSecret(){return encode(crypto.getRandomValues(new Uint8Array(32)))}
export async function channel(secret){
 const raw=decode(secret);
 if(raw.length!==32||encode(raw)!==secret)throw Error('Invalid link');
 const ref=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
 const alg=(iv,kind)=>({name:'AES-GCM',iv,additionalData:encoder.encode('a4l-v1/'+kind+'/'+ref)});
 return {ref,
 async pack(kind,object){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const cipher=await crypto.subtle.encrypt(alg(iv,kind),key,encoder.encode(JSON.stringify(object)));
   return encode([...iv,...new Uint8Array(cipher)]);
 },
 async unpack(kind,box){
   const bytes=decode(box);
   const plain=await crypto.subtle.decrypt(alg(bytes.slice(0,12),kind),key,bytes.slice(12));
   return JSON.parse(new TextDecoder().decode(plain));
 }};
}
