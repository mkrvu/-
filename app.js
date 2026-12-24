/* Набросок: сценарий урока с Людвигом. Микрофон, распознавание речи и анализ игры здесь изображены, а не работают.
   Сценарий собран из трёх действий: say (реплика), ask (вопрос с вариантами), play (кусочек на клавиатуре). */
{
const $=q=>document.querySelector(q),app=$('#app'),body=$('#body'),askBox=$('#ask'),cap=$('#cap'),keys=$('#keys'),hands=$('#hands'),sheet=$('#sheet'),B=window.Beet.s;
$('#beet').append(window.Beet.cv);
const NM=['до','до♯','ре','ре♯','ми','фа','фа♯','соль','соль♯','ля','ля♯','си'],nm=m=>NM[m%12],blk=m=>[1,3,6,8,10].includes(m%12),now=()=>performance.now()/1000,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0],plural=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c);
const S={char:2,lv:0,piece:'Ода к радости',hand:'R',fing:true,staff:false,names:true,tempo:1,voice:true,demo:false,err:0,yell:0};
let run=0,cur=null; /* run меняется при переходе, старый сценарий на этом замирает */
const live=async p=>{const r=run,v=await p;return r===run?v:new Promise(()=>{})};
const start=f=>{run++;cur=null;app.classList.remove('hear');B.ear=0;hush();mood('calm');closeSheet();f()};

/* ---------- звук ---------- */
let ac,bus;const smp={},SM={48:'C3',51:'Ds3',54:'Fs3',57:'A3',60:'C4',63:'Ds4',66:'Fs4',69:'A4',72:'C5'},clip={};
const ctx=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();bus=ac.createDynamicsCompressor();const g=ac.createGain();g.gain.value=1.6;bus.connect(g).connect(ac.destination);
 const load=(u,o,k)=>fetch(u).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(b=>o[k]=b).catch(()=>{});for(const m in SM)load(`snd/${SM[m]}.mp3`,smp,m);load('voice/stop.mp3',clip,'stop');load('voice/bravo.mp3',clip,'bravo')}
 if(ac.state==='suspended')ac.resume().catch(()=>{});return ac};
const tone=(m,vol=1)=>{if(!ac)return;const n=Object.keys(smp).map(Number).sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];if(n==null)return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=smp[n];s.playbackRate.value=2**((m-n)/12);g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+.9,.35);s.connect(g).connect(bus);s.start();s.stop(t+3)};
const beep=()=>{if(!ac||!S.voice)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=1000;g.gain.value=.16;o.connect(g).connect(ac.destination);o.start();o.stop(t+.42)};
const shout=k=>{if(!ac||!S.voice||!clip[k])return;const s=ac.createBufferSource();s.buffer=clip[k];s.connect(ac.destination);s.start()};
const TTS=window.speechSynthesis,ruVoice=()=>{const l=(TTS?.getVoices()||[]).filter(v=>/^ru/i.test(v.lang));return l.find(v=>/dmitr|pavel|yuri|юрий|дмитр|павел|male|natural/i.test(v.name)&&!/female/i.test(v.name))||l[0]};TTS?.getVoices();
const utter=t=>new Promise(r=>{const v=S.voice&&ruVoice();if(!v||!/[а-яё]/i.test(t))return r();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang='ru-RU';u.rate=1.12;u.pitch=.65;u.onend=u.onerror=r;setTimeout(r,1500+t.length*110);TTS.speak(u)});

/* ---------- реплики: {слово} закрывается плашкой и писком ---------- */
let sp=0;const hush=()=>{sp++;B.talk=0;try{TTS?.cancel()}catch(e){}};
async function speak(text){hush();const my=sp,box=document.createElement('span');cap.replaceChildren(box);const parts=text.split(/(\{.*?\})/).filter(Boolean).map(p=>{const x=p[0]==='{',a=(x?[p.slice(1,-1)]:p.split(/(?<=\s)/)).map(w=>{const i=document.createElement('i');i.textContent=w;if(x){i.className='x';i.setAttribute('aria-label','запикано')}box.append(i);return i});return{x,a,t:p}});
 for(const p of parts){if(my!==sp)return;if(p.x){p.a[0].classList.add('s');beep();B.talk=now()+.4;await sleep(430);continue}
  const said=utter(p.t),show=(async()=>{for(const w of p.a){if(my!==sp)return;w.classList.add('s');B.talk=now()+.4;await sleep(70+w.textContent.length*42)}})();let end=false;said.then(()=>end=true);await show;while(!end&&my===sp){B.talk=now()+.2;await sleep(80)}}
 if(my===sp)B.talk=0}
