#!/usr/bin/env python3
"""Efek dan musik latar disintesis dari nol. sfx.py keluar.wav NAMA_durasi.json"""
import sys,json,wave,numpy as np
SR=44100;J=json.load(open(sys.argv[2]));D={i:d for i,d,_ in J};t=0;S={}
for i,d,_ in J:S[i]=t;t+=d
END=t;N=int(END*SR);out=np.zeros(N);R=np.random.default_rng(3)
def T(d):return np.arange(int(d*SR))/SR
def band(n,lo,hi):
    f=np.fft.rfft(R.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);f*=1/(1+(q/hi)**4)*(q**2/(q**2+lo**2));y=np.fft.irfft(f,n);return y/np.abs(y).max()
def put(t,y,g=1):
    i=max(0,int(t*SR));y=y[:max(0,N-i)];out[i:i+len(y)]+=g*y
def whoosh(t,d=.4,g=.12,lo=300,hi=2600):q=T(d);put(t,band(len(q),lo,hi)*np.exp(-((q-d*.4)/(d*.17))**2),g)
def pop(t,f=620,g=.16):q=T(.14);put(t,np.sin(2*np.pi*(f*q+f*1.2*q*q))*np.exp(-q*32),g)
def ding(t,g=.13,f=1180):q=T(.7);put(t,(np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*1.5*q))*np.exp(-q*7),g)
def buzz(t,g=.12):q=T(.32);put(t,np.sign(np.sin(2*np.pi*150*q))*np.exp(-q*8)*.6+.4*np.sin(2*np.pi*100*q)*np.exp(-q*8),g)
def thud(t,g=.3):q=T(.5);put(t,np.sin(2*np.pi*(62*q+9*(1-np.exp(-q*20))))*np.exp(-q*11)+.4*band(len(q),80,900)*np.exp(-q*30),g)
def steps(k,n,g=.06):
    for i in range(n):thud(S[k]+.1+i*(D[k]-.2)/n,g)
amb=band(N,120,900)*.012;out+=amb # suasana jalan
whoosh(S['ganti']+.12,.95,.34,140,1700);thud(S['ganti']+D['ganti']*.55,.3)
for i in(.05,.36,.64):pop(S['beda']+D['beda']*i,520,.15)
ding(S['kok-bisa']+.15,.12,880);steps('nanya',6);steps('nyelonong',7,.09)
whoosh(S['tukeran']+.5,1.4,.22,120,1300);pop(S['tukeran']+D['tukeran']*.47,700,.2);whoosh(S['lewat'],.8,.28,140,1700);thud(S['lewat']+D['lewat']*.38,.26)
pop(S['nyata']+D['nyata']*.55,440,.2);thud(S['nyata']+.05,.2);pop(S['ditanya']+D['ditanya']*.45,760,.12)
for k,n,a,s in(('tujuh',7,.56,.07),('nyamar',4,.68,.09)):
    for i in range(n):ding(S[k]+D[k]*a+i*s,.05,900+i*70)
pop(S['seumuran']+D['seumuran']*.07);ding(S['seumuran']+D['seumuran']*.25,.1);buzz(S['seumuran']+D['seumuran']*.45,.1)
whoosh(S['otak']+D['otak']*.43,.5,.25,200,3000);pop(S['otak']+D['otak']*.69,480,.18)
for i in(.1,.25,.4):whoosh(S['detail']+D['detail']*i+.1,.25,.16,900,5000)
buzz(S['saksi']+D['saksi']*.67,.2);thud(S['yakin']+.05,.45);whoosh(S['dua-perempuan']+D['dua-perempuan']*.32,.4,.25);ding(S['dua-perempuan']+D['dua-perempuan']*.5,.14,740)
q=T(D['cek-lagi']*.85);y=band(len(q),400,3200)*(.5+.5*np.sign(np.sin(2*np.pi*(14*q))))*np.linspace(1,.3,len(q));put(S['cek-lagi'],y,.09)
for k in list(S)[1:]:whoosh(S[k]-.12,.34,.07)
# musik: denyut penasaran, makin rapat menjelang "yakin?", hening sesaat, lalu lanjut
mus=np.zeros(N);BT=60/116/2;t=0;i=0
def note(f,d,c):q=T(d);return(np.sin(2*np.pi*f*q)+.35*np.sin(4*np.pi*f*q)+.15*np.sin(6*np.pi*f*q))*np.exp(-q*c)*np.minimum(1,q/.005)
sc=[110,130.81,146.83,164.81,196,220]
while t<END-.25:
    if not(S['yakin']-.25<t<S['yakin']+D['yakin']):
        ten=.55 if t<S['nanya'] else .34 if t<S['nyelonong'] else .5 if t<S['nyata'] else .36 if t<S['mata'] else .45 if t<S['kamu'] else .6
        root=[110,110,87.31,98][(i//16)%4]/2;y=note(root*(2 if i%8 in(3,6) else 1),.4,7.5)*ten*1.1;j=int(t*SR);y=y[:N-j];mus[j:j+len(y)]+=y
        if i%4==2 or i%16 in(5,11):y=note(sc[(i*5+i//8)%6]*2,.3,13)*ten*.33;y=y[:N-j];mus[j:j+len(y)]+=y
        if i%2:q=T(.04);y=band(len(q),6000,13000)*np.exp(-q*110)*.06*ten*2;y=y[:N-j];mus[j:j+len(y)]+=y
    t+=BT;i+=1
out+=.19*mus;out=np.tanh(out*1.25)*.85;w=wave.open(sys.argv[1],'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((out*32000).astype('<i2').tobytes())
