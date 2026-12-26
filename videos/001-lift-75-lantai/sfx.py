#!/usr/bin/env python3
"""Efek dan musik latar disintesis dari nol (tanpa rekaman orang lain). sfx.py keluar.wav [peta.json]"""
import sys,json,pathlib,wave,numpy as np
SR=44100
B0=[2.7,2.6,2.2,2.8,3,2.8,3,2.3,2.8,2.5,3,2.6,1.9,1.7,2.9,2.5,3.5,4,2.6,4,1.25,4,3.5,3.8] # durasi rancangan
W=json.loads((pathlib.Path(__file__).parent/'waktu.json').read_text());S=np.array([v[0] for v in W['shot'].values()]+[W['akhir']]);P=json.loads(open(sys.argv[2]).read()) if len(sys.argv)>2 else None
S0,D0=S,np.diff(S)
def M(t): # waktu lama -> waktu narasi yang sudah dirapatkan
    return np.interp(t,[a for a,_ in P],[b for _,b in P]) if P else t
S=np.array([M(t) for t in S0]);D=np.diff(S)
def E(k,t):return M(S0[k]+t*D0[k]/B0[k]) # detik kejadian di dalam shot
N=int(S[-1]*SR);out=np.zeros(N);R=np.random.default_rng(1)
def T(d):return np.arange(int(d*SR))/SR
def band(n,lo,hi):
    f=np.fft.rfft(R.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);f*=1/(1+(q/hi)**4)*(q**2/(q**2+lo**2));y=np.fft.irfft(f,n);return y/np.abs(y).max()
def put(t,y,g=1):
    i=int(t*SR);y=y[:max(0,N-i)];out[i:i+len(y)]+=g*y
def fade(y,a=.05,b=.1):
    n=len(y);e=np.minimum(1,np.minimum(np.arange(n)/(a*SR),np.arange(n)[::-1]/(b*SR)));return y*e
def fall(k,g=.3,k2=None):
    a,b=S[k],S[(k2 or k)+1];n=int((b-a)*SR);t=np.arange(n)/SR;put(a,fade(band(n,90,900)*(.75+.25*np.sin(2*np.pi*5.8*t))+.35*np.sin(2*np.pi*46*t)),g)
def snap(t,g):q=T(.5);put(t,band(len(q),700,7000)*np.exp(-q*32)+.5*np.sin(2*np.pi*(900*np.exp(-q*9)+240)*q)*np.exp(-q*9),g)
def boom(t,g):q=T(1.6);put(t,np.sin(2*np.pi*(34*q+22*(1-np.exp(-q*7))/7*4))*np.exp(-q*3)+.7*band(len(q),50,1800)*np.exp(-q*6),g)
fall(0,.34);fall(1,.3);fall(2,.4);fall(14,.34,15);fall(16,.36);fall(17,.24);fall(18,.14)
for k in(6,7):
    q=T(D[k]);put(S[k],fade(sum(np.sin(2*np.pi*f*q+np.sin(2*np.pi*1.7*q))/i for i,f in enumerate((78,81,156,234),1))*np.linspace(.4,1,len(q))),.17)
boom(S[8],.75);q=T(5.3);put(S[8],fade(band(len(q),200,2600)*(R.random(len(q))>.997)*3+.25*band(len(q),60,300),.3,.6),.16)
for d in(.9,1.5,2.05):snap(E(11,d),.3)
q=T(1.0);put(E(12,.55),fade(band(len(q),120,700),.1,.1),.2);boom(E(12,1.52),.22);snap(E(13,.72),.7);boom(E(13,.72),.35)
for i in range(3):q=T(.6);put(E(14,(0,.925,1.857)[i]+.08),band(len(q),150,1600)*np.exp(-((q-.25)/.1)**2),.4)
for d in(.7,1.35,1.9):snap(E(15,d),.22)
q=T(2.7);put(E(19,.25),fade(band(len(q),500,3500)*(.5+.5*np.sin(2*np.pi*6.5*q)),.1,.2),.13);boom(E(20,.3),.95);snap(E(20,.3),.4)
for k in range(1,24): # desir halus tiap ganti gambar
    q=T(.36);put(S[k]-.1,band(len(q),300,2600)*np.exp(-((q-.12)/.06)**2),.1)
# musik latar: denyut rendah yang makin tegang, hening sebelum putus dan sebelum hantaman, lalu hangat
mus=np.zeros(N);BT=60/112/2
def note(f,d,c):q=T(d);return (np.sin(2*np.pi*f*q)+.45*np.sin(4*np.pi*f*q)+.2*np.sin(6*np.pi*f*q))*np.exp(-q*c)*np.minimum(1,q/.006)
cut,hit,warm=E(13,.4),E(20,.12),S[22]
t=0;i=0
while t<S[-1]-.3:
    quiet=(cut<t<E(13,.72)) or (hit<t<S[21]+.3)
    if not quiet:
        ten=.55 if t<S[3] else .28 if t<S[6] else .42 if t<S[12] else .7 if t<hit else .4
        roots=(55,55,51.91,58.27) if t<warm else (65.41,65.41,58.27,49)
        f=roots[(i//16)%4]*(2 if i%8 in(3,6) else 1);y=note(f,.42,7)*ten;j=int(t*SR);y=y[:N-j];mus[j:j+len(y)]+=y
        if ten>.5 and i%2==0:
            q=T(.05);j=int(t*SR);y=band(len(q),5000,12000)*np.exp(-q*90)*.12;y=y[:N-j];mus[j:j+len(y)]+=y
    t+=BT;i+=1
out+=.2*mus
# naik menjelang hantaman
q=T(1.6);j=E(20,.3)-1.6;put(j,band(len(q),300,3500)*(q/1.6)**3,.3)
out=np.tanh(out*1.25)*.85;w=wave.open(sys.argv[1],'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((out*32000).astype('<i2').tobytes())
