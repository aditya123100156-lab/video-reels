// Foto profil dari tokoh utama: digambar tegak, lalu dipotong persegi di tengah
import {THREE,V} from '/engine/lib.js';import {kampung} from '/engine/kampung.js';import {orang} from '/videos/005-utang-jadi-monster/set.js';
export const tanpaTeks=true;const S=[];
const SANTAI={eyes:'malas',mouth:'miring',brow:[-.1,.6],head:{tilt:-.07}},SENYUM={eyes:'titik',mouth:'senyum',brow:[0,.6],head:{tilt:.06},pipi:.3};
// arah = ke mana kamera melihat (derajat, 0 = ke rumah di utara, 90 = ke timur menyusuri jalan)
const mk=(id,pose,x,z,arah,o={})=>S.push({id,dur:1,say:'',caps:[],make:c=>{const l=c.look;l.bayang=[.01,.005,.04];l.kontras=.22;l.bloom=.35;l.vig=.12;l.ex=o.ex||1.2;const D=kampung(c,o.w||'emas',{x,vol:o.vol??.5});
  const f=o.fov||52,d=(o.k||.93)/Math.tan(f*Math.PI/360),q=arah*Math.PI/180,dir=V(Math.sin(q),0,-Math.cos(q)),a=orang(c,'AKU',x,z,{px:1150,dasar:.70,rimK:.018,rim:'#fffaf0',lipat:false,bayang:.2});
  return t=>{D.t(t+1);const y=1.262;c.cam.position.set(x-dir.x*d,y-(o.ren??.25),z-dir.z*d);c.cam.fov=f;c.cam.lookAt(x,y,z);l.dof={f:d,a:o.a??26,m:o.m??15};a.pose(pose);a.face(c.cam)}}});
const K=[-20.3,1,60,{fov:58,a:22,m:12,k:.9,ex:1.27}];
mk('santai',SANTAI,...K);mk('senyum',SENYUM,...K);
export const shots=S;
