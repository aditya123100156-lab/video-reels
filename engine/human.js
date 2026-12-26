// Manusia v2: tubuh dipahat sebagai SDF dalam pose A, lalu digerakkan rangka tulang (skinning).
// Satuan meter, +Y atas, +Z depan karakter, +X kiri layar kalau karakter menghadap kamera = sisi "1".
import {THREE,V,clamp,lerp,ss,sd,sdfMesh,Loft,Limb,mat,rng,fbm,noise3,canvasTex} from './lib.js';
const C=c=>new THREE.Color(c);const {ell,cap,box,u,sub}=sd;const A3=v=>[v.x,v.y,v.z];
/* ---------- ukuran ---------- */
export function dims(o){const f=o.sex==='f',b=o.build??1;
  const D=f?{f,ankle:.075,knee:.455,hip:.865,waist:1.03,chest:1.19,shY:1.335,shX:.152,hipX:.083,neck:1.40,chin:1.44,ua:.262,fa:.236,b,headS:.93}
           :{f,ankle:.08,knee:.485,hip:.925,waist:1.09,chest:1.27,shY:1.44,shX:.182,hipX:.088,neck:1.505,chin:1.548,ua:.288,fa:.258,b,headS:.97};
  D.headY=D.chin+.112*D.headS;D.k=(o.height||(f?1.65:1.78))/(f?1.65:1.78);D.ang=.72;return D}
const armDir=s=>V(s*Math.sin(.72),-Math.cos(.72),0);
/* ---------- SDF badan ---------- */
function ellR(p,c,r,d){ // elipsoid memanjang sepanjang arah d (unit) radius r=[tebal,panjang,dalam(z)]
  const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];const a=x*d[0]+y*d[1]+z*d[2];const ox=x-a*d[0],oy=y-a*d[1],oz=z-a*d[2];const side=Math.hypot(ox,oy);return ell([side,a,oz],[0,0,0],r)}
function parts(D){const f=D.f,b=D.b,h=D.hip,W=D.waist,Ch=D.chest,S=D.shY;const a=[Math.sin(D.ang),-Math.cos(D.ang),0];const at=t=>[D.shX+a[0]*t,S+a[1]*t,0];const el=at(D.ua),wr=at(D.ua+D.fa);
  const torso=p=>{const q=[Math.sqrt(p[0]*p[0]+5e-4)-.004,p[1],p[2]];let d;
    if(f){d=ell(p,[0,Ch+.02,-.004],[.122*b,.165,.09*b]);d=u(d,ell(p,[0,W,.002],[.105*b,.13,.08*b]),.09);d=u(d,ell(p,[0,h+.035,-.008],[.146*b,.105,.1*b]),.09);
      d=u(d,ell(q,[.06,Ch+.035,.062],[.056,.056,.046]),.045);d=u(d,ell(q,[.068,h-.03,-.052],[.082,.085,.07]),.05)}
    else{d=ell(p,[0,Ch+.03,-.004],[.15*b,.19,.106*b]);d=u(d,ell(p,[0,W-.005,.004],[.133*b,.14,.098*b]),.09);d=u(d,ell(p,[0,h+.03,-.004],[.146*b,.105,.104*b]),.08);
      d=u(d,ell(q,[.072,Ch+.075,.066],[.077,.055,.034]),.04);d=u(d,ell(q,[.115,Ch+.02,-.03],[.052,.13,.062]),.06);d=u(d,ell(q,[.066,h-.02,-.055],[.08,.085,.066]),.05)}
    // trapezius, selangka, belikat
    d=u(d,cap(q,[.022,D.neck+.035,-.022],[D.shX-.03,S+.022,-.012],f?.026:.036,f?.026:.034),.06);d=u(d,cap(q,[.018,S+.03,.052],[D.shX-.03,S+.03,.02],.011,.012),.035);
    d=u(d,ell(q,[.075,S-.1,-.075],[.06,.085,.03]),.05);return d};
  const neck=p=>{const q=[Math.abs(p[0]),p[1],p[2]];let d=cap(p,[0,D.neck-.05,-.014],[0,D.chin+.05,-.004],f?.0455:.0525,f?.043:.0515);d=u(d,cap(q,[.044,D.chin+.045,-.02],[.012,D.neck-.028,.046],.011,.009),.03);if(!f)d=u(d,ell(p,[0,D.neck+.022,.05],[.012,.016,.012]),.02);return d};
  const mA=f?.86:1; // tebal lengan
  const arm=p=>{const q=[Math.abs(p[0]),p[1],p[2]];const T=.0+D.ua,m=mA*b;
    let d=cap(q,at(0),at(T),.043*m,.034*m);d=u(d,ellR(q,at(.035),[.055*m,.085,.057*m],a),.04); // deltoid
    const bi=at(T*.56),tr=at(T*.5);bi[2]=.016;tr[2]=-.018;d=u(d,ellR(q,bi,[.034*m,.082,.031*m],a),.025);d=u(d,ellR(q,tr,[.034*m,.092,.032*m],a),.025);
    const eb=at(T);eb[2]=-.022;d=u(d,ell(q,eb,[.02*m,.02*m,.017*m]),.03);
    const f1=at(T+D.fa*.27),w0=at(T+D.fa*.72);d=u(d,cap(q,at(T),w0,.033*m,.026*m),.03);d=u(d,ellR(q,[f1[0]+.008,f1[1]+.006,.007],[.04*m,.088,.036*m],a),.03);
    // pergelangan pipih (lebar searah z)
    const wz=q.slice();d=u(d,box3(wz,at(T+D.fa*.86),a,[.0195*m,D.fa*.17,.0275*m],.017*m),.03);return d};
  const leg=p=>{const q=[Math.abs(p[0]),p[1],p[2]];const K=[D.hipX+.004,D.knee,.004],H=[D.hipX,h-.02,0],An=[D.hipX+.004,D.ankle+.01,-.012];const m=b*(f?1.0:1);
    let d=cap(q,H,K,.082*m,.05*m);d=u(d,ell(q,[D.hipX+.012,lerp(h,D.knee,.42),.022],[.062*m,.17,.058*m]),.04);d=u(d,ell(q,[D.hipX-.01,lerp(h,D.knee,.4),-.025],[.058*m,.17,.055*m]),.04);
    d=u(d,ell(q,[K[0],K[1]+.005,.034],[.034*m,.042,.024*m]),.03);d=u(d,cap(q,K,An,.046*m,.03*m),.03);d=u(d,ell(q,[K[0]+.006,lerp(D.knee,D.ankle,.3),-.03],[.045*m,.1,.042*m]),.035);d=u(d,ell(q,[An[0],An[1],0],[.034,.02,.028]),.02);return d};
  return{torso,neck,arm,leg,at,el,wr,a}}
function box3(p,c,d,h,r){const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];const a=x*d[0]+y*d[1];const s=-x*d[1]+y*d[0];return box([s,a,z],[0,0,0],h,r)}
/* ---------- tangan (lokal: -Y jari, +Z telapak, +X jempol) ---------- */
export const FN=['i','m','r','k'];
function handSpec(f){const s=f?.9:1;const F=[[.0285,-.088,.0425,.0255,.0205],[.0095,-.0925,.047,.029,.022],[-.0095,-.0885,.043,.027,.0212],[-.027,-.08,.0335,.0205,.0188]];const sp=[.07,.012,-.045,-.12];
  return{s,F:F.map(([x,y,a,b,c],i)=>{const dx=Math.sin(sp[i]),dy=-Math.cos(sp[i]);const J=[[x*s,y*s,0]];for(const l of[a,b,c]){const q=J.at(-1);J.push([q[0]+dx*l*s,q[1]+dy*l*s,q[2]+.0015])}return{J,d:[dx,dy,0],r:(i===3?.0078:.0092)*s}}),
    T:{J:[[.021*s,-.02*s,.006],[.046*s,-.05*s,.016],[.0625*s,-.081*s,.021],[.071*s,-.108*s,.0235]],r:.0112*s}}}
