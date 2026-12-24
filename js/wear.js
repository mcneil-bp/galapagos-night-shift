// Clothes and clubhouse upgrades. Each piece is drawn once and fits both the sled driver and the clubhouse figure.
const PI=Math.PI,XM=['#ff3b30','#37d65c','#3a8bff','#ffc531','#ff5ad0'];
/* [id, name, price, draw(q, M, sitting)]. Head pieces are centred on the head (radius about .2), tops on the chest */
export const HATS2=[
 ['belf','Elf hat',15,(q,M)=>q.add('sph',M,0,.12,-.02,.215,.15,.215,'#1d8a45').add('cone',M,.02,.38,-.04,.15,.36,.15,'#1d8a45',-.2,0,-.35).add('sph',M,.17,.52,-.1,.055,.055,.055,'#ffd23a').add('cyl',M,0,.07,-.01,.222,.07,.222,'#d8232a')],
 ['btop','Top hat',30,(q,M)=>q.add('cyl',M,0,.12,-.01,.33,.025,.33,'#17181d').add('cyl',M,0,.33,-.01,.2,.42,.2,'#17181d').add('cyl',M,0,.18,-.01,.205,.07,.205,'#c8201f')],
 ['bprop','Propeller beanie',25,(q,M)=>{q.add('sph',M,0,.11,-.01,.215,.17,.215,'#2f62b8').add('sph',M,0,.115,.012,.2,.172,.2,'#ffc531').add('cyl',M,0,.31,-.01,.014,.1,.014,'#c9ced8').add('rb',M,0,.36,-.01,.5,.02,.07,'#d8232a',0,.5)}],
 ['bcone','Traffic cone',20,(q,M)=>q.add('box',M,0,.13,-.01,.44,.03,.44,'#e8651c').add('cone',M,0,.4,-.01,.19,.56,.19,'#f0731f').add('cyl',M,0,.36,-.01,.115,.1,.115,'#ffffff')],
 ['btree','Tiny Christmas tree',40,(q,M)=>{for(let i=0;i<4;i++)q.add('cone',M,0,.2+i*.13,-.01,.25-i*.052,.22,.25-i*.052,i%2?'#1f7a3f':'#176b34');for(let i=0;i<14;i++){const t=i/14,a=i*2.4,r=.22*(1-t)+.02;q.add('sph',M,Math.cos(a)*r,.14+t*.5,Math.sin(a)*r-.01,.026,.026,.026,XM[i%5])}q.add('sph',M,0,.72,-.01,.05,.05,.03,'#ffd24a')}],
 ['bpink','Pink cowboy hat',35,(q,M)=>q.add('cyl',M,0,.13,0,.42,.03,.37,'#ff5fae').add('rb',M,0,.26,0,.33,.25,.31,'#ff7cc0').add('cyl',M,0,.165,0,.18,.045,.17,'#ffffff').add('sph',M,0,.18,.17,.04,.04,.02,'#ffd24a')],
 ['bcrown','Crown',75,(q,M)=>{q.add('cyl',M,0,.17,-.01,.215,.12,.215,'#f0b92e');for(let i=0;i<7;i++){const a=i*.8976;q.add('cone',M,Math.cos(a)*.195,.3,Math.sin(a)*.195-.01,.045,.16,.045,'#f0b92e').add('sph',M,Math.cos(a)*.2,.39,Math.sin(a)*.2-.01,.028,.028,.028,i%2?'#d8232a':'#3a8bff')}}],
 ['bhalo','Halo',45,(q,M)=>q.add('sph',M,0,.09,-.03,.205,.15,.2,'#6b4326').add('tor',M,0,.46,-.02,.19,.19,.14,'#ffe27a',PI/2-.12)],
 ['bham','A whole ham',50,(q,M)=>{q.add('sph',M,0,.27,0,.29,.2,.24,'#d9705a').add('sph',M,0,.3,.02,.27,.17,.22,'#e88a6a').add('cyl',M,.34,.27,0,.04,.24,.04,'#f6ead6',0,0,PI/2).add('sph',M,.47,.3,0,.05,.05,.05,'#f6ead6').add('sph',M,.47,.24,0,.05,.05,.05,'#f6ead6');for(let i=0;i<9;i++)q.add('sph',M,-.18+(i%3)*.13,.44-Math.abs(i%3-1)*.02,-.1+(i/3|0)*.1,.014,.014,.014,'#5a2a14')}]];
