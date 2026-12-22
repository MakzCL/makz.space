import soundfile as sf,numpy as np,librosa
SR=48000;x,_=sf.read('final/mix.wav');mu,_=sf.read('final/music.wav');sx,_=sf.read('final/sfx.wav');na,_=sf.read('final/narrator.wav')
print('len',len(x)/SR,'stem sum err',np.abs(x-(mu+sx+na)).max(),'peak',np.abs(x).max())
q=lambda a,b,y=x:20*np.log10(np.sqrt(np.mean(y[int(a*SR):int(b*SR)]**2))+1e-9)
print('8.9-9.0 music',q(8.9,9,mu),'| 9.0-13.5 music',q(9.0,13.49,mu),'| room 11.55-11.8 mix',q(11.6,11.82),'| 13.0-13.2',q(13.0,13.2),'| 13.5-13.6',q(13.5,13.6),'| last 0.1',q(44.9,45),'| music 42-45',q(42,45,mu))
m=mu.mean(1);y=librosa.resample(m[int(13.5*SR):int(40*SR)],orig_sr=SR,target_sr=22050)
o=librosa.onset.onset_strength(y=y,sr=22050,hop_length=64);tp,b=librosa.beat.beat_track(onset_envelope=o,sr=22050,hop_length=64,start_bpm=120,trim=False)
b=b*64/22050+13.5;dv=(b-np.round(b*2)/2)*1000;print('tempo',tp,'n',len(b),'beat deviation ms mean %.1f sd %.1f max %.1f'%(dv.mean(),dv.std(),np.abs(dv).max()))
for y2,n in((mu,'music'),(sx,'sfx')):
    from scipy.signal import butter,sosfilt
    h=np.abs(sosfilt(butter(2,1500,'high',fs=SR,output='sos'),y2.mean(1)))
    for c in([13.5,14,19,24,29,33,36] if n=='music' else [9.0,13.5]):
        s=int((c-.06)*SR);e=np.array([h[s+i*48:s+i*48+144].max() for i in range(120)]);ba=np.median(e[:40]);print(n,c,'attack at %.3f'%(c-.06+np.argmax(e>ba+.45*(e.max()-ba))/1000))
# splice clicks: largest sample jump near edits relative to elsewhere
d=np.abs(np.diff(mu,axis=0)).max(1);print('median top jump',np.percentile(d[14*SR:40*SR],99.99))
for c in(18,19,23,24,28,29,31,33,35,36):s=int((c-.02)*SR);print(c,round(d[s:s+int(.03*SR)].max(),3),end='; ')
print();print('mono compat LUFS-ish diff',q(14,36)-20*np.log10(np.sqrt(np.mean(x[14*SR:36*SR].mean(1)**2))))
