import {THREE,V,clamp,lerp,outExpo} from './lib.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const q=new URLSearchParams(location.search);const W=+q.get('w')||1080,H=Math.round(W*16/9),MS=+(q.get('ms')||4);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),preserveDrawingBuffer:true,antialias:false});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const RT=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:MS});RT.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
const mk=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType});const B1=mk(W>>2,H>>2),B2=mk(W>>2,H>>2),A1=mk(W>>1,H>>1),A2=mk(W>>1,H>>1);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';const sm=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false});
const U=x=>({value:x});
const bright=sm('uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.0,2.2,l),1.);}',{t:U(RT.texture)});
const blur=sm('uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/36.);s+=texture2D(t,v+d*float(i))*g;w+=g;}gl_FragColor=s/w;}',{t:U(null),d:U(new THREE.Vector2())});
const ao=sm(`uniform sampler2D z;uniform mat4 P,I;uniform vec2 px;uniform float rad;
vec3 vp(vec2 u){float d=texture2D(z,u).r;vec4 p=I*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=vp(v);if(-p.z>60.){gl_FragColor=vec4(1.);return;}vec3 a=vp(v+vec2(px.x,0.))-p,a2=p-vp(v-vec2(px.x,0.)),b=vp(v+vec2(0.,px.y))-p,b2=p-vp(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
float r0=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;float o=0.;for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float an=float(i)*2.399+r0;vec2 off=vec2(cos(an),sin(an))*k*rad*vec2(P[0][0],P[1][1])*.5/-p.z;vec3 s=vp(v+off)-p;float l=length(s);o+=max(dot(n,s)/(l+1e-4)-.12,0.)*smoothstep(rad*1.3,rad*.3,l);}
gl_FragColor=vec4(clamp(1.-o/14.*2.6,0.,1.));}`,{z:U(RT.depthTexture),P:U(null),I:U(null),px:U(new THREE.Vector2(1/W,1/H)),rad:U(.28)});
const fin=sm(`uniform sampler2D t,b,a;uniform float ex,vig,flash,time,sat,aoK;uniform vec3 tint;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb;c*=mix(vec3(1.),vec3(texture2D(a,v).r),aoK);c+=texture2D(b,v).rgb*.35;c*=ex*tint;vec2 q=v-.5;c*=1.-vig*dot(q,q)*1.5;c=aces(c*.82);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c+=(fract(sin(dot(gl_FragCoord.xy+time*61.,vec2(12.98,78.23)))*43758.5)-.5)*.018;c=mix(c,vec3(1.),flash);gl_FragColor=vec4(c,1.);}`,{t:U(RT.texture),b:U(B1.texture),a:U(A1.texture),ex:U(1),vig:U(.8),flash:U(0),time:U(0),sat:U(1.12),aoK:U(1),tint:U(new THREE.Vector3(1,1,1))});
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fin);qm.frustumCulled=false;qs.add(qm);const pass=(m,rt)=>{qm.material=m;R.setRenderTarget(rt);R.render(qs,qc)};
const O=document.createElement('canvas');O.width=W;O.height=H;const g=O.getContext('2d');const K=W/1080;
await Promise.all(['800 60px Montserrat','900 60px Montserrat'].map(f=>document.fonts.load(f)));
const mod=await import(q.get('video')+'/shots.js');const SH=mod.shots;let cur=null,built=null;
function build(i){if(built)built.scene.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose()});const s=SH[i];const sc=new THREE.Scene();sc.environment=env;sc.environmentIntensity=.35;const cam=new THREE.PerspectiveCamera(40,9/16,.05,3000);const c={scene:sc,cam,look:{ex:1,vig:.8,flash:0,sat:.98,ao:.28,aoK:1},add:(...a)=>{sc.add(...a);return a[0]}};c.update=s.make(c)||(()=>{});built=c;cur=i;return c}
function text(s,t){g.clearRect(0,0,W,H);g.save();g.scale(K,K);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  // teks: potongan kata, kata kunci *kuning*
  let ch=null;for(const c of s.caps||[])if(t>=c[0]&&t<c[1])ch=c;if(ch){const k=outExpo(clamp((t-ch[0])/.18));let sz=80;g.font=`900 ${sz}px Montserrat`;const words=ch[2].split(' ');const L=[[]];const tot=g.measureText(ch[2].replace(/\*/g,'').toUpperCase()).width;const lim=tot>930?Math.max(tot*.56,Math.max(...words.map(w=>g.measureText(w.replace(/\*/g,'').toUpperCase()).width))+1):930;for(const w of words){const tr=[...L.at(-1),w].join(' ').replace(/\*/g,'').toUpperCase();if(L.at(-1).length&&g.measureText(tr).width>lim&&L.length<2)L.push([w]);else L.at(-1).push(w)}
    g.translate(540,1395);g.scale(.88+.12*k,.88+.12*k);L.forEach((ws,i)=>{const full=ws.join(' ').replace(/\*/g,'').toUpperCase();let x=-g.measureText(full).width/2;const y=(i-(L.length-1)/2)*96;for(const w of ws){const hi=w.includes('*'),u=w.replace(/\*/g,'').toUpperCase();const ww=g.measureText(u+' ').width;g.textAlign='left';g.lineWidth=20;g.strokeStyle='rgba(12,9,8,.95)';g.strokeText(u,x,y);g.fillStyle=hi?'#ffd23c':'#fff';g.fillText(u,x,y);x+=ww}})}
  g.restore();if(s.hud){g.save();g.scale(K,K);s.hud(g,t);g.restore()}}
window.frame=(i,t)=>{if(cur!==i)build(i);const s=SH[i],c=built;c.update(t,t/s.dur);c.cam.updateProjectionMatrix();c.cam.updateMatrixWorld();R.setRenderTarget(RT);R.setClearColor(0);R.clear();R.render(c.scene,c.cam);
  ao.uniforms.P.value=c.cam.projectionMatrix;ao.uniforms.I.value=c.cam.projectionMatrixInverse;ao.uniforms.rad.value=c.look.ao;pass(ao,A1);blur.uniforms.t.value=A1.texture;blur.uniforms.d.value.set(.8/(W>>1),0);pass(blur,A2);blur.uniforms.t.value=A2.texture;blur.uniforms.d.value.set(0,.8/(H>>1));pass(blur,A1);
  pass(bright,B1);for(const r of[1,2]){blur.uniforms.t.value=B1.texture;blur.uniforms.d.value.set(r/(W>>2),0);pass(blur,B2);blur.uniforms.t.value=B2.texture;blur.uniforms.d.value.set(0,r/(H>>2));pass(blur,B1)}
  const u=fin.uniforms,l=c.look;u.ex.value=l.ex;u.vig.value=l.vig;u.flash.value=l.flash;u.sat.value=l.sat;u.aoK.value=l.aoK;u.time.value=(i*7.3+t)%50;if(l.tint)u.tint.value.set(...l.tint);else u.tint.value.set(1,1,1);pass(fin,null);
  text(s,t);const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.drawImage(R.domElement,0,0);if(!window.NOTEXT)x.drawImage(O,0,0);return o.toDataURL('image/jpeg',.93)};
window.SHOTS=SH.map(s=>({id:s.id,dur:s.dur,say:s.say}));window.READY=true;
