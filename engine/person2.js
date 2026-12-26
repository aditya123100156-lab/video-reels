// Karakter v1.5: wajah, rambut, proporsi sama dengan character.js (gaya Betty), anatomi badan dan tangan diperbaiki.
//  kepala SDF, badan loft, anggota badan IK. Semua ukuran dalam meter.
import {THREE,PS2,V,clamp,lerp,ss,sd,sdfMesh,Loft,Limb,frames,mat,rng,fbm,noise3,canvasTex,cyl,box,brass} from './lib.js';
const C=c=>new THREE.Color(c);
function headF(o){return p=>{const ax=Math.abs(p[0]);const q=[ax,p[1],p[2]];
  let d=sd.ell(p,[0,.035,-.012],[.083,.098,.1]);
  d=sd.u(d,sd.ell(p,[0,-.034,.018],[o.jaw,.074-o.sh,.074]),.05);
  d=sd.u(d,sd.ell(p,[0,-.096+o.sh*1.6,.05],[o.chin,.02,.024]),.035);
  d=sd.u(d,sd.ell(q,[.04,-.028,.058],[.026,.024,.024]),.03);
  d=sd.sub(d,sd.ell(q,[.035,.014,.104],[.026,.019,.022]),.022);
  if(o.brow)d=sd.u(d,sd.cap(q,[.014,.037,.088],[.05,.037,.074],.006*o.brow),.024);
  d=sd.u(d,sd.cap(p,[0,.012,.088],[0,-.022,.099+.005*o.nose],.006,.0088*o.nose),.016);
  d=sd.u(d,sd.ell(q,[.0095,-.026,.096],[.0075,.006,.008]),.008);
  d=sd.u(d,sd.ell(p,[0,-.056,.082],[.026,.014,.014]),.02);
  let e=sd.ell(q,[.09,-.002,-.008],[.011,.031,.019]);e=sd.sub(e,sd.ell(q,[.1,0,-.002],[.008,.02,.011]),.008);
  return sd.u(d,e,.012)}}
const HP={jaw:.068,chin:.03,nose:.86,brow:0,sh:.007},MP={jaw:.075,chin:.04,nose:1.15,brow:.8,sh:0};
const geoC={};const once=(k,f)=>geoC[k]||(geoC[k]=f());
const JARI={relax:{c:[[.3,.4,.25],[.38,.46,.28],[.44,.5,.3],[.48,.52,.32]],sp:.2,t:[.15,.2,.15]},flat:{c:[[.06,.1,.05],[.06,.1,.05],[.07,.1,.05],[.09,.12,.06]],sp:.35,t:[0,.05,.05]},splay:{c:[[-.02,.1,.06],[-.02,.1,.06],[-.02,.1,.06],[.02,.12,.06]],sp:1,t:[-.35,0,0]},
  grip:{c:[[1.05,1.4,.8],[1.12,1.45,.85],[1.16,1.45,.85],[1.2,1.42,.85]],sp:0,t:[.55,.65,.55]},point:{c:[[.03,.08,.04],[1.2,1.5,.9],[1.28,1.52,.9],[1.32,1.5,.9]],sp:0,t:[.6,.75,.5]},hold:{c:[[.45,.65,.45],[.48,.68,.46],[.5,.7,.48],[.54,.72,.5]],sp:.2,t:[.3,.25,.2]},edge:{c:[[1.3,.12,.08],[1.32,.12,.08],[1.33,.12,.08],[1.34,.14,.08]],sp:.1,t:[.05,.05,.02]}};
function handGeo(pose,skin){return once('h2'+pose+skin,()=>{const P=JARI[pose]||JARI.relax;const F=[];const base=[[.0265,-.083],[.0088,-.088],[-.0092,-.085],[-.0262,-.076]],L=[[.04,.0245,.021],[.0445,.0275,.0225],[.0405,.0255,.0215],[.032,.0205,.019]],rr=[.0088,.0091,.0087,.0077],sp=[.16,.03,-.08,-.2];
  for(let i=0;i<4;i++){let p=[base[i][0],base[i][1],0],a=0;const s=[p];const sx=Math.sin(sp[i]*(P.sp+.25)),cx=Math.cos(sp[i]*(P.sp+.25));for(let k=0;k<3;k++){a+=P.c[i][k];const l=L[i][k];p=[p[0]+sx*Math.cos(a)*l,p[1]-cx*Math.cos(a)*l,p[2]+Math.sin(a)*l];s.push(p)}F.push([s,rr[i]])}
  // jempol: menekuk ke arah telapak
  let d=V(.62,-.74,.26).normalize();const ax=d.clone().cross(V(-.75,-.15,.65).normalize()).normalize();let q=V(.02,-.02,.006);const T=[[q.x,q.y,q.z]];[.036,.031,.025].forEach((l,k)=>{d=d.clone().applyAxisAngle(ax,P.t[k]);q=q.clone().addScaledVector(d,l);T.push([q.x,q.y,q.z])});
  const f=p=>{let d=sd.box(p,[0,-.048,0],[.0365,.041,.0128],.0125);d=sd.u(d,sd.cap(p,[0,.012,0],[0,-.026,0],.0215,.0265),.022);d=sd.u(d,sd.ell(p,[.0235,-.034,.011],[.016,.029,.013]),.014);d=sd.u(d,sd.ell(p,[-.0235,-.045,.0075],[.0125,.033,.0115]),.014);
    for(const[s,r]of F){let g=1e9;for(let i=0;i<3;i++)g=sd.u(g,sd.cap(p,s[i],s[i+1],r*(1.04-.07*i),r*(.97-.07*i)),.004);d=sd.u(d,sd.cap(p,[s[0][0]*.75,s[0][1]*.5,-.002],s[0],.009,r*1.05),.012);d=sd.u(d,g,.007)}
    let g=1e9;for(let i=0;i<3;i++)g=sd.u(g,sd.cap(p,T[i],T[i+1],.0128-i*.0012,.0116-i*.0012),.006);return sd.u(d,g,.013)};
  return sdfMesh(f,[-.075,-.21,-.05],[.1,.042,.125],.0036)})}
