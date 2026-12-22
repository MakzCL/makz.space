import soundfile as sf,numpy as np,json,subprocess
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample
SR=48000;T=45.0;N=int(SR*T);rng=np.random.default_rng(7)
db=lambda g:10**(g/20)
rd=lambda p:sf.read(p,always_2d=True)[0]
def st(x):
    x=np.asarray(x,float); return np.column_stack([x,x]) if x.ndim==1 else x
def fade(x,a=.003,b=.01):
    x=st(x).copy();n=len(x);i=min(int(a*SR),n);o=min(int(b*SR),n)
    if i:x[:i]*=np.linspace(0,1,i)[:,None]
    if o:x[-o:]*=np.linspace(1,0,o)[:,None]
    return x
def put(bus,x,t,g=0,pan=0):
    x=st(x)*db(g);x=x*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*np.sqrt(2)
    s=int(round(t*SR))
    if s<0:x=x[-s:];s=0
    e=min(N,s+len(x));bus[s:e]+=x[:e-s]
def cut(x,a,b,fi=.003,fo=.01):return fade(x[int(a*SR):int(b*SR)],fi,fo)
def pitch(x,r):return np.column_stack([resample(c,int(len(x)/r)) for c in st(x).T])
def norm(x,p=0):return st(x)/np.abs(x).max()*db(p)
def filt(x,f,kind,o=2):return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=0)
tt=lambda d:np.arange(int(d*SR))/SR
def ir(d,lo=250,hi=6000):
    t=tt(d);n=rng.normal(size=(len(t),2))*np.exp(-6.9*t/d)[:,None];n=filt(filt(n,lo,'high',1),hi,'low',1);n[:int(.012*SR)]=0;return n/np.sqrt((n**2).sum(0))
def rev(x,d,wet,**k):
    x=st(x);h=ir(d,**k);w=np.column_stack([fftconvolve(x[:,c],h[:,c]) for c in(0,1)]);w[:len(x)]=w[:len(x)]*db(wet)+x;w[len(x):]*=db(wet);return w
# ---- synthesised effects
def pop(f=600,d=.09):
    t=tt(d);fr=f*(1+1.2*np.exp(-t*60)*0+1.1*t/d);return norm(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*38)*np.minimum(1,t*900))
def tick(f=2600):
    t=tt(.07);return norm(np.sin(2*np.pi*f*t)*np.exp(-t*110)+.6*np.sin(2*np.pi*f*.5*t)*np.exp(-t*70)+.25*rng.normal(size=len(t))*np.exp(-t*600))
def sub(d=1.6,f0=95,f1=34):
    t=tt(d);fr=f1+(f0-f1)*np.exp(-t*14);x=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*3.2)*np.minimum(1,t*400);return norm(np.tanh(1.8*x))
def riser(d,f0=300,f1=7000):
    t=tt(d);n=rng.normal(size=len(t));out=np.zeros(len(t));B=2048;w=np.hanning(B)
    F=np.fft.rfftfreq(B,1/SR)
    for i in range(0,len(t)-B,B//2):
        c=f0*(f1/f0)**(i/len(t));out[i:i+B]+=np.fft.irfft(np.fft.rfft(n[i:i+B])*np.exp(-(np.log2((F+1)/c)/.8)**2))*w
    return norm(out*(t/d)**2.2)
def chirp_sq(f,d,h=(1,.45,.25,.12)):
    t=tt(d);n=len(t);fr=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(f)),f)*(1+.012*np.sin(2*np.pi*27*t));ph=2*np.pi*np.cumsum(fr)/SR
    x=sum(a*np.sin((k+1)*ph) for k,a in enumerate(h))*np.sin(np.pi*np.linspace(0,1,n))**.6;return norm(x)
# ---- music
A=rd('raw/mus_a.wav');B=rd('work/mus_b_c.wav')
def onset(x,c,w=.07):
    m=np.abs(filt(x.mean(1),1500,'high'));h=48;s=int((c-w)*SR);e=np.array([m[s+i*h:s+i*h+h*3].max() for i in range(int(2*w*1000))])
    base=np.median(e[:40]);k=np.argmax(e>base+.45*(e.max()-base));return c-w+k/1000
