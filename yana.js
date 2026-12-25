/* Яна. Контур снят с картинки агента (112 лучей), глаза той же формы, рот дорисован.
   Состояние меняется плавно: Y.s — что сейчас происходит, время в секундах performance.now()/1000. */
import{level}from'./voice.js';
const HALF=[222,221,220,218,214,209,201,194,188,184,184,186,190,197,205,212,218,222,224,225,224,221,217,212,204,199,194,194,197,204,212,220,226,231,233,233,233,230,226,218,211,205,202,204,210,216,221,225,228,227,226,222,217,210,203,198,196];
const R=Array.from({length:112},(_,i)=>HALF[i<57?i:112-i]),MEAN=R.reduce((a,b)=>a+b)/112;
/* глаз слева: 12 точек, одинаковый порядок во всех видах, поэтому один вид перетекает в другой */
const EYE={
 calm:[[-40,10],[-33,-8],[-16,-21],[0,-24],[16,-21],[33,-8],[40,10],[33,23],[14,18],[0,17],[-14,18],[-33,23]],
 open:[[-28,2],[-24,-17],[-13,-30],[0,-34],[13,-30],[24,-17],[28,2],[22,22],[11,32],[0,35],[-11,32],[-22,22]],
 rage:[[-40,-8],[-37,-26],[-19,-20],[0,-10],[18,0],[36,11],[37,20],[25,31],[11,35],[-2,35],[-16,31],[-32,15]],
 glad:[[-42,14],[-36,-9],[-19,-27],[0,-32],[19,-27],[36,-9],[42,14],[33,18],[17,-3],[0,-10],[-17,-3],[-33,18]],
 flat:[[-38,2],[-33,-6],[-16,-7],[0,-7],[16,-7],[33,-6],[38,2],[32,12],[15,17],[0,18],[-15,17],[-32,12]]};
