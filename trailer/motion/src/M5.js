// M5 logo. Official geometry (brand kit wordmark and the app's startup-morph paths). S and wordmark are never stretched.
let C,svg,S,ends=[],clip,ringsS=[],tag=[],really,bgS,spokes=[];
const PS='64 6 114.23 35 114.23 43 48.93 43 42 55 114.23 55 114.23 93 64 122 13.77 93 13.77 85 79.07 85 86 73 13.77 73 13.77 35'.split(' ').map(Number);
const PH='64 6 114.23 35 114.23 43 114.23 47 114.23 51 114.23 55 114.23 93 64 122 13.77 93 13.77 85 13.77 81 13.77 77 13.77 73 13.77 35'.split(' ').map(Number);
const morph=u=>{let d='';for(let i=0;i<PS.length;i+=2)d+=(i?'L':'M')+lerp(PS[i],PH[i],u).toFixed(3)+' '+lerp(PS[i+1],PH[i+1],u).toFixed(3);return d+'Z'};
const END=['M114.46 29 L164.69 0 L214.92 0 L214.92 37 L149.62 37 L142.69 49 L214.92 49 L214.92 67 L149.62 67 L142.69 79 L214.92 79 L214.92 116 L164.69 116 L114.46 87 Z','M228.92 0 L289.15 0 L289.15 72.07 L301.15 79 L301.15 0 L329.38 0 L329.38 116 L269.15 116 L269.15 43.93 L257.15 37 L257.15 116 L228.92 116 Z','M343.38 0 L393.61 0 L443.84 29 L443.84 87 L393.61 116 L343.38 116 Z M371.61 79 L393.61 79 L415.61 66.3 L415.61 49.7 L393.61 37 L371.61 37 Z'];
// final wordmark box in pixels
const WM={w:920,x:500,y:372};WM.k=WM.w/443.84;WM.h=116*WM.k;const SC={x:WM.x+50.23*WM.k,y:WM.y+58*WM.k};
async function init(){C=T.M5;const st=document.getElementById('stage');set(st,{background:INK});svg=ringSvg(st);
 const defs=svgEl(svg,'defs'),cp=svgEl(defs,'clipPath',{id:'c'});clip=svgEl(cp,'path',{});for(let i=0;i<4;i++)ringsS.push(svgEl(svg,'path',{fill:'none',stroke:Y}));
 const eg=svgEl(svg,'g',{'clip-path':'url(#c)'});END.forEach(d=>ends.push(svgEl(eg,'path',{d,fill:'#fff','fill-rule':'evenodd'})));S=svgEl(svg,'path',{fill:Y});
 const o={size:96,weight:800,ls:-.025,color:'#fff',y:0};const L=el('div',{position:'absolute',left:0,top:704,width:W,height:0},st);const probe=type(L,"Everything's free. Really.",{...o,x:0});const w=probe.w;probe.box.remove();
 const a=type(L,"Everything's free. Really.",{...o,x:(W-w)/2});tag=a.L;tag.box=a.box;}
const spinAt=t=>720*Math.pow(clamp(t/1),1.65);
function renderAt(t){
 const lock=C.lock,open=C.open,land=C.land;
 // fold: spins with growing speed, locks solid on the hexagon hit, opens to the S, lands as the wordmark
 const fold=t<lock?prog(t,.3,.92,E.ioC):1-prog(t,open-.22,open+.06,E.ioC);const rot=t<lock?spinAt(t):720;
 const big=3.9*WM.k/WM.k*1;const S0=5.0; // centre size of the mark during the spin
 let sc=kf(t,[[0,34],[.2,5.9,E.outQt],[.92,4.5,E.ioQ],[1.0,4.3,E.inC]]);
 if(t>=lock)sc=4.3*(1+.17*Math.exp(-(t-lock)*9)*Math.cos((t-lock)*26))*lerp(1,1.06,prog(t,lock+.1,open-.2,E.ioQ));
 const mv=prog(t,open+.02,land,x=>E.ioX(x));const bump=t>=land?Math.exp(-(t-land)*10)*Math.sin((t-land)*34):0;
 const cx=lerp(W/2,SC.x,mv),cy=lerp(H/2,SC.y,mv);sc=lerp(sc,WM.k,mv);
 const[hx,hy]=shake(t,lock,15,.3),[lx,ly]=shake(t,land,9,.22);const sx=hx+lx,sy=hy+ly;
 attr(S,{d:morph(fold),transform:`translate(${cx+sx} ${cy+sy}) rotate(${rot}) scale(${sc}) translate(-64 -64)`});
 // E N D slide out from behind the S, revealed at its right edge
 const er=prog(t,open+.02,land,E.lin);ends.forEach((e,i)=>{const u=prog(t,open+.10+i*.035,land+.0,x=>E.outQt(x));const dx=-(1-u)*(150+i*115)*WM.k;const over=i*2.2*bump*2;attr(e,{transform:`translate(${WM.x+dx+over+(cx-SC.x)*(1)+sx} ${lerp(cy-58*sc,WM.y,1)+sy}) scale(${lerp(sc,WM.k,1)})`,opacity:t>open?1:0})});
 const edge=cx+sx+50.23*sc+2;attr(clip,{d:`M${edge} -200H2400V1400H${edge}Z`});
 // hexagon shock rings on the two hits
 ringsS.forEach((r,i)=>{const h=i<3?lock:land,j=i<3?i:0,d=(t-h-j*.07)/(i<3?.75:.5);if(d<=0||d>=1||i===3)return attr(r,{opacity:0});const o=E.outC(d);attr(r,{d:hexD(W/2,H/2,58*sc*(1+o*(1.5+j*1.1))),'stroke-width':lerp(26-j*7,.5,o),opacity:(1-d)**1.2})});
 // tagline, on the narrator's words
 const txt="Everything'sfree.Really.";tag.forEach((l,i)=>{const w=i<12?0:i<17?1:2,j=i-[0,12,17][w];const t0=[C.words[0]-.06,C.words[1]-.04,C.really-.07][w]+j*.014;const k=spring(t-t0,w===2?3.1:2.6,w===2?.42:.62);show(l.m,t>t0);set(l.s,{transform:`translateY(${(1-k)*112}%) scale(${w===2?1+.16*Math.max(0,1-Math.abs(t-t0-.12)/.12):1})`,color:w===2?Y:'#fff'});set(l.m,{overflow:t-t0>.25?'visible':'hidden'})});
}
