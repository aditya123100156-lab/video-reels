// Mesin dasar: bentuk SDF, tabung lentur, material, tekstur prosedural.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// gaya grafis: 'halus' (bawaan) atau 'ps2' (poligon sedikit, tekstur kecil, resolusi rendah)
export const PS2=new URLSearchParams(location.search).get('gaya')==='ps2';
export const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const outExpo=t=>t>=1?1:1-Math.pow(2,-10*t);
export function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export function noise3(x,y,z){ // value noise
  const h=(i,j,k)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);const f=t=>t*t*(3-2*t);const u=f(x-X),v=f(y-Y),w=f(z-Z);
  const L=lerp;return L(L(L(h(X,Y,Z),h(X+1,Y,Z),u),L(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),L(L(h(X,Y,Z+1),h(X+1,Y,Z+1),u),L(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)}
export const fbm=(x,y,z)=>.5*noise3(x,y,z)+.3*noise3(x*2.1,y*2.1,z*2.1)+.2*noise3(x*4.3,y*4.3,z*4.3);

/* ---------- SDF ---------- */
export const sd={
  ell:(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2];const k=Math.hypot(x,y,z);const k2=Math.hypot(x/r[0],y/r[1],z/r[2]);return k2<1e-9?-Math.min(...r):k*(k-1)/k2},
  cap:(p,a,b,ra,rb=ra)=>{const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2];const px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2];const t=clamp((px*ax+py*ay+pz*az)/(ax*ax+ay*ay+az*az));return Math.hypot(px-ax*t,py-ay*t,pz-az*t)-lerp(ra,rb,t)},
  box:(p,c,h,r)=>{const x=Math.abs(p[0]-c[0])-h[0]+r,y=Math.abs(p[1]-c[1])-h[1]+r,z=Math.abs(p[2]-c[2])-h[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r},
  u:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},
  sub:(a,b,k)=>-sd.u(-a,b,k)};
export function sdfMesh(f,mn,mx,cell,colF){if(PS2)cell*=cell<.004?1.45:2.15;
  const n=[0,1,2].map(i=>Math.ceil((mx[i]-mn[i])/cell)+1);const [nx,ny,nz]=n;const g=new Float32Array(nx*ny*nz);const p=[0,0,0];
  let q=0;for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){p[0]=mn[0]+i*cell;p[1]=mn[1]+j*cell;p[2]=mn[2]+k*cell;g[q++]=f(p)}
  const id=(i,j,k)=>i+nx*(j+ny*k);const vi=new Int32Array(nx*ny*nz).fill(-1);const pos=[],nor=[],col=[],idx=[];const e=cell*.3;
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const c=[];let m=0;for(let a=0;a<8;a++){const v=g[id(i+(a&1),j+((a>>1)&1),k+(a>>2))];c.push(v);if(v<0)m|=1<<a}
    if(m===0||m===255)continue;let x=0,y=0,z=0,ct=0;
    for(const[a,b]of E){if((c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);x+=lerp(a&1,b&1,t);y+=lerp((a>>1)&1,(b>>1)&1,t);z+=lerp(a>>2,b>>2,t);ct++}
    const P=[mn[0]+(i+x/ct)*cell,mn[1]+(j+y/ct)*cell,mn[2]+(k+z/ct)*cell];
    let N=[f([P[0]+e,P[1],P[2]])-f([P[0]-e,P[1],P[2]]),f([P[0],P[1]+e,P[2]])-f([P[0],P[1]-e,P[2]]),f([P[0],P[1],P[2]+e])-f([P[0],P[1],P[2]-e])];const l=Math.hypot(...N)||1;
    vi[id(i,j,k)]=pos.length/3;pos.push(...P);nor.push(N[0]/l,N[1]/l,N[2]/l);if(colF){const C=colF(P);col.push(C.r,C.g,C.b)}}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=g[id(i,j,k)]<0;
    const quad=(a,b,c,d,fl)=>{const A=vi[a],B=vi[b],C=vi[c],D=vi[d];fl?idx.push(A,B,C,A,C,D):idx.push(A,C,B,A,D,C)};
    if(s!==(g[id(i+1,j,k)]<0))quad(id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k),s);
    if(s!==(g[id(i,j+1,k)]<0))quad(id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1),s);
    if(s!==(g[id(i,j,k+1)]<0))quad(id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k),s)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));if(colF)G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setIndex(idx);return G}

