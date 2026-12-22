// "Hop Hop Quokka": an invented side-scroller drawn from scratch, used as stream content. Deterministic in t (seconds).
// Jumps land on the beat: the quokka takes off at every odd half second (beat grid 0.5 s).
(function(g){
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mod=(a,n)=>((a%n)+n)%n;
const hexP=(c,x,y,r,rot=0)=>{c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/2+rot;c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath()};
const V=760,GY=858,QX=720,DUR=.62;                // scroll px/s, ground y, quokka x, air time
const jumpOf=t=>{const k=Math.floor(t+.5);for(const j of[k,k-1]){const u=(t-(j-.0)+.0)/DUR;if(u>=0&&u<=1)return{j,u}}return null};
const arc=(u,h)=>4*h*u*(1-u);
const JH=j=>mod(j,2)?330:250;
function mesa(c,off,base,h,w,col,seed){c.fillStyle=col;const n=Math.ceil(1920/w)+3,i0=Math.floor(off/w)-1;c.beginPath();c.moveTo(-50,1080);
 for(let i=i0;i<i0+n;i++){const x=i*w-off,hh=h*(.45+.55*rnd(i+seed)),a=w*(.12+.1*rnd(i+seed+9)),top=base-hh;c.lineTo(x,base);c.lineTo(x+a,top+hh*.25);c.lineTo(x+a*1.5,top);c.lineTo(x+w-a*1.6,top);c.lineTo(x+w-a,top+hh*.32);c.lineTo(x+w,base);}
 c.lineTo(2000,1080);c.closePath();c.fill();}
function cloud(c,x,y,s,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,120*s,26*s,0,0,7);c.ellipse(x-34*s,y-22*s,52*s,34*s,0,0,7);c.ellipse(x+34*s,y-30*s,60*s,44*s,0,0,7);c.fill();}
function tree(c,x,y,s,k){c.fillStyle='#5A2E2A';c.beginPath();c.moveTo(x-11*s,y);c.quadraticCurveTo(x+4*s,y-90*s,x-16*s,y-190*s);c.lineTo(x+4*s,y-190*s);c.quadraticCurveTo(x+22*s,y-90*s,x+15*s,y);c.fill();
 c.fillStyle=k?'#1F7A66':'#2A8C6E';c.beginPath();c.ellipse(x-52*s,y-190*s,66*s,36*s,-.15,0,7);c.ellipse(x+48*s,y-206*s,72*s,40*s,.12,0,7);c.ellipse(x-4*s,y-240*s,78*s,44*s,0,0,7);c.fill();
 c.fillStyle=k?'#2C9A7D':'#3BA983';c.beginPath();c.ellipse(x-14*s,y-254*s,52*s,20*s,-.06,0,7);c.ellipse(x+56*s,y-220*s,38*s,13*s,.1,0,7);c.fill();}
function quokka(c,x,y,t,j,img){ // feet at x,y
 const run=t*Math.PI*2*3.2,air=!!j,u=air?j.u:0;c.save();c.translate(x,y);
 const sq=air?1+.10*Math.cos(u*Math.PI*2):1-.05*Math.abs(Math.sin(run));c.scale(1/Math.sqrt(sq),sq);c.rotate(air?(-.20+.42*u):.05*Math.sin(run*.5)+.05);
 c.fillStyle='#7C5029';c.beginPath();c.moveTo(-56,-58);c.quadraticCurveTo(-120,-40+16*Math.sin(run),-146,-84+18*Math.sin(run*.5));c.quadraticCurveTo(-128,-14,-46,-22);c.fill(); // tail
 const foot=(ph,col)=>{const a=air?(-.5+1.1*u):Math.sin(run+ph);c.save();c.translate(-6+(air?-10:a*30),-16-(air?6:Math.max(0,Math.cos(run+ph))*22));c.rotate(air?.5-.6*u:a*-.5);c.fillStyle=col;c.beginPath();c.ellipse(16,2,40,15,0,0,7);c.fill();c.restore()};
 foot(Math.PI,'#7C5029');
 c.fillStyle='#A8743F';c.beginPath();c.ellipse(-8,-72,60,62,.12,0,7);c.fill();
 c.fillStyle='#EBCFA0';c.beginPath();c.ellipse(16,-66,34,46,.1,0,7);c.fill();
 foot(0,'#8A5B2E');
 c.save();c.translate(34,-96);c.rotate(air?-1.1+.5*u:.5+.5*Math.sin(run));c.fillStyle='#8A5B2E';c.beginPath();c.ellipse(16,0,24,10,0,0,7);c.fill();c.restore();
 if(img){const s=204;c.save();c.translate(20,-178);c.rotate((air?.08-.2*u:.05*Math.sin(run+1)));c.drawImage(img,-s/2,-s/2,s,s);c.restore();}
 c.restore();}
function draw(c,W,H,t,A={}){
 c.save();c.scale(W/1920,H/1080);const cam=t*V;
 c.fillStyle='#F9C75A';c.fillRect(0,0,1920,1080);
 c.fillStyle='#FBD681';c.fillRect(0,360,1920,720);c.fillStyle='#FDE4A9';c.fillRect(0,520,1920,560);
 c.fillStyle='#FFF3D2';c.beginPath();c.arc(1330,430,215,0,7);c.fill();c.fillStyle='#FFFBEF';c.beginPath();c.arc(1330,430,170,0,7);c.fill();
 for(let i=0;i<7;i++){const x=mod(i*430+rnd(i)*200-cam*.06,2500)-280;cloud(c,x,110+rnd(i+40)*240,.8+rnd(i+7)*.7,i%2?'#FFEFC9':'#FFF7E3')}
 mesa(c,cam*.10,800,330,430,'#EFA05B',3);mesa(c,cam*.2,840,300,560,'#DC7446',21);if(A.mid)A.mid(c);mesa(c,cam*.34,880,210,390,'#B9503C',57);
 {const off=cam*.55,sp=330,i0=Math.floor(off/sp)-1;for(let i=i0;i<i0+9;i++)tree(c,i*sp+rnd(i)*150-off,850,.78+rnd(i+3)*.4,i%2)}
 c.fillStyle='#17594F';c.fillRect(0,GY-14,1920,300);
 // ground: hex cobbles
 c.fillStyle='#23806B';c.fillRect(0,GY-14,1920,34);c.fillStyle='#38A684';c.fillRect(0,GY-14,1920,12);
 {const r=52,w=r*Math.sqrt(3);for(let row=0;row<4;row++){const off=cam-(row%2?w/2:0),i0=Math.floor(off/w)-1;for(let i=i0;i<i0+24;i++){const x=i*w-off,y=GY+66+row*r*1.5,v=rnd(i*3+row*31);hexP(c,x,y,r-5);c.fillStyle=v>.9?'#F7BA00':v>.5?'#1D6A5C':'#1A6256';c.fill()}}}
 // obstacles and coins, tied to the jump grid
 const j0=Math.floor(t-1.5),scr=wt=>QX+(wt-t)*V;
 for(let j=j0;j<j0+5;j++){const cx=scr(j+DUR/2),h=JH(j),k=mod(j,3);
  if(k===0){c.fillStyle='#6B3A2E';c.beginPath();c.roundRect(cx-62,GY-92,124,92,18);c.fill();c.fillStyle='#8E5540';c.beginPath();c.ellipse(cx,GY-92,62,20,0,0,7);c.fill();c.fillStyle='#B9805C';c.beginPath();c.ellipse(cx,GY-92,42,12,0,0,7);c.fill();}
  else if(k===1){for(const[q,s]of[[-44,1],[24,1.35],[74,.8]]){c.fillStyle='#E9414F';c.beginPath();c.moveTo(cx+q-34*s,GY);c.lineTo(cx+q,GY-92*s);c.lineTo(cx+q+34*s,GY);c.fill();c.fillStyle='#FF7B7B';c.beginPath();c.moveTo(cx+q,GY-92*s);c.lineTo(cx+q+34*s,GY);c.lineTo(cx+q+6*s,GY);c.fill()}}
  else{for(const[q,r]of[[0,0],[-56,0],[56,0],[-28,1],[28,1]]){hexP(c,cx+q,GY-32-r*49,31);c.fillStyle='#3A2B4D';c.fill();hexP(c,cx+q,GY-36-r*49,20);c.fillStyle='#5B4676';c.fill()}}
  for(let q=0;q<5;q++){const u=.1+q*.2,wt=j+u*DUR;if(wt<t+.02)continue;const x=scr(wt),y=GY-120-arc(u,h),sx=Math.abs(Math.cos(t*5+q*.5+j))*.75+.25;c.save();c.translate(x,y-26);c.scale(sx,1);hexP(c,0,0,30);c.fillStyle='#C98A00';c.fill();hexP(c,-2,0,26);c.fillStyle='#F7BA00';c.fill();hexP(c,-2,0,13);c.fillStyle='#FFE27A';c.fill();c.restore()}
 }
 // pickup sparkles
 for(let j=j0;j<j0+3;j++)for(let q=0;q<5;q++){const u=.1+q*.2,wt=j+u*DUR,a=t-wt;if(a<0||a>.34)continue;const x=scr(wt)*.5+QX*.5,y=GY-146-arc(u,JH(j)),e=a/.34;c.strokeStyle=`rgba(255,246,214,${1-e})`;c.lineWidth=8*(1-e)+1;for(let k=0;k<6;k++){const an=k*Math.PI/3+q;c.beginPath();c.moveTo(x+Math.cos(an)*(24+60*e),y+Math.sin(an)*(24+60*e));c.lineTo(x+Math.cos(an)*(34+86*e),y+Math.sin(an)*(34+86*e));c.stroke()}}
 // rolling waffle boulder chasing
 {const bx=190+34*Math.sin(t*2.1),r=205,by=GY-r+8+Math.abs(Math.sin(t*Math.PI*2))*-26;c.save();c.translate(bx,by);c.rotate(t*V/r);c.fillStyle='#A9632A';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.save();c.beginPath();c.arc(0,0,r-16,0,7);c.clip();c.fillStyle='#E0A050';c.fillRect(-r,-r,2*r,2*r);c.fillStyle='#C57F36';for(let i=-3;i<4;i++)for(let k=-3;k<4;k++){c.beginPath();c.roundRect(i*66-26,k*66-26,52,52,12);c.fill()}c.restore();
  c.rotate(-t*V/r+.12*Math.sin(t*6));c.fillStyle='#fff';c.beginPath();c.ellipse(40,-40,34,38,0,0,7);c.ellipse(126,-40,30,36,0,0,7);c.fill();c.fillStyle='#2A1B14';c.beginPath();c.arc(54,-34,16,0,7);c.arc(136,-34,15,0,7);c.fill();c.strokeStyle='#2A1B14';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(8,-92);c.lineTo(66,-74);c.moveTo(156,-94);c.lineTo(108,-74);c.stroke();c.beginPath();c.moveTo(34,38);c.quadraticCurveTo(90,92,146,34);c.quadraticCurveTo(92,54,34,38);c.fillStyle='#5B1F1C';c.fill();c.restore();
  for(let i=0;i<7;i++){const a=mod(t*2.4+i/7,1);c.fillStyle=`rgba(255,240,205,${.75*(1-a)})`;c.beginPath();c.arc(bx-40-a*240,GY-18-a*70*rnd(i+5),14+46*a,0,7);c.fill()}}
 const j=jumpOf(t),y=GY-(j?arc(j.u,JH(j.j)):0);
 c.fillStyle='rgba(10,40,36,.35)';c.beginPath();c.ellipse(QX,GY+4,72*(1-(GY-y)/700),13,0,0,7);c.fill();
 {const l=mod(t-DUR,1);if(l<.3){const e=l/.3;for(let i=0;i<6;i++){c.fillStyle=`rgba(255,240,205,${.8*(1-e)})`;c.beginPath();c.arc(QX-30-l*V*.5+(i-3)*34*e*1.6,GY-8-30*e*rnd(i),20*(1-e)+4,0,7);c.fill()}}}
 quokka(c,QX,y,t,j,A.head);
 // foreground leaves for depth
 {const off=cam*1.7,sp=900,i0=Math.floor(off/sp)-1;c.fillStyle='#0E3F39';for(let i=i0;i<i0+5;i++){const x=i*sp+rnd(i+77)*320-off;for(let k=-3;k<4;k++){c.save();c.translate(x,1100);c.rotate(k*.27+.03*Math.sin(t*4+i));c.beginPath();c.ellipse(0,-105,24,120+14*rnd(i+k),0,0,7);c.fill();c.restore()}}}
 if(A.hud!==false){c.font="900 58px 'Cabinet Grotesk'";c.textBaseline='middle';const n=2140+Math.floor((t+20)*5)*10;c.fillStyle='rgba(14,14,13,.86)';c.beginPath();c.roundRect(1560,56,300,92,24);c.fill();hexP(c,1614,102,26);c.fillStyle='#F7BA00';c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText(String(n),1660,105);
  c.fillStyle='rgba(14,14,13,.86)';c.beginPath();c.roundRect(60,56,286,92,24);c.fill();for(let i=0;i<3;i++){c.save();c.translate(118+i*85,102);c.fillStyle=i<2?'#F2405A':'#4a4a46';c.beginPath();c.moveTo(0,27);c.lineTo(-30,0);c.lineTo(-30,-14);c.lineTo(-15,-25);c.lineTo(0,-14);c.lineTo(15,-25);c.lineTo(30,-14);c.lineTo(30,0);c.closePath();c.fill();c.restore()}}
 c.restore();}
g.drawGame=draw;
})(typeof window!=='undefined'?window:globalThis);
