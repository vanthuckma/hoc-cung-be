import sherpa_onnx, numpy as np, subprocess
D='/home/claude/dl/sherpa-onnx-zipformer-vi-int8-2025-04-20/'
rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'encoder-epoch-12-avg-8.int8.onnx',decoder=D+'decoder-epoch-12-avg-8.onnx',joiner=D+'joiner-epoch-12-avg-8.int8.onnx',tokens=D+'tokens.txt',num_threads=4)
def to16(x,sr):
    if sr==16000: return x
    import scipy.signal as s; from math import gcd; g=gcd(sr,16000); return s.resample_poly(x,16000//g,sr//g).astype(np.float32)
def recog(x,sr):
    st=rec.create_stream(); st.accept_waveform(16000,to16(x,sr)); rec.decode_stream(st); return st.result.text.lower()
