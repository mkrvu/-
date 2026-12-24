/* PDF без сторонних библиотек: только векторные контуры, буквы тоже контурами, поэтому лист одинаков в любой программе.
   Координаты в пунктах, начало слева сверху. glyphs.json: знак → [ширина, контур], кегль 1000 */
let G=null;const glyphs=async()=>G=G||await fetch('glyphs.json').then(r=>{if(!r.ok)throw Error('glyphs');return r.json()});
export const MM=72/25.4;const n=v=>{const s=v.toFixed(2);return s.includes('.')?s.replace(/\.?0+$/,''):s},enc=new TextEncoder();
const pack=async s=>new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
/* контур SVG → команды PDF */
function path(d){const t=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)||[],o=[];let i=0,c='',x=0,y=0,sx=0,sy=0,px=0,py=0,last='';const v=()=>+t[i++];
 while(i<t.length){if(/[a-zA-Z]/.test(t[i]))c=t[i++];const r=c===c.toLowerCase(),k=c.toUpperCase(),X=r?x:0,Y=r?y:0,cu=(a,b,e,f,g,h)=>{o.push([a,b,e,f,g,h].map(n).join(' ')+' c');px=e;py=f;x=g;y=h};
  if(k==='Z'){o.push('h');x=sx;y=sy}
  else if(k==='M'){x=X+v();y=Y+v();sx=x;sy=y;o.push(n(x)+' '+n(y)+' m');c=r?'l':'L'}
  else if(k==='L'||k==='H'||k==='V'){if(k!=='V')x=X+v();if(k!=='H')y=Y+v();o.push(n(x)+' '+n(y)+' l')}
  else if(k==='C'){const a=[v(),v(),v(),v(),v(),v()];cu(X+a[0],Y+a[1],X+a[2],Y+a[3],X+a[4],Y+a[5])}
  else if(k==='S'){const a=[v(),v(),v(),v()],s=/[CS]/.test(last);cu(s?2*x-px:x,s?2*y-py:y,X+a[0],Y+a[1],X+a[2],Y+a[3])}
  else if(k==='Q'||k==='T'){let qx,qy;if(k==='Q'){qx=X+v();qy=Y+v()}else{const s=/[QT]/.test(last);qx=s?2*x-px:x;qy=s?2*y-py:y}const ex=X+v(),ey=Y+v();cu(x+2/3*(qx-x),y+2/3*(qy-y),ex+2/3*(qx-ex),ey+2/3*(qy-ey),ex,ey);px=qx;py=qy}
  else throw Error('path '+c);last=k}return o.join(' ')}
