
import { makeSea } from './sea.js';

const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- dati ---------- */
let Q=[],pool=[],hist=[],cur=-1,onlyMe=false,startIdx=-1;
const idxOfPath=p=>{const m=/-(\d+)\/?$/.exec(p);return m?Q.findIndex(q=>q.id===+m[1]):-1;};
async function load(){
  const r=await fetch('/quotes.json');
  const rd=r.body.getReader();let got=0,chunks=[];
  for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;
    $('#loading').textContent='Raccolgo le gocce… '+Math.round(got/1024)+' KB';}
  const txt=new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
  Q=JSON.parse(txt);
  $('#loading').textContent=Q.length+' gocce raccolte dal 1999';
  $('#enter').disabled=false;
  buildPool();
  const id=+document.body.dataset.id||0;startIdx=id?Q.findIndex(q=>q.id===id):-1;
  // atterraggio diretto su una goccia: la citazione è già nella pagina, niente intro
  if(startIdx>=0&&$('#intro').classList.contains('gone')){cur=startIdx;syncReel();}
}
function buildPool(){pool=Q.map((q,i)=>i).filter(i=>(onlyMe?Q[i].a==='NowHere':true)&&Q[i].t.length<=520);}
const fold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

/* ---------- citazione ---------- */
function render(i){
  cur=i;syncPrev();const q=Q[i],qt=$('#qt'),qa=$('#qa');
  qt.textContent='';qa.classList.remove('on');
  const n=q.t.length;qt.className=n<110?'s':n<300?'m':'l';
  let k=0;
  q.t.split('\n').forEach((line,li)=>{
    if(li)qt.appendChild(document.createTextNode('\n'));
    line.split(/(\s+)/).forEach(tok=>{
      if(!tok)return;
      if(/^\s+$/.test(tok)){qt.appendChild(document.createTextNode(' '));return;}
      const s=document.createElement('span');s.className='w';s.textContent=tok;
      s.style.animationDelay=Math.min(k++*0.06,2.4)+'s';qt.appendChild(s);
    });
  });
  // autore cliccabile: porta all'elenco delle sue gocce (/goccia/<autore>/)
  qa.textContent='— ';
  const al=document.createElement('a');al.href=q.u.split('/').slice(0,3).join('/')+'/';al.textContent=q.a;qa.appendChild(al);
  if(q.f){const sr=document.createElement('span');sr.className='src';sr.textContent=' ('+q.f+')';qa.appendChild(sr);}
  const num=document.createElement('span');num.id='qn';num.textContent='goccia '+q.id+' di '+Q.length;qa.appendChild(num);
  qa.classList.toggle('me',q.a==='NowHere');
  requestAnimationFrame(()=>qa.classList.add('on'));
  $('#quote').scrollTop=0;
  document.title='“'+q.t.split(/\s+/).slice(0,8).join(' ')+'…” — '+q.a+' · L\'Oceano nella Goccia';
  if(typeof syncReel==='function')syncReel();
}
// la freccia ← torna alla goccia precedente: spenta finché non ce n'è una
function syncPrev(){const b=document.querySelector('#prev');if(b)b.disabled=!hist.length;}
function pick(){
  if(!pool.length)buildPool();
  let i;do{i=pool[Math.floor(Math.random()*pool.length)];}while(pool.length>1&&i===cur);
  return i;
}
let pending=null;
function show(i,push=true,url='push'){
  if(push&&cur>=0)hist.push(cur);
  try{if(url==='push')history.pushState({i},'',Q[i].u);else if(url==='replace')history.replaceState({i},'',Q[i].u);}catch(e){}
  pending=i;
  if(!sea||!sea.drop(()=>{render(pending);}))render(i);
}

