// Pembantu yang dipakai bersama antar video: kamera, tangan, teks, jalan.
import {THREE,V,clamp,lerp,ss,outExpo} from './lib.js';
import {walkFeet} from './person2.js';
export const cam=(c,o)=>(t,u)=>{const k=outExpo(clamp(t/(o.br||.8)))*(1-(o.drift??.16))+(o.drift??.16)*u;const m=(a,b)=>a.map((q,i)=>lerp(q,(b||a)[i],k));const p=m(o.p0,o.p1),l=m(o.l0,o.l1||o.l0);const s=typeof o.shake==='function'?o.shake(t):(o.shake||0);c.cam.position.set(p[0]+s*Math.sin(t*71),p[1]+s*Math.sin(t*83+1),p[2]);c.cam.fov=lerp(o.f0,o.f1??o.f0,k);c.cam.lookAt(l[0]+s*Math.sin(t*61+2),l[1]+s*Math.sin(t*77),l[2])};
export const loc=(h,v)=>{h.group.updateMatrixWorld(true);return h.group.worldToLocal(V(...v)).toArray()};
export const dir=(h,v)=>V(...v).normalize().applyQuaternion(h.group.quaternion.clone().invert()).toArray();
export const blink=(t,o=0)=>{const k=(t+o)%2.7;return k>1.1&&k<1.25?1-Math.abs(k-1.175)/.075:0};
export const talk=t=>.14+.16*Math.abs(Math.sin(t*9.5))+.12*Math.abs(Math.sin(t*6.1+1));
export function split(s,dur){const L=s.split('|').map(x=>x.trim());const n=L.reduce((q,x)=>q+x.length+3,0);let t=0;return L.map(x=>{const d=(x.length+3)/n*dur;const r=[t,t+d,x];t+=d;return r})}
// pose jalan: d = jarak tempuh
export const step=(h,d,o={})=>{const st=o.stride||.56,ph=d/st*Math.PI,f=h.f;const y=f?.895:.952;const sw=Math.cos(ph)*.17*(o.arm??1);const w=f?.2:.245;return{hip:[Math.sin(ph)*.012,y+.01*Math.cos(ph*2),0],lean:[.05,0],twist:.09*Math.cos(ph),feet:walkFeet(d,st,f?.07:.085,.07),hands:[{p:[-w-.03,f?.86:.93,.05+sw]},{p:[w+.03,f?.86:.93,.05-sw]}]}};
export const mix=(a,b,k)=>{const r={...b};for(const n of['hip','lean'])r[n]=a[n].map((v,i)=>lerp(v,(b[n]||[0,n==='hip'?.96:0,0])[i],k));return r};
// sisipkan waktu narasi bila ada waktu.json
export async function timing(S,url,TAKSIR=61,MAX=4.1){let W=null;try{const r=await fetch(url);if(r.ok)W=await r.json()}catch(e){}const F=30,sn=x=>Math.round(x*F)/F;if(!W){ // belum ada narasi: durasi ditaksir dari panjang kalimat
    const L=S.map(s=>s.say.length+5),n=L.reduce((a,b)=>a+b,0);S.forEach((s,i)=>{const d=sn(clamp(L[i]/n*TAKSIR,1.05,MAX));s.caps=s.caps.map(([a,b,x])=>[a*d/s.dur,b*d/s.dur,x]);s.base=s.dur;s.dur=d})}
  S.forEach((s,i)=>{if(!W)return;const[a0,tx]=W.shot[s.id];const a=sn(a0),b=sn(i<S.length-1?W.shot[S[i+1].id][0]:W.akhir);s.base=s.dur;s.dur=b-a;s.caps=tx.map(([t,x],k)=>[Math.max(0,t-a),k<tx.length-1?tx[k+1][0]-a:b-a+1,x])});return S}
// teks 1-2 kata untuk gaya stickman
export function kata(s,d){const w=s.split(' '),L=[];for(let i=0;i<w.length;){let a=w[i++];while(i<w.length&&!/[.,?!]$/.test(a.replace(/\*/g,''))&&(a.length<4||w[i].replace(/\*/g,'').length<4)&&(a+w[i]).replace(/\*/g,'').length<12)a+=' '+w[i++];L.push(a)}const n=L.reduce((q,x)=>q+x.length+2,0);let t=0;return L.map(x=>{const k=(x.length+2)/n*d,r=[t,t+k,x];t+=k;return r})}
// jalur kamera mulus: K = [[u, posisi, arah pandang, fov], ...], u 0..1
export const jalur=(c,K)=>u=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],P=K[Math.max(i-1,0)],N=K[Math.min(i+2,K.length-1)];const h=b[0]-a[0],k=clamp((u-a[0])/h);const f=(p,q,r,s)=>{const m0=i?(r-p)/(b[0]-P[0])*h:(r-q)*.6,m1=i<K.length-2?(s-q)/(N[0]-a[0])*h:(r-q)*.35;const k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*q+(k3-2*k2+k)*m0+(3*k2-2*k3)*r+(k3-k2)*m1};const v=n=>a[n].map((_,j)=>f(P[n][j],a[n][j],b[n][j],N[n][j]));c.cam.position.set(...v(1));const l=v(2);c.cam.fov=f(P[3],a[3],b[3],N[3]);c.cam.lookAt(...l)};

// teks satu kata sekali muncul (gaya sinema); jeda = detik diam di akhir shot tanpa teks
export function satuKata(s,d,mulai=0,akhir=0){const w=s.split(' ').filter(Boolean),D=d-mulai-akhir,n=w.reduce((q,x)=>q+Math.max(3,x.length)+2.2+(/[.,?!]$/.test(x)?1.6:0),0);let t=mulai;return w.map(x=>{const k=(Math.max(3,x.length)+2.2+(/[.,?!]$/.test(x)?1.6:0))/n*D,r=[t,t+k,x];t+=k;return r})}
