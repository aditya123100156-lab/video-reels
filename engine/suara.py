#!/usr/bin/env python3
"""suara.py VIDEO.mp4 DURASI.json KELUAR.mp4 [narasi.mp3]  : efek suara + suasana + gamelan pelan, semuanya dibuat dari kode."""
import sys,json,subprocess,wave,numpy as np
SR=44100;rs=np.random.RandomState(7);T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);f*=1/(1+(lo/np.maximum(q,1))**6)*1/(1+(q/hi)**6);return np.fft.irfft(f,len(x))
nz=lambda d:rs.randn(int(d*SR));nrm=lambda x:x/(np.abs(x).max()+1e-9)
def env(d,a=.005,r=None):
    t=T(d);return np.minimum(1,t/a)*np.minimum(1,(d-t)/(r or d*.5))
def nada(f,d,h=(1,.4,.2),k=6):t=T(d);return sum(a*np.sin(2*np.pi*f*(i+1)*t)*np.exp(-k*(1+i*.5)*t) for i,a in enumerate(h))
def kali(a,b):n=min(len(a),len(b));return a[:n]*b[:n]
def tabur(d,n,g):
    o=np.zeros(int(d*SR)+SR)
    for _ in range(n):
        p=int(rs.uniform(0,d)*SR);x=g();o[p:p+len(x)]+=x*rs.uniform(.3,1)
    return np.resize(o,len(T(d+1)))
def koin1():
    f=rs.uniform(2600,4200);return nada(f,.35,(1,0,.0),14)+.6*nada(f*1.51,.35,(1,),18)+.35*nada(f*2.7,.35,(1,),24)
