#!/usr/bin/env python3
"""suara_sinema.py VIDEO.mp4 DURASI.json KELUAR.mp4 [narasi.mp3] : efek + suasana + musik gaya sinema, semuanya dibuat dari kode.
Suasana (amb): gelap | emas | malam | hujan | sunyi | kenang | haru"""
import sys,json,subprocess,wave,numpy as np
SR=44100;rs=np.random.RandomState(5);T=lambda d:np.arange(int(d*SR))/SR;pi2=2*np.pi
def bp(x,lo,hi):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);f*=1/(1+(lo/np.maximum(q,1))**6)*1/(1+(q/hi)**6);return np.fft.irfft(f,len(x))
nz=lambda d:rs.randn(int(d*SR));nrm=lambda x:x/(np.abs(x).max()+1e-9)
def nada(f,d,h=(1,.4,.2),k=6):t=T(d);return sum(a*np.sin(pi2*f*(i+1)*t)*np.exp(-k*(1+i*.5)*t) for i,a in enumerate(h))
def sapu(f0,f1,d,b=1):t=T(d);f=f0*(f1/f0)**((t/d)**b);return np.sin(pi2*np.cumsum(f)/SR)
def F(n):
    if n=='hantam': # benturan besar: sub turun + retakan + gemuruh
        d=1.9;t=T(d);x=1.2*sapu(95,28,d,.5)*np.exp(-t*3.2)+.7*bp(nz(d),60,900)*np.exp(-t*7)+.55*bp(nz(d),1200,7000)*np.exp(-t*26)
        for _ in range(26):
            i=int(rs.uniform(.05,.9)*SR);y=bp(nz(.04),500,4000)*np.exp(-T(.04)*120)*rs.uniform(.1,.5);x[i:i+len(y)]+=y
        return nrm(np.tanh(x*1.6))
    if n=='raksasa':d=.9;t=T(d);return nrm(np.tanh(1.5*(sapu(80,32,d,.5)*np.exp(-t*6)+.4*bp(nz(d),60,600)*np.exp(-t*10))))
    if n=='geram': # geraman rendah
        d=1.7;t=T(d);f=46+7*np.sin(pi2*1.1*t)+3*np.sin(pi2*6.3*t);ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph+k)/k**.8 for k in range(1,16));x=x*(.55+.45*np.sin(pi2*23*t))+.6*bp(nz(d),80,700);return nrm(np.tanh(bp(x,50,900)*1.5))*np.sin(np.pi*t/d)**.8
    if n=='raung':
        d=1.25;t=T(d);f=(95+150*np.sin(np.pi*np.minimum(1,t/.9))**1.2)*(1+.03*np.sin(pi2*31*t));ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k**.55 for k in range(1,18))+1.1*bp(nz(d),300,3800);x=bp(np.tanh(x*.9),80,3600);return nrm(x)*np.minimum(1,t/.05)*np.exp(-np.maximum(0,t-.65)*5)
    if n=='petir':
        d=2.6;t=T(d);x=bp(nz(d),900,8000)*np.exp(-t*16)*1.1+bp(nz(d),40,420)*(np.exp(-t*1.7)*(.55+.45*np.sin(pi2*3.1*t+1)*np.sin(pi2*1.7*t)))*1.6;return nrm(x)
    if n=='riser':d=1.5;t=T(d);return nrm((bp(nz(d),300,6000)*(t/d)**3+.5*sapu(120,900,d)*(t/d)**2.5))*np.minimum(1,(d-t)/.03)
    if n=='wus':d=.55;t=T(d);x=bp(nz(d),250,3800);return nrm(x)*np.sin(np.pi*(t/d)**.7)**2.4
    if n=='angin':d=1.6;t=T(d);return nrm(bp(nz(d),150,1100))*np.sin(np.pi*t/d)
    if n=='cap':d=.4;t=T(d);return nrm(1.1*nada(74,d,(1,.5,.2),16)+.9*bp(nz(d),300,2600)*np.exp(-t*42)+.4*nada(610,d,(1,.3),60))
    if n in('langkah','langkahlari'):
        s=lambda:nrm(bp(nz(.12),180,2200)*np.exp(-T(.12)*42)+.8*nada(92,.12,(1,),34))
        if n=='langkah':return s()
        o=np.zeros(int(2.4*SR))
        for i in range(11):p=int((i*.19)*SR);x=s()*rs.uniform(.6,1);o[p:p+len(x)]+=x
        return o
    if n=='gedebuk':d=.5;return nrm(nada(62,d,(1,.5,.2),10)+.5*bp(nz(d),100,1200)*np.exp(-T(d)*18))
    if n=='detak':
        o=np.zeros(int(.6*SR));
        for p,g in((0,1),(.17,.7)):x=nada(52,.3,(1,.5),17)*g;i=int(p*SR);o[i:i+len(x)]+=x
        return nrm(o)
    if n=='pop':d=.13;t=T(d);return np.sin(pi2*(380*t+2800*t*t))*np.exp(-t*24)
    if n=='puf':d=.5;return nrm(bp(nz(d),200,2600))*np.exp(-T(d)*9)*np.minimum(1,T(d)/.01)
    if n=='notif':return nrm(np.concatenate([nada(1318,.12,(1,.2),9),nada(1760,.45,(1,.2),8)]))
    if n=='ngeong':
        d=.62;t=T(d);f=np.interp(t,[0,.16,.36,d],[430,760,700,420])*(1+.012*np.sin(pi2*9*t));ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph)*np.exp(-((f*k-np.interp(t,[0,.3,d],[900,1700,800]))/700)**2) for k in range(1,9));return nrm(x)*np.sin(np.pi*np.minimum(1,t/d))**.6
    if n=='seruput':d=.5;t=T(d);return nrm(bp(nz(d),900,5200)*(1+.8*np.sin(pi2*(26+40*t)*t)))*np.sin(np.pi*t/d)**.7
    if n=='ayam':
        o=np.zeros(int(1.1*SR))
        for p,d,a,b in[(0,.16,620,760),(.2,.16,760,850),(.4,.6,900,700)]:
            t=T(d);f=np.linspace(a,b,len(t))*(1+.02*np.sin(pi2*22*t));ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k**.7 for k in range(1,9))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12);i=int(p*SR);o[i:i+len(x)]+=x
        return nrm(bp(o,500,4500))
    if n=='koin':
        o=np.zeros(int(1.3*SR))
        for _ in range(14):f=rs.uniform(2600,4300);x=nada(f,.35,(1,),14)+.5*nada(f*1.51,.35,(1,),18);i=int(rs.uniform(0,.8)*SR);o[i:i+len(x)]+=x*rs.uniform(.3,1)
        return nrm(o)
    if n=='jatuhkecil':return nrm(nada(210,.2,(1,.4),26)+.6*bp(nz(.2),900,5000)*np.exp(-T(.2)*55))
    if n=='kilau':
        o=np.zeros(int(1.4*SR))
        for i,f in enumerate([1319,1760,2217,2637]):x=nada(f,.8,(1,.2),6);p=int(i*.06*SR);o[p:p+len(x)]+=x
        return nrm(o)
    if n=='lonceng':
        o=np.zeros(int(3.2*SR))
        for i,f in enumerate([523.3,659.3,784,1046.5]):x=nada(f,2.9,(1,.35,.12),1.7);p=int(i*.045*SR);o[p:p+len(x)]+=x*[1,.8,.8,.5][i]
        return nrm(o)
    if n=='derit':d=.7;t=T(d);f=520+160*np.sin(pi2*2.1*t);return nrm(bp(np.sign(np.sin(pi2*np.cumsum(f)/SR))*(.5+.5*np.sin(pi2*37*t)),400,3000))*np.sin(np.pi*t/d)*.6
    if n=='bayi':
        o=np.zeros(int(1.3*SR))
        for p,d in((0,.5),(.62,.55)):t=T(d);f=np.interp(t,[0,.12,d],[420,560,400])*(1+.02*np.sin(pi2*7*t));ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k for k in range(1,7))*np.sin(np.pi*t/d)**.6;i=int(p*SR);o[i:i+len(x)]+=x
        return nrm(bp(o,350,3500))
    if n=='kenang':d=1.5;t=T(d);return nrm(sum(np.sin(pi2*f*t+i)*np.exp(-t*2.2) for i,f in enumerate((880,1108.7,1318.5,1760))))*np.minimum(1,t/.02)
    if n=='amblas': # rumah turun: tanah berderak + dentum pendek
        d=.95;t=T(d);x=1.1*sapu(88,38,d,.5)*np.exp(-t*7)+.5*bp(nz(d),90,900)*np.exp(-t*8)
        for _ in range(34):
            i=int(rs.uniform(0,.6)**1.4*SR);y=bp(nz(.03),700,4200)*np.exp(-T(.03)*150)*rs.uniform(.1,.55);x[i:i+len(y)]+=y[:len(x)-i]
        return nrm(np.tanh(x*1.4))
    if n=='krek':d=.55;t=T(d);f=np.interp(t,[0,.2,.4,d],[150,240,180,120]);x=np.sign(np.sin(pi2*np.cumsum(f)/SR))*(np.sin(pi2*np.cumsum(f*.13+9)/SR)>.1);return nrm(bp(x+.4*nz(d),300,2600))*np.sin(np.pi*t/d)**.7
    if n=='genteng':
        o=np.zeros(int(1.3*SR))
        for _ in range(11):f=rs.uniform(620,1500);x=nada(f,.16,(1,.6,.35),38)+.5*bp(nz(.16),1500,7000)*np.exp(-T(.16)*70);i=int(rs.uniform(0,1.0)*SR);o[i:i+len(x)]+=x*rs.uniform(.3,1)
        return nrm(o)
    if n=='kruk': # perut lapar
        d=1.05;t=T(d);f=np.interp(t,[0,.25,.45,.8,d],[95,150,105,170,90])*(1+.12*np.sin(pi2*13*t));ph=pi2*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k**1.1 for k in range(1,9))*(.5+.5*np.sin(pi2*(17+9*t)*t));return nrm(bp(x,80,1200))*np.sin(np.pi*t/d)**.6
    if n=='kertas':
        d=.6;x=np.zeros(int(d*SR))
        for _ in range(26):i=int(rs.uniform(0,.52)*SR);y=bp(nz(.05),1800,9000)*np.exp(-T(.05)*90)*rs.uniform(.2,1);x[i:i+len(y)]+=y
        return nrm(x)
    if n=='bisik':
        d=1.1;t=T(d);x=bp(nz(d),1500,6500)*np.clip(np.sin(pi2*5.3*t+1)+.4*np.sin(pi2*8.9*t),0,1);return nrm(x)*np.sin(np.pi*t/d)**.5
    if n in('hening','tenang'):return np.zeros(int(.1*SR))
    raise SystemExit('suara tidak dikenal: '+n)
