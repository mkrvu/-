/* Движок без экрана. Почти весь код взят из piano/app.js партнёра (faberlyk/lesson): разбор своих нот, Verovio,
   времена, руки, пальцы, живое исполнение, рояль, строки для печати. Здесь он отделён от страницы.
   Дописано: каталог, открытие пьесы, партитура для показа, лента исполнения, сборка PDF. */
import{score as pdfScore,keyboard,give}from'./pdf.js';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},$=i=>document.getElementById(i);
export const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return null}};
const RU={c:'до',d:'ре',e:'ми',f:'фа',g:'соль',a:'ля',b:'си'},PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11},isB=m=>[1,3,6,8,10].includes(m%12);
export let LIB=[],P=null,mine=store('pianoMine')||[];let tk=null;
export const LEV=['Любые','Начинающим','Попроще','Средние','Трудные','Очень трудные'];
/* отрывки и что уже выучено: те же ключи в памяти браузера, что у исходного сайта */
export const cuts=n=>{const per=n>150?8:4,r=[];for(let a=0;a<n;a+=per)r.push([a,Math.min(n,a+per)-1]);return r},learned=id=>(store('pianoDone')||{})[id]||[],learn1=(id,a,b)=>{const d=store('pianoDone')||{},k=a+'-'+b;d[id]=d[id]||[];if(!d[id].includes(k))d[id].push(k);store('pianoDone',d)};

