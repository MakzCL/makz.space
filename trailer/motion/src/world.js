// The captured call screen rebuilt as 3D layers. World units are app pixels (1400 x 720).
const camS=s=>PERSP/s-PERSP;
const TILE=i=>{const m=META['tile_'+i];return{x:m.x+6,y:m.y+6,w:m.w-12,h:m.h-12,cx:m.x+m.w/2,cy:m.y+m.h/2}};
const plane=(parent,name,cx,cy)=>{const m=META[name];cx??=m.x+m.w/2;cy??=m.y+m.h/2;const g=g3(parent);const i=img(CAP+name+'.png',{left:-m.w/2-(cx-m.x-m.w/2),top:-m.h/2-(cy-m.y-m.h/2),width:m.w,height:m.h},g);
 return{g,i,m,cx,cy,at:(dx=0,dy=0,z=0,s=1,rx=0,ry=0,rz=0)=>set(g,{transform:`translate3d(${cx+dx}px,${cy+dy}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`})}};
function buildCall(world,{focus=false}={}){
 const A={};A.page=el('div',{position:'absolute',left:-3000,top:-2000,width:7400,height:4720,background:'#0B0B0A',transform:'translateZ(-700px)'},world);
 A.rail=plane(world,'call_rail');A.side=plane(world,'call_side');A.main=plane(world,'call_main');A.controls=plane(world,'controls');
 A.tiles=[0,1,2,3,4,5].map(i=>{const p=plane(world,'tile_'+i);const s=META['tile_'+i+'_sp'];p.sp=img(CAP+'tile_'+i+'_sp.png',{left:-s.w/2,top:-s.h/2,width:s.w,height:s.h},p.g);p.flash=el('div',{position:'absolute',left:-168,top:-94.5,width:336,height:189,borderRadius:12,background:Y},p.g);return p});
 return A;}
const GOLIVE={x:930,y:558.4,w:77.5,h:38,cx:968.7,cy:577.4},SHARE={cx:836,cy:669},THUMB={x:392,y:176,w:302,h:169.9},VIDEO={x:519.7,y:72.7,w:696.6,h:390.2};
function buildDialog(world){const g=g3(world);const dim=el('div',{position:'absolute',left:-1600,top:-1000,width:4600,height:2720,background:'#000'},g);const p=plane(g,'share');
 const m=META.share;const btn=el('div',{position:'absolute',left:GOLIVE.x-p.cx,top:GOLIVE.y-p.cy,width:GOLIVE.w,height:GOLIVE.h,overflow:'hidden',borderRadius:7.5,background:Y},p.g);
 img(CAP+'share.png',{left:m.x-GOLIVE.x,top:m.y-GOLIVE.y,width:m.w,height:m.h},btn);
 const thumb=el('div',{position:'absolute',left:THUMB.x-p.cx,top:THUMB.y-p.cy,width:THUMB.w,height:THUMB.h},p.g);return{g,dim,p,btn,thumb}}
// camera shared across the M1 to M2 cut. u = seconds relative to the cut.
const dlgCam=u=>({x:kf(u,[[-.62,836],[-.5,836],[.02,712,E.ioC],[.5,760,E.outC]]),y:kf(u,[[-.5,640],[.02,372,E.ioC],[.5,392,E.outC]]),s:kf(u,[[-.62,3.1],[-.5,3.3,E.outC],[.02,1.75,E.ioC],[.5,1.92,E.lin]]),
 ry:kf(u,[[-.5,0],[.0,-9,E.ioC],[.5,-3,E.ioC]]),rx:kf(u,[[-.5,0],[0,5,E.ioC],[.5,2,E.ioC]])});
const dlgIn=u=>spring(u+.5,2.6,.55);
const curPos=u=>({x:kf(u,[[-1.1,1080],[-.52,842,E.ioC],[-.3,842],[.36,972,E.ioC]]),y:kf(u,[[-1.1,860],[-.52,674,E.ioC],[-.3,674],[.36,582,E.ioC]])});
