// Racing with no graphics: tracks, driving, silly items, computer racers and the host's race desk.
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const LAPS=3,GRID=8,PAY=[40,30,24,20,16,14,12,10];
/* p: x, z, height. Rows of gift boxes, boost pads [where,side], jumps [where,height] and things that wander across the road, all as fractions of a lap */
export const TRACKS=[
 {n:'Main Street Dash',d:'Shops, shoppers and one very wide plow.',w:10,grip:6.4,
  p:[[0,190,0],[0,70,0],[0,-50,0],[12,-150,1],[70,-208,3],[145,-190,5],[168,-118,4],[128,-55,2],[122,15,1],[178,72,2],[192,145,4],[142,212,4],[70,246,2],[16,236,0]],
  box:[.1,.27,.43,.58,.74,.9],pad:[[.05,0],[.2,-4],[.36,4],[.505,0],[.66,-4],[.8,3],[.95,0]],ramp:[[.17,1.7],[.69,1.9]],haz:[{k:'walk',u:.235,T:7},{k:'walk',u:.475,T:6},{k:'walk',u:.86,T:8},{k:'plow',u:.55}]},
 {n:'Ski Hill Scramble',d:'Up the hill, then very much down it.',w:10,grip:5.6,
  p:[[-30,185,0],[-30,95,2],[-72,20,8],[-145,-25,13],[-172,-105,17],[-112,-172,21],[-20,-182,22],[58,-140,18],[72,-60,12],[128,-5,8],[196,35,5],[206,115,2],[146,176,1],[72,222,0],[4,238,0]],
  box:[.09,.24,.4,.56,.72,.89],pad:[[.04,0],[.15,3],[.3,-3],[.47,0],[.585,4],[.68,-4],[.82,0],[.94,3]],ramp:[[.52,2.4],[.63,2.2],[.78,1.9]],haz:[{k:'ball',u:.2,T:6},{k:'ball',u:.35,T:7.5},{k:'ski',u:.61,T:5},{k:'ski',u:.84,T:6}]},
 {n:'Frozen River Run',d:'Solid ice. Good luck stopping.',w:10.5,grip:3.1,ice:1,
  p:[[0,200,0],[26,120,0],[-34,48,1],[14,-22,1],[-28,-96,2],[24,-172,3],[106,-204,4],[184,-160,4],[172,-82,3],[222,-12,3],[176,58,2],[210,132,1],[158,204,1],[80,246,0],[20,256,0]],
  box:[.08,.23,.39,.55,.71,.88],pad:[[.045,0],[.165,4],[.31,-4],[.46,0],[.61,4],[.77,-3],[.94,0]],ramp:[[.27,1.8],[.66,2.1]],haz:[{k:'peng',u:.19,T:5},{k:'peng',u:.43,T:6},{k:'peng',u:.81,T:5},{k:'moose',u:.59,T:9}]}];