const say=(t,pause=350)=>live(speak(t).then(()=>sleep(pause)));
let mt;const mood=(m,ms)=>{clearTimeout(mt);app.dataset.mood=document.body.dataset.mood=m;if(ms)mt=setTimeout(()=>{app.dataset.mood=document.body.dataset.mood='calm';B.anger=0},ms)};
const ok=ms=>{B.glad=now()+ms/1000;B.hop=now()+.42;B.stop=0;B.anger=0;mood('ok',ms)};
const rage=ms=>{B.anger=3;B.stop=now()+ms/1000;mood('rage',ms);const e=$('#ava');e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')};

/* ---------- экран ---------- */
let shown=[60,72],wantNow=[],handAt=null;
const wide=()=>app.clientWidth>app.clientHeight;
const view=(v,html='')=>{app.dataset.view=v;$('#desk').className='';hands.classList.toggle('off',v!=='play');body.innerHTML=html;askBox.replaceChildren();if(v!=='play'){handAt=null;wantNow=[];app.classList.remove('flip');$('#prog').replaceChildren()}layout()};
const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="2.500" width="6" height="11.500" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500"/></svg>';
const press=async b=>{b?.classList.add('tap');await sleep(S.demo?380:170)};
function mic(onHear,label){const m=document.createElement('button');m.id='mic';m.setAttribute('aria-label',label);m.innerHTML=MIC;m.onclick=async()=>{if(app.classList.contains('hear'))return;ctx();hush();const r=run;app.classList.add('hear');B.ear=1;const s=$('#say');if(s)s.textContent='Слушаю…';await sleep(1500);if(r!==run)return;app.classList.remove('hear');B.ear=0;onHear()};return m}
/* вопрос: варианты кнопками или голосом. В наброске микрофон «слышит» первый вариант */
function choose(sel,def=0){return live(new Promise(done=>{const l=[...body.querySelectorAll(sel)];let used=false;const take=async i=>{if(used)return;used=true;ctx();await press(l[i]);hush();done(i)};l.forEach((b,i)=>b.onclick=()=>take(i));
 const t=document.createElement('span');t.id='say';t.textContent='Скажи или нажми';askBox.replaceChildren(mic(()=>take(def),'Ответить голосом'),t);if(S.demo){const r=run;setTimeout(()=>r===run&&take(def),1500)}}))}
const opts=l=>l.map(o=>`<button class="opt">${o[0]}${o[1]?`<small>${o[1]}</small>`:''}</button>`).join('');
const ask=async(q,l,def=0)=>{view('talk',opts(l));const c=choose('.opt',def);speak(q);return c};

/* ---------- клавиатура и руки ---------- */
function range(){return S.hand==='B'?[48,72]:S.hand==='L'?(wide()?[48,71]:[48,60]):wide()?[48,71]:[60,72]}
const spot={};
function layout(){app.classList.toggle('wide',wide());app.classList.toggle('tight',!wide()&&S.hand==='B');const[lo,hi]=shown=app.dataset.view==='play'?range():wide()?[48,72]:[60,72],W=[];for(let m=lo;m<=hi;m++)if(!blk(m))W.push(m);const u=100/W.length;let h='';for(const k in spot)delete spot[k];
 W.forEach((m,i)=>{spot[m]=[i*u,u];h+=`<button class="w" data-m="${m}" style="left:${i*u}%;width:${u}%" aria-label="${nm(m)}"></button>`;if(blk(m+1)&&m<hi){const x=(i+1)*u-u*.3;spot[m+1]=[x,u*.6];h+=`<button class="b" data-m="${m+1}" style="left:${x}%;width:${u*.6}%" aria-label="${nm(m+1)}"></button>`}});
 keys.innerHTML=h;label();paintWant();setTimeout(drawHands,30)}
const key=m=>keys.querySelector(`[data-m="${m}"]`);
function label(){keys.querySelectorAll('.w').forEach(k=>k.textContent=app.dataset.view!=='play'?'':S.names||+k.dataset.m%12===0?nm(+k.dataset.m):'')}
function paintWant(){keys.querySelectorAll('.want').forEach(k=>k.classList.remove('want','l'));wantNow.forEach(m=>{const k=key(m);if(k){k.classList.add('want');if(isL(m))k.classList.add('l')}})}
const isL=m=>S.hand==='L'||S.hand==='B'&&m<60;
const flash=(m,c,ms=420)=>{const k=key(m);if(!k)return;k.classList.add(c);setTimeout(()=>k.classList.remove(c),ms)};
/* рука: пять пальцев тянутся к своим клавишам, нужный окрашен и опущен */
function hand(left,base,act,W,H,K,lip){const five=[0,2,4,5,7].map(d=>base+d),kw=spot[base]?.[1]*W/100;if(!kw||!spot[base+7])return'';const fw=Math.min(kw*.64,34,K*.2),n=i=>left?5-i:i+1,X=m=>(spot[m][0]+spot[m][1]/2)*W/100,cx=X(five[2]),col=left?'#4d6bff':'#ffb000',ink=left?'#fff':'#12131a';
 const rise=[.17,.05,0,.04,.12],F=five.map((m,i)=>{const f=n(i),th=f===1,on=f===act,x=X(m)+(th?(left?-1:1)*fw*.05:0),y=K*(.79+rise[f-1])+(on?5:0),bx=th?cx+(left?1:-1)*kw*1.250:cx+(x-cx)*.72,by=K+lip*(th?1.100:.52);return{f,on,x,y,d:`M${x} ${y}Q${th?x:x+(bx-x)*.2} ${y+(by-y)*.55} ${bx} ${by}`}});
 const k0=cx-kw*1.300,k1=cx+kw*1.300,py=K+lip*.5,palm=`M${k0} ${py}Q${cx} ${py-fw*.35} ${k1} ${py}L${cx+kw*1.050} ${H+60}H${cx-kw*1.050}Z`,SK='#f1b78e',DK='#8a4526';
 return`<g>${F.map(q=>`<path d="${q.d}" stroke="${DK}" stroke-width="${fw+4}"/>`).join('')}<path d="${palm}" fill="${DK}" stroke="${DK}" stroke-width="${fw*.8+4}"/>`+F.map(q=>`<path d="${q.d}" stroke="${q.on?col:SK}" stroke-width="${fw}"/>`).join('')+`<path d="${palm}" fill="${SK}" stroke="${SK}" stroke-width="${fw*.8}"/>`+F.slice(0,-1).map((q,i)=>{const x=(k0+(k1-k0)*(i+.5)/4);return`<path d="M${x} ${py-2}v${lip*.16}" stroke="#c97f56" stroke-width="2"/>`}).join('')
 +F.map(q=>`<circle cx="${q.x}" cy="${q.y}" r="${fw*(q.on?.62:.36)}" fill="${q.on?col:'#fbe0cd'}" stroke="${q.on?'#fff':'#d99a75'}" stroke-width="${q.on?3:1.500}"/><text x="${q.x}" y="${q.y+fw*(q.on?.24:.16)}" font-size="${fw*(q.on?.72:.46)}" fill="${q.on?ink:'#8a4526'}">${q.f}</text>`).join('')+'</g>'}
function drawHands(){const W=keys.clientWidth,H=$('#piano').clientHeight,K=keys.clientHeight,lip=H-K;if(app.dataset.view!=='play'){hands.classList.add('off');return}const on=S.fing&&handAt;hands.classList.toggle('off',!on);if(!on)return;hands.setAttribute('viewBox',`0 0 ${W} ${H}`);
 hands.innerHTML=(S.hand==='B'?hand(true,48,handAt.L,W,H,K,lip):'')+hand(S.hand==='L',S.hand==='L'?48:60,handAt.f,W,H,K,lip)}
keys.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-m]');if(!k)return;e.preventDefault();ctx();hit(+k.dataset.m)});
addEventListener('keydown',e=>{const i='asdfghjk'.indexOf(e.key.toLowerCase());if(i<0||e.repeat||e.target.matches('input')||e.ctrlKey||e.metaKey)return;ctx();hit([60,62,64,65,67,69,71,72][i]-(S.hand==='L'?12:0))});
const hit=m=>{tone(m);flash(m,'down',160);cur?.(m)};

