import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { gcm } from '@noble/ciphers/aes.js';
import {original,utf8,hex} from './crypto.js';
export function exchange(){
  const alice=ml_kem768.keygen();
  const packet=ml_kem768.encapsulate(alice.publicKey);
  const bobKey=packet.sharedSecret;
  const aliceKey=ml_kem768.decapsulate(packet.cipherText,alice.secretKey);
  try{
    if(!bobKey.every((v,i)=>v===aliceKey[i]))throw Error('Shared secret mismatch');
    const nonce=crypto.getRandomValues(new Uint8Array(12));
    const cipher=gcm(bobKey,nonce).encrypt(utf8.encode(original));
    const plaintext=new TextDecoder().decode(gcm(aliceKey,nonce).decrypt(cipher));
    const altered=cipher.slice();
    altered[0]^=1;
    let rejected=false;
    try{gcm(aliceKey,nonce).decrypt(altered)}catch{rejected=true}
    if(!rejected||plaintext!==original)throw Error('Message check failed');
    return {size:packet.cipherText.length,cipher:hex(cipher),plaintext,rejected};
  }finally{aliceKey.fill(0);bobKey.fill(0);alice.secretKey.fill(0)}
}