export class Track{
 constructor(k,mirror){const D=this.def=TRACKS[k]||TRACKS[0];this.k=k;this.mirror=!!mirror;this.w=D.w;this.wall=D.w+1.5;const m=mirror?-1:1,P=D.p.map(q=>[q[0]*m,q[1],q[2]]),n=P.length,raw=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let j=0;j<60;j++)raw.push([0,1,2].map(q=>cr(a[q],b[q],c[q],d[q],j/60)))}
  let L=0;const cum=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(L)}const N=this.N=Math.round(L/2);this.L=L;this.st=L/N;const X=this.x=new Float32Array(N),Z=this.z=new Float32Array(N),Y=this.y=new Float32Array(N);let j=0;for(let i=0;i<N;i++){const s=i*this.st;while(cum[j+1]<s)j++;const t=(s-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%raw.length];X[i]=a[0]+(b[0]-a[0])*t;Z[i]=a[1]+(b[1]-a[1])*t;Y[i]=Math.max(0,a[2]+(b[2]-a[2])*t)}
  const TX=this.tx=new Float32Array(N),TZ=this.tz=new Float32Array(N),C=this.c=new Float32Array(N);for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l}for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N;C[i]=wrap(Math.atan2(TX[b],TZ[b])-Math.atan2(TX[a],TZ[a]))/(4*this.st)}
  this.ramps=(D.ramp||[]).map(r=>({s:r[0]*L,h:r[1]}));this.pads=(D.pad||[]).map(r=>({s:r[0]*L,d:r[1]*m}));this.boxes=[];(D.box||[]).forEach((u,i)=>{for(const q of[-6.4,-3.2,0,3.2,6.4])this.boxes.push({s:u*L,d:q*m,i:this.boxes.length})});this.haz=(D.haz||[]).map((h,i)=>({...h,s:h.u*L,i}))}
 /* nearest point: s along the lap, d to the right of the middle */
 near(x,z,hint){const N=this.N,X=this.x,Z=this.z;let b=1e9,k=0;if(hint===undefined||hint<0){for(let i=0;i<N;i+=3){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<b){b=d;k=i}}}else k=hint;b=1e9;let k0=k;for(let q=-14;q<=14;q++){const i=(k0+q+N)%N,d=(X[i]-x)**2+(Z[i]-z)**2;if(d<b){b=d;k=i}}if(b>1600&&hint!==undefined&&hint>=0)return this.near(x,z);
  let t=(x-X[k])*this.tx[k]+(z-Z[k])*this.tz[k],i=k;if(t<0){i=(k+N-1)%N;t+=this.st}const f=clamp(t/this.st,0,1),q=(i+1)%N,tx=this.tx[i]+(this.tx[q]-this.tx[i])*f,tz=this.tz[i]+(this.tz[q]-this.tz[i])*f,l=Math.hypot(tx,tz),cx=X[i]+(X[q]-X[i])*f,cz=Z[i]+(Z[q]-Z[i])*f;return{i:k,s:((i+f)*this.st)%this.L,d:-(x-cx)*tz/l+(z-cz)*tx/l,tx:tx/l,tz:tz/l,y:this.y[i]+(this.y[q]-this.y[i])*f,c:this.c[k]}}
 at(s,d=0){s=((s%this.L)+this.L)%this.L;const a=s/this.st,i=Math.floor(a)%this.N,f=a-Math.floor(a),q=(i+1)%this.N,tx=this.tx[i]+(this.tx[q]-this.tx[i])*f,tz=this.tz[i]+(this.tz[q]-this.tz[i])*f;return{x:this.x[i]+(this.x[q]-this.x[i])*f-tz*d,z:this.z[i]+(this.z[q]-this.z[i])*f+tx*d,y:this.y[i]+(this.y[q]-this.y[i])*f+this.hump(s),h:Math.atan2(tx,tz),tx,tz,i,c:this.c[i]}}
 gap(a,b){let g=b-a;const L=this.L;while(g>L/2)g-=L;while(g<-L/2)g+=L;return g}
 hump(s){let y=0;for(const r of this.ramps){const g=this.gap(r.s,s);if(g>-15&&g<1.2)y+=r.h*(g<0?Math.pow((g+15)/15,1.5):Math.max(0,1-g/1.2))}return y}
 /* the wanderers: same place for everyone, since the race clock is shared */
 hz(h,t){if(h.k=='plow'){const s=h.s+t*8.5;const p=this.at(s,Math.sin(t*.35)*5.2);return{...p,s:s%this.L,r:2.5}}const q=t/h.T+h.i*.37,a=Math.sin(q*PI*2),p=this.at(h.s,a*(this.w+1.5));const v=Math.cos(q*PI*2);return{...p,s:h.s,d:a*(this.w+1.5),dir:v>0?1:-1,r:h.k=='ball'?2:h.k=='moose'?1.6:1.05}}
}
/* ---- items ---- */
export const ITEMS={cake:{n:'Fruitcake',t:'Throw it. It never goes bad.'},goose:{n:'Angry goose',t:'Finds the sled ahead of you.'},nog:{n:'Eggnog spill',t:'Leave a slippery surprise.'},cocoa:{n:'Hot cocoa',t:'Zoom.'},cocoa3:{n:'Triple cocoa',t:'Zoom, three times.'},wreath:{n:'Wreath',t:'Blocks one hit.'},mist:{n:'Mistletoe',t:'Smooches everyone ahead.'},plow:{n:'Nana\'s plow',t:'Nana drives. Nana does not brake.'},santa:{n:'Santa\'s kiss',t:'He wants the leader.'}};
export function roll(rank,n,rnd,late=true){const f=n>1?(rank-1)/(n-1):.5,W=f<.01?{nog:4,wreath:3,cake:2.5,cocoa:.6}:f<.35?{cake:3,nog:2,wreath:2,goose:2,cocoa:2,mist:.5}:f<.7?{goose:3,cake:2.4,cocoa:2.6,mist:1.6,cocoa3:1,wreath:1,plow:.7}:{cocoa3:3,plow:2.6,goose:2,mist:1.8,santa:late?1.8:0,cocoa:.8};let t=0;for(const k in W)t+=W[k];t*=rnd();for(const k in W)if((t-=W[k])<=0)return k;return'cocoa'}
/* everything flying, sliding or lying about. Runs the same on every screen */
export class Field{
 constructor(T){this.T=T;this.it=[];this.box=T.boxes.map(()=>0);this.lastSanta=-99}
 add(e){const o={u:e.u,k:e.i,by:e.by,x:e.x,z:e.z,h:e.h||0,v:e.v||0,to:e.to,t:0,b:0,i:-1};if(e.i=='nog')o.v=0;this.it.push(o);if(this.it.length>70)this.it.shift();return o}
 del(u){const i=this.it.findIndex(o=>o.u===u);if(i>=0)return this.it.splice(i,1)[0]}
 step(dt,who){const T=this.T;for(let i=0;i<this.box.length;i++)if(this.box[i]>0)this.box[i]-=dt;for(let q=this.it.length-1;q>=0;q--){const o=this.it[q];o.t+=dt;let dead=o.t>({cake:7,goose:16,nog:45,santa:4.2}[o.k]||5);
   if(o.k=='cake'){o.x+=Math.sin(o.h)*o.v*dt;o.z+=Math.cos(o.h)*o.v*dt;const n=T.near(o.x,o.z,o.i);o.i=n.i;o.s=n.s;o.y=n.y+T.hump(n.s);if(Math.abs(n.d)>T.wall){const nx=-n.tz*Math.sign(n.d),nz=n.tx*Math.sign(n.d),vx=Math.sin(o.h),vz=Math.cos(o.h),k=vx*nx+vz*nz;if(k>0){o.h=Math.atan2(vx-2*k*nx,vz-2*k*nz);o.v*=.9;if(++o.b>4)dead=true}const e=Math.abs(n.d)-T.wall+.05;o.x-=nx*e;o.z-=nz*e}}
   else if(o.k=='goose'){const g=who(o.to),n=T.near(o.x,o.z,o.i);o.i=n.i;o.s=n.s;o.y=n.y+T.hump(n.s);let tx,tz;if(g&&Math.hypot(g.x-o.x,g.z-o.z)<20){tx=g.x;tz=g.z}else{const p=T.at(n.s+11,clamp(n.d,-T.w*.6,T.w*.6)*.6);tx=p.x;tz=p.z}o.h+=clamp(wrap(Math.atan2(tx-o.x,tz-o.z)-o.h),-dt*7,dt*7);o.v+=(43-o.v)*Math.min(1,dt*3);o.x+=Math.sin(o.h)*o.v*dt;o.z+=Math.cos(o.h)*o.v*dt}
   else if(o.y===undefined){const n=T.near(o.x,o.z);o.y=n.y+T.hump(n.s);o.s=n.s}
   if(dead)this.it.splice(q,1)}}
}
/* ---- one sled ---- */
export class Racer{
 constructor(T,id,slot){this.T=T;this.id=id;const row=slot>>1,p=T.at(-7-row*6.2-(slot%2)*2.4,(slot%2?1:-1)*3.6);Object.assign(this,{x:p.x,z:p.z,y:p.y,h:p.h,vx:0,vz:0,v:0,st:0,i:-1,s:0,d:0,lap:0,prog:-9,air:false,vy:0,dr:0,ch:0,boost:0,spin:0,kiss:0,star:0,shield:0,inv:0,item:'',n:0,roll:0,fin:0,rub:0,draft:0,hop:0,lk:0,bump:0,tz:0});this.locate();this.lap=0;this.lk=0;this.prog=this.s-T.L}
 locate(){const T=this.T,n=T.near(this.x,this.z,this.i),o=this.s;this.i=n.i;this.s=n.s;this.d=n.d;this.n0=n;if(this.lk!==undefined&&o){if(o>T.L*.75&&n.s<T.L*.25)this.lap++;else if(o<T.L*.25&&n.s>T.L*.75)this.lap--}this.lap=Math.max(0,this.lap);this.prog=(this.lap-1)*T.L+n.s;return n}
 get flag(){return this.fin?6:this.kiss>0?5:this.spin>0?2:this.star>0?3:this.shield?4:this.boost>0?1:0}
 zoom(t){this.boost=Math.max(this.boost,t)}
 /* returns true if it landed */
 hurt(kind){if(this.star>0||this.inv>0||this.fin)return false;if(this.shield&&kind!='santa'){this.shield=0;this.inv=.8;return'blocked'}this.dr=0;this.ch=0;this.boost=0;if(kind=='santa'){this.kiss=1.9;this.inv=4}else{this.spin=kind=='bump'?.7:1.15;this.inv=this.spin+1.6;if(kind!='bump'&&this.n>0&&Math.random()<.0){this.item='';this.n=0}}return true}
 /* c: gas, brake, steer -1..1 (left is +1, like the sled), drift */
 step(dt,c){const T=this.T,ev=[];for(const k of['boost','spin','kiss','star','inv','bump'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);const n=this.n0||this.locate(),ice=T.def.grip,off=Math.abs(this.d)>T.w-.2;let gas=c.gas,st=c.st,br=c.br;if(this.star>0||this.fin){const p=T.at(this.s+10+Math.abs(this.v)*.25,this.fin?this.d*.7:0),a=wrap(Math.atan2(p.x-this.x,p.z-this.z)-this.h);st=clamp(a*3,-1,1);gas=this.fin?.62:1;br=0}
  if(this.spin>0||this.kiss>0){gas=0;st=0;br=this.kiss>0?1:.35}this.st+=(st-this.st)*Math.min(1,dt*(this.dr?9:8));let fx=Math.sin(this.h),fz=Math.cos(this.h),vf=this.vx*fx+this.vz*fz,vl=this.vx*fz-this.vz*fx;
  // drifting: hold to slide, let go for a push
  if(c.dr&&!this.dr&&!this.air&&vf>12&&Math.abs(this.st)>.25&&this.spin<=0){this.dr=Math.sign(this.st);this.ch=0;this.hop=.22;ev.push('hop')}if(this.dr){if(!c.dr||vf<8||this.spin>0){if(this.ch>1.75){this.zoom(1.25);ev.push('mini')}else if(this.ch>.75){this.zoom(.65);ev.push('mini')}this.dr=0;this.ch=0}else if(!this.air)this.ch+=dt*(.75+.5*Math.max(0,this.st*this.dr))}if(this.hop>0)this.hop-=dt;
  let mx=27.5*(1+this.rub);if(off&&this.star<=0&&this.boost<=0)mx*=.66;if(this.boost>0)mx*=1.33;if(this.star>0)mx*=1.38;if(this.dr)mx*=.985;const acc=this.boost>0||this.star>0?34:14.5*(1-clamp(vf/mx,0,1)*.62);
  if(!this.air){if(gas>0){if(vf<mx)vf=Math.min(mx,vf+acc*gas*dt)}if(br>0)vf-=(vf>0?24:vf>-7?9:0)*br*dt;if(vf>mx)vf-=(vf-mx)*1.7*dt;vf-=vf*(gas>0?.03:.5)*dt;const g=this.dr?ice*.42:ice,l=vl;vl*=Math.exp(-g*dt);vf+=Math.sign(vf||1)*(Math.abs(l)-Math.abs(vl))*.42}
  const sp=Math.abs(vf),gr=clamp(sp/6,0,1)*(1-clamp((sp-20)/55,0,.3))*(vf<0?-1:1);this.h+=(this.dr?(this.dr*.98+this.st*.72)*1.18:this.st*1.42)*gr*dt*(this.air?.35:1);
  fx=Math.sin(this.h);fz=Math.cos(this.h);if(!this.air){const a=this.dr?dt*2.6:dt*30;const ox=this.vx,oz=this.vz;let nx=Math.sin(this.h)*vf+Math.cos(this.h)*vl,nz=Math.cos(this.h)*vf-Math.sin(this.h)*vl;if(this.dr){nx=ox+(nx-ox)*Math.min(1,a);nz=oz+(nz-oz)*Math.min(1,a);const w=Math.hypot(nx,nz)||1,k=Math.hypot(vf,vl)/w;nx*=k;nz*=k}this.vx=nx;this.vz=nz}
  this.x+=this.vx*dt;this.z+=this.vz*dt;let m=this.locate();
  if(Math.abs(m.d)>T.wall){const sg=Math.sign(m.d),nx=-m.tz*sg,nz=m.tx*sg,e=Math.abs(m.d)-T.wall;this.x-=nx*e;this.z-=nz*e;const k=this.vx*nx+this.vz*nz;if(k>0){this.vx-=nx*k*1.25;this.vz-=nz*k*1.25;const q=1-Math.min(.35,k*.022);this.vx*=q;this.vz*=q;if(k>7&&this.bump<=0){ev.push('wall');this.bump=.5;this.dr=0;this.ch=0}const a=Math.atan2(m.tx,m.tz);if(Math.abs(wrap(a-this.h))<1.4)this.h+=wrap(a-this.h)*Math.min(1,dt*5)}this.d=sg*T.wall}
  const gy=m.y+T.hump(m.s);if(this.air){this.vy-=21*dt;this.y+=this.vy*dt;if(this.y<=gy){this.y=gy;this.air=false;ev.push('land');if(this.airT>.35&&c.dr)this.zoom(.7)}this.airT+=dt}else{const vy=(gy-this.y)/Math.max(dt,.001);if(this.pv!==undefined&&this.pv>1.3&&vy<this.pv-3){this.air=true;this.airT=0;this.vy=Math.min(this.pv*.95+1.6,9);this.y+=this.vy*dt;ev.push('jump')}else this.y=gy;this.pv=this.pv===undefined?0:this.pv+(clamp(vy,-12,12)-this.pv)*Math.min(1,dt*16)}
  this.v=this.vx*Math.sin(this.h)+this.vz*Math.cos(this.h);
  if(!this.air)for(const p of T.pads)if(Math.abs(T.gap(p.s,this.s))<2.4&&Math.abs(this.d-p.d)<2.3&&this.boost<.75){this.zoom(.95);ev.push('pad')}
  return ev}
 /* solid friends */
 push(o){const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz),r=1.9;if(d>=r||d<.001||Math.abs(this.y-(o.y||0))>2.2)return 0;const nx=dx/d,nz=dz/d,e=(r-d)*.55;this.x+=nx*e;this.z+=nz*e;const ov=o.v||0,k=(this.vx-Math.sin(o.h)*ov)*nx+(this.vz-Math.cos(o.h)*ov)*nz;if(k<0){this.vx-=nx*k*.75;this.vz-=nz*k*.75}return o.flag==3&&this.star<=0?2:k<-3?1:.1}
}
/* ---- computer racers ---- */
export const BOTS=[['Doug','#d9822a','gold'],['Nana','#8a5aa8','pink'],['Santa','#c8201f','red'],['Grandpa','#5a6a7a','green'],['Kevin','#2f9ad8','blue'],['The Moose','#7a4f30','green'],['Yeti','#cfe0f4','blue'],['Gary','#e8e2d6','red']];
export class Bot{constructor(R,k,rnd){this.R=R;this.sk=.89+rnd()*.055;this.off=(rnd()-.5)*9;this.t=rnd()*3;this.use=0;this.ph=rnd()*6;this.rnd=rnd}
 step(dt,t,lead,all,field){const r=this.R,T=r.T;if((this.t-=dt)<0){this.t=1.5+this.rnd()*2.5;this.off=clamp(this.off+(this.rnd()-.5)*7,-6.8,6.8);if(!r.item&&!r.roll){let b=1e9;for(const x of T.boxes){const g=T.gap(r.s,x.s);if(g>6&&g<55&&field.box[x.i]<=0&&Math.abs(x.d-r.d)<b&&this.rnd()<.6){b=Math.abs(x.d-r.d);this.off=x.d}}}}
  let aim=this.off;const ahead=9+Math.abs(r.v)*.62;for(const o of field.it){if(o.k!='nog'||o.s===undefined)continue;const g=T.gap(r.s,o.s);if(g>0&&g<26){const od=T.near(o.x,o.z).d;if(Math.abs(od-aim)<2.6)aim=od+(aim>=od?3.2:-3.2)}}for(const h of T.haz){const p=T.hz(h,t),g=T.gap(r.s,p.s);if(g>0&&g<30){const pd=p.d??T.near(p.x,p.z).d;if(Math.abs(pd-aim)<p.r+1.6)aim=pd+(aim>=pd&&pd<T.w-5||pd<-T.w+5?p.r+2.2:-p.r-2.2)}}
  const p=T.at(r.s+ahead,clamp(aim,-T.w+1.6,T.w-1.6)),a=wrap(Math.atan2(p.x-r.x,p.z-r.z)-r.h);let cv=0;for(const q of[14,26,38])cv=Math.max(cv,Math.abs(T.at(r.s+q).c));const vm=27.5*this.sk*clamp(1.12-cv*7.5,.62,1);const g=lead-r.prog;r.rub=clamp(g/900,-.1,.11);
  const c={gas:r.v<vm*(1+r.rub)||r.boost>0?1:.15,br:Math.abs(a)>1.1&&r.v>12?1:0,st:clamp(a*2.6,-1,1),dr:false};const ev=r.step(dt,c);if(r.v<2&&r.spin<=0&&r.kiss<=0&&t>4){this.stk=(this.stk||0)+dt;if(this.stk>1.6){this.stk=0;const q=T.at(r.s,0);r.x=q.x;r.z=q.z;r.h=q.h;r.vx=r.vz=0}}else this.stk=0;
  let act=null;if(r.item&&!(r.roll>0)&&(this.use-=dt)<0){this.use=r.n>1?1.2+this.rnd()*1.5:1.5+this.rnd()*4;act=r.item}return{ev,act}}
}
/* ---- the race desk: the host's copy decides who is in, when to go and who won ---- */
export class Desk{
 constructor(out,rng=Math.random){this.out=out;this.rng=rng;this.st='idle';this.pl=[];this.tk=0;this.mi=0;this.lead=null;this.v=0;this.t=0;this.T0=0;this.no=0;this.res=null}
 at(id){return this.pl.findIndex(p=>p.id===id)}get humans(){return this.pl.filter(p=>p.bot===undefined)}
 join(id){if(this.at(id)>=0||this.humans.length>=GRID)return;if(this.st=='idle'){this.st='lobby';this.lead=id;this.pl=[]}if(this.st=='lobby'||this.st=='done')this.pl.push({id,ok:0,fin:0,on:this.st=='lobby'?1:0});this.v++}
 leave(id){const i=this.at(id);if(i<0)return;this.pl.splice(i,1);if(this.lead===id){const h=this.humans[0];this.lead=h?h.id:null}if(!this.humans.length)this.reset();this.v++}
 reset(){this.st='idle';this.pl=[];this.lead=null;this.res=null;this.v++}
 set(id,tk,mi){if(id!==this.lead||this.st=='load'||this.st=='run')return;this.tk=clamp(tk|0,0,TRACKS.length-1);this.mi=mi?1:0;this.v++}
 next(){this.tk++;if(this.tk>=TRACKS.length){this.tk=0;this.mi=this.mi?0:1}}
 start(id,names=[]){if(id!==this.lead||this.st!='lobby'&&this.st!='done')return;const h=this.humans;for(let i=h.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[h[i],h[j]]=[h[j],h[i]]}const b=[],bag=BOTS.map((q,i)=>i).sort((x,y)=>(names.includes(BOTS[x][0].toLowerCase())?1:0)-(names.includes(BOTS[y][0].toLowerCase())?1:0)||this.rng()-.5);for(let i=0;h.length+b.length<GRID;i++)b.push({id:'b'+bag[i],bot:bag[i],ok:1,fin:0});this.pl=[...b,...h.map(p=>({id:p.id,ok:0,fin:0}))];this.st='load';this.res=null;this.t=25;this.no++;this.v++}
 ready(id){const p=this.pl[this.at(id)];if(p&&this.st=='load'){p.ok=1;this.v++}}
 fin(id,t){const p=this.pl[this.at(id)];if(!p||p.fin||this.st!='run')return;p.fin=Math.max(20,+t||0);if(p.bot===undefined&&!this.first){this.first=1;this.t=Math.min(this.t,35)}this.v++}
 /* prog(id): how far round each sled is, for anyone still driving when time is called */
 tick(dt,clock,prog,eta){if(this.st=='load'){this.t-=dt;if(this.pl.every(p=>p.ok)||this.t<0){this.st='run';this.T0=clock+4.2;this.first=0;this.t=300;this.v++}return}if(this.st!='run')return;this.t-=dt;const h=this.humans;if(h.length&&h.every(p=>p.fin)&&(this.hold=(this.hold||0)+dt)>2.2||this.t<0){this.hold=0;for(const p of this.pl)if(!p.fin&&p.bot!==undefined&&eta){const e=eta(p.id);if(e>0)p.fin=e}const o=[...this.pl].sort((a,b)=>(a.fin||1e6-prog(a.id))-(b.fin||1e6-prog(b.id)));this.res=o.map((p,i)=>({id:p.id,b:p.bot,t:p.fin||0,$:PAY[i]||10}));for(const[i,p]of o.entries())if(p.bot===undefined)this.out.pay(p.id,PAY[i]||10);this.st='done';this.next();this.pl=this.humans;this.v++}}
 view(){return{st:this.st,tk:this.tk,mi:this.mi,lead:this.lead,T0:this.T0,no:this.no,pl:this.pl.map(p=>({id:p.id,b:p.bot,k:p.ok,f:p.fin})),res:this.res}}
}
