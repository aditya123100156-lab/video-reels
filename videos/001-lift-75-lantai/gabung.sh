#!/bin/bash
# gabung.sh video-diam.mp4 narasi sfx.wav keluar.mp4 : suara dibuat dekat dan padat, efek mengecil saat ada narasi
T=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$1")
ffmpeg -y -loglevel error -i "$1" -i "$2" -i "$3" -filter_complex \
"[1:a]aresample=48000,highpass=f=75,equalizer=f=170:t=q:w=1:g=2.5,equalizer=f=420:t=q:w=1.2:g=-2.5,equalizer=f=3600:t=q:w=1:g=3.5,acompressor=threshold=0.09:ratio=3.5:attack=6:release=90:makeup=2.2,alimiter=limit=0.8,apad,asplit[n][k];[2:a]aresample=48000,volume=0.9[s];[s][k]sidechaincompress=threshold=0.05:ratio=2.6:attack=12:release=160[d];[n][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t $T -movflags +faststart "$4"