function shoeGeo(k){return once('s'+k,()=>sdfMesh(p=>{ // pergelangan di (0,0,0), telapak di y=-.085
  let d;if(k==='pump'){d=sd.u(sd.ell(p,[0,-.062,.105],[.036,.022,.062]),sd.cap(p,[0,-.04,-.012],[0,-.055,.07],.031,.03),.03);d=sd.sub(d,sd.ell(p,[0,-.012,.03],[.027,.032,.062]),.01);d=sd.u(d,sd.cap(p,[0,-.05,-.03],[0,-.078,-.03],.018,.013),.012)}
  else{d=sd.u(sd.ell(p,[0,-.054,.115],[.045,.034,.075]),sd.cap(p,[0,-.03,-.014],[0,-.05,.07],.042,.04),.04);d=sd.u(d,sd.ell(p,[0,-.082,.06],[.048,.02,.13]),.012)}
  return Math.max(d,-(p[1]+.085))},[-.06,-.1,-.075],[.06,.03,.21],.0055))}
function eyeTex(col){return canvasTex('eye'+col,512,256,(g,w,h)=>{g.fillStyle='#f4efe9';g.fillRect(0,0,w,h);const x=w*.25,y=h/2; // menghadap +Z pada SphereGeometry: u=.25
  const R=38;const q=g.createRadialGradient(x,y,4,x,y,R);q.addColorStop(0,'#140b06');q.addColorStop(.42,'#140b06');q.addColorStop(.5,col);q.addColorStop(.85,col);q.addColorStop(1,'#1c120c');g.fillStyle=q;g.beginPath();g.ellipse(x,y,R,R,0,0,7);g.fill()})}