/* ---------- каталог ---------- */
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[«»"№.,()!?]/g,' ').replace(/\s+/g,' ').trim();
export async function library(){const r=await fetch('library.json');if(!r.ok)throw Error('library');LIB=await r.json();LIB.forEach(p=>p.k=norm(p.t+' '+p.c+' '+p.a));return LIB}
const stem=x=>x.length>4?x.slice(0,Math.max(4,x.length-3)):x;
/* сначала точный поиск, потом по основам слов: «лунную сонату», «сыграй шуберта» */
export const find=(q,lev=0)=>{const w=norm(q).split(' ').filter(x=>x.length>1||/\d/.test(x)),go=f=>LIB.filter(p=>(!lev||p.l===lev)&&w.every(x=>(' '+p.k).includes(f(x))));let l=go(x=>x);if(!l.length)l=go(x=>' '+stem(x));return l.sort((a,b)=>(b.top||0)-(a.top||0)||a.l-b.l)};
export const info=id=>LIB.find(p=>p.id===id)||mine.find(m=>m.id===id)||null;
export const short=t=>{const m=/^([^,(]+?)\s*(?:,\s*|(?=\())(.*)$/.exec(t);return m&&!/«[^»]*$/.test(m[1])?m[1]:t};

/* ---------- свои ноты ---------- */
const WORD={'до':'c','ре':'d','ми':'e','фа':'f','соль':'g','ля':'a','си':'b',c:'c',d:'d',e:'e',f:'f',g:'g',a:'a',b:'b',h:'b'};
function parseText(s){if(!s)return null;const st={R:[],L:[]};let h='R',cnt=0;const last={R:67,L:52};
 for(const raw of s.split(/\n/)){let line=raw.trim();const m=/^(л|l|лев\S*|п|r|прав\S*)\s*:\s*/i.exec(line);if(m){h=/^[лl]/i.test(m[1])?'L':'R';line=line.slice(m[0].length)}else if(line)h='R';
  for(const tk of line.split(/[\s,;|]+/).filter(Boolean)){const [body,len]=tk.split(':'),d=/^(1|2|4|8|16)(\.?)(~?)$/.exec(len??'4');if(!d)return null;const dur=+d[1],dot=!!d[2],tie=!!d[3];/* ~ лига к такой же следующей ноте */if(/^(-|—|пауза|r)$/i.test(body)){st[h].push({n:[],dur,dot});continue}
   const ns=[];for(const w of body.split('+')){const q=/^(соль|до|ре|ми|фа|ля|си|[a-h])(#|♯|b|♭)?(-1|\d)?$/i.exec(w);if(!q)return null;const p=WORD[q[1].toLowerCase()],ac=q[2]?(/[#♯]/.test(q[2])?'s':'f'):'',v=PC[p]+(ac==='s'?1:ac==='f'?-1:0);let oct;
     if(q[3])oct=+q[3]+3;else{oct=4;let bd=99;for(let o=1;o<8;o++){const x=Math.abs(12*(o+1)+v-last[h]);if(x<bd){bd=x;oct=o}}}
     last[h]=12*(oct+1)+v;ns.push({p,ac,oct})}st[h].push({n:ns,dur,dot,tie});cnt+=ns.length}}
 return cnt>1?st:null}
/* mt: четвертей в такте, unit: знаменатель размера */
function textMEI(st,mt=4,unit=4){let nid=0;const ties=[],beat=unit===8?1.5:1;for(const h of['R','L'])st[h].forEach((x,i,a)=>{if(x.tie)for(const n of x.n){const z=a[i+1]?.n.find(k=>k.p===n.p&&k.oct===n.oct&&k.ac===n.ac);if(z){n.id=n.id||'x'+ ++nid;z.id=z.id||'x'+ ++nid;ties.push([n.id,z.id])}}});const cut=a=>{const bars=[];let b=[],t=0;for(const x of a){const q=4/x.dur*(x.dot?1.5:1);if(t+q>mt+.001&&b.length){bars.push([b,t]);b=[];t=0}b.push(x);t+=q}if(b.length)bars.push([b,t]);return bars};
 const nt=n=>`${n.id?`xml:id="${n.id}" `:''}pname="${n.p}" oct="${n.oct}"${n.ac?` accid="${n.ac}"`:''}`,R=cut(st.R),L=cut(st.L),two=L.length>0,N=Math.max(R.length,L.length);
 const lay=b=>{let pos=0;const one=x=>{const d=`dur="${x.dur}"${x.dot?' dots="1"':''}`;return!x.n.length?`<rest ${d}/>`:x.n.length>1?`<chord ${d}>${x.n.map(n=>`<note ${nt(n)}/>`).join('')}</chord>`:`<note ${d} ${nt(x.n[0])}/>`};/* восьмые и мельче внутри одной доли под общим ребром */let s='',g=[],gb=-1;const put=()=>{const t=g.map(one).join('');s+=g.length>1?`<beam>${t}</beam>`:t;g=[]};for(const x of b?b[0]:[]){const k=Math.floor(pos/beat+.001);if(x.dur>=8&&x.n.length){if(k!==gb)put();g.push(x)}else{put();s+=one(x)}gb=k;pos+=4/x.dur*(x.dot?1.5:1)}put();let r=mt-(b?b[1]:0);for(const d of[1,2,4,8,16])while(r>=4/d-.001){s+=`<rest dur="${d}"/>`;r-=4/d}return s};let m='';
 for(let i=0;i<N;i++)m+=`<measure n="${i+1}"><staff n="1"><layer n="1">${lay(R[i])}</layer></staff>${two?`<staff n="2"><layer n="1">${lay(L[i])}</layer></staff>`:''}${ties.filter(([a])=>[R,L].some(h=>h[i]?.[0].some(x=>x.n.some(n=>n.id===a)))).map(([a,z])=>`<tie startid="#${a}" endid="#${z}"/>`).join('')}</measure>`;
 const sd=(n,c,l)=>`<staffDef n="${n}" lines="5" clef.shape="${c}" clef.line="${l}"/>`;
 return`<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count="${mt*unit/4}" meter.unit="${unit}" keysig="0" midi.bpm="100"><staffGrp symbol="brace" bar.thru="true">${sd(1,'G',2)}${two?sd(2,'F',4):''}</staffGrp></scoreDef><section>${m}</section></score></mdiv></body></music></mei>`}
const gz=async(u,C)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new C('gzip'))).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
export{parseText,gz};
export async function keep(title,mei){const id='my-'+Date.now().toString(36);temp[id]=mei;try{localStorage.setItem(id,b64(await gz(new TextEncoder().encode(mei),CompressionStream)))}catch(e){}mine.push({id,t:title,c:'Мои ноты',l:0});store('pianoMine',mine);return id}
export function forget(id){mine=mine.filter(m=>m.id!==id);store('pianoMine',mine);try{localStorage.removeItem(id)}catch(e){}}
const temp={};
export const fromText=s=>{const t=parseText(s);return t?keep('Мои ноты: '+s.trim().replace(/\s+/g,' ').slice(0,40),textMEI(t)):null};
export async function fromFile(file){if(file.size>8e6)throw Error('size');const t0=await engine();let ok;t0.resetOptions();if(/\.mxl$/i.test(file.name))ok=t0.loadZipDataBuffer(await file.arrayBuffer());else{const s=await file.text(),t=/\.txt$/i.test(file.name)&&parseText(s);ok=t0.loadData(t?textMEI(t):s)}
 if(!ok||!t0.getPageCount())throw Error('read');const mei=t0.getMEI();if(!/<note[ >]/.test(mei))throw Error('empty');return keep(file.name.replace(/\.\w+$/,'').replace(/_/g,' ').slice(0,90),mei)}

/* ---------- движок нот ---------- */
let eng;function engine(){return eng=eng||new Promise((y,n)=>{const s=document.createElement('script');s.src='vendor/verovio.js';s.onerror=()=>{eng=null;n(Error('engine'))};s.onload=()=>{const go=()=>y(new verovio.toolkit()),M=verovio.module;if(M.calledRun)go();else M.onRuntimeInitialized=go};document.head.append(s)})}
export const warm=()=>engine().catch(()=>{});
/* w: ширина строки на экране. Меняется только вёрстка, времена остаются */
function layout(w){const scale=38;tk.setOptions({pageWidth:Math.max(600,Math.round(w*100/scale)),pageHeight:100,scale,header:'none',footer:'none',adjustPageHeight:true,breaks:'auto',pageMarginLeft:20,pageMarginRight:20,pageMarginTop:20,pageMarginBottom:20,spacingLinear:.34,spacingNonLinear:.58,svgViewBox:true,mnumInterval:0,expandNever:true,svgCss:'',xmlIdSeed:11});if(!tk.loadData(P.mei))throw Error('load')}
const pages=()=>P.bars.forEach(b=>b.p=tk.getPageWithElement(b.id));
export function reflow(w){if(!P||Math.abs(w-P.w)<4)return;P.w=w;layout(w);pages()}
export const line=bar=>({p:P.bars[bar].p,svg:tk.renderToSVG(P.bars[bar].p)});
let turn=0;
/* открывает пьесу; null, если за это время открыли другую */
export async function open(id,w=360){const my=++turn,p=info(id);if(!p)throw Error('none');if(P?.id===id){reflow(w);return P}let mei;
 if(p.x)mei=textMEI(parseText(p.x),p.m,p.u);else if(id.startsWith('my-'))mei=temp[id]||new TextDecoder().decode(await gz(Uint8Array.from(atob(localStorage.getItem(id)),c=>c.charCodeAt(0)),DecompressionStream));
 else{const r=await fetch('scores/'+id+'.mei.gz');if(!r.ok)throw Error('score');mei=new TextDecoder().decode(await gz(new Uint8Array(await r.arrayBuffer()),DecompressionStream))}
 const t0=await engine();if(my!==turn)return null;tk=t0;tk.resetOptions();let k=0;mei=mei.replace(/<measure(?=[ >])(?![^>]*xml:id)/g,()=>`<measure xml:id="bar${++k}x"`);
 P={id,mei,w,old:/Бах|Петцольд|Моцарт/.test(p.c||''),rate:p.r||1,autoPed:!!p.ped,title:p.t,by:p.c,level:p.l};unfold();layout(w);parse();pages();return P}

/* порядок тактов с повторами и вольтами */
function unfold(){P.seq=null;if(!/rpt|<ending|<expansion/.test(P.mei))return;tk.resetOptions();tk.setOptions({breaks:'none',xmlIdSeed:11});if(tk.loadData(P.mei))P.seq=tk.renderToTimemap({includeMeasures:true}).filter(e=>e.measureOn).map(e=>e.measureOn.replace(/-rend\d+$/,''))}
/* времена из таймера Verovio, высота и руки из MEI */
/* ---------- живое исполнение: громкость, дыхание темпа, штрихи, украшения ---------- */
const VOL={ppp:.26,pp:.33,p:.43,mp:.52,mf:.6,f:.72,ff:.85,fff:.95};
const FEEL={'Бах':.012,'Петцольд':.014,'Моцарт':.018,'Джоплин':.008,'Бетховен':.032,'Шопен':.055,'Лист':.055,'Шуберт':.045,'Дебюсси':.05,'Сати':.03};
function express({doc,by,ns,bars,all,at,of,upTo,ref,ix,qs}){const end=bars.at(-1).e,bl=(end-bars[0].t)/bars.length;
 /* громкость: знаки, вилочки, cresc. и dim. */
 const ev=[],hit=[];for(const d of doc.querySelectorAll('dynam')){const t=at(d),w=d.textContent.trim().toLowerCase();if(t==null)continue;const q=/^(ppp|pp|p|mp|mf|fff|ff|f)(?![a-z])/.exec(w);if(q)ev.push([t,'v',VOL[q[1]]]);else if(/^fp/.test(w)){hit.push(t);ev.push([t+.05,'v',VOL.p])}else if(/^(sf|fz|sfz|rf|rfz)/.test(w))hit.push(t);else if(/^cres/.test(w))ev.push([t,'h',.16,t+bl*3]);else if(/^(dim|decres|smorz)/.test(w))ev.push([t,'h',-.16,t+bl*3])}
 for(const d of doc.querySelectorAll('dir,tempo')){const t=at(d),w=d.textContent.trim().toLowerCase();if(t==null)continue;if(/^cres/.test(w))ev.push([t,'h',.16,t+bl*3]);else if(/^(dim|decres|smorz|calando|morendo)/.test(w))ev.push([t,'h',-.16,t+bl*3]);else if(/sotto voce/.test(w))ev.push([t,'v',.36]);else if(/con forza/.test(w))ev.push([t,'v',.74])}
 for(const d of doc.querySelectorAll('hairpin')){const t=at(d),e=upTo(d);if(t!=null&&e>t+.05)ev.push([t,'h',d.getAttribute('form')==='cres'?.13:-.13,Math.min(e,t+bl*8)])}
 ev.sort((a,b)=>a[0]-b[0]||(a[1]==='v'?-1:1));let K=[[-1,.55]];const lv=t=>{let a=0,b=K.length-1;while(a<b){const c=a+b+1>>1;K[c][0]<=t?a=c:b=c-1}const x=K[a],y=K[a+1];return y&&y[0]>x[0]?x[1]+(t-x[0])/(y[0]-x[0])*(y[1]-x[1]):x[1]};let base=.55,busy=-1;
 ev.forEach((e,i)=>{const t=e[0];if(e[1]==='h'&&t<busy-.02)return;const c=lv(t);K=K.filter(k=>k[0]<t);K.push([t-.001,c]);if(e[1]==='v'){base=e[2];busy=-1;K.push([t,base])}else{const n=ev.find((z,j)=>j>i&&z[1]==='v'&&z[0]>=t+.1&&z[0]<=e[3]+.4),T=Math.min(.95,Math.max(.26,n&&Math.sign(n[2]-c)===Math.sign(e[2])?n[2]:c+e[2]));busy=e[3];K.push([t,c],[e[3],T],[e[3]+bl*2.5,base+(T-base)*.35])}});
 for(const n of all){n.v=lv(n.t);n.pe=n.e;n.dt=0}
 /* голоса: мелодия поёт, бас держит, середина тише; чуть врозь, как живые пальцы */
 const seed=(n,k)=>{const x=Math.sin(n.t*127.1+n.m*311.7+k*74.7)*43758.5453;return(x-Math.floor(x))*2-1};let av=null;
 for(let i=0;i<all.length;){let j=i;while(j<all.length&&all[j].t-all[i].t<.004)j++;const g=all.slice(i,j),up=g.filter(n=>n.h==='R'),lo=g.filter(n=>n.h==='L'),top=up.at(-1),bass=lo[0],B=bars[g[0].bar],first=Math.abs(g[0].t-B.t)<.01;
  if(top){const c=av==null?0:Math.max(-9,Math.min(9,top.m-av));av=av==null?top.m:av+(top.m-av)*.18;top.v*=1.13+c*.009}
  g.forEach((n,k)=>{if(n!==top)n.v*=n===bass?(first?.9:.8):n.h==='L'?.68:.72;n.v*=(first?1.05:.98)*(1+seed(n,1)*.035);n.dt=n===top?0:.007+k*.0025+(seed(n,2)+1)*.004});i=j}
 /* фраза под лигой: набирает и уходит */
 for(const h of['R','L']){const N=all.filter(n=>n.h===h);for(const s of doc.querySelectorAll('slur')){const a=ref(s),z=by.get(s.getAttribute('endid')?.slice(1));if(!a||!z)continue;const g=x=>ns.get(x.getAttribute('xml:id'))||ns.get(x.querySelector?.('note')?.getAttribute('xml:id')),A=g(a),Z=g(z);if(!A||!Z||A.h!==h||Z.t-A.t<.3)continue;let l=0,r=N.length;while(l<r){const c=l+r>>1;N[c].t<A.t-.001?l=c+1:r=c}for(;l<N.length&&N[l].t<=Z.t+.001;l++){const x=(N[l].t-A.t)/(Z.t-A.t);N[l].v*=.96+.1*Math.sin(Math.PI*Math.min(1,x*.85+.08))}}}
 /* штрихи */
 for(const n of all){const e=by.get(n.id),p=e.closest('chord'),w=[e,p].filter(Boolean).map(x=>(x.getAttribute('artic')||'')+' '+[...x.children].filter(c=>c.localName==='artic').map(c=>c.getAttribute('artic')).join(' ')).join(' ');if(/stacciss/.test(w))n.pe=n.t+(n.e-n.t)*.3;else if(/stacc/.test(w))n.pe=n.t+(n.e-n.t)*(/ten/.test(w)?.75:.5);if(/marc/.test(w))n.v*=1.22;else if(/acc/.test(w.replace(/stacc\w*/g,'')))n.v*=1.16;else if(/ten/.test(w))n.v*=1.05;
  if(e.hasAttribute('grace')||p?.hasAttribute('grace')){n.v*=.82;n.gr=1}
  const bt=e.closest('bTrem');if(bt){const k=+(/(\d)slash/.exec(e.getAttribute('stem.mod')||p?.getAttribute('stem.mod')||'')?.[1]||0),u=+(bt.getAttribute('unitdur')||(k?4*2**k:0)),b=bars[n.bar],qn=(b.e-b.t)/Math.max(.5,((bars[n.bar+1]?.q??b.q+4)-b.q));if(u>4)n.tr=Math.max(.055,qn*4/u)}}
 for(const t of hit)for(const n of all)if(Math.abs(n.t-t)<.03)n.v*=1.25;
 /* арпеджио */
 for(const x of doc.querySelectorAll('arpeg')){let l=(x.getAttribute('plist')||'').split(' ').filter(Boolean).flatMap(i=>{const e=by.get(i.slice(1));return e?(e.localName==='chord'?[...e.querySelectorAll('note')]:[e]):[]}).map(n=>ns.get(n.getAttribute('xml:id'))).filter(Boolean);if(!l.length)l=of(x);l.sort((a,b)=>x.getAttribute('order')==='down'?b.m-a.m:a.m-b.m);const d=l.length>1?Math.min(.042,Math.min(...l.map(n=>n.e-n.t))*.5/l.length):0;l.forEach((n,i)=>n.dt=i*d)}
 /* украшения: соседняя ступень по знакам при ключе */
 const key=new Map();{let k=0;const w=doc.createTreeWalker(doc.documentElement,1);while(w.nextNode()){const n=w.currentNode,g=n.localName==='keySig'?n.getAttribute('sig'):n.getAttribute('keysig')||n.getAttribute('key.sig');if(g){const q=/^(\d)([sf]?)/.exec(g);if(q)k=+q[1]*(q[2]==='f'?-1:1)}if(n.localName==='measure')key.set(ix.get(n.getAttribute('xml:id')),k)}}
 const near=(n,d)=>{const L='cdefgab',p=by.get(n.id).getAttribute('pname'),q=L[(L.indexOf(p)+d+7)%7],k=key.get(n.bar)||0,a=k>0&&'fcgdaeb'.slice(0,k).includes(q)?1:k<0&&'beadgcf'.slice(0,-k).includes(q)?-1:0,x=((PC[q]+a-n.m)*d%12+12)%12;return n.m+d*(x>0&&x<4?x:2)};
 for(const[t,k]of[['trill','t'],['mordent','m'],['turn','u']])for(const x of doc.querySelectorAll(t)){const l=of(x),n=l.at(-1);if(!n||n.gr)continue;let u=near(n,1),lo=near(n,-1);const au=x.getAttribute('accidupper');if(au==='s'||au==='n'||au==='f'){const p='cdefgab',q=p[(p.indexOf(by.get(n.id).getAttribute('pname'))+1)%7],z=((PC[q]+(au==='s'?1:au==='f'?-1:0)-n.m)%12+12)%12;if(z>0&&z<4)u=n.m+z}n.or={k,u,lo,f:x.getAttribute('form')||(k==='u'?'upper':'lower'),d:x.getAttribute('delayed')==='true'}}
 /* дыхание темпа: фразы по четыре такта, замедления, ферматы */
 const amp=FEEL[LIB.find(p=>p.id===P.id)?.c]??.025,G=[],marks=[];for(const d of doc.querySelectorAll('tempo,dir,dynam')){const w=d.textContent.trim().toLowerCase(),t=at(d);if(t==null)continue;if(/^(a|in) tempo|tempo (i|1)/.test(w))marks.push([t,'0']);else if(/^(poco )?(rit|rall|slent|smorz|calando|morendo|ral)/.test(w))marks.push([t,'r']);else if(/^(poco )?(accel|string|stretto)/.test(w))marks.push([t,'a']);else if(/^ten\.?$/.test(w))marks.push([t,'n'])}marks.sort((a,b)=>a[0]-b[0]);
 const fe=[];for(const x of doc.querySelectorAll('fermata')){const l=of(x);if(l.length){const a=l[0].t,b=Math.max(...l.map(n=>n.e));if(!fe.some(f=>Math.abs(f[1]-b)<.05))fe.push([Math.max(a,b-1.2),b])}}
 const ph=bl<1.1?8:4,pick=bars.length>1&&bars[0].e-bars[0].t<(bars[1].e-bars[1].t)*.8?1:0,sp=(t,i,f)=>{let x=(((i-pick)%ph+ph)%ph+f)/ph,s=1+amp*(1.7*Math.sin(Math.PI*x)-1.05);const left=end-t;if(left<bl*2)s*=1-Math.min(.32,.1+amp*4)*(1-left/(bl*2));
  let m=null;for(const k of marks){if(k[0]>t+.01)break;if(k[1]==='n'){if(t-k[0]<bl*.3)s*=.8;continue}m=k}if(m&&m[1]!=='0'){const z=(t-m[0])/(bl*2);if(z<=1)s*=m[1]==='r'?1-.24*Math.min(1,z*1.2+.15):1+.14*Math.sin(Math.PI*z)}
  for(const[a,b]of fe)if(t>=a-.001&&t<b-.01)s*=.6;return s};
 let acc=0;bars.forEach((b,i)=>{const n=12,d=(b.e-b.t)/n;for(let j=0;j<n;j++){G.push([b.t+d*j,acc]);acc+=d/sp(b.t+d*(j+.5),i,(j+.5)/n)}});G.push([end,acc]);
 P.warp=t=>{let a=0,b=G.length-1;if(t<=0)return t;while(a<b){const c=a+b+1>>1;G[c][0]<=t?a=c:b=c-1}const A=G[a],B=G[a+1];return B&&B[0]>A[0]?A[1]+(t-A[0])/(B[0]-A[0])*(B[1]-A[1]):A[1]+t-A[0]}}
/* одна нота ленты превращается в трель, мордент, группетто или тремоло */
function spell(y,k){const n=y.n,o=n.or,d=y.e-y.t,out=[],put=(t,m,e,v)=>out.push({n:{...n,m,v:n.v*v,f:m===n.m?n.f:0},t:y.t+t,e:y.t+e,r:e>=d-.001?y.r:y.t+e,s:1});
 if(n.tr&&d>n.tr*1.5){const c=Math.round(d/n.tr),s=d/c;for(let i=0;i<c;i++)put(i*s,n.m,(i+.9)*s,i%2?.85:.95);return out}
 if(!o||d<.09*k)return[y];const seq=(a,st,t0)=>{a.forEach((m,i)=>put(t0+i*st,m,i===a.length-1?d:t0+(i+1)*st,i===a.length-1?1:.86))};
 if(o.k==='t'){if(d<.2*k){seq([n.m,o.u,n.m],d/4,0);return out}const old=P.old,st=Math.max(.074*k,d/60);let c=Math.max(3,Math.floor(d/st)),a=[];if((c%2===1)===old)c--;for(let i=0;i<c;i++)a.push((i%2===0)===old?o.u:n.m);let t=0;const w=a.map((_,i)=>1+.35*Math.max(0,1-i/4)),W=w.reduce((x,z)=>x+z,0);a.forEach((m,i)=>{const l=d*w[i]/W;put(t,m,t+l,.82+.16*Math.sin(Math.PI*(i+1)/(a.length+1)));t+=l})}
 else if(o.k==='m')seq([n.m,o.f==='upper'?o.u:o.lo,n.m],Math.min(.07*k,d/4),0);
 else{const a=o.f==='lower'?[o.lo,n.m,o.u,n.m]:[o.u,n.m,o.lo,n.m],st=Math.min(.1*k,d/(o.d?8:5));if(o.d){const t0=d-st*4.4;put(0,n.m,t0,1);seq(a,st,t0)}else seq(a,st,0)}return out}
function parse(){const doc=new DOMParser().parseFromString(tk.getMEI(),'application/xml'),by=new Map();for(const n of doc.querySelectorAll('note'))by.set(n.getAttribute('xml:id'),n);
 const ns=new Map(),bars=[],k=1/1000*P.rate,dyn=[],tm=tk.renderToTimemap({includeMeasures:true});let end=0;
 const tieEnd=new Map();for(const t of doc.querySelectorAll('tie')){const a=t.getAttribute('startid')?.slice(1),b=t.getAttribute('endid')?.slice(1);if(a&&b)tieEnd.set(b,a)}
 const stafs=[...new Set([...doc.querySelectorAll('staff')].map(s=>+s.getAttribute('n')||1))].sort((a,b)=>a-b),half=stafs.length>1?stafs[Math.ceil(stafs.length/2)-1]:99;
 /* высоту считаем сами: спрашивать движок про каждую ноту очень долго. Его спрашиваем только под знаком октавы */
 const AC={s:1,f:-1,x:2,ss:2,ff:-2},all8=new Map(),ms=[...doc.querySelectorAll('measure')],mi=x=>ms.indexOf(x?.closest('measure'));
 for(const o of doc.querySelectorAll('octave')){const a=mi(o),z=o.getAttribute('endid'),e=z?mi(by.get(z.slice(1))):a+(parseInt(o.getAttribute('tstamp2'))||0),st=o.getAttribute('staff')||'1',v=(o.getAttribute('dis')==='15'?24:12)*(o.getAttribute('dis.place')==='below'?-1:1);
  for(let i=Math.max(0,a);i<=Math.max(a,e);i++)if(ms[i]){const k=st+'|'+ms[i].getAttribute('xml:id');all8.set(k,i>a&&i<e&&!all8.has(k)?v:NaN)}}
 const st0=/<!--p:([0-9a-f]+)-->/.exec(P.mei)?.[1],nl=[...doc.querySelectorAll('note')],pit=st0&&st0.length===nl.length*2?new Map(nl.map((n,i)=>[n,parseInt(st0.substr(i*2,2),16)])):null;
 const pitch=(n,id)=>{if(pit)return pit.get(n);let o8=0;if(all8.size){const k=n.closest('staff')?.getAttribute('n')+'|'+n.closest('measure')?.getAttribute('xml:id');o8=all8.get(k)||0;if(all8.has(k)&&!o8)return tk.getMIDIValuesForElement(id).pitch}const c=n.querySelector('accid'),g=(x,k)=>x?.getAttribute(k),a=g(n,'accid.ges')||g(n,'accid')||g(c,'accid.ges')||g(c,'accid');return 12*(+(g(n,'oct.ges')||g(n,'oct'))+1)+PC[g(n,'pname')]+(AC[a]||0)+o8};
 const qs=[];for(const e of tm){const t=e.tstamp*k;qs.push([e.qstamp,t]);end=Math.max(end,t);if(e.measureOn)bars.push({id:e.measureOn,t,q:e.qstamp});
  for(const id of e.on||[]){const n=by.get(id);if(!n)continue;const m=pitch(n,id);if(!(m>20&&m<109))continue;const src=n.getAttribute('staff')||n.closest('[staff]')?.getAttribute('staff')||n.closest('staff')?.getAttribute('n')||1;
   const pn=n.getAttribute('pname'),d=((m-PC[pn])%12+12)%12,ac=d===1?'♯':d===11?'♭':d===2?'𝄪':d===10?'𝄫':'';ns.set(id,{id,m,t,e:t+.2,nm:RU[pn]+ac,h:+src>half?'L':'R',bar:bars.length-1})}
  for(const id of e.off||[]){const n=ns.get(id);if(n)n.e=t}}
 for(const [b,a] of tieEnd){let x=a;while(!ns.has(x)&&tieEnd.has(x))x=tieEnd.get(x);const A=ns.get(x),Bn=ns.get(b);if(A&&Bn&&A.m===Bn.m&&A!==Bn){Bn.tied=A;A.e=Math.max(A.e,Bn.e)}}
 bars.forEach((b,i)=>b.e=bars[i+1]?.t??end);const ix=new Map(bars.map((b,i)=>[b.id,i]));
 /* tstamp внутри такта → секунды */
 const unit=new Map();{let u=4;const w=doc.createTreeWalker(doc.documentElement,1);while(w.nextNode()){const n=w.currentNode,l=n.localName;if(l==='meterSig'&&n.getAttribute('unit'))u=+n.getAttribute('unit');else if((l==='scoreDef'||l==='staffDef')&&n.getAttribute('meter.unit'))u=+n.getAttribute('meter.unit');else if(l==='measure')unit.set(n.getAttribute('xml:id'),u)}}
 const qt=q=>{let a=0,b=qs.length-1;while(a<b){const c=a+b+1>>1;qs[c][0]<=q?a=c:b=c-1}const A=qs[a],Bq=qs[a+1];return Bq&&Bq[0]>A[0]?A[1]+(q-A[0])/(Bq[0]-A[0])*(Bq[1]-A[1]):A[1]};
 const at=x=>{const s=x.getAttribute('startid')?.slice(1);if(s&&ns.has(s))return ns.get(s).t;const id=x.closest('measure')?.getAttribute('xml:id'),b=bars[ix.get(id)];return b&&x.hasAttribute('tstamp')?qt(b.q+(+x.getAttribute('tstamp')-1)*4/unit.get(id)):null};
 const all=[...ns.values()].sort((a,b)=>a.t-b.t||a.m-b.m);const ref=x=>{const i=x.getAttribute('startid')?.slice(1);return i?by.get(i):null},hd=x=>{const s=x.getAttribute('staff');return!s||/ /.test(s)?'B':+s>half?'L':'R'};
 const upTo=x=>{const z=x.getAttribute('endid')?.slice(1);if(z)return ns.get(z)?.e??ns.get(by.get(z)?.querySelector?.('note')?.getAttribute('xml:id'))?.e??null;const q=/^(\d+)m\+([\d.]+)/.exec(x.getAttribute('tstamp2')||''),i=ix.get(x.closest('measure')?.getAttribute('xml:id'));if(!q||i==null)return null;const b=bars[i+ +q[1]];return b?qt(b.q+(+q[2]-1)*4/unit.get(b.id)):null};
 const of=x=>{const e=ref(x);if(e){const l=e.localName==='chord'?[...e.querySelectorAll('note')]:[e];return l.map(n=>ns.get(n.getAttribute('xml:id'))).filter(Boolean)}const t=at(x),h=hd(x);return t==null?[]:all.filter(n=>Math.abs(n.t-t)<.01&&(h==='B'||n.h===h))};
 express({doc,by,ns,bars,all,at,of,upTo,ref,ix,qs});
 /* педаль: [нажал, снял] */
 const pd=[];{const ev=[];for(const x of doc.querySelectorAll('pedal')){const t=at(x);if(t!=null)ev.push([t,x.getAttribute('dir')])}ev.sort((a,b)=>a[0]-b[0]||(a[1]==='up'?-1:1));let dn=null;for(const[t,d]of ev){if(dn!==null&&(d==='up'||d==='bounce'||d==='down')){pd.push([dn,t]);dn=null}if(d!=='up')dn=t}if(dn!==null)pd.push([dn,Math.min(end,dn+4)])}
 P.pedReal=pd.length>0;if(!pd.length&&P.autoPed){const c=new Set(bars.map(b=>b.t));for(const n of all)if(n.h==='L'&&n.m<50&&n.e-n.t>.35)c.add(n.t);const s=[...c].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.05);s.forEach((t,i)=>pd.push([t+.03,s[i+1]??end]))}
 /* пальцы из издания */
 for(const f of doc.querySelectorAll('fing')){const c=/[1-5]/.exec(f.textContent)?.[0];if(!c)continue;let n=ns.get(f.getAttribute('startid')?.slice(1))||by.get(f.getAttribute('startid')?.slice(1));
  if(n&&!n.m){const q=n.localName==='chord'?n:null;n=q?ns.get(q.querySelector('note')?.getAttribute('xml:id')):null}if(!n){const t=at(f),h=+(f.getAttribute('staff')||1)>half?'L':'R';if(t!=null)n=all.find(x=>Math.abs(x.t-t)<.01&&x.h===h&&!x.fix)}if(n)n.fix=+c}
 P.ns=ns;const od=P.seq?.map(x=>ix.get(x));P.ord=od&&od.length>=bars.length*.8&&!od.includes(undefined)?od:bars.map((_,i)=>i);P.all=all.filter(n=>!n.tied);P.every=all;P.bars=bars;P.end=end;P.ped=pd;finger('R');finger('L');
 for(const n of all)if(n.tied)n.f=0;P.byBar=bars.map(()=>[]);for(const n of P.all)P.byBar[n.bar].push(n);P.lo=Math.min(...all.map(n=>n.m));P.hi=Math.max(...all.map(n=>n.m))}

/* ---------- пальцы: самый удобный путь руки (диапазоны по Парнкатту) ---------- */
const TB={12:[-5,-3,1,5,8,10],13:[-4,-2,3,7,10,12],14:[-3,-1,5,9,12,14],15:[-1,1,7,10,13,15],23:[1,1,1,2,3,5],24:[1,1,3,4,5,7],25:[2,2,5,6,8,10],34:[1,1,1,2,2,4],35:[1,1,3,4,5,7],45:[1,1,1,2,3,5]};
const pair=(a,b,d)=>{if(a===b)return d===0?0:9+Math.abs(d)*.6;if(d===0)return 4;if(a>b){[a,b]=[b,a];d=-d}const[p,c,r,R,C,Q]=TB[a*10+b];let s=0;if(d<r)s+=(r-d)*1.1;if(d>R)s+=(d-R)*1.1;if(d<c)s+=(c-d)*2;if(d>C)s+=(d-C)*2;if(d<p)s+=(p-d)*8;if(d>Q)s+=(d-Q)*6;if(a===1&&d<0)s+=1;return s};
const COM=[[],[],[],[],[],[]];for(let k=1;k<32;k++){const a=[1,2,3,4,5].filter(f=>k>>(f-1)&1);COM[a.length].push(a)}
function finger(h){const sg=h==='R'?1:-1,gs=[];for(const n of P.all){if(n.h!==h)continue;const g=gs.at(-1);if(g&&n.t-g.t<.012)g.n.push(n);else gs.push({t:n.t,n:[n]})}
 let prev=null;for(const g of gs){g.n.sort((a,b)=>sg*(a.m-b.m));g.x=g.n.filter((n,i,a)=>!i||a[i-1].m!==n.m);if(g.x.length>5){g.c=null;prev=null;continue}
  const x=g.x,wide=x.length>1&&Math.abs(x.at(-1).m-x[0].m)>16;g.c=COM[x.length].map(f=>{let s=0;x.forEach((n,i)=>{if(f[i]===1&&isB(n.m))s+=x.length>1?.6:2;if(f[i]===4)s+=.5;if(f[i]===5)s+=.4;if(n.fix&&n.fix!==f[i])s+=40;if(i&&!wide)s+=pair(f[i-1],f[i],sg*(n.m-x[i-1].m))*1.2});if(x.length>1&&x.at(-1).m!==x[0].m&&Math.abs(x.at(-1).m-x[0].m)>6&&(f[0]!==1||f.at(-1)!==5))s+=1;if(x.length>1)s+=pair(f[0],f.at(-1),Math.min(15,sg*(x.at(-1).m-x[0].m)));return{f,s,p:null}});
  if(prev){const w=g.t-prev.t>.9?.3:1,A=prev.x,k=A.length>1&&x.length>1;for(const c of g.c){let bs=1e9,bp=null;for(const q of prev.c){const t=k?(pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m))+pair(q.f.at(-1),c.f.at(-1),sg*(x.at(-1).m-A.at(-1).m)))*.3:A.length>1||x.length>1?Math.min(...A.map((a,i)=>Math.min(...x.map((b,j)=>pair(q.f[i],c.f[j],sg*(b.m-a.m))))))*.6:pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m));const v=q.s+t*w;if(v<bs){bs=v;bp=q}}c.s+=bs;c.p=bp}g.pv=prev}prev=g}
 for(let i=gs.length-1,c=null;i>=0;i--){const g=gs[i];if(!g.c){c=null;continue}if(!c)c=g.c.reduce((a,b)=>a.s<b.s?a:b);g.x.forEach((n,j)=>n.f=c.f[j]);c=g.pv?c.p:null}}

