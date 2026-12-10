(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var pad=function(n,l){n=String(n);while(n.length<l)n='0'+n;return n};

/* ---------- Scroll Sequenz ---------- */
// Alles in Blender gerendert (Cycles): Aufbau mit echter 3D-Kamerafahrt, frontale Standzeit mit Sanierung,
// Abbau mit Rückfahrt der Kamera. Es wird immer genau ein Bild gezeigt, kein Überblenden.
var F=window.NEUMANN_SEQ, N=F.frames, scrolly=$('#scrolly'), stage=$('.stage'), canvas=$('#seq'), ctx=canvas.getContext('2d');
var mobile=window.matchMedia('(max-width:860px)'), dir=mobile.matches?'m':'d';
var ZZ=F.z||[0.012,0.2,0.5,0.66,0.95], Z0=ZZ[0], Z1=ZZ[1], A1=ZZ[2], B1=ZZ[3], C1=ZZ[4]; // Startansicht, Anflug von oben, Aufbau, Standzeit, Abbau (Anteile der Scrollstrecke, in frames.js als z überschreibbar)
function lvl(i){return Math.min(1,i/((F.full||N)-1))*F.levels} // Gerüstlage zum Bild (frames.js: full = Bild, an dem die oberste Lage steht)
var phases=$$('.phases li').map(function(el){return{el:el,a:+el.dataset.a,b:+el.dataset.b,hero:el.classList.contains('is-hero')}});
var hero=$('.hero'), meterNum=$('#meterNum'), meterBar=$('#meterBar'), meterPct=$('#meterPct'), cue=$('#scrollcue'), loader=$('#loader'), loaderBar=$('#loader i'), nav=$('#nav');
var V='?v='+F.v, cur=0, target=0, needs=true;
function set(prefix,n){return{p:prefix,len:n,img:new Array(n),ok:new Array(n),n:0,hq:[],hqOk:[]}}
var NA=F.aframes, AF=set('a',NA), ND=F.dframes, B=set('b',N), Dn=set('d',ND), plateOld=new Image(), plateNew=new Image(), over=new Image(), statics=0;
var city=new Image(), cityOk=false, live=false;
// Bildformat: AVIF (ein Drittel der Größe), sonst die alten WebP Bilder
var avif=null;(function(){var t=new Image();t.onload=function(){avif=t.width>0};t.onerror=function(){avif=false};
  t.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='})();
function frameUrl(S,i){var n=S.p+'_'+pad(i+1,3);return avif&&F.avif?'assets/seq/'+dir+'a/'+n+'.avif'+V:'assets/seq/'+dir+'/'+n+'.webp'+V}
// Scharfe Stufe: auf großen Bildschirmen (Retina, 4K) lädt rund um die aktuelle Stelle zusätzlich das 2560 px Bild.
// Beim Scrollen sieht man die schnelle Stufe. Bleibt man kurz stehen (140 ms), laden das Bild und seine Nachbarn scharf. Höchstens 24 scharfe Bilder im Speicher.
var HQ={c:null,ci:0,act:0,max:24,win:6,tm:0};
function hqOn(){return revealed&&F.hq&&avif&&!mobile.matches&&canvas.width>2050}
function hqWant(S,i){if(!hqOn())return;HQ.c=S;HQ.ci=i;hqLater()}
function hqLater(){clearTimeout(HQ.tm);HQ.tm=setTimeout(hqPump,140)}
function hqPump(){var S=HQ.c;if(!S)return;var lim=queue.length?2:4;
  for(var d=0;d<=HQ.win&&HQ.act<lim;d++){for(var sg=0;sg<2&&HQ.act<lim;sg++){var k=HQ.ci+(sg?-d:d);if(k<0||k>=S.len||S.hq[k])continue;
    (function(S,k){var im=new Image();S.hq[k]=im;HQ.act++;
      var ok=function(){HQ.act--;if(S.hq[k]!==im)return hqLater();S.hqOk[k]=true;if(HQ.c===S&&Math.abs(k-HQ.ci)<2)needs=true;hqTrim();hqLater()};
      im.src='assets/seq/dh/'+S.p+'_'+pad(k+1,3)+'.avif'+V;
      if(im.decode)im.decode().then(ok,function(){HQ.act--;hqLater()});else{im.onload=ok;im.onerror=function(){HQ.act--;hqLater()}}
    })(S,k)}}
}
function hqTrim(){var all=[];SEQS.forEach(function(S){for(var k=0;k<S.len;k++)if(S.hqOk[k])all.push([S,k])});if(all.length<=HQ.max)return;
  var dist=function(e){return e[0]===HQ.c?Math.abs(e[1]-HQ.ci):1e6+e[1]};all.sort(function(a,b){return dist(b)-dist(a)});
  for(var j=0;j<all.length-HQ.max;j++){var S=all[j][0],k=all[j][1];S.hq[k]=null;S.hqOk[k]=false}}
function pick(S,i){hqWant(S,i);return S.hqOk[i]?S.hq[i]:S.img[i]}
// Reihenfolge grob nach fein über alle drei Abschnitte: erst jedes 16. Bild, dann jedes 8. usw. So gibt es überall früh ein Bild.
var SEQS=[AF,B,Dn], queue=[], seen=[{},{},{}];
[16,8,4,2,1].forEach(function(st){SEQS.forEach(function(S,k){for(var i=0;i<S.len;i+=st){if(!seen[k][i]){seen[k][i]=1;queue.push([S,i])}}if(!seen[k][S.len-1]){seen[k][S.len-1]=1;queue.push([S,S.len-1])}})});
var isCrit=function(S,i,st){return i%st===0||i===S.len-1};
var need={2:0,4:0,8:0},have={2:0,4:0,8:0};SEQS.forEach(function(S){for(var i=0;i<S.len;i++){if(isCrit(S,i,2))need[2]++;if(isCrit(S,i,4))need[4]++;if(isCrit(S,i,8))need[8]++}});
// Ladebildschirm wartet auf das Startvideo, Startbild der Animation, Verkehr, Schrift und jedes 8. Scroll Bild (oben läuft zuerst das Video). Der Rest lädt danach in Scroll Reihenfolge.
var extra=0, EXTRA=4, T0=performance.now(), active=0, revealed=false;
var L=window.NeumannLoad||{set:function(){},finish:function(){}};
function report(){
  var p=(have[8]+extra)/(need[8]+EXTRA), el=performance.now()-T0;if(!revealed)L.set(p*0.999);
  if(revealed)return;
  if(p>=1||el>6000){revealed=true;L.finish();afterReveal()}
}
function exDone(){extra++;report()}
/* Startvideo: Drohnenflug um den Siemens Turm. Läuft ohne Ton sofort, der Ladebildschirm wartet höchstens 3,5 s darauf. */
var hvBox=$('#hv'), hv=$('#heroVideo'), hvDone=false, hvA=-1;
function hvOk(){if(hvDone)return;hvDone=true;exDone()}
if(hv&&hv.getAttribute('src')){
  hv.addEventListener('playing',function(){hvBox.classList.add('is-play');hvOk()});hv.addEventListener('error',hvOk);
  if(!hv.paused&&hv.readyState>2){hvBox.classList.add('is-play');hvOk()}
  setTimeout(hvOk,3500);
}else setTimeout(hvOk,0);
// Bildunterschrift wechselt mit den Einstellungen des Ambient Videos (Zeiten aus ../15_Hero_Video/ambient_titel.json)
var HV_CAPS=[{"t":0,"a":"Siemens AG, Berlin","b":"Fluchttreppenturm, 65 m"},{"t":6.6,"a":"Berlin","b":"Unser Revier seit 1990"},{"t":11.8,"a":"Allee der Kosmonauten, Berlin","b":"Neubau, rundum eingerüstet"},{"t":17.5,"a":"Allee der Kosmonauten, Berlin","b":"Fassadengerüst über alle Geschosse"},{"t":22.7,"a":"Allee der Kosmonauten, Berlin","b":"Fassadengerüst über alle Geschosse"},{"t":27.9,"a":"Siemens AG, Berlin","b":"Fluchttreppenturm, 65 m"}], hvCap=$('#hvCap'), hvCi=0;
if(hv&&hvCap)hv.addEventListener('timeupdate',function(){var t=hv.currentTime,i=0;for(var k=0;k<HV_CAPS.length;k++)if(t>=HV_CAPS[k].t)i=k;if(i===hvCi)return;hvCi=i;var c=HV_CAPS[i];if(hvCap.querySelector('b').textContent===c.a&&hvCap.querySelector('em').textContent===c.b)return;hvCap.classList.add('is-swap');setTimeout(function(){hvCap.querySelector('b').textContent=c.a;hvCap.querySelector('em').textContent=c.b;hvCap.classList.remove('is-swap')},350)});
function heroVideo(){
  if(!hvBox)return;var a=clamp(1-(cur-0.006)/0.03,0,1);
  if(a!==hvA){hvA=a;hvBox.style.opacity=a;hvBox.style.visibility=a?'':'hidden';stage.classList.toggle('is-video',a>0.5)}
  if(!hv||!hv.getAttribute('src'))return;
  var want=a>0&&stageOn&&!document.hidden;
  if(want&&hv.paused){var p=hv.play();if(p&&p.catch)p.catch(function(){})}else if(!want&&!hv.paused)hv.pause();
}
function progress(){}
function pump(){
  var lim=revealed?6:10;
  while(active<lim&&queue.length){(function(job){
    var S=job[0],i=job[1];active++;var im=new Image();im.decoding='async';
    im.onload=im.onerror=function(){active--;if(im.naturalWidth&&!S.ok[i]){S.img[i]=im;S.ok[i]=true;S.n++;if(isCrit(S,i,2))have[2]++;if(isCrit(S,i,4))have[4]++;if(isCrit(S,i,8))have[8]++}needs=true;report();pump()};
    im.src=frameUrl(S,i);
  })(queue.shift())}
}
function loadStatics(){
  [plateOld,plateNew,over].forEach(function(im){im.onload=function(){statics++;needs=true};im.onerror=function(){}});
  plateOld.src='assets/seq/alt_'+dir+'.webp'+V; plateNew.src='assets/seq/neu_'+dir+'.webp'+V; over.src='assets/seq/'+dir+'/g.webp'+V;
}
var started=false;
function startLoads(){if(started)return;started=true;loadTraffic();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(exDone,exDone);else exDone();setTimeout(report,6100);
  (function go(){if(avif===null)return setTimeout(go,10);pump()})()}
city.onload=function(){cityOk=true;needs=true;exDone()};city.onerror=exDone;city.src='assets/seq/stadt_'+dir+'.webp'+V;
function loadTraffic(){if(window.NeumannVerkehr&&!reduce&&F.verkehr!==0){ // lebender Verkehr in der Startansicht (frames.js: verkehr:0 schaltet ihn ab)
  fetch('assets/verkehr/verkehr.json'+V).then(function(r){return r.json()}).then(function(j){
    var at=new Image();at.onload=function(){NeumannVerkehr.init(j.data,at,j.atlas);live=true;needs=true;exDone()};at.onerror=exDone;at.src='assets/verkehr/atlas.webp'+V;
  }).catch(exDone);
}else exDone()}
function loadLate(){ // gleich nach dem Ladebildschirm: 3D Szenen (Drahtmodell, Logo Skulptur) und Filmvorschauen
  if(loadLate.done)return;loadLate.done=true;
  import(new URL('js/scene3d.js?v=10',document.baseURI).href).catch(function(){});
  $$('video[data-poster]').forEach(function(v){var im=new Image();im.onload=im.onerror=function(){v.poster=v.dataset.poster};im.src=v.dataset.poster});
}
// Nach dem Ladebildschirm: zuerst der Rest vom Flug von oben (dort steht man), dann 3D, dann Aufbau und Abbau, zuletzt Referenzbilder
function afterReveal(){
  loadStatics(); // Standbilder der Sanierung (groß, erst ab der Mitte der Animation gebraucht)
  var rank=function(j){return SEQS.indexOf(j[0])};queue.sort(function(a,b){return rank(a)-rank(b)});
  var late=setTimeout(loadLate,2500);(function w(){if(AF.n>=AF.len){clearTimeout(late);loadLate()}else if(!loadLate.done)setTimeout(w,200)})();
  pump();
  var wait=function(){if(queue.length||active)return setTimeout(wait,400);
    var urls=(window.NEUMANN_REFS||[]).map(function(r){return r.f});$$('[data-img]').forEach(function(li){urls.push(li.dataset.img)});
    var k=0,next=function(){if(k>=urls.length)return;var im=new Image();im.onload=im.onerror=next;im.src=urls[k++]};for(var c=0;c<4;c++)next();
  };wait();
}
startLoads();
function nearest(S,i){var L=S.len;if(S.ok[i])return i;for(var d=1;d<L;d++){if(i-d>=0&&S.ok[i-d])return i-d;if(i+d<L&&S.ok[i+d])return i+d}return -1}
function size(){var dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(stage.clientWidth*dpr);canvas.height=Math.round(stage.clientHeight*dpr);needs=true}
var T={s:1,dx:0,dy:0,w:0,h:0};
function layout(iw,ih,fc){
  var cw=canvas.width,ch=canvas.height;
  if(mobile.matches){var hh=ch*0.44;T.s=Math.max(cw/iw,hh/ih);T.dx=clamp(cw*0.5-iw*T.s*(fc==null?F.focus:fc),cw-iw*T.s,0);T.dy=ch*0.1}
  else{T.s=Math.max(cw/iw,ch/ih);T.dx=(cw-iw*T.s)/2;T.dy=(ch-ih*T.s)*0.62}
  T.w=iw*T.s;T.h=ih*T.s;
}
var drawn=false;
function draw(im,fc){layout(im.naturalWidth,im.naturalHeight,fc);ctx.drawImage(im,T.dx,T.dy,T.w,T.h);if(!drawn){drawn=true;stage.classList.add('is-drawn')}}
function render(){
  var cw=canvas.width,ch=canvas.height,fp=cur;
  ctx.fillStyle='#0c0d10';ctx.fillRect(0,0,cw,ch);
  if(fp<Z1){ // Startansicht von oben mit lebendem Verkehr, dann Sturzflug bis vor das Haus
    var fa=F.afocus||0.5;
    if(fp<Z0&&cityOk){
      var k=fp/Z0;draw(city,fa);
      var a0=AF.ok[0]?AF.img[0]:null;if(a0&&k>0){ctx.globalAlpha=k;ctx.drawImage(a0,T.dx,T.dy,T.w,T.h);ctx.globalAlpha=1}
      if(live)NeumannVerkehr.draw(ctx,T,1-k);
      return{lv:0,ph:'a',i:0};
    }
    var u=Math.max(0,(fp-Z0)/(Z1-Z0)),ai=nearest(AF,Math.round(u*(NA-1)));
    if(ai<0){if(cityOk)draw(city,fa);return{lv:0,ph:'a',i:0}}
    draw(pick(AF,ai),fa+(F.focus-fa)*Math.pow(ai/(NA-1),3));return{lv:0,ph:'a',i:ai};
  }
  if(fp<A1||statics<3&&fp<B1){ // Aufbau mit Kamerafahrt
    var bi=nearest(B,Math.round(Math.min(1,(fp-Z1)/(A1-Z1))*(N-1)));if(bi<0)return null;
    draw(pick(B,bi));return{lv:lvl(bi),ph:'b',i:bi};
  }
  if(fp<B1&&statics===3){ // Standzeit: Sanierung von oben nach unten mit harter Kante
    var w=clamp((fp-A1)/(B1-A1)*1.15-0.08,0,1);
    draw(plateOld);
    if(w>0){var y=w>=1?ch:T.dy+T.h*F.ground*w;ctx.save();ctx.beginPath();ctx.rect(0,0,cw,y);ctx.clip();ctx.drawImage(plateNew,T.dx,T.dy,T.w,T.h);ctx.restore()}
    ctx.drawImage(over,T.dx,T.dy,T.w,T.h);
    return{lv:F.levels,ph:'s',i:-1};
  }
  var t=clamp((fp-B1)/(C1-B1),0,1), di=nearest(Dn,Math.round((1-t)*(ND-1)));
  if(di<0){var b2=nearest(B,N-1);if(b2>=0)draw(B.img[b2]);return{lv:F.levels,ph:'s',i:-1}}
  draw(pick(Dn,di));var bf=Math.min(N-1,di*2);return{lv:lvl(bf),ph:t<1?'d':'e',i:bf};
}
var lastFp=-1, stageOn=true;
function onScroll(){
  var r=scrolly.getBoundingClientRect(),total=r.height-window.innerHeight,p=clamp(-r.top/total,0,1),fp=clamp(p/0.96,0,1);
  target=fp;
  if(fp!==lastFp){
    lastFp=fp;
    phases.forEach(function(s){s.el.classList.toggle('is-on',!s.hero&&fp>=s.a&&fp<s.b)});
    hero.classList.toggle('is-off',fp>0.03);
    cue.classList.toggle('is-off',fp>0.02);
  }
  var e=clamp((p-0.94)/0.06,0,1); // weicher Übergang in den nächsten Abschnitt
  stage.style.transform=e?'scale('+(1-e*0.05)+')':'';stage.style.borderRadius=e?(e*18)+'px':'';
  nav.classList.toggle('is-solid',r.bottom<80);
  stageOn=r.bottom>0;
  if(window.NeumannSound)NeumannSound.visible(r.bottom>window.innerHeight*0.3);
}
function tick(){
  var d=target-cur;if(Math.abs(d)>0.0004){cur+=d*(reduce?1:0.16);needs=true}else if(cur!==target){cur=target;needs=true}
  heroVideo();
  if(live&&cur<Z0&&stageOn&&hvA<1)needs=true;
  if(needs){needs=false;var st=render();
    if(st){if(window.NeumannSound)NeumannSound.update(st.ph,st.i);var lv=st.lv;meterNum.textContent=pad(Math.round(lv),2);
      if(mobile.matches){meterBar.style.width=(lv/F.levels*100)+'%';meterBar.style.height=''}else{meterBar.style.height=(lv/F.levels*100)+'%';meterBar.style.width=''}
      meterPct.textContent=pad(Math.round(cur*100),3)+' %';}}
  requestAnimationFrame(tick);
}
size();onScroll();tick();
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',function(){size();onScroll()});

/* ---------- Navigation ---------- */
var burger=$('#burger'), menu=$('#menu');
function closeMenu(){menu.classList.remove('is-open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Menü öffnen');document.body.style.overflow=''}
burger.addEventListener('click',function(){
  if(menu.classList.contains('is-open')){closeMenu();return}
  menu.classList.add('is-open');burger.setAttribute('aria-expanded','true');burger.setAttribute('aria-label','Menü schließen');document.body.style.overflow='hidden';
});
$$('a',menu).forEach(function(a){a.addEventListener('click',closeMenu)});

/* ---------- Text Wort für Wort einblenden ---------- */
$$('.split').forEach(function(el){
  var words=el.textContent.trim().split(/\s+/);el.textContent='';
  words.forEach(function(w,i){var o=document.createElement('span');o.className='w';var n=document.createElement('span');n.textContent=w;n.style.transitionDelay=(i*45)+'ms';o.appendChild(n);el.appendChild(o);el.appendChild(document.createTextNode(' '))});
});

if('IntersectionObserver' in window){
  var links={};$$('a',menu).forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
  var so=new IntersectionObserver(function(es){es.forEach(function(e){var l=links[e.target.id];if(l)l.classList.toggle('is-active',e.isIntersecting)})},{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(links).forEach(function(id){var el=document.getElementById(id);if(el)so.observe(el)});
  var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');ro.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
  $$('.reveal,.split,.reveal-clip').forEach(function(el){ro.observe(el)});
  var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});
  $$('[data-count]').forEach(function(el){co.observe(el)});
}else{$$('.reveal,.split,.reveal-clip').forEach(function(el){el.classList.add('is-in')})}

function count(el){
  var to=+el.dataset.count,from=to>9999?0:(to>1000?to-60:0),t0=null,dur=to>9999?1900:1400,fmt=function(v){return to>9999?Math.round(v).toLocaleString('de-DE'):Math.round(v)};
  if(reduce){el.textContent=fmt(to);return}
  function step(ts){if(!t0)t0=ts;var k=clamp((ts-t0)/dur,0,1);k=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*k);if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
}

/* ---------- Akkordeon ---------- */
$$('.acc').forEach(function(acc){
  $('.acc__btn',acc).addEventListener('click',function(){
    var open=acc.classList.contains('is-open');
    $$('.acc').forEach(function(a){a.classList.remove('is-open');$('.acc__btn',a).setAttribute('aria-expanded','false')});
    if(!open){acc.classList.add('is-open');this.setAttribute('aria-expanded','true')}
  });
});

/* ---------- Koordinaten-Raster (folgt der Maus) ---------- */
var strip=$('#coordStrip');
if(strip){
  var cImg=$('.coord__img',strip),cX=$('.coord__x',strip),cY=$('.coord__y',strip),cH=$('.coord__h',strip),cV=$('.coord__v',strip),bx=$('#cx'),by=$('#cy');
  var tx=99,ty=141,px=99,py=141,run=false;
  function place(){
    px+=(tx-px)*.12;py+=(ty-py)*.12;
    var off=parseFloat(getComputedStyle(strip).paddingLeft)||0, L=Math.max(24,px), T=Math.max(20,py);
    cImg.style.transform='translate('+(L)+'px,'+(T)+'px)';
    cH.style.transform='translateY('+(T+140)+'px)';cV.style.transform='translateX('+(L+110)+'px)';
    cX.style.transform='translate('+(L+124)+'px,'+(T+56)+'px)';cY.style.transform='translate('+(L+30)+'px,'+(T+152)+'px)';
    bx.textContent=Math.round(L);by.textContent=Math.round(T);
    if(Math.abs(tx-px)>.3||Math.abs(ty-py)>.3)requestAnimationFrame(place);else run=false;
  }
  function go(){if(!run){run=true;requestAnimationFrame(place)}}
  strip.addEventListener('mousemove',function(e){var r=strip.getBoundingClientRect();var maxX=(mobile.matches?r.width:r.width*0.64)-150;tx=clamp(e.clientX-r.left-55,24,maxX);ty=clamp(e.clientY-r.top-70,20,r.height-180);go()});
  // ohne Maus wandert das Bild langsam von selbst
  var auto=0;setInterval(function(){if(strip.matches(':hover'))return;auto+=1;var r=strip.getBoundingClientRect();var maxX=(mobile.matches?r.width:r.width*0.64)-150;tx=24+(Math.sin(auto*.7)*.5+.5)*(maxX-24);ty=20+(Math.cos(auto*.5)*.5+.5)*Math.max(10,r.height-200);go()},1600);
  place();
}

/* ---------- Leistungen: Bild folgt der Maus ---------- */
var fl=$('#svcFloat'),flImg=$('img',fl),flC=$('#svcCoord'),fx=0,fy=0,gx=0,gy=0,frun=false;
function fmove(){fx+=(gx-fx)*.16;fy+=(gy-fy)*.16;fl.style.transform='translate('+(fx+28)+'px,'+(fy-90)+'px)';flC.textContent='X '+pad(Math.round(gx),4)+' · Y '+pad(Math.round(gy),4);if(Math.abs(gx-fx)>.4||Math.abs(gy-fy)>.4)requestAnimationFrame(fmove);else frun=false}
$$('#svc li').forEach(function(li){
  li.addEventListener('mouseenter',function(){flImg.src=li.dataset.img;fl.classList.add('is-on')});
  li.addEventListener('mouseleave',function(){fl.classList.remove('is-on')});
  li.addEventListener('mousemove',function(e){gx=e.clientX;gy=e.clientY;if(!frun){frun=true;if(!fl.classList.contains('was')){fx=gx;fy=gy;fl.classList.add('was')}requestAnimationFrame(fmove)}});
});

/* ---------- Referenzen ---------- */
var refs=window.NEUMANN_REFS||[], tabs=$('#tabs'), grid=$('#grid'), cats=['Highlights'], lb=$('#lightbox');
var HI=['Alte Försterei Union','Friedenauer Höhe','Siemens AG','Unter den Linden','Charité','An der Mole','HTW Berlin','Wilkestraße'];
refs.forEach(function(r){if(cats.indexOf(r.k)<0)cats.push(r.k)});
function list(c){if(c!=='Highlights')return refs.filter(function(r){return r.k===c});return HI.map(function(t){return refs.filter(function(r){return r.t===t})[0]}).filter(Boolean)}
function show(c){
  $$('button',tabs).forEach(function(b){b.setAttribute('aria-selected',b.dataset.c===c?'true':'false')});
  grid.innerHTML='';
  list(c).forEach(function(r,i){
    var b=document.createElement('button');b.className='tile';b.type='button';b.style.animationDelay=(i*50)+'ms';
    var im=document.createElement('img');im.loading='lazy';im.src=r.f;im.alt=(r.t||r.k)+', eingerüstet von Neumann Gerüstbau';
    var s=document.createElement('span'),sm=document.createElement('small');sm.textContent=pad(i+1,2)+' · '+r.k;s.appendChild(sm);s.appendChild(document.createTextNode(r.t||'Referenzobjekt'));
    b.appendChild(im);b.appendChild(s);
    b.addEventListener('click',function(){$('img',lb).src=r.f;$('img',lb).alt=im.alt;$('figcaption',lb).textContent=(r.t||'Referenzobjekt')+' · '+r.k;lb.hidden=false});
    grid.appendChild(b);
  });
}
cats.forEach(function(c){
  var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.c=c;b.textContent=c;
  var n=document.createElement('sup');n.textContent=list(c).length;b.appendChild(n);
  b.addEventListener('click',function(){show(c)});tabs.appendChild(b);
});
show('Highlights');
lb.addEventListener('click',function(e){if(e.target.tagName!=='IMG')lb.hidden=true});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){lb.hidden=true;closeMenu()}});