const oval=(x,y,a,b)=>{const k=.5523;return`${n(x+a)} ${n(y)} m ${[x+a,y+b*k,x+a*k,y+b,x,y+b].map(n).join(' ')} c ${[x-a*k,y+b,x-a,y+b*k,x-a,y].map(n).join(' ')} c ${[x-a,y-b*k,x-a*k,y-b,x,y-b].map(n).join(' ')} c ${[x+a*k,y-b,x+a,y-b*k,x+a,y].map(n).join(' ')} c h`};
const rgb=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(v=>n(v/255)).join(' ');
export class Pdf{
 constructor(title){this.t=title;this.pg=[];this.f=new Map()}
 page(w,h){this.c=[`1 0 0 -1 0 ${n(h)} cm`];this.pg.push({w,h,c:this.c});this.w=w;this.h=h}
 put(s){this.c.push(s)}
 form(key,ops){if(!this.f.has(key))this.f.set(key,{id:'F'+this.f.size,ops:ops()});return this.f.get(key).id}
 width(s,size){return[...s].reduce((a,ch)=>a+(G[ch]?.[0]??500),0)*size/1000}
 text(x,y,s,size,o={}){const w=this.width(s,size);x-=o.a==='middle'?w/2:o.a==='end'?w:0;this.put(`${o.c||'0 0 0'} rg`);for(const ch of s){const g=G[ch];if(g?.[1])this.put(`q ${n(size/1000*100)/100} 0 0 ${-n(size/1000*100)/100} ${n(x)} ${n(y)} cm /${this.form('t'+ch,()=>g[1]+' f')} Do Q`);x+=(g?.[0]??500)*size/1000}return x}
 async blob(){const out=[],at=[];let len=0;const w=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);len+=b.length},obj=(i,x)=>{at[i]=len;w(i+' 0 obj\n');w(x);w('\nendobj\n')},st=async(i,d,s)=>{const b=await pack(s);at[i]=len;w(`${i} 0 obj\n<<${d}/Filter/FlateDecode/Length ${b.length}>>stream\n`);w(b);w('\nendstream\nendobj\n')};
  const F=[...this.f.values()],P=this.pg,p0=5+F.length;w('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,`<</Type/Pages/Count ${P.length}/Kids[${P.map((_,i)=>p0+i*2+' 0 R').join(' ')}]>>`);
  obj(3,`<</Title<FEFF${[...Array(this.t.length).keys()].map(i=>this.t.charCodeAt(i).toString(16).padStart(4,'0')).join('')}>>>`);obj(4,`<</XObject<<${F.map((f,i)=>`/${f.id} ${5+i} 0 R`).join('')}>>>>`);
  for(let i=0;i<F.length;i++)await st(5+i,'/Type/XObject/Subtype/Form/BBox[-9000 -9000 9000 9000]',F[i].ops);
  for(let i=0;i<P.length;i++){obj(p0+i*2,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(P[i].w)} ${n(P[i].h)}]/Resources 4 0 R/Contents ${p0+i*2+1} 0 R>>`);await st(p0+i*2+1,'',P[i].c.join('\n'))}
  const x=len;w(`xref\n0 ${at.length}\n0000000000 65535 f \n`+at.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${at.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
}
/* одна строка нот с экрана: берём положение каждого контура как его видит браузер. m: пунктов в пикселе */
function system(pdf,sys,X,Y,m){const o=sys.getBoundingClientRect(),mx=e=>{const a=e.getScreenCTM();return[a.a*m,a.b*m,a.c*m,a.d*m,(a.e-o.left)*m+X,(a.f-o.top)*m+Y]},cm=a=>a.map((v,i)=>i<4?+v.toFixed(5):n(v)).join(' ')+' cm';
 for(const e of sys.querySelectorAll('path,use,polygon,polyline,ellipse,circle,rect,line,text')){if(e.closest('defs,symbol'))continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||!e.getClientRects().length&&e.localName!=='path')continue;const at=k=>+e.getAttribute(k)||0,tag=e.localName,fill=s.fill!=='none',line=s.stroke!=='none'&&parseFloat(s.strokeWidth)>0;
  if(tag==='text'){words(pdf,e,s,mx(e),m);continue}
  if(tag==='use'){const h=(e.getAttribute('href')||e.getAttributeNS('http://www.w3.org/1999/xlink','href')||'').slice(1),t=document.getElementById(h),p=t&&(t.localName==='path'?[t]:[...t.querySelectorAll('path')]);if(!p?.length)continue;const a=mx(e),id=pdf.form('g'+h.split('-')[0],()=>p.map(q=>{const b=q.transform.baseVal.consolidate()?.matrix;return'q '+(b?[b.a,b.b,b.c,b.d,b.e,b.f].join(' ')+' cm ':'')+path(q.getAttribute('d'))+' f Q'}).join(' '));pdf.put(`q ${rgb(s.fill)} rg ${cm(a)} 1 0 0 1 ${at('x')} ${at('y')} cm /${id} Do Q`);continue}
  let d;if(tag==='path')d=path(e.getAttribute('d')||'');else if(/^poly/.test(tag)){const p=(e.getAttribute('points').match(/-?[\d.]+/g)||[]);d='';for(let i=0;i+1<p.length;i+=2)d+=`${p[i]} ${p[i+1]} ${i?'l':'m'} `;if(tag==='polygon')d+='h'}else if(tag==='rect')d=`${at('x')} ${at('y')} ${at('width')} ${at('height')} re`;else if(tag==='line')d=`${at('x1')} ${at('y1')} m ${at('x2')} ${at('y2')} l`;else d=oval(at('cx'),at('cy'),at('rx')||at('r'),at('ry')||at('r'));
  if(!d||!fill&&!line)continue;const da=s.strokeDasharray!=='none'?s.strokeDasharray.match(/[\d.]+/g).join(' '):'';pdf.put(`q ${cm(mx(e))} ${fill?rgb(s.fill)+' rg ':''}${line?`${rgb(s.stroke)} RG ${n(parseFloat(s.strokeWidth))} w ${s.strokeLinecap==='round'?1:s.strokeLinecap==='square'?2:0} J ${s.strokeLinejoin==='round'?1:0} j [${da}] 0 d `:''}${d} ${fill&&line?'B':fill?'f':'S'} Q`)}}
function words(pdf,e,s,a,m){const runs=[];const w=document.createTreeWalker(e,4);let cur=null;while(w.nextNode()){const p=w.currentNode.parentElement,z=parseFloat(getComputedStyle(p).fontSize),t=w.currentNode.data.replace(/\s+/g,' ');if(!z||!t.trim())continue;const b=p.closest('[x],[y]')||e;if(!cur||b!==cur.b){cur={b,x:+(b.getAttribute('x')??e.getAttribute('x'))||0,y:+(b.getAttribute('y')??e.getAttribute('y'))||0,r:[]};runs.push(cur)}cur.r.push([cur.r.length?t:t.trimStart(),z,getComputedStyle(p).fill])}
 const k=Math.hypot(a[0],a[1]);for(const u of runs){const f=e.closest('.ov')?k:k*.86,W=u.r.reduce((q,[t,z])=>q+pdf.width(t,z*f),0);let x=a[0]*u.x+a[2]*u.y+a[4]-(s.textAnchor==='middle'?W/2:s.textAnchor==='end'?W:0);const y=a[1]*u.x+a[3]*u.y+a[5];for(const[t,z,c]of u.r)x=pdf.text(x,y,t,z*f,{c:rgb(c)})}}
/* лист A4 с нотами: строки целиком, номер страницы внизу. Строки должны быть на экране в масштабе 1 */
export async function score(list,title,sub,tick){await glyphs();const p=new Pdf(title),W=210*MM,H=297*MM,L=12*MM,B=H-14*MM,m=(W-2*L)/list[0].offsetWidth;p.page(W,H);let y=12*MM,sz=20;while(sz>9&&p.width(title,sz)>W-2*L)sz--;p.text(L,y+16,title,sz);let s2=11;while(s2>6&&p.width(sub,s2)>W-2*L)s2-=.5;p.text(L,y+32,sub,s2,{c:'.25 .25 .25'});y+=46;let i=0;
 /* если чуть ужать строки и выйдет меньше листов, ужимаем */const hs=list.map(r=>r.offsetHeight*m),fit=z=>{let n=1,q=y;hs.forEach((h,j)=>{if(j&&q+h*z>B){n++;q=12*MM}q+=h*z+10});return n},z=[.92,.86,.8].find(z=>fit(z)<fit(1))||1;
 for(const r of list){const h=r.offsetHeight*m*z;if(i&&y+h>B){p.page(W,H);y=12*MM}const k=Math.min(1,(B-y)/h),s=m*z*k;system(p,r,L+(W-2*L)*(1-z*k)/2,y,s);y+=h*k+10;if(++i%6===0&&await tick?.(i))return null}
 const N=p.pg.length;if(N>1)p.pg.forEach((g,i)=>{p.c=g.c;p.text(W/2,H-7*MM,`${i+1} / ${N}`,9,{a:'middle',c:'.4 .4 .4'})});return p.blob()}
/* клавиатура в натуральную величину: белая 23,5 мм. Стыки листов между ми и фа или си и до, чёрные клавиши не режутся */
export async function keyboard(three,names){await glyphs();/* октава, первая ступень, сколько белых */const S=three?[[2,0,10],[3,3,11],[5,0,10]]:[[3,0,10],[4,3,11]],p=new Pdf('Клавиатура для стола'),W=297*MM,H=210*MM,K=23.5*MM,A=150*MM,NM=['до','ре','ми','фа','соль','ля','си'],OC=['','','большая октава','малая октава','1-я октава','2-я октава','3-я октава'],Y=34*MM,DX=[-2.35,2.35,0,-3.36,0,3.36,0];
 S.forEach(([o,d,c],i)=>{p.page(W,H);const X=(W-c*K)/2,last=i===S.length-1;p.text(X,16*MM,`Лист ${i+1} из ${S.length}`,15);p.text(X,23*MM,last?'Приклей слева к предыдущему листу.':`Отрежь по правому краю клавиш и приклей к нему лист ${i+2}.`,10.5,{c:'.25 .25 .25'});
  p.put(`0 0 0 RG .8 w`);for(let k=0;k<c;k++){const g=d+k,x=X+k*K,oc=o+(g/7|0);p.put(`${n(x)} ${n(Y)} ${n(K)} ${n(A)} re S`);if(names){p.text(x+K/2,Y+A-(g%7===0?9:6)*MM,NM[g%7],15,{a:'middle'});if(g%7===0)p.text(x+K/2,Y+A-3.5*MM,OC[oc],6.6,{a:'middle',c:'.3 .3 .3'})}}
  for(let k=0;k<c-1;k++){const g=(d+k)%7;if(g===2||g===6)continue;p.put(`.1 .1 .1 rg ${n(X+(k+1)*K+(DX[g]-6.6)*MM)} ${n(Y)} ${n(13.2*MM)} ${n(95*MM)} re f`)}
  const y=Y+A+12*MM;p.put(`0 0 0 RG 1 w ${n(X)} ${n(y)} m ${n(X+50*MM)} ${n(y)} l ${n(X)} ${n(y-5)} m ${n(X)} ${n(y+5)} l ${n(X+50*MM)} ${n(y-5)} m ${n(X+50*MM)} ${n(y+5)} l S`);p.text(X+54*MM,y+4,'Здесь ровно 5 см. Если меньше, печатай в масштабе 100%.',10.5,{c:'.25 .25 .25'})});return p.blob()}
/* скачать или отдать на печать сам файл */
const save=(b,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
export async function give(b,name,print){name=name.replace(/[\\/:*?"<>|]+/g,' ').trim()+'.pdf';if(!print)return save(b,name);
 if(matchMedia('(pointer:coarse)').matches){const f=new File([b],name,{type:'application/pdf'});if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f],title:name})}catch(e){if(e.name==='AbortError')return}return save(b,name)}
 document.getElementById('pfr')?.remove();const i=document.createElement('iframe');i.id='pfr';i.src=URL.createObjectURL(b);i.onload=()=>setTimeout(()=>{try{i.contentWindow.focus();i.contentWindow.print()}catch(e){save(b,name)}},300);document.body.append(i)}
