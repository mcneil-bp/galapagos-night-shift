// One race, as each player's computer sees it. Everyone drives their own sled; the host also drives the computer racers.
import {Track,TRACKS,Racer,Bot,Field,BOTS,ITEMS,LAPS,roll} from './race.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>typeof v=='number'&&isFinite(v),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class RaceCore{
 /* o: net, me(), clock(), friends, card(id), ask(m), boss(), on(kind,data), controls() */
 constructor(o){this.o=o;this.T=null;this.E=[];this.rc=null;this.no=-1;this.uid=0;this.bt=0}
 get on(){return!!this.T}get me(){return this.mine}
 time(){return this.rc&&this.rc.st=='run'?this.o.clock()-this.rc.T0:-9}
 /* a new state from the race desk */
 view(v,old){const was=this.rc;this.rc=v;const me=this.o.me(),mineIn=v.pl.some(p=>p.id===me);if(v.st=='load'&&v.no!==this.no&&(mineIn||this.o.boss())){this.no=v.no;this.begin(v,mineIn)}if(v.st=='idle'||v.st=='lobby')this.end();
  if(this.T&&(v.st=='load'||v.st=='run'))this.E=this.E.filter(e=>v.pl.some(p=>p.id===e.id));if(v.st=='run'&&(!was||was.st!='run')&&this.T)this.o.on('count');if(v.st=='done'&&was&&was.st!='done'&&this.T)this.o.on('done',v)}
 begin(v,mineIn){this.T=new Track(v.tk,v.mi);this.F=new Field(this.T);this.mine=null;this.rank=GRIDN;this.lastS=-99;this.fast=0;const me=this.o.me();this.E=v.pl.map((p,i)=>{const bot=typeof p.b=='number',c=bot?{name:BOTS[p.b][0],color:BOTS[p.b][1],look:{paint:BOTS[p.b][2],bill:p.b==5?'bant':p.b==3?'bcow':'bsanta'}}:this.o.card(p.id)||{name:'Bill',color:'#a9713a',look:{}},r=new Racer(this.T,p.id,i),e={id:p.id,bot,name:c.name,color:c.color,look:c.look||{},r,buf:[],local:p.id===me&&mineIn,run:bot&&this.o.boss()};if(e.local)this.mine=e;if(e.run)e.ai=new Bot(r,p.b,Math.random);return e});this.o.on('begin',{mine:!!this.mine})}
 end(){if(!this.T)return;this.T=null;this.F=null;this.E=[];const m=this.mine;this.mine=null;this.o.on('end',{mine:!!m})}
 find(id){return this.E.find(e=>e.id===id)}
 order(){return[...this.E].sort((a,b)=>(a.r.fin&&b.r.fin?a.r.fin-b.r.fin:a.r.fin?-1:b.r.fin?1:b.r.prog-a.r.prog))}
 prog(id){const e=this.find(id);return e?e.r.prog:-1e5}
 eta(id){const e=this.find(id);return e&&this.T?Math.round((this.time()+Math.max(.3,(LAPS*this.T.L-e.r.prog)/25.5))*10)/10:0}
 send(e){this.o.net.on&&this.o.net.sendEvent({k:'ri',...e});this.apply(e,this.o.me())}
 mk(){return this.o.me()*1e6+(++this.uid)+Math.round(Math.random()*999)*1e8}
 use(e,back){const r=e.r,k=r.item;if(!k||r.roll>0||r.spin>0||r.kiss>0||r.fin)return;const O=this.order(),me=O.indexOf(e),fx=Math.sin(r.h),fz=Math.cos(r.h),m={t:'use',i:k,u:this.mk(),by:e.id,x:r.x,z:r.z,h:r.h,v:0};
  if(k=='cake'){const q=back?-1:1;m.x+=fx*2.8*q;m.z+=fz*2.8*q;m.h=back?r.h+Math.PI:r.h;m.v=back?16:Math.max(12,r.v)+20}else if(k=='nog'){m.x-=fx*3;m.z-=fz*3}else if(k=='goose'){m.x+=fx*2.8;m.z+=fz*2.8;m.v=Math.max(10,r.v)+8;const t=O.slice(0,me).reverse().find(q=>!q.r.fin);m.to=t?t.id:null}else if(k=='santa'){const t=O.find(q=>!q.r.fin&&q!==e);if(!t)return;m.to=t.id}
  if(k=='cocoa'||k=='cocoa3')r.zoom(1.35);if(k=='wreath')r.shield=1;if(k=='plow'){r.star=5.2;r.spin=0}if(--r.n<=0)r.item='';this.send(m)}
 /* something happened, here or on someone else's screen */
 apply(m,from){if(!this.T)return;const F=this.F;if(m.t=='box'){const i=m.i|0;if(i>=0&&i<F.box.length)F.box[i]=3.4;return}
  if(m.t=='use'){if(!ITEMS[m.i]||!num(m.x)||!num(m.z)||!num(m.h))return;const by=this.find(m.by);if(!by)return;if(['cake','goose','nog','santa'].includes(m.i))F.add({...m,v:clamp(+m.v||0,0,60)});if(m.i=='santa')this.lastS=this.time();if(m.i=='mist')for(const e of this.E){if(e===by||e.r.prog<=by.r.prog||e.r.fin)continue;if(e.local)this.o.on('kissed',by);if(e.run)e.ai.dizzy=4}this.o.on('use',{m,by});return}
  if(m.t=='hit'){F.del(m.u);this.o.on('hit',{m,who:this.find(m.id),by:this.find(m.by)})}}
 bots(a){if(!this.T||this.o.boss()||!Array.isArray(a))return;const t=performance.now();for(const q of a){if(!Array.isArray(q)||q.length<9||!q.slice(1).every(num))continue;const e=this.find(q[0]);if(!e||!e.bot)continue;e.buf.push({t,s:q.slice(1)});if(e.buf.length>12)e.buf.shift()}}
 pos(){const e=this.mine,r2=v=>Math.round(v*100)/100;if(!e)return[0,0,0,0,0,0,99,2,0,0];const r=e.r;return[r2(r.x),r2(r.y),r2(r.z),Math.round(r.h*1000)/1000,r2(clamp(r.v,-39,39)),r2(r.dr?r.dr*.9:r.st),99,2,Math.min(9,r.lap),r.flag]}
 lerp(e,b){const now=performance.now()-120;while(b.length>2&&b[1].t<=now)b.shift();if(!b.length)return null;const A=b[0],B=b[1]||A,k=B.t>A.t?clamp((now-A.t)/(B.t-A.t),0,1.3):0,s=A.s.map((v,i)=>i==3?v+wrap(B.s[3]-v)*k:i<6?v+(B.s[i]-v)*k:B.s[i]);return s}
 place(e,x,y,z,h,v,st,lap,flag){const r=e.r,T=this.T;r.x=x;r.y=y;r.z=z;r.h=h;r.v=v;r.st=st;const n=T.near(x,z,r.i);r.i=n.i;r.s=n.s;r.d=n.d;r.n0=n;let p=(lap-1)*T.L+n.s;if(r.seen){while(p-r.prog>T.L/2)p-=T.L;while(p-r.prog<-T.L/2)p+=T.L}r.seen=1;r.prog=p;r.lap=lap;r.fl=flag}
 flag(e){return e.local||e.run?e.r.flag:e.r.fl||0}
 step(dt){const T=this.T;if(!T||!this.rc)return;const t=this.time(),live=this.rc.st=='run'&&t>=0,boss=this.o.boss(),o=this.o;
  for(const e of this.E){if(e.local||e.run)continue;if(e.bot){const s=this.lerp(e,e.buf);if(s)this.place(e,s[0],s[1],s[2],s[3],s[4],s[5],s[6],s[7])}else{const f=o.friends.get(e.id),b=f&&f.buf.filter(q=>q.s[7]==2);if(b&&b.length){const s=this.lerp(e,b);if(s)this.place(e,s[0],s[1],s[2],s[3],s[4],s[5],s[8],s[9])}}const p=this.rc.pl.find(q=>q.id===e.id);e.r.fin=p&&p.f||0}
  this.F.step(dt,id=>{const e=this.find(id);return e&&e.r});const O=this.order(),lead=O.find(e=>!e.r.fin)||O[0];
  if(live)for(const e of this.E){const r=e.r;if(!e.local&&!e.run)continue;let ev=[];const rank=O.indexOf(e)+1;
   if(e.local){const c=o.controls(),gap=lead.r.prog-r.prog;r.rub=clamp(gap/1300,0,.1);let dr=false;for(const q of this.E){if(q===e)continue;const g=q.r.prog-r.prog;if(g>3&&g<16&&Math.abs(q.r.d-r.d)<1.7&&r.v>18)dr=true}r.draft=dr?r.draft+dt:Math.max(0,r.draft-dt*2);if(r.draft>1.25){r.draft=-1.5;r.zoom(.75);ev.push('draft')}ev.push(...r.step(dt,c))}
   else{const best=Math.max(...this.E.filter(q=>!q.bot&&!q.r.fin).map(q=>q.r.prog),-1e9);const a=e.ai.step(dt,t,best>-1e8?best:O[0].r.prog,this.E,this.F);if(e.ai.dizzy>0){e.ai.dizzy-=dt;r.st+=Math.sin(t*5+e.ai.ph)*.35;r.rub-=.04}ev=a.ev;if(a.act)this.use(e,rank==1&&a.act=='cake')}
   // gifts
   if(r.roll>0&&(r.roll-=dt)<=0){r.item=roll(rank,this.E.length,Math.random,t>18&&t-this.lastS>22&&lead!==e);r.n=r.item=='cocoa3'?3:1;if(e.local)ev.push('got')}
   for(const x of T.boxes){if(this.F.box[x.i]>0||Math.abs(T.gap(x.s,r.s))>1.9||Math.abs(x.d-r.d)>1.75||r.air&&r.airT>.5)continue;this.send({t:'box',i:x.i});if(!r.item&&!(r.roll>0)&&!r.fin){r.roll=1.25;ev.push('roll')}break}
   // trouble
   for(const it of[...this.F.it]){if(it.k=='santa'){if(it.to===e.id&&it.t>3){const h=r.hurt('santa');this.send({t:'hit',u:it.u,id:e.id,by:it.by,i:'santa',b:h===true?0:1});ev.push('hurt')}continue}if(it.by===e.id&&it.t<(it.k=='nog'?1.4:.7))continue;if(Math.hypot(it.x-r.x,it.z-r.z)>1.75||Math.abs((it.y??r.y)-r.y)>2.2)continue;const h=r.hurt(it.k);if(h===false&&r.star<=0&&it.k=='nog')continue;this.send({t:'hit',u:it.u,id:e.id,by:it.by,i:it.k,b:h===true?0:1});if(h===true)ev.push('hurt')}
   if(!r.fin)for(const h of T.haz){const p=T.hz(h,t);if(Math.hypot(p.x-r.x,p.z-r.z)<p.r+.85&&r.y-p.y<1.6){const w=r.hurt('haz');if(w===true){ev.push('hurt');this.send({t:'hit',u:0,id:e.id,by:null,i:h.k,b:0})}}}
   for(const q of this.E){if(q===e||q.r.fin&&!e.r.fin)continue;const k=r.push({x:q.r.x,y:q.r.y,z:q.r.z,h:q.r.h,v:q.r.v,flag:this.flag(q)});if(k==2){const w=r.hurt('star');if(w===true){ev.push('hurt');this.send({t:'hit',u:0,id:e.id,by:q.id,i:'plow',b:0})}}else if(k==1)ev.push('thump')}
   if(!r.fin&&r.lap>LAPS){r.fin=t;if(e.local)o.ask({a:'rfin',t});else o.botFin(e.id,t);ev.push('fin')}else if(r.lap>(e.lapS||1)&&!r.fin){e.lapS=r.lap;ev.push('lap')}
   if(e.local)for(const k of ev)o.on('ev',k)}
  else if(this.mine){const c=o.controls();if(t>-1.15&&t<-.12&&c.gas>0&&!this.gasWas)this.fast=1;if(t<-1.15&&c.gas>0||c.gas<=0)this.fast=c.gas<=0?0:this.fast;this.gasWas=c.gas>0;for(const e of this.E)if(e.local||e.run)e.r.y=T.at(e.r.s).y}
  if(live&&this.fast&&this.mine){this.fast=0;this.mine.r.zoom(1);this.o.on('ev','rocket')}
  this.rank=O.indexOf(this.mine)+1;if(boss&&o.net.on&&(this.bt-=dt)<0){this.bt=.1;const q=v=>Math.round(v*100)/100;const b=this.E.filter(e=>e.run).map(e=>[e.id,q(e.r.x),q(e.r.y),q(e.r.z),Math.round(e.r.h*1000)/1000,q(e.r.v),q(e.r.st),Math.min(9,e.r.lap),e.r.flag]);b.length&&o.net.sendEvent({k:'rb',b})}}
}
const GRIDN=8;
