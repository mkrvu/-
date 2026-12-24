/* Первый вход: короткий тест. Кто не знает нот, учит их цепочками через одну: на линиях, между линиями, все вместе, проверка.
   Ноты обозначены номером белой клавиши: 0 это нижняя добавочная линейка, 12 верхняя.
   В скрипичном ключе это до первой октавы и ля второй, в басовом ми большой и до первой. Поэтому рисунки и шаги общие. */
let bass=false;
const NM=['до','ре','ми','фа','соль','ля','си'],deg=i=>bass?i+2:i,nm=i=>NM[deg(i)%7],midi=i=>(bass?36:60)+12*(deg(i)/7|0)+[0,2,4,5,7,9,11][deg(i)%7];
const LINE=[0,2,4,6,8,10,12],SP=[1,3,5,7,9,11],ALL=[...Array(13).keys()];
const CLEF='<path transform="scale(1,-1)" d="M 441 -245 Q 407 -251 365 -251 Q 278 -251 235 -231 Q 103 -168 48 -77 Q 7 -8 0 99 Q 0 102 -0.5 108.5 Q -1 115 -1 118 Q -1 200 44 288 Q 88 374 154 436 Q 227 504 307 563 Q 300 601 294 655 Q 289 709 289 744 Q 289 831 303.5 884 Q 318 937 358 1001 Q 410 1083 447 1083 Q 477 1083 516 991 Q 554 901 557 832 L 557 817 Q 557 740 542 690 Q 527 640 490 576 Q 436 493 392 458 Q 379 449 355 429 L 386 248 Q 402 250 414 250 Q 500 250 547 215 Q 636 150 645 31 Q 646 24 646 9 Q 646 -78 594 -142.5 Q 542 -207 465 -239 Q 469 -264 473 -292 Q 477 -320 482 -351.5 Q 487 -383 490 -401 Q 496 -438 496 -481 Q 496 -525 482 -551 Q 429 -648 324 -654 Q 322 -654 316 -654.5 Q 310 -655 308 -655 Q 257 -655 200 -628 Q 124 -592 120 -523 L 120 -512 Q 120 -468 140 -436 Q 166 -395 219 -392 L 225 -392 Q 261 -392 290 -418.5 Q 319 -445 322 -479 L 322 -488 Q 322 -564 217 -594 Q 242 -630 319 -630 Q 363 -630 401 -604.5 Q 439 -579 459 -545 Q 472 -522 472 -471 Q 472 -435 467 -404 Q 463 -378 454 -325 Q 445 -272 441 -245 Z M 461 939 Q 427 939 400 910.5 Q 373 882 357.5 837.5 Q 342 793 334 745 Q 326 697 326 653 Q 326 620 331 582 Q 404 639 458 710 Q 518 790 518 850 L 518 858 Q 512 939 463 939 L 461 939 Z M 406 119 L 460 -207 Q 570 -169 570 -46 Q 570 -31 569 -23 Q 559 119 418 119 L 406 119 Z M 382 117 Q 326 115 290 82.5 Q 254 50 254 -3 L 254 -10 Q 255 -43 279 -77.5 Q 303 -112 329 -125 Q 322 -129 319 -135 Q 206 -82 196 37 L 196 48 Q 196 95 221.5 137 Q 247 179 284 207 Q 318 232 362 243 L 333 413 Q 298 391 241 340 Q 168 276 132 221 Q 65 118 65 39 L 65 26 Q 73 -78 158 -150 Q 244 -223 361 -223 Q 398 -223 436 -214 Q 425 -148 404.5 -23 Q 384 102 382 117 Z"></path>';
const FCLEF='<path transform="scale(1,-1)" d="M 599 -161 Q 582 -144 582 -120 Q 582 -96 599 -79 Q 616 -62 640 -62 Q 664 -62 681 -79 Q 698 -96 698 -120 Q 698 -144 681 -161 Q 664 -178 640 -178 Q 616 -178 599 -161 Z M 599 79 Q 582 96 582 120 Q 582 144 599 161 Q 616 178 640 178 Q 664 178 681 161 Q 698 144 698 120 Q 698 96 681 79 Q 664 62 640 62 Q 616 62 599 79 Z M 158 96 Q 196 96 215.5 85 Q 235 74 246 47 L 262 8 Q 262 -18 255 -32 Q 251 -46 236 -63 Q 195 -106 152 -106 Q 113 -106 90.5 -96.5 Q 68 -87 40 -62 Q 5 -31 5 38 Q 5 95 37 150 Q 79 223 174 243 L 210 249 L 236 251 Q 448 251 510 69 Q 528 17 528 -38 Q 528 -178 460 -288 Q 342 -480 48 -576 L 18 -581 Q 4 -581 4 -573 Q 7 -564 14 -557 Q 84 -527 110 -513 L 188 -470 Q 336 -382 385 -212 Q 403 -148 407 -112 Q 412 -79 413 -73 Q 404 18 390 67 Q 382 95 374 107 Q 364 121 343 141 Q 293 185 225 185 Q 153 185 112 157 Q 70 128 70 84 L 70 68 Q 71 66 72.5 62 Q 74 58 74 57 Q 117 96 158 96 Z"></path>';
/* куда сдвинуть руку: нужная нота, её имя, что сыграно */
export function toward(w,name,m){const d=w-m,a=Math.abs(d),side=d>0?'Правее':'Левее',low=side.toLowerCase(),isB=x=>[1,3,6,8,10].includes(x%12),wh=x=>(x/12|0)*7+[0,0,1,1,2,3,3,4,4,5,5,6][x%12],k=Math.abs(wh(w)-wh(m));
 return[a%12===0?`Та же нота, на ${a===12?'октаву':'две октавы'} ${low}`:a===1&&(isB(m)||isB(w))?`Соседняя ${isB(w)?'чёрная':'белая'}, ${low}`:!isB(m)&&!isB(w)&&k<5?`${side} на ${['','одну клавишу','две клавиши','три клавиши','четыре клавиши'][k]}`:`${side}, нужна ${name}`,d>0?'rt':'lt']}