/* ---------- кусочек ---------- */
const FN={60:1,62:2,64:3,65:4,67:5};
const mk=s=>{let b=0;return s.split(' ').map(x=>{const[n,d=1]=x.split(':'),m={c:60,d:62,e:64,f:65,g:67}[n],r={m,d:+d,b,f:FN[m]};b+=+d;return r})};
const P1=mk('e e f g g f e d'),P2=mk('c c d e e:1.5 d:.5 d:2');
const EVIL=['Какого {•••••}?! ','Я глухой, и то услышал! ','Двести лет в гробу, а ты {•••••••}! ','Это {•••••}, а не музыка! ','Мои уши! Мои мёртвые {••••}! '],STRICT=['Нет. ','Ещё раз. ','Я глухой, и то услышал. ','Не спеши. '],KIND=['Почти! ','Ничего страшного. ','Бывает. ','Чуть-чуть мимо. '];
const where=(w,m)=>{const wh=x=>(x/12|0)*7+[0,0,1,1,2,3,3,4,4,5,5,6][x%12],k=Math.abs(wh(w)-wh(m))||1;return(w>m?'Правее':'Левее')+(k<5?` на ${['','одну','две','три','четыре'][k]}`:'')+`: ${nm(w)}`};
function wrong(w,m){S.err++;const h=where(w,m);flash(m,'bad',900);if(S.char===2){S.yell++;rage(1900);shout('stop');const l=EVIL[(S.yell-1)%EVIL.length];speak('СТОП! '+l+h)}else if(S.char===1){B.no=now()+.7;B.anger=2;mood('rage',900);speak(pick(STRICT)+h)}else{B.no=now()+.6;speak(pick(KIND)+h)}}
/* скрипичный стан: одна строка, текущая нота цветная */
function staffSvg(seq,i,solo){const W=body.clientWidth||360,H=solo?170:100,g=solo?16:9.500,top=solo?46:28,bt=top+g*4,step=m=>[0,0,1,1,2,3,3,4,4,5,5,6][m%12],x0=solo?W*.55:74,dx=solo?0:Math.min(74,(W-x0-20)/Math.max(1,seq.length-1));let s='';for(let k=0;k<5;k++)s+=`<path d="M12 ${top+k*g}H${W-12}" stroke="#8a8fa0"/>`;s+=`<g transform="translate(16 ${bt-g}) scale(${g/250})" fill="#12131a" stroke="none">${window.CLEF}</g>`;
 (solo?[seq[i]]:seq).forEach((n,k)=>{if(!n)return;const x=x0+k*dx,y=bt+g-step(n.m)*g/2,c=solo?'#12131a':k===i?(S.hand==='L'?'#4d6bff':'#f08a00'):k<i?'#b9bdc9':'#12131a';if(n.m===60)s+=`<path d="M${x-g*1.100} ${y}h${g*2.200}" stroke="#8a8fa0"/>`;s+=`<ellipse cx="${x}" cy="${y}" rx="${g*.62}" ry="${g*.44}" transform="rotate(-16 ${x} ${y})" fill="${c}" stroke="none"/><path d="M${x+g*.56} ${y-2}v${-g*3}" stroke="${c}" stroke-width="${solo?3:2}"/>`;if(S.names&&!solo)s+=`<text x="${x}" y="${H-5}" font-size="13" font-weight="${k===i?900:600}" text-anchor="middle" fill="${c}" stroke="none">${nm(n.m)}</text>`});
 return`<svg id="staff" class="${solo?'solo':''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Нотный стан">${s}</svg>`}