const cloth=(c,dirt)=>canvasTex('cl'+c+dirt,512,512,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);const r=rng(7);if(PS2){for(let i=0;i<22;i++){const x=r()*w,y=r()*h;g.strokeStyle=`rgba(0,0,0,${.07+r()*.12})`;g.lineWidth=14+r()*22;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r()*90-45,y+40,x+r()*160-80,y+70+r()*60);g.stroke()}const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,.2)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(.8,'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=q;g.fillRect(0,0,w,h)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${r()>.5?'255,255,255':'0,0,0'},${.05*r()})`;g.fillRect(r()*w,r()*h,2,2)}if(dirt)for(let i=0;i<46;i++){const x=r()*w,y=r()*h,q=14+r()*60;const gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(18,14,12,${.2+r()*.4})`);gr.addColorStop(1,'rgba(18,14,12,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
export const profil=k=>x=>{for(let i=1;i<k.length;i++)if(x<=k[i][0]){const a=k[i-1],b=k[i],t=(x-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],t*t*(3-2*t))}return k.at(-1)[1]};
const ARM={f:profil([[0,.043],[.13,.0465],[.3,.0385],[.46,.0345],[.54,.0345],[.66,.0365],[.9,.0245],[1,.0215]]),m:profil([[0,.054],[.13,.0595],[.3,.0505],[.46,.0425],[.54,.0425],[.66,.0465],[.9,.0315],[1,.0272]])};
const LEG={f:profil([[0,.077],[.2,.0715],[.44,.0475],[.5,.0475],[.56,.044],[.68,.0495],[.9,.0295],[1,.0285]]),m:profil([[0,.09],[.2,.085],[.44,.0655],[.5,.066],[.58,.0625],[.7,.0625],[.92,.054],[1,.055]])};
export class Person{
  constructor(o){o=this.o=Object.assign({sex:'f',skin:'#e3a983',hair:'#5a2f1b',top:'#7d1f2b',bottom:'#7d1f2b',shoe:'#1d1512',iris:'#5b7a4a',dirty:false,hat:false,bandage:false,trim:'#d3a24c'},o);
    const f=o.sex==='f';this.f=f;const G=this.group=new THREE.Group();this.S=f?1:1.07;
    const skinM=this.skinM=mat(o.skin,{roughness:.52,sheen:.4,sheenColor:C('#ff9a78'),sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.5});const skinV=skinM.clone();skinV.color=C('#fff');skinV.vertexColors=true;
    const top=mat('#fff',{map:cloth(o.top,o.dirty),roughness:.82,sheen:.35,sheenColor:C(o.top).lerp(C('#fff'),.35)});const bot=mat('#fff',{map:cloth(o.bottom,o.dirty),roughness:.82,sheen:.35,sheenColor:C(o.bottom).lerp(C('#fff'),.35)});
    this.short=o.sleeve==='short';this.tee=o.neck==='tee';const legM=f&&!o.pants?mat(C(o.skin).multiplyScalar(.8),{roughness:.42,sheen:.3}):bot;this.topM=top;
    // kepala
    const H=this.head=new THREE.Group();G.add(H);const P=f?HP:MP,F=headF(P);const sk=C(o.skin),blush=C('#d9695a'),soot=C('#33261f');
    const hg=once('head'+f+o.skin+o.dirty,()=>sdfMesh(F,[-.115,-.145,-.13],[.115,.145,.13],.0052,p=>{const c=sk.clone();const ax=Math.abs(p[0]);c.lerp(blush,(f?.34:.2)*Math.exp(-((ax-.046)**2+(p[1]+.03)**2)/.0006)*(p[2]>0?1:0));c.lerp(blush,.22*Math.exp(-((ax)**2+(p[1]+.024)**2)/.00016)*(p[2]>.08?1:0));if(ax>.082)c.lerp(blush,.16);if(o.dirty){const n=fbm(p[0]*26+4,p[1]*26,p[2]*26);c.lerp(soot,clamp((n-.53)*4)*.62)}return c}));
    const hm=new THREE.Mesh(hg,skinV);hm.castShadow=hm.receiveShadow=true;H.add(hm);
    const fz=this.fz=(x,y)=>{let z=.14;for(let i=0;i<40;i++){const d=F([x,y,z]);if(d<.0004)break;z-=d*.7}return z};
    // mata
    this.eyes=[];const ey=mat('#fff',{map:eyeTex(o.iris),roughness:.08,clearcoat:1,clearcoatRoughness:.03});const lidM=mat(sk.clone().multiplyScalar(.93),{roughness:.55}),lash=mat('#1a0f0a',{roughness:.7});
    for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.0345,.0125,.0665);e.scale.setScalar(f?1.12:1);const R=.0212;const b=new THREE.Mesh(new THREE.SphereGeometry(R,PS2?12:32,PS2?9:24),ey);b.rotation.y=0;const bb=new THREE.Group();bb.add(b);
      e.add(bb);const mk=(up)=>{const L=new THREE.Group();const g=new THREE.Mesh(new THREE.SphereGeometry(R*1.075,PS2?10:28,PS2?5:14,0,Math.PI*2,0,Math.PI/2),lidM);L.add(g);const t=new THREE.Mesh(new THREE.TorusGeometry(R*1.085,up?(f?.0019:.0011):.0006,8,30,Math.PI),up?lash:lidM);t.rotation.x=Math.PI/2;L.add(t);if(!up)L.scale.y=-1;return L};
      const u=mk(1),l=mk(0);e.add(u,l);H.add(e);this.eyes.push({bb,u,l,s})}
    // alis, bibir
    const br=mat(C(o.hair).multiplyScalar(.75),{roughness:.9});this.brows=[-1,1].map(s=>{const L=new Limb(br,16,8);H.add(L.mesh);return{L,s}});
    const lipM=mat(f?'#a8323a':C(o.skin).lerp(C('#a04a3c'),.45),{roughness:.36,clearcoat:.3});this.lips=[0,1].map(()=>{const l=new Loft(17,8,lipM);H.add(l.mesh);return l});this.mouthIn=new Loft(17,2,mat('#2a0a0c',{roughness:.9,side:2}));H.add(this.mouthIn.mesh);this.teeth=new Loft(17,2,mat('#efe8dc',{roughness:.3,side:2}));H.add(this.teeth.mesh);
    // rambut
    const hairM=this.hairM=mat(o.hair,{roughness:.56,sheen:.7,sheenColor:C(o.hair).lerp(C('#ffb070'),.4),sheenRoughness:.4});
    const cy=o.style==='curly',bun=o.style==='bun';const cap=once('cap'+f+(o.style||''),()=>sdfMesh(p=>{const w=cy?.0042*Math.sin(p[0]*120+2*Math.sin(p[1]*50))*Math.sin(p[1]*120+2*Math.sin(p[2]*60))*Math.sin(p[2]*120)-.006:.0014*Math.sin(p[0]*150+Math.sin(p[2]*30)*2+p[1]*20);let d=sd.ell(p,[0,.04,-.018],f?[.098,.107,.111]:[.092,.102,.106])+w*.6;
      if(f){d=sd.u(d,sd.ell(p,[.026,.116,.052],[.05,.02,.034])+w,.045);d=sd.u(d,sd.ell(p,[-.05,.103,.05],[.032,.02,.034])+w,.04)}else d=sd.u(d,sd.ell(p,cy?[0,.112,.045]:[.02,.122,.05],[.06,.022,.034])+w,.03);if(bun){d=sd.u(d,sd.ell(p,[0,.158,-.062],[.041,.036,.041])+w,.012)}
      const face=sd.ell(p,[0,f?-.022:-.03,.115],f?[.083,.115,.105]:[.092,.118,.125]);d=sd.sub(d,face,.016);const nape=f?(bun?-.03:-.07):-.045;return Math.max(d,nape-p[1])},[-.125,-.1,-.18],[.125,.21,.11],.0045,p=>{const a=Math.atan2(p[0],Math.abs(p[2]+.02)+.03);const n=noise3(a*46+p[1]*9,p[1]*7,3)*.6+noise3(a*110,p[1]*9,7)*.4;return C('#fff').multiplyScalar(.6+.65*n)}));
    const hv=hairM.clone();hv.vertexColors=true;const cm=new THREE.Mesh(cap,hv);cm.castShadow=cm.receiveShadow=true;H.add(cm);
    const hairD=hairM.clone();hairD.color.multiplyScalar(.62);this.locks=[];if(f&&!bun){const r=rng(21);for(let i=0;i<66;i++){const a=lerp(-1.95,1.95,i/65)+Math.PI;/*belakang*/const row=i%3;const x=Math.sin(a)*.09,z=Math.cos(a)*.098-.018;const L=new Limb(r()>.5?hairM:hairD,14,8);H.add(L.mesh);this.locks.push({L,x,z,y:[-.02,.02,.055][row],len:.1+r()*.03+row*.02,r:.0088+r()*.004,p:r()*6})}}
    if(o.hat){const h=new THREE.Group();const m=mat(o.top,{roughness:.8});h.add(cyl(.07,.076,.05,m));const t=new THREE.Mesh(new THREE.TorusGeometry(.0765,.0045,10,40),brass());t.rotation.x=Math.PI/2;t.position.y=-.021;h.add(t);h.position.set(.012,.158,-.006);h.rotation.set(-.08,0,-.14);H.add(h)}
    if(o.cap){const h=new THREE.Group();h.add(cyl(.112,.1,.045,mat(o.cap,{roughness:.8})));h.add(cyl(.116,.112,.012,mat(o.cap,{roughness:.8}),0,.028));const v=cyl(.075,.082,.008,mat('#17130f',{roughness:.3}),0,-.022,.075);v.scale.z=.75;v.rotation.x=.2;h.add(v);h.position.set(0,.1,-.006);h.rotation.x=.04;H.add(h)}
    if(o.helm){const h=once('helm',()=>sdfMesh(p=>{let d=sd.ell(p,[0,.064,-.006],[.119,.116,.137]);d=Math.max(d,.066-p[1]);d=sd.u(d,sd.ell(p,[0,.066,.008],[.132,.0075,.163]),.012);d=sd.u(d,sd.cap(p,[0,.172,-.055],[0,.172,.035],.011),.022);return d},[-.15,.045,-.18],[.15,.2,.19],.005));const m=new THREE.Mesh(h,mat(o.helm,{roughness:.32,clearcoat:.5}));m.castShadow=m.receiveShadow=true;H.add(m)}
    if(o.bandage){const b=once('band',()=>sdfMesh(p=>{let d=Math.abs(sd.ell(p,[0,.04,-.014],[.107,.116,.12]))-.006;const y=p[1]-(.066+p[0]*.14-p[2]*.06);return Math.max(d,Math.abs(y)-.017)},[-.13,.02,-.155],[.13,.17,.13],.0045));const m=new THREE.Mesh(b,mat('#e6dfd0',{roughness:.95}));m.castShadow=true;H.add(m)}
    // badan
    this.torso=new Loft(24,36,top);G.add(this.torso.mesh);this.neck=new Limb(skinM,18,18);G.add(this.neck.mesh);
    this.pelvis=new Loft(14,36,bot);G.add(this.pelvis.mesh);if(o.untuck){this.hemL=new Loft(16,40,top);G.add(this.hemL.mesh)}if(f){this.skirt=new Loft(20,44,bot);bot.side=2;G.add(this.skirt.mesh);this.skirt.mesh.visible=!o.pants}
    this.arm=[0,1].map(()=>{const s=new Limb(top,30,20),w=new Limb(skinM,34,18),y=new Limb(top,22,20);G.add(s.mesh,w.mesh,y.mesh);return{s,w,y}});this.leg=[0,1].map(()=>{const l=new Limb(legM,36,20);G.add(l.mesh);return l});
    if(o.bandage){this.wrap=new Limb(mat('#e6dfd0',{roughness:.95}),18,16);G.add(this.wrap.mesh)}
    this.hands=[-1,1].map(s=>{const h=new THREE.Group();const m=new THREE.Mesh(handGeo('relax',o.skin),skinM);m.castShadow=m.receiveShadow=true;m.scale.x=s;h.add(m);h.m=m;G.add(h);return h});
    this.shoes=[0,1].map(()=>{const m=new THREE.Mesh(shoeGeo(f?'pump':'shoe'),mat(o.shoe,{roughness:.3,clearcoat:.4}));m.castShadow=m.receiveShadow=true;G.add(m);return m});
    // detail baju
    this.deco=new THREE.Group();G.add(this.deco);this.btn=[];const gm=mat(o.trim,{metalness:f?1:.0,roughness:.3});for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.0088,14,10),gm);b.scale.z=.5;this.deco.add(b);this.btn.push(b)}
    this.collar=new Limb(this.tee?mat(o.neckC||C(o.top).multiplyScalar(.8),{roughness:.8}):o.sex==='f'?mat(o.trim,{roughness:.5,metalness:.6}):mat('#efece4',{roughness:.8}),20,8);G.add(this.collar.mesh);
    if(this.tee)this.btn.forEach(b=>b.visible=false);this.pose({})}
  ik(A,T,l1,l2,hint){const d=T.clone().sub(A);let L=d.length();const mx=(l1+l2)*.997;if(L>mx){d.multiplyScalar(mx/L);L=mx}const E=A.clone().add(d);const u=d.clone().normalize();const a=(l1*l1-l2*l2+L*L)/(2*L);const h=Math.sqrt(Math.max(l1*l1-a*a,0));const n=hint.clone().addScaledVector(u,-hint.dot(u)).normalize();return[A.clone().addScaledVector(u,a).addScaledVector(n,h),E]}
  /* p: hip[x,y,z], lean[maju,samping], twist, bend, head[yaw,pitch,roll], hands [kiri(-x), kanan(+x)] {p,rot,pose,el}, feet {p,pitch,yaw,kn}, look[x,y], lid, mouth{open,smile,w}, brow{up,sad}, hair(0..1), sway */
  pose(p){const S=this.S,f=this.f;const hip=V(...(p.hip||[0,f?.91:.967,0]));const lean=p.lean||[0,0],bend=p.bend||0;const TL=(f?.44:.47)*S;
    const up=V(Math.sin(lean[1]),Math.cos(lean[0])*Math.cos(lean[1]),Math.sin(lean[0])).normalize();const tw=p.twist||0;const fwd0=V(Math.sin(tw),0,Math.cos(tw));const fwd=fwd0.clone().addScaledVector(up,-fwd0.dot(up)).normalize();const side=up.clone().cross(fwd).normalize();
    const n=24;const c=[],X=[],Z=[],rx=[],rz=[];const prof=f?[[0,.157,.112],[.2,.136,.1],[.38,.115,.089],[.55,.126,.099],[.7,.142,.118],[.81,.148,.106],[.89,.133,.086],[.95,.092,.067],[1,.05,.05]]:[[0,.152,.113],[.2,.147,.112],[.42,.152,.114],[.62,.172,.126],[.76,.186,.13],[.84,.181,.114],[.91,.15,.092],[.96,.1,.074],[1,.058,.056]];
    const at=t=>{for(let i=1;i<prof.length;i++)if(t<=prof[i][0]){const a=prof[i-1],b=prof[i];const k=(t-a[0])/(b[0]-a[0]);const s=k*k*(3-2*k)*.5+k*.5;return[lerp(a[1],b[1],s)*S,lerp(a[2],b[2],s)*S]}return[.05,.05]};
    const br=1+(p.breath||0)*.02;const spine=t=>hip.clone().addScaledVector(up,t*TL).addScaledVector(fwd,Math.sin(t*Math.PI*.5)*Math.sin(t*2.6)*bend*.1+(f?.012*Math.sin(t*Math.PI*1.6):0));
    for(let i=0;i<n;i++){const t=i/(n-1);const q=at(t);c.push(spine(t));X.push(side);Z.push(fwd);rx.push(q[0]*(t>.5&&t<.9?br:1));rz.push(q[1]*(t>.5&&t<.9?br:1))}
    this.torso.set(c,X,Z,rx,rz,2.25);
    const nb=spine(.955),hd=p.head||[0,0,0];const hb=spine(1).addScaledVector(up,(f?.044:.034)*S).addScaledVector(fwd,.018+Math.sin(hd[1])*.03).addScaledVector(side,-Math.sin(hd[2])*.03);
    this.neck.set(nb,nb.clone().lerp(hb,.5),hb.clone().addScaledVector(up,.03),[.056*S*(f?.95:1.18),.0425*S*(f?.92:1.2),.045*S*(f?.92:1.18)],.3,false,false);
    const HS=1.13;this.head.position.copy(hb).addScaledVector(up,.112*HS).addScaledVector(fwd,.012);const bq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,up,fwd));this.head.quaternion.copy(bq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(hd[1],hd[0],hd[2],'YXZ')));this.head.scale.setScalar(HS);
    // kerah + kancing
    if(!f||this.tee){this.collar.mesh.visible=false;if(!this.ring){const pr=[];const w=at(f?.962:.968);for(let q=0;q<40;q++){const a=q/40*6.283;const co=Math.cos(a),si=Math.sin(a),e=2/2.25;pr.push(V(Math.sign(co)*Math.abs(co)**e*(f?.0585:.0705)*S,-.010*si,Math.sign(si)*Math.abs(si)**e*(f?.0585:.0705)*S))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pr,true),80,.0088,10,true);this.ring=new THREE.Mesh(g,this.collar.mesh.material);this.ring.castShadow=this.ring.receiveShadow=true;this.group.add(this.ring)}this.ring.position.copy(spine(f?.985:.985).addScaledVector(fwd,.004));this.ring.quaternion.copy(bq)}
    else {const w=at(.955);const a=q=>spine(.955).addScaledVector(side,q*w[0]*1.0).addScaledVector(fwd,w[1]*.5).addScaledVector(up,.006);this.collar.set(a(-1),spine(.83).addScaledVector(fwd,at(.83)[1]*1.1),a(1),[.008,.01,.008],.1)}
    this.btn.forEach((b,i)=>{const t=.2+i*.17;b.position.copy(spine(t)).addScaledVector(fwd,at(t)[1]*1.02);b.quaternion.copy(bq)});
    // lengan
    const l1=(f?.275:.295)*S,l2=(f?.25:.265)*S;this.J={};
    [-1,1].forEach((s,i)=>{const h=(p.hands&&p.hands[i])||{};const sh=spine(f?.815:.8).addScaledVector(side,s*(f?.133:.166)*S).addScaledVector(fwd,-.005);const T=h.p?V(...h.p):sh.clone().add(V(s*.09,-(l1+l2)*.955,.05));{const d=T.clone().sub(sh);const n=d.length();const upk=clamp(d.dot(up)/n+.25,0,1),fk=clamp(d.dot(fwd)/n,0,1);sh.addScaledVector(up,.034*upk).addScaledVector(side,-s*.014*upk).addScaledVector(fwd,.02*fk)}const el=h.el?V(...h.el):side.clone().multiplyScalar(s*.5).addScaledVector(fwd,-.8).addScaledVector(up,-.2);const[E,W]=this.ik(sh,T,l1,l2,el);
      const A=ARM[f?'f':'m'],pn=el.clone();const ua=E.clone().sub(sh).normalize(),fo=fwd;
      // trapezius + bahu: menutup sambungan leher-lengan
      this.arm[i].y.set(spine(.945).addScaledVector(side,s*.03*S),spine(.93).addScaledVector(side,s*(f?.085:.108)*S).lerp(sh.clone().addScaledVector(up,.016),.35),sh.clone().addScaledVector(ua,.018),profil(f?[[0,.04],[.5,.041],[1,.0455]]:[[0,.052],[.5,.053],[1,.0585]]),.45,true,true);
      const bic=x=>fo.clone().multiplyScalar(.005*Math.exp(-(((x-.27)/.12)**2)));
      if(this.short){const M=sh.clone().lerp(E,.62);this.arm[i].s.set(sh,sh.clone().lerp(E,.31),M,x=>(A(x*.31)+.0065+.004*x)*S,.3,true,false);this.arm[i].w.set(sh.clone().lerp(E,.2),E,W.clone().addScaledVector(W.clone().sub(E).normalize(),-.004),x=>A(x<.5?lerp(.1,.5,x*2):x)*S*.97,.24,true,true,1,bic)}
      else{this.arm[i].s.set(sh,E,E.clone().lerp(W,.93),x=>(A(x)+.004+.0035*ss(.75,1,x)+.0022*Math.exp(-(((x-.5)/.07)**2))*Math.sin(x*190))*S,.24,true,false,1,bic);this.arm[i].w.set(E.clone().lerp(W,.7),E.clone().lerp(W,.85),W.clone().addScaledVector(W.clone().sub(E).normalize(),-.002),[.027*S,.0245*S,.0212*S].map(q=>q*(f?1:1.2)),.3)}
      if(this.wrap&&i===(this.o.wrapArm??1))this.wrap.set(E.clone().lerp(W,.3),E.clone().lerp(W,.5),E.clone().lerp(W,.75),[.046,.0445,.041],.3);
      const H=this.hands[i];const g=handGeo(h.pose||'relax',this.o.skin);if(H.m.geometry!==g)H.m.geometry=g;H.position.copy(W);const hs=f?1.02:1.16;H.m.scale.set(s*hs*-1,hs,hs); // jempol ke dalam/depan
      const dir=W.clone().sub(E).normalize();if(h.fingers||h.palm){const y=(h.fingers?V(...h.fingers):dir).normalize().negate();let z=(h.palm?V(...h.palm):fwd.clone().negate());z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
      else{const y=dir.clone().negate();const z=side.clone().multiplyScalar(-s);z.addScaledVector(y,-z.dot(y)).normalize();H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z))}
      this.J['sh'+i]=sh;this.J['w'+i]=W;this.J['el'+i]=E});
    // kaki
    const g1=.415*S,g2=.415*S;const kn=[];const hipF=p.pf?V(...p.pf).normalize():fwd0;const hipS=V(0,1,0).cross(hipF).normalize();if(hipS.lengthSq()<.01)hipS.copy(side);
    [-1,1].forEach((s,i)=>{const q=(p.feet&&p.feet[i])||{};const hj=hip.clone().addScaledVector(hipS,s*.078*S).addScaledVector(up,-.01);const T=q.p?V(...q.p):V(hip.x+s*.085,.085,hip.z);const[K,A]=this.ik(hj,T,g1,g2,q.kn?V(...q.kn):hipF);kn.push(K);
      const bare=f&&!this.o.pants,Lp=LEG[bare?'f':'m'],kd=K.clone().sub(hj.clone().lerp(A,.5));const fr=kd.lengthSq()>1e-5?kd.normalize():hipF.clone();const pw=this.o.pants&&f?.88:1;
      this.leg[i].set(hj,K,A,x=>(Lp(x)+(bare?0:.0024*(Math.exp(-(((x-.5)/.06)**2))*Math.sin(x*170)+ss(.84,.97,x)*Math.sin(x*210))))*S*pw,.2,true,true,1,x=>fr.clone().multiplyScalar((.008*Math.exp(-(((x-.24)/.13)**2))-(bare?.012:.008)*Math.exp(-(((x-.68)/.09)**2)))*S));
      const sh=this.shoes[i];sh.position.copy(A);sh.scale.setScalar(f?1:1.13);if(q.q)sh.quaternion.setFromEuler(new THREE.Euler(...q.q));else sh.rotation.set(q.pitch||0,(q.yaw??s*.13)+Math.atan2(hipF.x,hipF.z),0,'YXZ');this.J['k'+i]=K;this.J['a'+i]=A});
    // panggul / rok
    {const m=14,c=[],X=[],Z=[],a=[],b=[];for(let i=0;i<m;i++){const t=i/(m-1);const w=t<.5?Math.sin(t*Math.PI):1;c.push(hip.clone().addScaledVector(up,lerp(f?-.1:-.055,.06,t)*S));X.push(side);Z.push(fwd);a.push((f?.158:.158)*S*Math.max(w,.02));b.push((f?.115:.118)*S*Math.max(w,.02))}for(let i=0;i<m;i++){const k=i===m-1?.86:1;a[i]*=k;b[i]*=k}c[m-1]=c[m-2].clone();this.pelvis.set(c,X,Z,a,b,2.2);
      if(this.hemL){const n=16,c=[],X=[],Z=[],a=[],b=[];const lg=kn[0].clone().add(kn[1]).multiplyScalar(.5).sub(hip).normalize();const dn=up.clone().negate().lerp(lg,.45).normalize();for(let i=0;i<n;i++){const t=i/(n-1);const y=lerp(.3,-.2,t);const q=at(Math.max(y,0));c.push(y>0?spine(y):hip.clone().addScaledVector(dn,-y*TL));X.push(side);Z.push(fwd);const e=ss(0,.35,t);a.push(q[0]*lerp(.97,1.045,e)+.004*t);b.push(q[1]*lerp(.97,1.06,e)+.006*t)}a[n-1]*=.93;b[n-1]*=.93;c[n-1]=c[n-2].clone();this.hemL.set(c,X,Z,a,b,2.25)}}
    if(f){const m=20,mid=kn[0].clone().add(kn[1]).multiplyScalar(.5);const spr=kn[0].distanceTo(kn[1])/2;const top=hip.clone().addScaledVector(up,.05);const dir=mid.clone().sub(hip);const len=p.skirt||.94;const pts=[];for(let i=0;i<m;i++){const t=i/(m-1);const e=hip.clone().addScaledVector(dir,t*len*1.04);const w=ss(0,.45,t);pts.push(top.clone().addScaledVector(up,-t*.2).lerp(e,w))}
      const seat=p.pf?1:0;const kx=kn[1].clone().sub(kn[0]).normalize();const xx=side.clone();const Fx=[],Fz=[],a=[],b=[];for(let i=0;i<m;i++){const T=pts[Math.min(i+1,m-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();const x=xx.clone().lerp(kx,ss(.3,1,i/(m-1))*.8);x.addScaledVector(T,-x.dot(T)).normalize();Fx.push(x);Fz.push(x.clone().cross(T).negate().multiplyScalar(-1));const t=i/(m-1);a.push([.86][i]??1)&&(a[i]*=lerp(.1485,Math.max(spr+.085,.165),ss(.1,1,t))+.012*Math.sin(t*3.14));b.push([.86][i]??1)&&(b[i]*=(seat?lerp(.108,.074,ss(0,.8,t)):lerp(.108,.115+(p.flare||0),t)+.018*Math.sin(t*3.14)))}
      pts[0].copy(pts[1]);if(seat){a[m-1]=b[m-1]=.004;pts[m-1].copy(pts[m-2])}
      this.skirt.set(pts,Fx,Fz,a,b,2.3)}
    this.face(p);this.hairPose(p)}
  face(p){const lk=p.look||[0,0],lid=p.lid??.0;const e=this.eyes;for(const q of e){q.bb.rotation.set(-lk[1]*.5,lk[0]*.55,0);const o=lerp(p.wide?.86:.54,-.16,lid);q.u.rotation.x=-o;q.l.rotation.x=lerp(p.wide?.5:.36,.1,lid)}
    const b=p.brow||{};for(const{L,s}of this.brows){const u=(b.up||0)*.012,sd_=b.sad||0,an=b.angry||0;const pt=(x,y)=>V(s*x,y,this.fz(s*x,y)+.0015);const A=pt(.0145,.0475+u+sd_*.009-an*.007),B=pt(.036,.0525+u*1.1),D=pt(.058,.0445+u*.7-sd_*.004);L.set(A,B.clone().multiplyScalar(2).sub(A.clone().add(D).multiplyScalar(.5)).lerp(B,.55),D,this.f?[.0036,.0042,.0018]:[.005,.0058,.0036],.6,true,true,.6)}
    const m=p.mouth||{},op=m.open||0,sm=m.smile??.15,w=(m.w||1)*(.0225);const cy=this.f?-.054:-.0585;const N=17;const up=[],lo=[],ru=[],rl=[];for(let i=0;i<N;i++){const t=i/(N-1)*2-1;const x=t*w;const k=1-t*t;const cor=sm*.009*(t*t)-.0;const cup=-Math.exp(-((t/.16)**2))*.0014;const yu=cy+cor+k*op*.0085+k*.0022+cup,yl=cy+cor-k*op*.019-k*.0022;up.push(V(x,yu,0));lo.push(V(x,yl,0));ru.push(.0006+.0031*Math.pow(k,.6));rl.push(.0006+.0038*Math.pow(k,.6))}
    const zc=lerp(0,.004,op);for(const a of[up,lo])for(const q of a)q.z=this.fz(q.x,clamp(q.y,-.082,-.04))+.0006;
    const ones=Array(N).fill(V(0,-1,0)),zz=Array(N).fill(V(0,0,1));this.lips[0].set(up,ones,zz,ru,ru.map(r=>r*.9));this.lips[1].set(lo,ones,zz,rl,rl.map(r=>r*.95));
    const strip=(L,a,b,dz)=>{const P=L.g.attributes.position.array;for(let i=0;i<N;i++)for(let j=0;j<3;j++){const q=a[i].clone().lerp(b[i],j/2);const z=Math.max(this.fz(q.x,q.y)+dz,Math.min(a[i].z,b[i].z)+dz-.001);P.set([q.x,q.y,z],(i*3+j)*3)}L.g.attributes.position.needsUpdate=true;L.g.computeVertexNormals()};
    strip(this.mouthIn,up,lo,.0006);const th=up.map((u,i)=>u.clone().lerp(lo[i],.3));strip(this.teeth,up,th,.0011);this.mouthIn.mesh.visible=this.teeth.mesh.visible=op>.05}
  hairPose(p){const u=p.hair||0,t=p.time||0;for(const q of this.locks){const A=V(q.x*.92,q.y,q.z*.92);const out=V(q.x,0,q.z+.018).normalize();const sw=Math.sin(t*9+q.p)*.014*u;const down1=V(q.x*1.13,q.y-.062,q.z*1.1),down2=V(q.x*1.05,Math.max(q.y-q.len,-.128),q.z*1.03+.004);const up1=A.clone().addScaledVector(out,.045).add(V(sw,.05,sw)),up2=A.clone().addScaledVector(out,.07).add(V(sw*2.4,q.len*1.25,Math.cos(t*8+q.p)*.012*u));q.L.set(A,down1.lerp(up1,u),down2.lerp(up2,u),[q.r,q.r*1.1,lerp(q.r*.95,q.r*.35,u)],.55)}}
}
// langkah berjalan: kaki yang menapak diam di dunia (z lokal maju)
export function walkFeet(dist,stride=.5,w=.085,lift=.07){const ph=dist/(stride*2);const out=[];for(const s of[0,1]){const q=((ph+s*.5)%1+1)%1;let z,y=.085,pitch=0;if(q<.55){z=lerp(stride*.5,-stride*.6,q/.55)}else{const k=(q-.55)/.45;z=lerp(-stride*.6,stride*.5,k*k*(3-2*k));y+=Math.sin(k*Math.PI)*lift;pitch=Math.sin(k*Math.PI)*.35*(k<.5?1:-.4)}out.push({p:[s?w:-w,y,z],pitch})}return out}