ON={c:onset(B,c) for c in(1,7,9,11,15,16,17,24,25)};print('source onsets',{k:round(v,3) for k,v in ON.items()})
off=float(np.median([v-k for k,v in ON.items()]));print('grid offset',off)
music=np.zeros((N,2))
def seg(src,a,b,t,g=0,xi=.012,xo=.03,offs=0.):
    a+=offs;b+=offs;x=src[int(round((a-xi)*SR)):int(round((b+xo-xi)*SR))] if a-xi>=0 else np.vstack([np.zeros((int(round((xi-a)*SR)),2)),src[:int(round((b+xo-xi)*SR))]])
    put(music,fade(x,xi*.8,xo),t-xi,g)
seg(A,0,5.9,.25,-1.5,xo=.4)                       # braam 1 with drone tail
seg(A,8,10.3,6.0,0,xo=.5)                         # braam 2
x=A[int(9.9*SR):int(12.0*SR)];x=fade(x,.9,.006);put(music,x,9.0-len(x)/SR,5)   # built-in swell, ends dead at 9.0
B1=[(17,17.5,13.5,3.5),(1,5,14,1),(7,8,18,1.5),(9,13,19,0),(16,17,23,1.5),(17,21,24,0),(24,25,28,1.5),(9,11,29,.5),(15,17,31,1.5),(17,19,33,1),(24,25,35,1)]
for a,b,t,g in B1:seg(B,a,b,t,g,offs=off,xo=.02)
x=B[int((25+off-.012)*SR):int(31.2*SR)];put(music,fade(x,.01,.8),36-.012,1)
music[int(9.0*SR):int(13.4*SR)]=0; music[int(42.0*SR):]=0
seg_f=int(.35*SR);music[int(42.0*SR)-seg_f:int(42.0*SR)]*=np.linspace(1,0,seg_f)[:,None]
# ---- narrator
subprocess.run(['ffmpeg','-v','error','-y','-i','raw/vo.wav','-af','highpass=f=65,equalizer=f=130:t=q:w=0.9:g=2.5,equalizer=f=380:t=q:w=1.2:g=-2,equalizer=f=3600:t=q:w=1:g=2.5,acompressor=threshold=0.09:ratio=3:attack=6:release=140:makeup=2','-c:a','pcm_f32le','work/vo_p.wav'],check=True)
V=rd('work/vo_p.wav')[:,0]
# text, src start/end, place, target active RMS dBFS, reverb
VO=[('In a world',.18,1.30,.90,-19,'h'),('of dropped calls...',1.56,3.10,2.20,-19,'h'),('and silent group chats...',3.47,5.30,3.98,-19,'h'),
('One hero',6.02,7.20,6.35,-17.5,'h'),('will answer.',7.34,8.60,7.60,-17.5,'h'),
("...That's him?",9.55,10.35,10.60,-22,'r'),('...Okay.',10.88,11.50,11.85,-23,'r'),
('Crystal clear voice.',12.44,14.25,14.75,-17,'s'),('Go live in one click.',14.80,16.98,19.65,-17,'s'),('A place that looks like you.',17.58,19.78,24.65,-17,'s'),
('Emotes.',20.40,21.18,29.35,-15.5,'s'),('So many emotes.',21.44,23.05,30.45,-15.3,'s'),
('SEND.',23.61,24.52,37.30,-16.5,'h'),("Everything's free.",25.09,26.50,38.45,-17,'s'),('Really.',26.87,27.50,40.25,-19,'s'),
('...Good job, buddy.',28.16,29.18,42.95,-21,'r')]
nar=np.zeros((N,2));duck=np.zeros(N);cv=[]
for txt,a,b,t,lv,r in VO:
    x=fade(V[int(a*SR):int(b*SR)],.006,.04);f=960;e=np.array([np.mean(x[i:i+f,0]**2) for i in range(0,len(x)-f,f)]);act=e[e>e.max()*.01].mean()
    x*=db(lv)/np.sqrt(act);L=len(x)/SR
    x=rev(x,*{'h':(2.2,-13),'s':(.9,-19),'r':(.35,-21)}[r])
    if t<9 and t+len(x)/SR>9.0:x=x[:int((9.0-t)*SR)];x=fade(x,0,.02)   # no reverb spill into the silence
    put(nar,x,t);duck[int(t*SR):int((t+L)*SR)]=1;cv.append(dict(text=txt,start=round(t,3),end=round(t+L,3)))