let redraw=()=>{};
/* seq: ноты; auto: играет Людвиг; mode: lanes | staff | ear | name */
function play(seq,{auto=false,mode='lanes',blind=false}={}){const sh=S.hand==='L'?-12:0;seq=seq.map(n=>({...n,m:n.m+sh,f:S.hand==='L'?6-n.f:n.f}));let i=0,pos=-2.200,last=now(),els=[],lh=0,ppb=0;const r=run;
 return live(new Promise(done=>{
 const build=()=>{const st=mode==='lanes'&&S.staff;$('#desk').classList.toggle('st',st||mode==='staff');if(mode==='staff'){body.innerHTML=staffSvg(seq,i,true);els=[];return}if(mode!=='lanes'){body.innerHTML=`<div style="display:grid;height:100%;place-content:center;padding:0 16px"><p class="big">${mode==='ear'?`Нота ${i+1} из ${seq.length}`:nm(seq[i]?.m??60)}</p></div>`;els=[];return}
  body.innerHTML=(st?staffSvg(seq,i):'')+'<div id="lanes"></div>';const L=$('#lanes'),a=L.getBoundingClientRect(),k=keys.getBoundingClientRect(),sc=1;lh=L.clientHeight;ppb=Math.max(38,lh/3.400);const X=m=>[(spot[m][0]*keys.clientWidth/100+(k.left-a.left)/sc),spot[m][1]*keys.clientWidth/100];
  for(const m of[...new Set(seq.map(n=>n.m))]){const[x,w]=X(m),d=document.createElement('div');d.className='lane';d.style.cssText=`left:${x}px;width:${w}px`;L.append(d)}
  const mkn=(n,l)=>{const[x,w]=X(n.m),d=document.createElement('div');d.className='nt'+(l||S.hand==='L'?' l':'');d.style.cssText=`left:${x+3}px;width:${w-6}px;height:${n.d*ppb-5}px`;d.textContent=S.names?nm(n.m):'';L.append(d);return d};
  els=seq.map((n,q)=>{const d=mkn(n);if(q<i)d.classList.add('hit');return{n,d}});if(S.hand==='B')for(let b=0;b<seq.at(-1).b;b+=4)els.push({n:{b,d:3.900},d:mkn({m:48,d:3.900},1)});move()};
 const move=()=>{lh=$('#lanes')?.clientHeight||lh;for(const e of els)e.d.style.transform=`translateY(${lh-(e.n.b-pos)*ppb-e.n.d*ppb+5}px)`};
 const want=()=>{const n=seq[i];wantNow=!n||blind?[]:[n.m,...(S.hand==='B'?[48]:[])];handAt=blind&&mode!=='staff'?null:n?{f:blind?0:n.f,L:5}:null;paintWant();drawHands();els.forEach((e,q)=>e.d.classList.toggle('cur',q===i))};
 redraw=()=>{if(r!==run)return;label();build();want()};
 const good=m=>{const e=els[i];flash(m,'good');e?.d.classList.add('hit');i++;if(mode==='lanes')pos=Math.max(pos,seq[i-1].b);if(!auto){mood('ok',240);B.hop=now()+.42;if(cap.firstChild&&S.lastWrong){S.lastWrong=0;hush();if(S.char===2){speak('Вот! Можешь же, {••••}!')}else speak('Вот так.')}}
  const p=$('#prog b.now');if(p&&!auto)p.style.width=i/seq.length*100+'%';if(i>=seq.length){wantNow=[];paintWant();cur=null;setTimeout(()=>done(),650)}else if(mode==='lanes'&&!S.staff)want();else redraw()};
 cur=auto?null:m=>{const n=seq[i];if(!n)return;if(m===n.m)good(m);else{S.lastWrong=1;wrong(n.m,m)}};
 build();want();
 const tick=()=>{if(r!==run||i>=seq.length)return;requestAnimationFrame(tick);const t=now(),dt=Math.min(.05,t-last);last=t;const n=seq[i];pos=Math.min(n.b,pos+dt*(auto?1.900:2.600)*S.tempo);if(mode==='lanes')move();if(auto&&pos>=n.b){tone(n.m,.9);flash(n.m,'down',220);good(n.m)}};tick();
 if(S.demo&&!auto)robot(seq,()=>i,r);
 }))}
