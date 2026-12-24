// Clubhouse games: one shared poker table, one darts match, the jukebox queue.
// The host (or a solo player) keeps the real copy; everyone else sends requests and gets the results back.
import {Table} from './poker.js';
import {Desk} from './race.js';
export const RING=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
/* board radius is 1. Rings are a little wider than a real board so it is fun */
export const R3=[.555,.655],R2=[.905,1],BULL=[.062,.14];
export function score(x,y){const r=Math.hypot(x,y);if(r>1)return{n:0,t:'Miss'};if(r<BULL[0])return{n:50,t:'Bullseye!'};if(r<BULL[1])return{n:25,t:'Outer bull'};let a=Math.atan2(x,y)/(Math.PI*2)*20;const s=RING[((Math.round(a)%20)+20)%20];if(r>=R3[0]&&r<=R3[1])return{n:s*3,t:'Triple '+s};if(r>=R2[0])return{n:s*2,t:'Double '+s};return{n:s,t:''+s}}
const ANTE=5,ROUNDS=3;
const TALK={Doug:{hit:['DOUG WITH THE ARM.','You saw that. Everybody saw that.'],miss:['The wind.','That board moved.']},Nana:{hit:['Your grandfather threw knives. I taught him.'],miss:['I was aiming for you, dear.']}};
export class Darts{
 constructor(out){this.out=out;this.st='idle';this.pl=[];this.pot=0;this.v=0;this.turn=0;this.round=1;this.th=[];this.t=0;this.msg='';this.hold=0;this.lead=null}
 at(id){return this.pl.findIndex(p=>p.id===id)}
 join(id,name,color){if(this.st=='done')this.reset();if(this.st=='play'||this.at(id)>=0||this.pl.length>=8){this.out.pay(id,ANTE);return}if(this.st=='idle'){this.st='lobby';this.lead=id}this.pl.push({id,name,color,sc:[]});this.pot+=ANTE;this.v++}
 reset(){this.st='idle';this.pl=[];this.pot=0;this.th=[];this.msg='';this.lead=null;this.v++}
 leave(id){const i=this.at(id);if(i<0)return;if(this.st=='lobby'){this.pl.splice(i,1);this.pot-=ANTE;this.out.pay(id,ANTE);if(this.lead===id)this.lead=this.pl[0]?this.pl[0].id:null;if(!this.pl.length)this.reset();this.v++;return}
  if(this.st=='play'){const was=i==this.turn;this.pl.splice(i,1);if(!this.pl.some(p=>!p.bot)){this.reset();return}if(i<this.turn)this.turn--;if(was){this.th=[];this.hold=0;if(this.turn>=this.pl.length){this.turn=0;this.round++}if(this.round>ROUNDS)return this.end();this.t=30}if(this.pl.length<2)return this.end();this.v++;return}
  this.pl.splice(i,1);if(!this.pl.some(p=>!p.bot))this.reset();this.v++}
 start(id){if(this.st!='lobby'||id!==this.lead)return;if(this.pl.length<2){this.pl.push({id:'botDoug',name:'Doug',color:'#d9822a',sc:[],bot:1});this.pot+=ANTE}this.st='play';this.turn=0;this.round=1;this.th=[];this.hold=0;this.t=30;this.msg='';this.v++}
 throw(id,x,y){const p=this.pl[this.turn];if(this.st!='play'||!p||p.id!==id||this.th.length>=3||this.hold)return false;x=+x;y=+y;if(!isFinite(x)||!isFinite(y))return false;x=Math.max(-1.6,Math.min(1.6,x));y=Math.max(-1.6,Math.min(1.6,y));const s=score(x,y);this.th.push({x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000,n:s.n,t:s.t});this.t=30;if(this.th.length==3){p.sc.push(this.th.reduce((a,d)=>a+d.n,0));this.hold=2.6}this.v++;return true}
 total(p){return p.sc.reduce((a,b)=>a+b,0)}
 end(){const b=Math.max(...this.pl.map(p=>this.total(p))),w=this.pl.filter(p=>this.total(p)==b);this.st='done';this.t=14;const q=Math.floor(this.pot/w.length);for(const p of w)if(!p.bot)this.out.pay(p.id,q);this.msg=w.length>1?`${w.map(p=>p.name).join(' and ')} split $${this.pot}`:`${w[0].name} wins $${this.pot} with ${b}`;this.wn=w.map(p=>p.id);this.v++}
 tick(dt){if(this.st=='done'){if((this.t-=dt)<0)this.reset();return}if(this.st!='play')return;if(this.hold){if((this.hold-=dt)<=0){this.hold=0;this.th=[];this.turn++;if(this.turn>=this.pl.length){this.turn=0;this.round++}if(this.round>ROUNDS)return this.end();this.t=this.pl[this.turn].bot?1.8:30;this.v++}return}
  if((this.t-=dt)<0){const p=this.pl[this.turn];if(p.bot){const g=()=>(Math.random()+Math.random()+Math.random()-1.5)*.32,big=Math.random()<.5;this.throw(p.id,g(),big?.6+g():g());this.t=1.5;const l=TALK.Doug[this.th[this.th.length-1].n>30?'hit':'miss'];if(this.th[this.th.length-1].n>30||this.th[this.th.length-1].n<3)this.out.say('Doug',l[Math.floor(Math.random()*l.length)])}else this.throw(p.id,1.5,-1.5)}}
 view(){return{st:this.st,pot:this.pot,turn:this.turn,round:this.round,th:[...this.th],t:Math.round(this.t),lead:this.lead,msg:this.msg,pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,s:[...p.sc],r:p.bot?1:0}))}}
}
import {Dice,Pong,Arm,Tort,Pool} from './bar.js';
import {Trivia} from './trivia.js';
import {DECOR} from './wear.js';
const GN={dice:'liar\'s dice',pong:'cocoa pong',pool:'pool',arm:'arm wrestling',tort:'the tortoise races',triv:'trivia night'},myClub=()=>{try{const q=JSON.parse(localStorage.getItem('gns-club')||'{}');return q&&typeof q=='object'?q:{}}catch(e){return{}}};
export{GN};
export class Games{
 /* o: net, me() -> id, card(id) -> {name,color}, give(n), take(n), escrow(n), toast, song(f,now,id) */
 constructor(o){this.o=o;this.fresh();this.pk=this.table.view();this.dt=this.darts.view();this.rc=this.desk.view();this.bv={};for(const k in GN)this.bv[k]=this.bar[k].view();this.sec={};this.dec=myClub();this.hole=null;this.onrace=()=>{};this.onchange=()=>{};this.onsay=()=>{}}
 fresh(){const pay=(kind)=>(id,n,loan=0)=>this.to(id,{k:'cp',n:Math.max(0,n-loan),g:kind});const say=(n,l)=>this.all({k:'cy',n,l});this.table=new Table({hole:(id,c,h)=>this.to(id,{k:'ch',c,h}),pay:pay('poker'),say});this.darts=new Darts({pay:pay('darts'),say});this.desk=new Desk({pay:pay('race')});const out=k=>({pay:pay(k),say,secret:(id,d)=>this.to(id,{k:'cx',g:k,d})});this.bar={dice:new Dice(out('dice')),pong:new Pong(out('pong')),pool:new Pool(out('pool')),arm:new Arm(out('arm')),tort:new Tort(out('tort')),triv:new Trivia(out('triv'))};this.bs={};this.sv=this.sd=this.sr=-1;this.st=0;this.dt2=0}
 get boss(){return!this.o.net.on||this.o.net.host}
 all(e){this.o.net.on&&this.o.net.sendEvent(e);this.got(e)}
 to(id,e){if(typeof id=='string')return;if(id===this.o.me())this.got(e);else this.o.net.to(id,e)}
 /* ask the table for something */
 ask(m){if(this.boss)this.handle(this.o.me(),m);else this.o.net.sendEvent({k:'cl',...m})}
 sit(buy){this.unlobby();const w=this.o.wallet(),loan=w<buy?buy-Math.max(0,w):0,own=buy-loan;this.o.take(own);this.o.escrow('poker',own);this.ask({a:this.mySeat()>=0?'rebuy':'sit',n:buy,loan})}
 dart(a){if(a=='join'){this.unlobby();if(this.o.wallet()<ANTE){this.o.take(this.o.wallet())}else this.o.take(ANTE);this.o.escrow('darts',ANTE)}this.ask({a:'d'+a})}
 /* the bar games. g: which one, m: what to do */
 in(k){const v=this.bv[k],me=this.o.me();return(v.pl||v.bets).some(p=>p.id===me)}
 play(g,m,x={}){this.ask({a:'g',g,m,x})}
 unlobby(but){for(const k in GN)if(k!=but&&k!='tort'&&k!='triv'&&this.bv[k].st=='lobby'&&this.in(k))this.play(k,'leave');if(but&&this.dt.st=='lobby'&&this.dt.pl.some(p=>p.id===this.o.me()))this.dart('leave')}
 stake(g,n){const w=Math.max(0,this.o.wallet()),own=Math.min(w,n);this.o.take(own);this.o.escrow(g,own)}
 enter(g){this.unlobby(g);this.stake(g,5);this.play(g,'join')}
 wager(i,n){this.stake('tort',n);this.play('tort','bet',{i,n})}
 chip(i,n){n=Math.min(n,this.o.wallet());if(n<1)return;this.o.take(n);this.ask({a:'chip',i,n})}
 mySeat(){return this.pk.s.findIndex(s=>s&&s.id===this.o.me())}
 handle(id,m){const c=this.o.card(id),n=Math.round(+m.n)||0;if(!c)return;const T=this.table,D=this.darts;
  if(m.a=='sit'){const b=Math.max(1,Math.min(500,n)),l=Math.max(0,Math.min(b,Math.round(+m.loan)||0));if(!T.sit(id,c.name,c.color,b,l))this.to(id,{k:'cp',n:b-l,g:'poker',full:1})}
  else if(m.a=='rebuy'){const b=Math.max(1,Math.min(500,n)),l=Math.max(0,Math.min(b,Math.round(+m.loan)||0));if(!T.rebuy(id,b,l))this.to(id,{k:'cp',n:b-l,g:'poker',full:1})}
  else if(m.a=='stand')T.leave(id);else if(['fold','call','raise'].includes(m.a))T.act(id,m.a,n);
  else if(m.a=='djoin')D.join(id,c.name,c.color);else if(m.a=='dleave')D.leave(id);else if(m.a=='dstart')D.start(id);else if(m.a=='dthrow')D.throw(id,m.x,m.y);
  else if(m.a=='rjoin')this.desk.join(id);else if(m.a=='rleave')this.desk.leave(id);else if(m.a=='rset')this.desk.set(id,m.tk,m.mi);else if(m.a=='rstart')this.desk.start(id,this.desk.humans.map(p=>((this.o.card(p.id)||{}).name||'').toLowerCase()));else if(m.a=='rready')this.desk.ready(id);else if(m.a=='rfin')this.desk.fin(id,+m.t);
  else if(m.a=='g'&&Object.hasOwn(GN,m.g)){const B=this.bar[m.g],k=m.m,x=m.x&&typeof m.x=='object'?m.x:{},X=m.g=='triv',Y=m.g=='tort';if(k=='leave')B.leave(id);else if(Y){if(k=='bet')B.bet(id,c,x.i,x.n);else if(k=='go')B.go(id)}else if(k=='start')B.start(id);else if(k=='join')B.join(id,c);else if(!X){if(k=='act')B.act(id,x)}else if(k=='open')B.open(id,c,x);else if(k=='cat')B.pickCat(id,x.i);else if(k=='load')B.load(id,x.set);else if(k=='ans')B.answer(id,x.c);else if(k=='mark')B.mark(id,x.who,x.r);else if(k=='push')B.push(id)}
  else if(m.a=='chip'){const D=DECOR.find(q=>q[0]===m.i),had=D?Math.max(0,+this.dec[D[0]]||0):0,use=D?Math.max(0,Math.min(n,500,D[2]-had)):0;if(use<n)this.to(id,{k:'cp',n:Math.min(500,n)-use,g:'chip'});if(use){const d={...this.dec,[D[0]]:had+use};try{localStorage.setItem('gns-club',JSON.stringify(d))}catch(e){}this.all({k:'cs',dec:d,by:c.name,i:D[0],n:use})}}
  else if(m.a=='song')this.o.song(m.f,!!m.now,id)}
 gone(id){if(this.boss){this.table.leave(id);this.darts.leave(id);this.desk.leave(id);for(const k in GN)this.bar[k].leave(id)}}
 tick(dt){if(!this.boss)return;this.table.tick(dt);this.darts.tick(dt);this.desk.tick(dt,this.o.clock(),this.o.prog,this.o.eta);this.st-=dt;const late=this.st<0;if(late)this.st=2.5;const T=this.table,D=this.darts;if(T.v!=this.sv||late&&T.humans){this.sv=T.v;this.all({k:'cs',pk:T.view()})}if(D.v!=this.sd||late&&D.st!='idle'){this.sd=D.v;this.all({k:'cs',dt:D.view()})}for(const k in GN){const B=this.bar[k];B.tick(dt);if(B.v!=this.bs[k]||late&&B.st!='idle'){this.bs[k]=B.v;this.all({k:'cs',g:k,v:B.view()})}}if((this.dt2-=dt)<0){this.dt2=9;if(this.o.net.on)this.all({k:'cs',dec:this.dec})}const K=this.desk;if(K.v!=this.sr||late&&K.st!='idle'){this.sr=K.v;this.all({k:'cs',rc:K.view()})}}
 /* something arrived from the host (or from our own copy) */
 got(e){if(e.k=='cs'){if(e.pk&&Array.isArray(e.pk.s)&&Array.isArray(e.pk.b)){const old=this.pk;this.pk=e.pk;this.pk.at=performance.now();const s=this.pk.s[this.mySeat()];if(s)this.o.escrow('poker',Math.max(0,s.k+s.p-s.o));if(old.h!=e.pk.h&&this.hole&&this.hole.h!=e.pk.h)this.hole=null;this.onchange('pk',old)}
   if(e.rc&&Array.isArray(e.rc.pl)){const old=this.rc;this.rc=e.rc;this.onrace(e.rc,old)}if(e.dt&&Array.isArray(e.dt.pl)){const old=this.dt;this.dt=e.dt;if(e.dt.st!='lobby'&&e.dt.st!='play'&&old.st!=e.dt.st)this.o.escrow('darts',0);this.onchange('dt',old)}
   if(typeof e.g=='string'&&Object.hasOwn(GN,e.g)&&e.v&&Array.isArray(e.v.pl||e.v.bets)){const g=e.g,old=this.bv[g],v=e.v,me=this.o.me(),L=q=>q.pl||q.bets,was=L(old).some(p=>p.id===me),now=L(v).some(p=>p.id===me);v.at=performance.now();this.bv[g]=v;const live=q=>['lobby','play','bet','run'].includes(q.st);if(was&&live(old)&&(!now||!live(v)))this.o.escrow(g,0);if(v.st=='idle')this.sec[g]=null;if((v.st=='lobby'||v.st=='bet')&&old.st!=v.st&&!now&&this.o.news){const p=L(v)[0];if(p)this.o.news(`${p.n} wants company for ${GN[g]} in the clubhouse`)}this.onchange('bar',{g,old,v})}
   if(e.dec&&typeof e.dec=='object'){const old=this.dec;this.dec={};for(const[k]of DECOR)this.dec[k]=Math.max(0,+e.dec[k]||0);this.onchange('dec',{old,by:typeof e.by=='string'?e.by.slice(0,14):'',i:e.i,n:+e.n||0})}}
  else if(e.k=='cx'&&Object.hasOwn(GN,e.g)){this.sec[e.g]=e.d;this.onchange('sec',{g:e.g})}
  else if(e.k=='ch'&&Array.isArray(e.c)){this.hole={c:e.c,h:e.h};this.onchange('hole')}
  else if(e.k=='cp'){const n=Math.max(0,Math.min(1e6,Math.round(+e.n)||0));this.o.escrow(e.g,0);this.o.give(n);this.onchange('pay',{n,g:e.g,full:e.full})}
  else if(e.k=='cy')this.onsay(String(e.n).slice(0,14),String(e.l).slice(0,120))}
 event(id,e){if(e.k=='cl'){if(this.o.net.host)this.handle(id,e);return true}if(['cs','ch','cp','cy','cx'].includes(e.k)){if(id===0&&!this.o.net.host)this.got(e);return true}return false}
 /* the host left: chips come home, and this player's own copy takes over */
 orphan(){this.o.refund();this.fresh();this.pk=this.table.view();this.dt=this.darts.view();this.hole=null;this.sec={};const ob=this.bv;this.bv={};for(const k in GN)this.bv[k]=this.bar[k].view();this.dec=myClub();for(const k in GN)this.onchange('bar',{g:k,old:ob[k],v:this.bv[k]});this.onchange('dec',{old:this.dec});this.onchange('pk',this.pk);this.onchange('dt',this.dt);const o=this.rc;this.rc=this.desk.view();this.onrace(this.rc,o)}
}