function handF(H){const s=H.s;return p=>{let d=box(p,[0,-.052*s,0],[.0405*s,.044*s,.0125*s],.0122*s);d=u(d,box(p,[.001,-.012*s,0],[.0275*s,.034*s,.0165*s],.0155*s),.02);
  d=u(d,ell(p,[.026*s,-.036*s,.0125*s],[.0175*s,.032*s,.0135*s]),.014);d=u(d,ell(p,[-.026*s,-.048*s,.0085*s],[.0135*s,.036*s,.0115*s]),.014);
  for(const F of H.F){const J=F.J;d=u(d,cap(p,[J[0][0]*.72,J[0][1]*.45,-.0035],J[0],.0085*s,F.r*1.06),.012);let g=1e9;for(let i=0;i<3;i++){g=u(g,cap(p,J[i],J[i+1],F.r*(1.02-.07*i),F.r*(.95-.07*i)),.003);if(i)g=u(g,ell(p,[J[i][0],J[i][1],J[i][2]-.0012],[F.r*1.02,F.r*1.0,F.r*1.04]),.004)}d=u(d,g,.007);d=u(d,ell(p,[J[0][0],J[0][1]+.002,-.0052],[.0085*s,.0095*s,.0075*s]),.008)}
  const T=H.T.J;let g=1e9;for(let i=0;i<3;i++)g=u(g,cap(p,T[i],T[i+1],H.T.r*(1.16-.12*i),H.T.r*(1.04-.12*i)),.006);return u(d,g,.014)}}
/* ---------- kepala ---------- */
function headF(o){return p=>{const ax=Math.abs(p[0]),q=[ax,p[1],p[2]];
  let d=ell(p,[0,.036,-.014],[.0775,.096,.098]);d=u(d,ell(p,[0,-.012,.02],[o.cheek,.068,.069]),.05); // tengkorak, tengah wajah
  d=u(d,cap(q,[o.jaw,-.052,-.008],[.0145,-.099+o.up,.053],.02,.0165),.042);d=u(d,ell(p,[0,-.094+o.up,.056],[o.chin,.0175,.019]),.026); // rahang, dagu
  d=u(d,ell(q,[.05,-.004,.05],[.024,.014,.021]),.03);d=u(d,ell(q,[.034,-.03,.06],[.021,.02,.0175]),.03); // tulang pipi, pipi
  d=sub(d,ell(q,[.034,.0115,.104],[.024,.0165,.0215]),.02); // rongga mata
  d=u(d,cap(q,[.012,.0335,.0865],[.05,.035,.071],.0058*o.brow,.004*o.brow),.022);
  d=u(d,cap(p,[0,.02,.083],[0,-.017,.102],.0052,.0072*o.nose),.014);d=u(d,ell(p,[0,-.0205,.1015],[.0092*o.nose,.0085,.0088]),.008);d=u(d,ell(q,[.0112*o.nose,-.0235,.0925],[.0068,.0062,.0085]),.007);
  d=sub(d,ell(q,[.0062*o.nose,-.0305,.0965],[.0033,.0028,.0045]),.003);d=sub(d,cap(p,[0,-.033,.097],[0,-.043,.095],.0022),.006); // lubang hidung, philtrum
  d=u(d,ell(p,[0,-.056,.078],[.027,.015,.0155]),.02);
  let e=ell(q,[.0835,-.001,-.012],[.0095,.031,.0185]);e=sub(e,ell(q,[.0935,.002,-.006],[.0065,.0205,.0105]),.006);e=u(e,cap(q,[.0865,-.024,-.004],[.0835,-.03,-.004],.0055),.006);return u(d,e,.01)}}
const FACE={m:{jaw:.041,chin:.0215,cheek:.063,nose:1.08,brow:.9,up:0},f:{jaw:.038,chin:.0195,cheek:.0615,nose:.88,brow:.55,up:.005}};
const gc={};const once=(k,f)=>gc[k]||(gc[k]=f(),gc[k].keep=true,gc[k]);
function eyeTex(col){return canvasTex('eye2'+col,512,256,(g,w,h)=>{g.fillStyle='#f3eee8';g.fillRect(0,0,w,h);const x=w*.25,y=h/2,R=35;const q=g.createRadialGradient(x,y,3,x,y,R);q.addColorStop(0,'#0d0704');q.addColorStop(.4,'#0d0704');q.addColorStop(.47,col);q.addColorStop(.82,col);q.addColorStop(1,'#120b08');g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,7);g.fill()})}
/* ---------- rangka & bobot ---------- */
const BN=['pel','spi','che','nec','hea'];for(const s of[0,1]){for(const n of['cla','ua','fa','fb','han','thi','shi','foo','toe'])BN.push(n+s);for(const f of['i','m','r','k','t'])for(const k of[0,1,2])BN.push('f'+f+k+s)}
const BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
function setWeights(g,fn){const P=g.attributes.position,n=P.count,I=new Uint16Array(n*4),Wt=new Float32Array(n*4);for(let i=0;i<n;i++){const w=fn([P.getX(i),P.getY(i),P.getZ(i)]);const e=Object.entries(w).filter(q=>q[1]>1e-3).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=e.reduce((q,x)=>q+x[1],0);e.forEach(([k,v],j)=>{I[i*4+j]=BI[k];Wt[i*4+j]=v/s})}g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Wt,4));return g}
function bodyWeights(D,B,only){return p=>{const s=p[0]<0?0:1,q=[Math.abs(p[0]),p[1],p[2]];const W={};const y=p[1];
  const add=(k,v)=>{if(v>0)W[k]=(W[k]||0)+v};
  // lengan?
  const al=(q[0]-D.shX)*B.a[0]+(y-D.shY)*B.a[1];const dT=B.torso(p),dA=B.arm(p);let arm=only==='arm'?1:only==='leg'?0:ss(-.022,.03,dT-dA)*ss(-.05,.03,al+.0);if(only==='arm')arm=ss(-.05,.03,al);
  if(arm>0){const fa=ss(-.042,.042,al-D.ua),ha=ss(-.018,.018,al-D.ua-D.fa+.004);const tw=ss(.25,.85,(al-D.ua)/D.fa);add('ua'+s,arm*(1-fa));add('fa'+s,arm*fa*(1-ha)*(1-tw));add('fb'+s,arm*fa*(1-ha)*tw);add('han'+s,arm*fa*ha)}
  let r=1-arm;if(r<=0)return W;
  const lg=only==='arm'?0:ss(.055,-.075,y-(D.hip-.01)-(q[0]-D.hipX)*.35);if(lg>0){const kn=ss(.05,-.05,y-D.knee),an=ss(.018,-.018,y-D.ankle-.03);const o=ss(-.02,.02,p[0]);for(const[k,m]of[[1,o],[0,1-o]]){add('thi'+k,r*lg*m*(1-kn));add('shi'+k,r*lg*m*kn*(1-an));add('foo'+k,r*lg*m*kn*an)}r*=1-lg}
  const sp=ss(D.waist-.1,D.waist+.03,y),ch=ss(D.waist+.02,D.chest+.02,y),nk=ss(D.neck-.02,D.neck+.03,y)*ss(.105,.06,q[0]),hd=ss(D.chin-.015,D.chin+.04,y);
  const cl=ss(.035,D.shX-.02,q[0])*ss(D.shY-.13,D.shY-.0,y);
  add('pel',r*(1-sp));add('spi',r*sp*(1-ch));const c=r*sp*ch;add('hea',c*nk*hd);add('nec',c*nk*(1-hd));add('cla'+s,c*(1-nk)*cl);add('che',c*(1-nk)*(1-cl));return W}}