export const FACES=[
 ['fnone','Just my face',0,null],
 ['fnose','Glowing red nose',10,(q,M)=>q.add('sph',M,0,-.02,.225,.062,.058,.055,'#ff2a1c')],
 ['fstache','Handlebar moustache',15,(q,M)=>{for(const e of[-1,1])q.add('cap',M,e*.075,-.075,.2,.07,.12,.06,'#4a2a14',0,0,e*1.3).add('sph',M,e*.165,-.045,.17,.034,.045,.034,'#4a2a14')}],
 ['fkiss','Lipstick kisses',15,(q,M)=>{for(const[x,y,z,r]of[[.13,-.03,.155,.4],[-.12,.08,.16,-.5],[-.15,-.06,.13,.3],[.05,.13,.175,.2]])q.add('sph',M,x-.012,y,z,.026,.018,.014,'#e0205a',0,0,r+.5).add('sph',M,x+.012,y,z,.026,.018,.014,'#e0205a',0,0,r-.5)}],
 ['fbeard','Santa beard',20,(q,M)=>q.add('sph',M,0,-.13,.1,.17,.19,.13,'#ffffff').add('sph',M,0,-.27,.12,.11,.13,.09,'#ffffff').add('sph',M,-.065,-.075,.195,.07,.034,.04,'#ffffff').add('sph',M,.065,-.075,.195,.07,.034,.04,'#ffffff')],
 ['fshade','Sunglasses',20,(q,M)=>q.add('rb',M,-.08,.035,.195,.135,.085,.03,'#101116').add('rb',M,.08,.035,.195,.135,.085,.03,'#101116').add('box',M,0,.05,.2,.06,.018,.02,'#101116').add('box',M,-.175,.05,.1,.015,.02,.2,'#101116').add('box',M,.175,.05,.1,.015,.02,.2,'#101116')],
 ['fears','Elf ears',20,(q,M)=>{for(const e of[-1,1])q.add('cone',M,e*.24,.05,0,.055,.2,.035,'#f0c09a',0,0,-e*1.1)}]];
