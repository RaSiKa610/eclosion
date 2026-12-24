const drawing=new Image(),museum=new Image()
drawing.src="media/sketch.webp"
museum.src="media/manuscript.png"
const screenCanvas=document.querySelector('canvas'),view=screenCanvas.getContext('2d',{alpha:false}),button=document.querySelector('button')
const W=1672,H=941,end=11.6
const ease=(a,b,t)=>{const p=Math.min(1,Math.max(0,(t-a)/(b-a)));return p*p*(3-2*p)}
function layer(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
const wash=layer(558,314),pixels=wash.createImageData(558,314),front=layer(W,H),ink=layer(W,H)
// Register the opening sketch and the original interactive model to the printed elevation.
const sketch={x:39,y:-66,sx:797/836,sy:.962}
const model={x:267,y:86,sx:569/768,sy:729/990}
function applyRegistration(r){view.translate(r.x,r.y);view.scale(r.sx,r.sy)}
const times=new Float32Array(558*314), widths=new Float32Array(times.length)
const spots=[[880,509],[843,472],[830,438],[793,431],[779,467],[739,503],[743,585],[936,501],[927,452],[915,578]]
const lamps=[[352,560],[635,560],[1034,556],[1320,556],[577,374],[1165,373],[356,735],[625,731],[1043,734],[1319,733]]
function build(){
 ink.drawImage(drawing,0,0,W,H)
 for(let j=0,i=0;j<314;j++)for(let k=0;k<558;k++,i++){
  const x=(k*3-sketch.x)/sketch.sx,y=(j*3-sketch.y)/sketch.sy,d=Math.abs(x-836)
  const noise=.135*Math.sin(x*.033+y*.012)*Math.sin(y*.047)+.055*Math.sin(x*.09-y*.082)+.033*Math.cos(y*.19+x*.24)
  const core=2.36+Math.hypot((x-880)*1.06,(y-509)*.86)*.0085
  const rooms=4.85+Math.max(0,d-160)*.008+Math.abs(y-573)*.0048+.18*Math.sin(y*.011)
  const blend=ease(112,207,d)
  let delay=core*(1-blend)+rooms*blend
  const stone=Math.max(1-ease(266,395,y),ease(762,875,y))
  delay+=(7.15+Math.abs(y-562)*.0035+d*.002-delay)*stone
  times[i]=Math.min(9.95,delay+noise)
  widths[i]=.61+stone*.47+.08*blend
  pixels.data[i*4]=pixels.data[i*4+1]=pixels.data[i*4+2]=255
 }
}
function glow(x,y,r,opacity){
 if(opacity<=0)return
 const grad=view.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'rgba(255,252,204,'+opacity+')');grad.addColorStop(.23,'rgba(255,204,99,'+opacity*.65+')');grad.addColorStop(1,'rgba(255,191,73,0)')
 view.fillStyle=grad;view.fillRect(x-r,y-r,r*2,r*2)
}
function paperEdge(ctx){
 ctx.save();ctx.globalCompositeOperation="destination-in"
 for(const dir of [0,1]){
  const g=ctx.createLinearGradient(0,0,dir?0:W,dir?H:0)
  for(const [p,c] of [[0,0],[dir?.015:.055,1],[dir?.98:.945,1],[1,0]])g.addColorStop(p,'rgba(0,0,0,'+c+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 }
 ctx.restore()
}
// On portrait screens the side studies move into the unused spaces above and below.
function marginStudy(x,y,w,h,cx,cy,height){
 const stamp=layer(w,h)
 stamp.drawImage(museum,x,y,w,h,0,0,w,h)
 stamp.globalCompositeOperation='destination-in'
 for(const horizontal of [true,false]){
  const mask=stamp.createLinearGradient(0,0,horizontal?w:0,horizontal?0:h)
  for(const [p,c] of [[0,'transparent'],[.14,'black'],[.86,'black'],[1,'transparent']])mask.addColorStop(p,c)
  stamp.fillStyle=mask;stamp.fillRect(0,0,w,h)
 }
 const width=height*w/h
 sheet.drawImage(stamp.canvas,cx-width/2,cy-height/2,width,height)
}
// On other aspect ratios, blend the margins into one continuous sheet.
const sheet=layer(1,1), plateArt=layer(W,H)
let marginAxis=''
function prepareSheet(cw,ch){
 const axis=cw/ch>W/H?'x':'y'
 if(marginAxis===axis&&sheet.canvas.width===cw&&sheet.canvas.height===ch)return
 marginAxis=axis
 sheet.canvas.width=cw;sheet.canvas.height=ch
 const wash=sheet.createRadialGradient(cw/2,ch/2,0,cw/2,ch/2,Math.hypot(cw,ch)/2)
 wash.addColorStop(0,'#fff4e0');wash.addColorStop(.68,'#fae6cd');wash.addColorStop(1,'#ebc89e')
 sheet.fillStyle=wash;sheet.fillRect(0,0,cw,ch)
 // Layer fine fibres and broad changes in tone, generated once per size.
 let seed=179
 for(const [size,opacity] of [[42,.09],[11,.09],[2,.115],[1,.105]]){
  const w=Math.ceil(cw/size),h=Math.ceil(ch/size),grain=layer(w,h)
  const pixels=grain.createImageData(w,h),values=new Uint32Array(pixels.data.buffer)
  for(let i=0;i<values.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   values[i]=(seed&0xff000000)|0x0033567c
  }
  grain.putImageData(pixels,0,0)
  sheet.globalAlpha=opacity;sheet.globalCompositeOperation='soft-light'
  sheet.drawImage(grain.canvas,0,0,cw,ch)
 }
 if(cw/ch<.83){
  const gap=(ch-cw*H/1140)/2
  const size=Math.min(cw*.46,gap*.8)
  sheet.globalCompositeOperation='source-over';sheet.globalAlpha=.85
  marginStudy(16,226,270,377,cw*.24,gap*.48,size)
  marginStudy(1390,136,280,350,cw*.77,gap*.48,size)
  const lower=Math.min(size*.72,gap*.48)
  sheet.globalAlpha=.72
  marginStudy(25,566,246,205,cw*.23,ch-gap*.48,lower*.79)
  marginStudy(1395,460,265,302,cw*.77,ch-gap*.48,lower)
 }
 plateArt.clearRect(0,0,W,H);plateArt.drawImage(museum,0,0,W,H)
 const edge=plateArt.createLinearGradient(0,0,axis==='x'?W:0,axis==='y'?H:0)
 const depth=axis==='y'?.08:.018
 for(const [offset,alpha] of [[0,0],[depth,1],[1-depth,1],[1,0]])edge.addColorStop(offset,'rgba(0,0,0,'+alpha+')')
 plateArt.save();plateArt.globalCompositeOperation='destination-in'
 plateArt.fillStyle=edge;plateArt.fillRect(0,0,W,H);plateArt.restore()
}
function paint(t){
 const cw=screenCanvas.width,ch=screenCanvas.height
 const move=ease(6.2,end,t),paper=ease(8.3,end,t)
 const start=Math.min(cw/(cw/ch<1.25?1195:1290),ch/1018)/sketch.sy
 const fit=Math.min(cw/(1140+(W-1140)*ease(.83,1.38,cw/ch)),ch/H)
 const scale=start+(fit-start)*move
 const centerY=(470*sketch.sy+sketch.y)*(1-move)+H*.5*move
 view.setTransform(scale,0,0,scale,cw*.5-W*.5*scale,ch*.5-centerY*scale)
 view.fillStyle='#fbf1e3';view.fillRect(-10000,-10000,20000,20000)
 const extended=Math.abs(cw/ch-W/H)>.006
 if(extended&&t>1.72)prepareSheet(cw,ch)
 const scene=extended?plateArt.canvas:museum
 if(extended&&paper>0){
  view.save();view.resetTransform();view.globalAlpha=paper
  view.drawImage(sheet.canvas,0,0);view.restore()
 }
 if(t>=end){
  view.drawImage(scene,0,0,W,H)
  return
 }
 view.save()
 applyRegistration(sketch)
 view.globalAlpha=1-paper
 view.drawImage(ink.canvas,0,130,W,H-130,0,130,W,H-130)
 view.globalAlpha=1-ease(5.9,7.8,t)
 view.drawImage(ink.canvas,0,0,W,130,0,0,W,130)
 view.restore()
 if(t>1.72){
  const data=pixels.data
  for(let i=0;i<times.length;i++){
   const v=(t-times[i])/widths[i]
   data[i*4+3]=v>=1?255:v<=-1?0:255*(.5+v*(.75-.25*v*v))
  }
  wash.putImageData(pixels,0,0)
  front.clearRect(0,0,W,H)
  front.drawImage(scene,0,0,W,H)
  front.globalCompositeOperation='destination-in'
  front.drawImage(wash.canvas,0,0,W,H)
  front.globalCompositeOperation='source-over'

  view.drawImage(front.canvas,0,0)
 }
 view.save()
 applyRegistration(sketch)
 view.globalCompositeOperation='screen'
 for(let i=0;i<spots.length;i++){
  const [x,y]=spots[i],a=1.8+i*.17
  const v=ease(a-0.53,a+.12,t)*(1-ease(a+.14,a+1.64,t))
  glow(x,y,i?28:62,v*.76);glow(x,y,7,v*.98)
 }
 lamps.forEach(([x,y],i)=>{
  const a=6.25+(i<4?0:i<6?1.34:1.85)
  glow(x,y,42,.44*ease(a,a+1.2,t)*(1-.7*ease(a+1.3,a+3,t)))
 })
 view.restore()
}
const halls=[
 ['The Study','About me',128,234,395,198,1.3],
 ['The Atelier','Software engineering',1011,234,395,198,5.4],
 ['The Library','Education & skills',128,466,395,176,13.6],
 ['The Observatory','Machine learning',1011,466,395,176,9.5],
 ['The Music Salon','Beyond code',128,672,395,200,21.8],
 ['The Laboratory','Research & experiments',1011,672,395,200,17.7]
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const still=layer(1,1), whisper=document.querySelector('.whisper'),caption=document.querySelector('.caption'),areas=document.querySelector('.areas')
let age=0,active=-1,pinned=-1,pointed=-1,focusId=-1,seen=false,fxFrame=0,fxLast=0,clock=0,live=false
const reacts=halls.map(()=>-50),strength=halls.map(()=>0)
const matrix=()=>view.getTransform()
const compass='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="10" fill="#382718" fill-opacity=".51" stroke="#ffe3a1"/><path d="M16 1L19 13L30 16L19 19L16 31L13 19L2 16L13 13Z" fill="#ffe4a0" stroke="#674021" stroke-width=".8"/><path d="M16 3V16H18.5L16 28V16H13.5Z" fill="#a6712d"/><circle cx="16" cy="16" r="2" fill="#fff9ed" stroke="#77441e"/></svg>'
areas.style.setProperty('--needle','url("data:image/svg+xml,'+encodeURIComponent(compass)+'") 16 16, pointer')
const tiles=halls.map(([name,topic],i)=>{
 const b=document.createElement('button')
 b.type='button';b.setAttribute('aria-label',name+' — '+topic);b.setAttribute('aria-haspopup','dialog')
 b.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&pointed!==i){pointed=i;choose(i)}})
 b.addEventListener('pointerleave',()=>{if(pointed===i){pointed=-1;choose(focusId<0?pinned:focusId)}})
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){focusId=i;choose(i)}})
 b.addEventListener('blur',()=>{focusId=-1;choose(pointed<0?pinned:pointed)})
 b.addEventListener('click',()=>{
  pinned=pinned===i?-1:i
  if(pinned===i)reacts[i]=age
  choose(pinned<0?(focusId<0?pointed:focusId):i)
 })
 areas.append(b);return b
})
function choose(id){
 if(!live)return
 tiles.forEach((b,i)=>b.removeAttribute('aria-pressed'))
 if(id===active)return
 active=id
 if(id>=0){
  seen=true
  if(age-reacts[id]>3.9)reacts[id]=age
  caption.querySelector('em').textContent=halls[id][0]
  caption.querySelector('small').textContent=halls[id][1]
 }
 caption.classList.toggle('visible',id>=0)
 if(seen)whisper.style.opacity='0'
 if(reduced.matches){strength.forEach((_,i)=>strength[i]=i===active?1:0);renderFX()}
}
function unpin(){pointed=pinned=focusId=-1;choose(-1)}
screenCanvas.addEventListener('pointerdown',unpin)
function locate(){
 const m=matrix(),px=innerWidth/screenCanvas.width,py=innerHeight/screenCanvas.height
 const mapX=x=>(m.e+(model.x+x*model.sx)*m.a)*px
 const mapY=y=>(m.f+(model.y+y*model.sy)*m.d)*py
 halls.forEach(([, ,x,y,w,h],i)=>{
  Object.assign(tiles[i].style,{left:mapX(x)+'px',top:mapY(y)+'px',width:mapX(w)-mapX(0)+'px',height:mapY(h)-mapY(0)+'px'})
 })
 positionPortal(mapX,mapY)
 const ruler=(m.f+854*m.d)*py
 document.querySelector('.legend').style.top=(ruler+Math.min(56,(innerHeight-ruler)*.56))+'px'
}
function cacheStill(){
 still.canvas.width=screenCanvas.width;still.canvas.height=screenCanvas.height
 still.drawImage(screenCanvas,0,0)
 locate()
}
function light(x,y,r,f){view.save();view.globalCompositeOperation='screen';glow(x,y,r,f);view.restore()}
function curve(path,color,width=1){
 view.strokeStyle=color;view.lineWidth=width;view.stroke(new Path2D(path))
}
function shape(points,fill,stroke){
 view.beginPath()
 points.forEach(([x,y],i)=>i?view.lineTo(x,y):view.moveTo(x,y))
 view.closePath();view.fillStyle=fill;view.fill()
 if(stroke){view.lineWidth=.8;view.strokeStyle=stroke;view.stroke()}
}
function gleam(x,y,r,a){
 if(a<=0)return
 view.save();view.translate(x,y);view.globalAlpha*=a
 light(0,0,r*2.8,.8)
 view.scale(r,r)
 const p=new Path2D('M0 -1 Q.045 -.04 .68 0 Q.045 .04 0 1 Q-.045 .04 -.68 0 Q-.045 -.04 0 -1')
 view.fillStyle='#fffbd9';view.fill(p)
 view.restore()
}
const pulse=(x,a,b,c,d)=>ease(a,b,x)*(1-ease(c,d,x))
function drawer(t){
 const f=pulse(t,.2,1.67,2.68,4.14)
 if(!f)return
 const x=207,y=345,w=48,h=18,dx=f*8,dy=f*13
 view.save();view.shadowColor='#1a0b04dc';view.shadowBlur=8*f;view.shadowOffsetY=6*f
 view.fillStyle='#1f0c03';view.fillRect(x,y,w,h);view.restore()
 shape([[x,y],[x+dx,y+dy],[x+dx,y+h+dy],[x,y+h]],'#65331a','#b67f43')
 shape([[x,y],[x+w,y],[x+w+dx,y+dy],[x+dx,y+dy]],'#291507','#d89c54')
 for(let j=0;j<3;j++){
  const p=dx*(.22+j*.21),q=dy*(.22+j*.21)
  shape([[x+p+4,y+q],[x+p+40,y+q],[x+p+42,y+q+dy*.19],[x+p+6,y+q+dy*.19]],['#f7e1af','#c6a37d','#e4be7d'][j])
 }
 view.save();view.shadowColor='#180a06';view.shadowBlur=5*f;view.shadowOffsetY=f*5
 view.drawImage(museum,model.x+x*model.sx,model.y+y*model.sy,w*model.sx,h*model.sy,x+dx,y+dy,w,h);view.restore()
 gleam(x+dx+24,y+dy+8,9,pulse(t,.3,1.4,1.5,2.5))
 light(x+24,y,61,f*.32)
}
function leaf(t){
 // A flexible sheet rotates about the spine. Curl varies from binding to free edge.
 const f=ease(.18,3.5,t)
 if(f<=0||f>=1)return
 const theta=Math.PI*f, lift=Math.sin(theta),opacity=pulse(f,0,.09,.9,1)
 function pt(u,v){
  const a=theta-.41*lift*(1-u)+.12*v*lift
  const r=(73+4*v)*u
  const z=r*Math.sin(a)
  return [1200-12*v+r*Math.cos(a)+z*.12,302+64*v-4*u+5*u*u-z*(.72-.06*v)]
 }
 view.save();view.globalAlpha=opacity;view.shadowBlur=9;view.shadowOffsetY=6;view.shadowColor='#4e2708aa'
 const profile=[]
 for(let n=0;n<=24;n++)profile.push(pt(n/24,0))
 for(let n=24;n>=0;n--)profile.push(pt(n/24,1))
 shape(profile,'#f3dfb9','#b89461');view.shadowColor='transparent'
 for(let n=0;n<40;n++){
  let u=n/40,v=(n+1)/40
  const l=82+8*Math.sin(u*3+theta)+3*lift
  const c='hsl(39 66% '+l+'%)'
  shape([pt(u,0),pt(v,0),pt(v,1),pt(u,1)],c,c)
 }
 for(let row=1;row<12;row++){
  const v=.07+row*.069
  view.beginPath()
  for(let j=0;j<17;j++)view.lineTo(...pt(.14+j*(row%3?.044:.032),v))
  view.strokeStyle='#81532f99';view.lineWidth=row===1?1.45:.55;view.stroke()
 }
 view.restore()
 light(1205,306,73,.19*lift)
}
function spheres(t){
 const f=pulse(t,0,1,2.8,4.3)
 light(1214,536,90,.57*f)
 const stars=[[1171,536],[1193,552],[1221,541],[1236,516],[1253,533],[1237,555],[1190,564]]
 stars.forEach(([x,y],i)=>{
  const h=t-.36*i
  gleam(x,y,12,pulse(h,0,.53,.65,1.72))
 })
 gleam(1112,570,10,pulse(t,.05,.55,.8,1.88));gleam(1330,560,10,pulse(t,2.2,2.75,3,4.25))
}
function bottles(t){
 const f=pulse(t,0,1.2,2.6,4.3)
 for(const [i,x] of [189,213,234,265,299,331,359,393,421,446,469].entries()){
  const p=t-i*.248,a=pulse(p,0,.53,.68,1.72)
  if(!a)continue
  light(x,513,30,.69*a);gleam(x-3,506,6,a)
  view.fillStyle='rgba(255,245,180,'+a+')'
  for(let j=0;j<3;j++){
   const dy=(p*10+j*5)%15
   view.beginPath();view.arc(x-3+3*j+Math.sin(j+dy),522-dy,1.16,0,Math.PI*2);view.fill()
  }
 }
 light(330,530,156,.12*f)
}
function chalk(t){
 const a=pulse(t,0,.42,3.44,4.43)
 const points=[[1142,789],[1162,779],[1180,771],[1209,791],[1239,777],[1263,795],[1293,759]]
 view.save();view.globalAlpha=a;view.strokeStyle='#f9efd3';view.lineCap='round'
 for(let i=1;i<points.length;i++){
  const p=ease((i-1)*.46,i*.46,t)
  if(!p)break
  const [x,y]=points[i-1],[xx,yy]=points[i],cx=x+(xx-x)*p,cy=y+(yy-y)*p
  view.beginPath();view.moveTo(x,y)
  for(let j=1;j<=18;j++)view.lineTo(x+(cx-x)*j/18+.29*Math.sin(j*5),y+(cy-y)*j/18+.25*Math.cos(j*2))
  view.lineWidth=1.45;view.stroke()
  if(p<1){light(cx,cy,12,.55);view.fillStyle='#fffde0';view.fillRect(cx-1,cy-1,3,3)}
  else{view.beginPath();view.arc(xx,yy,2.8,0,Math.PI*2);view.fillStyle='#36372d';view.fill();view.stroke()}
 }
 view.restore()
}
function mirrors(t){
 const f=pulse(t,.1,1.4,3,4.4)
 view.save()
 view.beginPath()
 for(const [x,y,w] of [[254,699,46],[314,692,64],[394,696,58]]){
  view.moveTo(x,829);view.lineTo(x,y+w/2);view.arc(x+w/2,y+w/2,w/2,Math.PI,Math.PI*2);view.lineTo(x+w,829);view.closePath()
 }
 view.clip();view.globalCompositeOperation='screen'
 const x=186+ease(0,4.4,t)*396
 const g=view.createLinearGradient(x-78,740,x+70,803)
 for(const [u,v] of [[0,0],[.31,.11],[.52,.56],[.67,.08],[.75,.21],[1,0]])g.addColorStop(u,'rgba(255,238,190,'+v*f+')')
 view.fillStyle=g;view.fillRect(241,685,219,152);view.restore()
 gleam(332,780,9,pulse(t,.9,1.7,2.1,3.1));light(143,710,85,.26*f)
 for(let i=0;i<24;i++){
  const x=156+i*27.8%250+5*Math.sin(i+t),y=820-(i*59%116)-t*6
  view.fillStyle='rgba(255,244,201,'+f*(.52+.46*Math.sin(t*2+i))+')'
  view.beginPath();view.arc(x,y,1.35,0,Math.PI*2);view.fill()
 }
}
const gestures=[drawer,leaf,bottles,spheres,mirrors,chalk]
function renderFX(){
 view.save();view.resetTransform();view.drawImage(still.canvas,0,0);view.restore()
 view.save();applyRegistration(model)
 halls.forEach(([, ,x,y,w,h,offset],i)=>{
  const a=strength[i]
  view.save()
  view.beginPath();view.rect(x,y,w,h);view.clip()
  if(a>.001){
   const haze=view.createRadialGradient(x+w/2,y+h*.45,10,x+w/2,y+h*.45,w*.62)
   haze.addColorStop(0,'rgba(255,216,140,.24)');haze.addColorStop(1,'rgba(255,176,97,.04)')
   view.save();view.globalAlpha=a;view.globalCompositeOperation='screen'
   view.fillStyle=haze;view.fillRect(x,y,w,h);view.restore()
   light(x+w*.5,y+10,100,.18*a)
  }
  if(!near&&!reduced.matches){
   const s=age-reacts[i],cycle=(age-offset+27)%27
   const t=s<4.5?s:cycle
   if(t<4.5&&(active<0||i===active||s<4.5))gestures[i](t)
  }
  view.restore()
  if(a>.01){
   const [bx,by]=[[689,369],[848,369],[644,431],[886,431],[626,518],[907,495]][i]
   light(bx,by,52,.43*a);gleam(bx,by,9,a*.84)
  }
 })
 focusTree(shine,age)
 view.restore()
}
function ambient(now){
 fxFrame=0
 if(document.hidden||!live)return
 if(fxLast&&now-fxLast<32){fxFrame=requestAnimationFrame(ambient);return}
 const dt=fxLast?Math.min(.18,(now-fxLast)/1000):0
 age+=dt;fxLast=now
 const instant=reduced.matches
 shine=instant?Number(near):shine+(Number(near)-shine)*(1-Math.exp(-dt*5))
 const v=seen?0:instant?1:pulse(age,.32,1.84,5.78,7.64)
 whisper.style.opacity=v
 whisper.style.transform='translateY('+(instant?0:(1-v)*4)+'px)'
 strength.forEach((a,i)=>strength[i]=instant?Number(i===active):a+((i===active?1:0)-a)*(1-Math.exp(-dt*7)))
 renderFX()
 if(!instant)fxFrame=requestAnimationFrame(ambient)
}
function invite(){
 guide.hidden=false;cacheStill();age=0;fxLast=0;seen=false;live=true
 areas.hidden=false;whisper.hidden=false
 ambient(performance.now())
}
function leave(){guide.hidden=true;
 cancelAnimationFrame(fxFrame);fxFrame=0;live=false;active=pinned=pointed=focusId=-1
 near=false;shine=0;areas.hidden=true;whisper.hidden=true;whisper.style.opacity=0;caption.classList.remove('visible')
 tiles.forEach(b=>b.removeAttribute('aria-pressed'))
 reacts.fill(-50);strength.fill(0)
}
document.addEventListener('visibilitychange',()=>{if(live&&!document.hidden&&!fxFrame){fxLast=0;ambient(performance.now())}})
reduced.addEventListener('change',()=>{if(live){cancelAnimationFrame(fxFrame);ambient(performance.now())}})

