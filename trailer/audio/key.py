import soundfile as sf,numpy as np,librosa
N='C C# D D# E F F# G G# A A# B'.split()
for n in 'ab':
    x,sr=sf.read(f'raw/mus_{n}.wav');y=librosa.resample(x.mean(1),orig_sr=sr,target_sr=22050);y=librosa.effects.harmonic(y)
    c=librosa.feature.chroma_cqt(y=y,sr=22050);fps=22050/512
    for s in range(0 if n=='a' else 1,int(len(y)/22050)-1,2):
        v=c[:,int(s*fps):int((s+2)*fps)].mean(1);o=np.argsort(-v)[:4];print(n,s,[f'{N[i]}{v[i]:.2f}' for i in o])
x,sr=sf.read('raw/mus_b.wav');m=x.mean(1)
from scipy.signal import butter,sosfilt
lo=np.abs(sosfilt(butter(4,150,output='sos',fs=sr),m))
for c in [1,3,9,17,25,27,29]:
    s=m[int((c-.15)*sr):int((c+.15)*sr)];d=np.abs(s);h=48*2
    e=np.array([np.sqrt(np.mean(s[i:i+h]**2)) for i in range(0,len(s)-h,h)]);k=np.argmax(np.diff(np.log(e+1e-4),n=1)*(e[1:]>.3*e.max()));print('hit near',c,'at',round(c-.15+k*.002,3),'pk',d.max())
