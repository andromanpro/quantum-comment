const random=n=>Math.floor(crypto.getRandomValues(new Uint16Array(1))[0]/65536*n);
function node(parent,tag,css,text=''){
  const element=document.createElement(tag);element.className=css;element.textContent=text;
  parent.append(element);return element;
}
// These are optional games for a public link. There is no authentication or personal input.
export function challenge(root,type,t,onDial,onSuccess){
  root.replaceChildren();
  const label=node(root,'div','prompt');
  const area=node(root,'div','challenge-buttons');
  const hint=node(root,'div','challenge-readout');
  hint.setAttribute('role','status');
  let done=false;
  const timers=new Set();
  function later(fn,ms){timers.add(setTimeout(fn,ms))}
  const clear=()=>{done=true;timers.forEach(clearTimeout)};
  function finish(){if(done)return;clear();onSuccess()}
  function button(text,handler,cls=''){
    const a=node(area,'button',cls,text);a.type='button';a.onclick=handler;return a;
  }
  if(type==='scrub'||type==='heat'){
    const goal=45+random(38),heat=type==='heat';
    label.textContent=heat?t.temperature:t.align;
    area.className='track';
    area.style.setProperty('--goal',goal+'%');
    node(area,'div','window');
    const bar=node(area,'input','');bar.type='range';bar.min=0;bar.max=100;bar.value=12;
    bar.setAttribute('aria-label',label.textContent);
    function dial(){
      const value=Number(bar.value),d=value-goal;
      area.style.setProperty('--value',value+'%');
      bar.setAttribute('aria-valuetext',value+' / 100 · '+label.textContent+' '+goal);
      hint.textContent=Math.abs(d)<=4?t.ready:heat?(100-value)+' mK → '+(100-goal)+' mK':t.alignHint;
      onDial(d/100);
    }
    bar.oninput=dial;
    bar.onchange=()=>{if(Math.abs(Number(bar.value)-goal)<=4)finish()};
    dial();
  }else if(type==='bug'||type==='decoder'){
    const bug=type==='bug',right=random(3);
    const code=['X8B2','XB82','X8B7'];
    label.textContent=bug?t.pick:t.decode+' · '+code[right];
    const options=bug?['f(x)','f(y)','f(z)']:code;
    if(bug)options[right]=options[right].slice(0,-1);
    options.forEach((v,i)=>button(v,()=>{if(right===i)finish();else hint.textContent=t.mismatch}));
  }else if(type==='sequence'){
    const sequence=[random(4),random(4),random(4)];
    let index=0,locked=true;
    const pads=Array.from({length:4},(_,i)=>button(String(i+1),()=>{
      if(locked)return;
      if(sequence[index]!==i){hint.textContent=t.mismatch;play();return}
      index++;hint.textContent=sequence.slice(0,index).map(v=>v+1).join(' · ');
      if(index===sequence.length)finish();
    }));
    function play(){
      label.textContent=t.look;index=0;locked=true;
      pads.forEach(b=>b.disabled=true);
      sequence.forEach((v,i)=>{
        later(()=>{pads[v].classList.add('pulse');hint.textContent=String(v+1)},520+i*640);
        later(()=>{pads[v].classList.remove('pulse');hint.textContent=''},980+i*640);
      });
      later(()=>{pads.forEach(b=>b.disabled=false);label.textContent=t.memory;locked=false},2450);
    }
    play();
  }else{
    label.textContent=t.waiting;
    const human=button('3',finish,'primary');human.disabled=true;
    for(let i=1;i<=3;i++)later(()=>{
      if(i===3){human.disabled=false;human.textContent=t.human;label.textContent=t.ready}
      else human.textContent=String(3-i);
    },1000*i);
  }
  return clear;
}