/* ---------- рисунки ---------- */
const GR='#8d8d93',W=358,hot=()=>bass?'#8cc8ff':'#ffb822';
/* b: нижняя линия. Скрипичный ключ стоит на второй линии, басовый на четвёртой */
const clef=(x,b,g)=>`<g transform="translate(${bass?x+8:x},${b-(bass?3:1)*g}) scale(${g/250})" fill="#fff" stroke="none">${bass?FCLEF:CLEF}</g>`;
const oval=(x,y,g,c,open)=>`<ellipse cx="${x}" cy="${y}" rx="${g*.62}" ry="${g*.43}" transform="rotate(-14 ${x} ${y})" fill="${open?'#0d0d0e':c}" stroke="${c}" stroke-width="${open?g*.13:0}"/>`;
const text=(x,y,t,s,c='#fff',more='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" stroke="none" font-weight="700" text-anchor="middle" ${more}>${t}</text>`;
const lines=(top,g,sw=2)=>Array.from({length:5},(_,k)=>`<path d="M0 ${top+k*g}H${W}" stroke="${GR}" stroke-width="${sw}"/>`).join('');
const svg=(h,s,label)=>`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${label}">${s}</svg>`;
function tall(set,shown,cur,down){const g=44,top=62,b=top+g*4,y=i=>b-(i-2)*g/2,back='stroke="#0d0d0e" stroke-width="9" paint-order="stroke"';let s=lines(top,g)+clef(-6,b,g);
 for(const i of set){if(!shown.includes(i))continue;const c=i===cur?hot():'#fff';if(i===0||i===12)s+=`<path d="M240 ${y(i)}h88" stroke="${GR}" stroke-width="2"/>`;s+=oval(284,y(i),g*.86,c)+`<text x="148" y="${y(i)+10}" class="wd" font-size="27" fill="${c}" ${back}>${nm(i).toUpperCase()}</text>`;if(set===LINE&&i>1&&i<11)s+=`<text x="128" y="${y(i)+7}" text-anchor="middle" font-size="19" font-weight="700" fill="#b9b9be" ${back}>${i/2}</text>`}
 const a=y(Math.min(...shown)),z=y(Math.max(...shown)),[f,t,k]=down?[z,a,-1]:[a,z,1];s+=`<path d="M346 ${f}V${t+6*k}m-9 ${10*k} 9 ${-11*k} 9 ${11*k}" stroke="${hot()}" stroke-width="4"/>`;return svg(316,s,'Стан, сейчас нота '+nm(cur))}
function map(cur){const g=26,top=112,b=top+g*4,y=i=>b-(i-2)*g/2,x=i=>76+i*22;let s=lines(top,g,1.6)+clef(-6,b,g)+`<path d="M${x(bass?4.5:6.5)} ${top-14}V${b+16}" stroke="#ffffff70" stroke-width="2"/>`+text(x(bass?1.6:3),12,bass?'большая':'1-я октава',17,'#b9b9be')+text(x(bass?8.2:9.8),12,bass?'малая октава':'2-я октава',17,'#b9b9be');
 for(const i of ALL){const c=i===cur?hot():'#fff';if(i===0||i===12)s+=`<path d="M${x(i)-15} ${y(i)}h30" stroke="${GR}" stroke-width="1.6"/>`;s+=oval(x(i),y(i),g*.74,c,i%2)}
 const ch=(set,Y,up)=>set.forEach((i,k)=>{s+=text(x(i),Y,nm(i),17,i===cur?hot():'#fff');if(k)s+=up?`<path d="M${x(i)-6} ${Y-19}Q${x(i-1)} ${Y-34} ${x(i-2)+6} ${Y-19}" stroke="#b9b9be" stroke-width="2"/>`:`<path d="M${x(i)-6} ${Y+8}Q${x(i-1)} ${Y+22} ${x(i-2)+6} ${Y+8}" stroke="#b9b9be" stroke-width="2"/>`;if(!up&&i>1&&i<11)s+=text(x(i),Y+42,i/2,17,'#b9b9be')});ch(SP,62,true);ch(LINE,b+58,false);
 for(const i of ALL)s+=`<rect data-i="${i}" x="${x(i)-11}" y="36" width="22" height="260" fill="#0000" stroke="none"/>`;return svg(322,s,'Все ноты от '+nm(0)+' до '+nm(12))}
const one=i=>{const g=32,top=58,b=top+g*4,y=b-(i-2)*g/2;return svg(262,lines(top,g)+clef(6,b,g)+(i===0||i===12?`<path d="M180 ${y}h70" stroke="${GR}" stroke-width="2"/>`:'')+oval(215,y,g*.98,'#fff'),'Нота на стане')};
/* половинная и четверть */
const dur=half=>`<svg viewBox="0 0 90 120" aria-hidden="true">${oval(36,92,38,'#fff',half)}<path d="M58 86V14" stroke="#fff" stroke-width="5"/></svg>`;
const mix=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r},pick=a=>a[Math.random()*a.length|0];

