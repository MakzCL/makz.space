// node render.cjs M1 [--draft] [--stills 0,0.5,1] [--from f --to f]   Deterministic frames with adaptive motion blur, piped into ffmpeg.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');const sharp=require('/home/user/makz.space/syndo/node_modules/sharp');sharp.concurrency(1);
const D=__dirname,shot=process.argv[2],arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]},has=k=>process.argv.includes('--'+k);
const T=JSON.parse(fs.readFileSync(D+'/src/timing.json')),META=JSON.parse(fs.readFileSync(D+'/cap/out/meta.json'));const FPS=T.fps,N=Math.round(T[shot].dur*FPS);
const W=1920,H=1080,lin=new Float32Array(256).map((_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}),enc=new Uint8Array(65536).map((_,i)=>{const c=i/65535;return Math.round(255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055))});
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-checker-imaging','--disable-partial-raster','--force-color-profile=srgb','--disable-lcd-text','--font-render-hinting=none']});const p=await b.newPage({viewport:{width:W,height:H}});
 p.on('pageerror',e=>{console.error('PAGE',e.stack);process.exit(1)});p.on('console',m=>console.log('>',m.text()));
 await p.goto('file://'+D+'/src/stage.html');await p.evaluate(([t,m])=>{T=t;META=m},[T,META]);await p.evaluate(()=>document.fonts.load("900 40px 'Cabinet Grotesk'"));await p.addScriptTag({path:`${D}/src/${shot}.js`});
 await p.evaluate(async()=>{await init();await Promise.all(imgs.map(i=>i.decode().catch(e=>console.log('img',i.src))))});
 const c=await p.context().newCDPSession(p);
 const snap=async t=>{await p.evaluate(t=>{renderAt(t);return new Promise(r=>requestAnimationFrame(()=>r()))},t);return Buffer.from((await c.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true})).data,'base64')};
 const raw=async b=>(await sharp(b).removeAlpha().raw().toBuffer());
 const st=arg('stills');if(st){const o=arg('out',D+'/sheets/'+shot);const ts=st.split(',').map(Number);const w=+arg('w',640),cols=+arg('cols',3);const h=Math.round(w*9/16);const comp=[];await snap(ts[0]);for(let i=0;i<ts.length;i++){const im=await sharp(await snap(ts[i])).resize(w,h).png().toBuffer();comp.push({input:im,left:(i%cols)*(w+4),top:Math.floor(i/cols)*(h+4)})}
  await sharp({create:{width:cols*(w+4),height:Math.ceil(ts.length/cols)*(h+4),channels:3,background:'#f0f'}}).composite(comp).png().toFile(o+'.png');await b.close();return}
 const from=+arg('from',0),to=+arg('to',N),out=arg('out',`${D}/final/${shot}.mp4`);
 const ff=spawn('/usr/bin/ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',`${W}x${H}`,'-r',''+FPS,'-i','-','-an','-c:v','libx264','-threads','2','-preset',has('draft')?'veryfast':'slow','-crf',has('draft')?'20':'14','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const done=new Promise(r=>ff.on('close',r));const acc=new Float32Array(W*H*3);let shots=0;const t0=Date.now();await snap(from/FPS);
 for(let f=from;f<to;f++){const t=f/FPS,sh=T.shutter/FPS;const a=await snap(t);shots++;let buf;
  if(has('draft'))buf=await raw(a);else{const z=await snap(t+sh*.999);shots++;
   if(a.equals(z))buf=await raw(a);else{const A=await raw(a),Z=await raw(z);let d=0;for(let i=0;i<A.length;i+=97)d+=Math.abs(A[i]-Z[i]);d/=A.length/97;const n=d<.25?3:d<1.2?5:d<4?9:d<10?14:20;
    acc.fill(0);const add=R=>{for(let i=0;i<acc.length;i++)acc[i]+=lin[R[i]]};add(A);add(Z);for(let i=1;i<n-1;i++){add(await raw(await snap(t+sh*.999*i/(n-1))));shots++}
    buf=Buffer.allocUnsafe(acc.length);const k=65535/n;for(let i=0;i<acc.length;i++)buf[i]=enc[acc[i]*k|0];}}
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((f-from)%24===23)console.log(shot,f+1,'/',to,shots,'snaps',((Date.now()-t0)/1000).toFixed(0)+'s');}
 ff.stdin.end();await done;await b.close();console.log('done',out)})().catch(e=>{console.error(e);process.exit(1)});