/* Articulated marble relief. The forearm, wrist and fingers share a continuous
   depth mesh. Rotate the joints in 3D, then rasterise the projected facets. */
const imageDetail=new Image()
imageDetail.src="media/dancer.webp"
const art=document.querySelector('#figure'),pen=art.getContext('2d')
const base=layer(1024,1536), patch=layer(240,245), shaded=patch.createImageData(240,245)
const projected=[],faces=[]
function carve(){
 base.drawImage(imageDetail,0,0)
 const im=base.getImageData(512,408,240,245),a=im.data
 const points=new Int32Array(240*245).fill(-1)
 const get=(x,y)=>4*((y-408)*240+x-512)
 for(let y=460;y<646;y++){
  const start=y<585?612:Math.ceil(610-(y-585)*.54)
  let row=[]
  for(let x=start;x<=711;x++){
   const p=get(x,y),r=a[p],g=a[p+1],b=a[p+2]
   if(r<61||r-g<2||y<462||x>705&&y<463||x>697&&y>495||y<480&&x<657)continue
   if(y>570&&x>668)continue
   const i=p/4
   const al=Math.min(1,Math.max(0,(r-48)/120))
   points[i]=projected.length
   projected.push({x,y,r,g,b,al,z:0,px:x,py:y,l:1})
   row.push(x)
  }
  for(const x of row){
   const p=get(x,y)
   const v=projected[points[p/4]]
   const rad=Math.max(1,(row.at(-1)-row[0])/2),d=(x-row[0]-rad)/rad
   const cylinder=rad*Math.sqrt(Math.max(0,1-d*d))
   v.z=cylinder*(1-ease(12,28,rad)) + Math.min(6,1+Math.min(x-row[0],row.at(-1)-x)*.8)*ease(12,28,rad)
   const u=y<547?592: y<590?610:Math.round(609-(y-590)*.53)
   const u2=y<507?736:693
   for(let c=0;c<3;c++){
    const f=(x-u)/(u2-u)
    a[p+c]=a[get(u,y)+c]*(1-f)+a[get(u2,y)+c]*f
   }
  }
 }
 for(let i=0;i<points.length-241;i++){
  const tl=points[i],tr=points[i+1],bl=points[i+240],br=points[i+241]
  if(tl>=0&&tr>=0&&bl>=0)faces.push(tl,tr,bl)
  if(tr>=0&&bl>=0&&br>=0)faces.push(br,bl,tr)
 }
 base.putImageData(im,512,408)
}
const depth=new Float32Array(240*245)
function reach(t){
 const bend=pulse(t,.35,1.88,1.88,4.26)
 const wrist=pulse(t,.65,2.04,2.04,4.49)
 const lift=pulse(t,1.8,3,3,4.34)
 const extend=pulse(t,3.63,4.46,4.62,5.63)
 if(t<=.35||t>=5.63)return false
 const data=shaded.data
 depth.fill(-1000);data.fill(0)
 for(const v of projected){
  let x=v.x,y=v.y,z=v.z
  // Wrist extension and delayed finger release.
  const hand=ease(506,488,y),digits=ease(676,705,x)
  const aw=(.39*wrist-.26*lift-.12*extend)*hand+digits*.16*wrist
  const cw=Math.cos(aw),sw=Math.sin(aw),dx=x-661,dy=y-495
  x=661+cw*dx-sw*dy;y=495+sw*dx+cw*dy
  const k=ease(602,567,v.y),tip=ease(643,583,v.y)
  const pitch=.24*k*bend
  const z1=z*Math.cos(pitch)-(y-584)*Math.sin(pitch)
  y=584+(y-584)*Math.cos(pitch)+z*Math.sin(pitch)
  const a=-.395*bend*k
  const cos=Math.cos(a),sin=Math.sin(a)
  let rx=640+cos*(x-640)-sin*(y-584),ry=584+sin*(x-640)+cos*(y-584)
  const shoulder=(-.069*bend+.035*extend)*tip
  x=594+Math.cos(shoulder)*(rx-594)-Math.sin(shoulder)*(ry-665)
  y=665+Math.sin(shoulder)*(rx-594)+Math.cos(shoulder)*(ry-665)
  const s=950/(950-(z1-z))
  v.px=128+(x-640)*s;v.py=176+(y-584)*s
  v.d=z1;v.l=1+.004*(z1-z)-.055*bend*k-.035*lift*hand
 }
 for(let k=0;k<faces.length;k+=3){
  const p=projected[faces[k]],q=projected[faces[k+1]],r=projected[faces[k+2]]
  const u=q.px-p.px,v=q.py-p.py,s=r.px-p.px,w=r.py-p.py,D=u*w-v*s
  if(Math.abs(D)<.0001)continue
  const xmax=Math.ceil(Math.max(p.px,q.px,r.px)),ymax=Math.ceil(Math.max(p.py,q.py,r.py))
  const xmin=Math.floor(Math.min(p.px,q.px,r.px)),ymin=Math.floor(Math.min(p.py,q.py,r.py))
  for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
   const f=((x-p.px)*w-(y-p.py)*s)/D,g=(u*(y-p.py)-v*(x-p.px))/D,h=1-f-g
   if(f<-.018||g<-.018||h<-.018)continue
   const idx=y*240+x,di=h*p.d+f*q.d+g*r.d
   if(di<depth[idx])continue
   depth[idx]=di
   const b=4*idx,l=h*p.l+f*q.l+g*r.l
   data[b]=(p.r*h+q.r*f+r.r*g)*l;data[b+1]=(p.g*h+q.g*f+r.g*g)*l;data[b+2]=(p.b*h+q.b*f+r.b*g)*l
   data[b+3]=255*(p.al*h+q.al*f+r.al*g)
  }
 }
 // Edge samples close subpixel gaps along the narrow fingertips.
 for(const v of projected){
  const b=(Math.round(v.py)*240+Math.round(v.px))*4
  if(data[b+3])continue
  data[b]=v.r*v.l;data[b+1]=v.g*v.l;data[b+2]=v.b*v.l;data[b+3]=255*v.al
 }
 patch.putImageData(shaded,0,0)
 return true
}
function aura(x,y,r,intensity){
 if(intensity<.001)return
 pen.save();pen.globalCompositeOperation='screen';pen.globalAlpha=Math.min(1,intensity)
 const glow=pen.createRadialGradient(x,y,0,x,y,r)
 glow.addColorStop(0,'#ffffcd');glow.addColorStop(.18,'#ffcc63ba');glow.addColorStop(1,'#ec9b3900')
 pen.fillStyle=glow;pen.fillRect(x-r,y-r,r*2,r*2);pen.restore()
}
const buds=[
 [716,444,.55,33],[723,427,-.58,36],[748,437,.08,32],[773,451,.61,31],[816,478,.98,33],
 [664,391,-.47,36],[621,395,-.78,31],[576,409,-.18,38],[528,457,.47,31],[462,417,-1.33,39],
 [485,370,-.26,33],[482,333,-.9,31],[542,304,.87,36],[589,284,.49,32],[549,251,-.53,32],
 [437,307,-1.08,35],[390,298,-.3,33],[337,404,-.16,33],[268,439,-.92,30],[797,745,.5,29]]