# ---- ducking: smooth envelope with look-ahead, mids ducked harder than lows/highs
idx=np.where(duck>0)[0];d=duck.copy()
gap=int(.45*SR);j=np.where(np.diff(idx)>1)[0]
for k in j:
    if idx[k+1]-idx[k]<gap:d[idx[k]:idx[k+1]]=1
la=int(.09*SR);d=np.concatenate([d[la:],np.zeros(la)])
env=np.zeros(N);v=0;aa=np.exp(-1/(.05*SR));rr=np.exp(-1/(.22*SR))
for i in range(N):
    c=aa if d[i]>v else rr;v=c*v+(1-c)*d[i];env[i]=v
lp=lambda x,f:sosfiltfilt(butter(2,f,'low',fs=SR,output='sos'),x,axis=0)
low=lp(music,220);rest=music-low;mid=lp(rest,5500);hi=rest-mid
gl=lambda g:(10**(g*env/20))[:,None]
music=low*gl(-4)+mid*gl(-9.5)+hi*gl(-6)
# ---- effects
R=lambda n:rd(f'sfx_raw/{n}.wav')
boom,wind,chew,light,slap,sq,hs,wh,lock=[R(n) for n in 'boom wind chew light slap squeak headset whoosh lock'.split()]
sfx=np.zeros((N,2));ce=[]
def fx(name,x,t,g,pan=0,hit=0.,cue=True):
    put(sfx,x,t-hit,g,pan)
    if cue:ce.append(dict(name=name,start=round(max(0,t-hit),3),hit=round(t,3),end=round(min(45,t-hit+len(st(x))/SR),3)))
boomn=norm(cut(boom,.14,4.5,.002,1));whn=norm(cut(wh,.0,.9,.02,.2));H=.366
fx('light shaft boom',boomn,.25,-5);fx('light shaft sub',sub(2.2),.25,-10,cue=False)
for i in range(5):fx(f'tension pulse {i+1}',sub(.7,70,40),1.5+i,-22+2*i)
w=np.vstack([wind]);w=norm(w);fx('wind',cut(w,.2,4.7,1.2,.008),9.0-4.5,-17)
put(sfx,cut(w,.3,4.0,1.5,1.5),1.0,-26)
fx('silhouette hit',boomn[:int(2.95*SR)],6.0,-3);fx('sub',fade(sub(2.4)),6.0,-9,cue=False)
fx('riser into silence',fade(riser(1.8),0,.004),9.0,-10,hit=1.8)
fx('lights snap on',norm(cut(light,.285,1.6,.002,.4)),9.0,-6)
sfx[int(9.0*SR)-24:int(9.0*SR)]*=np.linspace(1,0,24)[:,None]
cr=norm(cut(chew,.53,1.2,.003,.1));c2=norm(cut(chew,1.72,2.1,.003,.08))
fx('leaf chew 1',cr,9.45,-7);fx('leaf chew 2',c2,10.12,-11)
fx('slow blink squeak',rev(chirp_sq([520,560,760,900,700,560],.34),.35,-22),11.42,-21,-.1)
s1,s2,s3=[norm(cut(sq,a,b,.002,.01)) for a,b in((.30,.42),(.452,.53),(.552,.70))]
fx('tiny wave squeak 1',pitch(s1,1.15),12.45,-17,.15);fx('tiny wave squeak 2',pitch(s1,1.3),12.62,-18,.2);fx('tiny wave squeak 3',pitch(s1,1.15),12.79,-20,.15)
fx('slap wind up whoosh',pitch(whn,1.3),13.4,-12,hit=H/1.3)
fx('giant button slap',norm(cut(slap,0,.35,0,.1)),13.5,-3);fx('b',boomn,13.5,-8,cue=False);fx('b',sub(.9,130,45),13.5,-10,cue=False)
fx('downbeat hit',boomn[:2*SR],14.0,-8)
for i,(f,p) in enumerate([(520,-.5),(590,.5),(660,-.25),(790,.25),(880,-.6),(990,.6)]):
    fx(f'call pop {i+1}',rev(pop(f),.3,-20),[14.0,14.25,14.5,15.0,15.5,16.0][i] ,-9 if i<3 else -13,p)
