import * as T from 'three';
import { palette, studio, softTexture, vault, cryostat, plane, group, ring, lightBlob, smooth } from './scenes.js';

function lattice(root,m,glow) {
  const field=group(root);
  const n=11,count=n**3;
  const vertices=new Float32Array(count*3), colors=new Float32Array(count*3);
  const indices=[];
  const dots=new T.BufferGeometry();
  const pos=new T.BufferAttribute(vertices,3);
  dots.setAttribute('position',pos);
  const spectrum=new T.BufferAttribute(colors,3);
  dots.setAttribute('color',spectrum);
  const origin=[],destination=[];
  for(let i=0;i<count;i++){
    const x=i%n, y=Math.floor(i/n)%n, z=Math.floor(i/n/n);
    origin.push(new T.Vector3((x-5)*.352,(y-5)*.352,(z-5)*.352));
    const r=(i*.618034)%1,spread=(i*.324717)%1,sign=i%2?1:-1;
    destination.push(new T.Vector3(2.24-4.4*r,.16*r-1.08*(1-spread)*r,sign*1.72*spread*r));
    if(x>0)indices.push(i,i-1);
    if(y>0)indices.push(i,i-n);
    if(z>0)indices.push(i,i-n*n);
    const tint=i%11===5?0xffb75f:i%3===0?0xba9aff:0x50fcec;
    new T.Color(tint).toArray(colors,i*3);
  }
  const lines=dots.clone();lines.setAttribute('position',pos);lines.setIndex(indices);
  const segments=new T.LineSegments(lines,new T.LineBasicMaterial({color:0x55abf0,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));
  const cloud=new T.Points(dots,new T.PointsMaterial({vertexColors:true,size:.235,transparent:true,map:glow,depthWrite:false,blending:T.AdditiveBlending}));
  segments.frustumCulled=cloud.frustumCulled=false;
  field.add(segments,cloud);
  const beads=new T.InstancedMesh(new T.IcosahedronGeometry(.034,1),new T.MeshBasicMaterial(),count);
  const transform=new T.Matrix4(),beadColor=new T.Color();
  beads.frustumCulled=false;field.add(beads);
  for(let i=0;i<count;i++)beads.setColorAt(i,beadColor.fromArray(colors,i*3));
  const paper=plane(root,m,1.31);
  const halo=lightBlob(field,glow,0x3780e5,5,0,0,-.8,.28);
  const orbit=group(root);
  for(let i=0;i<3;i++){
    const path=ring(orbit,m.line,2.52+.08*i,.005,0);
    path.rotation.x=.59+i*.63;path.rotation.y=.35+i*.41;
  }
  const v=new T.Vector3(),out=new T.Vector3();
  return(t,u,offset,bad)=>{
    const melt=smooth((u-.04)/.54),fold=smooth((u-.4)/.45);
    orbit.rotation.y=t*.27;
    orbit.rotation.z=t*.13;
    field.scale.setScalar(.91);
    field.rotation.set(.51+.14*Math.cos(t*.43)+.4*fold,(.68+.73*Math.sin(t*.345))*(1-fold)+.21+offset*.49,.13+fold*.23);
    segments.material.opacity=(1-melt)*.145;
    segments.visible=melt<1;
    for(let i=0;i<count;i++){
      const b=origin[i],wave=.18*Math.sin(t*1.9+b.z*1.4+b.x+b.y);
      v.copy(b);v.y+=wave;v.x+=.23*b.y;v.z+=.08*Math.cos(t+b.y*2);
      out.copy(b).multiplyScalar(1.38);
      out.x+=.6*Math.sin(t*1.2+i*.14);
      out.y+=.6*Math.cos(t*1.06+i*.43);
      v.lerp(out,melt).lerp(destination[i],fold);
      pos.setXYZ(i,v.x,v.y,v.z);
      const slice=Math.exp(-((b.x-.94*Math.sin(t*1.32))**2)*13);
      const scale=(.39+slice*1.1+.2*Math.sin(i+t))* (1-.86*fold);
      beads.setMatrixAt(i,transform.makeScale(scale,scale,scale).setPosition(v));
    }
    beads.instanceMatrix.needsUpdate=true;
    pos.needsUpdate=true;
    const flight=smooth((u-.78)/.22);
    paper.scale.setScalar(Math.max(.0001,1.38*smooth((u-.63)/.25)));
    paper.rotation.set(.86+Math.sin(t*.8)*.16,.22*Math.sin(t),.27+.11*Math.cos(t));
    paper.position.set(.13*flight,1.48*flight+.06*Math.sin(t*2),flight*.46);
    field.position.y=flight*1.58;
    cloud.material.opacity=1-.78*flight;
    halo.material.color.setHex(bad?0xfe254d:0x487ff8);
  };
}
export function instruments(canvas) {
  const view=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  view.outputColorSpace=T.SRGBColorSpace;
  view.toneMapping=T.ACESFilmicToneMapping;
  view.toneMappingExposure=1.23;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,80);
  camera.position.set(0,0,10.15);
  world.environment=studio();
  world.environmentIntensity=.74;
  const glow=softTexture();
  const lamp=(tint,x,y,z,power)=>{
    const light=new T.DirectionalLight(tint,power);light.position.set(x,y,z);world.add(light);return light;
  };
  lamp(0xffefd7,-4,4,5,1.92);
  lamp(0x55ccee,5,2,-3,2.5);
  lamp(0x4379bf,-4,-1,3,.83);
  const reactive=new T.PointLight(0x47fce2,10,7);
  reactive.position.set(0,-1.7,2.54);world.add(reactive);
  const particles=new Float32Array(660);
  for(let i=0;i<particles.length;i++){
    const f=Math.sin(23.13*i)*42347.932;
    particles[i]=(f-Math.floor(f)-.5)*(i%3===0?10:6);
  }
  const stars=new T.BufferGeometry();
  stars.setAttribute('position',new T.BufferAttribute(particles,3));
  const dust=new T.Points(stars,new T.PointsMaterial({map:glow,transparent:true,color:0x8ddfff,size:.038,depthWrite:false}));
  dust.position.z=-1.7;world.add(dust);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let last=0,time=0,phase=0,offset=0,goal=0,aimX=0,aimY=0,opened=false,bad=false;
  let frame=0,seen=true,paused=false,selected,begin=0,transition=0;
  let model,drive,mat;
  const start=()=>{if(!frame&&seen&&!document.hidden&&!paused)frame=requestAnimationFrame(draw)};
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<1||h<1)return;
    view.setPixelRatio(Math.min(1.75,devicePixelRatio||1,1120/w));
    view.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();start();
  }
  const observer=new IntersectionObserver(([entry])=>{
    seen=entry.isIntersecting;if(seen)start();
  });
  observer.observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',start);
  reduce.addEventListener('change',start);
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches)return;
    const b=canvas.getBoundingClientRect();aimX=(e.clientX-b.left)/b.width-.5;aimY=(e.clientY-b.top)/b.height-.5;
  });
  canvas.addEventListener('pointerleave',()=>{aimX=0;aimY=0});
  function draw(now){
    frame=0;
    if(!seen||document.hidden||paused||!model)return;
    if(!reduce.matches&&now-last<1000/(phase!==Number(opened)||transition<1?60:30)-1){start();return}
    const dt=Math.min(.062,(now-last)/1000);
    last=now;
    if(!reduce.matches)time+=dt;
    const lag=reduce.matches?1:1-Math.exp(-dt*12);
    offset+=(goal-offset)*lag;
    if(reduce.matches)phase=Number(opened);
    else phase=opened?Math.min(1,phase+dt/(selected==='lattice'?2.9:2.05)):Math.max(0,phase-dt*1.15);
    transition=reduce.matches?1:Math.min(1,(now-begin)/660);
    const visibility=smooth(transition);
    model.rotation.y+=(-.45*(1-visibility)+aimX*.42-model.rotation.y)*lag;
    model.rotation.x+=(aimY*.28-model.rotation.x)*lag;
    model.rotation.z=bad&&!reduce.matches?.009*Math.sin(time*16):0;
    model.scale.setScalar(.78+.22*visibility);
    mat.light.color.setHex(bad?0xff5877:0x57ffdd);
    reactive.color.setHex(bad?0xff265a:0x3affe8);
    reactive.intensity=bad?17:5+4*Math.sin(phase*Math.PI);
    dust.rotation.z=time*.014;
    drive(time,phase,offset,bad);
    view.render(world,camera);
    if(!reduce.matches)start();
  }
  function drawStill(){paused=false;draw(performance.now());paused=true}
  function select(kind){
    if(model){
      world.remove(model);
      const materials=new Set(Object.values(mat));
      model.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)materials.add(o.material)});
      for(const m of materials)m.dispose();
    }
    selected=kind;mat=palette();model=group(world);
    drive=({vault,cryo:cryostat,lattice})[kind](model,mat,glow);
    begin=performance.now();transition=0;phase=0;if(paused)drawStill();
    model.rotation.y=reduce.matches?0:-.7;
    resize();
  }
  return {select,set(open,changed,distance){
    opened=open;bad=changed;goal=distance;if(paused){phase=Number(opened);offset=distance;drawStill()}else start();
  },pause(v){paused=v;if(!v)start()}};
}
