import sys; sys.path.insert(0,'/home/claude/tts'); sys.path.insert(0,'/home/claude/build')
import numpy as np, librosa
from phrases import tts_text, lower1
def mf(x,sr):
    m=librosa.feature.mfcc(y=x,sr=sr,n_mfcc=20,hop_length=int(sr*.01),n_fft=1024)[1:]
    return (m-m.mean(1,keepdims=True))/ (m.std(1,keepdims=True)+1e-6)
def in_sentence(benam, text, length=1.1, ratio=1.12, carrier='Đây là'):
    """Đọc trong câu 'Đây là X.' rồi cắt lấy X (dùng DTW với bản đọc riêng để tìm ranh giới)."""
    t = tts_text(text)
    keep_cap = t.split()[0] in ('Shin',)
    s,sr = benam(carrier + ' ' + (t if keep_cap else lower1(t)) + '.', length=length, ratio=ratio)
    q,_ = benam(t, length=length, ratio=ratio)
    Q,S = mf(q,sr), mf(s,sr)
    D,wp = librosa.sequence.dtw(X=Q, Y=S, subseq=True, metric='euclidean')
    start = wp[-1][1]; end = wp[0][1]
    cost = D[-1, end] / len(wp)
    st = max(0, int((start*0.01 - 0.02)*sr))
    y = s[st:]
    return y, sr, cost, len(y)/len(q)
