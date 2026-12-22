import soundfile as sf,numpy as np,librosa,warnings;warnings.filterwarnings('ignore')
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
for n in ['a','b']:
    x,sr=sf.read(f'raw/mus_{n}.wav');m=x.mean(1);t=np.arange(len(m))/sr
    f,a=plt.subplots(2,1,figsize=(20,7));a[0].plot(t,m,lw=.2);a[0].margins(x=0);a[0].set_xticks(range(int(t[-1])+1))
    a[1].specgram(m,NFFT=2048,Fs=sr,noverlap=1024,vmin=-140);a[1].set_ylim(0,8000);a[1].set_xticks(range(int(t[-1])+1));plt.tight_layout();plt.savefig(f'work/mus_{n}.png',dpi=65)
    y=librosa.resample(m,orig_sr=sr,target_sr=22050)
    o=librosa.onset.onset_strength(y=y,sr=22050,hop_length=128)
    tp,b=librosa.beat.beat_track(onset_envelope=o,sr=22050,hop_length=128,start_bpm=120,trim=False)
    b=b*128/22050;print(n,len(m)/sr,'tempo',tp,'fit',60/np.polyfit(np.arange(len(b)),b,1)[0]);print(np.round(b,2))
    r=[20*np.log10(np.sqrt(np.mean(m[i:i+sr//2]**2))+1e-9) for i in range(0,len(m)-sr//2+1,sr//2)];print('rms/0.5s',np.round(r,0))
f,a=plt.subplots(3,3,figsize=(18,10))
for ax,n in zip(a.flat,'boom wind chew light slap squeak headset whoosh lock'.split()):
    x,sr=sf.read(f'sfx_raw/{n}.wav');m=x.mean(1);e=np.abs(m);on=np.argmax(e>.1*e.max())/sr;S=np.abs(np.fft.rfft(m))**2;c=(S*np.fft.rfftfreq(len(m),1/sr)).sum()/S.sum()
    print(n,'pk %.2f onset %.3f peakat %.3f centroid %.0f'%(e.max(),on,e.argmax()/sr,c));ax.plot(np.arange(len(m))/sr,m,lw=.3);ax.set_title(n)
plt.tight_layout();plt.savefig('work/sfx.png',dpi=60)
