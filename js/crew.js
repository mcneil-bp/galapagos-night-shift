// The Oozle Doozle Crew wall in the clubhouse. To use a real picture, put the file in the images folder
// and name it here, for example photo:'images/bill.jpg'. Without one, a cartoon stands in.
export const CREW=[
 {n:'Bill',photo:'images/bill.jpg',hat:'santa',bg:'#7aa0c8',coat:'#a9713a'},
 {n:'Zky',photo:'images/zky.jpg',hat:'shades',bg:'#b89ac8',coat:'#2ba6b0'},
 {n:'Coz',hat:'cowboy',bg:'#d8b86a',coat:'#8a3fb0'},
 {n:'Billy',photo:'images/billy.jpg',hat:'antlers',bg:'#8ab88a',coat:'#c8201f'},
 {n:'EJ',hat:'beanie',bg:'#c8987a',coat:'#2f62b8'},
 {n:'Varsam',hat:'crown',bg:'#98a8b8',coat:'#7a1f3a'},
 {n:'Chadd',photo:'images/chadd.jpg',hat:'cap',bg:'#7ab8b0',coat:'#e0862a'},
 {n:'Laggy',photo:'images/laggy.jpg',hat:'elf',bg:'#c88a9a',coat:'#1d8a57'},
 {n:'Matt',photo:'images/matt.jpg',hat:'top',bg:'#a8b87a',coat:'#4a4e59'},
 {n:'Rik',photo:'images/rik.jpg',hat:'muffs',bg:'#8a9ad8',coat:'#d6487e'},
 {n:'BL',hat:'cone',bg:'#d8a07a',coat:'#22406f'},
 {n:'Grady',photo:'images/grady.jpg',hat:'chef',bg:'#7a9ac8',coat:'#c8501f'},
 {n:'Ryan',photo:'images/ryan.jpg',hat:'cap',bg:'#c8b07a',coat:'#3a5a7a'}];
