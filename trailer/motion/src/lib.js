// Shared motion toolkit. Everything is a pure function of t.
const E={lin:x=>x,inC:x=>x*x*x,outC:x=>1-(1-x)**3,ioC:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,inQ:x=>x*x,outQ:x=>1-(1-x)**2,ioQ:x=>x<.5?2*x*x:1-(-2*x+2)**2/2,
 outX:x=>x>=1?1:1-2**(-10*x),inX:x=>x<=0?0:2**(10*x-10),ioX:x=>x<=0?0:x>=1?1:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2,outQt:x=>1-(1-x)**5,inQt:x=>x**5,
 back:x=>{const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2},backS:x=>{const c=1.1;return 1+(c+1)*(x-1)**3+c*(x-1)**2},backB:x=>{const c=3;return 1+(c+1)*(x-1)**3+c*(x-1)**2}};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,prog=(t,a,b,e=E.lin)=>e(clamp((t-a)/(b-a)));
// damped spring from 0 to 1, starting at t=0. f = Hz, z = damping
const spring=(t,f=3,z=.45)=>{if(t<=0)return 0;const w=2*Math.PI*f,wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))};
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,v]=k[i-1],[b,w,e]=k[i];return lerp(v,w,(e||E.ioC)((t-a)/(b-a)))}return k[k.length-1][1]};
const decay=(t,t0,d=.35)=>t<t0?0:Math.exp(-(t-t0)/d*3);           // 1 at t0, falls to 0.05 after d
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const Y='#F7BA00',INK='#0E0E0D',PANEL='#121211',W=1920,H=1080;
const hexPts=(cx,cy,r,rot=0)=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i-Math.PI/2+rot;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const hexClip=(cx,cy,r,rot=0)=>`polygon(${hexPts(cx,cy,r,rot).map(p=>p[0].toFixed(2)+'px '+p[1].toFixed(2)+'px').join(',')})`;
const el=(tag,css={},parent,html)=>{const e=document.createElement(tag);set(e,css);if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e};
const set=(e,css)=>{for(const k in css){const v=css[k];if(e.__c?.[k]===v)continue;(e.__c??={})[k]=v;e.style[k]=typeof v==='number'&&!/^(opacity|zIndex|fontWeight|lineHeight|flex|order|scale)$/.test(k)?v+'px':v}return e};
const show=(e,on)=>set(e,{display:on?'':'none'});
const imgs=[];const img=(src,css,parent)=>{const i=new Image();i.src=src;i.decoding='sync';i.draggable=false;imgs.push(i);set(i,{position:'absolute',display:'block',...css});parent?.appendChild(i);return i};
const CAP='../cap/out/',ART='../art/out/';let META,T;
// a captured layer placed at its real position inside a w x h app group
const cap=(name,parent,css={})=>{const m=META[name];return img(CAP+name+'.png',{left:m.x,top:m.y,width:m.w,height:m.h,...css},parent)};
const g3=(parent,css={})=>el('div',{position:'absolute',left:0,top:0,width:0,height:0,transformStyle:'preserve-3d',...css},parent);
// scene with a perspective camera; returns {root, world, cam(x,y,z,rx,ry,rz)}: x,y = world point at screen centre, z = extra distance (positive = further away)
const PERSP=1500;
const scene=(parent,css={})=>{const root=el('div',{position:'absolute',left:0,top:0,width:W,height:H,overflow:'hidden',perspective:PERSP,perspectiveOrigin:'50% 50%',...css},parent);const world=g3(root);
 return{root,world,cam:(x,y,z=0,rx=0,ry=0,rz=0,sx=0,sy=0)=>set(world,{transform:`translate3d(${W/2+sx}px,${H/2+sy}px,${-z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translate3d(${-x}px,${-y}px,0)`})}};
// kinetic type: per letter boxes laid out once at the given size, animated individually
const type=(parent,text,{size=200,weight=900,color='#fff',ls=-.035,x=0,y=0,align='left',lh=1,font="'Cabinet Grotesk'",mask=true,z=0}={})=>{
 const box=el('div',{position:'absolute',left:x,top:y,whiteSpace:'pre',fontFamily:font,fontWeight:weight,fontSize:size,lineHeight:lh,letterSpacing:ls+'em',color,transformStyle:'preserve-3d',zIndex:z},parent);
 const probe=el('span',{visibility:'hidden',position:'absolute',whiteSpace:'pre'},box);const L=[];let i=0;const meas=s=>{probe.textContent=s;return probe.getBoundingClientRect().width/(probe.getBoundingClientRect().height/(size*lh)||1)};
 probe.style.display='inline-block';const w=s=>{probe.textContent=s;return probe.offsetWidth?parseFloat(getComputedStyle(probe).width):0};
 const total=w(text)+0;const ox=align==='center'?-total/2:align==='right'?-total:0;
 for(const ch of text){const left=w(text.slice(0,i)+ch)-w(ch);if(ch!==' '){const cw=w(ch);const m=el('span',{position:'absolute',left:ox+left-size*.12,top:-size*.14,width:cw+size*.24,height:size*lh+size*.28,overflow:mask?'hidden':'visible',display:'block'},box);const s=el('span',{position:'absolute',left:size*.12,top:size*.14,display:'block',width:cw,textAlign:'left',transformOrigin:'50% 80%'},m,ch);L.push({m,s,i:L.length,x:ox+left+cw/2,w:cw,ch})}i++}
 probe.remove();return{box,L,w:total}};
// tiny camera shake
const shake=(t,t0,amp,d=.3)=>{const a=amp*decay(t,t0,d);return a<.05?[0,0]:[a*Math.sin((t-t0)*95+1),a*Math.cos((t-t0)*81)]};
const ringSvg=(parent,css={})=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1920 1080');set(s,{position:'absolute',left:0,top:0,width:W,height:H,overflow:'visible',pointerEvents:'none',...css});parent.appendChild(s);return s};
const svgEl=(parent,tag,attrs={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e};
const attr=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const hexD=(cx,cy,r,rot=0)=>'M'+hexPts(cx,cy,r,rot).map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z';
// arrow cursor, tip at 0,0
const cursor=(parent)=>el('div',{position:'absolute',left:0,top:0,width:0,height:0,transformStyle:'preserve-3d'},parent,`<svg width="64" height="76" viewBox="0 0 64 76" style="position:absolute;left:-5px;top:-4px;overflow:visible"><path d="M5 4 L5 58 L18.5 46 L27.5 67 L38 62.5 L29 42 L47 41 Z" fill="${INK}" stroke="#fff" stroke-width="5.5" stroke-linejoin="round"/></svg>`);