export const TOPS=[
 ['tnone','Just the jacket',0,null],
 ['tugly','Ugly Christmas sweater',30,(q,M)=>{q.add('cap',M,0,0,0,.565,.425,.465,'#a3201c');for(let r=0;r<4;r++)for(let i=0;i<18;i++){const a=i/18*2*PI,y=.2-r*.13,k=y>.17?.93:1;q.add('box',M,Math.cos(a)*.287*k,y,Math.sin(a)*.237*k,.045,.045,.02,r%2?'#1f8a45':'#ffffff',0,-a+PI/2,(i%2)*.78)}q.add('sph',M,0,.03,.235,.07,.06,.03,'#8a5a30').add('sph',M,0,.09,.24,.045,.05,.03,'#8a5a30').add('sph',M,0,.075,.275,.02,.018,.015,'#ff2a1c')}],
 ['ttux','Tuxedo',45,(q,M)=>q.add('cap',M,0,0,0,.565,.425,.465,'#17181d').add('rb',M,0,.05,.215,.2,.42,.06,'#ffffff').add('sph',M,-.055,.21,.245,.055,.035,.03,'#c8201f').add('sph',M,.055,.21,.245,.055,.035,.03,'#c8201f').add('sph',M,0,.09,.25,.014,.014,.01,'#17181d').add('sph',M,0,0,.25,.014,.014,.01,'#17181d').add('box',M,-.12,.08,.232,.035,.36,.02,'#2c2e38',0,0,.18).add('box',M,.12,.08,.232,.035,.36,.02,'#2c2e38',0,0,-.18)],
 ['thawaii','Hawaiian shirt',35,(q,M)=>{q.add('cap',M,0,0,0,.565,.425,.465,'#1f9aa8');for(let i=0;i<26;i++){const a=i*2.4,y=.24-(i%7)*.075,k=Math.abs(y)>.2?.9:1,c=['#ff5fae','#ffd23a','#ffffff'][i%3];for(let j=0;j<4;j++){const t=j*1.57;q.add('sb',M,Math.cos(a)*.283*k-Math.sin(a)*Math.cos(t)*.03,y+Math.sin(t)*.03,Math.sin(a)*.233*k+Math.cos(a)*Math.cos(t)*.03,.022,.022,.012,c)}}}],
 ['tdress','Mrs. Claus dress',50,(q,M,sit)=>{q.add('cap',M,0,0,0,.565,.425,.465,'#c8201f').add('tor',M,0,.21,.02,.2,.17,.22,'#ffffff',PI/2).add('cyl',M,0,-.2,0,.3,.07,.255,'#17181d').add('rb',M,0,-.2,.255,.11,.09,.03,'#f0b92e');if(sit)q.add('rb',M,0,-.36,.24,.78,.24,.86,'#c8201f').add('rb',M,0,-.43,.66,.8,.13,.12,'#ffffff');else q.add('cone',M,0,-.34,0,.52,.78,.46,'#c8201f').add('tor',M,0,-.7,0,.5,.44,.3,'#ffffff',PI/2)}],
 ['trobe','Santa\'s robe, open',60,(q,M)=>{q.add('cap',M,0,0,-.01,.6,.44,.49,'#a3151b').add('sph',M,0,.02,.12,.17,.27,.15,'#edbd98').add('sph',M,0,-.12,.13,.18,.15,.15,'#edbd98').add('sph',M,0,-.15,.283,.018,.018,.012,'#c98a6a');for(const e of[-1,1])q.add('cap',M,e*.17,.03,.215,.075,.42,.07,'#ffffff',0,0,e*.1).add('sph',M,e*.07,.1,.262,.02,.02,.012,'#c98a6a');for(let i=0;i<9;i++)q.add('sb',M,(i%3-1)*.035,.1+(i/3|0)*.035,.268,.016,.012,.012,'#8a5a3a')}],
 ['twings','Angel wings',55,(q,M)=>{for(const e of[-1,1])for(let i=0;i<7;i++)q.add('sph',M,e*(.2+i*.085),.16+Math.sin(i*.5)*.14-i*.012,-.3-i*.012,.09,.28-i*.018,.035,i%2?'#ffffff':'#eaf0fb',0,0,e*(.25+i*.17))}],
 ['tshell','Tortoise shell',40,(q,M)=>{q.add('sph',M,0,-.02,-.2,.33,.38,.2,'#6b4a26').add('tor',M,0,-.02,-.18,.32,.37,.25,'#d9a866');for(const[x,y]of[[0,0],[.15,.13],[-.15,.13],[.15,-.15],[-.15,-.15],[0,.24],[0,-.26]])q.add('sph',M,x,y-.02,-.345+Math.hypot(x,y)*.3,.075,.075,.045,'#8f6a38')}]];
export const WEAR={};for(const[s,L]of[['head',HATS2],['head',FACES],['top',TOPS]])for(const[id,n,c,f]of L)if(f)WEAR[id]={n,c,f,s};
/* tops with sleeves recolour the whole jacket */
export const SLEEVE={tugly:'#a3201c',ttux:'#17181d',thawaii:'#1f9aa8',tdress:'#c8201f',trobe:'#a3151b'};
export const NOHAT=id=>HATS2.some(h=>h[0]==id);
/* things the whole crew chips in for: [id, name, price, what it does] */
export const DECOR=[
 ['snow','Indoor snow machine',40,'It snows inside now. Nana is furious.'],
 ['rope','Red carpet and velvet ropes',45,'For people who arrive.'],
 ['neon','"HO HO HOLD ME" sign',50,'Pink. Loud. Tender.'],
 ['choc','Chocolate fountain',60,'On the bar. No fingers.'],
 ['bear','Giant teddy bear',65,'He listens. He never judges.'],
 ['laser','Dance floor lasers',70,'Your moves deserve this.'],
 ['moose','Singing moose',80,'He knows every word.'],
 ['pole','Tortoise on a pole',90,'He is supporting himself through college.'],
 ['gold','Golden Santa statue',120,'Flexing. Tasteful.'],
 ['peng','Penguin butler',150,'His name is Gerald.']];