/* в ролике за ученика играет сценарий и дважды ошибается */
async function robot(seq,at,r){let bad=new Set([2,5]);await sleep(1300);while(r===run&&at()<seq.length){const i=at();if(bad.has(i)){bad.delete(i);hit(seq[i].m+(i===2?2:-3));await sleep(3600);continue}hit(seq[i].m);await sleep(560)}}

/* ---------- фразы во время игры: любая функция это просьба к Людвигу ---------- */
function phrases(again){const row=document.createElement('div');row.className='ph';const L=[
  ['Сыграй сам',()=>start(async()=>{lesson(again,true)})],
  [S.tempo<1?'Верни темп':'Помедленнее',()=>{S.tempo=S.tempo<1?1:.55;speak(S.tempo<1?'Хорошо. Как черепаха.':'Наконец-то.')}],
  [S.staff?'Убери ноты':'Покажи ноты',()=>{S.staff=!S.staff;redraw();speak(S.staff?'Вот ноты. Не пугайся.':'Убрал. Смотри на клавиши.')}],
  [S.fing?'Убери пальцы':'Покажи пальцы',()=>{S.fing=!S.fing;drawHands();speak(S.fing?'Смотри на мою руку.':'Смелый. Давай без подсказки.')}],
  [S.hand==='L'?'Правой рукой':'Левой рукой',()=>{S.hand=S.hand==='L'?'R':'L';start(()=>lesson(again))}],
  [S.hand==='B'?'Одной рукой':'Двумя руками',()=>{S.hand=S.hand==='B'?'R':'B';start(()=>lesson(again))}],
  ['Другая пьеса',()=>library()],['Всё остальное',()=>menu()]];
 row.append(...L.map(([t,f],i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{ctx();f();if(i>0&&i<4)phrases(again)};return b}));
 askBox.replaceChildren(mic(()=>{L[2][1]();phrases(again)},'Попросить голосом'),row)}
const bars=(n,k)=>{$('#prog').innerHTML=Array.from({length:n},(_,i)=>`<i><b class="${i===k?'now':''}" style="width:${i<k?100:0}%"></b></i>`).join('')};
const stage=()=>{view('play');app.classList.toggle('flip',S.hand==='L'&&wide());layout()};

/* ---------- сценарий ---------- */
async function hello(){view('hello','<button class="go">Сесть за рояль</button>');mood('calm');S.err=S.yell=0;cap.innerHTML='<span><i class="s">Я Людвиг. Научу тебя играть.</i></span>';
 const b=body.querySelector('.go');b.onclick=async()=>{ctx();await press(b);start(meet)};if(S.demo){const r=run;setTimeout(()=>r===run&&b.click(),1800)}}
async function meet(){
 S.lv=await ask('Играл раньше?',[['Никогда'],['Немного, нот не знаю'],['Играю по нотам']]);
 if(S.lv===2){S.staff=true;S.fing=false}else{S.staff=false;S.fing=true}
 const c=await ask(['Прекрасно. Портить нечего. Как с тобой обращаться?','Обойдёмся без нот. Как с тобой обращаться?','Проверим. Как с тобой обращаться?'][S.lv],[['Ори на меня','18+, с матом'],['Строго','как в музыкалке'],['Нежно','я ранимый']]);
 S.char=2-c;if(S.char===2){rage(1100);shout('stop');await say('ОТЛИЧНО, {•••••}!',500)}else{ok(900);await say(S.char?'Поблажек не будет.':'Хорошо. Буду терпеливым.')}
 wish()}
