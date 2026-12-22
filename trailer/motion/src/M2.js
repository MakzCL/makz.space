// M2 GO LIVE IN ONE CLICK: one click, the chosen window becomes the whole frame, type lives inside the game's depth, then we land back in the call.
let S1,A,D1,cur,burst=[],F,strip=[],full,cv,ctx,head,cv2,S2,rings;
const WORDS=[['GO LIVE',330,318,'#0E0E0D'],['IN ONE',212,560,'#0E0E0D'],['CLICK',212,560,'#0E0E0D']];let C,glyph;
async function init(){C=T.M2;const st=document.getElementById('stage');set(st,{background:'#0B0B0A'});
 S1=scene(st);A=buildCall(S1.world);D1=buildDialog(S1.world);cur=cursor(S1.world);
 for(let i=0;i<3;i++)burst.push(el('div',{position:'absolute',left:-GOLIVE.w/2,top:-GOLIVE.h/2,width:GOLIVE.w,height:GOLIVE.h,borderRadius:8,border:'3px solid '+Y},g3(S1.world)));
 // focus view: the stream inside the call, as captured
 S2=scene(st);F={};F.page=el('div',{position:'absolute',left:-3000,top:-2000,width:7400,height:4720,background:'#0B0B0A',transform:'translateZ(-900px)'},S2.world);
 F.card=g3(S2.world);F.bg=img(CAP+'focus_empty.png',{left:0,top:0,width:1400,height:720,borderRadius:14,clipPath:'inset(0 round 14px)'},F.card);
 F.vid=el('div',{position:'absolute',left:VIDEO.x,top:VIDEO.y,width:VIDEO.w,height:VIDEO.h,overflow:'hidden',borderRadius:12},F.card);
 F.chrome=cap('focus_chrome',F.card);F.stripBox=g3(F.card);
 for(let i=0;i<5;i++){const m=META['strip_'+i];const g=g3(F.stripBox);const w=i===4?196:208;const d=el('div',{position:'absolute',left:-104,top:-60,width:w,height:m.h,overflow:'hidden'},g);img(CAP+'strip_'+i+'.png',{left:0,top:0,width:208,height:m.h},d);strip.push({g,cx:m.x+104,cy:m.y+60})}
 full=el('div',{position:'absolute',overflow:'hidden',background:'#F9C75A'},st);cv=document.createElement('canvas');cv.width=W;cv.height=H;set(cv,{position:'absolute',left:0,top:0,width:'100%',height:'100%'});ctx=cv.getContext('2d');
 head=new Image();head.src=ART+'em_hexyay.svg';await head.decode();const hc=document.createElement('canvas');hc.width=hc.height=512;hc.getContext('2d').drawImage(head,0,0,512,512);head=hc;}
// title drawn between the hills and the trees of the game, one spring per letter
function title(c,t){c.save();c.textBaseline='alphabetic';c.fillStyle='#0E0E0D';
 const word=(txt,size,x,base,t0,seed)=>{c.font=`900 ${size}px 'Cabinet Grotesk'`;c.letterSpacing=(-.035*size)+'px';let cx=x;[...txt].forEach((ch,i)=>{const w=c.measureText(ch).width;const d=t-t0-i*.022;if(d>0&&ch!==' '){const k=spring(d+.03,2.9,.46),o=prog(t,C.wordsOut+i*.012,C.wordsOut+.24+i*.012,E.inC);c.save();c.translate(cx+w/2,base+(1-k)*size*.9-o*760);c.scale(1+.25*(1-k),Math.max(.05,k));c.fillText(ch,-w/2,0);c.restore()}cx+=ch===' '?w*1.45:w});return cx-x};
 c.font=`900 330px 'Cabinet Grotesk'`;
 word('GO LIVE',338,452,352,C.words[0]-.1);const w=word('IN ONE ',212,460,540,C.words[1]-.08);word('CLICK',212,460+w+10,540,C.words[2]-.08);c.restore();}