/* ---------- Loft lentur: cincin elips sepanjang jalur ---------- */
export class Loft{
  constructor(rings,seg,mat){if(PS2&&seg>8)seg=Math.max(7,Math.round(seg*.3));this.R=rings;this.S=seg;const G=this.g=new THREE.BufferGeometry();const nv=rings*(seg+1);
    G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nv*3),3));G.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nv*3),3));
    const uv=new Float32Array(nv*2),ix=[];for(let i=0;i<rings;i++)for(let j=0;j<=seg;j++){const q=i*(seg+1)+j;uv[q*2]=j/seg;uv[q*2+1]=i/(rings-1);if(i<rings-1&&j<seg){const a=q,b=q+1,c=q+seg+1,d=c+1;ix.push(a,c,b,b,c,d)}}
    G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setIndex(ix);this.mesh=new THREE.Mesh(G,mat);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false}
  // c[i]: pusat, X[i],Z[i]: sumbu, rx, rz
  set(c,X,Z,rx,rz,sq=2){const P=this.g.attributes.position.array,S=this.S;let q=0;for(let i=0;i<this.R;i++)for(let j=0;j<=S;j++){const a=j/S*Math.PI*2;let co=Math.cos(a),si=Math.sin(a);if(sq!==2){const e=2/sq;co=Math.sign(co)*Math.abs(co)**e;si=Math.sign(si)*Math.abs(si)**e}
      const u=co*rx[i],v=si*rz[i];P[q++]=c[i].x+X[i].x*u+Z[i].x*v;P[q++]=c[i].y+X[i].y*u+Z[i].y*v;P[q++]=c[i].z+X[i].z*u+Z[i].z*v}
    this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();const N=this.g.attributes.normal.array;for(let i=0;i<this.R;i++){const a=i*(S+1)*3,b=a+S*3;for(let k=0;k<3;k++){const m=(N[a+k]+N[b+k])/2;N[a+k]=N[b+k]=m}}this.g.attributes.normal.needsUpdate=true}
}
export function frames(pts,upHint){const X=[],Z=[];let prev=upHint.clone();for(let i=0;i<pts.length;i++){const T=(pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)])).normalize();const z=prev.clone().addScaledVector(T,-prev.dot(T));if(z.lengthSq()<1e-8)z.set(1,0,0).addScaledVector(T,-T.x);z.normalize();Z.push(z);X.push(z.clone().cross(T).normalize().negate());prev=z.clone()}return{X,Z}}
// anggota badan: A->B->C mulus dengan ujung bulat; rad=[r0,r1,r2]
export class Limb{
  constructor(mat,rings=26,seg=18){this.ce=4;if(PS2){rings=rings>20?13:9;this.ce=1}this.l=new Loft(rings,seg,mat);this.mesh=this.l.mesh;this.n=rings}
  set(A,B,C,rad,round=.3,capA=true,capC=true,flat=1,off=null){const n=this.n,pts=[],r=[];const P0=A.clone().lerp(B,1-round),P2=B.clone().lerp(C,round);const ce=this.ce;
    for(let i=0;i<n;i++){let s=(i-ce)/(n-1-2*ce);const sc=clamp(s);let p;if(sc<.4)p=A.clone().lerp(P0,sc/.4);else if(sc>.6)p=P2.clone().lerp(C,(sc-.6)/.4);else{const t=(sc-.4)/.2;p=P0.clone().multiplyScalar((1-t)**2).addScaledVector(B,2*t*(1-t)).addScaledVector(P2,t*t)}
      let R=typeof rad==='function'?rad(sc):sc<.5?lerp(rad[0],rad[1],sc*2):lerp(rad[1],rad[2],sc*2-1);if(off)p.add(off(sc));if(rad[3])R+=rad[3]*Math.exp(-(((sc-.72)/.1)**2));
      if(s<0){const k=(ce-i)/ce,a=k*Math.PI/2;if(capA)p.addScaledVector(A.clone().sub(B).normalize(),Math.sin(a)*R);R*=capA?Math.max(Math.cos(a),.001):1-k}
      if(s>1){const k=(i-(n-1-ce))/ce,a=k*Math.PI/2;if(capC)p.addScaledVector(C.clone().sub(B).normalize(),Math.sin(a)*R);R*=capC?Math.max(Math.cos(a),.001):Math.max(1-k,.001)}
      pts.push(p);r.push(R)}
    const F=frames(pts,V(.01,.02,1));this.l.set(pts,F.X,F.Z,r,r.map(q=>q*flat))}
}
export function tubeOf(pts,r,mat,seg=60,rs=10){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),seg,r,rs),mat);m.castShadow=m.receiveShadow=true;return m}

