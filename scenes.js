import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const spin=(n,count)=>n*TAU/count;
const color=(hex,metalness=.7,roughness=.29)=>new T.MeshStandardMaterial({color:hex,metalness,roughness});
const flat=hex=>new T.MeshBasicMaterial({color:hex,toneMapped:false});
function group(parent){
  const g=new T.Group();
  parent.add(g);
  return g;
}
function part(parent,geometry,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,mat);
  m.position.set(x,y,z);
  parent.add(m);return m;
}
function box(parent,mat,w,h,d,x,y,z){
  return part(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
}
function ring(g,m,r,t,z,n=112,s=8){
  return part(g,new T.TorusGeometry(r,t,s,n),m,0,0,z);
}
function barrel(parent,mat,r,depth,z,x=0,y=0,n=96){
  const b=part(parent,new T.CylinderGeometry(r,r,depth,n),mat,x,y,z);
  b.rotation.x=Math.PI/2;return b;
}
function band(parent,mat,r,w,z,start,len){
  const stripe=part(parent,new T.RingGeometry(r-w/2,r+w/2,Math.max(5,Math.round(len*26)),1,start,len),mat,0,0,z);
  return stripe;
}
function radial(parent,angle){
  const g=group(parent);g.rotation.z=angle;return g;
}
function cable(parent,mat,points,r,n=28){
  return part(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,6,false),mat);
}
// Bolt heads, engraved scales and cable looms stay rigid. Batch them by material.
function bake(g){
  g.updateWorldMatrix(true,true);
  const inverse=g.matrixWorld.clone().invert();
  const batches=new Map();
  g.traverse(o=>{
    if(!o.isMesh)return;
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);
    o.geometry.dispose();
  });
  g.clear();
  for(const [mat,geos] of batches){
    part(g,mergeGeometries(geos),mat);
    for(const geo of geos)geo.dispose();
  }
}
function softTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
  for(const [at,v] of [[0,1],[.14,.65],[.42,.16],[1,0]])r.addColorStop(at,'rgba(255,255,255,'+v+')');
  g.fillStyle=r;g.fillRect(0,0,128,128);
  return new T.CanvasTexture(c);
}
function lightBlob(parent,map,tint,size,x,y,z,opacity=.56){
  const sprite=new T.Sprite(new T.SpriteMaterial({map,color:tint,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false}));
  sprite.scale.setScalar(size);sprite.position.set(x,y,z);parent.add(sprite);return sprite;
}
function studio(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#192737';g.fillRect(0,0,1024,512);
  for(const [x,y,w,h,tint] of [[0,30,1024,110,'#546580'],[12,160,230,92,'#ffefe0'],[261,0,40,360,'#a7eeff'],[375,150,210,90,'#e5f6ff'],[620,70,26,360,'#fff5db'],[710,0,185,250,'#faf6e9'],[951,20,25,400,'#91e4ff'],[150,350,525,28,'#64798b']]){
    g.fillStyle=tint;g.fillRect(x,y,w,h);
  }
  const map=new T.CanvasTexture(c);
  map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace;
  return map;
}
function palette(){
  return {
    black:color(0x0b1622,.57,.42), carbon:color(0x1a2938,.77,.34), steel:color(0x697f94,.84,.27),
    edge:color(0xb7cdd7,.88,.18),gold:color(0xf6a947,.86,.27),copper:color(0xb75c2f,.81,.24),
    ice:flat(0x94f4ff), light:flat(0x4effd8),amber:flat(0xffb354),dark:flat(0x040c16),line:flat(0x26536a)
  };
}
function plane(parent,m,size){
  const craft=group(parent);
  const nose=[1.22,.08,0],tail=[-.74,-.13,0],keel=[-.74,-.52,0];
  const facet=(verts,mat)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.computeVertexNormals();
    mat.side=T.DoubleSide;part(craft,g,mat);
  };
  for(const sign of [-1,1]){
    const tip=[-1,.16,sign*.77],fold=[-.46,-.05,sign*.1];
    facet([nose,tip,fold],sign>0?m.light:m.ice);
    facet([nose,fold,keel],sign>0?m.steel:m.edge);
    facet([tip,tail,fold],m.steel);
  }
  craft.scale.setScalar(size);return craft;
}
function vault(root,m,glow) {
  const base=group(root),housing=group(base),dial=group(base),cap=group(base);
  base.position.set(0,.12,-.1);
  barrel(housing,m.carbon,2.38,.56,-.39);
  barrel(housing,m.black,2.47,.16,-.58);
  barrel(housing,m.dark,2.31,.2,-.12);
  for(const [r,t,z,mat] of [[2.48,.018,-.42,m.edge],[2.43,.033,-.18,m.steel],[2.37,.054,-.02,m.carbon],[2.3,.018,.05,m.edge],[2.05,.05,.024,m.steel],[1.97,.018,.07,m.gold],[1.78,.045,.02,m.black],[1.52,.04,-.04,m.light],[1.41,.01,-.015,m.steel]]){
    ring(housing,mat,r,t,z);
  }
  for(let i=0;i<24;i++){
    const a=spin(i,24);
    const g=radial(housing,a);
    box(g,i%2?m.carbon:m.steel,.245,.521,.115,2.18,0,.026);
    box(g,m.black,.14,.39,.045,2.18,0,.096);
    for(const sign of [-1,1]){
      barrel(g,m.edge,.034,.022,.136,2.18,.215*sign,8);
      barrel(g,m.black,.018,.025,.146,2.18,.215*sign,6);
    }
    for(let k=-2;k<=2;k++)box(g,i%3===0?m.amber:m.light,.055,.046,.023,2.18,k*.066,.125);
  }
  for(let i=0;i<144;i++){
    const major=i%6===0;
    box(radial(dial,spin(i,144)),major?m.ice:m.steel,major?.1:.047,.014,.026,1.88,0,.094);
  }
  for(let i=0;i<4;i++){
    const g=radial(housing,spin(i,4));
    box(g,m.black,.38,.35,.17,2.27,0,.122);
    box(g,m.gold,.27,.25,.07,2.27,0,.221);
    box(g,m.amber,.19,.035,.02,2.28,0,.266);
    band(dial,m.light,1.785,.028,.142,i*Math.PI/2+.1,.82);
  }
  for(let i=0;i<72;i++){
    const a=i*TAU/72;
    const len=i%3?.016:.033;
    band(housing,i%5===0?m.light:m.line,2.63,.011,-.2,a,len);
  }
  const recess=group(base);
  for(let n=0;n<9;n++){
    ring(recess,n%2?m.line:m.steel,1.48-.04*n,.008,-.012+.006*n);
  }
  for(let n=0;n<90;n++){
    const a=spin(n,90);
    band(recess,n%5?m.line:m.light,1.27,.032,.018,a,a%3<1?.017:.046);
  }
  bake(recess);
  const leaves=[],locks=[];
  for(let i=0;i<12;i++){
    const holder=radial(base,spin(i,12)),leaf=group(holder);
    const shape=new T.Shape();
    shape.moveTo(-.02,0);shape.lineTo(.9,-.296);shape.lineTo(1.76,-.38);
    shape.lineTo(1.76,.58);shape.lineTo(.92,.24);shape.lineTo(-.02,0);
    part(leaf,new T.ExtrudeGeometry(shape,{depth:.038,bevelSegments:1,bevelSize:.014,bevelThickness:.01}),i%2?m.steel:m.carbon,0,0,.02);
    box(leaf,m.black,.51,.125,.02,1.24,0,.075).rotation.z=-.106;
    box(leaf,m.edge,.41,.018,.01,1.22,.01,.088).rotation.z=-.106;
    for(let k=0;k<6;k++){
      const segment=box(leaf,k===0?m.edge:m.black,.026,.097,.012,1.31+.048*k,.142,.077);
      segment.rotation.z=-.12;
    }
    bake(leaf);
    const lock=group(holder);
    box(lock,m.gold,.6,.21,.08,1.37,0,.172);
    box(lock,m.carbon,.4,.15,.062,1.31,0,.237);
    box(lock,m.amber,.063,.105,.038,1.45,0,.273);
    bake(lock);leaves.push(leaf);locks.push(lock);
  }
  barrel(cap,m.black,1.12,.32,.244);ring(cap,m.edge,1.1,.035,.413);
  ring(cap,m.gold,.99,.032,.407);barrel(cap,m.dark,.943,.12,.366);
  for(let i=0;i<60;i++)band(cap,i%5?m.line:m.ice,.899,.018,.436,spin(i,60),.057);
  const airplane=plane(base,m,.6);
  airplane.rotation.set(.85,-.13,.37);airplane.position.z=.58;
  for(let i=0;i<8;i++){
    const a=spin(i,8);
    lightBlob(base,glow,0x33fede,.9,2.15*Math.sin(a),2.15*Math.cos(a),.28,.19);
  }
  bake(housing);bake(dial);bake(cap);
  const pointer=group(base);box(pointer,m.light,.081,.21,.04,0,1.86,.22);
  lightBlob(pointer,glow,0x46ffe2,.64,0,1.86,.25);
  const field=lightBlob(base,glow,0x36ffdb,4,0,0,.1,.2);
  return (time,open,offset,bad)=>{
    const lock=smooth(open/.28),iris=smooth((open-.32)/.65);
    recess.visible=iris>.15;recess.rotation.z=time*.1;
    const alert=bad?.17:0;
    dial.rotation.z=offset*2.7+iris*1.1+time*.018;
    pointer.rotation.z=-offset*4.4;
    base.rotation.y=.18+Math.sin(time*.49)*.085-.17*iris;
    base.rotation.x=.06*Math.cos(time*.47);
    cap.rotation.z=lock*1.3;
    const s=Math.max(.001,1-smooth((open-.18)/.28));
    cap.scale.setScalar(s);airplane.scale.setScalar(.6*s);
    airplane.rotation.z=.51+Math.sin(time)*.05+lock*.7;
    airplane.rotation.x=1.09;airplane.rotation.y=.23;
    locks.forEach((v,i)=>{v.position.x=lock*.37;v.scale.x=1-.19*lock;v.position.z=-.39*lock;});
    leaves.forEach(v=>{v.position.x=iris*(1.55-alert);v.position.z=.036*iris;v.rotation.z=iris*.75;v.scale.x=1-.53*iris;});
    field.material.color.setHex(bad?0xff285e:0x25e8ff);field.material.opacity=.16+iris*.35;
  };
}
function cryostat(root,m,glow) {
  const rig=group(root);rig.position.y=.23;
  const staticParts=group(rig),shields=[],flows=[];
  const levels=[2.19,1.63,.88,.065,-.77,-1.49];
  const widths=[1.75,1.51,1.29,1.11,.94,.71];
  const at=(angle,r,y)=>V(r*Math.sin(angle),y,r*Math.cos(angle));
  const plate=(g,r,y,depth,mat)=>part(g,new T.CylinderGeometry(r,r,depth,84),mat,0,y,0);
  function hoop(g,r,y,t,mat){
    const h=ring(g,mat,r,t,0);h.rotation.x=Math.PI/2;h.position.y=y;return h;
  }
  for(let i=0;i<6;i++){
    const y=levels[i],r=widths[i];
    plate(staticParts,r,y,.094,m.gold);plate(staticParts,r*.95,y-.077,.063,m.copper);
    hoop(staticParts,r-.008,y+.046,.016,m.edge);
    hoop(staticParts,r*.97,y-.11,.016,i===5?m.light:m.gold);
    for(let k=0;k<26;k++){
      const a=spin(k,26);
      const v=at(a,r-.085,y+.069);
      const nut=part(staticParts,new T.CylinderGeometry(.037,.045,.075,6),m.edge);
      nut.position.copy(v);
    }
    if(i===5)continue;
    const next=levels[i+1],r2=widths[i+1];
    for(let k=0;k<6;k++){
      const angle=spin(k,6)+.28;
      const bot=at(angle,r2*.74,next),top=at(angle,r2*.74,y-.05);
      cable(staticParts,m.edge,[bot,top],.032,2);
      for(const h of [next+.106,y-.137]){
        const v=at(angle,r2*.74,h);
        const b=part(staticParts,new T.CylinderGeometry(.065,.065,.132,8),m.gold);b.position.copy(v);
      }
    }
    // Individual copper coax lines bend at each intercept. Each bundle terminates on a flange.
    for(let bundle=0;bundle<8;bundle++){
      const a=spin(bundle,8);
      for(let j=0;j<5;j++){
        const angle=a+(j-2)*.049;
        const tube=[];
        for(let l=0;l<=14;l++){
          const u=l/14;
          const bend=Math.sin(Math.PI*u);
          const radius=T.MathUtils.lerp(r*.87,r2*.84,u)+bend*(.24+j*.043);
          tube.push(at(angle+.23*bend+.11*u,radius,y+(next-y)*u));
        }
        cable(staticParts,j===1?m.edge:j%2?m.gold:m.copper,tube,.013,16);
        if(j===0&&bundle%2===0){
          const node=lightBlob(rig,glow,0x61eaff,.27,0,0,0);
          flows.push({node,curve:new T.CatmullRomCurve3(tube),index:i,shift:bundle*.17});
        }
      }
    }
    for(let k=0;k<3;k++){
      const coil=[];
      for(let l=0;l<=68;l++){
        const u=l/68;
        coil.push(at(spin(k,3)+u*TAU*1.75,r2*.54+.084*k,y-.099+(next-y+.2)*u));
      }
      cable(staticParts,k===1?m.ice:m.gold,coil,.018,74);
    }
  }
  for(let j=0;j<12;j++){
    const a=spin(j,12);
    cable(staticParts,m.steel,[at(a,1.55,2.26),at(a,1.66,2.56),at(a,1.47,2.87),at(a,1.26,2.95)],.049);
  }
  plate(staticParts,1.52,2.94,.09,m.steel);
  hoop(staticParts,1.49,2.87,.034,m.gold);
  for(const sign of [-1,1]){
    const shield=group(rig);
    const angle=sign===1?.67:Math.PI+.52;
    const sh=part(shield,new T.CylinderGeometry(1.97,1.97,4.04,48,1,true,angle,1.95),m.carbon,0,.04,0);
    sh.material.side=T.DoubleSide;
    for(const end of [angle,angle+1.95]){
      cable(shield,m.gold,[at(end,1.98,-1.99),at(end,1.98,2.08)],.046,2);
      cable(shield,m.ice,[at(end+.024,1.993,-1.94),at(end+.024,1.993,2.02)],.014,2);
    }
    for(const y of [-1.91,-1.82,1.82,1.91]){
      cable(shield,m.steel,Array.from({length:26},(_,j)=>at(angle+j/25*1.95,1.99,y)),.035);
    }
    bake(shield);shields.push({shield,sign});
  }
  plate(staticParts,.37,-1.79,.42,m.gold);
  hoop(staticParts,.36,-1.93,.032,m.light);
  for(let i=0;i<16;i++){
    const a=spin(i,16);
    const curve=[at(a,.49,-1.51),at(a,.56,-1.91),at(a,.38,-2.14),at(a,.19,-2.15)];
    cable(staticParts,i%2?m.gold:m.edge,curve,.017);
  }
  const chip=box(rig,m.light,.29,.29,.29,0,-2.17,0);
  const flare=lightBlob(rig,glow,0x4fffff,1.6,0,-2.08,.38,.57);
  const foot=group(root);
  for(const [r,y,t,mat] of [[1.23,-2.35,.032,m.steel],[.95,-2.35,.014,m.ice],[.69,-2.33,.012,m.light]])hoop(foot,r,y,t,mat);
  bake(staticParts);bake(foot);
  return (t,u,offset,bad)=>{
    const open=smooth((u-.04)/.73);
    rig.rotation.y=Math.sin(t*.37)*.21+offset*.22+open*1.04;
    rig.rotation.x=-.135+.04*Math.sin(t*.34);
    rig.scale.setScalar(.83-open*.18);
    rig.position.y=-.095+open*.91+Math.sin(t*.85)*.025;
    shields.forEach(({shield,sign})=>{
      shield.position.x=sign*(.07+open*1.74);
      shield.position.y=.13+open*.12;
      shield.rotation.y=-rig.rotation.y-sign*(open*.32);
    });
    for(const {node,curve,index,shift} of flows){
      const f=((t*.81+shift+u*1.2)%5)-index;
      node.visible=f>=0&&f<1;
      if(node.visible)node.position.copy(curve.getPoint(f));
    }
    chip.rotation.y=t*1.26;chip.rotation.z=.65;
    chip.material.color.setHex(bad?0xff5877:0x60ffe8);
    flare.material.color.setHex(bad?0xff3366:0x5ffcff);
    flare.scale.setScalar(1.35+Math.sin(t*3)*.2+u*.88);
    foot.rotation.y=t*.22;
  };
}


export {palette, studio, softTexture, vault, cryostat, plane, group, ring, lightBlob, smooth};
