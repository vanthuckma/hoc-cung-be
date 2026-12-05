import sys, os, json; sys.path.insert(0,'/home/claude/tts'); sys.path.insert(0,'/home/claude/build')
import numpy as np, soundfile as sf
from multiprocessing import Pool
from gen_audio import CACHE, cer, finish, ONOMA
from phrases import pid
_i=False
def init():
    global benam, recog, car, in_sentence, _i
    if _i: return
    from voice import benam as B; from asr import recog as R; from extract import in_sentence as I
    benam, recog, in_sentence = B, R, I; car = sf.read('/home/claude/build/carrier.wav', dtype='float32')[0]; _i=True
def score(x, t):
    pad=np.zeros(9600,np.float32); h=recog(np.concatenate([pad,car,np.zeros(1440,np.float32),x,pad]),24000); return cer('đây là '+t,h),h
def work(t):
    init(); p=f'{CACHE}/{pid(t)}.wav'; m=json.load(open(p+'.json'))
    if m.get('fx'): return m
    cur=sf.read(p,dtype='float32')[0]; best=(*score(cur,t),cur,'old')
    vowel = t[0].lower() in 'aăâeêioôơuưyáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ'
    cars = ['Mình đọc tiếp', 'Đây là'] if vowel else ['Đây là', 'Mình đọc tiếp']
    k=0
    while best[0] > 0.0 and k < 8:
        y,sr,cost,ratio = in_sentence(benam, t, carrier=cars[k % 2]); k+=1
        if not (0.7 < ratio < 2.3): continue
        y=finish(y,sr); c,h=score(y,t)
        if c < best[0]: best=(c,h,y,'sent')
    sf.write(p,best[2],24000)
    m.update({'cer3':round(best[0],3),'asr3':best[1],'src':best[3],'fx':1}); json.dump(m,open(p+'.json','w'),ensure_ascii=False)
    return m
if __name__=='__main__':
    allm=[json.load(open(f'{CACHE}/{f}')) for f in os.listdir(CACHE) if f.endswith('.json')]
    todo=[m['text'] for m in allm if m['text'] not in ONOMA and len(m['text'].split())<=4 and m.get('cer2',m['cer'])>0.0]
    print(len(todo),'to fix',flush=True); out=[]
    with Pool(2) as pl:
        for i,m in enumerate(pl.imap_unordered(work,todo,chunksize=2)):
            out.append(m)
            if i%30==0: print(i,m['text'],m['cer3'],m['asr3'],m['src'],flush=True)
    bad=sorted([m for m in out if m['cer3']>0.15],key=lambda m:-m['cer3'])
    print('DONE still-bad',len(bad), 'improved', sum(m['src']=='sent' for m in out))
    for m in bad: print(m['text'],'|',m['asr3'],m['cer3'])