function handWeights(H,s){return p=>{const W=handW0(H,s,p);const ha=ss(-.018,.018,-p[1]+.004);for(const k in W)W[k]*=ha;W['fb'+s]=(1-ha);return W}}
function handW0(H,s,p){{const W={};let best=null,bd=1e9;const seg=(J,i)=>cap(p,J[i],J[i+1],.001);for(let k=0;k<4;k++){const J=H.F[k].J;const d=Math.min(seg(J,0),seg(J,1),seg(J,2));if(d<bd){bd=d;best=[FN[k],J,H.F[k].d]}}
  const T=H.T.J,dt=Math.min(seg(T,1),seg(T,2));const isT=dt<bd&&p[0]>.02*H.s;const J=isT?T:best[1],n=isT?'t':best[0];const al=(i)=>{const a=J[i],b=J[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);return((p[0]-a[0])*dx+(p[1]-a[1])*dy+(p[2]-a[2])*dz)/L};
  let f0;if(isT||(p[0]>.026*H.s&&dt<.022)){const tJ=T;const a=(p[0]-tJ[0][0])*.63+(p[1]-tJ[0][1])*-.76;f0=ss(-.004,.024,a)*ss(.024,.014,dt<seg(T,0)?dt:seg(T,0));if(isT){const a1=ss(-.007,.007,al(1)),a2=ss(-.006,.006,al(2));W['ft0'+s]=f0*(1-a1);W['ft1'+s]=f0*a1*(1-a2);W['ft2'+s]=f0*a1*a2;W['han'+s]=1-f0;return W}W['ft0'+s]=f0;W['han'+s]=1-f0;return W}
  f0=ss(-.012,.008,al(0));const a1=ss(-.0065,.0065,al(1)),a2=ss(-.0055,.0055,al(2));W['f'+n+'0'+s]=f0*(1-a1);W['f'+n+'1'+s]=f0*a1*(1-a2);W['f'+n+'2'+s]=f0*a1*a2;W['han'+s]=1-f0;return W}}
/* ---------- pose jari: [pangkal, tengah, ujung] per jari i m r k, jempol [dalam, tekuk, ujung] ---------- */
export const HP={relax:{f:[[.28,.38,.22],[.36,.44,.26],[.42,.48,.28],[.46,.5,.3]],t:[.12,.18,.15],sp:0},flat:{f:[[.05,.08,.04],[.05,.08,.04],[.06,.09,.04],[.08,.1,.05]],t:[-.05,.05,.02],sp:.2},splay:{f:[[-.06,.08,.05],[-.05,.08,.05],[-.05,.08,.05],[-.02,.1,.05]],t:[-.4,.02,0],sp:1},
  grip:{f:[[1.1,1.35,.7],[1.18,1.4,.75],[1.22,1.42,.78],[1.25,1.4,.8]],t:[.62,.62,.55],sp:0},point:{f:[[.02,.06,.03],[1.25,1.45,.85],[1.32,1.5,.9],[1.36,1.5,.9]],t:[.7,.7,.5],sp:0},hold:{f:[[.42,.62,.42],[.44,.66,.44],[.46,.68,.46],[.5,.7,.48]],t:[.25,.25,.2],sp:.15},edge:{f:[[1.3,.12,.08],[1.32,.12,.08],[1.33,.12,.08],[1.33,.14,.08]],t:[.1,.05,.02],sp:.1}};
