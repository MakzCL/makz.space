import numpy as np,soundfile as sf,json,subprocess,re
import pyloudnorm as pl
from scipy.signal import resample_poly
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;d=np.load('work/stems.npz');db=lambda g:10**(g/20)
G=dict(m=-2.,n=2.5,s=-1.);m,n,s=[d[k]*db(G[k]) for k in'mns'];meter=pl.Meter(SR)
def lim(x,c):   # 4x oversampled look-ahead peak limiter; returns gain curve
    p=np.abs(resample_poly(x,4,1,axis=0)).max(1);p=p[:len(x)*4].reshape(-1,4).max(1)
    w=int(.005*SR)|1;p=maximum_filter1d(p,2*w+1);g=np.minimum(1,c/np.maximum(p,1e-9))
    # slow release
    y=np.empty_like(g);v=1.;r=np.exp(-1/(.08*SR))
    for i in range(len(g)):v=g[i] if g[i]<v else 1-(1-v)*r if 1-(1-v)*r<g[i] else g[i];y[i]=v
    return uniform_filter1d(y,w)
pre=m+n+s;g=0.
for _ in range(6):
    gc=lim(pre*db(g),db(-1.3));out=pre*db(g)*gc[:,None];L=meter.integrated_loudness(out);g+=-14-L
print('master gain',g,'LUFS',L,'max GR dB',20*np.log10(gc.min()),'GR>3dB share',np.mean(gc<db(-3)))
def w(p,x):sf.write(p,x,SR,subtype='PCM_24')
w('final/mix.wav',out)
for k,x in(('narrator',n),('music',m),('sfx',s)):w(f'final/{k}.wav',x*db(g)*gc[:,None])
c=json.load(open('work/cues_raw.json'));f=24
json.dump(dict(duration=45.0,sample_rate=SR,bpm=120,fps=24,
 note='Seconds. For effects, hit is the audible impact to sync the picture to; start is where the sound begins (whooshes and risers lead in).',
 sync_points=dict(light_shaft=.25,silhouette=6.0,lights_on_music_stops=9.0,blink=11.42,wave=12.45,button_slap_music_returns=13.5,full_groove=14.0,logo_spin=36.0,logo_locks_hexagon=37.0,logo_opens=37.5,wordmark_lands=38.0,music_final_chord_release=40.0,music_ends=42.0,headset_slip=42.2,end_squeak=44.25),
 narrator=c['cv'],effects=sorted(c['ce'],key=lambda e:e['hit']),beats=[13.5+.5*i for i in range(54)],
 downbeats=[14,16,18,19,21,23,24,26,28,29,31,33,35,36,38,40]),open('final/cues.json','w'),indent=1)
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,a=plt.subplots(5,1,figsize=(22,15),sharex=True);t=np.arange(len(out))/SR
S={'mix':out,'narrator':n*db(g)*gc[:,None],'music':m*db(g)*gc[:,None],'sfx':s*db(g)*gc[:,None]}
for ax,(k,x) in zip(a,S.items()):
    ax.plot(t[::4],x[::4,0],lw=.25);ax.set_ylabel(k);ax.set_ylim(-1,1)
    for q in(6,9,13,14,19,24,29,33,36,41):ax.axvline(q,c='r',lw=.6)
a[4].specgram(out.mean(1)+1e-9,NFFT=2048,Fs=SR,noverlap=1024,vmin=-140);a[4].set_ylim(0,10000);a[4].set_xticks(range(46));a[0].set_xlim(0,45)
plt.tight_layout();plt.savefig('final/waveform.png',dpi=65)
# measurements
R=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
print('narrator vs bed (dB, 300-4000 Hz)');from scipy.signal import butter,sosfiltfilt
bp=lambda x:sosfiltfilt(butter(3,[300,4000],'band',fs=SR,output='sos'),x,axis=0)
N,B=bp(S['narrator']),bp(S['music']+S['sfx'])
for v in c['cv']:
    i=slice(int(v['start']*SR),int(v['end']*SR));print(f"  {v['start']:6.2f}-{v['end']:6.2f} {R(N[i])-R(B[i]):6.1f}  {v['text']}")
for a0,b0 in((0,6),(6,9),(9.4,13),(13.5,14),(14,19),(19,24),(24,29),(29,33),(33,36),(36,41),(41,45)):
    print(f'  {a0}-{b0} rms mix {R(out[int(a0*SR):int(b0*SR)]):.1f} music {R(S["music"][int(a0*SR):int(b0*SR)]):.1f}')
o=subprocess.run('ffmpeg -hide_banner -nostats -i final/mix.wav -af ebur128=peak=true -f null -',shell=True,capture_output=True,text=True).stderr
print(o[o.rfind('Summary'):]);print(subprocess.run('for f in final/*.wav;do ffprobe -v error -show_entries stream=sample_rate,channels,duration,duration_ts -of csv $f;done',shell=True,capture_output=True,text=True).stdout)
