// Foto profil dari tokoh utama: digambar tegak, lalu dipotong persegi di tengah
import {THREE,V,canvasTex} from '/engine/lib.js';import {orang} from '/videos/005-utang-jadi-monster/set.js';
export const tanpaTeks=true;const S=[];
// latar: matahari keemasan dengan sinar lembut, supaya menonjol di ukuran kecil
const latar=(A,B,C)=>canvasTex('latar'+A,1400,1400,(g,w)=>{const c=w/2,q=g.createRadialGradient(c,c*.92,60,c,c,w*.56);q.addColorStop(0,A);q.addColorStop(.55,B);q.addColorStop(1,C);g.fillStyle=q;g.fillRect(0,0,w,w);g.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<14;i++){const a=i/14*6.283+.11;g.beginPath();g.moveTo(c,c*.92);g.arc(c,c*.92,w,a-.11,a+.11);g.fill()}});
const mk=(id,pose,L,o={})=>S.push({id,dur:1,say:'',caps:[],make:c=>{const l=c.look;l.bayang=[0,0,.02];l.kontras=.2;l.bloom=.12;l.vig=0;l.ex=1.2;c.scene.fog=null;const p=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:latar(...L),fog:false}));p.position.set(0,1.262,0);c.add(p);const a=orang(c,'AKU',0,2.2,{px:1150,dasar:.70,rimK:.018,rim:'#fffaf0',lipat:false,bayang:.2});
  return t=>{c.cam.position.set(0,1.262,4.7);c.cam.fov=39;c.cam.lookAt(0,1.262,0);a.pose(pose);a.face(c.cam)}}});
const EMAS=['#ffc53a','#ffa01c','#f0760e'],BIRU=['#4d6be0','#2b3fa6','#161d5c'];
const SANTAI={eyes:'malas',mouth:'miring',brow:[-.1,.6],head:{tilt:-.07}},SENYUM={eyes:'titik',mouth:'senyum',brow:[0,.6],head:{tilt:.06},pipi:.3};
mk('santai',SANTAI,EMAS);mk('senyum',SENYUM,EMAS);mk('santai-biru',SANTAI,BIRU);
export const shots=S;
