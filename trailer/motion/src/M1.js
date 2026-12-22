// M1 CLEAR VOICE: yellow button field snaps into the first call tile, tiles pop on the cue list, type arrives with the voice, dive to Share.
let S1,A,rings,title,D1,cur,ripple,C;
async function init(){C=T.M1;const st=document.getElementById('stage');set(st,{background:'#0B0B0A'});
 S1=scene(st);A=buildCall(S1.world);rings=[];for(let i=0;i<14;i++)rings.push(el('div',{position:'absolute',left:-168,top:-94.5,width:336,height:189,borderRadius:14,border:'4px solid '+Y},g3(S1.world)));
 D1=buildDialog(S1.world);ripple=el('div',{position:'absolute',left:0,top:0,width:0,height:0},S1.world);ripple.r=el('div',{position:'absolute',left:-24,top:-24,width:48,height:48,borderRadius:14,background:Y},ripple);cur=cursor(S1.world);
 title=scene(st);title.t=type(title.world,'CLEAR VOICE',{size:300,ls:-.04,align:'center',color:'#fff'});}
function renderAt(t){
 const P=C.pops,pi=i=>t<P[i]-1e-6?0:.30+.70*spring(t-P[i]+.012,3.7,.42),e=(a,b,f)=>prog(t,a,b,f);const app=prog(t,C.appIn,C.appIn+.55,E.outQt);
 // camera
 const c0={x:kf(t,[[0,524],[.12,524],[.42,696,E.outQt]]),y:242,s:kf(t,[[0,2.95],[.12,2.75,E.outC],[.42,2.2,E.outQt]])};
 let x=c0.x,y=c0.y,s=c0.s;
 if(t>=.42||t>=P[2]){}
 x=kf(t,[[0,524],[.2,536],[.42,720,E.outQt],[.8,868,E.outQt]]);y=kf(t,[[0,242],[.95,246],[1.35,346,E.outQt],[1.5,350],[1.95,440,E.outQt],[3.7,440],[4.2,360,E.ioC],[4.38,640,E.ioC]]);
 s=kf(t,[[0,3.1],[.22,2.65,E.outC],[.42,1.98,E.outQt],[.8,1.74,E.outQt],[1.0,1.735],[1.4,1.72],[1.5,1.71],[1.95,1.62,E.outQt],[3.7,1.7,E.lin],[4.14,1.24,E.ioC],[4.38,3.1,E.ioC]]);
 let ry=kf(t,[[0,0],[.25,10,E.outC],[.95,-9,E.ioQ],[1.5,-5,E.ioQ],[2.6,7,E.ioQ],[3.7,-7,E.ioQ],[4.38,0,E.ioC]]),rx=kf(t,[[0,0],[.5,6,E.ioQ],[2,3,E.ioQ],[3.7,5,E.ioQ],[4.38,0,E.ioC]]);
 if(t>=3.7)x=kf(t,[[3.7,868],[4.14,700,E.ioC],[4.38,836,E.ioC]]);
 const u=t-C.dur;if(t>=4.38){const d=dlgCam(u);({x,y,s,ry,rx}=d)}
 let sx=0,sy=0;P.forEach((p,i)=>{const[a,b]=shake(t,p,i?5:12,.22);sx+=a;sy+=b});
 S1.cam(x,y,camS(s),rx,ry,0,sx,sy);
 // app chrome assembling from depth
 const vis=t>C.appIn;for(const k of['rail','side','main','controls'])show(A[k].g,vis);
 if(vis){const q=1-app;A.main.at(0,0,-3-420*q,1);set(A.main.i,{opacity:clamp(app*1.6)});A.side.at(-520*q,0,260*q,1,0,50*q);A.rail.at(-760*q,0,420*q,1,0,70*q);A.controls.at(0,300*q,3+260*q,1,-60*q)}
 // tiles
 A.tiles.forEach((p,i)=>{const on=t>=P[i]-1e-6;show(p.g,on);if(!on)return;const k=pi(i),d=t-P[i];let live=0;for(const[ti,a,b]of C.speak)if(ti===i&&t>=a&&t<b)live=Math.max(live,clamp((t-a)/.07)*clamp((b-t)/.12));
  const bob=live*(.5+.5*Math.sin(t*Math.PI*8+i))*.018;
  if(i===0){ // full frame yellow snaps down to the tile's shape
   const f=prog(d,0,.2,E.outQt);const sc=lerp(6.4,1,f)*(1+.07*Math.sin(clamp((d-.2)/.35)*Math.PI*2)*(1-clamp((d-.2)/.35)));p.at(0,0,0,sc*(1+bob),0,0,0);set(p.flash,{opacity:1-prog(d,.13,.3,E.ioQ),borderRadius:lerp(0,12,f)});}
  else{const from=[[0,0,0],[380,-160,-38],[420,130,34],[-420,240,30],[0,380,0],[430,260,-34]][i];const q=1-k;p.at(from[0]*q*.12,from[1]*q*.12,300*q,Math.max(.01,lerp(.35,1,k))*(1+bob),i===4?-40*q:0,from[2]*1.5*q,(i%2?6:-6)*q);set(p.flash,{opacity:.95*(1-prog(d,.02,.24,E.outQ)),borderRadius:12});}
  if(d<.3)live*=prog(d,.22,.3);set(p.sp,{opacity:live});});
 // speaking rings travel out toward the viewer
 let n=0;for(const[ti,a,b]of C.speak){for(let k=0;k<2;k++){const r0=a+k*.25;if(r0>=b)continue;const d=(t-r0)/.5;if(d<0||d>=1||t>4||n>=rings.length)continue;const q=TILE(ti),r=rings[n++],o=E.outC(d);show(r.parentElement,true);set(r.parentElement,{transform:`translate3d(${q.cx}px,${q.cy}px,${6+60*o}px) scale(${1+.07*o},${1+.125*o})`});set(r,{opacity:(1-d)**1.5*(k?.75:1),borderWidth:lerp(6,1.5,o)})}}
 P.forEach((p,i)=>{const d=(t-p)/.5;if(d<0||d>=1||n>=rings.length)return;const q=TILE(i),r=rings[n++],o=E.outQt(d);show(r.parentElement,true);set(r.parentElement,{transform:`translate3d(${q.cx}px,${q.cy}px,4px) scale(${1+.2*o},${1+.355*o})`});set(r,{opacity:(1-d)**1.6,borderWidth:lerp(12,.5,o)})});
 for(;n<rings.length;n++)show(rings[n].parentElement,false);
 // title: letters rise on the words, then breathe in weight like a level meter while people talk
 show(title.root,t>=C.wordIn[0]-.1&&t<C.titleOut+.35);title.cam(0,0,0,-rx*.5,-ry*.45,0,sx*.5,sy*.5);set(title.t.box,{top:206});
 title.t.L.forEach(l=>{const w2=l.i>=5,j=w2?l.i-5:l.i,t0=C.wordIn[w2?1:0]-.09+j*C.letterStagger,k=spring(t-t0,2.5,.5),out=prog(t,C.titleOut+l.i*.014,C.titleOut+.2+l.i*.014,E.inC);
  const talk=prog(t,2.35,2.6)*(1-prog(t,C.titleOut-.15,C.titleOut));const lvl=.5+.5*Math.sin(t*Math.PI*4-l.i*.75);const wt=900-talk*430*(1-lvl);
  set(l.s,{transform:`translateY(${(1-k)*118+out*125}%) scale(${lerp(1.12,1,clamp(k))},${1+talk*.07*lvl})`,fontWeight:Math.round(wt),color:w2?Y:'#fff',textAlign:'center'});set(l.m,{overflow:k>.97&&t<C.titleOut&&t-t0>.3?'visible':'hidden'})});
 // share click and dialog
 const cv=t>4.0;show(cur,cv);const cp=curPos(u);const press=Math.max(0,1-Math.abs(t-C.shareClick-.01)/.09);set(cur,{transform:`translate3d(${cp.x}px,${cp.y}px,120px) scale(${.42*(1-.16*press)})`});
 const rd=(t-C.shareClick+.03)/.35;show(ripple,rd>0&&rd<1);if(rd>0)(set(ripple,{transform:`translate3d(${SHARE.cx}px,${SHARE.cy}px,8px) scale(${lerp(.9,2.6,E.outC(clamp(rd)))})`}),set(ripple.r,{opacity:clamp(1-rd)*.9}));
 const dv=t>=C.dialog;show(D1.g,dv);if(dv){const k=dlgIn(u);set(D1.dim,{opacity:.5*clamp(k),transform:'translateZ(30px)'});D1.p.at((SHARE.cx-700)*(1-k),(SHARE.cy-360)*(1-k),60+40*k,Math.max(.02,lerp(.12,1,k)),lerp(30,0,k));}
}
