const $=s=>document.querySelector(s),c=$('canvas'),out=$('#out'),g=c.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false})
function btn(parent,name,fn,on=false){let b=document.createElement('button');b.textContent=name;b.onclick=fn;if(on)b.className='on';parent.append(b);return b}
function message(t){out.textContent=t;btn(out,'Close',()=>out.close());if(!out.open)out.showModal()}
if(!g){message('WebGL 2 unavailable. Try opening the link in Safari.');throw Error('WebGL2')}
const pr=g.createProgram()
function shader(type,code){let sh=g.createShader(type);g.shaderSource(sh,code);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS)){message(g.getShaderInfoLog(sh));throw Error('shader')}g.attachShader(pr,sh)}
shader(g.VERTEX_SHADER,'#version 300 es\nout vec2 tex;void main(){tex=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(tex*2.-1.,0.,1.);}')
shader(g.FRAGMENT_SHADER,D.shader);g.linkProgram(pr)
if(!g.getProgramParameter(pr,g.LINK_STATUS)){message(g.getProgramInfoLog(pr));throw Error('link')}
g.useProgram(pr);const u=k=>g.getUniformLocation(pr,k)
g.bindTexture(g.TEXTURE_2D,g.createTexture())
for(let k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,k===g.TEXTURE_WRAP_S||k===g.TEXTURE_WRAP_T?g.CLAMP_TO_EDGE:g.LINEAR)
function demo(){
 let m=document.createElement('canvas'),w=m.width=1800,h=m.height=1260,x=m.getContext('2d'),seed=14,r=()=>((seed=seed*16807%2147483647)/2147483647)
 let sky=x.createLinearGradient(0,0,0,940);['#292a2c','#717274','#b4b5b6','#e4e4e4'].forEach((v,i)=>sky.addColorStop(i/3,v));x.fillStyle=sky;x.fillRect(0,0,w,h)
 x.fillStyle='#fafafa';x.beginPath();x.arc(1120,485,199,0,7);x.fill()
 for(let j=0;j<7;j++){
 let a=Array(2049).fill(0);for(let n=2048;n>1;n/=2)for(let i=n/2;i<2048;i+=n)a[i]=(a[i-n/2]+a[i+n/2])/2+(r()-.5)*Math.pow(n,.83)
 x.fillStyle=['#aaa','#929292','#757575','#595959','#414141','#2a2a2a','#131313'][j]
 for(let i=0;i<w;i++){let y=475+104*j+a[i]+100*Math.sin(i/430+j*2);x.fillRect(i,y,1,h);if(j>=5&&r()<.32){let t=r()**3*95*(j-4);x.beginPath();x.moveTo(i,y-t);x.lineTo(i-t*.13,y+15);x.lineTo(i+t*.13,y+15);x.fill()}}
 }
 return m
}
const baseLayer=[0,0,0,0,0,0,0,0,0,0,0,0,0,.5,.5,.32,.55,0,0,1],identity=[0,.25,.5,.75,1]
const neutral=[...baseLayer,...baseLayer,...baseLayer,...identity,...identity,...identity,...identity]
let layer=0,channel=0
function switcher(names,key,action){
 const el=document.createElement('div');el.className='strip';panel.append(el)
 names.forEach((v,i)=>btn(el,v,()=>{action(i);ui()},i===key))
}
let showMask=true,savingPhoto=false
function light(){
 switcher(['Global','Mask A','Mask B'],layer,i=>{layer=i;showMask=true})
 const a=s.grade,k=20*layer,m=a[k+12]
 if(layer){
  choices(['Off','Radial','Linear','Luma','Square',...video?[]:['Subject','Background']],m===5&&a[k+18]?6:m,i=>{showMask=true;a[k+12]=Math.min(5,i);a[k+18]=+(i===6)})
  if(!m)return
  btn(panel,showMask?'Hide mask':'Show mask',()=>{showMask=!showMask;ui()})
  if(m===5){
   note('Color selection · best on plain backgrounds. Tap the background to sample it. Adjust exposure to see the result.')
   slider('Tolerance',s.cuts[layer-1],'tol',[.02,.65])
   slider('Softness',s.cuts[layer-1],'soft',[0,12],1)
   slider('Opacity',a,k+19)
   btn(panel,'Auto from edges',()=>change(()=>s.cuts[layer-1].seed=null))
  }else{
  note(m===3?'Target a brightness range.':m===2?'Drag to place the gradient.':'Drag to position · pull a corner to resize.')
  choices(['Normal','Inverted'],a[k+18],i=>a[k+18]=i)
  slider('Opacity',a,k+19)
  slider(m===3?'Target':'Center X',a,k+13)
  if(m!==3)slider('Center Y',a,k+14)
  slider(m===2?'Width':'Radius',a,k+15,[.01,1.5])
  slider('Feather',a,k+16)
  if(m===2)slider('Angle',a,k+17,[-180,180],1)
  }
 }
 ;['Whites','Blacks','Exposure (EV)','Contrast','Shadows','Highlights','Saturation','Temperature','Tint','Highlight red','Highlight green','Highlight blue'].forEach((v,i)=>slider(v,a,k+i,i===2?[-4,4]:[-1,1]))
 btn(panel,'Reset layer',()=>change(()=>a.splice(k,20,...baseLayer)))
}
function curves(){
 switcher(['RGB','Red','Green','Blue'],channel,i=>channel=i)
 const k=60+5*channel,chart=document.createElement('canvas')
 chart.width=660;chart.height=310;chart.style='width:100%;height:155px;position:static;display:block;margin:10px 0;touch-action:none'
 panel.append(chart)
 const pen=chart.getContext('2d')
 function paint(){
  pen.clearRect(0,0,660,310);pen.beginPath()
  for(let i=0;i<5;i++){pen.moveTo(10+160*i,10);pen.lineTo(10+160*i,300);pen.moveTo(10,10+72.5*i);pen.lineTo(650,10+72.5*i)}
  pen.lineWidth=2;pen.strokeStyle='#45434a';pen.stroke();pen.beginPath()
  const color=['#f5f5f5','#ff7569','#84d49a','#73a3fc'][channel]
  for(let i=0;i<5;i++){let x=10+i*160,y=300-290*s.grade[k+i];pen.lineTo(x,y);pen.fillStyle=color;pen.fillRect(x-7,y-7,14,14)}
  pen.strokeStyle=color;pen.lineWidth=4;pen.stroke()
 }
 let n
 function move(e){let b=chart.getBoundingClientRect();s.grade[k+n]=Math.max(0,Math.min(1,Math.round((300-(e.clientY-b.top)*310/b.height)/2.9)/100));paint();sync()}
 chart.onpointerdown=e=>{let b=chart.getBoundingClientRect();n=Math.round(4*(e.clientX-b.left)/b.width);push();chart.setPointerCapture(e.pointerId);move(e)}
 chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))move(e)}
 chart.onlostpointercapture=()=>ui()
 paint()
 btn(panel,'Reset curve',()=>change(()=>s.grade.splice(k,5,...identity)))
 for(let i=0;i<5;i++)slider('Input '+i*25+'%',s.grade,k+i)
 panel.oninput=paint
}
const defaults=()=>({cuts:[0,1].map(()=>({tol:.18,soft:3,seed:null})),box:null,focus:Array(3).fill([.5,.5,0,.65]).flat(),grade:neutral.slice(),p:D.params.slice(),law:0,film:0,mix:.8,field:0,lab:D.labDefaults.slice(),ratio:0,zoom:1,x:.5,y:.5})
let s=defaults(),src=demo(),video=false,playing=false,frame=0,compare=false,page=7,past=[],future=[],raf,origin,overlay=false,recording=false,dirty=true
s.p[0]=.23;s.p[1]=1.7
// Flood the background from the image boundary or a user sample.
const mattes=[1,2].map(unit=>{
 g.activeTexture(g.TEXTURE0+unit)
 g.bindTexture(g.TEXTURE_2D,g.createTexture())
 for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
 g.uniform1i(u(unit===1?'matteA':'matteB'),unit)
 g.activeTexture(g.TEXTURE0)
 return {}
})
function updateMatte(i){
 if(video||s.grade[32+i*20]!==5)return
 const cache=mattes[i],cfg=s.cuts[i],key=JSON.stringify(cfg)
 if(cache.key===key&&cache.src===src)return
 const tex=document.createElement('canvas'),scale=640/Math.max(src.width,src.height)
 const w=tex.width=Math.max(1,Math.round(src.width*scale)),h=tex.height=Math.max(1,Math.round(src.height*scale)),n=w*h
 const ctx=tex.getContext('2d');ctx.drawImage(src,0,0,w,h)
 const image=ctx.getImageData(0,0,w,h),p=image.data,seen=new Uint8Array(n),q=new Int32Array(n)
 let head=0,tail=0
 function near(a,b,t){a*=4;b*=4;return (p[a]-p[b])**2+(p[a+1]-p[b+1])**2+(p[a+2]-p[b+2])**2<t*t}
 function add(j){if(!seen[j]){seen[j]=1;q[tail++]=j}}
 if(cfg.seed)add(Math.min(w-1,Math.floor(cfg.seed[0]*w))+w*Math.min(h-1,Math.floor(cfg.seed[1]*h)))
 else{
  for(let x=0;x<w;x++){add(x);add(n-w+x)}
  for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 }
 const tol=cfg.tol*255
 function visit(j,k){
  if(!seen[k]&&near(j,k,tol)&&(!cfg.seed||near(q[0],k,2*tol)))add(k)
 }
 while(head<tail){
  let j=q[head++]
  if(j%w)visit(j,j-1)
  if(j%w<w-1)visit(j,j+1)
  if(j>=w)visit(j,j-w)
  if(j<n-w)visit(j,j+w)
 }
 for(let j=0;j<n;j++){p[4*j]=seen[j]?0:255;p[4*j+3]=255}
 ctx.putImageData(image,0,0)
 if(cfg.soft){ctx.filter='blur('+cfg.soft+'px)';ctx.drawImage(tex,0,0)}
 g.activeTexture(g.TEXTURE1+i)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tex)
 g.activeTexture(g.TEXTURE0)
 cache.src=src;cache.key=key
}
function cropBox(){
 if(s.box)return s.box
 let w=src.videoWidth||src.width,h=src.videoHeight||src.height,r=[w/h,1,.8,1.5,2/3,16/9,9/16,2.39][s.ratio],a=Math.min(w,h*r)/s.zoom,b=a/r
 return [(1-a/w)*s.x,(1-b/h)*s.y,a/w,b/h]
}
const guides=document.createElement('canvas')
guides.style.cssText='pointer-events:none;position:absolute'
c.after(guides)
function maskShape(){return page===7&&layer?s.grade[20*layer+12]:0}
function frameBox(w,h){
 if(page===4){let [x,y,a,b]=cropBox();return [x*w,y*h,a*w,b*h]}
 let k=20*layer,r=s.grade[k+15]*Math.min(w,h)
 return [s.grade[k+13]*w-r,s.grade[k+14]*h-r,2*r,2*r]
}
function drawGuides(){
 let m=maskShape(),crop=page===4
 guides.hidden=recording||compare||(!crop&&![1,4].includes(m))
 $('#expand').hidden=crop&&!$('main').classList.contains('full')
 if(guides.hidden)return
 let {width:w,height:h}=c.getBoundingClientRect()
 if(!w||!h)return
 guides.width=Math.round(2*w);guides.height=Math.round(2*h)
 guides.style.width=w+'px';guides.style.height=h+'px'
 let pen=guides.getContext('2d'),[x,y,a,b]=frameBox(w,h)
 pen.scale(2,2)
 if(crop){
  pen.fillStyle='#0009';pen.fillRect(0,0,w,h);pen.clearRect(x,y,a,b)
  pen.strokeStyle='#ffffff88'
  for(let f of [1/3,2/3]){pen.beginPath();pen.moveTo(x+a*f,y);pen.lineTo(x+a*f,y+b);pen.moveTo(x,y+b*f);pen.lineTo(x+a,y+b*f);pen.stroke()}
 }
 pen.beginPath()
 if(m===1)pen.arc(x+a/2,y+b/2,a/2,0,Math.PI*2);else pen.rect(x,y,a,b)

 pen.lineWidth=1;pen.strokeStyle=crop?'#fff':'#ffffff99';pen.stroke()
 pen.fillStyle='#fff'
 for(let i of [x,x+a])for(let j of [y,y+b]){pen.beginPath();pen.arc(i,j,6,0,Math.PI*2);pen.fill()}
}
new ResizeObserver(drawGuides).observe(c)
function render(limit=recording?1920:1440){
 let w=src.videoWidth||src.width,h=src.videoHeight||src.height,box=page===4&&!recording?[0,0,1,1]:cropBox()
 let a=w*box[2],b=h*box[3],f=Math.min(1,limit/Math.max(a,b))
 let W=Math.max(2,Math.round(a*f)),H=Math.max(2,Math.round(b*f))
 if(recording){W+=W%2;H+=H%2}
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 if(dirty||video){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);dirty=false}
 updateMatte(0);updateMatte(1)
 g.viewport(0,0,W,H);g.uniform2f(u('sz'),W,H);g.uniform4f(u('crop'),...box)
 let profile=D.profiles[s.film].map((v,i)=>D.profiles[0][i]*(1-s.mix)+v*s.mix)
 g.uniform1fv(u('p[0]'),[...s.p,frame,s.law,+overlay,...profile,0,0,0,0,s.field,...s.lab,...s.grade,(showMask&&!savingPhoto&&!recording&&maskShape()?1+layer:+s.grade.some((x,i)=>x!==neutral[i])),...s.focus]);g.uniform1i(u('compare'),+compare);g.drawArrays(g.TRIANGLES,0,3);drawGuides()
}
function stop(){playing=false;cancelAnimationFrame(raf);if(video)src.pause();$('#play').textContent=video?'▷ Play':'▷ Animate'}
function loop(t){if(!playing)return;frame=Math.floor((video?src.currentTime:(t-origin)/1000)*24);if(video)$('#seek').value=src.currentTime;render();raf=requestAnimationFrame(loop)}
async function start(){if(video)await src.play();playing=true;origin=performance.now()-frame*1000/24;$('#play').textContent='Ⅱ Pause';raf=requestAnimationFrame(loop)}
$('#play').onclick=()=>playing?stop():start().catch(()=>message('Cannot play this video'))
$('#seek').oninput=e=>{stop();src.currentTime=+e.target.value}
$('#openFile').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 let file=e.target.files[0];if(!file)return;e.target.value='';stop()
 let url=URL.createObjectURL(file),v=file.type.startsWith('video/'),m=document.createElement(v?'video':'img')
 try{
 m.playsInline=true;m.muted=true;m.loop=true
 await new Promise((ok,no)=>{m[v?'onloadeddata':'onload']=ok;m.onerror=no;m.src=url})
 let w=m.videoWidth||m.naturalWidth,h=m.videoHeight||m.naturalHeight
 if(!w||!h||Math.max(w,h)>g.getParameter(g.MAX_TEXTURE_SIZE))throw Error()
 if(src.src)URL.revokeObjectURL(src.src)
 src=m;video=v;dirty=true;frame=0;s=defaults();past=[];future=[];compare=false;stop()
 $('#tag').textContent=w+' × '+h;$('#seek').hidden=!v
 if(v){$('#seek').max=m.duration;$('#seek').value=0;m.onseeked=()=>{if(!playing&&src===m){frame=Math.floor(m.currentTime*24);render()}}}
 ui()
 }catch{URL.revokeObjectURL(url);message('File too large or unsupported. Try JPEG or MP4.')}
}
const panel=$('#panel'),tabs=['Lab','Grain','Glitch','Motion','Crop','Film','Look','Light','Curves']
function sync(){ $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;$('#before').classList.toggle('on',compare);render()}
function push(){past.push(structuredClone(s));if(past.length>80)past.shift();future=[];compare=false}
function change(fn){push();fn();ui()}
$('#undo').onclick=()=>{future.push(s);s=past.pop();compare=false;ui()}
$('#redo').onclick=()=>{past.push(s);s=future.pop();compare=false;ui()}
$('#before').onclick=()=>{compare=!compare;sync()}
$('#expand').onclick=e=>{let full=$('main').classList.toggle('full');e.target.textContent=full?'×':'⛶';render(full?3000:1440)}
function choices(list,index,fn){
 let box=document.createElement('div');box.className='strip';panel.append(box)
 list.forEach((v,i)=>btn(box,v,()=>change(()=>fn(i)),i===index))
 let sel=box.querySelector('.on');if(sel)box.scrollLeft=sel.offsetLeft-box.offsetLeft-30
}
function note(txt){let p=document.createElement('p');p.textContent=txt;panel.append(p)}
function slider(name,obj,key,[min,max]=[0,1],step=.01){
 let l=document.createElement('label'),n=document.createElement('input'),r=document.createElement('input')
 l.textContent=name;n.type='number';r.type='range';l.append(n);panel.append(l,r)
 for(let el of [n,r]){Object.assign(el,{min,max,step,value:obj[key]});el.setAttribute('aria-label',name)}
 let moved=false
 r.oninput=()=>{if(!moved)push();moved=true;n.value=obj[key]=+r.value;sync()};r.onchange=()=>moved=false
 n.onchange=()=>{push();r.value=n.value;n.value=obj[key]=+r.value;sync()}
}
function field(i){s.field=i;s.lab=D.labDefaults.slice();s.lab[1]=[38,83,46,52,18,12,16,85,5,120][i];s.lab[2]=[0,1.1,.18,.08,.38,0,.19,.54,0,.15][i]}
// IDs stay aligned with the native renderer and previously saved looks.
const brands={
 Kodak:[7,1,8,2,9,10,11,12,13],
 Fujifilm:[4,14,15,16,17],
 Canon:[21,22,23,24,25,26,27],
 Ilford:[5,18,19],
 CineStill:[3],Polaroid:[20],Ricoh:[6]
}
function filmPicker(){
 const select=document.createElement('select')
 select.setAttribute('aria-label','Film profile')
 select.add(new Option(D.films[0],0))
 for(const [name,ids] of Object.entries(brands)){
  const group=document.createElement('optgroup')
  group.label='Inspired by '+name
  for(const id of ids)group.append(new Option(D.films[id],id))
  select.append(group)
 }
 select.value=s.film
 select.onchange=()=>change(()=>s.film=Number(select.value))
 panel.append(select)
 if(s.film){
  const [name,ids]=Object.entries(brands).find(([,ids])=>ids.includes(s.film))
  choices(ids.map(id=>D.films[id].replace(/^(Kodak|Fuji|Canon|Ilford) /,'')),ids.indexOf(s.film),i=>s.film=ids[i])
  select.selectedOptions[0].textContent='GL · '+D.films[s.film].replace(/^(Kodak|Fuji|Canon|Ilford|Polaroid) /,'')
 }
}
function ui(){
 panel.replaceChildren();$('nav').replaceChildren()
 panel.oninput=null
 if(page===7)light()
 if(page===8)curves()
 ;[7,8,0,1,2,3,4,5,6].forEach(i=>btn($('nav'),tabs[i],()=>{page=i;showMask=true;compare=false;panel.scrollTop=0;ui()},page===i))
 if(page===1||page===2||(!page&&s.field)){
  let k=page?(page-1)*4:8
  note('Drag on image · Radius 0 = full frame')
  slider('Radius',s.focus,k+2,[0,2]);slider('Feather',s.focus,k+3)
  if(page){slider('Center X',s.focus,k);slider('Center Y',s.focus,k+1)}
 }
 if(page===0){choices(D.fields,s.field,field);note(D.fieldHints[s.field]);if(s.field)D.labNames.forEach((v,i)=>slider(v,s.lab,i,D.labRanges[i],i===5?1:.01))}
 if(page===1||page===2){choices(D.presets,-1,i=>{s.p=Object.assign(D.params.slice(),D.changes[i]);s.law=[0,3,0,1,2,1][i]});if(page===1)choices(D.laws,s.law,i=>s.law=i)}
 if(page>=1&&page<=3)for(let i=[0,0,15,27][page];i<[0,15,27,32][page];i++)slider(D.names[i],s.p,i,D.ranges[i],[22,28,29].includes(i)?1:.01)
 if(page===4){
  note('Drag edges or corners to crop freely. Drag inside to move.')
  choices(D.ratios,s.box?-1:s.ratio,i=>Object.assign(s,{box:null,ratio:i,zoom:1,x:.5,y:.5}))
  btn(panel,'Reset crop',()=>change(()=>Object.assign(s,{box:null,zoom:1,x:.5,y:.5,ratio:0})))
  btn(panel,'Apply crop',()=>{page=7;layer=0;ui()},true)
 }
 if(page===5){filmPicker();slider('Intensity',s,'mix');note('GlitchLab is an independent creative photography project. All film simulations are artistic interpretations. All trademarks belong to their respective owners. No affiliation or endorsement is implied.')}
 if(page===6){
 btn(panel,'Save look',()=>{localStorage.rxlook=JSON.stringify(s);message('Look saved in this browser.')})
 btn(panel,'Load look',()=>change(()=>{let {x,y,zoom,ratio,box}=s;s={...defaults(),...JSON.parse(localStorage.rxlook),x,y,zoom,ratio,box};if(video)for(let k of [32,52])if(s.grade[k]===5)s.grade[k]=0})).disabled=!localStorage.rxlook
 note('Privacy · GlitchLab processes files on your device. Save look stores your settings in this browser. GitHub Pages logs IP addresses for security.')
 let link=document.createElement('a');link.href='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';link.textContent='GitHub privacy';link.target='_blank';link.rel='noopener noreferrer';panel.append(link)
 btn(panel,'Reset all',()=>change(()=>{s=defaults();frame=0}))
 note('Photos and videos stay on your device. To install GlitchLab on iPhone, open Safari and choose Share → Add to Home Screen.')
 }
 sync()
}
$('#dice').onclick=()=>change(()=>{page=0;field(1+Math.floor(Math.random()*9));s.p[28]=Math.floor(Math.random()*9999);s.p[0]=.05+Math.random()*.23;s.p[15]=Math.random()*12-6;s.p[25]=s.p[27]=0;s.lab[3]=Math.random()*1.8-.9;s.lab[8]=Math.random()*360-180})
let dragBox
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
function point(e){
 const b=c.getBoundingClientRect(),w=b.width,h=b.height,X=e.clientX-b.left,Y=e.clientY-b.top
 const {x,y,a,d,left,right,top,bottom}=dragBox,dx=X-dragBox.X,dy=Y-dragBox.Y
 if(page===4){
  if(!dx&&!dy)return
  let l=x,r=x+a,t=y,u=y+d
  if(left||right||top||bottom){
   if(left)l=clamp(x+dx,0,r-w*.06)
   if(right)r=clamp(r+dx,x+w*.06,w)
   if(top)t=clamp(y+dy,0,u-h*.06)
   if(bottom)u=clamp(u+dy,y+h*.06,h)
  }else{l=clamp(x+dx,0,w-a);t=clamp(y+dy,0,h-d);r=l+a;u=t+d}
  s.box=[l/w,t/h,(r-l)/w,(u-t)/h]
 }else if(page===7){
  let k=20*layer
  if(maskShape()!==2&&(left||right)&&(top||bottom))s.grade[k+15]=clamp(Math.max(Math.abs(X-x-a/2),Math.abs(Y-y-d/2))/Math.min(w,h),.03,1.5)
  else{s.grade[k+13]=clamp(X/w);s.grade[k+14]=clamp(Y/h)}
 }else if(page){let k=(page-1)*4;s.focus[k+2] ||= .5;s.focus[k]=clamp(X/w);s.focus[k+1]=clamp(Y/h)}
 else{s.lab[6]=clamp(X/w);s.lab[7]=clamp(Y/h)}
 sync()
}
c.onpointerdown=e=>{
 if(e.isPrimary&&e.button===0&&maskShape()===5){
  const b=c.getBoundingClientRect(),[x,y,w,h]=cropBox()
  change(()=>s.cuts[layer-1].seed=[x+w*clamp((e.clientX-b.left)/b.width),y+h*clamp((e.clientY-b.top)/b.height)])
  return
 }
 if(!e.isPrimary||e.button!==0||!(page===4||(!page&&s.field)||page===1||page===2||[1,2,4].includes(maskShape())))return
 let b=c.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top,[x,y,a,d]=frameBox(b.width,b.height),r=e.pointerType==='mouse'?12:24
 dragBox={x,y,a,d,X,Y,left:Math.abs(X-x)<Math.min(a/2,r),right:Math.abs(X-x-a)<Math.min(a/2,r),top:Math.abs(Y-y)<Math.min(d/2,r),bottom:Math.abs(Y-y-d)<Math.min(d/2,r)}
 push();c.setPointerCapture(e.pointerId);point(e)
}
c.onpointermove=e=>{if(dragBox&&c.hasPointerCapture(e.pointerId))point(e)}
c.onlostpointercapture=()=>{dragBox=null;ui()}
function ready(blob,ext){
 if(!blob?.size)return message('Export failed. Try a smaller file.')
 const file=new File([blob],'GlitchLab.'+ext,{type:blob.type}),url=URL.createObjectURL(blob)
 out.replaceChildren();let a=document.createElement('a');a.download=file.name;a.href=url;a.textContent='Download '+ext.toUpperCase();out.append(a)
 if(navigator.canShare?.({files:[file]}))btn(out,'Share',()=>navigator.share({files:[file]}).catch(()=>{}),true)
 btn(out,'Close',()=>out.close());out.onclose=()=>setTimeout(()=>URL.revokeObjectURL(url),30000)
}
let exact=false,pxW="",pxH=""
function dimensions(){
 const group=document.createElement('div')
 group.style='padding:10px 0;font-size:14px'
 group.innerHTML='<label><input type="checkbox"> Exact photo size</label><div><input aria-label="Width" type="number" min="1" max="6500" style="width:82px"> × <input aria-label="Height" type="number" min="1" max="6500" style="width:82px"> px<p>Center crop to fit · no stretching.</p></div>'
 const [check,w,h]=group.querySelectorAll('input'),fields=group.querySelector('div')
 check.checked=exact;fields.hidden=!exact;w.value=pxW;h.value=pxH
 check.onchange=()=>{exact=check.checked;fields.hidden=!exact}
 w.oninput=()=>pxW=+w.value;h.oninput=()=>pxH=+h.value
 for(const n of [512,1080,2048])btn(fields,n+'²',()=>{w.value=h.value=pxW=pxH=n})
 out.append(group)
}
function still(type){
 if(exact&&(![pxW,pxH].every(n=>Number.isInteger(n)&&n>0&&n<=6500)||pxW*pxH>15000000)){message('Choose 1–6500 px per side, up to 15 MP.');return}
 savingPhoto=true
 try{render(Math.min(6500,Math.sqrt(15000000*Math.max(c.width/c.height,c.height/c.width))));if(c.width*c.height>15500000)render(3800)
 let target=c
 if(exact){
  target=document.createElement('canvas');target.width=pxW;target.height=pxH
  let ctx=target.getContext('2d'),z=Math.max(pxW/c.width,pxH/c.height)
  ctx.imageSmoothingQuality='high';ctx.drawImage(c,(pxW-c.width*z)/2,(pxH-c.height*z)/2,c.width*z,c.height*z)
 }
 target.toBlob(blob=>blob?ready(blob,type):message('Unable to export image.'),'image/'+type,.97)}finally{savingPhoto=false;render()}
}
async function movie(gray){
 let rec,stream,timer,chunks=[]
 function reset(){clearTimeout(timer);stop();stream?.getTracks().forEach(t=>t.stop());recording=overlay=false;if(video)src.loop=true;render();out.oncancel=null}
 try{
 let mimeType=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mimeType)throw Error()
 if(video){src.loop=false;src.currentTime=0}
 frame=0;recording=true;overlay=gray;render();stream=c.captureStream(24)
 rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:13000000})
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=()=>{reset();ready(new Blob(chunks,{type:mimeType}),mimeType.split('/')[1])}
 out.textContent='Recording… ';let finish=()=>{if(rec.state==='recording')rec.stop()}
 btn(out,'Finish',finish);out.oncancel=e=>{e.preventDefault();finish()}
 await start();rec.start();timer=setTimeout(finish,video?src.duration*1000:5000)
 }catch{reset();message('Recording unavailable in this browser. You can save a still frame.')}
}
$('#save').onclick=()=>{
 stop();compare=false;if(page===4){page=7;layer=0;ui()}sync();out.replaceChildren();out.showModal()
 dimensions()
 btn(out,'JPEG',()=>still('jpeg'),true);btn(out,'PNG',()=>still('png'))
 let p=document.createElement('p');p.textContent='Photos up to 15 MP. Videos record in real time without audio, up to 1920 px on the long side. Keep this page open.';out.append(p)
 if(window.MediaRecorder&&c.captureStream){btn(out,video?'Video':'Animate 5 s',()=>movie(false));btn(out,'Gray overlay',()=>movie(true))}
 btn(out,'Close',()=>out.close())
}
ui()
