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
 let sky=x.createLinearGradient(0,0,0,940);['#454265','#b77387','#ffb695','#ffe0bc'].forEach((v,i)=>sky.addColorStop(i/3,v));x.fillStyle=sky;x.fillRect(0,0,w,h)
 x.fillStyle='#ffefc5';x.beginPath();x.arc(1120,485,199,0,7);x.fill()
 for(let j=0;j<7;j++){
 let a=Array(2049).fill(0);for(let n=2048;n>1;n/=2)for(let i=n/2;i<2048;i+=n)a[i]=(a[i-n/2]+a[i+n/2])/2+(r()-.5)*Math.pow(n,.83)
 x.fillStyle=['#dc8e83','#c77679','#985771','#704562','#503653','#302640','#171729'][j]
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
function light(){
 switcher(['Global','Mask A','Mask B'],layer,i=>layer=i)
 const a=s.grade,k=20*layer,m=a[k+12]
 if(layer){
  choices(['Off','Radial','Linear','Luma'],m,i=>a[k+12]=i)
  if(!m)return
  note(m===3?'Target a brightness range.':'Drag on the image to position this mask.')
  choices(['Normal','Inverted'],a[k+18],i=>a[k+18]=i)
  slider('Opacity',a,k+19)
  slider(m===3?'Target':'Center X',a,k+13)
  if(m!==3)slider('Center Y',a,k+14)
  slider(m===2?'Width':'Radius',a,k+15,[.01,1.5])
  slider('Feather',a,k+16)
  if(m===2)slider('Angle',a,k+17,[-180,180],1)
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
  const color=['#efb6c8','#ff7569','#84d49a','#73a3fc'][channel]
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
const defaults=()=>({focus:Array(3).fill([.5,.5,0,.65]).flat(),grade:neutral.slice(),p:D.params.slice(),law:0,film:0,mix:.8,field:0,lab:D.labDefaults.slice(),ratio:0,zoom:1,x:.5,y:.5})
let s=defaults(),src=demo(),video=false,playing=false,frame=0,compare=false,page=7,past=[],future=[],raf,origin,overlay=false,recording=false,dirty=true
s.p[0]=.23;s.p[1]=1.7
function render(limit=recording?1920:1440){
 let w=src.videoWidth||src.width,h=src.videoHeight||src.height,r=[w/h,1,.8,1.5,2/3,16/9,9/16,2.39][s.ratio],a=Math.min(w,h*r)/s.zoom,b=a/r,f=Math.min(1,limit/Math.max(a,b))
 let W=Math.max(2,Math.round(a*f)),H=Math.max(2,Math.round(b*f))
 if(recording){W+=W%2;H+=H%2}
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 if(dirty||video){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);dirty=false}
 g.viewport(0,0,W,H);g.uniform2f(u('sz'),W,H);g.uniform4f(u('crop'),(1-a/w)*s.x,(1-b/h)*s.y,a/w,b/h)
 let profile=D.profiles[s.film].map((v,i)=>D.profiles[0][i]*(1-s.mix)+v*s.mix)
 g.uniform1fv(u('p[0]'),[...s.p,frame,s.law,+overlay,...profile,0,0,0,0,s.field,...s.lab,...s.grade,+s.grade.some((x,i)=>x!==neutral[i]),...s.focus]);g.uniform1i(u('compare'),+compare);g.drawArrays(g.TRIANGLES,0,3)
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
  select.selectedOptions[0].textContent='RX · '+D.films[s.film].replace(/^(Kodak|Fuji|Canon|Ilford|Polaroid) /,'')
 }
}
function ui(){
 panel.replaceChildren();$('nav').replaceChildren()
 panel.oninput=null
 if(page===7)light()
 if(page===8)curves()
 ;[7,8,0,1,2,3,4,5,6].forEach(i=>btn($('nav'),tabs[i],()=>{page=i;compare=false;panel.scrollTop=0;ui()},page===i))
 if(page===1||page===2||(!page&&s.field)){
  let k=page?(page-1)*4:8
  note('Drag on image · Radius 0 = full frame')
  slider('Radius',s.focus,k+2,[0,2]);slider('Feather',s.focus,k+3)
  if(page){slider('Center X',s.focus,k);slider('Center Y',s.focus,k+1)}
 }
 if(page===0){choices(D.fields,s.field,field);note(D.fieldHints[s.field]);if(s.field)D.labNames.forEach((v,i)=>slider(v,s.lab,i,D.labRanges[i],i===5?1:.01))}
 if(page===1||page===2){choices(D.presets,-1,i=>{s.p=Object.assign(D.params.slice(),D.changes[i]);s.law=[0,3,0,1,2,1][i]});if(page===1)choices(D.laws,s.law,i=>s.law=i)}
 if(page>=1&&page<=3)for(let i=[0,0,15,27][page];i<[0,15,27,32][page];i++)slider(D.names[i],s.p,i,D.ranges[i],[22,28,29].includes(i)?1:.01)
 if(page===4){choices(D.ratios,s.ratio,i=>s.ratio=i);slider('Zoom',s,'zoom',[1,6]);slider('Position X',s,'x');slider('Position Y',s,'y');btn(panel,'Reset crop',()=>change(()=>Object.assign(s,{zoom:1,x:.5,y:.5,ratio:0})))}
 if(page===5){filmPicker();slider('Intensity',s,'mix');note('RX Link is an independent creative photography project. All film simulations are artistic interpretations. All trademarks belong to their respective owners. No affiliation or endorsement is implied.')}
 if(page===6){
 btn(panel,'Save look',()=>{localStorage.rxlook=JSON.stringify(s);message('Look saved in this browser.')})
 btn(panel,'Load look',()=>change(()=>{let {x,y,zoom,ratio}=s;s={...defaults(),...JSON.parse(localStorage.rxlook),x,y,zoom,ratio}})).disabled=!localStorage.rxlook
 note('Privacy · RX Link processes files on your device. Save look stores your settings in this browser. GitHub Pages logs IP addresses for security.')
 let link=document.createElement('a');link.href='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';link.textContent='GitHub privacy';link.target='_blank';link.rel='noopener noreferrer';panel.append(link)
 btn(panel,'Reset all',()=>change(()=>{s=defaults();frame=0}))
 note('Photos and videos stay on your device. To install RX Link on iPhone, open Safari and choose Share → Add to Home Screen.')
 }
 sync()
}
$('#dice').onclick=()=>change(()=>{page=0;field(1+Math.floor(Math.random()*9));s.p[28]=Math.floor(Math.random()*9999);s.p[0]=.05+Math.random()*.23;s.p[15]=Math.random()*12-6;s.p[25]=s.p[27]=0;s.lab[3]=Math.random()*1.8-.9;s.lab[8]=Math.random()*360-180})
function point(e){let b=c.getBoundingClientRect()
 if(page===1||page===2){let k=(page-1)*4;s.focus[k+2] ||= .5;s.focus[k]=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));s.focus[k+1]=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));sync();return}
 if(page===7){s.grade[20*layer+13]=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));s.grade[20*layer+14]=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));sync();return}
 s.lab[6]=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));s.lab[7]=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));sync()}
