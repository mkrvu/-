/* Записанный голос Яны. Реплика собирается из готовых клипов: voice/voice.json хранит фразы, tools/voice.py их записывает.
   Чего нет в записи (редкие названия пьес, числа), видно в подписи, но не произносится. */
import{audio}from'./core/engine.js';
export const key=s=>s.toLowerCase().replace(/ё/g,'е').replace(/♯/g,' диез').replace(/♭/g,' бемоль').replace(/[^а-яa-z0-9]+/g,' ').trim();
const M=new Map(),buf=new Map();let longest=1,cur=null,bus,an,wave;
/* фраза -> [{f: файл, c: характер или null}] */
export const ready=fetch('voice/voice.json').then(r=>r.ok?r.json():[]).then(l=>{for(const[t,f,c]of l){const k=key(t);M.has(k)?M.get(k).push({f,c}):M.set(k,[{f,c}]);longest=Math.max(longest,k.split(' ').length)}}).catch(()=>{});
export const has=()=>M.size>0;
const get=f=>{if(!buf.has(f))buf.set(f,fetch('voice/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>audio().decodeAudioData(b)).catch(()=>{buf.delete(f);return null}));return buf.get(f)};
/* слова подписи -> куски: {n: сколько слов подписи, f: файл или null} */
export function cut(words,char){const W=words.map(key),out=[];let i=0;while(i<W.length){let best=null;for(let n=Math.min(longest,W.length-i);n>0&&!best;n--){const k=W.slice(i,i+n).filter(Boolean).join(' '),v=k&&M.get(k);if(v){const x=v.find(x=>x.c===char)||v.find(x=>x.c==null)||v[0];best={n,f:x.f}}}out.push(best||{n:1,f:null});i+=best?.n||1}return out}
export const warm=(texts,char)=>ready.then(async()=>{for(const t of texts)for(const p of cut(t.trim().split(/\s+/),char))if(p.f)await get(p.f)});
export const stop=()=>{if(cur){cur.dead=true;for(const s of cur.s)try{s.stop()}catch(e){}cur=null}};
export const on=()=>!!cur;
/* громкость прямо сейчас, 0–1: по ней двигается рот */
export function level(){if(!cur||!an)return null;an.getFloatTimeDomainData(wave);let e=0;for(const v of wave)e+=v*v;return Math.min(1,Math.sqrt(e/wave.length)*4.2)}
/* возвращает null, если сказать нечего, иначе расписание: {wait: до начала, at: [секунда для каждого слова], total} */
export async function say(words,char){await ready;stop();const parts=cut(words,char);if(!parts.some(p=>p.f))return null;const c=audio();if(c.state!=='running')return null;const me=cur={s:[],dead:false};const bs=await Promise.race([Promise.all(parts.map(p=>p.f&&get(p.f))),new Promise(r=>setTimeout(r,2500))]);if(me.dead)return{dead:true};if(!bs||!bs.some(Boolean)){cur=null;return null}
 if(!bus){bus=c.createGain();bus.gain.value=1;an=c.createAnalyser();an.fftSize=1024;wave=new Float32Array(1024);bus.connect(an);bus.connect(c.destination)}
 let t=0;const at=[],t0=c.currentTime+.03;let w=0;parts.forEach((p,i)=>{const b=bs[i],d=b?b.duration:0,ws=words.slice(w,w+p.n),L=ws.reduce((a,x)=>a+x.length+1,0);let k=0;for(const x of ws){at.push(t+d*k/L*.92);k+=x.length+1}w+=p.n;if(b){const s=c.createBufferSource();s.buffer=b;s.connect(bus);s.start(t0+t);me.s.push(s);t+=d+(/[.!?:]$/.test(ws.at(-1))?.07:.01)}});
 const z=me.s.at(-1);z.onended=()=>{if(cur===me)cur=null};return{at,total:t,t0:()=>c.currentTime-t0}}
