"""Mix a low impact and rising glass harmonics into a 30 s opening export.
Arguments: new silent video, previous opening (soundtrack), output video.
"""
import sys
import subprocess
import numpy as np

video,original,destination=sys.argv[1:]
sr=44100
t=np.arange(30*sr)/sr
raw=subprocess.check_output(['ffmpeg','-v','error','-i',original,'-vn','-ar',str(sr),'-ac','2','-f','f32le','-'])
sound=np.frombuffer(raw,np.float32).reshape(-1,2)[:len(t)].copy()
sound*=np.clip((27.49-t)/.38,0,1)[:,None]
rng=np.random.default_rng(934)
for ch in range(2):
    u=np.maximum(0,t-27.55)
    v=.37*np.sin(2*np.pi*(57*u+4.7*(1-np.exp(-23*u))))*np.exp(-4*u)
    air=rng.standard_normal(len(t))
    v+=np.convolve(air,np.ones(13)/13,mode='same')*.16*np.exp(-6*u)*np.minimum(1,80*u)
    for i,freq in enumerate([293.665,440,587.33,739.989,880,1174.66]):
        for delay,amp in [(0,1),(.19,.20),(.41,.09)]:
            q=np.maximum(0,u-delay-i*.065-.009*ch)
            p=2*np.pi*freq*q*(1+ch*.0017)
            v+=(np.sin(p)+.27*np.sin(p*2.012)+.09*np.sin(p*3.92))*amp*.105*np.exp(-1.62*q)*np.minimum(1,q*140)
    sound[:,ch]+=v*np.clip((30-t)/.58,0,1)
subprocess.run(['ffmpeg','-y','-v','error','-i',video,'-f','f32le','-ar',str(sr),'-ac','2','-i','-','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',destination],input=np.clip(sound,-.95,.95).astype('f').tobytes(),check=True)
