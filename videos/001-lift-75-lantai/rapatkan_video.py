#!/usr/bin/env python3
"""Sesuaikan video jadi ke narasi rapat tanpa menggambar ulang. rapatkan_video.py video.mp4 peta.json keluar.mp4 [crf]"""
import sys,json,pathlib,subprocess,cv2,numpy as np
v,pm,o=sys.argv[1:4];crf=sys.argv[4] if len(sys.argv)>4 else '18';P=json.load(open(pm));W=json.loads((pathlib.Path(__file__).parent/'waktu.json').read_text())
M=lambda t:float(np.interp(t,[a for a,_ in P],[b for _,b in P]));F=30
# titik kunci = awal shot dan awal frasa, supaya potongan gambar dan teks tetap pas
K=sorted({round(t*F) for s in W['shot'].values() for t in [s[0]]+[c[0] for c in s[1]]}|{round(W['akhir']*F)})
new=[round(M(k/F)*F) for k in K];n=new[-1];idx=[]
for a,b,c,d in zip(K,K[1:],new,new[1:]):idx+=[a+min(b-a-1,int((i+.5)*(b-a)/(d-c))) for i in range(d-c)]
cap=cv2.VideoCapture(v);w,h=int(cap.get(3)),int(cap.get(4))
e=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(F),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf',crf,'-maxrate','14M','-bufsize','20M',o],stdin=subprocess.PIPE)
j=-1;f=None
for i in idx:
    while j<i:
        ok,g=cap.read();j+=1
        if ok:f=g
    e.stdin.write(cv2.cvtColor(f,cv2.COLOR_BGR2RGB).tobytes())
e.stdin.close();sys.exit(e.wait())