/* ---------- material & tekstur ---------- */
export const mat=(color,o={})=>{if(!PS2)return new THREE.MeshPhysicalMaterial({color,roughness:.6,metalness:0,...o});const q={color};for(const k of['map','vertexColors','emissive','emissiveIntensity','transparent','opacity','side','depthWrite','alphaTest'])if(o[k]!==undefined)q[k]=o[k];return(o.metalness>.4||o.roughness<.35)?new THREE.MeshPhongMaterial({...q,shininess:40,specular:'#6a6a6a'}):new THREE.MeshLambertMaterial(q)};
const cache={};
export function canvasTex(key,w,h,draw,{rep,srgb=true}={}){const k=key+(rep||'');if(cache[k])return cache[k];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let c2=c;if(PS2){const f=Math.max(w,h)/(key.startsWith('eye')?128:key.startsWith('L')?96:64);if(f>1){c2=document.createElement('canvas');c2.width=Math.max(4,Math.round(w/f));c2.height=Math.max(4,Math.round(h/f));const x=c2.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,c2.width,c2.height)}}const t=new THREE.CanvasTexture(c2);if(PS2){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.repeat.set(...rep);return cache[k]=t}
const speck=(g,w,h,n,a,r)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${r()>.5?'255,255,255':'0,0,0'},${a*r()})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}};
export const tex={
  wood:rep=>canvasTex('wood',512,512,(g,w,h)=>{const r=rng(3);g.fillStyle='#5f3a26';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=`rgba(${r()>.5?'150,86,46':'46,20,10'},${.1+r()*.22})`;g.lineWidth=1+r()*3;const x=r()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+r()*24-12,h*.3,x+r()*24-12,h*.7,x,h);g.stroke()}},{rep}),
  marble:(rep,base='#cfc3ae')=>canvasTex('marble'+base,512,512,(g,w,h)=>{const r=rng(8);g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(110,88,66,${.05+r()*.14})`;g.lineWidth=.5+r()*3;let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=r()*90-30;y+=r()*70-35;g.lineTo(x,y)}g.stroke()}speck(g,w,h,2500,.06,r)},{rep}),
  concrete:rep=>canvasTex('conc',512,512,(g,w,h)=>{const r=rng(5);g.fillStyle='#77736d';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=r()*w,y=r()*h,q=20+r()*90;const gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(${r()>.5?'150,145,138':'52,48,45'},.16)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}speck(g,w,h,9000,.14,r)},{rep}),
  brick:rep=>canvasTex('brick',512,512,(g,w,h)=>{const r=rng(12);g.fillStyle='#4a433e';g.fillRect(0,0,w,h);const bh=32,bw=80;for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const l=26+r()*13;g.fillStyle=`hsl(${14+r()*10},${13+r()*9}%,${l}%)`;g.fillRect(x*bw+(y%2)*bw/2+2,y*bh+2,bw-4,bh-4)}speck(g,w,h,9000,.12,r)},{rep}),
  tile:rep=>canvasTex('tile',512,512,(g,w,h)=>{const r=rng(4);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#2b2523':'#b9a88b';g.fillRect(x*128,y*128,128,128)}speck(g,w,h,5000,.07,r)},{rep}),
  facade:rep=>canvasTex('fac',256,256,(g,w,h)=>{const r=rng(9);g.fillStyle='#b3a894';g.fillRect(0,0,w,h);for(let x=0;x<4;x++){g.fillStyle='#9a9080';g.fillRect(x*64+14,0,36,h);for(let y=0;y<4;y++){g.fillStyle=r()>.82?'#e8cf94':'#3b4650';g.fillRect(x*64+18,y*64+10,28,40);g.fillStyle='#cfc8ba';g.fillRect(x*64+31,y*64+10,2,40)}}},{rep}),
  soft:()=>canvasTex('soft',128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.4,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}),
  smoke:()=>canvasTex('smoke',256,256,(g,w)=>{const d=g.createImageData(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const R=Math.hypot(x-128,y-128)/128;const a=clamp(1-R)*clamp((fbm(x/34,y/34,2)-.25)*2.2);const i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=a*255}g.putImageData(d,0,0)}),
};
export function label(text,{w=256,h=256,font='800 150px Montserrat',fg='#f3dfae',bg='#3a2a1c',border}={}){return canvasTex('L'+text+font+fg+bg+w,w,h,(g)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}if(border){g.strokeStyle=border;g.lineWidth=10;g.strokeRect(9,9,w-18,h-18)}g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+6)})}
export const brass=()=>mat('#c9974a',{metalness:1,roughness:.27});
export const steel=(c='#8b8f94',r=.4)=>mat(c,{metalness:.9,roughness:r});
export function box(w,h,d,m,x=0,y=0,z=0,r=0){const g=r?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
export function cyl(r1,r2,h,m,x=0,y=0,z=0,s=24){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
export function puff(color,op,size,key='smoke'){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex[key](),color,opacity:op,transparent:true,depthWrite:false}));s.scale.setScalar(size);return s}
export {THREE,RoundedBoxGeometry};
