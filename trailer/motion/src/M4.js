// M4 EMOTES EVERYWHERE: a real emote gets typed and sent, reactions answer, then every pop on the cue list slaps another emote onto the lens.
let C,S1,base,msgs=[],comp=[],popup=[],chips=[],emo=[],S2,t1,t2,flash,rings=[],back;
const BOTTOM=616.2; // y where the newest message ends
const raw=(n,r,parent)=>{const d=el('div',{position:'absolute',left:-r.w/2,top:-r.h/2,width:r.w,height:r.h,overflow:'hidden',borderRadius:8},parent);img(CAP+n+'.png',{left:-r.x,top:-r.y,width:1400,height:720},d);return d};
// where each popped emote ends up on screen: x, y, size (px), tilt, depth layer (1 = in front of the type), which emote
const LAND=[null,null,null,
 [300,250,300,-14,0,'hexlove'],[1640,230,330,12,0,'lit'],[1500,870,300,-9,0,'gg'],[330,850,340,10,0,'hexcool'],
 [960,170,270,-6,0,'hexheart'],[960,930,280,8,0,'hexyay'],[90,520,320,-16,1,'dubs'],[1830,560,340,14,1,'hexwink'],[620,140,260,9,1,'wafflejam'],[1290,960,300,-10,1,'hexsip'],[1300,130,280,-12,1,'leaf'],
 [640,960,320,12,1,'hexlove'],[150,120,360,-18,1,'hexderp'],[1790,130,340,16,1,'hexcry'],[1810,940,380,-12,1,'hexhype'],[130,960,380,14,1,'hexyay'],[960,540,1500,0,1,'hexhype']];