function bloom(x,y,dir,len,u){
 if(!u)return
 pen.save();pen.translate(x,y);pen.rotate(dir-.6*(1-u))
 const size=len*(.05+.95*u),w=size*(.11+.158*u)
 pen.scale(w,size)
 const leaf=new Path2D('M0 0 Q-1.19 -.43 0 -1 Q1.08 -.56 0 0')
 const g=pen.createLinearGradient(-.55,-.4,.55,-.55)
 for(const [a,b] of [[0,'#783b0b'],[.18,'#d79533'],[.45,'#fff4b5'],[.52,'#9e5716'],[.83,'#f8bf5a'],[1,'#fff0a9']])g.addColorStop(a,b)
 pen.fillStyle=g;pen.fill(leaf);pen.restore()
}
function garden(t){
 const moving=reach(t)
 pen.drawImage(moving?base.canvas:imageDetail,0,0)
 if(moving)pen.drawImage(patch.canvas,512,408)
 const flash=pulse(t,3.72,4.48,4.66,5.95)
 aura(713,461,94,.78*flash);aura(713,461,19,flash)
 buds.forEach(([x,y,d,l],i)=>{
  const age=t-4.36-i*.137
  if(age<0)return
  const u=ease(0,1.01,age)
  bloom(x,y,d,l,u)
  aura(x,y,55,.52*pulse(age,0,.46,.57,1.6))
 })
 if(!reduced.matches){
  for(let j=0;j<43;j++){
   const dt=(t-4.16-j*.141)%9.6
   if(dt<=0)continue
   const u=dt/9.6,drift=13*Math.sin(dt*.8+j),x=155+(j*177.3)%700+drift,y=620+(j*319)%727-u*430
   const f=pulse(u,0,.18,.58,1)*(.62+.34*Math.sin(dt*2.8+j))
   aura(x,y,9,.21*f);aura(x,y,1.8+j%3,f)
  }
 }
}