/* ---------- строка нот для печати ---------- */
/* строка нот с подписями; nmOn названия, fgOn пальцы; z размер подписей, lim высота для них, live: на экране игры, иначе для печати */
function score(r,svg,z,lim,live,nmOn=true,fgOn=true){const d=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;const sv=document.importNode(d,true);sv.removeAttribute('width');sv.removeAttribute('height');r.style.minHeight='';r.append(sv);
 const NS='http://www.w3.org/2000/svg',box=r.getBoundingClientRect(),mk=(t,a,p,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.append(e);return e};
 const hl=document.createElementNS(NS,'svg'),ov=document.createElementNS(NS,'svg');hl.setAttribute('class','hl');ov.setAttribute('class','ov');r.L=ov;r.H=hl;const h1=Math.round(14*z);r.style.setProperty('--nf',Math.round(13*z)+'px');
 const g={R:new Map(),L:new Map()},H=sv.getBoundingClientRect().height;r.cir=[];
 for(const e of sv.querySelectorAll('g.note')){const n=P.ns.get(e.id);if(!n)continue;e.classList.add(n.h);if(!live&&n.tied)continue;const q=(e.querySelector('.notehead')||e).getBoundingClientRect(),x=q.left-box.left+q.width/2,y=q.top-box.top+q.height/2;if(live){r.cir.push([mk('circle',{cx:x,cy:y,r:Math.max(8,q.height*1.05)},hl),n]);n.c=r.cir.at(-1)[0];if(n.er)n.c.classList.add('er');if(n.tied)continue}const k=Math.round(n.t*200);if(!g[n.h].has(k))g[n.h].set(k,[]);g[n.h].get(k).push([x,n])}
 /* подписи: правая рука над строкой, левая под ней; соседние не налезают */
 const lane=(h,up)=>{let mx=0;const pl=[];if(nmOn||fgOn)for(const a of [...g[h].values()].sort((p,q)=>p[0][0]-q[0][0])){a.sort((p,q)=>q[1].m-p[1].m);const u=a.filter((z,i)=>!i||a[i-1][1].m!==z[1].m);if(u.length>5)continue;const x=u.reduce((s,z)=>s+z[0],0)/u.length,one=u.length===1,w=(nmOn?Math.max(...u.map(z=>z[1].nm.length)):1)*8*z+(one||!nmOn||!fgOn?2:14),R=one?nmOn+fgOn:u.length;
   /* самое низкое место, где подпись не задевает соседние */let base=0;const nb=pl.slice(-14).filter(q=>q.x+q.w/2+2>x-w/2).sort((p,q)=>p.s-q.s);for(const q of nb)if(q.s<base+R*h1+1&&q.b>base+.01)base=q.b;if(base+R*h1>lim)continue;pl.push({x,w,b:base+R*h1+1,s:base,u,one});mx=Math.max(mx,base+R*h1+1)}
  for(const q of pl){const t0=(up?mx-q.b:q.s)+Math.round(12*z);if(q.one){const n=q.u[0][1],G=mk('g',{class:h},ov);G.n=n;const y=up?-mx-6+t0:H+4+t0;if(nmOn)mk('text',{x:q.x,y,class:'nm'},G,n.nm);if(fgOn&&n.f)mk('text',{x:q.x,y:y+(nmOn?Math.round(13*z):0),class:'fg'},G,n.f)}
   else q.u.forEach(([,n],i)=>{const G=mk('g',{class:h},ov);G.n=n;const y=(up?-mx-6+t0:H+4+t0)+i*h1;if(nmOn)mk('text',{x:fgOn?q.x-6:q.x,y,class:'nm'},G,n.nm);if(fgOn&&n.f)mk('text',{x:nmOn?q.x+n.nm.length*3.9*z+3:q.x,y,class:'fg'},G,n.f)})}return mx};
 const t=lane('R',true),b=lane('L',false),top=t+22;r.style.paddingTop=top+'px';r.style.paddingBottom=b+10+'px';ov.style.top=hl.style.top=top+'px';ov.style.overflow=hl.style.overflow='visible';
 for(const m of sv.querySelectorAll('g.measure')){const i=P.bars.findIndex(z=>z.id===m.id);if(i<0)continue;m.i=i;const q=(m.querySelector('.staff')||m).getBoundingClientRect();mk('text',{x:q.left-box.left+10,y:-t-9,class:'bn'},ov,i+1)}
 if(live)r.prepend(hl);r.append(ov);return sv}