/* ---------- archivio ---------- */
let shown=0,res=[];
function search(){
  const f=fold($('#q').value.trim());
  res=Q.map((q,i)=>i).filter(i=>(!onlyMe||Q[i].a==='NowHere')&&(!f||fold(Q[i].t+' '+Q[i].a).includes(f)));
  shown=0;$('#list').textContent='';more();
}
function more(){
  const ul=$('#list');ul.querySelector('#moreli')?.remove();
  if(!res.length){const li=document.createElement('li');li.className='empty';li.textContent='Nessuna goccia trovata.';ul.appendChild(li);}
  res.slice(shown,shown+80).forEach(i=>{
    const li=document.createElement('li'),b=document.createElement('a'),a=document.createElement('i');b.href=Q[i].u;
    const t=Q[i].t.replace(/\n/g,' ');b.textContent=t.length>170?t.slice(0,170)+'…':t;
    a.textContent=Q[i].a;if(Q[i].a==='NowHere')a.className='me';b.appendChild(a);
    b.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();toggleArch(false);show(i);};li.appendChild(b);ul.appendChild(li);
  });
  shown+=80;
  $('#count').textContent=res.length+(res.length===1?' goccia':' gocce')+(onlyMe?' di NowHere':'');
  if(shown<res.length){const li=document.createElement('li');li.id='moreli';const b=document.createElement('button');
    b.className='b main';b.id='more';b.textContent='Mostra altre';b.onclick=more;li.appendChild(b);ul.appendChild(li);}
}
function toggleArch(on){$('#arch').classList.toggle('on',on);$('#arch').setAttribute('aria-hidden',!on);if(on){search();setTimeout(()=>$('#q').focus(),300);}}

/* ---------- eventi ---------- */
function enter(){
  $('#intro').classList.add('gone');$('#stage').classList.add('on');$('#bar').classList.add('on');$('#top').classList.add('on');
  sea&&sea.dive();
  if(startIdx>=0)show(startIdx,false,'none');else show(pick(),false,'replace');
}
$('#enter').onclick=enter;
$('#next').onclick=()=>show(pick());
$('#prev').onclick=()=>{if(hist.length)show(hist.pop(),false);};
syncPrev();
addEventListener('popstate',()=>{const i=idxOfPath(location.pathname);if(i>=0&&i!==cur&&$('#intro').classList.contains('gone'))show(i,false,'none');});
$('#mine').onclick=e=>{onlyMe=!onlyMe;e.currentTarget.setAttribute('aria-pressed',onlyMe);buildPool();if(onlyMe&&Q[cur]?.a!=='NowHere')show(pick());if($('#arch').classList.contains('on'))search();};
/* ---------- modale di condivisione ---------- */
const shareURL=()=>location.origin+Q[cur].u;
const shareText=q=>'“'+q.t+'”\n— '+q.a;
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('on');setTimeout(()=>$('#toast').classList.remove('on'),1800);}
function shareOpen(on){
  if(on){const q=Q[cur];if(!q)return;const x=q.t.replace(/\s+/g,' ');
    $('#shareq').textContent='“'+(x.length>140?x.slice(0,139)+'…':x)+'” — '+q.a;
    $('#sharenative').hidden=!navigator.share;syncReel();}
  $('#sharebox').hidden=!on;if(on)$('#shareclose').focus();
}
$('#shareBtn').onclick=()=>shareOpen(true);
$('#shareclose').onclick=()=>shareOpen(false);
$('#sharebox').addEventListener('click',e=>{if(e.target.id==='sharebox')shareOpen(false);});
$('#sharenative').onclick=async()=>{const q=Q[cur];if(!q)return;
  try{await navigator.share({title:"L'Oceano nella Goccia",text:shareText(q),url:shareURL()});shareOpen(false);}catch(e){}};
$('#copy').onclick=async()=>{const q=Q[cur];if(!q)return;shareOpen(false);
  try{await navigator.clipboard.writeText(shareText(q)+'\n'+shareURL());toast('Copiata');}catch(e){toast('Copia non disponibile qui');}};