KERAS={'amblas':.62,'krek':.16,'genteng':.26,'kruk':.36,'kertas':.12,'bisik':.07,'hantam':.78,'raksasa':.62,'geram':.42,'raung':.6,'petir':.55,'riser':.22,'wus':.3,'angin':.2,'cap':.42,'langkah':.2,'langkahlari':.2,'gedebuk':.5,'detak':.5,'pop':.34,'puf':.3,'notif':.16,'ngeong':.2,'seruput':.2,'ayam':.13,'koin':.18,'jatuhkecil':.3,'kilau':.13,'lonceng':.24,'derit':.09,'bayi':.09,'kenang':.12}
MUS=None
if '--musik' in sys.argv:i=sys.argv.index('--musik');MUS=json.load(open(sys.argv[i+1]));del sys.argv[i:i+2]
vid,dj,out=sys.argv[1:4];S=json.load(open(dj));tot=sum(s[1] for s in S);N=int(tot*SR);E=2*SR;fx=np.zeros((2,N+4*SR));mu=np.zeros((2,N+4*SR));am=np.zeros((2,N+4*SR))
def taruh(b,t,x,g,pan=0.):
    i=int(max(0,t)*SR);n=min(len(x),b.shape[1]-i)
    if n>0:b[0,i:i+n]+=x[:n]*g*(1-max(0,pan)*.5);b[1,i:i+n]+=x[:n]*g*(1+min(0,pan)*.5)