/* ---------- рояль ---------- */
let ac,out,buf=null,loading;const SN=[];for(let o=0;o<9;o++)for(const[n,p]of[['A',9],['C',0],['Ds',3],['Fs',6]]){const m=12*(o+1)+p;if(m>=21&&m<=108&&!(o===0&&n!=='A'))SN.push([n+o,m])}
/* три силы удара: тихий, средний и громкий рояль звучат по-разному, а не просто тише */
const LAY=[[4,.33,2.19],[8,.56,1.38],[12,.82,1]],bank=new Map();
function sample(l,n,m){const id=l+n;if(!bank.has(id))bank.set(id,(async()=>{const O=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,32000),r=await fetch('snd/'+l+'/'+n+'.mp3');if(!r.ok)throw 0;const a=await r.arrayBuffer(),q=await new Promise((y,x)=>{const p=O.decodeAudioData(a,y,x);p?.catch?.(x)}),d=q.getChannelData(0);let pk=0;for(let i=0;i<9000&&i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));let i=0;while(i<d.length&&Math.abs(d[i])<pk*.03)i++;const z={b:q,o:Math.max(0,i/q.sampleRate-.003),m};buf=buf||LAY.map(()=>new Map());buf[LAY.findIndex(x=>x[0]===l)].set(m,z)})().catch(e=>{bank.delete(id);throw e}));return bank.get(id)}
/* сначала средний слой, чтобы играть сразу, остальные догоняют; берём только нужные пьесе звуки */
function load(){const lo=(P?.lo??40)-2,hi=(P?.hi??90)+4,need=SN.filter(([,m])=>m>=lo-1&&m<=hi);const mid=Promise.all(need.map(([n,m])=>sample(8,n,m)));loading=mid.then(()=>Promise.all(need.flatMap(([n,m])=>[sample(4,n,m),sample(12,n,m)]))).catch(()=>{});return mid}
let lock;const awake=async v=>{try{if(v){lock=lock||await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null,{once:true})}else{const l=lock;lock=null;await l?.release()}}catch(e){lock=null}};
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=2.2;const cp=ac.createDynamicsCompressor(),wet=ac.createGain(),cv=ac.createConvolver(),n=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let q=0;q<2;q++){const a=ir.getChannelData(q);let l=0;for(let i=0;i<n;i++){l+=.35*(Math.random()*2-1-l);a[i]=i<ac.sampleRate*.012?0:l*(1-i/n)**3.2}}cv.buffer=ir;wet.gain.value=.15;cp.threshold.value=-8;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.2;out.connect(cp);out.connect(cv).connect(wet).connect(cp);cp.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
function strike(m,v,t,end){v=Math.max(.12,Math.min(1,v));let li=v<.44?0:v<.7?1:2;if(!buf[li].size)li=1;const L0=buf[li];let near=60,bd=99;for(const k of L0.keys()){const d=Math.abs(k-m);if(d<bd){bd=d;near=k}}const x=L0.get(near),[,nom,lg]=LAY[li],s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=x.b;s.playbackRate.value=2**((m-near)/12);f.type='lowpass';f.Q.value=.3;f.frequency.value=Math.min(15000,(2600+v*9000)*2**((v-nom)*3)*(1+Math.max(0,m-60)/40));const a=v**1.7*lg;t=Math.max(t,ac.currentTime);g.gain.setValueAtTime(a,t);s.connect(f).connect(g).connect(out);s.start(t,x.o);if(end!=null){const e=Math.max(end,t+.05),c=m>88?.6:m<45?.13:.075;g.gain.setTargetAtTime(0,e,c);s.stop(e+c*7)}s.g=g;return s}