def F(n):
    if n=='tuang':return nrm(tabur(1.5,1500,lambda:bp(nz(.012),2500,9000)*np.exp(-T(.012)*300)))+.25*nrm(bp(nz(2.5),3000,8000))*np.interp(T(2.5),[0,.1,1.3,1.6,2.5],[0,1,1,0,0])
    if n=='koin':return nrm(tabur(.8,13,koin1))
    if n=='kilau':
        o=np.zeros(int(1.6*SR))
        for i,f in enumerate([1047,1319,1568,2093,2637,3136]):
            x=nada(f,.9,(1,.2),5);p=int(i*.07*SR);o[p:p+len(x)]+=x
        return nrm(o)
    if n=='sungai':
        d=3.9;t=T(d);x=bp(nz(d),300,2600)*.35*(1+.3*np.sin(2*np.pi*.7*t))
        for _ in range(170):
            l=.045;q=T(l);f=rs.uniform(450,1500);i=int(rs.uniform(0,d-l)*SR);x[i:i+len(q)]+=np.sin(2*np.pi*(f*q+5000*q*q))*np.sin(np.pi*q/l)*rs.uniform(.1,.5)
        return nrm(x)*env(d,.05,.9)
    if n=='wus':d=.8;return nrm(bp(nz(d),300,2500))*np.sin(np.pi*T(d)/d)**2
    if n=='pop':d=.13;t=T(d);return np.sin(2*np.pi*(420*t+2600*t*t))*np.exp(-t*26)
    if n in('klik','tok'):return nrm(nada(900 if n=='klik' else 520,.12,(1,.5,.3),45)+.4*bp(nz(.12),1500,6000)*np.exp(-T(.12)*90))
    if n=='jatuhkecil':return nrm(nada(180,.18,(1,.3),30)+.5*bp(nz(.18),800,4000)*np.exp(-T(.18)*60))
    if n=='kentong':
        o=np.zeros(int(1.3*SR))
        for p in(0,.2,.4,.52,.72):x=nada(430,.25,(1,.55,.3),24)+.3*bp(nz(.25),600,3000)*np.exp(-T(.25)*80);i=int(p*SR);o[i:i+len(x)]+=x
        return nrm(o)
    if n=='langkah':return nrm(bp(nz(.13),150,1800)*np.exp(-T(.13)*38)+.8*nada(85,.13,(1,),30))
    if n=='gedebuk':return nrm(nada(62,.5,(1,.5,.2),10)+.5*bp(nz(.5),100,1200)*np.exp(-T(.5)*18))
    if n=='tulis':
        d=.85;t=T(d);return nrm(bp(nz(d),2200,7500)*(np.abs(np.sin(2*np.pi*5.2*t))**1.5))*env(d,.02,.1)
    if n=='kertas':d=.2;return nrm(bp(nz(d),1500,9000)*np.exp(-T(d)*18)*(1+np.sin(2*np.pi*60*T(d))))
    if n=='puf':d=.5;return nrm(bp(nz(d),200,2600))*np.exp(-T(d)*9)*np.minimum(1,T(d)/.01)
    if n=='kasir':return nrm(np.pad(nada(2093,1.1,(1,.5,.3),5),(int(.12*SR),0))+np.pad(.6*bp(nz(.1),900,5000)*np.exp(-T(.1)*50)*3,(0,int(1.12*SR)))[:int(.12*SR)+int(1.1*SR)])
    if n=='kring':
        d=.7;t=T(d);return nrm((np.sin(2*np.pi*2350*t)+.6*np.sin(2*np.pi*3720*t))*(.5+.5*np.sign(np.sin(2*np.pi*24*t)))*np.exp(-t*4))
    if n=='ayam':
        P=[(0,.16,620,760),(.2,.16,760,850),(.4,.6,900,700)];o=np.zeros(int(1.1*SR))
        for p,d,a,b in P:
            t=T(d);f=np.linspace(a,b,len(t))*(1+.02*np.sin(2*np.pi*22*t));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k**.7 for k in range(1,9))*env(d,.03,.12);i=int(p*SR);o[i:i+len(x)]+=x
        return nrm(bp(o,500,4500))
    if n=='ngorok':
        d=1.0;t=T(d);return nrm(bp(np.sign(np.sin(2*np.pi*(42+6*t)*t))+.7*nz(d),70,900)*np.sin(np.pi*np.minimum(1,t/.8))**2)
    if n=='hah':d=.3;t=T(d);return nrm(bp(nz(d),500,3000))*np.sin(np.pi*t/d)**2*.6
    if n=='gumam':
        d=1.7;o=np.zeros(int(d*SR))
        for _ in range(26):
            l=rs.uniform(.12,.26);t=T(l);f=rs.choice([115,135,175,210,235])*rs.uniform(.9,1.1);x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-((f*k-rs.uniform(400,900))/500)**2) for k in range(1,14))*np.sin(np.pi*t/l)**2;i=int(rs.uniform(0,d-l)*SR);o[i:i+len(x)]+=x
        return nrm(o)
    if n=='tepuk':return kali(nrm(tabur(1.3,75,lambda:bp(nz(.05),700,4500)*np.exp(-T(.05)*110))),np.interp(T(2.3),[0,.1,.9,1.5,2.3],[.3,1,.9,0,0]))
    if n=='tuangair':
        d=1.5;t=T(d);x=bp(nz(d),500,3500)*.5
        for _ in range(60):
            l=.05;q=T(l);f=rs.uniform(500,1300)+300*rs.uniform();i=int(rs.uniform(0,d-l)*SR);x[i:i+len(q)]+=np.sin(2*np.pi*(f*q+4000*q*q))*np.sin(np.pi*q/l)*1.2
        return nrm(x)*env(d,.08,.2)
    if n=='seruput':d=.55;t=T(d);return nrm(bp(nz(d),900,5200)*(1+.8*np.sin(2*np.pi*(26+40*t)*t)))*np.sin(np.pi*t/d)**.7
    if n=='sedih':o=np.concatenate([nada(392,.35,(1,.3),4),nada(349,.35,(1,.3),4),nada(294,.9,(1,.3),3)]);return nrm(o)
    if n=='jrengjreng':
        o=np.zeros(int(1.3*SR))
        for p,ch in((0,(392,494,587)),(.17,(523,659,784))):
            for k,f in enumerate(ch):x=nada(f,1.0,(1,.5,.3,.2),5);i=int((p+k*.012)*SR);o[i:i+len(x)]+=x
        return nrm(o)
    if n=='tumbuh':d=1.1;t=T(d);return nrm(np.sin(2*np.pi*(260*t+230*t*t))+.4*np.sin(2*np.pi*(520*t+460*t*t)))*np.sin(np.pi*t/d)*(.7+.3*np.sin(2*np.pi*14*t))
    raise SystemExit('suara tidak dikenal: '+n)