/* ---------- экраны ---------- */
const STEPS=[...['l','s'].flatMap(k=>{const set=k==='l'?LINE:SP,cut=k==='l'?[3,5,7]:[3,6],t=k==='l'?'На линиях':'Между линиями';let a=0;return[...cut.map(c=>{const r={t,set,upto:c,go:set.slice(a,c)};a=c;return r}),{t,set,upto:set.length,go:[...set].reverse(),down:true},{quiz:set,n:5}]}),{map:true},{quiz:ALL,n:10,last:true}];
export const total=STEPS.length;
export const where=k=>{const n=k<5?1:k<9?2:k===9?3:4;return[['На линиях','Между линиями','Все вместе','Проверка'][n-1],n]};
export function lessons({$,store,sound,mic,go}){
 const box=$('nt');let want=null,onKey=null,back=null,run=0,t=null,step=0;
 const N={want:()=>want===null?null:midi(want),active:()=>!box.hidden&&!!onKey,hit(m){if(N.active())onKey(m)},
  stop(){run++;want=null;onKey=null;box.replaceChildren()},test,learn,micState(v){const b=box.querySelector('.mc');if(b){b.setAttribute('aria-pressed',v);b.querySelector('span').textContent=v?'Слушаю пианино':'Играть на пианино'}}};
 const kb=(from=0,to=13,lab=()=>'')=>{const n=to-from,u=100/n;let w='',k='';for(let i=from;i<to;i++){w+=`<div class="wk" data-m="${midi(i)}"><span>${lab(i)}</span></div>`;if(![2,6].includes(deg(i)%7)&&i<to-1)k+=`<div class="bk" data-m="${midi(i)+1}" style="left:${(i-from+1)*u}%;width:${u*.62}%"></div>`}return`<div class="nk" aria-label="Клавиатура">${w}${k}</div>`};
 const key=m=>box.querySelector(`[data-m="${m}"]`),flash=(m,c,ms=500)=>{const k=key(m);if(!k)return;k.classList.add(c);setTimeout(()=>k.classList.remove(c),ms)};
 const light=i=>{box.querySelectorAll('.nR').forEach(k=>{k.classList.remove('nR');k.firstElementChild&&(k.firstElementChild.textContent='')});const k=i!=null&&key(midi(i));if(k){k.classList.add('nR');k.firstElementChild.textContent=nm(i)}};
 function draw({p,h,sub='',seg='',mid='',keys='',foot='',cls='',skip=''}){run++;want=null;onKey=null;box.className=cls+(bass?' lh':'');box.innerHTML=`<div class="nh"><button class="ic bk0" aria-label="Назад" ${back?'':'hidden'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="np" role="progressbar" aria-valuenow="${Math.round(p)}"><i style="width:${p}%"></i></div>${skip?`<button class="qt sk">${skip}</button>`:''}</div><div class="nx"><h2>${h}</h2>${sub?`<p>${sub}</p>`:''}${seg}</div><div class="nd">${mid}</div>${keys}<div class="nf">${foot}</div>`;
  box.querySelector('.bk0').onclick=()=>back?.();scrollTo(0,0)}
 const on=(q,f)=>box.querySelectorAll(q).forEach((b,i)=>b.onclick=()=>f(i,b)),later=(f,ms)=>{const r=run;setTimeout(()=>r===run&&f(),ms)};
 box.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-m]');if(k){e.preventDefault();flash(+k.dataset.m,'you',200);sound(+k.dataset.m,'p'+e.pointerId)}});
 const micBtn='<button class="qt mc" aria-pressed="false"><svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg><span>Играть на пианино</span></button>';
 const bindMic=()=>{on('.mc',async()=>{const r=await mic.toggle();const m=box.querySelector('.msg');if(typeof r==='string'&&m){m.className='msg';m.textContent=r}});N.micState(mic.on())};

 /* ---------- тест ---------- */
 function test(){bass=false;t={i:0,line:false,space:false,key:false,dur:false,a:pick([4,6,8]),b:pick([3,5,7])};q0()}
 const save=v=>store('pianoLevel',v);
 function q0(){back=null;draw({p:4,cls:'big1',h:'Играл раньше на пианино?',sub:'Пять коротких вопросов, и подберём, с чего начать.',skip:'Пропустить',foot:'<div class="op col"><button>Никогда</button><button>Немного, но нот не знаю</button><button>Играю по нотам</button></div>'});
  on('.sk',()=>{save('skip');go('')});on('.op button',i=>i<2?result(false):q1())}
 const four=i=>mix([i,...mix((i%2?SP:LINE).filter(x=>nm(x)!==nm(i)).filter((x,k,a)=>a.findIndex(y=>nm(y)===nm(x))===k)).slice(0,3)]);
 const ask=(p,i,prev,done)=>{back=prev;const o=four(i);draw({p,h:'Какая это нота?',mid:one(i),foot:`<div class="op">${o.map(x=>`<button>${nm(x)}</button>`).join('')}</div><button class="qt">Не знаю</button>`});on('.op button',k=>done(o[k]===i));on('.nf .qt',()=>done(false))};
 function q1(){ask(22,t.a,q0,v=>{t.line=v;q2()})}
 function q2(){ask(42,t.b,q1,v=>{t.space=v;q3()})}
 function q3(){back=q2;draw({p:62,h:'Нажми ноту до',sub:'Подойдёт любая из двух.',keys:kb(0,8),cls:'bigk',foot:'<button class="qt">Не знаю</button>'});onKey=m=>{onKey=null;t.key=m%12===0;later(q4,350)};on('.nf .qt',()=>{t.key=false;q4()})}
 function q4(){back=q3;const o=mix([true,false]);draw({p:82,h:'Какая нота звучит дольше?',foot:`<div class="op dur">${o.map(x=>`<button aria-label="${x?'Половинная':'Четверть'}">${dur(x)}</button>`).join('')}</div><button class="qt">Не знаю</button>`});const f=v=>{t.dur=v;result(t.line&&t.space&&t.key)};on('.op button',k=>f(o[k]));on('.nf .qt',()=>f(false))}
 function result(ok){save(ok?'ok':'new');back=null;if(ok)draw({p:100,cls:'big1',h:'Ноты ты знаешь',sub:t.dur?'Можно сразу играть.':'Можно сразу играть. Запомни только: белая нота с палочкой звучит вдвое дольше чёрной.',foot:'<button class="main big">К пьесам</button>'});
  else{store('pianoNotes',0);draw({p:100,cls:'big1',h:'Начнём с нот',sub:'Четыре коротких шага, потом первая пьеса.',mid:PLAN,foot:'<button class="main big">Учить ноты</button><button class="qt">Сразу к пьесам</button>'});on('.qt',()=>go(''))}
  on('.main',()=>go(ok?'':'notes'))}

 /* ---------- обучение ---------- */
 const KEY=()=>bass?'pianoBass':'pianoNotes',PLAN='<ol class="st"><li><b>1</b>На линиях</li><li><b>2</b>Между линиями</li><li><b>3</b>Все вместе</li><li><b>4</b>Проверка</li></ol>';
 function learn(left=false){bass=left;step=store(KEY())||0;if(step>=total)step=0;if(!bass||step)return show();back=()=>go('');draw({p:0,cls:'big1',h:'Ноты левой руки',sub:'Те же пять линий, но ключ басовый, и ноты называются иначе.',mid:PLAN,foot:'<button class="main big">Учить ноты</button>'});on('.main',show)}
 function show(){const s=STEPS[step];store(KEY(),step);back=()=>{if(step){step--;show()}else go('')};s.quiz?quiz(s):s.map?mapped():walk(s)}
 const next=()=>{step++;show()},pr=x=>(step+x)/total*100;
 function walk(s,dir,again){const shown=s.set.slice(0,s.upto),down=dir??!!s.down,order=again?(down?[...shown].reverse():shown):s.go;let k=0;
  draw({p:pr(0),h:s.t,seg:`<div class="sg"><button aria-pressed="${!down}">Снизу вверх</button><button aria-pressed="${down}">Сверху вниз</button></div>`,mid:'<div class="pic"></div>',keys:kb(),foot:'<button class="main big">Дальше</button>'});
  on('.sg button',i=>walk(s,!!i,true));const paint=()=>{want=order[k];box.querySelector('.pic').innerHTML=tall(s.set,shown,want,down);light(want);box.querySelector('.np i').style.width=pr(k/order.length)+'%'},adv=()=>{if(++k<order.length)paint();else next()};let busy=false;
  const pass=()=>{busy=true;later(()=>{busy=false;adv()},420)};onKey=m=>{if(busy)return;if(m===midi(want))pass();else flash(m,'bad')};box.querySelector('.nf .main').onclick=()=>{if(busy)return;sound(midi(want),'nx')};paint()}
 function mapped(){let cur=null;draw({p:pr(.5),h:'Все вместе',sub:'Сверху ноты между линиями, снизу на линиях. Нажми любую.',mid:'<div class="pic"></div>',keys:kb(0,13,nm),cls:'mp',foot:'<button class="main big">Проверить себя</button>'});
  const paint=()=>{box.querySelector('.pic').innerHTML=map(cur);box.querySelectorAll('.wk').forEach(k=>k.classList.toggle('nR',cur!==null&&+k.dataset.m===midi(cur)));box.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>sound(midi(+r.dataset.i),'nx'))};
  onKey=m=>{const i=ALL.find(i=>midi(i)===m);if(i!=null){cur=i;paint()}};on('.nf .main',next);paint()}
 function quiz(s){let q=[],n=0,right=0,miss=false,cur=null;while(q.length<s.n)q.push(...mix(s.quiz));q=q.slice(0,s.n);for(let i=1;i<q.length;i++)if(q[i]===q[i-1])q[i]=s.quiz.find(x=>x!==q[i-1]&&x!==q[i+1]);
  draw({p:pr(0),h:'Какая это нота?',mid:'<div class="pic"></div><p class="ch"></p><p class="msg" role="status"></p>',keys:kb(),cls:'qz',foot:micBtn});bindMic();
  const chain=(hint,name)=>{const c=box.querySelector('.ch');c.replaceChildren();if(!hint)return;for(const x of cur%2?SP:LINE){const e=document.createElement(x===cur?'b':'span');e.textContent=x===cur?name||'?':nm(x);c.append(e)}},msg=(t,c='')=>{const m=box.querySelector('.msg');m.textContent=t;m.className='msg '+c};
  const paint=()=>{cur=want=q[n];miss=false;box.querySelector('.pic').innerHTML=one(cur);chain(!s.last);msg('');box.querySelector('.np i').style.width=pr(n/q.length)+'%'};
  onKey=m=>{if(want===null)return;if(m===midi(cur)){want=null;flash(m,'R',600);chain(true,nm(cur));msg('');if(!miss)right++;later(()=>{if(++n<q.length)paint();else s.last?done(right,s.n):next()},700)}
   else{flash(m,'bad',700);if(!miss&&!s.last&&q.length<s.n+3)q.push(cur);miss=true;chain(true);msg(...toward(midi(cur),nm(cur),m))}};paint()}
 function done(k,n){const ok=k>=8;back=null;if(ok){store(KEY(),total);if(!bass)save('done')}
  const b=ok?bass?[['Играть двумя руками',()=>go('easy-ode-joy')],['На главный экран',()=>go('')]]:[['Первая пьеса',()=>go('easy-ode-joy')],['Ноты левой руки',()=>go('bass')],['На главный экран',()=>go('')]]:[['Повторить проверку',show],['Пройти шаги заново',()=>{step=0;show()}]];
  draw({p:100,cls:'big1',h:ok?bass?'Левая рука выучена':'Ноты выучены':'Ещё разок',sub:`С первого раза ${k} из ${n}.${ok?' Пора играть.':' Нужно хотя бы 8.'}`,foot:b.map(([t],i)=>`<button class="${i?'qt':'main big'}">${t}</button>`).join('')});on('.nf button',i=>b[i][1]())}
 return N}