const portal=document.querySelector('#portal'),portrait=document.querySelector('#portrait'),again=portrait.querySelector('.again'),backButton=portrait.querySelector('.return'),em=caption.querySelector('em')
const museumWrap=document.querySelector('main')
let near=false,shine=0,phase='museum',cam=0,go=0,t0=null,prevScene=0,closingAt=0,camOnClose=0,frameId=0,freeze=0
function positionPortal(x,y){
 Object.assign(portal.style,{left:x(572)+'px',top:y(305)+'px',width:x(965)-x(572)+'px',height:y(861)-y(305)+'px'})
}
function overDancer(on){
 if(!live||phase!=='museum')return
 if(on){
  unpin();seen=true;whisper.style.opacity=0
  em.textContent=portal.getAttribute('aria-label')
  caption.querySelector('small').textContent=''
  caption.classList.add('visible')
 }else if(near&&active<0)caption.classList.remove('visible')
 document.body.classList.toggle("meeting",on)
 near=on
 if(reduced.matches){shine=+near;renderFX()}
}
portal.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&!near)overDancer(true)})
portal.addEventListener('pointerleave',()=>overDancer(false))
portal.addEventListener('focus',()=>{if(portal.matches(':focus-visible'))overDancer(true)})
portal.addEventListener('blur',()=>overDancer(false))
function focusTree(a,t){
 if(a<.001)return
 view.save()
 const fade=view.createRadialGradient(768,568,163,768,568,492)
 fade.addColorStop(0,'rgba(11,24,21,0)');fade.addColorStop(.49,'rgba(11,24,21,.31)');fade.addColorStop(1,'rgba(11,24,21,.57)')
 view.fillStyle=fade;view.globalAlpha=a;view.fillRect(-10000,-10000,20000,20000)
 const chain=[[829,459],[864,403],[830,378],[782,349],[706,371],[655,410],[641,492],[748,438],[893,464]]
 chain.forEach(([x,y],i)=>{
  const s=reduced.matches?.65:.5+.48*Math.cos(t*2.45-i*.91)
  gleam(x,y,i?7:13,s);light(x,y,i?22:52,.52*s)
 })
 light(770,582,182,.13)
 view.restore()
}
function camera(p){
 const k=matrix().a,cw=screenCanvas.width,ch=screenCanvas.height
 const e=p*p*(3-2*p)
 view.save();view.resetTransform()
 const z=Math.exp(Math.log(Math.min(3.2,ch*.99/(565*k)))*e)
 view.translate(cw*.5,ch*.5)
 view.scale(z,z);view.translate(-cw*.5,-ch*.5-36*k*e)
 view.drawImage(still.canvas,0,0)
 view.translate(cw*.5,ch*.5)
 view.scale(k,k);view.translate(-W/2,-H/2)
 applyRegistration(model)
 focusTree(.28+.72*ease(0,.75,p),age+p*2.5)
 view.restore()
}
function openPortrait(){
 if(phase!=='museum'||!live)return
 cancelAnimationFrame(fxFrame);fxFrame=0;live=false
 phase='enter';seen=true;near=false;shine=0
 portrait.hidden=false;portrait.scrollTop=0
 portrait.classList.remove('told','stay','in')
 document.body.classList.remove('meeting');document.body.classList.add('reading');guide.hidden=true;areas.inert=true;button.inert=true
 whisper.style.opacity=0;caption.classList.remove('visible')
 pinned=active=pointed=focusId=-1;strength.fill(0);tiles.forEach(b=>b.removeAttribute('aria-pressed'))
 again.hidden=reduced.matches;again.disabled=true;backButton.disabled=false
 t0=null;go=0;cam=0;prevScene=0
 garden(0);backButton.focus({preventScroll:true})
 frameId=requestAnimationFrame(closeup)
}
function closeup(now){
 if(phase==='museum')return
 if(t0===null)t0=now
 const elapsed=(now-t0)/1000
 if(phase==='exit'){
  const q=(now-closingAt)/1000
  cam=camOnClose*(1-ease(0,1.65,q))
  if(q>1.65||reduced.matches){return finishExit()}
  camera(cam)
 }else{
  if(phase==='enter'){
   cam=reduced.matches?1:Math.min(1,elapsed/2.25)
   camera(cam)
   if(elapsed>1.06||reduced.matches)portrait.classList.add('in')
   if(cam===1)phase='reading'
  }
  const t=reduced.matches?10:Math.max(0,elapsed-1.56)
  if(t>0&&(now-prevScene>29||prevScene===0)){garden(t);prevScene=now}
  if(t>4.04){
   portrait.classList.add('told')
   if(t>5.55)again.disabled=false
  }
  if(reduced.matches){frameId=0;return}
 }
 frameId=requestAnimationFrame(closeup)
}
function exitPortrait(){
 if(phase==='museum'||phase==='exit')return
 camOnClose=cam;closingAt=performance.now()
 phase='exit';portrait.classList.remove('in')
 if(!frameId||reduced.matches)finishExit()
}
function finishExit(){
 phase='museum';guide.hidden=false;cam=0;frameId=0
 portrait.hidden=true;portrait.classList.remove('told','stay','in')
 areas.inert=false;button.inert=false;document.body.classList.remove('reading')
 portal.focus({preventScroll:true});near=false;document.body.classList.remove("meeting")
 live=true;fxLast=0;shine=0
 ambient(performance.now())
}
portal.addEventListener('click',openPortrait)
backButton.addEventListener('click',exitPortrait)
again.onclick=()=>{
 if(phase!=='reading')return
 if(reduced.matches)return
 portrait.classList.add('stay')
 portrait.scrollTo({top:0,behavior:'smooth'})
 t0=performance.now()-1400;prevScene=0;garden(0)
}
document.addEventListener('keydown',e=>{
 if(phase==='museum')return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();exitPortrait()}
 if(e.key==='Tab'){
  e.preventDefault()
  if(document.activeElement===backButton&&!again.disabled)again.focus()
  else backButton.focus()
 }
},true)
document.addEventListener('visibilitychange',()=>{
 if(phase==='museum')return
 if(document.hidden)freeze=performance.now()
 else if(freeze){if(t0)t0+=performance.now()-freeze;closingAt+=performance.now()-freeze;freeze=0}
})
addEventListener('resize',()=>{
 if(phase==='museum')return
 paint(end);cacheStill();camera(cam)
})

