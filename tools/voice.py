from synth import gen
import numpy as np, subprocess, soundfile as sf, tempfile, os, pyworld as pw
def resample_shift(x,sr,ratio,tempo=1.0):
    # raise pitch+formants by ratio (child timbre), keep duration * 1/tempo
    with tempfile.TemporaryDirectory() as d:
        sf.write(d+'/i.wav',x,sr)
        at=1/ratio*tempo
        subprocess.run(['ffmpeg','-v','error','-i',d+'/i.wav','-af',f'asetrate={int(sr*ratio)},aresample=24000,atempo={at:.4f}','-ar','24000',d+'/o.wav'],check=True)
        y,_=sf.read(d+'/o.wav',dtype='float32')
    return y,24000
def world_shift(x,sr,f0k,fk):
    x=x.astype(np.float64); f0,t=pw.harvest(x,sr,f0_floor=80,f0_ceil=600); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr)
    n=sp.shape[1]; idx=np.arange(n); src=np.clip(idx/fk,0,n-1)
    sp2=np.array([np.interp(src,idx,r) for r in sp]); ap2=np.array([np.interp(src,idx,r) for r in ap])
    y=pw.synthesize(f0*f0k,sp2,ap2,sr); return y.astype(np.float32),sr
def benam(text,length=1.08,mode='rs',ratio=1.14):
    x,sr=gen('vais',text,length=length,noise=0.4,noise_w=0.6)
    if mode=='raw': return x,sr
    if mode=='rs': return resample_shift(x,sr,ratio)
    return world_shift(x,sr,1.25,1.12)
