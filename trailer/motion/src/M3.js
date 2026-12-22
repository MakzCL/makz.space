// M3 MAKE IT YOURS: the card lands from M2's spin, then the whole frame (app, backdrop, type) is repainted by a hexagon on every beat.
let C,SC=[];
// backdrop, title colour, title font per theme. Colours come from each preset.
const LOOK={glass:{bg:'#0B0B0A',fg:'#F7BA00'},frost:{bg:'#BDE3FF',fg:'#132233'},paper:{bg:'#2547C9',fg:'#FFFFFF'},neon:{bg:'#FF3FD8',fg:'#07040F'},terminal:{bg:'#3DFF6E',fg:'#030603',font:"'DejaVu Sans Mono','Liberation Mono',monospace",size:204,ls:-.03},soft:{bg:'#F3C7A1',fg:'#22252F'},panorama:{bg:'#4DA3FF',fg:'#0E1220'},hive:{bg:'#F7BA00',fg:'#0E0E0D'},canvas:{bg:'#D9D6CE',fg:'#1C1D23'},glass2:{bg:'#0B0B0A',fg:'#F7BA00'}};
const CARD={w:1400,h:720};
function mk(st,th,i){const L=LOOK[i===C.themes.length-1?'glass2':th],n='th_'+th;const wrap=el('div',{position:'absolute',left:0,top:0,width:W,height:H,background:L.bg},st);const s=scene(wrap);
 const o={wrap,s,L,th};o.card=g3(s.world);
 o.sh=el('div',{position:'absolute',left:-14,top:10,width:1428,height:736,borderRadius:26,background:'#000',opacity:.0},o.card);
 o.bg=img(CAP+n+'_bg.png',{left:0,top:0,width:1400,height:720,clipPath:`inset(0 round ${th==='terminal'?2:16}px)`},o.card);if(['frost','hive','canvas'].includes(th)){set(o.bg,{filter:'blur(16px)',clipPath:'none',left:-40,top:-40,width:1480,height:800});const b=el('div',{position:'absolute',left:0,top:0,width:1400,height:720,overflow:'hidden',borderRadius:16},o.card);b.appendChild(o.bg)}o.fl=th==='glass'||th==='soft'?1:0;o.P=['rail','side','main','mem'].map(k=>plane(o.card,n+'_'+k));
 o.t=scene(wrap);const f={size:L.size||238,color:L.fg,ls:L.ls??-.045,lh:.82,...(L.font?{font:L.font,weight:700}:{})};
 o.words=['MAKE','IT','YOURS'].map((w,k)=>type(o.t.world,w,{...f,x:-838,y:[-322,-112,98][k]}));
 return o}
async function init(){C=T.M3;const st=document.getElementById('stage');set(st,{background:'#0B0B0A'});C.themes.forEach((th,i)=>SC.push(mk(st,th,i)));}
const ORI=[[1240,560],[1500,240],[1000,900],[1560,760],[900,300],[1300,860],[1100,200],[1480,560],[1240,540]];
function renderAt(t){
 const ch=C.changes;let idx=0;ch.forEach((c,i)=>{if(t>=c-1e-6)idx=i+1});
 const w=idx?(t-ch[idx-1])/C.wipeDur:1;
 // one camera for every theme: spin in, settle right of the title, drift with a kick on every beat, then dive to the composer
 const land=prog(t,0,C.land,E.outC);const settle=prog(t,.4,.9,E.ioC),dv=prog(t,C.dive[0]+.08,C.dive[1]+.05,E.inC);
 let kick=0;ch.forEach(c=>kick+=decay(t,c,.34));
 const side=Math.sin((t-.5)*Math.PI/2.2);
 let ry=lerp(-90,-10,land);ry=lerp(ry,-20+6*side,settle);let rx=lerp(0,4,land)+settle*(3+3*Math.cos(t*1.5));let rz=settle*(-1.5+1.2*side);
 let x=lerp(700,146,settle)+22*side*settle,y=360-settle*8,s=lerp(1.2,1.3+.05*prog(t,1,4.4),settle)*(1+.035*kick);
 ry=lerp(ry,0,E.ioC(clamp(dv*1.3)));rx=lerp(rx,0,dv);rz=lerp(rz,0,dv);x=lerp(x,734,dv);y=lerp(y,664,dv);s=lerp(s,2.6,dv);
 const[sx,sy]=idx?shake(t,ch[idx-1],4,.16):[0,0];
 SC.forEach((o,i)=>{const on=i===idx||(i===idx-1&&w<1);show(o.wrap,on);if(!on)return;
  if(i===idx&&idx&&w<1){const[ox,oy]=ORI[idx-1];const r=lerp(210,2350,E.ioQ(clamp(w*.86+.14)));set(o.wrap,{clipPath:hexClip(ox,oy,r,.5*(1-w)),zIndex:2})}else set(o.wrap,{clipPath:'none',zIndex:i===idx?1:0});
  o.s.cam(x,y,camS(s),rx,ry,rz,sx,sy);
  const lift=(12+34*kick)*(1-dv);o.P.forEach((p,k)=>p.at(0,0,[lift*1.5,lift*1.1,lift*.55,lift*1.3][k]*o.fl+.5));
  const D=[C.words[0]-.09,C.words[1]-.09,C.words[2]-.09];o.t.cam(0,0,0,-rx*.35,6-ry*.22*0+3*side,0,sx*.4,sy*.4);
  o.words.forEach((wd,k)=>wd.L.forEach(l=>{const t0=D[k]+l.i*.024,q=spring(t-t0,3,.48),out=prog(t,4.52+l.i*.01+k*.02,4.72+l.i*.01+k*.02,E.inC);show(l.m,t>=t0&&out<1);
   set(l.s,{transform:`translateY(${(1-q)*112}%) translateX(${-out*160}%) scale(1,${1+.05*kick})`});set(l.m,{overflow:q>.98&&t-t0>.35&&out===0?'visible':'hidden',transform:`translateZ(${20+k*12}px)`})}));
 });}