/* ---------- Anfrage per E-Mail ---------- */
var form=$('#form');
form.addEventListener('submit',function(e){
  e.preventDefault();var ok=true,d={};
  $$('input,select,textarea',form).forEach(function(f){d[f.name]=f.value.trim();var bad=f.required&&!d[f.name];f.classList.toggle('is-bad',bad);if(bad)ok=false});
  if(!ok){$('#formNote').textContent='Bitte Name und Telefonnummer ausfüllen.';return}
  var body='Guten Tag,\n\nich bitte um ein Angebot.\n\nLeistung: '+d.leistung+'\nName: '+d.name+(d.firma?'\nFirma: '+d.firma:'')+'\nTelefon: '+d.tel+'\n\n'+(d.msg||'')+'\n';
  window.location.href='mailto:info@geruestbau-neumann.de?subject='+encodeURIComponent('Anfrage '+d.leistung)+'&body='+encodeURIComponent(body);
  $('#formNote').textContent='Ihr E-Mail-Programm öffnet sich. Falls nicht, rufen Sie uns an: 030 925 14 43.';
});
var y=new Date().getFullYear();$('#year').textContent=y;$('#yearHero').textContent=y;

/* ---------- Weiches Scrollen (Lenis) ---------- */
var lenis=null;
if(window.Lenis&&!reduce){
  lenis=new window.Lenis({lerp:0.1,smoothWheel:true,wheelMultiplier:1.05});window.__lenis=lenis;
  (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id.length<2)return;var el=document.querySelector(id);if(!el)return;e.preventDefault();lenis.scrollTo(el,{offset:id==='#top'?0:-10,duration:1.4})})});
}