$('#reel').addEventListener('click',()=>shareOpen(false));
$('#open').onclick=()=>toggleArch(true);
$('#close').onclick=()=>toggleArch(false);
let st;$('#q').oninput=()=>{clearTimeout(st);st=setTimeout(search,160);};
addEventListener('keydown',e=>{
  if(!$('#sharebox').hidden||!$('#recbox').hidden)return;
  if(e.key===' '&&/^(BUTTON|A)$/.test(e.target.tagName))return;
  if(e.target.tagName==='INPUT'){if(e.key==='Escape')toggleArch(false);return;}
  if($('#intro').classList.contains('gone')){
    if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();show(pick());}
    if(e.key==='ArrowLeft'&&hist.length)show(hist.pop(),false);
    if(e.key==='Escape')toggleArch(false);
  }else if(e.key==='Enter'&&!$('#enter').disabled)enter();
});

/* ---------- reel 15 secondi ---------- */
let recBusy=false,recBlob=null,recName='',recURL='';
const canRec=!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream);
const dl=canRec;
document.fonts&&document.fonts.ready.then(()=>syncReel());
function pickMime(){for(const m of['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'])
  if(MediaRecorder.isTypeSupported(m))return m;return '';}
const SERIF='"Cormorant Garamond",Garamond,"Times New Roman",serif';
const RW=1080,RH=1920,BOT=RH-300,SPEED=38;
function layout(g,q){
  const n=q.t.length,size=n<110?88:n<300?64:48,lh=size*1.27,maxW=RW-170;
  g.font='italic '+size+'px '+SERIF;
  const lines=[];
  q.t.split('\n').forEach(par=>{let line=[];
    par.split(/\s+/).filter(Boolean).forEach(w=>{const test=line.concat(w).join(' ');
      if(line.length&&g.measureText(test).width>maxW){lines.push(line);line=[w];}else line.push(w);});
    if(line.length)lines.push(line);});
  const space=g.measureText(' ').width,words=[];let k=0;
  const top=RH*0.43;
  lines.forEach((ln,li)=>{const lw=g.measureText(ln.join(' ')).width;let x=(RW-lw)/2;
    ln.forEach(w=>{words.push({w,x,y:top+li*lh,i:k++});x+=g.measureText(w).width+space;});});
  return{size,words,authorY:top+lines.length*lh+size*0.55,n:k};
}
const mg=document.createElement('canvas').getContext('2d');
function plan(q){
  const L=layout(mg,q),dist=Math.max(0,L.authorY+46+40-BOT);
  const T=dist?Math.max(15,Math.ceil(2+dist/SPEED+4)):15;
  return{L,dist,T,ok:T<=60};
}
function glyph(g,txt,x,y,a,font,fill,sw){if(a<=0)return;g.globalAlpha=Math.min(a,1);g.font=font;
  g.shadowColor='rgba(3,11,26,.9)';g.shadowBlur=30;g.lineWidth=sw;g.strokeStyle='rgba(10,38,74,.85)';g.strokeText(txt,x,y);
  g.shadowBlur=0;g.fillStyle=fill;g.fillText(txt,x,y);}
function cacheText(L){
  const c=document.createElement('canvas');c.width=RW;c.height=Math.ceil(L.authorY+30);
  const x=c.getContext('2d');x.textBaseline='alphabetic';x.lineJoin='round';
  const f='italic '+L.size+'px '+SERIF;for(const w of L.words)glyph(x,w.w,w.x,w.y,1,f,'#e9eff7',7);
  return c;
}
/* Citazione e firma sempre visibili, dal primo all'ultimo fotogramma: si legge subito
   (anteprima di WhatsApp, storie) e il loop è continuo. Le gocce lunghe scorrono lentamente. */