function renderAt(t){
 const u=t,click=C.click;const ex=prog(t,C.expand[0],C.expand[1],E.ioC),pb=t>=C.pullback[0];
 const scene1=t<C.expand[1]+.02;show(S1.root,scene1);show(S2.root,pb);
 const gt=t+C.gameT0;
 if(t>=C.expand[0]-.6){drawGame(ctx,W,H,gt+8,{head,mid:c=>title(c,t),hud:t<C.words[0]-.1||t>3.2});}
 if(scene1){const d=dlgCam(u);const back=prog(t,click+.04,C.expand[1],E.inC);const[sx,sy]=shake(t,click,7,.18);S1.cam(d.x,d.y,camS(d.s*(1+.10*back)),d.rx,d.ry,0,sx,sy);
  for(const k of['rail','side','main','controls'])A[k].at(0,0,k==='main'?-3:0);A.tiles.forEach(p=>{p.at();show(p.sp,false);show(p.flash,false)});
  const k=dlgIn(u);const press=prog(t,click-.05,click,E.outQ)*(1-prog(t,click+.03,click+.2,E.outC));set(D1.dim,{opacity:.5,transform:'translateZ(30px)'});D1.p.at(0,0,60+40*k-14*press,k,lerp(30,0,k));
  set(D1.btn,{transform:`translateZ(1px) scale(${1-.13*press})`,filter:press>.01?`brightness(${1+.18*press})`:'none'});
  const cp=curPos(u);set(cur,{transform:`translate3d(${cp.x}px,${cp.y}px,125px) scale(${.42*(1-.2*press)})`,opacity:1-prog(t,.62,.75)});
  burst.forEach((b,i)=>{const q=(t-click-i*.05)/.42;const on=q>0&&q<1;show(b.parentElement,on);if(on){const o=E.outC(q);set(b.parentElement,{transform:`translate3d(${GOLIVE.cx}px,${GOLIVE.cy}px,104px) scale(${1+(1.1+i*.7)*o},${1+(2.2+i*1.4)*o})`});set(b,{opacity:1-q,borderWidth:lerp(5,.6,o)})}});}
 // the picked window grows out of the picker until it is the frame
 if(!pb){const r=t<C.expand[1]?D1.thumb.getBoundingClientRect():null;show(full,t>=C.expand[0]);if(cv.parentElement!==full)full.appendChild(cv);if(r){const a=ex,s=[lerp(r.left,0,a),lerp(r.top,0,a),lerp(r.width,W,a),lerp(r.height,H,a)];set(full,{left:s[0],top:s[1],width:s[2],height:s[3],borderRadius:lerp(14,0,a),boxShadow:'none',transform:`perspective(1500px) rotateY(${-10*Math.sin(Math.PI*a)}deg) rotateX(${6*Math.sin(Math.PI*a)}deg)`})}
  else{const z=1+.035*decay(t,C.expand[1]-.02,.4);const[sx,sy]=shake(t,C.expand[1]-.04,10,.25);let q=0;C.words.forEach(w=>q+=.012*decay(t,w,.3));set(full,{left:0,top:0,width:W,height:H,borderRadius:0,transform:`translate(${sx}px,${sy}px) scale(${z+q})`})}}
 else{show(full,false);if(cv.parentElement!==F.vid)F.vid.appendChild(cv);
  const a=prog(t,C.pullback[0],C.pullback[1],E.ioC),s0=W/VIDEO.w*1.004,fl=prog(t,C.flip[0],C.flip[1],E.inC);
  const x=lerp(VIDEO.x+VIDEO.w/2,722,a),y=lerp(VIDEO.y+VIDEO.h/2,360,a);const s=lerp(s0,1.2,a)*(1+.03*prog(t,3.85,4.6));
  const ry=kf(t,[[3,0],[3.5,-15,E.ioQ],[4.45,-7,E.ioQ],[4.62,-10,E.ioQ],[5,90,E.inC]]),rx=kf(t,[[3,0],[3.6,8,E.ioQ],[4.6,4,E.ioQ],[5,0,E.ioQ]]);
  S2.cam(x,y,camS(s)+320*fl,rx,ry,0);
  const lift=26*prog(t,3.2,3.7,E.outC);set(F.vid,{transform:`translateZ(${lift}px)`,borderRadius:lerp(0,11,clamp(a*2))});set(F.chrome,{transform:`translateZ(${lift+.6}px)`,opacity:prog(t,3.25,3.6)});
  strip.forEach((q,i)=>{const d=t-C.stripPops[i],on=d>=0;show(q.g,on);if(on){const k=.3+.7*spring(d+.012,3.4,.45);set(q.g,{transform:`translate3d(${q.cx}px,${q.cy+40*(1-k)}px,${2+16*Math.min(1,k)+120*Math.max(0,1-k)}px) scale(${k})`})}});}
}