const ART={
 ode:'<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><circle cx="60" cy="58" r="22" fill="#ff5a1f"/><g stroke="#ff5a1f" stroke-width="7"><path d="M60 24V8M36 34L25 22M84 34l11-12M26 58H10M94 58h16"/></g></svg>',
 moon:'<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><circle cx="64" cy="46" r="27" fill="#fff3c4"/><circle cx="77" cy="38" r="24" fill="#26317d"/><g fill="#fff"><circle cx="22" cy="26" r="2.500"/><circle cx="34" cy="66" r="2"/><circle cx="102" cy="68" r="2.500"/></g></svg>',
 bell:'<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><path d="M60 14c-18 0-22 16-23 30-1 12-4 17-9 22h64c-5-5-8-10-9-22-1-14-5-30-23-30z" fill="#ffcf3d"/><path d="M60 14c10 2 14 14 15 30 1 12 3 17 5 22h12c-5-5-8-10-9-22-1-14-5-30-23-30z" fill="#e59a12"/><circle cx="60" cy="74" r="8" fill="#e59a12"/><circle cx="60" cy="12" r="5" fill="#e59a12"/></svg>'};
async function wish(){view('talk',`<div class="cards"><button class="card" style="--c:#ffd23f;--t:#12131a">${ART.ode}Ода к радости<small>за 10 минут</small></button><button class="card" style="--c:#26317d;--t:#fff">${ART.moon}Лунный свет<small>за месяц</small></button><button class="card" style="--c:#0f6b52;--t:#fff">${ART.bell}Щедрик<small>за 2 дня</small></button></div><div class="pair"><button class="opt">Все ${window.PIECES.length} пьес</button><button class="opt">Реши за меня</button></div>`);
 const q=choose('.card,.opt',0);speak('Что хочешь сыграть?');const i=await q;if(i===3){wish();return library()}if(i===4)await say('Ода к радости. Её написал я. Спорить не надо.');S.piece=['Ода к радости','Лунный свет','Щедрик'][i]||'Ода к радости';plan()}
async function plan(){const ode=S.piece==='Ода к радости';view('plan',`<ol class="plan"><li>Рука на место<small>1 мин</small></li><li>Первые восемь нот<small>3 мин</small></li><li>Мелодия целиком<small>6 мин</small></li><li>Левая рука<small>завтра</small></li><li>Двумя руками<small>${ode?'послезавтра':'через неделю'}</small></li></ol><button class="go">Поехали</button>`);
 const q=choose('.go');askBox.replaceChildren();speak(`«${S.piece}». Вот план. Начнём с пяти пальцев.`);await q;lesson(0)}
async function lesson(k=0,listen=false){stage();bars(4,k);const base=S.hand==='L'?48:60,seq=k%2?P2:P1;handAt={f:0,L:0};drawHands();
 if(!k&&!listen){wantNow=[base];handAt={f:S.hand==='L'?5:1,L:5};paintWant();drawHands();body.innerHTML='<div style="display:grid;height:100%;place-content:center;padding:0 16px"><p class="big">Ставь руку, как у меня</p></div>';phrases(k);speak(S.hand==='L'?'Мизинец на до. Нажми.':'Большой палец на до. Нажми.');
  if(S.demo){const r=run;setTimeout(()=>r===run&&hit(base),2600)}
  await live(new Promise(y=>cur=m=>{if(m%12===0){cur=null;flash(m,'good');y()}else wrong(base,m)}));wantNow=[];paintWant();ok(900);await say('Жив. Рука тоже.',200)}
 phrases(k);if(!k||listen){speak('Сначала слушай.');await play(seq,{auto:true});await say('Теперь ты.',100)}else speak('Дальше сам.');
 await play(seq);win(k)}
async function win(k){ok(60000);shout('bravo');const e=S.err,y=S.yell;view('win',`<p class="big">${k?'Вся мелодия твоя':'Первые восемь нот твои'}</p><p class="sub">${e?plural(e,'ошибка','ошибки','ошибок')+(y?`, Людвиг орал ${plural(y,'раз','раза','раз')}`:''):'Ни одной ошибки'}</p><button class="go">${k?'Выучить ещё пьесу':'Следующий кусочек'}</button><button class="lnk">${y?'Отправить другу, как он на меня орал':'Поделиться роликом'}</button>`);
 const r=run;speak(S.char===2?(e?'Браво! Я почти не {••••••••}!':'Браво, {•••••}! Без ошибок!'):'Браво. Я тобой доволен.');body.querySelector('.go').onclick=()=>start(()=>{mood('calm');S.err=S.yell=0;k?wish():lesson(1)});body.querySelector('.lnk').onclick=share;
 if(S.demo)setTimeout(()=>{if(r===run)start(hello)},6500)}

