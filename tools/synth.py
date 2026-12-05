import numpy as np, warnings
warnings.filterwarnings('ignore')
from piper import PiperVoice
from piper.config import SynthesisConfig
B='/home/claude/dl/'
MODELS={'vivos':'vits-piper-vi_VN-vivos-x_low/vi_VN-vivos-x_low','h25':'vits-piper-vi_VN-25hours_single-low/vi_VN-25hours_single-low','vais':'vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium'}
_c={}
def voice(n):
    if n not in _c: _c[n]=PiperVoice.load(B+MODELS[n]+'.onnx')
    return _c[n]
def gen(n,text,sid=None,length=1.0,noise=0.5,noise_w=0.6):
    v=voice(n); cfg=SynthesisConfig(speaker_id=sid,length_scale=length,noise_scale=noise,noise_w_scale=noise_w)
    chunks=list(v.synthesize(text,syn_config=cfg))
    x=np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
    return x,v.config.sample_rate
