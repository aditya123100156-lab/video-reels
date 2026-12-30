#!/usr/bin/env python3
"""Menempelkan narasi ElevenLabs (versi 1) ke adegan video 005: pasang_narasi.py NARASI.mp3 KELUAR.wav
Menulis waktu.json (awal adegan + waktu tiap kata) dan satu trek narasi yang sudah pas."""
import sys,json,subprocess,numpy as np,pathlib
D=pathlib.Path(__file__).parent;SR=44100
# kata: waktu mulai di MP3; tiap kalimat [awal, akhir, [[t,kata],...]]
K={
'buka':(.10,2.66,[(.137,'Di'),(.2,'dunia'),(.56,'ini,'),(1.2,'utang')]),
'raung':(None,None,[(1.72,'jadi'),(1.92,'monster!')]),
'kucing':(3.36,5.96,[(3.39,'Utang'),(3.6,'dua'),(3.76,'ribu'),(3.92,'di'),(4.08,'warung?'),(4.88,'Segede'),(5.28,'kucing.')]),
'rumah':(6.36,8.68,[(6.4,'Utang'),(6.72,'sejuta?'),(7.68,'Segede'),(8.08,'rumah.')]),
'pinjol':(9.36,11.80,[(9.4,'Pinjol?'),(10.08,'Tiap'),(10.4,'malam'),(10.8,'dia'),(10.96,'beranak.')]),
'aku':(11.90,14.28,[(11.92,'Aku?'),(12.56,'Nggak'),(12.8,'punya'),(13.2,'utang'),(13.52,'sama'),(13.76,'sekali.')]),
'sombong':(14.86,16.32,[(14.88,'Seribu'),(15.28,'pun'),(15.4,'nggak'),(15.68,'ada.')]),
'gelap':(16.60,19.55,[(16.64,'Sampai'),(16.96,'pagi'),(17.28,'itu,'),(18.0,'rumahku'),(18.48,'mendadak'),(18.92,'gelap.')]),
'gunung':(19.65,22.10,[(19.68,'Yang'),(20.0,'ini,'),(20.72,'segede'),(21.2,'gunung.')]),
'ikut':(22.21,24.26,[(22.24,'Dan'),(22.48,'dia'),(23.04,'ngikutin'),(23.52,'aku.')]),
'lunas':(24.37,28.84,[(24.4,'Warung,'),(25.12,'lunas.'),(26.0,'Teman,'),(26.64,'lunas.'),(27.52,'Bank,'),(28.08,'lunas.')]),
'uang':(28.93,31.62,[(28.96,'Kulempar'),(29.52,'semua'),(29.76,'tabunganku.'),(30.72,'Dia'),(30.88,'nggak'),(31.16,'mau.')]),
'kejar':(31.73,33.56,[(31.76,'Aku'),(32.0,'lari'),(32.4,'sampai'),(32.64,'jalan')]),
'buntu':(None,None,[(32.88,'buntu.')]),
'turun':(33.65,35.08,[(33.67,'Tangannya'),(34.16,'turun...')]),
'buka2':(None,None,[]),
'payung':(35.81,37.24,[(35.84,'Aku'),(36.04,'nggak'),(36.24,'kehujanan.')]),
'label':(37.34,40.92,[(37.36,'Baru'),(37.68,'kubaca'),(38.28,'labelnya.'),(39.12,'Utang'),(39.68,'ke'),(40.4,'Ibu.')]),
'kandung':(41.44,43.08,[(41.47,'Sembilan'),(41.84,'bulan'),(42.16,'dikandung.')]),
'begadang':(43.17,44.92,[(43.2,'Seribu'),(43.68,'malam'),(44.08,'begadang.')]),
'hujankecil':(45.06,48.05,[(45.09,'Dan'),(45.2,'tiap'),(45.44,'hujan,'),(46.27,'payungnya'),(46.64,'selalu'),(47.04,'miring'),(47.32,'ke'),(47.44,'aku.')]),
'peluk':(48.19,50.60,[(48.21,'Aku'),(48.4,'lari'),(48.68,'pulang.'),(49.52,'Kupeluk'),(49.92,'Ibu.')]),
'kecil':(50.75,53.17,[(50.78,'Monsternya'),(51.2,'mengecil.'),(52.16,'Satu'),(52.48,'senti.')]),
'akhir':(53.25,57.76,[(53.28,'Utang'),(53.6,'ini'),(54.16,'nggak'),(54.4,'bakal'),(54.64,'lunas.'),(55.5,'Tapi'),(55.76,'Ibu'),(56.64,'nggak'),(56.88,'pernah'),(57.16,'nagih.')])}
# adegan yang dipanjangkan supaya kalimatnya muat, dan letak kalimat di dalam adegan
DUR={'gelap':3.0,'lunas':3.7,'label':3.9,'akhir':5.4}
AWAL={'buka':.30,'gunung':.78,'turun':.25,'payung':.55,'kejar':.98,'label':.12,'akhir':.25,'ikut':.08,'kecil':.15,'pinjol':.04}
CEPAT={'lunas':1.24}   # kalimat ini dipercepat supaya kena cap stempel
if __name__=='__main__':
    S=json.load(open(sys.argv[3] if len(sys.argv)>3 else 'out/utang-jadi-monster_durasi.json'))
    raw=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    t=0;W={};klip=[];dur={}
    for s in S:dur[s[0]]=round(DUR.get(s[0],s[3])*24)/24
    pos={}
    for s in S:pos[s[0]]=t;t+=dur[s[0]]
    geser={}
    for id in dur:
        a,b,k=K[id]
        if a is None:continue
        klip.append((id,a,b,pos[id]+AWAL.get(id,.0),CEPAT.get(id,1)))
    N=np.zeros(int((t+1)*SR),np.float32);peta=[]
    for id,a,b,p,c in klip:
        x=raw[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
        if c!=1:x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={c}','-f','f32le','-'],input=x.tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
        i=int(p*SR);N[i:i+len(x)]+=x;peta.append((a,b,p,c));print(f'{id:11s} adegan {pos[id]:6.2f}+{dur[id]:.2f}  suara {p:6.2f}-{p+(b-a)/c:6.2f}  sisa {pos[id]+dur[id]-(p+(b-a)/c):+.2f}')
    ke=lambda w:next(p+(w-a)/c for a,b,p,c in peta if a-.02<=w<=b)
    json.dump({'shot':{id:[pos[id],[[round(ke(w),3),x] for w,x in K[id][2]]] for id in dur},'akhir':t},open(D/'waktu.json','w'),ensure_ascii=False,indent=0)
    import wave;q=wave.open(sys.argv[2],'wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(SR);q.writeframes((np.clip(N[:int(t*SR)]/np.abs(N).max()*.95,-1,1)*32767).astype('<i2').tobytes());q.close();print('total',round(t,2))