KERAS={'sungai':.2,'langkah':.30,'gedebuk':.62,'koin':.26,'kilau':.2,'tuang':.2,'kentong':.4,'kasir':.3,'ngorok':.3,'ayam':.26,'gumam':.2,'tepuk':.24,'tulis':.11,'kertas':.24,'kring':.17,'wus':.3,'sedih':.2,'jrengjreng':.22,'tumbuh':.17,'tuangair':.28,'seruput':.34}
vid,dj,out=sys.argv[1:4];S=json.load(open(dj));tot=sum(s[1] for s in S);N=int(tot*SR);L=np.zeros(N+3*SR);R=np.zeros(N+3*SR)
def taruh(t,x,g,pan=0):
    i=int(t*SR);
    if i<len(L):
        x=x[:len(L)-i];L[i:i+len(x)]+=x*g*(1-max(0,pan)*.5);R[i:i+len(x)]+=x*g*(1+min(0,pan)*.5)
t0=0;amb=np.zeros((2,N+3*SR));sg=np.zeros(N+3*SR);ml=np.zeros(N+3*SR)
for s in S:
    a,b=int(t0*SR),int((t0+s[1])*SR);(ml if s[5]=='malam' else sg)[a:b]=1
    for t,n,g in s[4]:taruh(t0+t*s[1]/s[3],F(n),g*KERAS.get(n,.35),rs.uniform(-.35,.35))
    t0+=s[1]
k=np.hanning(int(.25*SR));k/=k.sum()
def halus(m):
    c=np.cumsum(np.insert(m,0,0));w=int(.2*SR);o=(c[w:]-c[:-w])/w;return np.pad(o,(w//2,len(m)-len(o)-w//2),mode='edge')
sg,ml=halus(sg),halus(ml);t=np.arange(len(L))/SR
angin=nrm(bp(rs.randn(len(L)),120,700));jk=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*(np.sin(2*np.pi*1.35*t)>-.2)+.6*np.sin(2*np.pi*3650*t)*(np.sin(2*np.pi*21*t)>0)*(np.sin(2*np.pi*.9*t+1)>0)
for q,g in((L,1),(R,.85)):q+=angin*(.035*sg+.025*ml)*g+bp(jk,2500,6500)*.014*ml*g
i=0
while i<tot:
    if sg[int(i*SR)]>.5:
        for j in range(rs.randint(2,5)):
            d=rs.uniform(.06,.13);q=T(d);f=rs.uniform(2600,3900);taruh(i+j*.16,np.sin(2*np.pi*(f*q+rs.uniform(-6000,7000)*q*q))*np.sin(np.pi*q/d),.045,rs.uniform(-1,1))
    i+=rs.uniform(.9,2.4)
# gamelan pelan, melodi sendiri (slendro)
sl=[1,1.1487,1.3195,1.5157,1.7411];nt=lambda n:220*sl[n%5]*2**(n//5)
mel=[5,7,8,7,5,4,5,2, 5,7,9,8,7,5,7,4, 8,9,10,9,8,7,5,7, 4,5,7,5,4,2,4,5];bt=.42
def bilah(f,d):q=T(d);return(np.sin(2*np.pi*f*q)+.35*np.sin(2*np.pi*f*2.76*q)*np.exp(-q*9)+.18*np.sin(2*np.pi*f*5.4*q)*np.exp(-q*18))*np.exp(-q*3.2)*np.minimum(1,q/.004)
i=0
while i*bt<tot:
    taruh(i*bt,bilah(nt(mel[i%32]),1.5),.05,-.4)
    if i%2==0:taruh(i*bt+bt/2,bilah(nt(mel[(i+3)%32]+5),1.0),.02,.5)
    if i%4==0:taruh(i*bt,bilah(nt(mel[i%32]-5),2.4),.06,.2)
    if i%16==0:taruh(i*bt,bilah(55*1.32,3)*1.0,.12,0)
    i+=1
X=np.stack([L,R],1)[:N];f=int(.05*SR);X[:f]*=np.linspace(0,1,f)[:,None];e=int(.7*SR);X[-e:]*=np.linspace(1,0,e)[:,None];X=np.tanh(X*1.5);X=X/np.abs(X).max()*.89
w=wave.open('/tmp/suara.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X*32767).astype('<i2').tobytes());w.close()
nar=sys.argv[4:5];c=['ffmpeg','-y','-loglevel','error','-i',vid,'-i','/tmp/suara.wav']
if nar:c+=['-i',nar[0],'-filter_complex','[2]aresample=44100,asplit[n][k];[1]volume=.75[e];[e][k]sidechaincompress=threshold=.05:ratio=4:release=250[d];[d][n]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.2[a]']
else:c+=['-filter_complex','[1]loudnorm=I=-16:TP=-1.5[a]']
subprocess.run(c+['-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',out],check=True)