/* рот: полуширина, раскрытие, улыбка (вверх плюс), квадратность низа */
const MOUTH={calm:[34,0,13,0],open:[17,24,2,0],rage:[62,74,-20,1],glad:[52,50,16,0],flat:[30,0,-3,0],sad:[28,0,-12,0]};
const el=document.createElement('div');el.className='yana';el.setAttribute('aria-hidden','true');
el.innerHTML=`<svg viewBox="70 90 500 470"><defs><clipPath id="ymc"><path id="ymp"/></clipPath></defs><g id="yb"><path id="ybody" fill="#ffcc16"/><g id="yf"><path id="yl" fill="#2b1700"/><path id="yr" fill="#2b1700"/><path id="ym" fill="#5a0d12" stroke="#2b1700" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#ymc)"><ellipse id="yt" rx="34" ry="22" fill="#ff6a5e"/><rect id="yh" width="170" height="17" fill="#fff"/></g><path id="ymo" fill="none" stroke="#2b1700" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></g></g></svg>`;
const n={};for(const i of['yb','ybody','yf','yl','yr','ym','ymp','ymo','yt','yh'])n[i]=el.querySelector('#'+i);
const s={rage:0,cross:0,glad:0,hop:0,no:0,talk:0,ear:0,look:0};
const c={eye:EYE.calm.map(p=>[...p]),m:[...MOUTH.calm],sp:0,tilt:0,tk:0,lx:0,sq:0};let last=0,blink=2,ev=0,evT=0;
const f=v=>v.toFixed(1),smooth=p=>{const L=p.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let q=mid(p[L-1],p[0]),d=`M${f(q[0])} ${f(q[1])}`;for(let i=0;i<L;i++){q=mid(p[i],p[(i+1)%L]);d+=`Q${f(p[i][0])} ${f(p[i][1])} ${f(q[0])} ${f(q[1])}`}return d+'Z'};
function step(t){const dt=Math.min(.06,t-last);last=t;const k=v=>1-Math.exp(-dt*v),mix=(a,b,z)=>a+(b-a)*z,rage=t<s.rage,glad=!rage&&t<s.glad,cross=!rage&&t<s.cross,st=rage?'rage':glad?'glad':cross?'flat':s.ear?'open':'calm';
 const E=EYE[st],q=k(rage?26:14);c.eye.forEach((p,i)=>{p[0]=mix(p[0],E[i][0],q);p[1]=mix(p[1],E[i][1],q)});
 /* речь: рот открывается и закрывается случайными слогами */
 const talk=t<s.talk;if(t>evT){evT=t+.07+Math.random()*.05;ev=talk?(ev>.45?Math.random()*.35:.55+Math.random()*.45):0}const lv=level();if(lv!=null)ev=lv;/* записанный голос: рот по громкости */c.tk=mix(c.tk,ev,k(30));
 const M=[...MOUTH[cross?'sad':st]];if(rage){M[1]*=talk?.55+.5*c.tk:.9}else if(talk){M[1]=glad?18+c.tk*38:c.tk*34;if(!glad){M[0]=30-c.tk*7;M[2]=cross?-8:6}}M.forEach((v,i)=>c.m[i]=mix(c.m[i],v,k(rage?26:20)));
 c.sp=mix(c.sp,rage?1:0,k(rage?22:7));c.tilt=mix(c.tilt,s.ear?9:0,k(7));c.lx=mix(c.lx,s.look*16,k(8));
 /* тело: дышит, лепестки в гневе вытягиваются в шипы */
 const P=[],br=Math.sin(t*1.9)*2.2;for(let i=0;i<112;i++){const a=-Math.PI/2+i/112*2*Math.PI,w=Math.sin(t*2.3+i*.337)*2.4*(1-c.sp),j=c.sp*Math.sin(t*61+i*2.1)*2.5,r=MEAN+(R[i]-MEAN)*(1+c.sp*1.15)+br+w+j;P.push([320+Math.cos(a)*r,325+Math.sin(a)*r])}n.ybody.setAttribute('d',smooth(P));const hue=`rgb(255 ${Math.round(204-c.sp*82)} ${Math.round(22+c.sp*12)})`;if(hue!==c.hue)n.ybody.setAttribute('fill',c.hue=hue);/* в гневе краснеет */
 const hop=t<s.hop?Math.sin((s.hop-t)/.36*Math.PI):0,no=t<s.no?Math.sin(t*24)*15:0,jx=c.sp*Math.sin(t*47)*4,jy=c.sp*Math.cos(t*53)*4,sq=1+hop*.05+(talk?c.tk*.018:0);
 n.yb.setAttribute('transform',`translate(${f(jx)} ${f(jy-hop*22)}) rotate(${f(c.tilt+Math.sin(t*1.1)*1.6+(glad?Math.sin(t*7)*4:0))} 320 540) translate(320 540) scale(${(2-sq).toFixed(3)} ${sq.toFixed(3)}) translate(-320 -540)`);
 if(t>blink+.13)blink=t+2+Math.random()*3;const bl=t>blink&&!rage&&!glad?.12:1;
 n.yf.setAttribute('transform',`translate(${f(no+c.lx)} -48)`);
 const eye=(x,m)=>smooth(c.eye.map(p=>[x+p[0]*m,331+p[1]*bl]));n.yl.setAttribute('d',eye(260,1));n.yr.setAttribute('d',eye(380,-1));
 const[w,h,z,b]=c.m,y=402,d=h<2.5?`M${f(320-w)} ${f(y-z*.6)}Q320 ${f(y+z*1.4)} ${f(320+w)} ${f(y-z*.6)}`:`M${f(320-w)} ${f(y-z*.6)}Q320 ${f(y+z*.5-(b*14))} ${f(320+w)} ${f(y-z*.6)}C${f(320+w*(1+b*.1))} ${f(y+h*(.75+b*.3))} ${f(320+w*(.5+b*.35))} ${f(y+h)} 320 ${f(y+h)}S${f(320-w*(1+b*.1))} ${f(y+h*(.75+b*.3))} ${f(320-w)} ${f(y-z*.6)}Z`;
 const line=h<2.5;for(const e of[n.ym,n.ymo,n.ymp])e.setAttribute('d',d);n.ym.setAttribute('fill',line?'none':'#5a0d12');n.yt.setAttribute('cx',320);n.yt.setAttribute('cy',f(y+h));n.yh.setAttribute('x',235);n.yh.setAttribute('y',f(y-20-b*6));n.yh.setAttribute('height',f(line?0:h>34?26+b*14:0));n.yt.setAttribute('opacity',h>20?1:0)}
const calm=matchMedia('(prefers-reduced-motion:reduce)');let fr=0;const loop=ms=>{requestAnimationFrame(loop);if(document.hidden||calm.matches&&++fr%6)return;step(ms/1000)};requestAnimationFrame(loop);
export const Y={el,s};
