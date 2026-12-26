#!/bin/bash
# gabung.sh video-diam.mp4 narasi.mp3 sfx.wav keluar.mp4 : efek otomatis mengecil saat ada narasi
ffmpeg -y -loglevel error -i "$1" -i "$2" -i "$3" -filter_complex \
"[1:a]aresample=44100,highpass=f=70,apad,asplit[n][k];[2:a]volume=0.8[s];[s][k]sidechaincompress=threshold=0.03:ratio=3.5:attack=15:release=220[d];[n][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 66.8 -movflags +faststart "$4"
