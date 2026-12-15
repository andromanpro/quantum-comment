import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
export const original='Первый!';
export const modified='Первый?';
export const utf8=new TextEncoder();
export const unpack=b64=>Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));
export const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(' ');
export function verify(bytes,seal,key){
  return ml_dsa65.verify(unpack(seal),bytes,unpack(key));
}
export function download(name,value){
  const a=document.createElement('a');
  const obj=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
  a.href=obj;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(obj),3000);
}
