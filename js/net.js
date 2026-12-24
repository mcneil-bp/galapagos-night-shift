// Co-op: one player hosts, up to 7 more join by link. The host passes everything along.
// Player to player over WebRTC (PeerJS). No accounts, no server of our own.
const HUSH=25000;export const MAX=8,PRE='gns-crew-';
const clean=s=>typeof s=='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim().slice(0,14):'';
const num=(v,a,b)=>typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):0;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#a9713a';
export class Net{
 constructor(on){this.cb=on;this.on=false;this.host=false;this.me=0;this.ps=new Map();this.con=new Map();this.code='';this.tries=0}
 get size(){return this.on?this.ps.size+1:1}
 card(p){return{id:p.id,name:clean(p.name)||'Bill',color:hex(p.color),look:this.look(p.look)}}
 look(l){l=l&&typeof l=='object'?l:{};const s=v=>typeof v=='string'&&/^[a-z]{2,10}$/.test(v)?v:'';return{paint:s(l.paint)||'red',bill:s(l.bill),face:s(l.face),top:s(l.top),hat:s(l.hat),disco:!!l.disco,ride:!!l.ride}}
 async lib(){if(window.Peer)return;await new Promise((r,j)=>{const s=document.createElement('script');s.src='js/peerjs.min.js';s.onload=r;s.onerror=()=>j(new Error('lib'));document.head.append(s)})}
 peer(id){const o=window.PEER||{debug:0};return id?new window.Peer(id,o):new window.Peer(o)}
 /* ---- hosting ---- */
 async open(me){await this.lib();this.self=me;const saved=ls('gns-code');let code=saved||this.fresh(),n=0;return new Promise((res,rej)=>{const go=()=>{const p=this.p=this.peer(PRE+code);const t=setTimeout(()=>{p.destroy();rej(new Error('slow'))},15000);
   p.on('open',()=>{clearTimeout(t);ls('gns-code',code);this.code=code;this.on=this.host=true;this.me=0;this.next=1;this.beat=setInterval(()=>{this.cb.beat();const n=performance.now();for(const c of this.con.values())if(n-c._seen>HUSH){c.close();c._bye()}},2500);res(code)});
   p.on('connection',c=>this.arrive(c));p.on('disconnected',()=>{if(this.on&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1500)});
   p.on('error',e=>{if(e.type=='unavailable-id'&&!this.on){clearTimeout(t);p.destroy();if(++n>2)code=this.fresh();setTimeout(go,n>2?100:1200);if(n>6)rej(e)}else if(!this.on&&e.type!='peer-unavailable'){clearTimeout(t);rej(e)}})};go()})}
 fresh(){const a='abcdefghjkmnpqrstuvwxyz23456789';return[...crypto.getRandomValues(new Uint8Array(6))].map(v=>a[v%a.length]).join('')}
 arrive(c){c.on('open',()=>{c._t=setTimeout(()=>!c._id&&c.close(),8000)});c._seen=performance.now();c.on('data',m=>{c._seen=performance.now();if(!m||typeof m!='object')return;if(m.t=='bye'){c._bye();c.close();return}if(!c._id){if(m.t!='hi')return;clearTimeout(c._t);if(this.ps.size+1>=MAX){c.send({t:'full'});setTimeout(()=>c.close(),500);return}
    const id=c._id=this.next++,p=this.card({...m,id});this.ps.set(id,p);this.con.set(id,c);c.send({t:'in',id,all:[this.card({...this.self,id:0}),...[...this.ps.values()].filter(q=>q.id!=id).map(q=>this.card(q))],st:this.cb.snapshot()});this.all({t:'join',p},id);this.cb.join(p);return}
   this.take(c._id,m)});const bye=()=>{if(c._id&&this.ps.has(c._id)){const p=this.ps.get(c._id);this.ps.delete(c._id);this.con.delete(c._id);this.all({t:'gone',id:c._id});this.cb.gone(p)}};c._bye=bye;c.on('close',bye);c.on('error',bye);c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')bye()})}
 all(m,but){for(const[id,c]of this.con)if(id!==but&&c.open)try{c.send(m)}catch(e){}}
 /* host: something came from a guest. Pass it on, then use it here too */
 take(id,m){if(m.t=='p'){const s=this.pos(m.s);if(!s)return;this.all({t:'p',id,s},id);this.cb.pos(id,s)}
  else if(m.t=='e'&&m.e&&typeof m.e.k=='string'){if(m.e.k!='cl')this.all({t:'e',id,e:m.e},id);this.cb.event(id,m.e)}
  else if(m.t=='look'){const p=this.ps.get(id);Object.assign(p,this.card({...p,...m}));this.all({t:'look',p},id);this.cb.look(p)}}
 pos(s){return Array.isArray(s)&&s.length>=7?[num(s[0],-900,900),num(s[1],-60,400),num(s[2],-900,900),num(s[3],-1e4,1e4),num(s[4],-40,40),num(s[5],-1,1),num(s[6],0,99)|0,num(s[7],0,9)|0,num(s[8],0,9)|0,num(s[9],0,9)|0]:null}
 /* ---- joining ---- */
 async enter(code,me){await this.lib();this.self=me;this.code=code;return new Promise((res,rej)=>{const p=this.p=this.peer();let done=false;const fail=e=>{if(done)return;done=true;clearTimeout(t);try{p.destroy()}catch(x){}rej(e)};const t=setTimeout(()=>fail(new Error('slow')),18000);p.on('error',fail);
   p.on('open',()=>{const c=this.hc=p.connect(PRE+code,{reliable:true});let seen=performance.now();clearInterval(this.beat);this.beat=setInterval(()=>{if(!this.on||this.host)return;try{c.open&&c.send({t:'hb'})}catch(e){}if(performance.now()-seen>HUSH)lost()},3000);c.on('open',()=>c.send({t:'hi',name:me.name,color:me.color,look:me.look}));c.on('data',m=>{seen=performance.now();if(!m||typeof m!='object')return;
     if(m.t=='bye')return lost();if(m.t=='full')return fail(new Error('full'));if(m.t=='in'){done=true;clearTimeout(t);this.on=true;this.host=false;this.me=m.id;this.ps.clear();for(const q of m.all||[])this.ps.set(q.id,this.card(q));this.cb.welcome(m.st||{});for(const q of this.ps.values())this.cb.join(q,true);res();return}if(!this.on)return;
     if(m.t=='p'){const s=this.pos(m.s);s&&this.cb.pos(m.id,s)}else if(m.t=='join'){const q=this.card(m.p||{});this.ps.set(q.id,q);this.cb.join(q)}else if(m.t=='gone'){const q=this.ps.get(m.id);if(q){this.ps.delete(m.id);this.cb.gone(q)}}else if(m.t=='look'){const q=this.card(m.p||{});this.ps.set(q.id,q);this.cb.look(q)}else if(m.t=='e'&&m.e)this.cb.event(m.id,m.e);else if(m.t=='s')this.cb.state(m.st||{})});
    const lost=()=>{if(this.on&&!this.host){this.on=false;clearInterval(this.beat);const was=[...this.ps.values()];this.ps.clear();try{p.destroy()}catch(e){}this.cb.lost(was)}else fail(new Error('closed'))};c.on('close',lost);c.on('iceStateChanged',s=>{if(s=='failed')lost()})})})}
 /* ---- sending ---- */
 sendPos(s){if(!this.on)return;if(this.host)this.all({t:'p',id:0,s});else this.hc.open&&this.hc.send({t:'p',s})}
 sendEvent(e){if(!this.on)return;if(this.host)this.all({t:'e',id:0,e});else this.hc.open&&this.hc.send({t:'e',e})}
 to(id,e){const c=this.con.get(id);if(this.host&&c&&c.open)try{c.send({t:'e',id:0,e})}catch(x){}}
 sendState(st){if(this.on&&this.host)this.all({t:'s',st})}
 sendLook(me){this.self={...this.self,...me};if(!this.on)return;const p=this.card({...this.self,id:this.me});if(this.host)this.all({t:'look',p});else this.hc.open&&this.hc.send({t:'look',name:p.name,color:p.color,look:p.look})}
 bye(){if(!this.on)return;try{this.host?this.all({t:'bye'}):this.hc.send({t:'bye'})}catch(e){}}
 leave(){this.bye();const was=[...this.ps.values()];this.on=false;this.host=false;clearInterval(this.beat);this.ps.clear();this.con.clear();const p=this.p;setTimeout(()=>{try{p&&p.destroy()}catch(e){}},300);return was}
}
export{clean};