function drawFrame(g,lx,P,cache,q,t){
  const {L,dist}=P;
  const off=dist?Math.min(Math.max((t-2)*SPEED,0),dist):0;
  lx.clearRect(0,0,RW,RH);lx.globalAlpha=1;lx.drawImage(cache,0,-off);
  lx.textBaseline='alphabetic';lx.lineJoin='round';lx.textAlign='center';
  glyph(lx,'— '+q.a,RW/2,L.authorY+46-off,1,'500 46px '+SERIF,'#8be6ff',6);
  lx.textAlign='left';lx.globalAlpha=1;
  if(dist){lx.save();lx.globalCompositeOperation='destination-in';
    const gr=lx.createLinearGradient(0,0,0,RH),s=v=>v/RH;
    gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(s(RH*.28),'rgba(0,0,0,0)');gr.addColorStop(s(RH*.36),'#000');
    gr.addColorStop(s(BOT-50),'#000');gr.addColorStop(s(BOT+60),'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0)');
    lx.fillStyle=gr;lx.fillRect(0,0,RW,RH);lx.restore();}
  g.globalAlpha=1;g.drawImage(lx.canvas,0,0);
  g.save();g.textBaseline='alphabetic';g.lineJoin='round';g.textAlign='center';
  glyph(g,"L'Oceano nella Goccia",RW/2,RH-190,1,'italic 54px '+SERIF,'#dfe7f2',6);
  glyph(g,'pensieri raccolti da NowHere dal 1999',RW/2,RH-135,.85,'30px '+SERIF,'#9fb3cc',5);
  g.restore();
}
function fitsReel(q){return !!q&&plan(q).ok;}
function syncReel(){$('#reel').hidden=!(dl&&cur>=0&&fitsReel(Q[cur]));}
function recMsg(s){$('#recmsg').textContent=s;}
/* Encoder: WebCodecs + mediabunny scrive un MP4 vero, con la durata giusta nell'intestazione
   (MediaRecorder produce file "a frammenti" che Instagram e WhatsApp tagliano ai primi secondi). */
