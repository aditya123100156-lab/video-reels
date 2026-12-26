// Karakter orisinal: kepala SDF, badan loft, anggota badan IK. Semua ukuran dalam meter.
import {THREE,V,clamp,lerp,ss,sd,sdfMesh,Loft,Limb,frames,mat,rng,fbm,noise3,canvasTex,cyl,box,brass} from './lib.js';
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
function handGeo(pose,skin){return once('h'+pose+skin,()=>{ // tangan kanan: jari ke -Y, telapak ke +Z, jempol ke +X
  const fs=[];const curl={relax:.45,splay:.08,grip:1.45,flat:.12}[pose],spr={relax:.02,splay:.22,grip:.0,flat:.03}[pose];
  for(let i=0;i<4;i++){const x=.027-i*.0175,L=[.034,.038,.035,.028][i];let p=[x,-.074-(i===1?.003:i===3?-.006:0),0];const s=[p];let a=curl*.55;const sx=Math.sin(spr*(1.2-i*.85));for(const k of[1,.78,.62]){const l=L*k;p=[p[0]+sx*l,p[1]-Math.cos(a)*l,p[2]+Math.sin(a)*l];s.push(p);a+=curl*.75}fs.push([s,.0088-(i===3?.0014:0)])}
  const t=pose==='grip'?[[.026,-.022,.006],[.036,-.052,.024],[.022,-.074,.04],[.006,-.08,.05]]:pose==='splay'?[[.024,-.02,.004],[.05,-.036,.01],[.07,-.054,.012],[.084,-.066,.012]]:[[.024,-.02,.004],[.043,-.045,.012],[.049,-.07,.018],[.047,-.086,.022]];
  const f=p=>{let d=sd.box(p,[0,-.045,0],[.036,.036,.0125],.012);d=sd.u(d,sd.cap(p,[0,.01,0],[0,-.03,0],.021,.026),.02);
    for(const[s,r]of fs)for(let i=0;i<3;i++)d=sd.u(d,sd.cap(p,s[i],s[i+1],r*(1-.07*i),r*(1-.07*(i+1))),i?.004:.009);
    for(let i=0;i<3;i++)d=sd.u(d,sd.cap(p,t[i],t[i+1],.0118-i*.001,.0112-i*.001),.012);return d};
  return sdfMesh(f,[-.07,-.205,-.04],[.105,.04,.11],.0042)})}
function shoeGeo(k){return once('s'+k,()=>sdfMesh(p=>{ // pergelangan di (0,0,0), telapak di y=-.085
  let d;if(k==='pump'){d=sd.u(sd.ell(p,[0,-.062,.105],[.036,.022,.062]),sd.cap(p,[0,-.04,-.012],[0,-.055,.07],.031,.03),.03);d=sd.sub(d,sd.ell(p,[0,-.012,.03],[.027,.032,.062]),.01);d=sd.u(d,sd.cap(p,[0,-.05,-.03],[0,-.078,-.03],.018,.013),.012)}
  else{d=sd.u(sd.ell(p,[0,-.054,.115],[.045,.034,.075]),sd.cap(p,[0,-.03,-.014],[0,-.05,.07],.042,.04),.04);d=sd.u(d,sd.ell(p,[0,-.082,.06],[.048,.02,.13]),.012)}
  return Math.max(d,-(p[1]+.085))},[-.06,-.1,-.075],[.06,.03,.21],.0055))}
function eyeTex(col){return canvasTex('eye'+col,512,256,(g,w,h)=>{g.fillStyle='#f4efe9';g.fillRect(0,0,w,h);const x=w*.25,y=h/2; // menghadap +Z pada SphereGeometry: u=.25
  const R=38;const q=g.createRadialGradient(x,y,4,x,y,R);q.addColorStop(0,'#140b06');q.addColorStop(.42,'#140b06');q.addColorStop(.5,col);q.addColorStop(.85,col);q.addColorStop(1,'#1c120c');g.fillStyle=q;g.beginPath();g.ellipse(x,y,R,R,0,0,7);g.fill()})}