const PI=Math.PI;
/* a 300 x 380 print: picture on top, name underneath */
export function print(c,p,i,LF,img){const w=300,h=380;c.fillStyle='#f0e2c4';c.fillRect(0,0,w,h);c.save();c.beginPath();c.rect(18,18,264,280);c.clip();
 if(img){const k=Math.max(264/img.width,280/img.height),a=img.width*k,b=img.height*k;c.drawImage(img,150-a/2,18+(280-b)*.35,a,b)}
 else{const g=c.createLinearGradient(0,18,0,298);g.addColorStop(0,p.bg);g.addColorStop(1,'#4a4a5a');c.fillStyle=g;c.fillRect(18,18,264,280);const X=150,Y=182,E=[-1,1],el=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()},rc=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(x,y,a,b)},po=(f,...q)=>{c.fillStyle=f;c.beginPath();q.forEach((v,j)=>j?c.lineTo(X+v[0],Y+v[1]):c.moveTo(X+v[0],Y+v[1]));c.closePath();c.fill()};
  el(X,Y+130,97,80,p.coat);rc(X-52,Y+52,104,24,i%2?'#f4efe6':'#1d6b43');if(p.hat!='cone'&&p.hat!='top')el(X,Y-18,62,60,['#5a3a22','#2a1a10','#8a5a30'][i%3]);el(X,Y,56,64,'#edbd98');for(const e of E)el(X+e*57,Y+4,9,14,'#edbd98');
  if(p.hat=='shades'){for(const e of E){c.fillStyle='#101116';c.beginPath();c.roundRect(X+e*25-23,Y-24,46,30,9);c.fill()}rc(X-8,Y-19,16,7,'#101116')}else for(const e of E)el(X+e*21,Y-7,6,7,'#1a1210');
  el(X,Y+11,11,10,'#d99072');for(const e of E)el(X+e*36,Y+18,11,8,'#e59a82');c.strokeStyle='#7a3420';c.lineWidth=5;c.lineCap='round';c.beginPath();if(i%4==3)c.arc(X+6,Y+26,15,.1,PI*.75);else c.arc(X,Y+22,19,.3,PI-.3);c.stroke();
  if(i%4==2)for(const e of E){c.fillStyle='#4a2a14';c.beginPath();c.ellipse(X+e*17,Y+27,20,8,e*-.3,0,7);c.fill()}if(i%5==4){c.fillStyle='#5a3a22';c.beginPath();c.ellipse(X,Y+48,34,22,0,0,7);c.fill();el(X,Y+38,15,6,'#edbd98')}
  if(p.hat=='santa'){po('#d8322f',[-60,-34],[-30,-108],[20,-128],[72,-104],[58,-34]);rc(X-66,Y-46,132,24,'#fff');el(X+72,Y-98,16,16,'#fff')}
  if(p.hat=='shades')po('#2a1a10',[-62,-30],[-56,-82],[-30,-70],[-14,-96],[8,-74],[32,-94],[40,-66],[62,-74],[60,-30]);
  if(p.hat=='cowboy'){el(X,Y-44,98,13,'#6b4326');po('#7a5030',[-48,-46],[-42,-108],[-14,-98],[14,-98],[42,-108],[48,-46]);rc(X-49,Y-62,98,12,'#d8322f')}
  if(p.hat=='antlers'){c.strokeStyle='#6b4326';c.lineWidth=11;for(const e of E){c.beginPath();c.moveTo(X+e*26,Y-60);c.lineTo(X+e*50,Y-116);c.moveTo(X+e*41,Y-92);c.lineTo(X+e*80,Y-104);c.stroke()}el(X,Y+11,16,15,'#e0322c')}
  if(p.hat=='beanie'){po('#e0862a',[-60,-30],[-52,-86],[-20,-110],[20,-110],[52,-86],[60,-30]);rc(X-63,Y-46,126,25,'#c86a1a');el(X,Y-114,18,18,'#fff')}
  if(p.hat=='crown'){po('#f0b92e',[-56,-38],[-62,-104],[-32,-72],[0,-116],[32,-72],[62,-104],[56,-38]);for(const[x,y]of[[-62,-106],[0,-118],[62,-106]])el(X+x,Y+y,9,9,'#d8232a')}
  if(p.hat=='cap'){po('#d8322f',[-60,-36],[-54,-84],[-24,-104],[24,-104],[54,-84],[60,-36]);c.fillStyle='#a3201c';c.beginPath();c.roundRect(X-20,Y-47,106,16,8);c.fill()}
  if(p.hat=='elf'){po('#1d8a45',[-60,-32],[-34,-92],[30,-138],[24,-84],[60,-32]);rc(X-64,Y-46,128,22,'#d8232a');el(X+32,Y-132,12,12,'#ffd23a');for(const e of E)po('#edbd98',[e*52,-10],[e*96,-34],[e*54,18])}
  if(p.hat=='top'){rc(X-86,Y-50,172,13,'#17181d');rc(X-50,Y-140,100,92,'#17181d');rc(X-50,Y-68,100,17,'#c8201f')}
  if(p.hat=='muffs'){c.strokeStyle='#d6487e';c.lineWidth=12;c.beginPath();c.arc(X,Y-6,70,PI,0);c.stroke();for(const e of E)el(X+e*66,Y+4,20,27,'#ff7cc0')}
  if(p.hat=='chef'){el(X-36,Y-96,36,32,'#fff');el(X+36,Y-96,36,32,'#fff');el(X,Y-112,40,34,'#fff');rc(X-54,Y-90,108,48,'#f4f1ea');rc(X-54,Y-50,108,5,'#d5cfc2')}
  if(p.hat=='cone'){rc(X-72,Y-52,144,16,'#e8651c');po('#f0731f',[-50,-50],[-9,-150],[9,-150],[50,-50]);po('#fff',[-37,-82],[-25,-110],[25,-110],[37,-82])}}
 c.restore();c.fillStyle='#a92622';c.textAlign='center';c.textBaseline='middle';let f=58;do{c.font=`${f}px ${LF}`;f-=2}while(c.measureText(p.n).width>250);c.fillText(p.n,w/2,341)}