async function init(){C=T.M4;const st=document.getElementById('stage');set(st,{background:'#0B0B0A'});S1=scene(st);
 el('div',{position:'absolute',left:-3000,top:-2000,width:7400,height:4720,background:'#0B0B0A',transform:'translateZ(-900px)'},S1.world);
 base=g3(S1.world);img(CAP+'em_base.png',{left:0,top:0,width:1400,height:720,clipPath:'inset(0 round 14px)'},base);el('div',{position:'absolute',left:344,top:56,width:780,height:656,background:PANEL,borderRadius:12},base);
 const clip=el('div',{position:'absolute',left:344,top:56,width:780,height:584,overflow:'hidden'},base);const list=el('div',{position:'absolute',left:-344,top:-56,width:1400,height:720},clip);S1.list=list;
 META.em_msgs.forEach((m,i)=>{const r=META[m.n];const name=m.me?'em_hexmsg1':m.n;const g=el('div',{position:'absolute',left:r.x,top:r.y,width:r.w,height:r.h},list);if(i>0||true)img(CAP+name+'.png',{left:0,top:0,width:r.w,height:r.h},g);msgs.push({g,r,me:m.me,i})});
 const hm=msgs.find(m=>m.me);const rr=META.em_reacts;META.em_react.slice(0,6).forEach((c,i)=>{const d=el('div',{position:'absolute',left:c.x-rr.x-1,top:c.y-rr.y-1,width:c.w+2,height:c.h+2,overflow:'hidden'},hm.g);img(CAP+'em_reacts.png',{left:-(c.x-rr.x-1),top:-(c.y-rr.y-1),width:rr.w,height:rr.h},d);chips.push(d)});
 const cr=META.em_comprect,pr=META.em_poprect;const cg=g3(S1.world);S1.cg=cg;['em_type1_raw','em_type2_raw','em_type3_raw','em_type5_raw','em_type6_raw'].forEach(n=>{const g=g3(cg);raw(n,{...cr,w:cr.w,h:cr.h},g);set(g,{transform:`translate3d(${cr.x+cr.w/2}px,${cr.y+cr.h/2}px,14px)`});comp.push(g)});
 ['em_type2_raw','em_type3_raw','em_type4_raw'].forEach((n,i)=>{const g=g3(cg);raw(n,i?pr:{x:360,y:META.em_pop2y??pr.y,w:pr.w,h:pr.h},g);popup.push(g)});S1.pr=pr;
 S2=scene(st,{zIndex:3});back=el('div',{position:'absolute',left:-2000,top:-1400,width:4000,height:2800,background:'#0B0B0A'},S2.world);
 t1=type(S2.world,'EMOTES',{size:430,ls:-.045,align:'center',color:Y,y:-392});t2=type(S2.world,'EVERYWHERE',{size:292,ls:-.045,align:'center',color:'#fff',y:18});
 C.pops.forEach((p,i)=>{const L=LAND[i];if(!L)return;const g=g3(S2.world);const m=img(ART+'em_'+L[5]+'.svg',{left:-L[2]/2,top:-L[2]/2,width:L[2],height:L[2]},g);const rg=el('div',{position:'absolute',left:-L[2]/2,top:-L[2]/2,width:L[2],height:L[2],clipPath:'none'},g);emo.push({g,m,L,i,p})});
 S2.svg=ringSvg(st,{zIndex:4});for(let i=0;i<12;i++)rings.push(svgEl(S2.svg,'path',{fill:'none',stroke:Y}));
 // the sent emote's own small burst inside chat
 S1.mini=[];for(let i=0;i<14;i++){const g=g3(S1.world);img(ART+'em_'+['hexhype','hexheart','lit','gg'][i%4]+'.svg',{left:-13,top:-13,width:26,height:26},g);S1.mini.push(g)}
}
function renderAt(t){
 const P=C.pops,ty=C.type;const sent=P[0];
 // list positions: later messages push the list up
 const order=msgs.filter(m=>m.i>msgs.find(q=>q.me).i),hm=msgs.find(m=>m.me);const times=[0,1.0,1.25,1.5];
 const H_=[hm,...order];let up=0;const T0=[P[0],1.0,1.25,1.5];
 H_.forEach((m,k)=>{const next=H_[k+1];const h=(next?next.r.y:BOTTOM+12)-m.r.y;up+=h*(k===0?1:1)*(1-prog(t,T0[k]-.02,T0[k]+.16,E.outQt))});
 const chipH=30*(1-prog(t,P[1]-.02,P[1]+.12,E.outQt)); // the reaction row opens under the message
 msgs.forEach(m=>{const k=H_.indexOf(m);const on=k<0||t>=T0[k];show(m.g,on);if(!on)return;const extra=k>=1?0:chipH;const dy=up+(k>=1?0:0)+extra;
  const j=k<0?1:.4+.6*spring(t-T0[k]+.012,3.3,.45);set(m.g,{transform:`translateY(${dy}px) scale(${k<0?1:j})`,transformOrigin:'60px 100%'})});
 chips.forEach((d,i)=>{const t0=P[1]+i*.07;const k=t<t0?0:.3+.7*spring(t-t0+.012,4,.42);set(d,{transform:`scale(${k})`,transformOrigin:'50% 60%'})});
 // composer and emoji picker states, straight from the app
 let ci=-1;if(t<ty[1])ci=0;else if(t<ty[2])ci=1;else if(t<ty[3])ci=2;else if(t<sent)ci=3;else ci=4;comp.forEach((g,i)=>show(g,i===ci));
 const pi=t<ty[1]?-1:t<ty[2]?1:t<ty[2]+.08?1:t<ty[3]?2:-1;popup.forEach((g,i)=>{show(g,i===pi);const k=.85+.15*spring(t-ty[1]+.012,3.2,.5);set(g,{transform:`translate3d(${S1.pr.x+S1.pr.w/2}px,${S1.pr.y+S1.pr.h/2+30*(1-k)}px,46px) scale(${k})`})});
 // camera over the chat: composer close up, then back and away while emotes take over
 const x=kf(t,[[0,690],[.5,640,E.ioQ],[.62,560,E.outC],[1.4,640,E.ioC],[2.2,700,E.ioC]]),y=kf(t,[[0,628],[.42,600,E.ioQ],[.66,560,E.outC],[1.4,470,E.ioC],[2.2,400,E.ioC]]),s=kf(t,[[0,2.5],[.45,2.35,E.outC],[.66,2.75,E.outQt],[1.4,1.95,E.ioC],[2.2,1.3,E.ioC],[4,1.2]]);
 const ry=kf(t,[[0,0],[.5,8,E.ioQ],[1.4,-12,E.ioC],[2.4,9,E.ioQ],[4,-6,E.ioQ]]),rx=kf(t,[[0,0],[.6,6,E.ioQ],[2.4,10,E.ioQ]]);
 let sx=0,sy=0;P.forEach((p,i)=>{const[a,b]=shake(t,p,i===0?9:i>7?5:4,.16);sx+=a;sy+=b});S1.cam(x,y,camS(s),rx,ry,0,sx,sy);
 // burst out of the sent message, as the app's reaction burst does
 S1.mini.forEach((g,i)=>{const row=i<7?0:1,t0=row?P[1]:P[0],d=(t-t0-rnd(i)*.03)/.85;const on=d>0&&d<1;show(g,on);if(!on)return;const a=(i%7)/7*Math.PI*2+rnd(i)*.7,R=(70+80*rnd(i+4))*E.outC(d),my=hm.r.y+up+chipH+(row?84:38);set(g,{transform:`translate3d(${438+(row?90:0)+Math.cos(a)*R*1.5}px,${my+Math.sin(a)*R-26*d+70*d*d}px,${20+260*E.outC(d)*rnd(i+9)}px) rotateZ(${(rnd(i)-.5)*200*d}deg) scale(${(1.1+rnd(i+2))*Math.min(1,d*8)*(1-E.inC(d))})`})});
 // title and stickers
 const on2=t>=P[3]-.02;show(S2.root,on2);show(S2.svg,on2);if(on2){let kick=0;P.forEach((p,i)=>{if(i>3)kick+=.018*decay(t,p,.2)});
  S2.cam(0,0,-1500*kick*.5,rx*.25,ry*.55,0,sx*1.3,sy*1.3);set(back,{opacity:.74*prog(t,1.35,1.95,E.ioQ),transform:'translateZ(-260px)'});
  [[t1,C.words[0]-.09,.026,0],[t2,C.words[1]-.09,.018,1]].forEach(([b,t0,st,q])=>b.L.forEach(l=>{const d=t-t0-l.i*st,k=spring(d,2.8,.46);const hop=l.i%2?kick:-kick;show(l.m,d>0);set(l.s,{transform:`translateY(${(1-k)*(q?112:-112)}%) rotate(${(1-k)*(l.i%2?10:-10)+hop*70}deg) scale(1,${1+kick*1.4})`});set(l.m,{overflow:d>.42?'visible':'hidden'})}));
  let n=0;emo.forEach(e=>{const[X,Yy,sz,rot,front,nm]=e.L,d=t-e.p,on=d>=-1e-6;show(e.g,on);if(!on)return;const last=e.i===P.length-1;
   const k=spring(d+.014,last?2.4:3.6,last?.6:.42);const fly=1-k;const z=front?70+e.i*3:-110;const f=(PERSP-z)/PERSP;const fx=(X-W/2)*f,fy=(Yy-H/2)*f;
   const wob=Math.sin((t+e.i)*7)*4*(1-fly)*(last?0:1);const sc=last?lerp(.25,1.12,prog(d,-.02,.125,E.outC)):Math.max(.05,.35+.65*k);
   set(e.g,{transform:`translate3d(${fx*(last?1:lerp(.55,1,clamp(k)))}px,${fy*(last?1:lerp(.55,1,clamp(k)))+(last?40:0)}px,${z+(last?160:0)}px) rotateZ(${rot+wob+(last?0:fly*60*(e.i%2?1:-1))}deg) scale(${sc*(1+.9*kick*(last?0:1))})`});
   const q=d/.34;if(q<1&&n<rings.length){const o=E.outC(q);attr(rings[n++],{d:hexD(X+sx,Yy+sy,sz*(.45+.42*o),.3*o),'stroke-width':lerp(20,1,o),opacity:1-q,stroke:e.i%3?Y:'#fff'})}});
  for(;n<rings.length;n++)attr(rings[n],{opacity:0});}
}
