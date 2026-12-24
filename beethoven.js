/* Бетховен по пояс за роялем: голова с портрета Й. К. Штилера (1820), корпус, рукава и кисти — отрисованные спрайты.
   Корпус неподвижен, двигаются руки (плечо, локоть, кисть), голова и лицо.
   window.Beet: cv — элемент, s — состояние, которым управляет страница. */
{
const EY=['norm','squint','glare','wide','soft','blink','left','right'],MO=['norm','tight','smile','ajar','half','shout'];
const L1=56,L2=52,FLOOR=234; // длины плеча и предплечья; ниже FLOOR — край рояля
const strip=(id,src,x,y,w,h,n)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image id="${id}" href="${src}" width="${w}" height="${h*n}" preserveAspectRatio="none"/></svg>`;
const img=(n,x,y,w,h,id='')=>`<image ${id&&`id="${id}"`} href="avatar/beet_${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
/* спрайты руки нарисованы вниз от сустава; кисть лежит под манжетой */
const arm=s=>`<g id="h${s}"><g transform="scale(-1 1)" id="r${s}">${s==='R'?'<path d="M-1 10L7 88" stroke="#6b4a2a" stroke-width="2.6"/><path d="M-1.500 10L6.500 88" stroke="#e9d9b8" stroke-width="1.300"/>':''}${img(s==='R'?'fist':'flat',-24,-4,48,56)}</g><g id="o${s}"${s==='R'?' transform="scale(-1 1)"':''}>${img('open',-24,-4,48,56)}</g></g><g id="u${s}">${img('upper',-24,-20,48,92)}</g><g id="f${s}">${img('fore',-24,-20,48,76)}</g>`;
const d=document.createElement('div');d.className='beet';d.setAttribute('aria-hidden','true');
d.innerHTML=`<svg viewBox="0 0 260 248" style="display:block;overflow:visible;width:100%;height:100%" stroke-linecap="round" stroke-linejoin="round">
<defs><clipPath id="edge"><path d="M-80 -80H340V${FLOOR}H-80z"/></clipPath><radialGradient id="shd"><stop offset=".35" stop-color="#05060a" stop-opacity=".75"/><stop offset="1" stop-color="#05060a" stop-opacity="0"/></radialGradient></defs>
<g clip-path="url(#edge)">${img('torso',30,104,200,140)}<ellipse cx="130" cy="138" rx="56" ry="24" fill="url(#shd)"/>
<g id="hd"><g transform="translate(74 -3) scale(.175)"><image href="avatar/beet_head.webp" width="720" height="870"/>${strip('ey','avatar/beet_eyes.webp',154,352,280,126,8)}${strip('mo','avatar/beet_mouth.webp',154,540,312,190,6)}</g></g>
${arm('L')}${arm('R')}</g></svg>`;
const n={};['hd','ey','mo','hL','hR','uL','uR','fL','fR','rL','rR','oL','oR'].forEach(i=>n[i]=d.querySelector('#'+i));
const s={anger:1,stop:0,walk:0,dir:0,hop:0,no:0,ear:0,glad:0,talk:0},c={stop:0,walk:0,ear:0,yaw:0,glad:0};let last=0,bl=0,nb=2,mi=0,mt=0,look=0,ev=0,mv=0;
const mix=(a,b,k)=>a+(b-a)*k,put=(e,v)=>{if(e._v!==v){e._v=v;e.setAttribute('transform',v)}},fr=(e,i,h)=>{if(e._i!==i){e._i=i;e.setAttribute('y',-i*h)}},vis=(e,on)=>{if(e._o!==on){e._o=on;e.style.display=on?'':'none'}};
/* поза руки в градусах: плечо, предплечье, кисть; 0 — вниз, плюс — влево, минус — вправо */
const pose=(k,x,y,u,f,h)=>{const R=Math.PI/180,ex=x-Math.sin(u*R)*L1,ey=y+Math.cos(u*R)*L1,wx=ex-Math.sin(f*R)*L2,wy=ey+Math.cos(f*R)*L2,T=(p,q,r)=>`translate(${p.toFixed(1)} ${q.toFixed(1)}) rotate(${r.toFixed(1)})`;
 put(n['u'+k],T(x,y,u));put(n['f'+k],T(ex,ey,f));put(n['h'+k],T(wx,wy,h))};
const step=(t,snap)=>{const dt=snap||Math.min(.06,t-last);last=t;const k=v=>1-Math.exp(-dt*v),st=t<s.stop,wk=t<s.walk,gl=t<s.glad&&!st,tk=t<s.talk;
 c.stop=mix(c.stop,st?1:0,k(st?16:6));c.walk=mix(c.walk,wk?1:0,k(10));c.ear=mix(c.ear,s.ear&&!st?1:0,k(6));c.glad=mix(c.glad,gl?1:0,k(9));c.yaw=mix(c.yaw,wk?s.dir:0,k(9));if(wk)look=t+.7;
 const p=c.stop,e=c.ear,a=s.anger,no=t<s.no?Math.sin(t*26)*5:0,nod=t<s.hop?Math.sin((s.hop-t)/.42*Math.PI)*3:0;
 put(n.hd,`translate(0 ${(nod-p*2).toFixed(1)}) rotate(${(Math.sin(t*1.1)*1.2+no+p*Math.sin(t*40)*1.2+e*5+c.yaw*3).toFixed(1)} 130 132)`);
 /* левая: лежит на рояле, у уха или вверх; правая дирижирует или вверх */
 const q=Math.sin(t*2.4),w=Math.sin(t*4.8),j=p*Math.sin(t*38)*2.5,m3=(r,b,z)=>mix(mix(r,b,e),z,p);
 pose('L',49,154,m3(13+c.glad*4,80,86)+j,m3(-86+Math.sin(t*1.3)-c.glad*8,-130,-170)+j,m3(-82,-146,-186)+j*2);
 pose('R',211,154,mix(-13-c.glad*14+w*1.5,-86,p)-j,mix(-162+q*7+w*3,-190,p)-j,mix(-164+q*11,-174,p)-j*2);
 const oL=p>.35||e>.35,oR=p>.35;vis(n.oL,oL);vis(n.rL,!oL);vis(n.oR,oR);vis(n.rR,!oR);
 /* глаза */
 if(t>nb){bl=t;nb=t+2+Math.random()*3.5}
 let ei=st?(a>=3?'wide':'glare'):gl?'soft':t<bl+.12?'blink':t<look&&a<2?(s.dir<0?'left':'right'):a<.7?'soft':a<1.5?'norm':a<2.5?'squint':'wide';fr(n.ey,EY.indexOf(ei),126);
 /* рот: открывается по ступеням, при голосе шевелится */
 if(t>mv){mv=t+.075;ev=Math.random()}
 const goal=tk?(st?(ev<.3?4:5):[3,4,4,5][ev*4|0]):st?5:gl?2:a<1.5?0:a<2.5?1:3,O=[0,0,0,1,2,3],I=[0,3,4,5];
 if(goal!==mi&&t>mt){mt=t+.035;const f=O[mi],g=O[goal];mi=f===g?goal:g===0&&f===1?goal:I[f+Math.sign(g-f)]}
 if(snap)mi=goal;fr(n.mo,mi,190)};
const calm=matchMedia('(prefers-reduced-motion:reduce)');let f=0;
const loop=ms=>{requestAnimationFrame(loop);if(!d.isConnected||document.hidden||++f%(calm.matches?12:2))return;step(ms/1000)};
step(performance.now()/1000,9);requestAnimationFrame(loop);window.Beet={cv:d,s,step};
}
