#!/usr/bin/env python3
"""Pakai:
  render.py stills videos/001... --at 0.5 [--shots 0,3]      gambar cek per shot
  render.py video  videos/001... --w 540 --fps 15 --out x.mp4 pratinjau / final (satu mp4 per shot, lalu digabung)"""
import argparse,base64,http.server,os,pathlib,subprocess,sys,threading,time,functools
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
a=argparse.ArgumentParser();a.add_argument('mode');a.add_argument('video');a.add_argument('--w',type=int,default=540);a.add_argument('--fps',type=int,default=30);a.add_argument('--ms',type=int,default=4);a.add_argument('--at',default='0.5');a.add_argument('--shots');a.add_argument('--out',default='out');a.add_argument('--crf',default='18');a.add_argument('--file',default='shots.js');a.add_argument('--gaya',default='halus');a=a.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
out=pathlib.Path(a.out).resolve();(out if a.mode=='stills' else out.parent).mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    g=b.new_page();g.on('console',lambda m:print('[js]',m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text else None);g.on('pageerror',lambda e:print('[err]',str(e)[:600]))
    ls=int("layar='landscape'" in (ROOT/a.video/a.file).read_text())
    g.goto(f'http://127.0.0.1:{srv.server_port}/engine/index.html?w={a.w}&ms={a.ms}&video=/{a.video.strip("/")}&file={a.file}&gaya={a.gaya}&ls={ls}')
    g.wait_for_function('window.READY||window.ERR',timeout=180000)
    if g.evaluate('window.ERR||null'):sys.exit(g.evaluate('window.ERR'))
    S=g.evaluate('SHOTS');ids=[int(x) for x in a.shots.split(',')] if a.shots else range(len(S))
    print('total',round(sum(s['dur'] for s in S),2),'s',len(S),'shot')
    if a.mode=='video':
        import json;(out.parent/(out.stem+'_durasi.json')).write_text(json.dumps([[s['id'],round(s['dur']*30)/30,s['say'],s['base'],s['sfx'],s['amb']] for s in S],ensure_ascii=False,indent=0))
    grab=lambda i,t:base64.b64decode(g.evaluate('([i,t])=>frame(i,t)',[i,t]).split(',')[1])
    if a.mode=='stills':
        for i in ids:
            for u in a.at.split(','):
                t0=time.time();(out/f'{i:02d}_{u}.jpg').write_bytes(grab(i,S[i]['dur']*float(u)));print(i,S[i]['id'],u,round(time.time()-t0,2),flush=True)
    else:
        parts=out.parent/(out.stem+'_parts');parts.mkdir(exist_ok=True)
        for i in ids:
            f=parts/f'{i:02d}.mp4';t=parts/f'{i:02d}.tmp.mp4';n=round(S[i]['dur']*a.fps);t0=time.time()
            if f.exists():continue
            e=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',str(a.fps),'-i','-','-c:v','libx264','-crf',a.crf,'-preset','veryfast','-pix_fmt','yuv420p','-video_track_timescale','15360',str(t)],stdin=subprocess.PIPE)
            for k in range(n):e.stdin.write(grab(i,k/a.fps))
            e.stdin.close()
            if e.wait()==0:t.rename(f)
            print(i,S[i]['id'],n,round(time.time()-t0,1),'s',flush=True)
        l=parts/'l.txt';l.write_text(''.join(f"file '{parts}/{i:02d}.mp4'\n" for i in range(len(S)) if (parts/f'{i:02d}.mp4').exists()))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(l),'-c','copy',str(out)],check=True)
    b.close()
