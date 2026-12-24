// Trivia night. Two ways to play: ready-made questions, or a quizmaster who writes and judges.
import {QUIZ} from './quizdata.js';
export const CATS=Object.keys(QUIZ),NQ=10;
const tidy=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\ufeff]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
export const norm=s=>tidy(s,80).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').replace(/\s+/g,' ').trim();
const near=(a,b)=>{if(!a||!b)return false;if(a===b)return true;if(/^\d+$/.test(b)||b.length<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
/* a line is: question | right answer | wrong | wrong | wrong. Leave the wrong ones off for type-it-in */
export const parse=t=>String(t).split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(p=>p[0]&&p[1]).map(p=>({q:p[0],a:p[1],w:p.slice(2,5).filter(Boolean)}));
export class Trivia{
 constructor(out,rng=Math.random){this.out=out;this.rng=rng;this.v=0;this.used=new Set();this.cat=-1;this.reset()}
 reset(){this.st='idle';this.pl=[];this.lead=null;this.set=[];this.i=-1;this.t=0;this.msg='';this.mode='auto';this.v++}
 at(id){return this.pl.findIndex(p=>p.id===id)}get play(){return this.pl.filter(p=>!p.m)}
 open(id,c,m){if(this.st=='done')this.reset();if(this.st!='idle')return this.join(id,c);this.st='lobby';this.lead=id;this.mode=m.mode=='host'?'host':'auto';this.pl=[{id,name:c.name,color:c.color,s:0,m:this.mode=='host'?1:0}];this.v++}
 join(id,c){if(this.at(id)>=0||this.pl.length>=8||this.st=='idle'||this.st=='done')return;this.pl.push({id,name:c.name,color:c.color,s:0,m:0});this.v++}
 pickCat(id,k){if(id===this.lead&&this.st=='lobby'){this.cat=Math.max(-1,Math.min(CATS.length-1,k|0));this.v++}}
 load(id,set){if(id!==this.lead||this.mode!='host'||this.st!='lobby'||!Array.isArray(set))return;this.set=set.slice(0,40).map(q=>({q:tidy(q&&q.q,200),a:tidy(q&&q.a,80),w:(Array.isArray(q&&q.w)?q.w:[]).slice(0,3).map(x=>tidy(x,80)).filter(Boolean),c:''})).filter(q=>q.q&&q.a);this.v++}
 sh(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 start(id){if(id!==this.lead||this.st!='lobby')return;if(this.mode=='auto'){const all=[];CATS.forEach((c,k)=>{if(this.cat<0||this.cat==k)QUIZ[c].forEach(q=>all.push([c,...q]))});let f=all.filter(q=>!this.used.has(q[1]));if(f.length<NQ){all.forEach(q=>this.used.delete(q[1]));f=all}this.set=this.sh(f).slice(0,NQ).map(q=>{this.used.add(q[1]);return{q:q[1],a:q[2],w:q.slice(3),c:q[0]}})}else if(!this.set.length||!this.play.length)return;for(const p of this.pl){p.s=0;p.ok=0}this.i=-1;this.next()}
 next(){this.i++;if(this.i>=this.set.length)return this.end();const q=this.set[this.i];this.o=q.w.length?this.sh([q.a,...q.w]):null;this.T=this.o?22:45;this.t=this.T;this.st='ask';for(const p of this.pl){p.c=undefined;p.g=0;p.r=null}this.tell();this.v++}
 /* only the quizmaster gets to see answers early */
 tell(){if(this.mode!='host')return;const q=this.set[this.i];this.out.secret(this.lead,{a:q.a,i:this.i,p:this.play.map(p=>({id:p.id,n:p.name,c:p.c===undefined?null:this.o?this.o[p.c]:p.c,r:p.r}))})}
 answer(id,c){const p=this.pl[this.at(id)];if(this.st!='ask'||!p||p.m||p.c!==undefined)return;if(this.o){c=c|0;if(c<0||c>=this.o.length)return;p.c=c}else{c=tidy(c,60);if(!c)return;p.c=c}p.tm=this.t;this.v++;this.tell();if(this.play.every(q=>q.c!==undefined))this.close()}
 close(){const q=this.set[this.i];for(const p of this.play)p.r=p.c===undefined?0:this.o?(this.o[p.c]===q.a?1:0):near(norm(p.c),norm(q.a))?1:0;if(!this.o){this.st='judge';this.t=90;this.tell();this.v++}else this.show()}
 mark(id,who,r){if(id!==this.lead||this.st!='judge')return;const p=this.pl[this.at(who)];if(p&&!p.m&&p.c!==undefined){p.r=r?1:0;this.tell();this.v++}}
 show(){for(const p of this.play)if(p.r){p.g=100+Math.round(50*Math.max(0,p.tm||0)/this.T);p.s+=p.g;p.ok++}this.st='show';this.t=this.mode=='host'?120:7;this.v++}
 push(id){if(id!==this.lead)return;if(this.mode=='host'){if(this.st=='ask')this.close();else if(this.st=='judge')this.show();else if(this.st=='show')this.next()}else if(this.st=='show')this.t=Math.min(this.t,.1)}
 end(){this.st='done';this.t=22;const P=[...this.play].sort((a,b)=>b.s-a.s);P.forEach((p,i)=>{const n=P.length>1?(p.s>0?[30,20,10][i]||5:0):p.ok*2;p.$=n;if(n)this.out.pay(p.id,n)});this.msg=P[0]?P.length>1?`${P[0].name} wins trivia night`:`${P[0].ok} of ${this.set.length} right`:'';this.v++}
 leave(id){const i=this.at(id);if(i<0)return;const m=this.pl[i].m;this.pl.splice(i,1);if(!this.pl.length||m||!this.play.length){if(this.st!='idle')this.reset();return}if(this.lead===id)this.lead=this.pl[0].id;if(this.st=='ask'&&this.play.every(q=>q.c!==undefined))this.close();this.v++}
 tick(dt){if(this.st=='idle'||this.st=='lobby')return;if((this.t-=dt)>0)return;if(this.st=='ask')this.close();else if(this.st=='judge')this.show();else if(this.st=='show')this.next();else this.reset()}
 view(){const q=this.set[this.i],on=['ask','judge','show'].includes(this.st),s=this.st=='show';return{st:this.st,mode:this.mode,lead:this.lead,cat:this.cat,i:this.i,n:this.set.length,t:Math.round(this.t*10)/10,T:this.T,msg:this.msg,q:on?q.q:'',k:on?q.c:'',o:on?this.o:null,a:s?q.a:null,pl:this.pl.map(p=>({id:p.id,n:p.name,c:p.color,s:p.s,m:p.m,h:p.c!==undefined?1:0,x:s&&p.c!==undefined?(this.o?this.o[p.c]:p.c):null,r:s?p.r:null,g:s?p.g:0,$:p.$||0}))}}
}
