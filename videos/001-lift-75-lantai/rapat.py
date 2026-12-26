#!/usr/bin/env python3
"""Rapatkan narasi (potong jeda), lalu petakan waktu lama -> baru untuk gambar dan efek.
rapat.py narasi.mp3 folder_keluar [jeda_kalimat] [jeda_koma] [tempo]"""
import sys,json,subprocess,wave,re,pathlib,numpy as np
src,out=sys.argv[1],pathlib.Path(sys.argv[2]);JK,JC,TP=[float(x) for x in (sys.argv[3:]+['.17','.09','1.0'][len(sys.argv)-3:])]
SR=48000;x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',src,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'));q=e<10**(-36/20)
ed=np.flatnonzero(np.diff(np.r_[0,q.astype(int),0]));sil=[(a/SR,b/SR) for a,b in zip(ed[::2],ed[1::2]) if b-a>.15*SR]
END=66.8;parts=[];m=[(0,0)];cur=0;new=0;F=int(.008*SR)
for a,b in sil:
    d=b-a
    if a<.3 or b>66.5:continue
    keep=JK if d>.3 else JC
    if 33.5<a<33.8:keep=.28   # tahan napas sebelum "putus!"
    if 55<a<55.4:keep=.22     # sebelum hantaman
    if keep>=d:continue
    c0,c1=a+keep*.55,b-keep*.45  # buang bagian tengah jeda
    parts.append((cur,c0));new+=c0-cur;m+=[(a+0,new-(c0-a)),(b,new+(b-c1))];cur=c1
parts.append((cur,END));new+=END-cur;m.append((END,new))
y=np.zeros(0)
for a,b in parts:
    s=x[int(a*SR):int(b*SR)].copy();r=np.linspace(0,1,F);s[:F]*=r;s[-F:]*=r[::-1];y=np.r_[y,s]
m=[(o,n/TP) for o,n in m]
w=wave.open(str(out/'rapat0.wav'),'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((y*32767).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(out/'rapat0.wav'),'-af',f'atempo={TP}',str(out/'narasi-rapat.wav')],check=True)
(out/'peta.json').write_text(json.dumps(m));t=(pathlib.Path(__file__).parent/'naskah.md').read_text()
words=len(re.findall(r'\w+',' '.join(re.findall(r'^\d+\. \([\d,]+\) (.*)$',t,re.M))));T=m[-1][1];print('potongan',len(parts)-1,'durasi',round(T,2),'kata',words,'kata/dtk lama',round(words/END,2),'baru',round(words/T,2))
