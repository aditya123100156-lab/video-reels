import {THREE,V,clamp,lerp,ss} from '/engine/lib.js';import {Toon,BAJU,jalan,lari,lariDepan,kedip} from '/engine/toon.js';import {kampung,X} from '/engine/kampung.js';import {satuKata,jalur} from '/engine/kit.js';
export const gayaTeks='sinema';
export const TOKOH={
 AKU:{hair:'#241a20',style:'acak',top:'#3f6fa8',top2:'#3f6fa8',celana:'#4a4038',sandal:'#e4b23a',baju:BAJU.kemejaLuar('#3f6fa8','#d8402f'),pendek:0},
 IBU:{hair:'#2a2028',style:'cepol',uban:1,top:'#2f8f86',rok:1,sandal:'#c8402f',baju:BAJU.daster(),h:.95},
 ANAK:{hair:'#241a20',style:'topisd',topi:'#c8322c',top:'#fbf8f0',celana:'#c8322c',pendek:1,sepatu:'#2b2733',baju:BAJU.sekolah(),h:.68,kep:1.12},
 BUDI:{hair:'#1f1a24',style:'klimis',top:'#e8edf5',lengan:'panjang',celana:'#39415c',sepatu:'#5a3a2a',baju:BAJU.kantor(),h:1.05},
 RINA:{hair:'#3a2028',style:'sebahu',top:'#e88aa6',lengan:'panjang',celana:'#e88aa6',sandal:'#ffffff',baju:BAJU.piyama(),h:.95}};
const S=[];const o=(c,k,x,z,r={})=>{const s=new Toon({...TOKOH[k],...r});s.group.position.set(x,.04,z);c.add(s.group);return s};
const mk=(id,w,P,cam)=>S.push({id,dur:2,say:'uji',caps:satuKata('Di dunia ini,',2),make:c=>{const D=kampung(c,w,{x:cam[1][0]});const L=P(c);c.look.dof={f:cam[3],a:16,m:14};c.look.gerak=.5;c.look.bayang=[.02,.01,.07];c.look.kontras=.3;return(t,u)=>{c.cam.position.set(...cam[0]);c.cam.fov=cam[2];c.cam.lookAt(...cam[1]);D.t(t);L.forEach(([s,f])=>{s.pose(f(t));s.face(c.cam)})}}});
mk('jajar','emas',c=>[[o(c,'AKU',-5.1,1.6),t=>({eyes:'malas',mouth:'miring',L:[-.24,.62],R:[.24,.62],brow:[-.2,.3]})],[o(c,'IBU',-4.35,1.5),t=>({eyes:'senang',mouth:'senyum',pipi:.3})],[o(c,'ANAK',-3.75,1.75),t=>({eyes:'titik',mouth:'ketawa',R:[.36,1.0],jari:[0,2]})],[o(c,'BUDI',-3.1,1.5),t=>({eyes:'kaget',mouth:'teriak',brow:[-.5,1],sweat:2,L:[-.33,1.05],R:[.33,1.05],jari:[2,2]})],[o(c,'RINA',-2.4,1.6),t=>({eyes:'malas',mouth:'cemberut',L:[-.05,.8],R:[.06,.8]})]],[[-3.75,1.15,6.2],[-3.75,1.0,1.5],46,4.6]);
mk('dekat','gelap',c=>[[o(c,'AKU',-4,1.6,{rim:'#a9c4ff'}).lit(.55),t=>({eyes:'kaget',mouth:'teriak',brow:[-.6,1],sweat:2,look:[0,.8],L:[-.2,.86],R:[.2,.86]})]],[[-4.3,1.2,3.3],[-4,1.22,1.6],40,1.75]);
mk('lari','emas',c=>[[o(c,'AKU',-5,1.8),t=>lari(.1,1,{eyes:'rapat',mouth:'gigi',sweat:2})],[o(c,'BUDI',-3.6,1.8),t=>lariDepan(.2,{eyes:'kaget',mouth:'teriak',sweat:2})],[o(c,'IBU',-2.5,1.8),t=>({...jalan(.1),eyes:'titik',mouth:'senyum'})]],[[-3.8,.8,5.6],[-3.8,.95,1.6],44,3.9]);
export const shots=S;