const FPS=30;
async function makeEncoder(cv){
  if(window.VideoEncoder){
    try{
      const M=await import('mediabunny');
      if(await M.canEncodeVideo('avc',{width:RW,height:RH})){
        const target=new M.BufferTarget();
        const output=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target});
        const src=new M.CanvasSource(cv,{codec:'avc',bitrate:8e6,keyFrameInterval:1});
        output.addVideoTrack(src,{frameRate:FPS});
        await output.start();
        let last=-1,pending=Promise.resolve(),busy=false;
        return{
          start(){},
          frame(t){const k=Math.round(t*FPS);if(k<=last||busy)return;last=k;busy=true;
            pending=src.add(k/FPS,1/FPS).finally(()=>{busy=false;});},
          async stop(){await pending;await output.finalize();return new Blob([target.buffer],{type:'video/mp4'});}
        };
      }
    }catch(e){console.log('WebCodecs non disponibile, uso MediaRecorder',e);}
  }
  const mt=pickMime();
  const mr=new MediaRecorder(cv.captureStream(FPS),mt?{mimeType:mt,videoBitsPerSecond:9e6}:{videoBitsPerSecond:9e6});
  const parts=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data);};
  return{
    start(){mr.start(250);},
    frame(){},
    stop(){return new Promise(r=>{mr.onstop=()=>r(new Blob(parts,{type:mt?mt.split(';')[0]:'video/webm'}));mr.stop();});}
  };
}
$('#reel').onclick=async()=>{
  if(recBusy||!sea||cur<0||!fitsReel(Q[cur]))return;recBusy=true;
  const q=Q[cur],pill=$('#recpill');
  pill.hidden=false;pill.textContent='● Preparo la scena…';document.body.classList.add('rec');
  const fail=()=>{recBusy=false;pill.hidden=true;document.body.classList.remove('rec');
    $('#toast').textContent='Registrazione non disponibile qui';$('#toast').classList.add('on');setTimeout(()=>$('#toast').classList.remove('on'),2000);};
  try{await document.fonts.load('italic 60px "Cormorant Garamond"');await document.fonts.load('500 46px "Cormorant Garamond"');}catch(e){}
  const P=plan(q),cache=cacheText(P.L),T=P.T;
  const cv=document.createElement('canvas');cv.width=RW;cv.height=RH;const g=cv.getContext('2d');
  const lc=document.createElement('canvas');lc.width=RW;lc.height=RH;const lx=lc.getContext('2d');
  let enc;try{enc=await makeEncoder(cv);}catch(e){console.log(e);return fail();}
  let t0=null,tc=0,reveal=null,dropped=false,done=false;
  const finish=async()=>{
    let blob;try{blob=await enc.stop();}catch(e){console.log(e);return fail();}
    pill.hidden=true;document.body.classList.remove('rec');recBusy=false;recBlob=blob;
    recName='oceano-nella-goccia-'+q.id+(blob.type.includes('mp4')?'.mp4':'.webm');
    if(recURL)URL.revokeObjectURL(recURL);recURL=URL.createObjectURL(recBlob);
    $('#recshare').hidden=!canShareFile();
    $('#recvid').src=recURL;recMsg('Ecco il tuo reel di '+T+' secondi.');$('#recbox').hidden=false;$('#recvid').play().catch(()=>{});
  };
  await sea.startRec(720,1280,(src,now)=>{
    if(done)return;
    if(t0===null){t0=now;enc.start();}
    const t=Math.min((now-t0)/1000,T);tc=t;
    if(!dropped&&t>.9){if(sea.drop(()=>{reveal=tc;}))dropped=true;else if(reduce||t>4){dropped=true;reveal=t;}}
    g.globalAlpha=1;g.drawImage(src,0,0,RW,RH);
    drawFrame(g,lx,P,cache,q,t);
    enc.frame(t);
    pill.textContent='● Registrazione '+Math.max(0,Math.ceil(T-t))+' s';
    if(t>=T){done=true;sea.stopRec();setTimeout(finish,120);}
  });
};
$('#recclose').onclick=()=>{$('#recbox').hidden=true;$('#recvid').pause();};
function recFile(){return new File([recBlob],recName,{type:recBlob.type});}
function canShareFile(){try{return !!(recBlob&&navigator.canShare&&navigator.canShare({files:[recFile()]}));}catch(e){return false;}}
$('#recshare').onclick=async()=>{
  try{await navigator.share({files:[recFile()],title:"L'Oceano nella Goccia"});recMsg('Condiviso. Buona storia!');}
  catch(e){recMsg(e&&e.name==='AbortError'?'Condivisione annullata.':'Non riesco a condividere: prova con Scarica.');}
};
$('#recsave').onclick=()=>{
  if(!recBlob)return;
  const a=document.createElement('a');a.href=recURL;a.download=recName;document.body.appendChild(a);a.click();a.remove();
  recMsg('Video scaricato. Pronto per la tua storia o il tuo reel.');
};

/* ---------- oceano 3D ---------- */
let sea=null;
try{sea=makeSea($('#sea'),reduce);if($('#intro').classList.contains('gone'))sea.dive(true);}catch(e){console.log('WebGL non disponibile',e);}

load().catch(e=>{$('#loading').textContent='Non riesco a raccogliere le gocce.';console.log(e);});

/* ---------- menu (hamburger su mobile) ---------- */
const burger=$('#burger'),menu=$('#menu');
function menuOpen(on){menu.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);}
burger.onclick=e=>{e.stopPropagation();menuOpen(!menu.classList.contains('open'));};
menu.addEventListener('click',e=>{if(e.target.closest('.mi')&&e.target.id!=='mine')menuOpen(false);});
addEventListener('click',e=>{if(menu.classList.contains('open')&&!e.target.closest('#menu'))menuOpen(false);});
addEventListener('keydown',e=>{if(e.key==='Escape'){menuOpen(false);shareOpen(false);}});