let seconds=0,last=0,raf=0,ready=false,finished=false
function resize(){
 const d=Math.min(devicePixelRatio||1,2,2400/innerWidth)
 screenCanvas.width=Math.round(innerWidth*d);screenCanvas.height=Math.round(innerHeight*d)
 if(ready&&phase==="museum")paint(seconds);if(ready&&gallery.open)cacheStill();if(live){cacheStill();renderFX()}
}
function state(done){
 if(done)invite()
 finished=done;button.classList.toggle('show',done)
 button.querySelector('span').textContent=done?'Replay':'Skip'
 button.setAttribute('aria-label',done?'Replay the opening':'Skip to colour')
 button.querySelector('path').setAttribute('d',done?'M3 9a7 7 0 1 1 2 6M3 3v6h6':'M4 5L12 10L4 15ZM15 5V15')
}
function tick(now){
 if(document.hidden){last=0;raf=0;return}
 if(last)seconds=Math.min(end,seconds+(now-last)*.001)
 last=now
 if(seconds>1.2)paint(seconds)
 if(seconds<end)raf=requestAnimationFrame(tick)
 else{raf=0;state(true)}
}
function play(skip){
 cancelAnimationFrame(raf);leave();last=0;seconds=skip?end:0;paint(seconds);state(skip)
 if(!skip)raf=requestAnimationFrame(tick)
}
button.onclick=()=>{if(ready)play(!finished)}
addEventListener('keydown',e=>{if(!gallery.open&&ready&&e.key==='Escape'){if(!finished)play(true);else unpin()}})
addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{last=0;if(ready&&!finished&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)})
window.addEventListener('DOMContentLoaded',()=>Promise.all([drawing.decode(),museum.decode(),imageDetail.decode()]).then(()=>{
 carve();build();paperEdge(ink)
 ink.save();ink.globalCompositeOperation='destination-in'
 const soft=ink.createLinearGradient(0,120,0,160)
 soft.addColorStop(0,'black');soft.addColorStop(.25,'transparent');soft.addColorStop(1,'black')
 ink.fillStyle=soft;ink.fillRect(0,0,W,H);ink.restore()
 ready=true;resize();play(reduced.matches||location.hash==="#museum")
}))