/* ---------- Parallax über die ganze Seite ---------- */
// data-speed: Element wandert langsamer oder schneller als die Seite, data-plx="img": Bild bewegt sich in seinem Rahmen
var plx=$$('[data-speed],[data-plx]').map(function(el){return{el:el,s:parseFloat(el.dataset.speed||'0'),img:el.dataset.plx==='img',h:el.dataset.plx==='h'}});
function parallax(){
  var vh=window.innerHeight;
  for(var k=0;k<plx.length;k++){var o=plx[k],r=(o.img||o.h?o.el.parentNode:o.el).getBoundingClientRect();
    if(r.bottom<-200||r.top>vh+200)continue;
    var c=(r.top+r.height/2-vh/2)/vh;
    if(o.img)o.el.style.transform='translate3d(0,'+(c*-9).toFixed(2)+'%,0) scale(1.18)';
    else if(o.h)o.el.style.transform='translate3d('+(c*-14).toFixed(2)+'%,0,0)';
    else o.el.style.transform='translate3d(0,'+(c*o.s*vh).toFixed(1)+'px,0)';
  }
}
if(!reduce){window.addEventListener('scroll',function(){requestAnimationFrame(parallax)},{passive:true});parallax()}

/* ---------- Imagefilm: volle Breite, Start mit Ton per Klick ---------- */
var film=$('#film'),fv=$('#filmVideo'),fp=$('#filmPlay');
if(film&&fv&&fp){
  fp.addEventListener('click',function(){
    fv.controls=true;fv.muted=false;var pr=fv.play();film.classList.add('is-playing');
    if(pr&&pr.catch)pr.catch(function(){film.classList.remove('is-playing')});
  });
  fv.addEventListener('ended',function(){film.classList.remove('is-playing');fv.controls=false;fv.currentTime=0;fv.load()});
  if('IntersectionObserver' in window){ // läuft der Film und man scrollt weg, pausiert er
    new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting&&!fv.paused)fv.pause()})},{threshold:0.2}).observe(film);
  }
}
/* ---------- Erklärfilm: Start per Klick, Kapitel springen an die Stelle ---------- */
var ex=$('#erklaert'),ev=$('#explainVideo'),ep=$('#explainPlay'),ec=[].slice.call(document.querySelectorAll('#explainCh button'));
if(ex&&ev&&ep){
  var pend=null;
  ev.addEventListener('loadedmetadata',function(){if(pend!==null){ev.currentTime=pend;pend=null}});
  var go=function(t){
    ev.controls=true;ev.muted=false;ex.classList.add('is-playing');
    if(t!==null){if(ev.readyState>=1)ev.currentTime=t;else pend=t}
    var pr=ev.play();if(pr&&pr.catch)pr.catch(function(){ex.classList.remove('is-playing')});
  };
  ep.addEventListener('click',function(){go(null)});
  ec.forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.t)})});
  ev.addEventListener('timeupdate',function(){var t=ev.currentTime;ec.forEach(function(b,i){var a=+b.dataset.t,n=ec[i+1]?+ec[i+1].dataset.t:1e9;b.classList.toggle('is-on',t>=a&&t<n)})});
  ev.addEventListener('ended',function(){ex.classList.remove('is-playing');ev.controls=false;ec.forEach(function(b){b.classList.remove('is-on')});ev.currentTime=0;ev.load()});
  ev.addEventListener('play',function(){if(fv&&!fv.paused)fv.pause()});
  if(fv)fv.addEventListener('play',function(){if(!ev.paused)ev.pause()});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting&&!ev.paused)ev.pause()})},{threshold:0.2}).observe(ex)}
}
/* ---------- Später laden: 3D Szenen (three.js) und Vorschaubilder der Filme erst kurz vor dem Sichtbarwerden ---------- */
var lazyOnce=function(el,margin,fn){if(!el)return;if(!('IntersectionObserver' in window)){fn();return}
  var o=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){o.disconnect();fn()}},{rootMargin:margin});o.observe(el)};
})();
