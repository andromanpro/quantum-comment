import http from 'node:http';
import fs from 'node:fs';
import { join } from 'node:path';
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',woff2:'font/woff2',webp:'image/webp',txt:'text/plain'};
http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const name=path==='/'?'index.html':path.slice(1);
  if(!/^[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(name)||!fs.existsSync(join('dist',name))){
    res.writeHead(404);res.end();return;
  }
  res.setHeader('content-type',types[name.split('.').pop()]||'application/octet-stream');
  fs.createReadStream(join('dist',name)).pipe(res);
}).listen(8174,'127.0.0.1',()=>console.log('http://127.0.0.1:8174/'));