/* ---------- исполнение: одна лента для звука и клавиш ---------- */
export{engine,audio,load,strike,awake,keyboard,give};
export const ctx=()=>ac,ready=()=>!!buf?.[1].size;
/* run: номера тактов; k: доля темпа; at: время ноты в пьесе, t и e: когда звучит */
export function ribbon(run,{hand='B',k=1,pedal=true,alive=true}={}){const rel=n=>{let e=n.pe;if(pedal)for(let a=0,b=P.ped.length-1;a<=b;){const c=a+b>>1,[d,u]=P.ped[c];if(n.pe<d)b=c-1;else if(n.pe>u)a=c+1;else{e=Math.max(e,u);break}}return e};
 const W=alive?P.warp:t=>t,q=[],bs=[];let end=0;for(const x of run){const B=P.bars[x],d=end-W(B.t);bs.push([end,B.t,x]);for(const n of P.byBar[x])if(hand==='B'||n.h===hand){const y={n,t:Math.max(0,W(n.t)+d+(alive?n.dt*k:0)),e:W(n.pe)+d,r:W(rel(n))+d};if(y.e<y.t+.03)y.e=y.t+.03;q.push(...spell(y,k))}end+=W(B.e)-W(B.t)}q.sort((a,b)=>a.t-b.t);
 /* время исполнения -> место в пьесе */
 const G=[];for(let i=0;i<run.length;i++){const B=P.bars[run[i]],n=8;for(let j=0;j<=n;j++){const t=B.t+(B.e-B.t)*j/n;G.push([bs[i][0]+W(t)-W(B.t),t])}}
 const place=t=>{let a=0,b=G.length-1;if(t<=0)return G[0][1]+t;while(a<b){const c=a+b+1>>1;G[c][0]<=t?a=c:b=c-1}const A=G[a],Z=G[a+1];return Z&&Z[0]>A[0]?A[1]+(t-A[0])/(Z[0]-A[0])*(Z[1]-A[1]):A[1]};return{q,end,place}}

