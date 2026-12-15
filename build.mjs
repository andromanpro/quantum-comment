import { build } from 'esbuild';
import fs from 'node:fs';
import {generateKeyPairSync,sign,verify} from 'node:crypto';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
import assert from 'node:assert/strict';
const raw=Buffer.from('Первый!');
const {privateKey,publicKey}=generateKeyPairSync('ml-dsa-65');
const key=publicKey.export({format:'der',type:'spki'}).subarray(-1952);
const sig=sign(null,raw,privateKey);
assert(verify(null,raw,publicKey,sig)&&ml_dsa65.verify(sig,raw,key));
assert(!ml_dsa65.verify(sig,Buffer.from('Первый?'),key));
const chat=process.env.QC_CHAT||'';
if(chat&&!/^[a-zA-Z0-9_]{5,32}$/.test(chat))throw Error('Invalid public group handle');
const out='dist';
fs.mkdirSync(out,{recursive:true});
await build({entryPoints:{quantum:'./main.js',article:'./article.js'},bundle:true,format:'esm',splitting:true,
  outdir:out,chunkNames:'part-[hash]',minify:true,target:'es2022',charset:'utf8',
  define:{SAMPLE_KEY:JSON.stringify(key.toString('base64')),SAMPLE_SIGNATURE:JSON.stringify(sig.toString('base64')),SITE_CHAT:JSON.stringify(chat)}});
for (const name of ['quantum.css','index.html','vault.webp','cryo.webp','lattice.webp']){
  if(fs.existsSync(name))fs.copyFileSync(name,out+'/'+name);
}
for (const language of ['latin','cyrillic'])fs.copyFileSync('node_modules/@fontsource/russo-one/files/russo-one-'+language+'-400-normal.woff2',out+(language==='latin'?'/russo.woff2':'/russo-ru.woff2'));
const notices=['three','@noble/post-quantum','@noble/hashes','@noble/curves','@noble/ciphers','@fontsource/russo-one'];
fs.writeFileSync(out+'/licenses.txt',notices.map(pkg=>pkg+'\n'+fs.readFileSync('node_modules/'+pkg+'/LICENSE','utf8')).join('\n\n'));
console.log('Demo ready. Temporary signing key discarded.');
