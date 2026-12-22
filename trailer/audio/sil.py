import soundfile as sf,numpy as np
x,sr=sf.read('raw/vo.wav');h=480
e=np.array([np.sqrt(np.mean(x[i:i+h]**2)+1e-12) for i in range(0,len(x)-h,h)])
db=20*np.log10(e);on=db>-45;print('peak',abs(x).max(),'noise floor',np.percentile(db,5))
s=None;last=None
for i,v in enumerate(list(on)+[False]*30):
    if v:
        if s is None:s=i
        last=i
    elif s is not None and i-last>18:
        seg=slice(s,last+1);print(f'{s/100:.2f}-{(last+1)/100:.2f} dur {(last+1-s)/100:.2f} max {db[seg].max():.1f}');s=None
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,a=plt.subplots(2,1,figsize=(18,7));t=np.arange(len(x))/sr;a[0].plot(t,x,lw=.3);a[0].set_xticks(range(0,30));a[0].margins(x=0)
a[1].specgram(x,2048,sr,noverlap=1024,vmin=-140);a[1].set_ylim(0,6000);a[1].set_xticks(range(0,30));plt.tight_layout();plt.savefig('work/vo.png',dpi=70)