/* ---------- печать: второй движок, чтобы не трогать ноты на экране ---------- */
let tk2=null;
export async function pdf({a,b,names=true,fings=true,tick=()=>{}}){const box=$('paper'),N=P.bars.length,all=a===0&&b===N-1,hard=P.level>=4;if(hard)names=fings=false;
 tk2=tk2||new verovio.toolkit();tk2.resetOptions();tk2.select({});tk2.setOptions({pageWidth:1700,pageHeight:100,scale:40,header:'none',footer:'none',adjustPageHeight:true,breaks:'auto',pageMarginLeft:20,pageMarginRight:20,pageMarginTop:20,pageMarginBottom:20,spacingLinear:.34,spacingNonLinear:.58,svgViewBox:true,mnumInterval:0,expandNever:true,svgCss:''});
 tk.loadData(P.mei);if(!tk2.select({measureRange:(a+1)+'-'+(b+1)})||!tk2.loadData(tk.getMEI()))throw Error('print');
 const part=all?'':a===b?', такт '+(a+1):`, такты ${a+1}–${b+1}`;box.replaceChildren();const n=tk2.getPageCount();for(let i=1;i<=n;i++){const r=el('div','sys');box.append(r);score(r,tk2.renderToSVG(i),.94,400,false,names,fings);if(i%12===0){tick(i,n);await new Promise(r=>setTimeout(r))}}
 const out=await pdfScore([...box.querySelectorAll('.sys')],short(P.title),(P.by||'')+part,async()=>{await new Promise(r=>setTimeout(r));return false});box.replaceChildren();return{pdf:out,name:short(P.title)+part}}
