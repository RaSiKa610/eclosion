const data=window.collection,rooms=data.rooms
const guide=document.querySelector('#guide'),gallery=document.querySelector('#gallery')
const escapeText=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(name,url)=>/^(https:\/\/|mailto:)/i.test(url)?'<a href="'+escapeText(url)+'" target="_blank" rel="noopener noreferrer">'+escapeText(name)+' ↗</a>':''
const contact=()=>'<div class="contactLine">'+data.contact.map(([name,url])=>link(name,url)).join('')+'</div>'
const make=(name,key,value,attrs='')=>'<button type="button" data-'+key+'="'+value+'" '+attrs+'>'+escapeText(name)+'</button>'
const roman=['I','II','III','IV','V','VI','VII']
const fileMap={study:'media/study.webp',observatory:'media/observatory.webp',salon:'media/salon.webp',library:'media/library.webp'}
const positions={
 study:[[12.6,40.2,37.4,19.6],[51.15,40.2,37.4,19.6],[12.6,61.6,37.4,19.6],[51.15,61.6,37.4,19.6]],
 // Stained glass, gears, amethyst, constellation, then the book and sapling.
 library:[[20,32,11,14],[28,46,13,11],[20,56,12,12],[30,24,11,12],[51,24,34,42]],
 observatory:[[6,18,42,60],[52,18,42,60]],salon:[[21,16,55,54],[84,39,15.7,38]]
}
let currentRoom=-1, chosen=0,lastTile=-1,starting=null
const shortNames=['Study','Atelier','Library','Observatory','Salon','Lab']
function initializeCollection(){
 document.title='Éclosion — '+data.name
 const words=data.name.split(' '),surname=words.pop()
 const title=document.querySelector('#person'),i=document.createElement('i')
 i.textContent=surname;title.replaceChildren(words.join(' ')+' ',i)
 document.querySelector('.kicker').textContent=data.role
 document.querySelector('.words').innerHTML=data.intro.map(t=>'<p>'+escapeText(t)+'</p>').join('')
 portal.setAttribute('aria-label','Meet '+data.role.replace(/^The /,'the '))
 whisper.textContent=data.invitation
 tiles.forEach((b,i)=>{
  halls[i][0]=rooms[i][1];halls[i][1]=rooms[i][2]
  b.setAttribute('aria-label',rooms[i][1]+' — '+rooms[i][2])
  b.setAttribute('aria-haspopup','dialog')
  b.addEventListener('click',()=>enter(i))
 })
 guide.onclick=()=>enter(-1)
}
function enter(i){
 if(!live||phase!=='museum')return
 lastTile=i
 unpin();near=false;shine=0;seen=true;strength.fill(0);whisper.style.opacity=0;caption.classList.remove('visible')
 document.body.classList.remove('meeting')
 live=false;cancelAnimationFrame(fxFrame);fxFrame=0
 showGallery(i)
 gallery.showModal()
}
gallery.addEventListener('close',()=>{
 book=null;live=true;fxLast=0;unpin()
 const target=lastTile<0?guide:tiles[lastTile]
 target.focus({preventScroll:true})
 ambient(performance.now())
})
function showGallery(i){
 book=null
 currentRoom=i;chosen=0;starting=null
 const index=i<0,key=index?'directory':rooms[i][0]
 gallery.dataset.room=key
 gallery.innerHTML='<header class="bar"><button type="button" data-close>← Museum</button><b>Éclosion</b>'+(index?make('Meet the Engineer','engineer',1):make('Gallery index','room',-1))+'</header><div class="room"></div>'+(index?'':'<footer class="base">'+make('← '+rooms[(i+5)%6][1],'room',(i+5)%6)+'<span class="plate">'+roman[i]+' / VI</span>'+make(rooms[(i+1)%6][1]+' →','room',(i+1)%6)+'</footer>')
 const room=gallery.querySelector('.room')
 if(index)room.innerHTML='<div class="directory"><div class="eyebrow">'+escapeText(data.name)+'</div><h2>Gallery index</h2><div class="rows">'+rooms.map(([,name,topic],j)=>'<button data-room="'+j+'"><span>'+escapeText(name)+'</span><small>'+escapeText(topic)+'</small></button>').join('')+'</div>'+contact()+'</div>'
 else if(key==='atelier')manuscript(room)
 else if(key==='lab')graphRoom(room)
 else displayCase(room,key)
 gallery.scrollTop=0
 if(gallery.open)gallery.querySelector('[data-close]').focus({preventScroll:true})
}
function listButtons(items){
 return '<div class="tabs">'+items.map((o,i)=>make(o.label,'select',i,'aria-pressed="'+(chosen===i)+'"')).join('')+'</div>'
}
function displayCase(room,key){
 const [,name,topic,hint]=rooms[currentRoom]
 const library=key==='library'
 const items=library?[...data.library,data.education]:data[key]
 const objects=['Stained glass','Brass gears','Amethyst','Constellation','Education bottle']
 const pieces=positions[key].map(([x,y,w,h],i)=>make('','select',i,'class="part" aria-label="'+escapeText(library?objects[i]+' — '+items[i].title:hint+' — '+items[i].label)+'" style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--h:'+h+'%;--bx:'+x*100/(100-w)+'%;--by:'+y*100/(100-h)+'%"')).join('')
 const bottle=library?make('','skills',0,'class="part" aria-label="Skills bottle"'):''
 const controls=library?'<div class="tabs">'+make('Skills','skills',0)+make(data.education.label,'select',data.library.length)+'</div><div class="skillChoices">'+listButtons(data.library)+'</div>':listButtons(items)
 room.innerHTML='<div class="wall"><div><div class="artwork '+key+'">'+bottle+pieces+'</div><p class="hint">'+escapeText(hint)+'</p></div><div><div class="eyebrow">'+escapeText(topic)+'</div><h2>'+escapeText(name)+'</h2>'+controls+'<div aria-live="polite" class="exhibit"></div></div></div>'
 const art=room.querySelector('.artwork')
 art.style.backgroundImage='url("'+fileMap[key]+'")'
 if(key==='study')art.style.setProperty('--wood',art.style.backgroundImage)
 showItem(key,0)
}
function showItem(key,index){
 const entry=key==='library'&&index===data.library.length?data.education:data[key][index]
 chosen=index
 gallery.querySelectorAll('[data-select]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.select===index)))
 const exhibit=gallery.querySelector('.exhibit')
 if(key==='library'){
  const skills=entry!==data.education
  gallery.querySelector('.skillChoices').hidden=!skills
  gallery.querySelectorAll('[data-skills]').forEach(b=>{
   if(skills)b.dataset.skills=index
   b.setAttribute('aria-pressed',String(skills))
  })
 }
 if(key==='study'||key==='library'){
  exhibit.tabIndex=0
  exhibit.setAttribute('role','region')
  exhibit.setAttribute('aria-label',entry.label)
  exhibit.scrollTop=0
 }
 exhibit.innerHTML='<article class="entry"><h3>'+escapeText(entry.title)+'</h3>'+(entry.date?'<span class="meta">'+escapeText(entry.date)+'</span>':'')+'<p>'+escapeText(entry.body)+'</p><p>'+escapeText(entry.note)+'</p>'+(entry.url?link('View on GitHub',entry.url):'')+(key==='study'&&index===3?contact():'')+'</article>'
}
function plate(i){
 const diagrams=[
 '<g transform="translate(11,28)"><path d="M0 0H108V126H0ZM0 59H30M46 59H108M63 0V32M63 47V59M28 59V83M28 99V126M0 4H104V122H0"/><path stroke-dasharray="3 3" d="M-8 -9H118M-8 135H118M-8 -13V142M118 -13V142M135 62H173M167 57L174 62L167 67"/><path d="M190 56L267 12L334 49L258 92ZM190 56V89L258 127L334 84V49M258 127V92M226 35L294 71V105M224 75L301 31M267 12V46M190 89L267 46L334 84"/><path stroke-width="4" d="M190 56L267 12L334 49L284 78M190 56L258 92L269 86M226 35L253 50M266 56L294 71"/></g>',
 '<path d="M179 68V100H61V133M179 100H297V133M179 100V133"/>'+[61,179,297].map((x,j)=>'<circle cx="'+x+'" cy="143" r="25"/><text x="'+x+'" y="149" fill="#77512a" text-anchor="middle" stroke="none">'+roman[j]+'</text>').join('')+'<rect x="149" y="15" width="60" height="53" rx="3"/><path d="M149 30H209M165 9V21M193 9V21M166 47L176 57L194 38"/>',
 '<path stroke-dasharray="4 5" d="M14 91H346"/><rect x="31" y="46" width="65" height="92" rx="4" fill="#fcf3db"/><path d="M45 62H81M45 76H81M45 90H65M54 113L62 121L80 101"/><circle cx="180" cy="91" r="40" fill="#fbf1dd"/><path d="M161 92L175 106L202 74M263 84H335V135H263Z M258 77H340V84H258Z M290 76L280 44L309 34L320 76M295 53L302 58L310 44"/>'
 ]
 return '<svg aria-hidden="true" viewBox="0 0 360 180">'+diagrams[i%3]+'</svg>'
}
let book=null
function closingSpread(){
 const leaf=(x,y,angle,scale)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
   <path d="M0 0Q-24-18 0-49Q23-19 0 0Z" fill="#bf8c342d"/>
   <path d="M0 0Q-3-23 0-46M-1-10L-8-20M-1-17L8-28M-1-25L-7-33M-1-31L4-38" stroke-width=".85"/>
 </g>`
 const drawing=`<svg viewBox="0 0 320 270" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
   <g stroke="#a67836" stroke-width="1">
     <path stroke-dasharray="1 5" d="M74 169a91 91 0 1 1 172 0"/>
     <path d="M75 87v20m-9-10h18M241 45v22m-8-11h16M206 153v14m-6-7h12"/>
     <g fill="#b58a44"><circle cx="119" cy="54" r="1.5"/><circle cx="225" cy="79" r="1.5"/><circle cx="89" cy="155" r="1.5"/><circle cx="184" cy="34" r="1.5"/></g>
   </g>
   <path d="M160 229C169 167 125 132 178 66M155 169Q150 150 120 145M155 173Q168 144 193 134M154 114Q150 98 137 89M164 92Q177 81 195 84" stroke-width="1.9"/>
   ${leaf(178,66,17,.88)}${leaf(137,89,-42,.88)}${leaf(195,84,71,.73)}
   ${leaf(120,145,-56,1)}${leaf(193,134,47,1.12)}${leaf(160,157,8,.65)}${leaf(145,151,-19,.6)}
   <path d="M160 229Q123 193 30 208L55 160Q125 155 160 195Q195 155 265 160L290 208Q197 193 160 229Z" fill="#fbf2dc"/>
   <path d="M160 229V195M42 182L19 218Q100 207 151 233Q160 244 169 233Q220 207 301 218L278 182M34 201L28 213Q110 202 153 227M286 201L292 213Q210 202 167 227"/>
   <g stroke-width=".85"><path d="M56 168Q115 165 149 196M53 175Q108 171 143 198M49 182Q114 178 147 206M46 190Q107 184 135 201M264 168Q205 165 171 196M267 175Q212 171 177 198M271 182Q206 178 173 206M274 190Q213 184 185 201"/></g>
 </svg>`
 return '<div class="paper illustration epilogue">'+drawing+'</div>'+
  '<article class="paper description epilogue"><h3>'+escapeText(data.atelierClosing.title)+'</h3><p>'+escapeText(data.atelierClosing.body)+'</p>'+
  make('↶ Return to the beginning','restart',0)+'</article>'
}
function manuscript(room){
 const pages=data.atelier.map((d,i)=>{
  const n=String(i+1).padStart(2,'0')
  return '<div class="paper illustration"><div class="plate">Software engineering</div><h3>'+escapeText(d.title)+'</h3>'+plate(i)+'<figcaption>Fig. '+n+' &nbsp; '+escapeText(d.figure)+'</figcaption></div>'+
   '<article class="paper description"><span class="plate">'+escapeText(d.date)+'</span><div class="byline">'+escapeText(d.role)+'</div><p class="question">'+escapeText(d.question)+'</p><p>'+escapeText(d.body)+'</p><p>'+escapeText(d.note)+'</p>'+link('View on GitHub',d.url)+'</article>'
 }).join('')
 room.innerHTML='<div class="bookhead"><h2>'+escapeText(rooms[currentRoom][1])+'</h2>'+listButtons(data.atelier)+'</div><div class="leaves"><div class="folio">'+pages+closingSpread()+'</div></div><div class="turn">'+make('← Previous','turn',-1)+'<output aria-live="polite"></output>'+make('Next →','turn',1)+'</div>'
 book={room,folio:room.querySelector('.folio'),pages:Array.from(room.querySelectorAll('.paper')),queue:[],busy:false}
 settleSpread(book,0)
}
function settleSpread(b,i){
 const closing=i===data.atelier.length
 const nextButton=b.room.querySelector('[data-turn="1"]')
 const restart=b.room.querySelector('[data-restart]')
 const moveFocus=document.activeElement===(closing?nextButton:restart)
 chosen=i
 b.pages.forEach((face,j)=>{
  const here=Math.floor(j/2)===i
  face.classList.remove('lifting','landing','underneath')
  face.classList.toggle('open-page',here)
  face.inert=!here
 })
 b.room.querySelectorAll('[data-select]').forEach(tab=>tab.setAttribute('aria-pressed',String(+tab.dataset.select===i)))
 b.room.querySelector('.turn').classList.toggle('closing',closing)
 b.room.querySelector('output').textContent=closing?data.atelierClosing.title:String(i+1).padStart(2,'0')+' / '+String(data.atelier.length).padStart(2,'0')
 b.folio.removeAttribute('aria-busy')
 if(moveFocus)(closing?restart:nextButton).focus({preventScroll:true})
}
function turnBook(step,target){
 if(!book)return
 book.queue.push({step,target})
 runBook(book)
}
async function runBook(b){
 if(b.busy)return
 b.busy=true
 const count=data.atelier.length+1
 while(b===book&&b.queue.length){
  const {step,target}=b.queue.shift()
  const next=target??((chosen+step+count)%count)
  if(next===chosen)continue
  const forward=step?step>0:next>chosen
  if(!reduced.matches){
   // Both sides pivot on the same spine. The two stationary pages stay printed below them.
   const side=forward?1:0
   const front=b.pages[chosen*2+side], back=b.pages[next*2+1-side]
   b.folio.setAttribute('aria-busy','true')
   b.pages[next*2+side].classList.add('underneath')
   front.classList.add('lifting')
   back.classList.add('landing')
   const motion=[...front.getAnimations(),...back.getAnimations()]
   await Promise.allSettled(motion.map(anim=>anim.finished))
   if(book!==b)return
  }
  settleSpread(b,next)
 }
 b.busy=false
}

const nodes=[[20,15],[80,15],[20,46],[80,46],[20,78],[80,78],[50,46]]
const edges=[[0,1],[0,2],[2,4],[1,3],[3,5],[2,6],[3,6],[6,4],[6,1],[4,5]]
const nodeNames=[...shortNames,'Atrium']
function graphRoom(room){
 const d=data.lab
 room.innerHTML='<div class="wall"><div><div class="board"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+edges.map(([a,b])=>'<line x1="'+nodes[a][0]+'" y1="'+nodes[a][1]+'" x2="'+nodes[b][0]+'" y2="'+nodes[b][1]+'"/>').join('')+'</svg>'+nodes.map(([x,y],i)=>make(roman[i],'node',i,'style="left:'+x+'%;top:'+y+'%" data-label="'+nodeNames[i]+'" aria-label="'+nodeNames[i]+'" aria-pressed="false"')).join('')+'</div></div><div class="graphCopy"><div class="eyebrow">'+escapeText(d.status)+'</div><h2>'+escapeText(rooms[currentRoom][1])+'</h2><h3>'+escapeText(d.title)+'</h3><p>'+escapeText(d.body)+'</p><p>'+escapeText(d.note)+'</p><output class="route" aria-live="polite"></output><button class="reset" data-reset>Clear the board</button></div></div>'
 route([])
}
function route(seq){
 const lines=gallery.querySelectorAll('.board line')
 edges.forEach(([a,b],i)=>lines[i].classList.toggle('path',seq.includes(a)&&seq.includes(b)&&Math.abs(seq.indexOf(a)-seq.indexOf(b))===1))
 gallery.querySelectorAll('[data-node]').forEach(b=>b.setAttribute('aria-pressed',String(seq.includes(+b.dataset.node))))
 gallery.querySelector('.route').textContent=seq.length===0?'Choose a starting point.':seq.length===1?'From '+nodeNames[seq[0]]+' to…':seq.map(j=>nodeNames[j]).join(' → ')+'  ('+(seq.length-1)+(seq.length===2?' step)':' steps)')
}
function traverse(to){
 if(starting===null||starting===to){starting=to;route([to]);return}
 const queue=[[starting]],visited=new Set([starting]);starting=null
 while(queue.length){
  const path=queue.shift(),last=path.at(-1)
  if(last===to){route(path);return}
  for(const [a,b] of edges){
   const next=a===last?b:b===last?a:null
   if(next!==null&&!visited.has(next)){visited.add(next);queue.push([...path,next])}
  }
 }
}
gallery.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return
 const d=b.dataset
 if('close' in d)gallery.close()
 if('engineer'in d){gallery.addEventListener('close',()=>openPortrait(),{once:true});gallery.close()}
 if('room'in d)showGallery(+d.room)
 if('skills'in d)showItem('library',+d.skills)
 if('select'in d){const k=rooms[currentRoom][0];if(k==='atelier')turnBook(0,+d.select);else showItem(k,+d.select)}
 if('turn'in d)turnBook(+d.turn)
 if('restart'in d)turnBook(1,0)
 if('node'in d)traverse(+d.node)
 if('reset'in d){starting=null;route([])}
})
gallery.addEventListener('keydown',ev=>{
 if(gallery.dataset.room==='atelier'&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();if(!ev.repeat)turnBook(ev.key==='ArrowLeft'?-1:1)}
})
initializeCollection()