/* чтение нот и игры: те же рояль и рука, меняется только пюпитр */
async function readNotes(){S.hand='R';stage();phrases(0);const s=S.staff,f=S.fing;speak('До внизу. Чем выше нота, тем правее клавиша.');bars(1,0);await play(mk('c e g d f c'),{mode:'staff',blind:true});S.staff=s;S.fing=f;done('Шесть нот прочитал','Читаешь. Кто бы мог подумать.',readNotes)}
async function echo(){S.hand='R';stage();phrases(0);bars(1,0);for(const q of['c e','e g e','c d e g']){await say('Слушай и повтори.',150);const s=mk(q);for(const n of s){await live(sleep(520));tone(n.m);B.hop=now()+.42}await live(sleep(500));speak('Повтори.');await play(s,{mode:'ear',blind:true});ok(500)}done('Слух у тебя есть','Слышишь лучше меня. Хотя это несложно.',echo)}
async function find(){S.hand='R';const n=S.names;S.names=false;stage();phrases(0);bars(1,0);speak('Я называю, ты нажимаешь.');await play(mk('c g e d f'),{mode:'name',blind:true});S.names=n;done('Пять клавиш нашёл','Нашёл. Быстрее, чем я ожидал.',find)}
function done(t,l,again){ok(60000);view('win',`<p class="big">${t}</p><button class="go">Вернуться к пьесе</button><button class="lnk">Ещё раз</button>`);speak(l);body.querySelector('.go').onclick=()=>start(()=>{mood('calm');lesson(0)});body.querySelector('.lnk').onclick=()=>start(()=>{mood('calm');again()})}

