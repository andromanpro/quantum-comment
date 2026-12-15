import {copy} from './text.js';
import {challenge} from './challenges.js';
import {original,modified,utf8,verify,unpack,hex,download} from './crypto.js';
const $=s=>document.querySelector(s);
const host=$('#deck'),url=new URL(location.href);
const modes=['vault','cryo','lattice'];
const games=['scrub','heat','bug','sequence','decoder','timer'];
const choose=items=>items[Math.floor(crypto.getRandomValues(new Uint16Array(1))[0]/65536*items.length)];
const discussion=url.searchParams.get('discussion')==='1';
const lang=url.searchParams.get('lang')==='en'?'en':'ru',t=copy[lang];
const mode=url.searchParams.get('scene');
const game=url.searchParams.get('game');
const chatName=SITE_CHAT;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected=modes.includes(mode)?mode:discussion?choose(modes):'vault';
let current=games.includes(game)?game:discussion?choose(games):'scrub';
let state='locked',distance=0,renderer,paused=false,clearGame=()=>{},timer;
let revision=0;
document.documentElement.lang=lang;
document.title=t.title+' · ML-DSA-65';
const icons=[
 '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="9"/><path d="M16 12v-5m0 13v5m-4-9H7m13 0h5"/><circle cx="16" cy="16" r="4"/>',
 '<path d="M4 5h24M4 9h24M6 14h20M8 19h16m-14 5h12m-9 4h6M7 5l6 23m12-23l-6 23m-3-23v23"/>',
 '<path d="M16 2 3 9v14l13 7 13-7V9Zm0 28V16L3 9m13 7 13-7M3 23l13-7m0-14v14l13 7M9 6l14 7v13M9 26V13l14-7"/>'
];
document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t[n.dataset.i]);
$('#language').textContent=lang==='ru'?'EN':'RU';
$('#language').onclick=()=>{url.searchParams.set('lang',lang==='ru'?'en':'ru');url.searchParams.set('scene',selected);location.replace(url)};
$('#again').setAttribute('aria-label',t.again);
$('#switcher').setAttribute('aria-label',lang==='ru'?'Установки':'Machines');
for(const [i,name] of modes.entries()){
  const b=document.createElement('button');b.type='button';b.dataset.scene=name;
  b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true">'+icons[i]+'</svg><span>'+t[name]+'</span>';
  b.onclick=()=>select(name);$('#switcher').append(b);
}
const pause=document.createElement('button');pause.id='pause';pause.type='button';pause.textContent='Ⅱ';pause.setAttribute('aria-label',t.pause);
pause.onclick=()=>{
  paused=!paused;renderer?.pause(paused);
  pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?t.play:t.pause);
  if(paused&&state==='unlocking')finish(revision);
};
$('.stage').append(pause);pause.hidden=reduced.matches;
const chat=$('#chat');
if(chatName){
  chat.href='https://t.me/'+chatName;
  chat.hidden=false;
}

function update(){
  host.dataset.phase=state;
  $('#status').textContent=t[state];
  const open=state==='valid'||state==='changed';
  $('#challenge').hidden=open;
  $('#opened').hidden=!open;
  const altered=state==='changed';
  $('#byte').textContent=t.last+' · '+(altered?'21 → 3f':'21')+'   /   '+hex(utf8.encode(altered?modified:original));
  chat.className=open?'':'quick';chat.textContent=open?t.chat:t.jump;
  renderer?.set(state!=='locked',altered,distance);
}
function show(alter,restored=false){
  const msg=alter?modified:original;
  const ok=verify(utf8.encode(msg),SAMPLE_SIGNATURE,SAMPLE_KEY);
  if(ok===alter)throw Error('Unexpected ML-DSA verification result');
  state=ok?'valid':'changed';
  $('#word').textContent=msg;$('#seal').textContent=ok?t.ok:t.fail;
  $('#verdict').textContent=alter?t.changedText:restored?t.restored:t.validText;
  $('#change').textContent=alter?t.restore:t.edit;
  if(!reduced.matches&&!paused){
    if(alter){
      $('.stage').animate([{filter:'brightness(1)'},{filter:'brightness(1.42) saturate(1.3)',offset:.18},{filter:'brightness(.85)',offset:.32},{filter:'brightness(1)'}],{duration:480});
    }
    $('#word').animate([{transform:'translate(-6px,1px)',filter:'blur(3px)'},{transform:'translate(5px,-2px)'},{transform:'translate(0)',filter:'blur(0)'}],{duration:280});
  }
  update();
}
function finish(id){
  if(id!==revision||state!=='unlocking')return;
  clearTimeout(timer);
  try{
    show(false);
    if(discussion)$('#verdict').textContent=t.discussion+' '+t.validText;
    if(document.hasFocus()&&document.activeElement===document.body)$('#change').focus({preventScroll:true});
  }catch{ $('#status').textContent=t.error; }
}
function unlock(){
  if(state!=='locked')return;
  state='unlocking';distance=0;
  $('#challenge').textContent=t.opening[modes.indexOf(selected)]+'…';
  update();
  const id=revision;
  timer=setTimeout(()=>finish(id),reduced.matches||paused?20:selected==='lattice'?2670:1740);
}
function newGame(){
  revision++;clearTimeout(timer);clearGame();
  state='locked';distance=0;update();
  if(!discussion&&!games.includes(game))current=selected==='cryo'?'heat':'scrub';
  clearGame=challenge($('#challenge'),current,t,d=>{distance=d;update()},unlock);
}
function select(name){
  selected=name;
  host.dataset.machine=name;
  $('#machineName').textContent=t[name];
  document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===name)));
  if(url.searchParams.get('capture')!=='1')$('#fallback').style.backgroundImage='url(./'+name+'.webp)';
  renderer?.select(name);
  newGame();
}
$('#again').onclick=()=>{if(discussion)current=choose(games.filter(g=>g!==current));newGame()};
$('#change').onclick=()=>show(state==='valid',state==='changed');
$('#download').onclick=()=>download('comment.ml-dsa.json',{algorithm:'ML-DSA-65',encoding:'UTF-8',message:original,publicKey:SAMPLE_KEY,signature:SAMPLE_SIGNATURE});
$('#exchange').onclick=async()=>{
  const btn=$('#exchange');btn.disabled=true;
  try{
    const {exchange}=await import('./kem.js');
    const result=exchange();
    $('#cipher').textContent=t.transfer+' '+result.size+' '+t.bytes+'. '+t.cipher+' · '+result.cipher+'. '+t.plain+' «'+result.plaintext+'». '+t.auth+'.';
  }catch{ $('#cipher').textContent=t.error; }
  finally{btn.disabled=false}
};
function size(){
  if(window.parent!==window)window.parent.postMessage({type:'quantum-comment-size',height:Math.ceil(host.getBoundingClientRect().height)},location.origin);
}
new ResizeObserver(size).observe(host);
select(selected);
$('#fallback').hidden=false;
async function boot(){
  try{
    const {instruments}=await import('./motion.js');
    renderer=instruments($('#machine'));
    renderer.select(selected);renderer.pause(paused);update();
    $('#fallback').hidden=true;host.dataset.render='webgl';
  }catch(error){
    host.dataset.render='poster';pause.hidden=true;
    $('#fallback').hidden=false;$('#machine').hidden=true;
    console.warn('Static scene',error.message);
  }
}
boot();