for i,t in enumerate([19,24,29,33]):
    fx(f'whoosh to {t}.0 cut',pitch(whn,[1.1,.95,1.2,1.0][i]),t-.02,-9,[-.3,.3,-.3,0][i],hit=H/[1.1,.95,1.2,1.0][i]);fx('b',boomn[:int(1.6*SR)],t,-11,cue=False)
fx('go live click',tick(1500),19.5,-11);fx('go live confirm',np.vstack([st(pop(660,.12)),st(pop(990,.16))]),19.56,-15)
for i in range(9):fx(f'theme change tick {i+1}',tick([2000,2250,2500,2670,3000,3340,3000,2670,4000][i]),24.5+i*.5,-11 if not 0<i<5 else -15,[-.35,.35][i%2])
ts=[29.5,29.75,30,30.25,30.5,30.75,31,31.25,31.5,31.625,31.75,31.875,32,32.125,32.25,32.375,32.5,32.625,32.75,32.875]
for i,t in enumerate(ts):fx(f'emote pop {i+1}',pop([523,587,698,784,880,1047,1175][(i*3)%7]*(1 if i%2 else .75),.1),t,-24 if t<32.05 else -15+(t-32)*2,float(rng.uniform(-.8,.8)))
for i,t in enumerate([33.5,34.5,35.5]):fx(f'dance squeak {i+1}',pitch([s1,s1,s1][i],[1,1.12,1.25][i]),t,-21,[-.3,.3,0][i])
fx('whoosh to logo',pitch(whn,.9),35.98,-9,hit=H/.9);fx('logo hit',boomn,36.0,-8)
for i,t in enumerate([36.25,36.5,36.72,36.9]):fx(f'logo spin {i+1}',pitch(whn,1.5+.15*i),t,-16,[-.5,.5,-.4,.4][i],hit=H/(1.5+.15*i))
fx('logo lock (hexagon)',norm(cut(lock,.50,2.3,.002,.5)),37.0,-7);fx('b',sub(1.),37.0,-11,cue=False)
fx('logo opens whoosh',pitch(whn,1.25),37.5,-18,hit=H/1.25);fx('wordmark lands',boomn[:2*SR],38.0,-13)
fx('peek up pop',pop(430,.12),41.4,-15,.3)
hh=norm(cut(hs,.70,1.05,.01,.05));fx('headset slip',np.vstack([pitch(st(hh[:int(.1*SR)]),.7),np.zeros((int(.02*SR),2)),hh]),42.2,-8,.3,hit=0.)
fx('small end squeak',rev(pitch(s1,1.05),.35,-20),44.25,-12,.3)
# room tone: only audible in the quiet scenes
rt=filt(filt(rng.normal(size=(N,2)),90,'high'),900,'low',1);rt=rt/np.sqrt((rt**2).mean())*db(-58)
e=np.interp(np.arange(N)/SR,[0,8.98,9.02,13.3,13.5,40.5,42,44.4,45],[0,0,1,1,0,0,1,1,0]);sfx+=rt*e[:,None]
json.dump(dict(cv=cv,ce=ce),open('work/cues_raw.json','w'));np.savez('work/stems.npz',m=music,n=nar,s=sfx)
