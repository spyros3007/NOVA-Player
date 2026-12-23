const input=document.querySelector('#mediaInput');
const video=document.querySelector('#video'),audio=document.querySelector('#audio');
const items=[];let current=-1,view='home',saved=new Set(),urls=new Map(),lastProgress=new Map();
const $=s=>document.querySelector(s);
const fmt=s=>Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
const media=()=>items[current]?.kind==='video'?video:audio;
const safeName=n=>n.replace(/\.[^.]+$/,'');
function artFor(item){return item.thumb||''}
function updateHero(){
 const item=items.find(x=>x.kind==='video')||items[0];
 if(!item){$('#heroTitle').innerHTML='Your next<br>great watch.';$('#heroDescription').textContent='Your movies, series and music — all in one place.';$('#heroBackdrop').style.backgroundImage='';$('#heroPlay').disabled=true;$('#heroInfo').disabled=true;return}
 $('#heroTitle').textContent=safeName(item.name);
 $('#heroDescription').textContent=`${item.kind==='video'?'VIDEO':'MUSIC'} · Ready when you are.`;
 $('#heroBackdrop').style.backgroundImage=item.thumb?`linear-gradient(90deg,#08080822,#08080822),url("${item.thumb}")`:'';
 $('#heroPlay').disabled=false;$('#heroInfo').disabled=false;
 $('#heroPlay').onclick=()=>playItem(items.indexOf(item));
 $('#heroInfo').onclick=()=>{const idx=items.indexOf(item);toggleSaved(idx)};
}
function makeCard(item,index,music=false){
 const card=document.createElement('article');card.className='media-card'+(music?' music-card':'');
 const art=document.createElement('div');art.className='card-art';art.textContent=(safeName(item.name).trim()[0]||'N').toUpperCase();
 if(item.thumb){const img=document.createElement('img');img.src=item.thumb;img.alt='';card.append(img)}
 const shade=document.createElement('div');shade.className='card-shade';
 const info=document.createElement('div');info.className='card-info';
 const name=document.createElement('span');name.className='card-title';name.textContent=safeName(item.name);
 const meta=document.createElement('span');meta.className='card-meta';meta.textContent=item.kind==='video'?'VIDEO · LOCAL FILE':'MUSIC · LOCAL FILE';
 info.append(name,meta);
 const play=document.createElement('button');play.className='card-play';play.textContent='▶';play.setAttribute('aria-label','Play');
 play.addEventListener('click',e=>{e.stopPropagation();playItem(index)});
 const save=document.createElement('button');save.className='card-save';save.textContent=saved.has(index)?'✓':'＋';save.title='Add to My List';save.addEventListener('click',e=>{e.stopPropagation();toggleSaved(index)});
 card.append(art,shade,info,play,save);card.addEventListener('click',()=>playItem(index));return card;
}
function fillRow(selector,arr,music=false){const row=$(selector);row.innerHTML='';arr.forEach(item=>row.append(makeCard(item,items.indexOf(item),music)))}
function render(){
 const videos=items.filter(x=>x.kind==='video'),music=items.filter(x=>x.kind==='audio');
 fillRow('#videoRow',videos);fillRow('#musicRow',music,true);
 fillRow('#continueRow',[...items].filter(x=>(lastProgress.get(x.id)||0)>0));
 fillRow('#myListRow',[...saved].map(i=>items[i]).filter(Boolean));
 $('#continueShelf').style.display=lastProgress.size?'block':'none';
 $('#myListShelf').style.display=saved.size?'block':'none';
 $('#emptyLibrary').style.display=items.length?'none':'block';
 const shelves=[...document.querySelectorAll('.shelf')];
 shelves.forEach(s=>s.style.display=items.length?'block':'none');
 if(view==='movies'){$('#musicRow').parentElement.style.display='none';$('#continueShelf').style.display='none';$('#myListShelf').style.display='none'}
 else if(view==='music'){$('#videoRow').parentElement.style.display='none';$('#continueShelf').style.display='none';$('#myListShelf').style.display='none'}
 else if(view==='mylist'){$('#videoRow').parentElement.style.display='none';$('#musicRow').parentElement.style.display='none';$('#continueShelf').style.display='none';$('#myListShelf').style.display='block'}
 else {$('#videoRow').parentElement.style.display='block';$('#musicRow').parentElement.style.display='block'}
 updateHero();
}
function toggleSaved(index){if(saved.has(index))saved.delete(index);else saved.add(index);render()}
function playItem(index){
 if(index<0||index>=items.length)return;current=index;const item=items[index];const m=item.kind==='video'?video:audio;
 audio.pause();video.pause();video.removeAttribute('src');audio.removeAttribute('src');
 video.hidden=item.kind!=='video';$('#audioArt').classList.toggle('visible',item.kind==='audio');
 const url=urls.get(item.id);m.src=url;m.currentTime=lastProgress.get(item.id)||0;m.volume=Number($('#volume').value);
 $('#playerTitle').textContent=safeName(item.name);$('#controlTitle').textContent=safeName(item.name);$('#audioTitle').textContent=safeName(item.name);
 $('#playerOverlay').classList.add('open');$('#playerOverlay').setAttribute('aria-hidden','false');
 m.play().catch(()=>updatePlay());updatePlay();
}
function updatePlay(){const playing=current>=0&&!media().paused;$('#playPause').textContent=playing?'Ⅱ':'▶';$('#centerPlay').textContent=playing?'Ⅱ':'▶';$('#centerPlay').style.opacity=playing?'0':'1'}
function closePlayer(){if(current>=0){lastProgress.set(items[current].id,media().currentTime||0);render()}video.pause();audio.pause();$('#playerOverlay').classList.remove('open');$('#playerOverlay').setAttribute('aria-hidden','true')}
function captureThumb(item){
 if(item.kind!=='video')return;
 const temp=document.createElement('video');temp.muted=true;temp.preload='metadata';temp.src=urls.get(item.id);
 temp.addEventListener('loadeddata',()=>{try{temp.currentTime=Math.min(2,temp.duration/4||0.5)}catch{}},{once:true});
 temp.addEventListener('seeked',()=>{try{const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(temp,0,0,480,270);item.thumb=c.toDataURL('image/jpeg',.72);render()}catch{}temp.removeAttribute('src');temp.load()},{once:true});
 temp.addEventListener('error',()=>{temp.removeAttribute('src')},{once:true});
}
input.addEventListener('change',()=>{[...input.files].forEach(file=>{const kind=file.type.startsWith('video/')?'video':file.type.startsWith('audio/')?'audio':null;if(!kind)return;const item={id:crypto.randomUUID(),file,name:file.name,kind};items.push(item);urls.set(item.id,URL.createObjectURL(file));captureThumb(item)});input.value='';render()});
$('#closePlayer').addEventListener('click',closePlayer);
$('#playPause').addEventListener('click',()=>{if(current<0)return;const m=media();m.paused?m.play().catch(()=>{}):m.pause()});
$('#centerPlay').addEventListener('click',()=>$('#playPause').click());
$('#backBtn').addEventListener('click',()=>{if(current>=0)media().currentTime=Math.max(0,media().currentTime-10)});
$('#forwardBtn').addEventListener('click',()=>{if(current>=0)media().currentTime=Math.min(media().duration||Infinity,media().currentTime+10)});
$('#seek').addEventListener('input',()=>{if(current>=0&&Number.isFinite(media().duration))media().currentTime=Number($('#seek').value)/1000*media().duration});
$('#volume').addEventListener('input',()=>{audio.volume=video.volume=Number($('#volume').value)});
$('#fullScreen').addEventListener('click',()=>{const target=items[current]?.kind==='video'?video:$('#playerMedia');if(document.fullscreenElement)document.exitFullscreen?.();else target.requestFullscreen?.()});
[video,audio].forEach(m=>{m.addEventListener('play',updatePlay);m.addEventListener('pause',updatePlay);m.addEventListener('timeupdate',()=>{if(current<0||m!==media())return;$('#seek').value=m.duration?m.currentTime/m.duration*1000:0;$('#currentTime').textContent=fmt(m.currentTime);$('#duration').textContent=fmt(m.duration);lastProgress.set(items[current].id,m.currentTime)});m.addEventListener('ended',updatePlay)});
$('#searchBtn').addEventListener('click',()=>{$('#searchOverlay').classList.add('open');$('#searchInput').focus()});
$('#closeSearch').addEventListener('click',()=>$('#searchOverlay').classList.remove('open'));
$('#searchInput').addEventListener('input',e=>{const q=e.target.value.toLowerCase();const results=items.map((item,i)=>({item,i})).filter(x=>x.item.name.toLowerCase().includes(q));const box=$('#searchResults');box.innerHTML='';results.forEach(x=>box.append(makeCard(x.item,x.i,x.item.kind==='audio')))});
document.querySelectorAll('.nav-link').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(b=>b.classList.remove('active'));btn.classList.add('active');view=btn.dataset.view;render();if(view==='home')window.scrollTo({top:0,behavior:'smooth'})}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePlayer();$('#searchOverlay').classList.remove('open')}});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();