const cloth=(c,dirt)=>canvasTex('cl'+c+dirt,512,512,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);const r=rng(7);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${r()>.5?'255,255,255':'0,0,0'},${.05*r()})`;g.fillRect(r()*w,r()*h,2,2)}if(dirt)for(let i=0;i<46;i++){const x=r()*w,y=r()*h,q=14+r()*60;const gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(18,14,12,${.2+r()*.4})`);gr.addColorStop(1,'rgba(18,14,12,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
export class Person{
  constructor(o){o=this.o=Object.assign({sex:'f',skin:'#e3a983',hair:'#5a2f1b',top:'#7d1f2b',bottom:'#7d1f2b',shoe:'#1d1512',iris:'#5b7a4a',dirty:false,hat:false,bandage:false,trim:'#d3a24c'},o);
    const f=o.sex==='f';this.f=f;const G=this.group=new THREE.Group();this.S=f?1:1.07;
    const skinM=this.skinM=mat(o.skin,{roughness:.52,sheen:.4,sheenColor:C('#ff9a78'),sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.5});const skinV=skinM.clone();skinV.color=C('#fff');skinV.vertexColors=true;
    const top=mat('#fff',{map:cloth(o.top,o.dirty),roughness:.82,sheen:.35,sheenColor:C(o.top).lerp(C('#fff'),.35)});const bot=mat('#fff',{map:cloth(o.bottom,o.dirty),roughness:.82,sheen:.35,sheenColor:C(o.bottom).lerp(C('#fff'),.35)});
    const legM=f?mat(C(o.skin).multiplyScalar(.8),{roughness:.42,sheen:.3}):bot;this.topM=top;
    // kepala
    const H=this.head=new THREE.Group();G.add(H);const P=f?HP:MP,F=headF(P);const sk=C(o.skin),blush=C('#d9695a'),soot=C('#33261f');
    const hg=once('head'+f+o.skin+o.dirty,()=>sdfMesh(F,[-.115,-.145,-.13],[.115,.145,.13],.0052,p=>{const c=sk.clone();const ax=Math.abs(p[0]);c.lerp(blush,(f?.34:.2)*Math.exp(-((ax-.046)**2+(p[1]+.03)**2)/.0006)*(p[2]>0?1:0));c.lerp(blush,.22*Math.exp(-((ax)**2+(p[1]+.024)**2)/.00016)*(p[2]>.08?1:0));if(ax>.082)c.lerp(blush,.16);if(o.dirty){const n=fbm(p[0]*26+4,p[1]*26,p[2]*26);c.lerp(soot,clamp((n-.53)*4)*.62)}return c}));
    const hm=new THREE.Mesh(hg,skinV);hm.castShadow=hm.receiveShadow=true;H.add(hm);
    const fz=this.fz=(x,y)=>{let z=.14;for(let i=0;i<40;i++){const d=F([x,y,z]);if(d<.0004)break;z-=d*.7}return z};
    // mata
    this.eyes=[];const ey=mat('#fff',{map:eyeTex(o.iris),roughness:.08,clearcoat:1,clearcoatRoughness:.03});const lidM=mat(sk.clone().multiplyScalar(.93),{roughness:.55}),lash=mat('#1a0f0a',{roughness:.7});
    for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.0345,.0125,.0665);e.scale.setScalar(f?1.12:1);const R=.0212;const b=new THREE.Mesh(new THREE.SphereGeometry(R,32,24),ey);b.rotation.y=0;const bb=new THREE.Group();bb.add(b);
      e.add(bb);const mk=(up)=>{const L=new THREE.Group();const g=new THREE.Mesh(new THREE.SphereGeometry(R*1.075,28,14,0,Math.PI*2,0,Math.PI/2),lidM);L.add(g);const t=new THREE.Mesh(new THREE.TorusGeometry(R*1.085,up?(f?.0019:.0011):.0006,8,30,Math.PI),up?lash:lidM);t.rotation.x=Math.PI/2;L.add(t);if(!up)L.scale.y=-1;return L};
      const u=mk(1),l=mk(0);e.add(u,l);H.add(e);this.eyes.push({bb,u,l,s})}
    // alis, bibir
    const br=mat(C(o.hair).multiplyScalar(.75),{roughness:.9});this.brows=[-1,1].map(s=>{const L=new Limb(br,16,8);H.add(L.mesh);return{L,s}});
    const lipM=mat(f?'#a8323a':C(o.skin).lerp(C('#a04a3c'),.45),{roughness:.36,clearcoat:.3});this.lips=[0,1].map(()=>{const l=new Loft(17,8,lipM);H.add(l.mesh);return l});this.mouthIn=new Loft(17,2,mat('#2a0a0c',{roughness:.9,side:2}));H.add(this.mouthIn.mesh);this.teeth=new Loft(17,2,mat('#efe8dc',{roughness:.3,side:2}));H.add(this.teeth.mesh);
    // rambut
    const hairM=this.hairM=mat(o.hair,{roughness:.56,sheen:.7,sheenColor:C(o.hair).lerp(C('#ffb070'),.4),sheenRoughness:.4});
    const cap=once('cap'+f+(o.style||''),()=>sdfMesh(p=>{const w=.0014*Math.sin(p[0]*150+Math.sin(p[2]*30)*2+p[1]*20);let d=sd.ell(p,[0,.04,-.018],f?[.098,.107,.111]:[.092,.102,.106])+w*.6;
      if(f){d=sd.u(d,sd.ell(p,[.026,.116,.052],[.05,.02,.034])+w,.045);d=sd.u(d,sd.ell(p,[-.05,.103,.05],[.032,.02,.034])+w,.04)}else d=sd.u(d,sd.ell(p,[.02,.122,.05],[.06,.022,.034])+w,.03);
      const face=sd.ell(p,[0,f?-.022:-.03,.115],f?[.083,.115,.105]:[.092,.118,.125]);d=sd.sub(d,face,.016);const nape=f?-.07:-.045;return Math.max(d,nape-p[1])},[-.125,-.1,-.15],[.125,.17,.11],.0045,p=>{const a=Math.atan2(p[0],Math.abs(p[2]+.02)+.03);const n=noise3(a*46+p[1]*9,p[1]*7,3)*.6+noise3(a*110,p[1]*9,7)*.4;return C('#fff').multiplyScalar(.6+.65*n)}));
    const hv=hairM.clone();hv.vertexColors=true;const cm=new THREE.Mesh(cap,hv);cm.castShadow=cm.receiveShadow=true;H.add(cm);
    const hairD=hairM.clone();hairD.color.multiplyScalar(.62);this.locks=[];if(f){const r=rng(21);for(let i=0;i<66;i++){const a=lerp(-1.95,1.95,i/65)+Math.PI;/*belakang*/const row=i%3;const x=Math.sin(a)*.09,z=Math.cos(a)*.098-.018;const L=new Limb(r()>.5?hairM:hairD,14,8);H.add(L.mesh);this.locks.push({L,x,z,y:[-.02,.02,.055][row],len:.1+r()*.03+row*.02,r:.0088+r()*.004,p:r()*6})}}
    if(o.hat){const h=new THREE.Group();const m=mat(o.top,{roughness:.8});h.add(cyl(.07,.076,.05,m));const t=new THREE.Mesh(new THREE.TorusGeometry(.0765,.0045,10,40),brass());t.rotation.x=Math.PI/2;t.position.y=-.021;h.add(t);h.position.set(.012,.158,-.006);h.rotation.set(-.08,0,-.14);H.add(h)}
    if(o.cap){const h=new THREE.Group();h.add(cyl(.112,.1,.045,mat(o.cap,{roughness:.8})));h.add(cyl(.116,.112,.012,mat(o.cap,{roughness:.8}),0,.028));const v=cyl(.075,.082,.008,mat('#17130f',{roughness:.3}),0,-.022,.075);v.scale.z=.75;v.rotation.x=.2;h.add(v);h.position.set(0,.1,-.006);h.rotation.x=.04;H.add(h)}
    if(o.bandage){const b=once('band',()=>sdfMesh(p=>{let d=Math.abs(sd.ell(p,[0,.04,-.014],[.107,.116,.12]))-.006;const y=p[1]-(.066+p[0]*.14-p[2]*.06);return Math.max(d,Math.abs(y)-.017)},[-.13,.02,-.155],[.13,.17,.13],.0045));const m=new THREE.Mesh(b,mat('#e6dfd0',{roughness:.95}));m.castShadow=true;H.add(m)}
    // badan
    this.torso=new Loft(24,36,top);G.add(this.torso.mesh);this.neck=new Limb(skinM,18,18);G.add(this.neck.mesh);
    this.pelvis=new Loft(14,36,bot);G.add(this.pelvis.mesh);if(f){this.skirt=new Loft(20,44,bot);bot.side=2;G.add(this.skirt.mesh)}
    this.arm=[0,1].map(()=>{const s=new Limb(top,28,18),w=new Limb(skinM,16,14);G.add(s.mesh,w.mesh);return{s,w}});this.leg=[0,1].map(()=>{const l=new Limb(legM,30,18);G.add(l.mesh);return l});
    if(o.bandage){this.wrap=new Limb(mat('#e6dfd0',{roughness:.95}),18,16);G.add(this.wrap.mesh)}
    this.hands=[-1,1].map(s=>{const h=new THREE.Group();const m=new THREE.Mesh(handGeo('relax',o.skin),skinM);m.castShadow=m.receiveShadow=true;m.scale.x=s;h.add(m);h.m=m;G.add(h);return h});
    this.shoes=[0,1].map(()=>{const m=new THREE.Mesh(shoeGeo(f?'pump':'shoe'),mat(o.shoe,{roughness:.3,clearcoat:.4}));m.castShadow=m.receiveShadow=true;G.add(m);return m});
    // detail baju
    this.deco=new THREE.Group();G.add(this.deco);this.btn=[];const gm=mat(o.trim,{metalness:f?1:.0,roughness:.3});for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.0088,14,10),gm);b.scale.z=.5;this.deco.add(b);this.btn.push(b)}
    this.collar=new Limb(o.sex==='f'?mat(o.trim,{roughness:.5,metalness:.6}):mat('#efece4',{roughness:.8}),20,8);G.add(this.collar.mesh);
    this.pose({})}
  ik(A,T,l1,l2,hint){const d=T.clone().sub(A);let L=d.length();const mx=(l1+l2)*.997;if(L>mx){d.multiplyScalar(mx/L);L=mx}const E=A.clone().add(d);const u=d.clone().normalize();const a=(l1*l1-l2*l2+L*L)/(2*L);const h=Math.sqrt(Math.max(l1*l1-a*a,0));const n=hint.clone().addScaledVector(u,-hint.dot(u)).normalize();return[A.clone().addScaledVector(u,a).addScaledVector(n,h),E]}
  /* p: hip[x,y,z], lean[maju,samping], twist, bend, head[yaw,pitch,roll], hands [kiri(-x), kanan(+x)] {p,rot,pose,el}, feet {p,pitch,yaw,kn}, look[x,y], lid, mouth{open,smile,w}, brow{up,sad}, hair(0..1), sway */
  pose(p){const S=this.S,f=this.f;const hip=V(...(p.hip||[0,f?.9:.94*1.0,0]));const lean=p.lean||[0,0],bend=p.bend||0;const TL=(f?.44:.47)*S;
    const up=V(Math.sin(lean[1]),Math.cos(lean[0])*Math.cos(lean[1]),Math.sin(lean[0])).normalize();const tw=p.twist||0;const fwd0=V(Math.sin(tw),0,Math.cos(tw));const fwd=fwd0.clone().addScaledVector(up,-fwd0.dot(up)).normalize();const side=up.clone().cross(fwd).normalize();
    const n=24;const c=[],X=[],Z=[],rx=[],rz=[];const prof=f?[[0,.157,.112],[.2,.137,.102],[.38,.117,.09],[.55,.129,.1],[.7,.146,.119],[.82,.152,.106],[.91,.136,.083],[.97,.08,.064],[1,.045,.045]]:[[0,.155,.115],[.25,.156,.116],[.5,.168,.122],[.72,.188,.13],[.84,.19,.114],[.92,.158,.09],[.97,.098,.074],[1,.052,.052]];
    const at=t=>{for(let i=1;i<prof.length;i++)if(t<=prof[i][0]){const a=prof[i-1],b=prof[i];const k=(t-a[0])/(b[0]-a[0]);const s=k*k*(3-2*k)*.5+k*.5;return[lerp(a[1],b[1],s)*S,lerp(a[2],b[2],s)*S]}return[.05,.05]};
    const br=1+(p.breath||0)*.02;const spine=t=>hip.clone().addScaledVector(up,t*TL).addScaledVector(fwd,Math.sin(t*Math.PI*.5)*Math.sin(t*2.6)*bend*.1+(f?.012*Math.sin(t*Math.PI*1.6):0));
    for(let i=0;i<n;i++){const t=i/(n-1);const q=at(t);c.push(spine(t));X.push(side);Z.push(fwd);rx.push(q[0]*(t>.5&&t<.9?br:1));rz.push(q[1]*(t>.5&&t<.9?br:1))}
    this.torso.set(c,X,Z,rx,rz,2.25);
    const nb=spine(.955),hd=p.head||[0,0,0];const hb=spine(1).addScaledVector(up,.062*S).addScaledVector(fwd,.018+Math.sin(hd[1])*.03).addScaledVector(side,-Math.sin(hd[2])*.03);
    this.neck.set(nb,nb.clone().lerp(hb,.5),hb.clone().addScaledVector(up,.03),[.05*S*(f?.92:1.12),.043*S*(f?.92:1.15),.045*S*(f?.92:1.15)],.3,false,false);
    const HS=1.13;this.head.position.copy(hb).addScaledVector(up,.112*HS).addScaledVector(fwd,.012);const bq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,up,fwd));this.head.quaternion.copy(bq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(hd[1],hd[0],hd[2],'YXZ')));this.head.scale.setScalar(HS);
    // kerah + kancing
    {const w=at(.955);const a=q=>spine(.955).addScaledVector(side,q*w[0]*1.0).addScaledVector(fwd,w[1]*.5).addScaledVector(up,.006);this.collar.set(a(-1),spine(.83).addScaledVector(fwd,at(.83)[1]*1.1),a(1),[.008,.01,.008],.1)}
    this.btn.forEach((b,i)=>{const t=.2+i*.17;b.position.copy(spine(t)).addScaledVector(fwd,at(t)[1]*1.02);b.quaternion.copy(bq)});
    // lengan
    const l1=(f?.275:.295)*S,l2=(f?.25:.265)*S;this.J={};
    [-1,1].forEach((s,i)=>{const h=(p.hands&&p.hands[i])||{};const sh=spine(f?.815:.8).addScaledVector(side,s*(f?.133:.166)*S).addScaledVector(fwd,-.005);const T=h.p?V(...h.p):sh.clone().add(V(s*.09,-(l1+l2)*.955,.05));const el=h.el?V(...h.el):side.clone().multiplyScalar(s*.5).addScaledVector(fwd,-.8).addScaledVector(up,-.2);const[E,W]=this.ik(sh,T,l1,l2,el);
      const r=f?[.052,.04,.032]:[.063,.05,.041];const cuff=E.clone().lerp(W,.9);this.arm[i].s.set(sh,E,cuff,r.map(q=>q*S),.28,true,false);this.arm[i].w.set(E.clone().lerp(W,.7),E.clone().lerp(W,.85),W.clone().addScaledVector(W.clone().sub(E).normalize(),.012),[.027*S,.025*S,.0225*S].map(q=>q*(f?1:1.18)),.3);
      if(this.wrap&&i===(this.o.wrapArm??1))this.wrap.set(E.clone().lerp(W,.3),E.clone().lerp(W,.5),E.clone().lerp(W,.75),[.046,.0445,.041],.3);
      const H=this.hands[i];const g=handGeo(h.pose||'relax',this.o.skin);if(H.m.geometry!==g)H.m.geometry=g;H.position.copy(W);const hs=f?1.02:1.16;H.m.scale.set(s*hs*-1,hs,hs); // jempol ke dalam/depan
      const dir=W.clone().sub(E).normalize();if(h.fingers||h.palm){const y=(h.fingers?V(...h.fingers):dir).normalize().negate();let z=(h.palm?V(...h.palm):fwd.clone().negate());z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
      else{const y=dir.clone().negate();const z=side.clone().multiplyScalar(-s);z.addScaledVector(y,-z.dot(y)).normalize();H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z))}
      this.J['sh'+i]=sh;this.J['w'+i]=W;this.J['el'+i]=E});
    // kaki
    const g1=.415*S,g2=.415*S;const kn=[];const hipF=p.pf?V(...p.pf).normalize():fwd0;const hipS=V(0,1,0).cross(hipF).normalize();if(hipS.lengthSq()<.01)hipS.copy(side);
    [-1,1].forEach((s,i)=>{const q=(p.feet&&p.feet[i])||{};const hj=hip.clone().addScaledVector(hipS,s*.078*S).addScaledVector(up,-.01);const T=q.p?V(...q.p):V(hip.x+s*.085,.085,hip.z);const[K,A]=this.ik(hj,T,g1,g2,q.kn?V(...q.kn):hipF);kn.push(K);
      this.leg[i].set(hj,K,A,f?[.074*S,.047*S,.03*S,.013]:[.088*S,.068*S,.057*S,0],.22,true,true);
      const sh=this.shoes[i];sh.position.copy(A);sh.scale.setScalar(f?1:1.13);if(q.q)sh.quaternion.setFromEuler(new THREE.Euler(...q.q));else sh.rotation.set(q.pitch||0,(q.yaw??s*.13)+Math.atan2(hipF.x,hipF.z),0,'YXZ');this.J['k'+i]=K;this.J['a'+i]=A});
    // panggul / rok
    {const m=14,c=[],X=[],Z=[],a=[],b=[];for(let i=0;i<m;i++){const t=i/(m-1);const w=t<.5?Math.sin(t*Math.PI):1;c.push(hip.clone().addScaledVector(up,lerp(-.1,.06,t)*S));X.push(side);Z.push(fwd);a.push((f?.158:.158)*S*Math.max(w,.02));b.push((f?.115:.118)*S*Math.max(w,.02))}this.pelvis.set(c,X,Z,a,b,2.2)}
    if(f){const m=20,mid=kn[0].clone().add(kn[1]).multiplyScalar(.5);const spr=kn[0].distanceTo(kn[1])/2;const top=hip.clone().addScaledVector(up,.05);const dir=mid.clone().sub(hip);const len=p.skirt||.94;const pts=[];for(let i=0;i<m;i++){const t=i/(m-1);const e=hip.clone().addScaledVector(dir,t*len*1.04);const w=ss(0,.45,t);pts.push(top.clone().addScaledVector(up,-t*.2).lerp(e,w))}
      const seat=p.pf?1:0;const kx=kn[1].clone().sub(kn[0]).normalize();const xx=side.clone();const Fx=[],Fz=[],a=[],b=[];for(let i=0;i<m;i++){const T=pts[Math.min(i+1,m-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();const x=xx.clone().lerp(kx,ss(.3,1,i/(m-1))*.8);x.addScaledVector(T,-x.dot(T)).normalize();Fx.push(x);Fz.push(x.clone().cross(T).negate().multiplyScalar(-1));const t=i/(m-1);a.push(lerp(.152,Math.max(spr+.085,.165),ss(.1,1,t))+.012*Math.sin(t*3.14));b.push(seat?lerp(.108,.074,ss(0,.8,t)):lerp(.108,.115+(p.flare||0),t)+.018*Math.sin(t*3.14))}
      if(seat){a[m-1]=b[m-1]=.004;pts[m-1].copy(pts[m-2])}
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