MOD={};t0=0;seg=[]
for s in S:
    seg.append((t0,t0+s[1],s[5],s[0]))
    for t,n,g in s[4]:taruh(fx,t0+t*s[1]/s[3],F(n),g*KERAS.get(n,.3),rs.uniform(-.25,.25))
    t0+=s[1]
def topeng(f,w=.12):
    m=np.zeros(N+4*SR)
    for a,b,k,i in seg:m[int(a*SR):int(b*SR)]=f(k,i)
    q=int(w*SR);c=np.cumsum(np.insert(m,0,0));o=(c[q:]-c[:-q])/q;return np.pad(o,(q//2,len(m)-len(o)-q//2),mode='edge')
t=np.arange(N+4*SR)/SR
# hujan: desis + tetes; hening saat dipayungi lalu lembut
hj=topeng(lambda k,i:0 if k!='hujan' else {'turun':.9,'buka2':.28,'payung':.42,'label':.45,'hujankecil':.35}.get(i,1.0));
for q in(0,1):am[q]+=(bp(rs.randn(len(t)),700,9000)*.030+bp(rs.randn(len(t)),150,700)*.045)*hj
for _ in range(int(tot*26)):
    u=rs.uniform(0,tot);k=hj[int(u*SR)]
    if k>.1:d=.03;x=np.sin(pi2*rs.uniform(900,2600)*T(d))*np.exp(-T(d)*150);taruh(am,u,x,.05*k*rs.uniform(.3,1),rs.uniform(-1,1))
gl=topeng(lambda k,i:1. if k=='gelap' else 0);an=bp(rs.randn(len(t)),90,520)
for q in(0,1):am[q]+=an*.10*gl*(.7+.3*np.sin(pi2*.23*t+q))
em=topeng(lambda k,i:1. if k in('emas','haru') else 0)
u=.3
while u<tot:
    if em[int(u*SR)]>.6:
        for j in range(rs.randint(2,5)):d=rs.uniform(.06,.12);q=T(d);f=rs.uniform(2700,3900);taruh(am,u+j*.15,np.sin(pi2*(f*q+rs.uniform(-6000,7000)*q*q))*np.sin(np.pi*q/d),.022,rs.uniform(-1,1))
    u+=rs.uniform(1.1,2.6)
ml=topeng(lambda k,i:1. if k=='malam' else 0);jk=np.sin(pi2*4300*t)*(np.sin(pi2*28*t)>0)*(np.sin(pi2*1.35*t)>-.2)
for q in(0,1):am[q]+=bp(jk,2500,6500)*.010*ml
# ---- musik asli: tegang (denyut + senar rendah) dan hangat (piano + pad) ----
hz=lambda m:440*2**((m-69)/12)
def senar(f,d):x=T(d);return (sum(np.sin(pi2*f*k*(1+.0009*np.sin(pi2*5*x+k))*x)/k for k in range(1,9)))*np.minimum(1,x/.012)*np.exp(-x*9)
def pad(f,d):
    x=T(d);e=np.minimum(1,x/.5)*np.minimum(1,(d-x)/.6);return sum(np.sin(pi2*f*r*x+p)+.35*np.sin(pi2*2*f*r*x+p) for r,p in((1,0),(1.004,1),(.996,2)))*e/3
def piano(f,d):x=T(d);return (np.sin(pi2*f*x)+.45*np.sin(pi2*2*f*x)*np.exp(-x*2.5)+.2*np.sin(pi2*3*f*x)*np.exp(-x*4)+.08*np.sin(pi2*4.02*f*x)*np.exp(-x*7))*np.exp(-x*1.9)*np.minimum(1,x/.006)
def blok(id):return [q for q in seg if q[3] in id]
# bagian: tegang = buka, raung, gelap(akhir), gunung..turun ; ceria kecil = kucing..sombong ; hangat = payung..akhir
A={q[3]:q for q in seg};bpm=132;bt=60/bpm
def tegang(a,b,g0,g1,akar=(38,38,41,36)):
    u=a;i=0
    while u<b-.05:
        r=akar[(i//8)%len(akar)];k=(u-a)/(b-a);g=g0+(g1-g0)*k;nt=[0,0,12,0,7,0,12,3][i%8];taruh(mu,u,senar(hz(r+nt),.32),.075*g,-.2 if i%2 else .2)
        if i%4==0:x=nada(48,.35,(1,.4),11);taruh(mu,u,x,.34*g)
        if i%8==4:taruh(mu,u,bp(nz(.12),900,6000)*np.exp(-T(.12)*40),.05*g)
        if i%16==0:d=min(16*bt/2,b-u+.4);[taruh(mu,u,pad(hz(m),d),.045*g,p) for m,p in((r+12,-.4),(r+19,.4),(r+15,0))]
        u+=bt/2;i+=1
def petik(a,b):
    P=[62,69,74,78,74,69, 59,66,71,74,71,66, 55,62,67,71,67,62, 57,64,69,73,69,64];u=a;i=0;h=.21
    while u<b-.05:
        m=P[i%24];taruh(mu,u,nada(hz(m+12),.5,(1,.3,.12),9),.115,.35 if i%2 else -.35)
        if i%6==0:taruh(mu,u,nada(hz(m-12),.8,(1,.4,.1),5),.20)
        if i%3==0:taruh(mu,u,bp(nz(.05),3000,9000)*np.exp(-T(.05)*90),.018)
        u+=h;i+=1
# hangat: melodi sendiri, D mayor, pelan
def hangat(a,b):
    ak=[(50,57,62,66),(47,54,59,62),(43,50,55,59),(45,52,57,61)];mel=[(0,78),(1.5,76),(2,74),(3,69), (4,71),(5.5,74),(6,73),(7,74), (8,71),(9.5,69),(10,71),(11,74), (12,73),(13,76),(14,69), (16,78),(17.5,81),(18,78),(19,76), (20,74),(21.5,71),(22,74),(23,78), (24,79),(25.5,78),(26,76),(27,74), (28,76),(30,73), (32,78),(33.5,76),(34,74),(35,69),(36,71),(37.5,74),(38,78),(39,81),(40,79),(41.5,78),(42,76),(43,74),(44,73),(45,76),(46,74)]
    q=.62;i=0
    while a+i*4*q<b:
        c=ak[i%4];u=a+i*4*q;k=min(1,.55+.12*i)
        [taruh(mu,u,pad(hz(m),4*q+.7),.034*k,p) for m,p in zip(c[1:],(-.5,.5,0))];taruh(mu,u,pad(hz(c[0]-12),4*q+.6),.055*k)
        for j,m in enumerate((c[0],c[1],c[2],c[3],c[2],c[1],c[2],c[3])):taruh(mu,u+j*q/2,piano(hz(m),1.8),.045*k,-.3+.08*j)
        i+=1
    for p,m in mel:
        if a+p*q<b-1.2:taruh(mu,a+p*q,piano(hz(m),2.6),.085,.1)
    taruh(mu,b-1.7,sum(piano(hz(m),3) for m in(50,57,62,66,74)),.07)
sn=np.ones(N+4*SR)
def hening(x,w,k=.05):i0=int(max(0,x-w)*SR);sn[i0:int(x*SR)]*=np.linspace(1,k,int(x*SR)-i0)
def redup(a,b,k):sn[int(a*SR):int(b*SR)]*=k
def dengung(a,d,g=.11):taruh(mu,a,pad(hz(29),d)+.8*pad(hz(30),d)+.4*pad(hz(41),d),g)
def tetes(a,b): # piano jarang untuk rahasia yang mulai terbuka
    P=[62,69,74,66,71,78,64,69];u=a;i=0
    while u<b-.1:taruh(mu,u,piano(hz(P[i%8]),2.4),.075,.3 if i%2 else -.3);u+=.52;i+=1
if MUS is None: # susunan asli video 005
    tegang(0,A['raung'][1],1,1.15);petik(A['kucing'][0],A['pinjol'][0]);tegang(A['pinjol'][0]+.1,A['pinjol'][1],.35,.9,(33,33,36,32));petik(A['aku'][0],A['sombong'][1]);petik(A['gelap'][0],A['gelap'][0]+1.1)
    taruh(mu,A['gunung'][0],pad(hz(26),3.6)+.7*pad(hz(33),3.6),.13);[taruh(mu,A['gunung'][0]+1.33,pad(hz(m),2.6),.075,p) for m,p in((38,0),(41,-.5),(45,.5),(50,0),(53,.3))]
    tegang(A['ikut'][0],A['buntu'][0],.85,1.35);taruh(mu,A['turun'][0],pad(hz(29),2.3)+.8*pad(hz(30),2.3),.10)
    hangat(A['payung'][0]+.5,tot)
    hening(A['gunung'][0]+1.33,.16);hening(A['turun'][1]-.05,.5);redup(A['buka2'][0],A['buka2'][1]+.3,.25)
else: # musik.json: [jenis, adegan awal, geser, adegan akhir, geser, angka lain...]; adegan akhir = akhir adegan itu
    for m in MUS:
        a=A[m[1]][0]+m[2];b=A[m[3]][1]+m[4];x=m[5:]
        if m[0]=='tegang':tegang(a,b,*x)
        elif m[0]=='petik':petik(a,b)
        elif m[0]=='hangat':hangat(a,b)
        elif m[0]=='dengung':dengung(a,b-a,*x)
        elif m[0]=='tetes':tetes(a,b)
        elif m[0]=='hening':hening(b,b-a)
        elif m[0]=='redup':redup(a,b,*x)
X=(mu*sn*1.15+am*(.5+.5*sn)+fx)[:,:N].T;e=int(.5*SR);X[-e:]*=np.linspace(1,0,e)[:,None];X=np.tanh(X*2.3);X=X/np.abs(X).max()*.92
w=wave.open('/tmp/suara.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X*32767).astype('<i2').tobytes());w.close()
nar=sys.argv[4:5];c=['ffmpeg','-y','-loglevel','error','-i',vid,'-i','/tmp/suara.wav']
if nar:c+=['-i',nar[0],'-filter_complex','[2]aresample=44100,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2,loudnorm=I=-15:TP=-2:LRA=9,aresample=44100,asplit[n][k];[1]volume=.5[e];[e][k]sidechaincompress=threshold=.02:ratio=9:attack=8:release=260[d];[d][n]amix=inputs=2:normalize=0,alimiter=limit=.89,aresample=44100[a]']
else:c+=['-filter_complex','[1]loudnorm=I=-15:TP=-1.3:LRA=13[a]']
subprocess.run(c+['-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',out],check=True)
