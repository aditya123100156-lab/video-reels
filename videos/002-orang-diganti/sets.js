// Jalan kecil dengan deretan ruko (rekaan). Trotoar z -2..1, aspal z 1..8, ruko di z<-2
import {THREE,PS2,V,rng,mat,tex,box,cyl,tubeOf,canvasTex,label,lerp} from '/engine/lib.js';
const T=(k,w,h,f,rep)=>canvasTex(k,w,h,f,{rep});
const dots=(g,w,h,n,a,r)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${r()>.5?'255,255,255':'0,0,0'},${a*r()})`;const s=2+r()*6;g.fillRect(r()*w,r()*h,s,s)}};
const asphalt=rep=>T('asp',256,256,(g,w,h)=>{const r=rng(2);g.fillStyle='#55565a';g.fillRect(0,0,w,h);dots(g,w,h,2600,.08,r)},rep);
const pave=rep=>T('pav',256,256,(g,w,h)=>{const r=rng(3);g.fillStyle='#8d857a';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=-1;x<4;x++){const l=62+r()*9;g.fillStyle=`hsl(32,${11+r()*6}%,${l}%)`;g.fillRect(x*64+(y%2)*32+2,y*64+2,60,60)}dots(g,w,h,900,.1,r)},rep);
const roll=c=>T('roll'+c,128,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,w,4);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,y+5,w,3)}});
const plaster=(c,s)=>T('pl'+c,256,256,(g,w,h)=>{const r=rng(s);g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<14;i++){const x=r()*w;const q=g.createLinearGradient(0,0,0,h*(.3+r()*.6));q.addColorStop(0,'rgba(60,45,30,.2)');q.addColorStop(1,'rgba(60,45,30,0)');g.fillStyle=q;g.fillRect(x,0,6+r()*22,h)}dots(g,w,h,700,.07,r)});
const win=()=>T('win',128,128,(g,w,h)=>{g.fillStyle='#e8e0d0';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#6f93a8');q.addColorStop(.5,'#a9c4cf');q.addColorStop(1,'#4d6c80');g.fillStyle=q;g.fillRect(9,9,50,110);g.fillRect(69,9,50,110)});
const awn=(a,b)=>T('awn'+a,128,32,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(i*16,0,16,h)}});
export function street(c,o={}){const G=new THREE.Group();c.add(G);const M=(m,x={})=>mat('#fff',{map:m,roughness:.9,...x});
  G.add(box(44,.1,9,M(asphalt([14,3])),0,-.17,5.5));G.add(box(44,.2,3.4,M(pave([18,1.4])),0,-.1,-.7));
  for(let i=0;i<44;i++)G.add(box(.98,.22,.16,mat(i%2?'#26262a':'#e9e4d6',{roughness:.85}),-21.5+i,-.105,1.06));for(let i=0;i<9;i++)G.add(box(1.7,.01,.14,mat('#e8e2cf'),-20+i*5,-.115,5.2));
  const cs=['#d9b98a','#9fb8a4','#d8907a','#c9c2b0','#a7b4c9','#e0c670','#b99aa8'];const nm=['TOKO JAYA','FOTOKOPI','WARUNG BU TUTI','PANGKAS','LAUNDRY','SERVIS HP','TOKO KUE'];const ro=['#5f7d8a','#a34a3a','#4f7a5a','#7a6a5a','#3f5f8f','#8a8a86','#a86b3a'];
  for(let i=0;i<7;i++){const x=-15.6+i*5.2,H=6.2+((i*37)%3)*.7;const wl=M(plaster(cs[i],i+4));G.add(box(5.16,H,4,wl,x,H/2,-4.45));G.add(box(5.2,.22,.4,mat('#efe7d6'),x,H,-2.4));G.add(box(3.5,2.5,.08,M(roll(ro[i])),x-.5,1.25,-2.42));G.add(box(.85,2.1,.08,mat('#6b4a33'),x+1.85,1.05,-2.42));
    const s=box(4.6,.62,.12,mat('#fff',{map:label(nm[i],{w:512,h:72,font:'900 54px Montserrat',fg:['#fff6df','#ffe04a','#fff'][i%3],bg:['#a3352c','#24508a','#2d6b45','#6b3a78'][i%4]})}),x,3.12,-2.36);G.add(s);
    const a=box(4.9,.05,1.25,M(awn(['#c8463a','#2f6fa8','#3f8a58','#d08a2e'][i%4],'#f2ead8')),x,2.72,-1.9);a.rotation.x=.24;G.add(a);for(const k of[-1.2,1.2])G.add(box(1.25,1.25,.08,M(win()),x+k,4.7,-2.42));if(i%2)G.add(box(.75,.5,.35,mat('#dcdad2'),x+.0,3.75,-2.28))}
  // tiang & kabel listrik
  for(const x of[-10.6,1.9+3.2,15]){G.add(cyl(.09,.13,7.4,mat('#8b8780'),x,3.7,.72,PS2?6:16));G.add(box(1.5,.09,.09,mat('#6a5a48'),x,6.9,.72));G.add(box(.34,.5,.3,mat('#6f7478'),x+.12,5.7,.72))}
  const cb=mat('#1c1b1d');for(const d of[-.6,0,.6])for(const[a,b]of[[-10.6,5.1],[5.1,15]]){const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push(V(lerp(a,b,t),6.96-1.0*(1-(2*t-1)**2)*.6,.72+d*.0+d*.5))}const w=tubeOf(p,.014,cb,PS2?8:40,PS2?3:6);G.add(w)}
  // pot & pohon
  const lf=T('leaf',128,128,(g,w,h)=>{const r=rng(6);g.fillStyle='#3f7a3a';g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`hsl(${95+r()*28},${38+r()*20}%,${22+r()*26}%)`;g.beginPath();g.ellipse(r()*w,r()*h,8,4,r()*6,0,7);g.fill()}});
  for(const[x,z,s]of[[-6.9,-.1,1],[9.3,-.1,1.15],[-13,-.1,.9]]){G.add(box(1.0,.34,1.0,mat('#b0a08a'),x,.17,z));G.add(cyl(.09*s,.14*s,2.6*s,mat('#6a4a30'),x,1.4*s,z,PS2?6:14));const r=rng(x*7+99|0);for(let i=0;i<6;i++){const q=new THREE.Mesh(new THREE.IcosahedronGeometry((.62+r()*.35)*s,PS2?1:3),M(lf));q.position.set(x+(r()-.5)*1.3*s,(2.9+r()*1.0)*s,z+(r()-.5)*1.1*s);q.castShadow=q.receiveShadow=true;G.add(q)}}
  for(const x of[-3.4,3.0,6.6])for(const d of[0,.42]){G.add(cyl(.17,.12,.3,mat('#a8563a'),x+d,.15,-1.75,PS2?7:20));const q=new THREE.Mesh(new THREE.IcosahedronGeometry(.25,PS2?0:3),M(lf));q.position.set(x+d,.48,-1.75);q.castShadow=true;G.add(q)}
  // langit
  c.scene.background=T('sky',16,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5f9fd6');q.addColorStop(.55,'#b5d6e8');q.addColorStop(1,'#efe6cf');g.fillStyle=q;g.fillRect(0,0,w,h)});c.scene.fog=new THREE.Fog('#d5dfe0',14,52);c.scene.environmentIntensity=.42;
  const k=new THREE.DirectionalLight('#ffe9c4',PS2?2.5:2.9);k.position.set(-3.4,6.2,5);k.target.position.set(0,.6,-.6);k.castShadow=true;const S=PS2?512:2048;k.shadow.mapSize.set(S,S);Object.assign(k.shadow.camera,{left:-4.5,right:4.5,top:4,bottom:-3.5,near:.5,far:20});k.shadow.bias=PS2?-.004:-.0005;k.shadow.normalBias=PS2?.02:.012;c.add(k,k.target);const f=new THREE.HemisphereLight('#bcd9f2','#a08a6c',PS2?1.55:.8);c.add(f);c.look.ao=.25;return G}