c.onpointerdown=e=>{if((!page&&s.field)||page===1||page===2||(page===7&&layer&&[1,2].includes(s.grade[20*layer+12]))){push();c.setPointerCapture(e.pointerId);point(e)}}
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))point(e)}
c.onlostpointercapture=()=>ui()
function ready(blob,ext){
 if(!blob?.size)return message('Export failed. Try a smaller file.')
 const file=new File([blob],'RX-Link.'+ext,{type:blob.type}),url=URL.createObjectURL(blob)
 out.replaceChildren();let a=document.createElement('a');a.download=file.name;a.href=url;a.textContent='Download '+ext.toUpperCase();out.append(a)
 if(navigator.canShare?.({files:[file]}))btn(out,'Share',()=>navigator.share({files:[file]}).catch(()=>{}),true)
 btn(out,'Close',()=>out.close());out.onclose=()=>setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function still(type){
 try{render(Math.min(6500,Math.sqrt(15000000*Math.max(c.width/c.height,c.height/c.width))));if(c.width*c.height>15500000)render(3800)
 c.toBlob(blob=>ready(blob,type),'image/'+type,.97)}finally{render()}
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
 stop();compare=false;sync();out.replaceChildren();out.showModal()
 btn(out,'JPEG',()=>still('jpeg'),true);btn(out,'PNG',()=>still('png'))
 let p=document.createElement('p');p.textContent='Photos up to 15 MP. Videos record in real time without audio, up to 1920 px on the long side. Keep this page open.';out.append(p)
 if(window.MediaRecorder&&c.captureStream){btn(out,video?'Video':'Animate 5 s',()=>movie(false));btn(out,'Gray overlay',()=>movie(true))}
 btn(out,'Close',()=>out.close())
}
ui()
