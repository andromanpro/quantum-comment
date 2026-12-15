import {verify,unpack,download,hex} from './crypto.js';
import { sha256 } from '@noble/hashes/sha2.js';
export function checkDocument(packet,pin){
  const key=unpack(packet.publicKey);
  const fingerprint=hex(sha256(key)).replaceAll(' ','');
  const bytes=unpack(packet.payload);
  const digest=hex(sha256(bytes)).replaceAll(' ','');
  if(packet.algorithm!=='ML-DSA-65'||fingerprint!==pin||digest!==packet.digest||!verify(bytes,packet.signature,packet.publicKey))throw Error('Article signature mismatch');
  return {fingerprint,bytes:bytes.length,save:()=>download('article.ml-dsa.json',packet)};
}
