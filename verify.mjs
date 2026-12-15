import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { checkDocument } from './article.js';
import { verify, utf8 } from './crypto.js';
const [file,pin,artifact]=process.argv.slice(2);
if(!file)throw Error('Usage: node verify.mjs package.json [trusted-sha256 [path-to-archive]]');
const packet=JSON.parse(readFileSync(file,'utf8'));
if(packet.algorithm!=='ML-DSA-65')throw Error('Unexpected signature algorithm');
if(typeof packet.message==='string'){
  if(pin||artifact)throw Error('Expected a signed document, received a demo');
  if(!verify(utf8.encode(packet.message),packet.signature,packet.publicKey))throw Error('Invalid demo signature');
  console.log('Demo signature valid for the included key');
}else{
  if(!/^[0-9a-f]{64}$/.test(pin||''))throw Error('Provide the expected public key fingerprint');
  const result=checkDocument(packet,pin);
  const bytes=Buffer.from(packet.payload,'base64');
  if(bytes.subarray(0,18).toString().startsWith('granka-archive-v1\n')){
    if(!artifact)throw Error('Supply the corresponding file');
    const digest=createHash('sha256').update(readFileSync(artifact)).digest('hex');
    if(bytes.toString()!=='granka-archive-v1\n'+digest)throw Error('File hash mismatch');
  }else if(artifact)throw Error('Expected an archive signature');
  else if(!bytes.toString().startsWith('granka-post-v1\n'))throw Error('Unknown document type');
  console.log('Verified',result.fingerprint,result.bytes,'signed bytes');
}
