// Texas hold'em, no graphics: the host's copy runs the table for everyone. Pretend money only.
const RV='23456789TJQKA';
export const NAMES=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
/* a card is 0..51: rank = c>>2 (0 is a two), suit = c&3 */
export function rank7(cs){const by=[0,0,0,0].map(()=>[]),cnt=new Array(13).fill(0);let m=0;for(const c of cs){cnt[c>>2]++;by[c&3].push(c>>2);m|=1<<(c>>2)}
 const run=b=>{for(let h=12;h>=4;h--)if(((b>>(h-4))&31)==31)return h;return(b&0x100f)==0x100f?3:-1};let fl=null;for(const s of by)if(s.length>4)fl=s.sort((a,b)=>b-a);
 const enc=(t,l)=>{let v=t;for(let i=0;i<5;i++)v=v*13+(l[i]??0);return v};
 if(fl){let b=0;for(const r of fl)b|=1<<r;const h=run(b);if(h>=0)return enc(8,[h])}
 const g=[];for(let r=12;r>=0;r--)if(cnt[r])g.push([cnt[r],r]);g.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);const top=(x,n)=>{const o=[];for(let r=12;r>=0&&o.length<n;r--)if(cnt[r]&&!x.includes(r))o.push(r);return o};
 if(g[0][0]==4)return enc(7,[g[0][1],...top([g[0][1]],1)]);if(g[0][0]==3&&g[1]&&g[1][0]>=2)return enc(6,[g[0][1],g[1][1]]);if(fl)return enc(5,fl);
 const st=run(m);if(st>=0)return enc(4,[st]);if(g[0][0]==3)return enc(3,[g[0][1],...top([g[0][1]],2)]);
 if(g[0][0]==2&&g[1]&&g[1][0]==2)return enc(2,[g[0][1],g[1][1],...top([g[0][1],g[1][1]],1)]);if(g[0][0]==2)return enc(1,[g[0][1],...top([g[0][1]],3)]);return enc(0,top([],5))}
const PL=['twos','threes','fours','fives','sixes','sevens','eights','nines','tens','jacks','queens','kings','aces'],SG=['two','three','four','five','six','seven','eight','nine','ten','jack','queen','king','ace'];
export function tell(cs){if(!cs||cs.length<2)return'';const v=rank7(cs),t=Math.floor(v/13**5),r=i=>Math.floor(v/13**(4-i))%13;return[`${SG[r(0)][0].toUpperCase()+SG[r(0)].slice(1)} high`,`Pair of ${PL[r(0)]}`,`Two pair, ${PL[r(0)]} and ${PL[r(1)]}`,`Three ${PL[r(0)]}`,`Straight to the ${SG[r(0)]}`,`Flush, ${SG[r(0)]} high`,`Full house, ${PL[r(0)]} over ${PL[r(1)]}`,`Four ${PL[r(0)]}`,r(0)==12?'Royal flush':`Straight flush to the ${SG[r(0)]}`][t]}
/* the regulars. nerve: how loosely they call; fire: how often they raise */
export const REG=[{n:'Nana',c:'#8a5aa8',nerve:-.05,fire:.35,s:{raise:['I buried two husbands on this hand.','Call me sweetie again. I dare you.'],fold:['My stories are on anyway.','Even I have limits.'],win:['That is going in the bingo fund.','Cookies are a dollar now.'],call:['I am not scared of you, dear.']}},
 {n:'Grandpa',c:'#5a6a7a',nerve:.16,fire:.06,s:{raise:['Is this Go Fish?'],fold:['Wake me up later.'],win:['Did I win? What game is this?','Best night since the war.'],call:['I will see your... what was it?','Sure, sure.']}},
 {n:'Doug',c:'#d9822a',nerve:.12,fire:.5,s:{raise:['ALL gas. No brakes.','I have never been more sure of anything.'],fold:['I was bluffing. In my heart.'],win:['DOUG. DOUG. DOUG.','Told you. Told everybody.'],call:['I will pay to see that.']}},
 {n:'Santa',c:'#c8201f',nerve:.02,fire:.25,s:{raise:['I know who has been bluffing.','Ho. Ho. Raise.'],fold:['I will be back once a year.'],win:['Down the chimney it goes.','You were on the list. The bad one.'],call:['I like what I see.']}}];
