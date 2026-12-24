// Bar games with no graphics: the host's copy runs them. Pretend money only.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=(a,r)=>a[Math.floor(r()*a.length)];
export const FOLK={Nana:'#8a5aa8',Grandpa:'#5a6a7a',Doug:'#d9822a',Santa:'#c8201f'};
/* join, pay in, start, play, pay out */
export class Match{
 constructor(out,o){Object.assign(this,{out,ante:5,min:2,max:2,bots:['Doug'],rng:Math.random},o);this.v=0;this.reset()}
 reset(){this.st='idle';this.pl=[];this.pot=0;this.lead=null;this.msg='';this.win=null;this.turn=0;this.t=0;this.v++}
 at(id){return this.pl.findIndex(p=>p.id===id)}get hum(){return this.pl.filter(p=>!p.bot)}
 join(id,c){if(this.st=='done')this.reset();if(this.st=='play'||this.at(id)>=0||this.pl.length>=this.max){this.out.pay(id,this.ante);return}if(this.st=='idle'){this.st='lobby';this.lead=id}this.pl.push({id,name:c.name,color:c.color});this.pot+=this.ante;this.v++}
 start(id){if(this.st!='lobby'||id!==this.lead)return;const want=Math.max(this.min,this.fill||0),used=this.pl.map(p=>p.name.toLowerCase());for(const n of this.bots){if(this.pl.length>=want)break;if(used.includes(n.toLowerCase())&&this.bots.length>want)continue;this.pl.push({id:'bot'+n,name:n,color:FOLK[n],bot:1});this.pot+=this.ante}this.st='play';this.turn=Math.floor(this.rng()*this.pl.length);this.msg='';this.begin();this.v++}
 leave(id){const i=this.at(id);if(i<0)return;if(this.st=='lobby'){this.pl.splice(i,1);this.pot-=this.ante;this.out.pay(id,this.ante);if(this.lead===id)this.lead=this.pl[0]?this.pl[0].id:null;if(!this.pl.length)this.reset();this.v++;return}if(this.st=='done'){this.pl.splice(i,1);if(!this.hum.length)this.reset();this.v++;return}const n=this.pl[i].name;this.quit(i);if(this.st=='play'){if(!this.hum.length)this.reset();else if(this.pl.length<2)this.over([this.pl[0]],`${n} left. ${this.pl[0].name} takes the pot`)}this.v++}
 quit(i){this.pl.splice(i,1);if(i<this.turn)this.turn--;if(this.turn>=this.pl.length)this.turn=0}
 over(w,msg){this.st='done';this.t=9;this.win=w.map(p=>p.id);const q=Math.floor(this.pot/w.length);for(const p of w)if(!p.bot)this.out.pay(p.id,q);this.msg=msg||`${w[0].name} wins $${this.pot}`;this.v++}
 say(n,l){if(this.rng()<.55)this.out.say(n,pick(l,this.rng))}
 tick(dt){if(this.st=='done'){if((this.t-=dt)<0)this.reset();return}if(this.st=='play')this.step(dt)}
 base(){return{st:this.st,pot:this.pot,lead:this.lead,turn:this.turn,msg:this.msg,win:this.win,t:Math.round(this.t),pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,r:p.bot?1:0}))}}
 view(){return this.base()}begin(){}step(){}act(){}
}
/* ---- liar's dice: ones are wild ---- */
const choose=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};export const atLeast=(n,k)=>{if(k<=0)return 1;let s=0;for(let i=k;i<=n;i++)s+=choose(n,i)*Math.pow(1/3,i)*Math.pow(2/3,n-i);return s};
export class Dice extends Match{
 constructor(out,o){super(out,{max:6,fill:4,bots:['Nana','Grandpa','Doug','Santa'],...o})}
 begin(){for(const p of this.pl)p.d=[0,0,0,0];this.deal()}
 deal(){this.ph='bid';this.bid=null;this.last=null;for(const p of this.pl){p.d=p.d.map(()=>1+Math.floor(this.rng()*6)).sort();if(!p.bot)this.out.secret(p.id,p.d)}this.go()}
 go(){this.t=this.pl[this.turn].bot?1.6+this.rng()*1.6:35;this.v++}
 get total(){return this.pl.reduce((a,p)=>a+p.d.length,0)}count(f){return this.pl.reduce((a,p)=>a+p.d.filter(d=>d==f||d==1).length,0)}
 ok(q,f){return Number.isInteger(q)&&Number.isInteger(f)&&f>=2&&f<=6&&q>=1&&q<=this.total&&(!this.bid||q>this.bid.q||q==this.bid.q&&f>this.bid.f)}
 act(id,m){if(this.st!='play'||this.ph!='bid'||this.pl[this.turn].id!==id)return;if(m.b=='liar'){if(!this.bid)return;this.call()}else if(this.ok(m.q,m.f)){this.bid={q:m.q,f:m.f,by:id};this.turn=(this.turn+1)%this.pl.length;this.go()}}
 call(){const c=this.pl[this.turn],b=this.pl[this.at(this.bid.by)]||c,n=this.count(this.bid.f),lose=n>=this.bid.q?c:b;this.ph='show';this.t=6.5;this.loser=lose.id;this.msg=`${c.name} calls ${b.name} a liar. There ${n==1?'is':'are'} ${n}. ${lose.name} loses a die`;if(lose!==c&&c.bot)this.say(c.name,['I can smell a lie. It smells like fondue.','Sit down, liar.']);if(lose===c&&b.bot)this.say(b.name,['I never lie. Except about cookies.','Honest as the day is long. It is night.']);this.v++}
 quit(i){const by=this.bid&&this.bid.by,id=this.pl[i].id;super.quit(i);if(this.pl.length<2)return;if(this.ph=='bid'){if(by===id)this.bid=null;this.go()}}
 step(dt){if((this.t-=dt)>0)return;if(this.ph=='show'){let i=this.at(this.loser);if(i>=0){const p=this.pl[i];p.d.pop();if(!p.d.length){this.pl.splice(i,1);if(this.pl.length==1||!this.hum.length&&this.pl.length>1&&false)return this.over([this.pl[0]]);i=i%this.pl.length}this.turn=i}else this.turn%=this.pl.length;if(this.pl.length==1)return this.over([this.pl[0]]);if(!this.hum.length){const w=pick(this.pl,this.rng);return this.over([w],`${w.name} cleans up the pot`)}this.msg='';return this.deal()}
  const p=this.pl[this.turn];if(p.bot)this.think(p);else if(this.bid)this.act(p.id,{b:'liar'});else this.act(p.id,{q:1,f:2})}
 think(p){const n=this.total-p.d.length,mine=f=>p.d.filter(d=>d==f||d==1).length,pr=(q,f)=>atLeast(n,q-mine(f)),nerve={Grandpa:.2,Nana:.42,Doug:.22,Santa:.34}[p.name]??.33;if(this.bid&&pr(this.bid.q,this.bid.f)<nerve)return this.act(p.id,{b:'liar'});let best=null;const lo=this.bid?this.bid.q:1;for(let q=lo;q<=Math.min(this.total,lo+2);q++)for(let f=2;f<=6;f++)if(this.ok(q,f)){const s=pr(q,f)-(q-lo)*.06+this.rng()*.16+(p.name=='Doug'?(q-lo)*.12:0);if(!best||s>best.s)best={s,q,f}}if(!best)return this.act(p.id,{b:'liar'});if(this.rng()<.12)this.say(p.name,['I have so many of those. So many.','Read my face. Actually, do not.','This bid is a gift from me to you.']);this.act(p.id,best)}
 view(){const show=this.ph=='show'&&this.st=='play';return{...this.base(),ph:this.ph,bid:this.bid,loser:show?this.loser:null,pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,r:p.bot?1:0,d:(p.d||[]).length,o:show?p.d:null}))}}
}
/* ---- cocoa pong ---- */
export const CUPS=[[-.22,.32],[0,.32],[.22,.32],[-.11,.13],[.11,.13],[0,-.06]],CUPR=.092;
export class Pong extends Match{
 constructor(out,o){super(out,{bots:['Grandpa'],...o})}
 begin(){for(const p of this.pl)p.cups=[1,1,1,1,1,1];this.n=2;this.in=0;this.ls=null;this.k=0;this.hold=0;this.go()}
 go(){this.t=this.pl[this.turn].bot?1.8:30;this.v++}
 act(id,m){if(this.st!='play'||this.hold||this.pl[this.turn].id!==id)return;const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y))return;const o=this.pl[1-this.turn];let hit=-1,b=CUPR;CUPS.forEach((c,i)=>{const d=Math.hypot(c[0]-x,c[1]-y);if(o.cups[i]&&d<b){b=d;hit=i}});if(hit>=0){o.cups[hit]=0;this.in++}this.ls={x:clamp(x,-1.2,1.2),y:clamp(y,-1.4,1.4),hit,by:this.turn,k:++this.k};this.n--;this.hold=1.7;this.v++;const p=this.pl[this.turn];if(p.bot)this.say(p.name,hit>=0?['Still got it.','In my day we used boiling cocoa.']:['The cup moved.','Is it my turn yet?'])}
 step(dt){if(this.hold){if((this.hold-=dt)>0)return;this.hold=0;if(!this.pl[1-this.turn].cups.some(Boolean))return this.over([this.pl[this.turn]]);if(this.n<=0){if(this.in==2){this.msg='Both in! Balls back';this.n=2;this.in=0}else{this.msg='';this.turn=1-this.turn;this.n=2;this.in=0}}this.go();return}
  if((this.t-=dt)<0){const p=this.pl[this.turn];if(!p.bot)return this.act(p.id,{x:1.1,y:-1.2});const c=this.pl[1-this.turn].cups.map((q,i)=>q?i:-1).filter(i=>i>=0),i=pick(c,this.rng),g=()=>(this.rng()+this.rng()+this.rng()-1.5)*.24;this.act(p.id,{x:CUPS[i][0]+g(),y:CUPS[i][1]+g()})}}
 view(){return{...this.base(),n:this.n,ls:this.ls,pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,r:p.bot?1:0,cups:p.cups||[1,1,1,1,1,1]}))}}
}
/* ---- arm wrestling ---- */
export class Arm extends Match{
 constructor(out,o){super(out,{bots:['Nana'],...o})}
 begin(){this.pos=0;this.cd=3.4;this.t=30;this.turn=0;this.pw=5.6+this.rng()*1.3;this.bs=0;for(const p of this.pl)p.q=0;this.vt=0}
 act(id,m){const i=this.at(id);if(this.st!='play'||this.cd>0||i<0)return;this.pl[i].q=Math.min(5,(this.pl[i].q||0)+clamp(Math.round(+m.n)||0,0,4))}
 step(dt){if(this.cd>0){this.cd-=dt;if(this.cd<=0)this.v++;return}this.t-=dt;this.pl.forEach((p,i)=>{let n=p.q||0;p.q=0;if(p.bot){this.bs-=dt;if(this.bs<0){this.bs=.8+this.rng();this.pw=clamp(this.pw+(this.rng()-.48)*2.6,4.2,8.6)}n=this.pw*dt}this.pos+=(i?-1:1)*n*.0215});this.pos=clamp(this.pos,-1,1);if((this.vt-=dt)<0){this.vt=.14;this.v++}if(Math.abs(this.pos)>=1||this.t<0&&this.pos){const w=this.pl[this.pos>0?0:1],l=this.pl[this.pos>0?1:0];if(w.bot)this.say(w.name,['I open pickle jars for fun, sweetie.','Ice that. You will want to ice that.']);this.over([w],`${w.name} pins ${l.name} and wins $${this.pot}`)}}
 view(){return{...this.base(),pos:Math.round((this.pos||0)*1000)/1000,cd:Math.max(0,Math.ceil(this.cd||0))}}
}
/* ---- tortoise races ---- */
export const SHELLS=[['Shell Raiser','#d8232a'],['Slow Jamz','#3a8bff'],['Turtle Recall','#37b65c'],['Sir Naps-a-Lot','#b266ff'],['Fast Eddie','#ffc531']],ODDS=[[.32,2.5],[.25,3],[.2,4],[.14,6],[.09,10]];
/* the whole race from one number, so every screen sees the same one */
export function gallop(seed){let s=seed%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)r();const w=Math.floor(r()*1000)/1000;return{r,w}}
export function script(seed,win){const{r}=gallop(seed),T=22+r()*4,out=[];for(let k=0;k<5;k++){const t=k==win?T:T+.35+Math.pow(r(),1.6)*7,n=11,v=[];for(let i=0;i<n;i++)v.push(r()<.16?.06:.5+r()*1.1);v[n-1]=Math.max(v[n-1],k==win?1.2:.5);const S=v.reduce((a,b)=>a+b,0);let c=0;const cum=[0];for(const q of v)cum.push(c+=q/S);out.push({t,cum,nap:v.map(q=>q<.1)})}return out}
export const along=(q,t)=>{const u=clamp(t/q.t,0,1)*(q.cum.length-1),i=Math.min(q.cum.length-2,Math.floor(u));return q.cum[i]+(q.cum[i+1]-q.cum[i])*(u-i)};
export class Tort{
 constructor(out,rng=Math.random){this.out=out;this.rng=rng;this.v=0;this.ord=[0,1,2,3,4];this.reset()}
 reset(){this.st='idle';this.bets=[];this.t=0;this.win=null;this.seed=0;this.msg='';for(let i=4;i>0;i--){const j=Math.floor(this.rng()*(i+1));[this.ord[i],this.ord[j]]=[this.ord[j],this.ord[i]]}this.v++}
 /* ord[k] = which odds row tortoise k has tonight */
 odds(k){return ODDS[this.ord[k]]}
 bet(id,c,k,n){k=k|0;n=Math.round(+n)||0;if(this.st=='done')this.reset();if(this.st=='run'||k<0||k>4||n<1||n>200||this.bets.some(b=>b.id===id)){this.out.pay(id,Math.max(0,Math.min(200,n)));return}if(this.st=='idle'){this.st='bet';this.t=25}this.bets.push({id,name:c.name,color:c.color,k,n});this.v++}
 go(id){if(this.st=='bet'&&this.bets[0]&&this.bets[0].id===id)this.t=0}
 leave(id){const i=this.bets.findIndex(b=>b.id===id);if(i<0)return;if(this.st=='bet')this.out.pay(id,this.bets[i].n);this.bets.splice(i,1);if(this.st=='bet'&&!this.bets.length)this.reset();this.v++}
 tick(dt){if(this.st=='idle')return;this.t-=dt;if(this.t>0)return;if(this.st=='bet'){let x=this.rng(),k=0;const P=[0,1,2,3,4].map(k=>this.odds(k)[0]);for(k=0;k<4;k++)if((x-=P[k])<0)break;this.win=k;this.seed=1+Math.floor(this.rng()*2e9);this.st='run';this.dur=script(this.seed,k)[k].t;this.t=this.dur+1.2;this.v++}
  else if(this.st=='run'){this.st='done';this.t=9;const W=this.bets.filter(b=>b.k==this.win);for(const b of W)this.out.pay(b.id,Math.round(b.n*this.odds(this.win)[1]));this.msg=`${SHELLS[this.win][0]} wins! `+(W.length?W.map(b=>`${b.name} gets $${Math.round(b.n*this.odds(this.win)[1])}`).join(', '):'Nobody had it');this.v++}else this.reset()}
 view(){return{st:this.st,t:Math.round(this.t*10)/10,ord:this.ord.slice(),bets:this.bets.map(b=>({id:b.id,n:b.name,c:b.color,k:b.k,$:b.n})),seed:this.st=='run'||this.st=='done'?this.seed:0,win:this.st=='run'||this.st=='done'?this.win:null,msg:this.msg}}
}
/* ---- pool ---- */
export const PW=.7,PL=1.33,BR=.041,PR=.088,POCK=[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]].map(([a,b])=>[a*(PW+(b?.012:.035)),b*(PL+.012)]);
const rd=v=>Math.round(v*1e4)/1e4;
export function rack(rng){const o=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[o[i],o[j]]=[o[j],o[i]]}const sol=o.findIndex(n=>n<8),B=Array(16).fill(0).map(()=>[0,0,1]);B[0]=[0,rd(PL*.52),1];const pos=[];for(let r=0;r<5;r++)for(let i=0;i<=r;i++)pos.push([rd((i-r/2)*(BR*2.03)),rd(-PL*.42-r*BR*1.77)]);const seq=o.slice();seq.splice(4,0,8);const c1=10,c2=14;if((seq[c1]<8)==(seq[c2]<8)){const k=seq.findIndex((n,i)=>n!=8&&i!=c1&&i!=c2&&(n<8)!=(seq[c1]<8));[seq[c2],seq[k]]=[seq[k],seq[c2]]}pos.forEach((p,i)=>B[seq[i]]=[...p,1]);return B}
export class Sim{
 constructor(B,a,p){this.b=B.map(q=>[...q]);this.v=B.map(()=>[0,0]);const s=.35+p*4.4;this.v[0]=[Math.sin(a)*s,Math.cos(a)*s];this.first=0;this.pot=[];this.cush=0;this.t=0;this.ev=[]}
 step(){const h=1/240,B=this.b,V=this.v;this.t+=h;let mv=false;for(let i=0;i<16;i++){if(!B[i][2])continue;const v=V[i],s=Math.hypot(v[0],v[1]);if(s>0){const n=Math.max(0,s-(.34+s*.16)*h),k=n<.012?0:n/s;v[0]*=k;v[1]*=k;if(k)mv=true;B[i][0]+=v[0]*h;B[i][1]+=v[1]*h}}
  for(let i=0;i<16;i++){if(!B[i][2])continue;for(let j=i+1;j<16;j++){if(!B[j][2])continue;const dx=B[j][0]-B[i][0],dy=B[j][1]-B[i][1],d=dx*dx+dy*dy;if(d<4*BR*BR&&d>0){const l=Math.sqrt(d),nx=dx/l,ny=dy/l,o=(2*BR-l)/2;B[i][0]-=nx*o;B[i][1]-=ny*o;B[j][0]+=nx*o;B[j][1]+=ny*o;const r=(V[i][0]-V[j][0])*nx+(V[i][1]-V[j][1])*ny;if(r>0){const q=r*.965;V[i][0]-=nx*q;V[i][1]-=ny*q;V[j][0]+=nx*q;V[j][1]+=ny*q;mv=true;if(i==0&&!this.first)this.first=j;if(r>.12)this.ev.push(['hit',r])}}}}
  for(let i=0;i<16;i++){const b=B[i];if(!b[2])continue;let nr=false;for(const p of POCK){const d=Math.hypot(b[0]-p[0],b[1]-p[1]);if(d<PR){b[2]=0;V[i]=[0,0];this.pot.push(i);this.ev.push(['pot',i]);nr=true;break}if(d<PR*1.32)nr=true}if(!b[2]||nr&&Math.abs(b[0])<PW+.05&&Math.abs(b[1])<PL+.05)continue;for(const[k,L]of[[0,PW-BR],[1,PL-BR]])if(Math.abs(b[k])>L){const s=Math.sign(b[k]);b[k]=s*L;if(V[i][k]*s>0){if(Math.abs(V[i][k])>.15)this.ev.push(['rail',Math.abs(V[i][k])]);V[i][k]*=-.78;V[i][1-k]*=.96;if(this.first)this.cush++}}}
  this.done=!mv||this.t>16;return!this.done}
 run(){while(this.step());return this}
}
const kind=n=>n==0?'':n==8?'8':n<8?'s':'h';
export class Pool extends Match{
 constructor(out,o){super(out,{bots:['Doug'],...o})}
 begin(){this.b=rack(this.rng);this.sh=null;this.k=0;this.hold=0;this.free=0;for(const p of this.pl)p.g='';this.note='Break!';this.go()}
 go(){this.t=this.pl[this.turn].bot?2.4:45;this.v++}
 left(g){return this.b.filter((q,i)=>q[2]&&kind(i)==g).length}
 legal(p){const g=p.g;return g?this.left(g)?g:'8':''}
 act(id,m){if(this.st!='play'||this.hold||this.pl[this.turn].id!==id)return;const a=+m.a,p=clamp(+m.p||0,.03,1);if(!isFinite(a))return;const B0=this.b.map(q=>[...q]),S=new Sim(this.b,rd(a),rd(p)).run();this.sh={a:rd(a),p:rd(p),k:++this.k,b:B0};this.b=S.b.map(q=>[rd(q[0]),rd(q[1]),q[2]]);this.res=S;this.hold=S.t+.8;this.v++}
 /* rules are applied once the balls have stopped on everyone's screen */
 judge(){const S=this.res,p=this.pl[this.turn],o=this.pl[1-this.turn],want=this.pre,pot=S.pot,scr=pot.includes(0);let foul='';if(!S.first)foul='Hit nothing';else if(want&&kind(S.first)!=want)foul='Wrong ball first';if(scr)foul='Scratch';
  if(pot.includes(8)){if(want=='8'&&!foul)return this.over([p]);return this.over([o],`${p.name} sank the eight too soon. ${o.name} wins $${this.pot}`)}
  const good=pot.filter(n=>n&&n!=8);if(!p.g&&good.length&&!foul){p.g=kind(good[0]);o.g=p.g=='s'?'h':'s';this.note=`${p.name} has ${p.g=='s'?'solids':'stripes'}`}else this.note='';const mine=good.some(n=>!want||kind(n)==p.g);if(scr){let y=PL*.52,x=0,g=0;while(this.b.some((q,i)=>i&&q[2]&&Math.hypot(q[0]-x,q[1]-y)<BR*2.1)&&g++<40)x=rd((g%2?1:-1)*g*.02);this.b[0]=[x,rd(y),1]}if(foul){this.note=foul+'. '+o.name+' is up';if(p.bot)this.say(p.name,['The table is crooked.','I meant to do that.','I am still half asleep.'])}else if(mine&&p.bot)this.say(p.name,['I know every inch of this table. Intimately.','Doug. Hustler.'])
  if(foul||!mine)this.turn=1-this.turn;this.go()}
 step(dt){if(this.hold){if((this.hold-=dt)<=0){this.hold=0;this.judge()}return}this.pre=this.legal(this.pl[this.turn]);if((this.t-=dt)<0){const p=this.pl[this.turn];if(p.bot)this.think(p);else{this.note=`${p.name} took too long`;this.turn=1-this.turn;this.go()}}}
 think(p){const B=this.b,c=B[0],w=this.legal(p);let best=null;const clear=(x0,y0,x1,y1,sk)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1;for(let i=1;i<16;i++){if(!B[i][2]||sk.includes(i))continue;const t=clamp(((B[i][0]-x0)*dx+(B[i][1]-y0)*dy)/(L*L),0,1);if(Math.hypot(B[i][0]-x0-dx*t,B[i][1]-y0-dy*t)<BR*1.95)return false}return true};
  for(let i=1;i<16;i++){if(!B[i][2]||i==8&&w!='8'||w&&kind(i)!=w)continue;for(const k of POCK){const dx=k[0]-B[i][0],dy=k[1]-B[i][1],d=Math.hypot(dx,dy),gx=B[i][0]-dx/d*2*BR,gy=B[i][1]-dy/d*2*BR,cx=gx-c[0],cy=gy-c[1],cd=Math.hypot(cx,cy),cut=(cx*dx+cy*dy)/(cd*d);if(cut<.28||!clear(c[0],c[1],gx,gy,[i])||!clear(B[i][0],B[i][1],k[0],k[1],[i]))continue;const s=cut*1.6-d*.35-cd*.18;if(!best||s>best.s)best={s,a:Math.atan2(cx,cy),p:clamp((cd+d/cut)*.2+.12,.18,.8)}}}
  const n=(this.rng()+this.rng()-1)*(best?.05:.1);if(!best){let o=null;for(let i=1;i<16;i++)if(B[i][2]&&(!w||kind(i)==w)&&!(i==8&&w!='8')){const d=Math.hypot(B[i][0]-c[0],B[i][1]-c[1]);if(!o||d<o.d)o={d,i}}const q=o?B[o.i]:[0,0];best={a:Math.atan2(q[0]-c[0],q[1]-c[1]),p:this.k?.45:1}}if(!this.k)best={a:Math.atan2(-c[0],-PL*.42-c[1]),p:.97};this.pre=w;this.act(p.id,{a:best.a+n*(this.k?1:.25),p:best.p})}
 view(){return{...this.base(),b:this.b,sh:this.sh,hold:this.hold?1:0,note:this.note,pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,r:p.bot?1:0,g:p.g||''}))}}
}
/* the act() above needs to know what was legal before the shot */
const _act=Pool.prototype.act;Pool.prototype.act=function(id,m){if(this.st=='play'&&!this.hold&&this.pl[this.turn].id===id)this.pre=this.legal(this.pl[this.turn]);return _act.call(this,id,m)};