/* ---------- karakter ---------- */
export class Human{
  constructor(o){o=this.o=Object.assign({sex:'m',skin:'#c98f68',hair:'#1c1410',style:'short',iris:'#4a2d1a',top:'#3f6f8c',bottom:'#3b4252',shoe:'#e9e6df',sleeve:'short',trim:null},o);
    const D=this.D=dims(o),B=this.B=parts(D),f=D.f;this.f=f;this.group=new THREE.Group();const R=this.root=new THREE.Group();R.scale.setScalar(D.k);this.group.add(R);const key=[o.sex,o.build??1].join();
    const rnd=[o.seed||1];const sk=C(o.skin);
    this.skinM=mat('#fff',{vertexColors:true,roughness:.5,sheen:.45,sheenColor:C('#ff8f6a'),sheenRoughness:.45,clearcoat:.1,clearcoatRoughness:.45});
    const red=C('#c4513f');const tint=(c,k)=>c.lerp(red,k);
    const fabric=(col,x={})=>mat('#fff',{vertexColors:true,roughness:.86,sheen:.5,sheenColor:C(col).lerp(C('#fff'),.4),sheenRoughness:.6,...x});
    const cloth=col=>{const a=C(col);return p=>{const n=fbm(p[0]*9,p[1]*9,p[2]*9+3);const w=noise3(p[0]*420,p[1]*420,p[2]*420);return a.clone().multiplyScalar(.9+.16*n+.07*(w-.5))}};
    // tulang datar (tanpa induk); tiap tulang = titik sendi pada pose istirahat
    const J=this.J0={};const hd=this.H=handSpec(f);J.pel=V(0,D.hip+.02,0);J.spi=V(0,D.waist-.03,0);J.che=V(0,D.chest-.06,-.005);J.nec=V(0,D.neck,-.012);J.hea=V(0,D.chin+.02,-.008);
    for(const s of[0,1]){const k=s?1:-1,a=armDir(k);J['cla'+s]=V(k*.022,D.shY+.02,.015);J['ua'+s]=V(k*D.shX,D.shY,0);J['fa'+s]=J['ua'+s].clone().addScaledVector(a,D.ua);J['fb'+s]=J['fa'+s].clone();J['han'+s]=J['ua'+s].clone().addScaledVector(a,D.ua+D.fa);
      J['thi'+s]=V(k*D.hipX,D.hip,0);J['shi'+s]=V(k*(D.hipX+.004),D.knee,.004);J['foo'+s]=V(k*(D.hipX+.004),D.ankle,-.012);J['toe'+s]=V(k*(D.hipX+.008),.028,.098);
      // basis tangan istirahat: jari = a, telapak ke arah badan, jempol ke depan
      const fd=a.clone(),pm=V(-k*Math.cos(.72),-Math.sin(.72),0);const Bh=new THREE.Matrix4().makeBasis(V(0,0,1),fd.clone().negate(),pm);this['Bh'+s]=Bh;const tr=q=>V(...q).applyMatrix4(Bh).add(J['han'+s]);
      hd.F.forEach((F,i)=>[0,1,2].forEach(j=>J['f'+FN[i]+j+s]=tr(F.J[j])));[0,1,2].forEach(j=>J['ft'+j+s]=tr(hd.T.J[j]))}
    this.bone={};const bones=BN.map(n=>{const b=new THREE.Bone();b.position.copy(J[n]);R.add(b);this.bone[n]=b;return b});R.updateMatrixWorld(true);const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(J[n].clone().negate()));const skel=this.skel=new THREE.Skeleton(bones,inv);
    const add=(g,m)=>{const s=new THREE.SkinnedMesh(g,m);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;R.add(s);s.bind(skel,new THREE.Matrix4());return s};this.add=add;
    // ---- kulit: leher+dada atas, lengan, tangan
    const long=o.sleeve==='long',cutS=D.ua*(o.cut||.62);
    const nb=(p)=>u(B.neck(p),B.torso(p),.055);
    const ng=once('neck'+key+o.skin,()=>setWeights(sdfMesh(p=>Math.max(nb(p),D.shY-.035-p[1],p[1]-D.chin-.06,Math.abs(p[0])-.13),[-.15,D.shY-.05,-.13],[.15,D.chin+.07,.13],.0062,p=>tint(sk.clone().multiplyScalar(lerp(.86,1,ss(D.chin+.02,D.neck,p[1]))),.05)),bodyWeights(D,B)));this.neckMesh=add(ng,this.skinM);
    const w0=D.ua+D.fa;const along=(p)=>(Math.abs(p[0])-D.shX)*B.a[0]+(p[1]-D.shY)*B.a[1];
    const hf=handF(hd);const toH=(p,s)=>{const q=V(...p).sub(J['han'+s]);const e=this['Bh'+s].elements;return[q.x*e[0]+q.y*e[1]+q.z*e[2],q.x*e[4]+q.y*e[5]+q.z*e[6],q.x*e[8]+q.y*e[9]+q.z*e[10]]};
    for(const s of[0,1]){const k=s?1:-1;const full=p=>{const al=along(p);const a=B.arm(p);return al>w0-.09?u(a,hf(toH(p,s)),.022):a};const E=J['han'+s];const from=long?w0-.07:cutS-.05;const c0=J['ua'+s].clone().addScaledVector(armDir(k),from);
      const lo=[Math.min(c0.x,E.x)-.075,E.y-.03,-.075],hi=[Math.max(c0.x,E.x)+.075,c0.y+.075,.075];
      add(once('arm'+key+s+long+cutS+o.skin,()=>setWeights(sdfMesh(p=>Math.max(full(p),along(p)-w0-.004,from-along(p)),lo,hi,.0058,p=>{const c=sk.clone();const e=Math.exp(-(((along(p)-D.ua)/.03)**2))*(p[2]<-.01?1:0);tint(c,.18*e);const n=noise3(p[0]*60,p[1]*60,p[2]*60);return c.multiplyScalar(.96+.07*n)}),bodyWeights(D,B,'arm'))),this.skinM);
      // tangan digambar halus di ruang lokal lalu dipindah
      add(once('hand'+f+s+o.skin+key,()=>{const g=sdfMesh(p=>{const w=V(...p).applyMatrix4(this['Bh'+s]).add(E);return Math.max(u(hf(p),B.arm([w.x,w.y,w.z]),.022),p[1]-.012)},[-.056,-.222,-.036],[.09,.024,.048],.0031,p=>{const c=sk.clone();
          for(const F of hd.F){for(let i=0;i<3;i++){const j=F.J[i];const dd=(p[0]-j[0])**2+(p[1]-j[1])**2;if(p[2]<.002)tint(c,(i?.24:.2)*Math.exp(-dd/.00005))}const t=F.J[3],nd=((p[0]-t[0])/.0062)**2+((p[1]-t[1]-.003)/.0082)**2;if(p[2]<t[2]-.0042&&nd<1)c.lerp(C('#f3cdbb'),.62);else if(Math.hypot(p[0]-t[0],p[1]-t[1])<.011)tint(c,.12)}
          const T=hd.T.J[3];if(p[2]<T[2]-.004&&((p[0]-T[0]+.001)/.0075)**2+((p[1]-T[1]-.003)/.0095)**2<1)c.lerp(C('#f3cdbb'),.6);if(p[2]>.006)tint(c.lerp(C('#fff'),.06),.1);return c});
        setWeights(g,handWeights(hd,s));g.applyMatrix4(new THREE.Matrix4().makeTranslation(E).multiply(this['Bh'+s]));if(this['Bh'+s].determinant()<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}}return g}),this.skinM)}
    // tangan kiri & kanan memakai basis yang tercermin: indeks segitiga dibalik bila determinan negatif
    R.children.forEach(m=>{});
    // ---- baju
    const hem=D.hip-(o.hem??(f?.02:.035));const sl=long?w0-.03:cutS;const loose=o.loose??1;
    const foldT=p=>{const q=[Math.abs(p[0]),p[1],p[2]];const s=p[0]<0?3.1:0;let d=0;const n=noise3(p[0]*7,p[1]*7,p[2]*7);const r=Math.hypot(q[0]-D.shX+.03,p[1]-D.shY+.085);const an=Math.atan2(p[1]-D.shY+.085,q[0]-D.shX+.03);d+=.0042*Math.sin(an*8+n*5+s)*Math.exp(-r/.085)*ss(.01,.05,r);
      const wa=ss(D.waist+.1,D.waist-.06,p[1]);d+=(f?.0008:.0036)*wa*Math.sin(p[1]*62+Math.sin(p[0]*17+s)*1.8+n*6+(p[2]>0?0:2))*ss(.02,.12,q[0]+.05*n);d+=.0022*Math.sin(p[1]*24+p[0]*30+n*7);
      const al=along(p);if(long){d+=.0042*Math.exp(-(((al-D.ua)/.055)**2))*Math.sin(al*150+p[2]*40+n*4);d+=.003*ss(D.ua+.1,w0-.05,al)*Math.sin(al*170+n*5)}return d*loose};
    const armC0=(p)=>{const q=[Math.abs(p[0]),p[1],p[2]];const e=long?cap(q,B.at(D.ua*.9),B.at(sl),.043*(f?.88:1)*(o.build??1),.036*(f?.9:1)):cap(q,B.at(D.ua*.2),B.at(sl+.01),.058*(f?.88:1)*(o.build??1),.059*(f?.88:1)*(o.build??1));return u(B.arm(p)-.0075,e,.025)};
    const armC=p=>Math.max(armC0(p),along(p)-sl);const cy=D.shY+(f?.064:.07),ct=Math.cos(.42),sn=Math.sin(.42);const hc=p=>(p[1]-cy)*ct+p[2]*sn-2.6*p[0]*p[0];const isCol=p=>Math.abs(p[0])<.13?ss(.0115,.007,Math.hypot(nb(p)-.006,hc(p)*.6)):0;const drape=p=>{const bb=o.build??1;return f?cap3(p,D.chest+.09,hem-.06,[.1*bb,.158*bb],[.07*bb,.115*bb]):cap3(p,D.chest+.1,hem-.06,[.14*bb,.158*bb],[.095*bb,.118*bb])};
    const shirt=p=>{let d=u(B.torso(p)-.0085,drape(p),.07);d=Math.min(d,nb(p)-.0095);d=u(d,armC(p),.05);d+=foldT(p);const al=along(p);if(p[1]<D.hip+.12)d=u(d,B.leg(p)-.0135+foldT(p),.03);d=Math.max(d,hem-p[1]);if(Math.abs(p[0])<.14){d=Math.max(d,hc(p));d=u(d,Math.hypot(nb(p)-.006,hc(p)*.6)-.0066,.004)}return d};
    const inner=p=>(Math.abs(p[0])>D.shX+.02&&along(p)>sl-.004&&B.arm(p)<.012)||(hc(p)>-.003&&nb(p)<.002);
    const sx=long?B.at(sl)[0]+.06:B.at(sl)[0]+.075;const ly=long?Math.min(hem,B.at(sl)[1])-.03:hem-.03;
    if(!o.noTop)this.top=add(once('top'+key+o.top+long+hem+sl+loose+(o.stripe||'')+(o.trim||''),()=>setWeights(sdfMesh(shirt,[-sx,ly,-.17],[sx,D.neck+.045,.17],.006,(()=>{const k=cloth(o.top),t=o.trim&&C(o.trim),st=o.stripe&&C(o.stripe);return p=>{const c=k(p);const al=along(p);if(inner(p))return c.multiplyScalar(.3);if(t){c.lerp(t,Math.max(isCol(p),Math.abs(p[0])>D.shX+.02?ss(sl-.024,sl-.018,al):0))};if(st&&Math.abs(p[0])<.3&&((p[1]*1000|0)%62)<20)c.lerp(st,.9);if(!t)c.multiplyScalar(1-.12*isCol(p));if(p[1]<hem+.013)c.multiplyScalar(.88);return c}})()),bodyWeights(D,B))),fabric(o.top));
    // ---- celana
    const bb=o.build??1;const ptop=D.waist-.045,pb=D.ankle-.02;const wide=o.wide??1;const legC=p=>{const q=[Math.abs(p[0]),p[1],p[2]];return cap(q,[D.hipX+.004,D.knee+.09,-.002],[D.hipX+.007,pb-.05,-.006],.066*bb*wide,.055*wide)};
    const pants=p=>{const q=[Math.abs(p[0]),p[1],p[2]];const s=p[0]<0?2:0;let d=u(B.leg(p)-.009,legC(p),.03);if(p[1]>D.knee+.1)d=u(d,B.torso(p)-.004,.045);const n=noise3(p[0]*8+s,p[1]*8,p[2]*8);
      d+=.0042*Math.exp(-(((p[1]-D.knee)/.06)**2))*Math.sin(p[1]*118+Math.abs(p[2])*46+n*4)+.0046*ss(D.ankle+.14,D.ankle+.03,p[1])*Math.sin(p[1]*128+q[0]*30*(p[2]>0?1:-1)+n*5)+.0035*Math.exp(-(((p[1]-D.hip+.045)/.05)**2))*Math.sin(Math.atan2(p[1]-D.hip+.1,q[0])*11+n*3)*(p[2]>0?1:.4)+.0015*Math.sin(p[1]*30+n*7);
      d=Math.max(d,p[1]-ptop,pb-p[1]);d=Math.max(d,-Math.max(cap(q,[D.hipX+.006,pb+.02,-.008],[D.hipX+.006,pb-.1,-.006],.047*wide),p[1]-pb-.03));return d};
    this.bot=add(once('bot'+key+o.bottom+wide,()=>setWeights(sdfMesh(pants,[-.2,pb-.02,-.17],[.2,ptop+.02,.17],.0082,(()=>{const k=cloth(o.bottom);return p=>{const c=k(p);if(p[1]>ptop-.035)c.multiplyScalar(.8);const sm=Math.abs(Math.abs(p[0])-D.hipX-.05-(p[1]-D.knee)*.03);return c}})()),bodyWeights(D,B,'leg'))),fabric(o.bottom));
    // ---- sepatu
    const shoe=p=>{const q=[Math.abs(p[0])-D.hipX-.006,p[1],p[2]+.012-.0];const s=f?.92:1;let d=u(ell(q,[.002,.034,.128*s],[.044*s,.034,.066*s]),cap(q,[0,.052,-.012],[0,.04,.09*s],.041*s,.039*s),.035);d=u(d,ell(q,[0,.075,-.012],[.039*s,.04,.05*s]),.025);d=u(d,ell(q,[0,.045,-.045],[.034*s,.042,.028*s]),.02);
      let so=box([q[0],q[1],q[2]],[.001,.0125,.05*s],[.0455*s,.0125,.13*s],.012);const wst=1-.14*Math.exp(-(((q[2]-.035)/.04)**2));so=Math.max(so,Math.abs(q[0])-.0455*s*wst*Math.sqrt(clamp(1-Math.max(0,(q[2]-.09*s)/(.092*s))**2.4-Math.max(0,(-.03*s-q[2])/(.052*s))**2.6,0,1)));d=u(d,so,.006);
      for(let i=0;i<4;i++){const z=.055+i*.017;d=u(d,cap(q,[-.017,.083-i*.0072,z],[.017,.083-i*.0072,z],.0034),.003)}return Math.max(d,-p[1],p[1]-.105)};
    this.shoes=add(once('shoe'+key+o.shoe,()=>setWeights(sdfMesh(shoe,[-.17,-.008,-.125],[.17,.115,.2],.0056,p=>p[1]<.024?C(o.sole||'#f4f1ea'):C(o.shoe).multiplyScalar(.93+.1*noise3(p[0]*50,p[1]*50,p[2]*50))),p=>{const s=p[0]<0?0:1;const t=ss(.075,.115,p[2]);return{['toe'+s]:t,['foo'+s]:1-t}})),mat('#fff',{vertexColors:true,roughness:.6}));
    this.buildHead(sk,tint);this.pose({})}
  buildHead(sk,tint){const o=this.o,f=this.f,D=this.D;const H=this.head=new THREE.Group();this.root.add(H);const P=Object.assign({},FACE[o.sex],o.face||{}),F=headF(P);const id=o.sex+JSON.stringify(o.face||{});
    const beard=o.beard||0;const hg=once('hd2'+id+o.skin+beard,()=>sdfMesh(F,[-.11,-.13,-.125],[.11,.14,.125],.0044,p=>{const c=sk.clone(),ax=Math.abs(p[0]);tint(c,(f?.2:.12)*Math.exp(-((ax-.044)**2+(p[1]+.026)**2)/.0005)*(p[2]>0?1:0));tint(c,.15*Math.exp(-(ax*ax+(p[1]+.02)**2)/.00015)*(p[2]>.08?1:0));if(ax>.078)tint(c,.14);
      c.multiplyScalar(1-.07*Math.exp(-((ax-.034)**2/.0004+(p[1]-.012)**2/.0002))*(p[2]>.04?1:0));if(!f){const bz=ss(-.035,-.06,p[1])*(p[2]>-.01?1:0)+Math.exp(-((ax/.024)**2+((p[1]+.0385)/.006)**2))*(p[2]>.05?1:0);c.lerp(C(o.hair),clamp(bz)*(.1+beard*.55)*(.75+.5*noise3(p[0]*300,p[1]*300,p[2]*300)))}return c}));
    const hm=new THREE.Mesh(hg,this.skinM);hm.castShadow=hm.receiveShadow=true;H.add(hm);const fc={};const fz=this.fz=(x,y)=>{const k=(Math.round(x*2e4))+'_'+Math.round(y*2e4);if(fc[k]!==undefined)return fc[k];let z=.13;for(let i=0;i<60;i++){const d=F([x,y,z]);if(d<.0002)break;z-=d*.75}return fc[k]=z};
    this.eyes=[];const ey=mat('#fff',{map:eyeTex(o.iris),roughness:.06,clearcoat:1,clearcoatRoughness:.02});const lidM=mat(sk.clone().multiplyScalar(.95),{roughness:.55,sheen:.4,sheenColor:C('#ff8f6a')}),lash=mat('#140c08',{roughness:.7});const R=this.eR=.0188;
    for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.0335,.0108,.0678);const bb=new THREE.Group();bb.add(new THREE.Mesh(new THREE.SphereGeometry(R,32,24),ey));e.add(bb);const mk=up=>{const L=new THREE.Group();L.add(new THREE.Mesh(new THREE.SphereGeometry(R*(up?1.07:1.03),30,14,0,Math.PI*2,0,Math.PI/2),lidM));const t=new THREE.Mesh(new THREE.TorusGeometry(R*1.075,up?(f?.0017:.0010):.0009,8,30,Math.PI),up?lash:lidM);t.rotation.x=Math.PI/2;L.add(t);if(!up)L.scale.y=-1;return L};const U=mk(1),l=mk(0);e.add(U,l);e.rotation.z=s*.07;e.rotation.y=s*.1;H.add(e);this.eyes.push({bb,u:U,l,s})}
    const br=mat(C(o.hair).lerp(C('#3a2618'),.3),{roughness:.95});this.brows=[-1,1].map(s=>{const L=new Limb(br,18,8);H.add(L.mesh);return{L,s}});
    const lipM=mat(f?(o.lip||C(o.skin).lerp(C('#b23b45'),.55)):C(o.skin).lerp(C('#9c4a3f'),.42),{roughness:.42,clearcoat:.25});this.lips=[0,1].map(()=>{const l=new Loft(21,10,lipM);H.add(l.mesh);return l});this.mouthIn=new Loft(21,2,mat('#2a0a0c',{roughness:.9,side:2}));this.teeth=new Loft(21,2,mat('#efe8dc',{roughness:.3,side:2}));H.add(this.mouthIn.mesh,this.teeth.mesh);
    // rambut: arah helai mengikuti ubun-ubun
    const hairM=mat('#fff',{vertexColors:true,roughness:.62,sheen:.6,sheenColor:C(o.hair).lerp(C('#c08a5a'),.35),sheenRoughness:.35});const st=o.style;const part=o.part??.03;
    const strand=p=>{const x=p[0]-part*.6,z=p[2]+.045,y=p[1]-.03;const top=ss(.045,.085,p[1]);const a=Math.atan2(x,z);const t1=a*34+noise3(p[0]*22,p[1]*10,p[2]*22)*5+y*10*(x>0?1:-1);const t2=(p[2]*230)+Math.abs(p[0]-part)*60+noise3(p[0]*20,1,p[2]*20)*6;return lerp(Math.sin(t1),Math.sin(t2),top*.85)};this.strand=strand;
    const hair=(fn,mn,mx,c=.0044)=>{const g=once('hr'+st+f+o.hair+part,()=>sdfMesh(fn,mn,mx,c,p=>{const n=strand(p)*.5+.5,m=noise3(p[0]*160,p[1]*24,p[2]*160);return C(o.hair).lerp(C('#6b4a33'),.10*n).multiplyScalar(.7+.45*n+.3*m)}));const m=new THREE.Mesh(g,hairM);m.castShadow=m.receiveShadow=true;H.add(m);return m};
    if(st==='short'||st==='curly'||st==='crew'){const cr=st==='curly',cw=st==='crew';hair(p=>{const ax=Math.abs(p[0]);const thick=lerp(cw?.004:.0055,cw?.011:.024,ss(.03,.1,p[1]));let d=F(p)-thick;d=u(d,ell(p,[0,.05,-.018],[.0785+thick*.5,.092+thick*.55,.099+thick*.35]),.02);
        if(!cr&&!cw){d=u(d,ell(p,[-.03,.124,.05],[.05,.02,.034]),.03);d+=strand(p)*.0032*ss(.0,.06,p[1])+.004*Math.sin(p[0]*62+p[2]*38+4*noise3(p[0]*18,p[1]*18,p[2]*18))*ss(.06,.11,p[1])}if(cr){const n=Math.sin(p[0]*150+2*Math.sin(p[1]*60))*Math.sin(p[1]*150+2*Math.sin(p[2]*70))*Math.sin(p[2]*150);d+=n*.0042-.004*ss(.03,.09,p[1])}
        // garis rambut: dahi, cambang, telinga, tengkuk
        const front=p[1]-(.082-.012*ss(.03,.06,ax)+.006*Math.sin(p[0]*70));const side=ss(.05,.074,ax);const lim=p[2]>.02?lerp(front,p[1]-(.022+(p[2]-.02)*2.1),side):Math.max(p[1]+.058-ss(.045,.075,ax)*.03,-9);d=Math.max(d,-lim*.8);const ear=ell([ax,p[1],p[2]],[.088,-.002,-.01],[.022,.034,.023]);return Math.max(d,-ear)},[-.118,-.075,-.142],[.118,.172,.118],.0036)}
    if(st==='bob'||st==='pony'){hair(p=>{const ax=Math.abs(p[0]);let d=ell(p,[0,.042,-.018],[.092,.104,.108]);const face=ell(p,[part*.3,-.03,.12],[.0755,.118,.1]);const w=.0024*strand(p);
        if(st==='bob'){const y=clamp((p[1]+.1)/.14);const rr=lerp(1.04,1,y);let c=Math.max(ell([p[0],0,p[2]+.02],[0,0,0],[.096*rr,1,.098*rr]),-(p[1]+.135),p[1]-.05)-.004;d=u(d,c,.03)}
        else{d=u(d,cap(p,[0,.05,-.125],[0,-.05,-.16],.03,.034),.02);d=u(d,cap(p,[0,-.05,-.16],[0,-.155,-.135],.034,.012),.03);d=Math.max(d,-(p[1]+.055)*(p[2]>-.11?1:0)-(p[2]>-.11?0:9))}
        d+=w;d=sub(d,face,.012);if(st==='pony'){const ear=ell([ax,p[1],p[2]],[.088,-.002,-.01],[.022,.034,.024]);d=Math.max(d,-ear)}return d},[-.125,-.18,-.21],[.125,.17,.125])}
    if(o.hijab){const col=o.hijab;const hy=D.headY,hs=D.headS;const toHd=p=>[p[0]/hs,(p[1]-hy)/hs,(p[2]-.012)/hs];const hj=p=>{const q=toHd(p),ax=Math.abs(p[0]);let d=ell(q,[0,.036,-.016],[.0985,.109,.114])*hs;d=u(d,ell(q,[0,-.04,.004],[.084,.084,.086])*hs,.04);d=u(d,ell(q,[0,-.112,.012],[.068,.03,.071])*hs,.03);d=u(d,(F(q)-.0085)*hs,.012);d=u(d,cap(p,[0,D.chin+.01,-.005],[0,D.neck-.01,0],.068,.083),.04);
        d=u(d,ell(p,[0,D.shY-.03,.012],[.186,.112,.138]),.06);const n=noise3(p[0]*9,p[1]*9,p[2]*9);d+=.004*Math.sin((p[1]-D.neck)*95+ax*42*(p[2]>0?1:.2)+n*4)*ss(D.chin+.02,D.neck-.01,p[1])*ss(D.shY-.13,D.shY-.02,p[1])+.0022*Math.sin(q[1]*70+ax*90+n*4)*(p[2]<.05?1:.2);
        const face=Math.max((Math.hypot(q[0]/.057,(q[1]+.017)/.0835)-1)*.06,.034-q[2])*hs;d=sub(d,face,.012);const bt=D.shY-.13+ax*ax*1.1;d=Math.max(d,bt-p[1]);return Math.max(d,-Math.max(B_in(p),0>1?0:-9))};const B=this.B;const B_in=p=>9;
      const g=once('hij'+o.sex+col+id,()=>setWeights(sdfMesh(hj,[-.22,D.shY-.16,-.17],[.22,hy+.16,.19],.0062,p=>C(col).multiplyScalar(.93+.12*fbm(p[0]*12,p[1]*12,p[2]*12))),p=>{const h=ss(D.chin-.035,D.chin+.035,p[1]-(p[2]>.05?0:.0)),n=ss(D.neck-.06,D.neck+.01,p[1]);const s=p[0]<0?0:1;const cl=ss(.05,.13,Math.abs(p[0]))*.7;return{hea:h,nec:(1-h)*n,che:(1-h)*(1-n)*(1-cl),['cla'+s]:(1-h)*(1-n)*cl}}));this.add(g,mat('#fff',{vertexColors:true,roughness:.88,sheen:.5,sheenColor:C(col).lerp(C('#fff'),.5)}))}
    if(o.glasses){const m=mat('#1b1a1c',{roughness:.3});for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.0235,.0018,8,40),m);t.position.set(s*.0335,.009,.0985);t.rotation.y=s*.16;t.scale.y=.86;H.add(t);const a=new Limb(m,14,6);a.set(V(s*.0565,.013,.092),V(s*.08,.013,.04),V(s*.0845,.008,-.008),[.0015,.0015,.0015],.3);H.add(a.mesh)}const b=new Limb(m,14,6);b.set(V(-.011,.012,.1015),V(0,.0155,.103),V(.011,.012,.1015),[.0014,.0014,.0014],.5);H.add(b.mesh)}
    if(o.cap){const cM=mat(o.cap,{roughness:.85});const g=once('cap'+o.cap,()=>sdfMesh(p=>{let d=ell(p,[0,.05,-.014],[.0935,.102,.113]);d=Math.max(d,.058-p[1]-(p[2]>0?0:.012));let v=ell(p,[0,.062-(p[2]-.09)*.18-p[0]*p[0]*3.2,.125],[.074,.0045,.075]);v=Math.max(v,.06-p[2]);d=u(d,v,.006);d=u(d,ell(p,[0,.152,-.014],[.008,.005,.008]),.004);return d},[-.11,.035,-.14],[.11,.17,.21],.0045));const m=new THREE.Mesh(g,cM);m.castShadow=m.receiveShadow=true;H.add(m)}
    H.scale.setScalar(D.headS)}
  ik(A,T,l1,l2,hint){const d=T.clone().sub(A);let L=d.length();const mx=(l1+l2)*.9985;if(L>mx){d.multiplyScalar(mx/L);L=mx}const E=A.clone().add(d),n0=d.clone().normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-a*a,0));const n=hint.clone().addScaledVector(n0,-hint.dot(n0));if(n.lengthSq()<1e-7)n.set(0,0,1);n.normalize();return[A.clone().addScaledVector(n0,a).addScaledVector(n,h),E,n]}
  /* pose p (ruang karakter, meter; sudah termasuk skala tinggi):
     hip[x,y,z] titik panggul · hipR[yaw,pitch,roll] · chest[yaw,pitch,roll] · head[yaw,pitch,roll] · shrug
     hands[0=-x,1=+x] {p,fingers,palm,pose,el} · feet {p(pergelangan),yaw,pitch,toe,kn} · wajah: look,lid,wide,mouth,brow */
  pose(p){const D=this.D,J=this.J0,k=D.k,b=this.bone;const inK=a=>V(...a).multiplyScalar(1/k);const E=(a,o='YXZ')=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a[1]||0,a[0]||0,a[2]||0,o));
    const put=(n,pos,q)=>{b[n].position.copy(pos);b[n].quaternion.copy(q)};const child=(n,par)=>J[n].clone().sub(J[par]).applyQuaternion(b[par].quaternion).add(b[par].position);
    const hp=p.hip?inK(p.hip):V(0,D.hip,0);const qp=E(p.hipR||[0,0,0]),qc=E(p.chest||[0,0,0]);put('pel',hp.clone().add(V(0,.02,0).applyQuaternion(qp)),qp);put('spi',child('spi','pel'),qp.clone().slerp(qc,.5));put('che',child('che','spi'),qc);
    const hr=p.head||[0,0,0];const qh=qc.clone().slerp(new THREE.Quaternion(),p.headFree??.6).multiply(E(hr));put('nec',child('nec','che'),qc.clone().slerp(qh,.45));put('hea',child('hea','nec'),qh);
    this.head.quaternion.copy(qh);this.head.position.copy(V(0,D.headY,.012).sub(J.hea).applyQuaternion(qh).add(b.hea.position));
    const basis=(d,h)=>{const y=d.clone().normalize();const z=h.clone().addScaledVector(y,-h.dot(y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z))};
    const rot=(d0,h0,d1,h1)=>basis(d1,h1).multiply(basis(d0,h0).invert());this.W={};
    for(const s of[0,1]){const sg=s?1:-1,h=(p.hands&&p.hands[s])||{};const a0=armDir(sg);
      const T=h.p?inK(h.p):V(sg*(D.shX+.05),D.shY-(D.ua+D.fa)*.965,.045).sub(J.che).applyQuaternion(qc).add(b.che.position);
      // tulang selangka ikut naik saat lengan terangkat atau menjangkau
      const sh0=J['ua'+s].clone().sub(J.che).applyQuaternion(qc).add(b.che.position);const rl=T.clone().sub(sh0).applyQuaternion(qc.clone().invert());const n=rl.clone().normalize();const up=clamp((n.y+.35)*.42,0,.5)+(p.shrug||0);const fw=clamp(n.z*.3*clamp(rl.length()/.5),-.15,.34);const ln=-sg*0;
      const qcl=qc.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-sg*fw,sg*up)));put('cla'+s,child('cla'+s,'che'),qcl);const sh=child('ua'+s,'cla'+s);
      const el=h.el?V(...h.el):V(sg*.35,-.25,-1).applyQuaternion(qc);const[EL,WR,pn]=this.ik(sh,T,D.ua,D.fa,el);const du=EL.clone().sub(sh).normalize(),df=WR.clone().sub(EL).normalize();
      const pole0=V(0,0,-1);put('ua'+s,sh,rot(a0,pole0,du,pn));const qf=rot(a0,pole0,df,pn);
      const fd=h.fingers?V(...h.fingers).normalize():df.clone();const pm=h.palm?V(...h.palm):V(-sg,0,-.15).applyQuaternion(qc);const pm0=V(-sg*Math.cos(.72),-Math.sin(.72),0);const qhd=rot(a0,pm0,fd,pm);
      // puntiran lengan bawah
      const r0=pm0.clone().applyQuaternion(qf),r1=pm0.clone().applyQuaternion(qhd);r1.addScaledVector(df,-r1.dot(df)).normalize();r0.addScaledVector(df,-r0.dot(df)).normalize();const tw=Math.atan2(r0.clone().cross(r1).dot(df),r0.dot(r1));const qt=t=>new THREE.Quaternion().setFromAxisAngle(df,tw*t).multiply(qf);
      put('fa'+s,EL,qt(.15));put('fb'+s,EL,qt(.72));put('han'+s,WR,qhd);
      // jari
      const po=typeof h.pose==='object'?h.pose:HP[h.pose||'relax'];const Bh=this['Bh'+s];const lx=V(0,0,1),ly=a0.clone().negate();const cx=lx.clone().multiplyScalar(-1);// sumbu tekuk: dari jari ke telapak
      const axis=a0.clone().cross(pm0).normalize();
      FN.forEach((n,i)=>{const sp=[.17,.03,-.09,-.22][i]*(po.sp||0);const qs=new THREE.Quaternion().setFromAxisAngle(pm0,(s?1:1)*sp*(lx.clone().cross(pm0).dot(a0)>0?1:-1));let q=qhd.clone().multiply(qs),par='han'+s;for(let j=0;j<3;j++){const bn='f'+n+j+s;const pos=J[bn].clone().sub(J[par]).applyQuaternion(b[par].quaternion).add(b[par].position);q=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis,po.f[i][j]));put(bn,pos,q);par=bn}});
      {const ta=J['ft1'+s].clone().sub(J['ft0'+s]).normalize();const inw=lx.clone().negate().multiplyScalar(.75).addScaledVector(pm0,.65).normalize();const ax=ta.clone().cross(inw).normalize();let q=qhd.clone(),par='han'+s;for(let j=0;j<3;j++){const bn='ft'+j+s;const pos=J[bn].clone().sub(J[par]).applyQuaternion(b[par].quaternion).add(b[par].position);q=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ax,po.t[j]));put(bn,pos,q);par=bn}}
      this.W['w'+s]=WR.clone().multiplyScalar(k);this.W['e'+s]=EL.clone().multiplyScalar(k);this.W['s'+s]=sh.clone().multiplyScalar(k);
      // kaki
      const ft=(p.feet&&p.feet[s])||{};const hj=child('thi'+s,'pel');const yaw=ft.yaw??sg*.12+(p.hipR?p.hipR[0]*.0:0);const TT=ft.p?inK(ft.p):V(sg*(D.hipX+.012),D.ankle,-.012);const kd=ft.kn?V(...ft.kn):V(Math.sin(yaw),0.02,Math.cos(yaw));const[KN,AN,kp]=this.ik(hj,TT,D.hip-D.knee,D.knee-D.ankle,kd);const dn=V(0,-1,0),fz=V(0,0,1);
      const d1=KN.clone().sub(hj).normalize(),d2=AN.clone().sub(KN).normalize();put('thi'+s,hj,rot(dn,fz,d1,kp));put('shi'+s,KN,rot(dn,fz,d2,kp));const qf2=ft.q?E(ft.q):E([yaw,ft.pitch||0,0]);put('foo'+s,AN,qf2);put('toe'+s,child('toe'+s,'foo'+s),qf2.clone().multiply(E([0,-(ft.toe||0),0])));this.W['k'+s]=KN.clone().multiplyScalar(k);this.W['a'+s]=AN.clone().multiplyScalar(k)}
    this.face(p)}
  face(p){const lk=p.look||[0,0],lid=p.lid??0,f=this.f;for(const q of this.eyes){q.bb.rotation.set(-lk[1]*.5,lk[0]*.55,0);q.u.rotation.x=-lerp(p.wide?.8:f?.46:.35,-.16,lid);q.l.rotation.x=lerp(p.wide?.46:.33,.1,lid)}
    const b=p.brow||{};for(const{L,s}of this.brows){const U=(b.up||0)*.01,sd_=b.sad||0,an=b.angry||0;const pt=(x,y)=>V(s*x,y,this.fz(s*x,y)+.0006);const A=pt(.0135,.0428+U+sd_*.007-an*.006),M=pt(.036,.0455+U*1.1),Z=pt(.0555,.0372+U*.7-sd_*.003);L.set(A,M.clone().multiplyScalar(2).sub(A.clone().add(Z).multiplyScalar(.5)).lerp(M,.45),Z,f?[.0024,.0027,.0009]:[.0034,.0038,.0014],.6,true,true,.55)}
    const m=p.mouth||{},op=m.open||0,sm=m.smile??.1,w=(m.w||1)*(f?.0215:.0235)*(1+.12*Math.max(sm,0));const cy=f?-.054:-.0575,N=21;const up=[],lo=[],ru=[],rl=[];for(let i=0;i<N;i++){const t=i/(N-1)*2-1,x=t*w,k=1-t*t,cor=sm*.0075*t*t,cup=-Math.exp(-((t/.15)**2))*.0012;up.push(V(x,cy+cor+k*op*.007+k*.0019+cup,0));lo.push(V(x,cy+cor-k*op*.0165-k*.0021,0));ru.push(.0004+(f?.0027:.0019)*k**.65);rl.push(.0004+(f?.0034:.0027)*k**.6)}
    for(const a of[up,lo])for(const q of a)q.z=this.fz(q.x,clamp(q.y,-.078,-.04))-.0002;const X=Array(N).fill(V(0,-1,0)),Z=Array(N).fill(V(0,0,1));this.lips[0].set(up,X,Z,ru,ru.map(r=>r*.9));this.lips[1].set(lo,X,Z,rl,rl.map(r=>r*.9));
    const strip=(L,a,c,dz)=>{const P=L.g.attributes.position.array;for(let i=0;i<N;i++)for(let j=0;j<3;j++){const q=a[i].clone().lerp(c[i],j/2);P.set([q.x,q.y,Math.max(this.fz(q.x,q.y)+dz,Math.min(a[i].z,c[i].z)+dz-.001)],(i*3+j)*3)}L.g.attributes.position.needsUpdate=true;L.g.computeVertexNormals()};strip(this.mouthIn,up,lo,.0004);strip(this.teeth,up,up.map((q,i)=>q.clone().lerp(lo[i],.3)),.0009);this.mouthIn.mesh.visible=this.teeth.mesh.visible=op>.05}
}
function cap3(p,y1,y0,rx,rz){const t=clamp((p[1]-y0)/(y1-y0));const x=lerp(rx[1],rx[0],t),z=lerp(rz[1],rz[0],t);const k=Math.hypot(p[0]/x,p[2]/z);const d=(k-1)*Math.min(x,z);return Math.max(-u(-d,y1-p[1],.12),y0-p[1])}
/* ---------- berjalan: berat badan pindah, pinggul & bahu berputar berlawanan ---------- */
export function walk(h,dist,o={}){const D=h.D,k=D.k,st=(o.stride||.68)*k;const ph=dist/(st*2);const an=D.ankle*k;const feet=[0,1].map(s=>{const q=((ph+s*.5)%1+1)%1;let z,y=an,pitch=0,toe=0;const S=.6;if(q<S){const t=q/S;z=lerp(st*.6,-st*.6,t);if(t<.14){pitch=-.3*(1-t/.14);y+=Math.sin(-pitch)*.088*k}if(t>.62){const e=(t-.62)/.38;pitch=.62*e*e;toe=pitch*.95;y+=Math.sin(pitch)*.105*k;z+=(1-Math.cos(pitch))*.1}}else{const t=(q-S)/(1-S);const e=t*t*(3-2*t);z=lerp(-st*.6,st*.6,e);pitch=lerp(.62,-.3,ss(0,.8,t));if(pitch<0)y+=Math.sin(-pitch)*.088*k*ss(.7,1,t);y+=.055*k*Math.sin(t*Math.PI)*(1-t*.3)+Math.max(0,Math.sin(pitch))*.1*k*(1-t);z+=.02*(1-t)}
    return{p:[(s?1:-1)*(D.hipX*.72)*k,y,z],pitch,toe,yaw:(s?1:-1)*.08}});const c=Math.cos(ph*2*Math.PI);const c2=Math.cos(ph*4*Math.PI);const sw=Math.sin(ph*2*Math.PI);
  const arm=(s)=>{const sg=s?1:-1,a=(s?1:-1)*c*.42*(o.arm??1);return{p:[sg*(D.shX+.055)*k,(D.shY-(D.ua+D.fa)*(.955-.05*Math.max(a,0)-.0))*k,(Math.sin(a)*.42+.03)*k],el:[sg*.3,-.2,-1]}};
  return{hip:[-sw*.018*k,(D.hip-.022-.012*c2)*k,0],hipR:[-c*.13,.03,-sw*.045],chest:[c*.12,.04,sw*.025],head:[0,0,0],headFree:.85,feet,hands:[arm(0),arm(1)]}}