export class Table{
 constructor(out,rng=Math.random){this.out=out;this.rng=rng;this.seats=new Array(8).fill(null);this.board=[];this.st='wait';this.btn=-1;this.turn=-1;this.t=2;this.bet=0;this.min=2;this.hand=0;this.msg='';this.bots=true;this.v=0;this.win=null}
 rnd(n){return Math.floor(this.rng()*n)}
 at(id){return this.seats.findIndex(s=>s&&s.id===id)}
 get humans(){return this.seats.filter(s=>s&&!s.bot).length}
 dirty(){this.v++}
 sit(id,name,color,buy,loan=0){if(this.at(id)>=0)return false;let i=[0,4,2,6,1,5,3,7].find(k=>!this.seats[k]);if(i===undefined){i=this.seats.findIndex(s=>s&&s.bot&&(this.st=='wait'||!s.in));if(i<0){const b=this.seats.findIndex(s=>s&&s.bot);if(b>=0)this.seats[b].go=1;return false}}
  this.seats[i]={id,name,color,stack:buy,loan,bot:null,in:false,fold:true,bet:0,put:0,cards:[],acted:false};this.dirty();return true}
 /* leaving folds the hand; the stack is handed back straight away */
 leave(id){const i=this.at(id);if(i<0)return;const s=this.seats[i],pay=Math.max(0,s.stack);if(s.in&&!s.fold&&this.live){s.stack=0;s.gone=1;s.id='gone'+this.hand+'_'+i;const was=this.turn==i;s.fold=true;this.dirty();if(!s.bot)this.out.pay(id,pay,s.loan);if(this.left().length<2)this.finish();else if(was)this.advance();return}
  if(!s.bot)this.out.pay(id,pay,s.loan);if(s.in&&this.live){s.stack=0;s.gone=1;s.id='gone'+this.hand+'_'+i}else this.seats[i]=null;this.dirty()}
 rebuy(id,n,loan=0){const s=this.seats[this.at(id)];if(!s||s.stack>0||s.in&&this.live)return false;s.stack=n;s.loan=(s.loan||0)+loan;this.dirty();return true}
 get live(){return['pre','flop','turn','river','run'].includes(this.st)}
 left(){return this.seats.filter(s=>s&&s.in&&!s.fold)}
 nxt(i,f){for(let k=1;k<=8;k++){const j=(i+k+8)%8,s=this.seats[j];if(s&&f(s))return j}return-1}
 fill(){for(let i=0;i<8;i++){const s=this.seats[i];if(s&&(s.gone||s.bot&&s.go))this.seats[i]=null}
  if(!this.humans){for(let i=0;i<8;i++)this.seats[i]=null;return}const n=this.seats.filter(Boolean).length,bots=this.seats.filter(s=>s&&s.bot);
  if(n>4&&bots.length){const b=bots[bots.length-1];if(this.humans>=2)this.seats[this.seats.indexOf(b)]=null}
  else for(let k=n;k<4;k++){const r=REG.find(r=>!this.seats.some(s=>s&&s.name==r.n&&s.bot));if(!r)break;const i=[0,4,2,6,1,5,3,7].find(q=>!this.seats[q]);this.seats[i]={id:'bot'+r.n,name:r.n,color:r.c,stack:40,loan:0,bot:r,in:false,fold:true,bet:0,put:0,cards:[],acted:false}}
  for(const s of this.seats)if(s&&s.bot&&s.stack<4)s.stack=40}
 deal(){this.fill();const pl=this.seats.filter(s=>s&&s.stack>0);if(pl.length<2||!this.humans||!this.seats.some(s=>s&&!s.bot&&s.stack>0)){this.st='wait';this.t=1;this.turn=-1;this.board=[];this.win=null;for(const s of this.seats)if(s){s.in=false;s.cards=[];s.bet=s.put=0;s.fold=true}this.dirty();return}
  this.hand++;const d=this.deck=[...Array(52).keys()];for(let i=51;i>0;i--){const j=this.rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}this.board=[];this.win=null;this.msg='';
  for(const s of this.seats)if(s){s.in=s.stack>0;s.fold=!s.in;s.bet=s.put=0;s.acted=false;s.say='';s.show=false;s.won=0;s.last='';s.cards=s.in?[d.pop(),d.pop()]:[]}
  const on=s=>s.in;this.btn=this.nxt(this.btn,on);const sb=pl.length==2?this.btn:this.nxt(this.btn,on),bb=this.nxt(sb,on);this.put(sb,1);this.put(bb,2);this.bet=2;this.min=2;this.st='pre';this.turn=bb;for(const s of this.seats)if(s&&s.in&&!s.bot)this.out.hole(s.id,s.cards,this.hand);this.advance()}
 put(i,n){const s=this.seats[i];n=Math.min(n,s.stack);s.stack-=n;s.bet+=n;s.put+=n;return n}
 get pot(){return this.seats.reduce((a,s)=>a+(s?s.put:0),0)}
 advance(){if(this.left().length<2)return this.finish();const need=s=>s.in&&!s.fold&&s.stack>0&&(!s.acted||s.bet<this.bet),i=this.nxt(this.turn,need);
  const can=this.seats.filter(s=>s&&s.in&&!s.fold&&s.stack>0);if(i<0||can.length==1&&can[0].bet>=this.bet&&this.seats[i]===can[0]&&!this.seats.some(s=>s&&s!==can[0]&&s.in&&!s.fold&&s.stack>0))return this.street();
  this.turn=i;const s=this.seats[i];this.t=s.bot?1.1+this.rng()*1.5:30;this.dirty()}
 street(){for(const s of this.seats)if(s){s.bet=0;s.acted=false;if(!s.fold)s.last=''}this.bet=0;this.min=2;const k={pre:3,flop:1,turn:1}[this.st==='run'?['pre',,,'flop','turn','river'][this.board.length]||'pre':this.st];
  if(this.board.length==5||!k)return this.finish();for(let i=0;i<k;i++)this.board.push(this.deck.pop());const nm={3:'flop',4:'turn',5:'river'}[this.board.length];
  if(this.left().filter(s=>s.stack>0).length<2){this.st='run';this.turn=-1;this.t=1.5;for(const s of this.left())s.show=true;this.dirty();return}this.st=nm;this.turn=this.btn;this.advance()}
 act(id,a,n=0){const i=this.at(id);if(i<0||i!==this.turn||!this.live||this.st=='run')return false;const s=this.seats[i],owe=this.bet-s.bet;
  if(a=='fold'){if(owe<=0)a='call';else{s.fold=true;s.last='Folds'}}
  if(a=='call'){const p=this.put(i,owe);s.last=owe<=0?'Checks':s.stack==0?'All in':'Calls $'+p}
  if(a=='raise'){n=Math.round(+n||0);const max=s.bet+s.stack;let to=Math.max(this.bet+this.min,Math.min(n,max));if(to>max)to=max;if(to<=this.bet){const p=this.put(i,owe);s.last=s.stack==0?'All in':'Calls $'+p}else{const inc=to-this.bet;if(inc>=this.min){this.min=inc}for(const o of this.seats)if(o&&o!==s)o.acted=false;const was=this.bet;this.put(i,to-s.bet);this.bet=to;s.last=s.stack==0?'All in: $'+to:(was?'Raises to $':'Bets $')+to}}
  s.acted=true;this.chat(s,a=='raise'?'raise':a=='fold'?'fold':owe>0?'call':'');this.advance();return true}
 chat(s,k){if(s.bot&&k&&this.rng()<(k=='win'?.8:k=='raise'?.5:.28)){const l=s.bot.s[k];this.out.say(s.name,l[this.rnd(l.length)])}}
 finish(){const L=this.left(),all=this.seats.filter(s=>s&&s.in&&s.put>0);this.st='show';this.turn=-1;this.bet=0;const show=L.length>1;if(show)while(this.board.length<5)this.board.push(this.deck.pop());const sc=new Map(L.map(s=>[s,show?rank7([...s.cards,...this.board]):1]));
  let last=0;for(const lv of[...new Set(all.map(s=>s.put))].sort((a,b)=>a-b)){const inp=all.filter(s=>s.put>=lv),amt=(lv-last)*inp.length;last=lv;let el=L.filter(s=>s.put>=lv);if(!el.length)el=L;const best=Math.max(...el.map(s=>sc.get(s))),w=el.filter(s=>sc.get(s)==best);w.sort((a,b)=>((this.seats.indexOf(a)-this.btn+7)%8)-((this.seats.indexOf(b)-this.btn+7)%8));const q=Math.floor(amt/w.length);let r=amt-q*w.length;for(const s of w){const g=q+(r-->0?1:0);s.won+=g;s.stack+=g}}
  for(const s of all)s.put=0;for(const s of this.seats)if(s)s.bet=0;if(show)for(const s of L)s.show=true;const W=L.filter(s=>s.won>0).sort((a,b)=>b.won-a.won);this.win=W.map(s=>this.seats.indexOf(s));
  this.msg=W.length?W.slice(0,2).map(s=>`${s.name} wins $${s.won}${show?' with '+tell([...s.cards,...this.board]).replace(/^./,c=>c.toLowerCase()).replace(/^(pair|straight|flush|full|royal)/,'a $1').replace(/^ace high/,'ace high'):''}`).join('. '):'';if(W[0])this.chat(W[0],'win');this.t=show?6.5:3;this.dirty()}
 /* what a regular does: guess the odds by playing it out, then act in character */
 think(i){const s=this.seats[i],b=s.bot,opp=this.left().length-1,used=new Set([...s.cards,...this.board]),rest=[];for(let c=0;c<52;c++)if(!used.has(c))rest.push(c);let w=0;const N=90,need=5-this.board.length;
  for(let q=0;q<N;q++){const m=opp*2+need;for(let j=0;j<m;j++){const k=j+this.rnd(rest.length-j);[rest[j],rest[k]]=[rest[k],rest[j]]}const bd=[...this.board,...rest.slice(0,need)],me=rank7([...s.cards,...bd]);let best=1,tie=0;for(let o=0;o<opp;o++){const v=rank7([rest[need+o*2],rest[need+o*2+1],...bd]);if(v>me){best=0;break}if(v==me)tie=1}w+=best?(tie?.5:1):0}
  const eq=w/N,owe=Math.min(this.bet-s.bet,s.stack),odds=owe/(this.pot+owe||1),fair=1/(opp+1),big=()=>this.bet+Math.max(this.min,Math.round(this.pot*(.4+this.rng()*.5)));
  if((eq>fair*1.55&&this.rng()<.35+b.fire)||(this.rng()<b.fire*.1)){if(owe<s.stack)return['raise',Math.min(big(),s.bet+s.stack*(eq>.7?1:.55))]}
  if(owe<=0)return['call'];if(eq+b.nerve>odds+.04+(owe>s.stack*.5?.08:0))return['call'];return['fold']}
 tick(dt){if(this.st=='wait'){if(!this.humans){if(this.seats.some(Boolean)){this.fill();this.dirty()}return}if((this.t-=dt)<0)this.deal();return}
  if((this.t-=dt)>0)return;if(this.st=='show')return this.deal();if(this.st=='run')return this.street();const s=this.seats[this.turn];if(!s)return this.advance();if(s.bot){const[a,n]=this.think(this.turn);this.act(s.id,a,n)}else{s.slow=(s.slow||0)+1;this.act(s.id,'fold')}}
 view(){return{h:this.hand,st:this.st,b:[...this.board],btn:this.btn,turn:this.turn,t:Math.max(0,Math.round(this.t*10)/10),bet:this.bet,min:this.min,pot:this.pot,msg:this.msg,win:this.win,s:this.seats.map(s=>s&&!s.gone?{id:s.id,n:s.name,c:s.color,k:s.stack,b:s.bet,p:s.put,i:s.in?1:0,f:s.fold?1:0,l:s.last||'',w:s.won||0,o:s.loan||0,r:s.bot?1:0,cs:s.show?s.cards:null}:null)}}
}