/* ---------- шторки ---------- */
const closeSheet=()=>{sheet.hidden=$('#shade').hidden=true;sheet.replaceChildren()};
const open=(t,h)=>{hush();sheet.innerHTML=`<div class="hd"><h2>${t}</h2><button class="ic" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${h}`;sheet.hidden=$('#shade').hidden=false;sheet.scrollTop=0;sheet.querySelector('.ic').onclick=closeSheet;sheet.querySelector('.ic').focus({preventScroll:true})};
$('#shade').onclick=closeSheet;addEventListener('keydown',e=>e.key==='Escape'&&closeSheet());
const I={note:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',staff:'<path d="M3 6h18M3 10h18M3 14h18M3 18h18"/><ellipse cx="13" cy="14" rx="3" ry="2.200" fill="currentColor"/>',ear:'<path d="M7 9a5.500 5.500 0 0 1 11 0c0 4-4 4.500-4 8a3 3 0 0 1-5.500 1.600M10 9a2.500 2.500 0 0 1 5 0"/>',key:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v9M15 4v9M9 13v7M15 13v7"/>',task:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8.500 12l2.500 2.500 5-5.500"/>',up:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',print:'<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>',set:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',cam:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.500 9v6l4.500-3z"/>'};
function menu(){const M=[['note','Хочу другую пьесу',window.PIECES.length+' пьес, от простых до концертных',library],['staff','Научи читать ноты','Линейки, между линейками, проверка',()=>start(readNotes)],['ear','Поиграем в эхо','Повтори за Людвигом на слух',()=>start(echo)],['key','Поиграем в «Найди клавишу»','Он называет, ты нажимаешь',()=>start(find)],['task','Что задал преподаватель?','Одно задание ждёт',homework],['up','У меня свои ноты','MusicXML, MEI, ABC или текстом',own],['print','Распечатай','Ноты или клавиатуру для стола',print],['set','Настрой под меня','Характер, темп, рука, подсказки',settings],['cam','Ролик для съёмки','Полминуты сам себя показывает',()=>{S.demo=true;S.hand='R';start(hello)}]];
 open('Попроси Людвига','<p>Любую строку можно просто сказать вслух.</p><div class="rows">'+M.map(m=>`<button><svg viewBox="0 0 24 24">${I[m[0]]}</svg><span>${m[1]}<small>${m[2]}</small></span></button>`).join('')+'</div>');sheet.querySelectorAll('.rows button').forEach((b,i)=>b.onclick=()=>{S.demo=false;ctx();M[i][3]()})}
function library(){const LV=['Любые','Начинающим','Попроще','Средние','Трудные','Очень трудные'];let lv=0;open('Что сыграем?','<input id="q" type="search" placeholder="Шопен, вальс, из «Сумерек»" aria-label="Название или композитор" autocomplete="off"><div class="seg lv">'+LV.map((l,i)=>`<button aria-pressed="${!i}">${l}</button>`).join('')+'</div><div class="rows" id="res"></div>');
 const q=$('#q'),draw=()=>{const s=q.value.trim().toLowerCase(),l=window.PIECES.filter(p=>(!lv||p[2]===lv)&&(!s||(p[0]+' '+p[1]).toLowerCase().includes(s))),R=$('#res');R.replaceChildren(...l.slice(0,60).map(p=>{const b=document.createElement('button'),t=document.createElement('span'),c=document.createElement('small');t.textContent=p[0];c.textContent=`${p[1]}, ${LV[p[2]]?.toLowerCase()||''}`;t.append(c);b.append(t);b.onclick=()=>{S.piece=p[0].replace(/, лёгкая тема/,'').replace(/[«»]/g,'');S.demo=false;ctx();start(()=>{mood('calm');plan()})};return b}));if(!l.length)R.innerHTML='<p style="margin-top:16px">Такой нет. Можно принести свои ноты.</p>'};
 q.oninput=draw;sheet.querySelectorAll('.lv button').forEach((b,i,a)=>b.onclick=()=>{lv=i;a.forEach((x,k)=>x.setAttribute('aria-pressed',k===i));draw()});draw()}
function homework(){open('Задал преподаватель','<div class="hwk"><b>Ода к радости</b><p>Такты 1–2, правая рука. «Не спеши во втором такте».</p><button class="go">Играть</button></div><p>Три чистых повтора, и Людвиг сам отметит задание и отправит преподавателю, где ты ошибался.</p><div class="rows"><button><span>Я преподаватель<small>Задать отрывок и посмотреть ошибки ученика</small></span></button></div>');sheet.querySelector('.go').onclick=()=>{S.hand='R';ctx();start(()=>{mood('calm');lesson(0)})};stub(sheet.querySelector('.rows button'))}
function own(){open('Свои ноты','<p>Загрузи файл или впиши ноты словами: до ре ми, аккорд до+ми+соль.</p><input id="mine" aria-label="Ноты словами" placeholder="ми ми фа соль"><div style="height:10px"></div><button class="go">Выбрать файл</button>');stub(sheet.querySelector('.go'))}
function print(){open('Распечатать','<div class="rows"><button><span>Ноты этой пьесы<small>С названиями и пальцами</small></span></button><button><span>Клавиатура для стола<small>В натуральную величину, если пианино ещё нет</small></span></button></div>');sheet.querySelectorAll('.rows button').forEach(stub)}
const stub=b=>b.onclick=()=>{const s=b.querySelector('small');if(s)s.textContent='В наброске не подключено';else b.textContent='В наброске не подключено'};
function settings(){const G=[['Характер','char',[[2,'Орёт'],[1,'Строгий'],[0,'Нежный']]],['Темп','tempo',[[.55,'Медленно'],[1,'Обычно'],[1.4,'Быстро']]],['Рука','hand',[['L','Левая'],['B','Обе'],['R','Правая']]],['Рука на клавишах','fing',[[true,'Видна'],[false,'Скрыта']]],['Нотный стан','staff',[[true,'Виден'],[false,'Скрыт']]],['Названия нот','names',[[true,'Видны'],[false,'Скрыты']]],['Как Людвиг тебя слышит','src',[['mic','Микрофон'],['midi','Цифровое пианино']]]];S.src??='mic';
 open('Настрой под меня',G.map(g=>`<h3>${g[0]}</h3><div class="seg">${g[2].map(o=>`<button aria-pressed="${S[g[1]]===o[0]}">${o[1]}</button>`).join('')}</div>`).join(''));sheet.querySelectorAll('.seg').forEach((s,i)=>[...s.children].forEach((b,k)=>b.onclick=()=>{const[,n,o]=G[i];S[n]=o[k][0];[...s.children].forEach((x,z)=>x.setAttribute('aria-pressed',z===k));if(app.dataset.view==='play'){if(n==='hand'){start(()=>lesson(0));}else{redraw();drawHands()}}}))}
function share(){open('Ролик готов','<div class="clip"><img src="avatar/beet_head.webp" alt=""><em>Мой ИИ-учитель по фортепиано</em><b>СТОП! Это не музыка!</b></div><button class="go">Отправить</button>');stub(sheet.querySelector('.go'))}

$('#menu').onclick=menu;$('#vol').onclick=e=>{S.voice=!S.voice;e.currentTarget.setAttribute('aria-pressed',S.voice);if(!S.voice){try{TTS?.cancel()}catch(e){}}};
$('#turn').onclick=()=>{$('#frame').classList.toggle('land')};
let lw=0,lhh=0;const ro=new ResizeObserver(()=>{const w=app.clientWidth,h=app.clientHeight;if(w===lw&&h===lhh)return;lw=w;lhh=h;app.classList.toggle('flip',S.hand==='L'&&wide()&&app.dataset.view==='play');layout();setTimeout(()=>{if(app.dataset.view==='play')redraw()},480)});ro.observe(app);
window.Lud={S,start,hello,meet,wish,plan,lesson,win,menu,library,settings,rage,ok,speak,readNotes};
if(location.hash==='#demo')S.demo=true;hello();
}
