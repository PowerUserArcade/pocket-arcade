// The pond uses one 384 by 216 pixel grid. Cache the landscape between eras.
const pond=document.querySelector('canvas'), ctx=pond.getContext('2d',{alpha:false});
const bg=document.createElement('canvas');bg.width=384;bg.height=216;
let g=ctx,landscape='';
const ink='#28182e',white='#fff4c9',leaf='#b4e24a',pink='#ff8795',gold='#ffd553';
const {round,sin,cos,floor,abs,min,max,sqrt}=Math;
function box(x,y,w,h,color){
 g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
}
function oval(x,y,w,h,c){
 for(let i=-floor(h);i<=h;i++){
  const span=round(w*sqrt(1-(i/(h+.35))**2));
  box(x-span,y+i,2*span+1,1,c)
 }
}
function dot(x,y,r,c){oval(x,y,r,r,c)}
function stroke(x,y,X,Y,c,w=1){
 let n=max(abs(X-x),abs(Y-y),1);
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c)
}
function disc(x,y,r,c){dot(x,y,r,ink);dot(x,y,r-1,c)}
function jitter(n){const v=sin(n*774.3)*7034;return v-floor(v)}
function pad(x,y,r){
 oval(x,y+2,r+4,round(r/5),'#4f4473');oval(x,y,r,round(r/5),ink);
 oval(x,y-1,r-1,round(r/5)-1,'#558548');oval(x,y-3,r-2,round(r/5)-2,'#94c440');
 box(x-r*.65,y-r*.18,r*.8,1,'#e1ed73');
 stroke(x+r*.72,y-2,x+r,y,ink)
}
function flower(x,y){
 for(const dir of [-1,1]){
  stroke(x,y,x+dir*7,y-4,'#c95282',3);stroke(x,y,x+dir*4,y-7,'#ff8e9e',2);
  stroke(x,y,x+dir*7,y-5,'#ffbac0')
 }
 oval(x+1,y-5,1,4,'#ffe0d4');box(x-1,y-3,5,2,gold)
}
function reeds(x,y,n){
 for(let i=0;i<n;i++){
  const lean=jitter(i*x)*29-14,h=12+jitter(i*x+4)*39,a=x+jitter(i+4)*30-15;
  stroke(a,y,a+lean,y-h,'#261e3c',2);
  if(i%3===0)stroke(a+lean,y-h,a+lean*1.15,y-h-9,'#833c4e',3);
  else stroke(a+1,y,a+lean,y-h*.88,'#365060')
 }
}
function backdrop(cosmic,sunless){
 let k=cosmic+'-'+sunless;if(k===landscape)return;landscape=k;g=bg.getContext('2d');
 const palette=cosmic?['#302459','#473588','#624499','#8c52ab','#ab66ad','#cf7cb0','#ef96ad','#ffb298']:['#ed7793','#f78998','#fc9794','#ffa28c','#ffae8b','#ffbd8d','#ffcc91','#ffdd9b'];
 palette.forEach((c,i)=>box(0,i*14,384,14,c));
 if(!sunless){dot(219,88,34,cosmic?'#fff7db':'#fff4b3');if(cosmic)dot(208,81,29,'#b870ab')}
 for(let i=0;i<(cosmic?94:15);i++){
  let x=jitter(i)*384,y=jitter(i+71)*83;
  box(x,y,1,1,white);
  if(i%7===0){box(x-1,y,3,1,white);box(x,y-1,1,3,white)}
 }
 for(const [x,y,r] of [[50,38,33],[115,23,17],[267,39,14],[349,55,36],[176,70,13],[93,74,21]]){
  const shade=cosmic?'#a664a7':'#ffbbab';
  for(let i=-4;i<=4;i++)oval(x+i*r*.33,y-3,r*.35,(5-abs(i))*r*.087,shade);
  box(x-1.65*r,y,r*3.3,3,cosmic?'#d584b7':'#ffd0aa');box(x-r,y+6,r,1,shade)
 }
 for(let j=0;j<3;j++)for(let x=0;x<384;x++){
  const h=round((10-j*2)*(1+sin(x*.046+3*j)*.47+sin(x*.117-j)*.26)+abs(x-208)*.071+jitter(x+j)*3);
  box(x,102+5*j-h,1,h+8,['#bd7491','#805687','#494573'][j])
 }
 for(let x=0;x<384;x++){
  let h=jitter(x)*8+abs(x-202)*.07;
  box(x,114-h,1,h+2,'#2f3d5e');
  if(x%7===0)stroke(x,110,x-2,98-h,'#343655',2)
 }
 const water=['#a67598','#94749d','#7e70a0','#6b6396','#585589','#454676','#3c3869','#332d5b'];
 water.forEach((c,i)=>box(0,114+i*13,384,13,c));
 for(let i=0;i<740;i++){
  const x=jitter(i)*384,y=114+jitter(i+95)*101;
  box(x,y,2+jitter(i+82)*13,1,i%2?'#ffc3bf44':'#19193f44')
 }
 if(!sunless)for(let i=0;i<80;i++)box(218+(jitter(i)-.5)*62-7,115+i*.84,3+jitter(i+299)*22,1,i<24?'#ffe196':'#ffb28499');
 for(const x of [0,380]){oval(x,129,55,13,'#293251');oval(x,124,51,11,'#34535d');reeds(x,126,21)}
 for(const [x,y,r] of [[84,132,14],[258,142,9],[302,126,12],[22,174,35],[61,184,19],[327,184,31],[366,176,18],[12,204,16],[215,196,18]]){
  pad(x,y,r);if(r>17)flower(x,y-4)
 }
 for(const x of [0,13,30,357,379])reeds(x,218,20);
 g=ctx
}
function ant(x,y,t,berry=false,big=false){
 x=round(x);y=round(y+sin(t*10));
 for(let j=0;j<3;j++){let a=x-2+j*3;stroke(a,y-3,a-2+2*sin(t*13+j),y,ink)}
 stroke(x-4,y-9,x-6,y-13,ink);stroke(x-3,y-9,x-2,y-13,ink);
 disc(x+5,y-5,3,'#b03c3e');disc(x,y-5,2,'#d24a40');disc(x-4,y-7,4,'#ed6643');
 box(x-6,y-8,1,2,ink);box(x-5,y-10,3,1,'#ffb57c');
 if(berry){disc(x-2,y-17,5,'#e34355');box(x-4,y-20,2,2,'#ffbd9d');stroke(x-1,y-22,x+3,y-24,'#47732b',2)}
 if(big){box(x-7,y-13,7,2,gold);box(x-4,y-15,1,3,gold)}
}
function shrine(x,y){
 box(x-12,y-2,24,4,ink);box(x-11,y-3,22,3,'#917483');
 oval(x,y-9,10,8,ink);oval(x,y-9,9,7,'#b99995');
 for(let d of [-5,5]){disc(x+d,y-15,4,'#e9c1a2');box(x+d-1,y-16,2,3,ink)}
 box(x-4,y-9,8,1,ink);box(x-6,y-5,12,2,'#8e717e')
}
function hut(x,y,h,c){
 box(x-9,y-h,18,h,ink);box(x-8,y-h,16,h-1,'#ecad76');
 box(x-3,y-8,6,8,ink);box(x-2,y-7,4,6,'#ffc463');
 for(let i=0;i<11;i++){box(x-i-2,y-h-9+i,i*2+5,2,ink);box(x-i,y-h-9+i,i*2+1,1,c)}
 box(x,y-h-16,1,7,ink);box(x+1,y-h-16,6,4,leaf)
}
function colony(s,t){
 const n=s.peak;
 if(s.life)shrine(77,130);
 if(!s.path)return;
 if(n>=1000)for(let i=0;i<min(13,3+floor(Math.log10(n))*1.6);i++)
  hut(20+i*24,120+3*(i%2),9+jitter(i)*17,i%2?'#bc525b':'#814b70')
 if(n>=100){
  oval(45,159,50,11,ink);oval(45,156,49,10,'#788e38');
  hut(57,153,17,'#cb464b');hut(82,155,11,'#a3375a');
  for(let i=0;i<3;i++)ant(27+i*18+4*cos(t+i),161,t+i)
 }
 oval(364,156,75,18,ink);oval(364,154,74,16,'#9a5945');oval(365,149,73,13,'#6a933e');
 oval(342,145,33,24,ink);oval(342,145,32,23,'#ae5e40');oval(341,141,31,19,'#dc8554');
 oval(334,151,11,12,ink);box(323,151,23,10,ink);
 for(let i=0;i<17;i++)box(312+jitter(i)*50,133+jitter(i+15)*9,4,2,'#ae5e40');
 if(n>=10&&!s.rebuild)shrine(323,122);
 if(n>=10000){hut(308,128,37,'#ce625b');hut(361,125,48,'#ed9040')}
 if(n>=10){
  for(let x=194;x<331;x++){
   let y=154+sin((x-194)/137*Math.PI)*5;
   box(x,y,1,6,ink);box(x,y+1,1,3,x%13<2?'#875044':'#e8a064')
  }
  for(let i=0;i<min(5,1+floor(Math.log10(n)));i++)ant(222+(i*23+106-t*4%106)%106,156,t+i,false);
  box(303,128,1,26,ink);box(304,128,15,10,ink);box(304,129,14,8,s.path==='mercy'?'#649f44':'#ae3960');
  box(307,131,2,2,white);box(313,131,2,2,white);box(309,134,4,1,white)
 }
 if(n>=100000)for(let i=0;i<5;i++){
  const x=72+i*62,y=42+sin(t+i)*3;
  oval(x,y,10,2,ink);oval(x,y-1,9,2,'#95845e');hut(x,y-2,11,'#a54c7a')
 }
}
function bug(k,x,y,t){
 x=round(x);y=round(y);
 if(k==='ant'||k==='offering'){ant(x,y+6,t,k==='offering');return}
 if(k==='berry'){disc(x,y,6,'#e64355');box(x-2,y-4,2,2,white);stroke(x,y-6,x+4,y-9,'#517926',2);return}
 if(k==='spider'){
  for(let d of [-1,1])for(let i=-1;i<=1;i++){
   stroke(x,y+i*3,x+8*d,y-3+i*4,ink);stroke(x+8*d,y-3+i*4,x+10*d,y+1+i*5,ink)
  }
  disc(x,y,6,'#582f5b');box(x-4,y-1,3,2,pink);box(x+1,y-1,3,2,pink);return
 }
 if(k==='light')dot(x,y,10,'#ffed8144');
 for(const d of [-1,1]){
  const h=round(4+sin(t*24)*2);
  oval(x+5*d,y-h,4,h,ink);oval(x+5*d,y-h,3,h-1,'#e0eeef')
 }
 disc(x,y,5,k==='light'?gold:k==='bee'?'#f8aa3d':'#392439');
 if(k==='bee'){box(x-4,y,9,2,ink);box(x-3,y+3,7,1,ink)}
 box(x-2,y-3,2,2,white);box(x+2,y-3,1,2,white);
 for(const d of [-1,1])stroke(x+2*d,y+4,x+4*d,y+6,ink)
}
const sprite=document.createElement('canvas');sprite.width=96;sprite.height=98;
const bodyCtx=sprite.getContext('2d');
ctx.imageSmoothingEnabled=false;
function frog(s,t,tongue){
 const rank=s.peak?floor(Math.log10(s.peak)):0;
 const size=.89+rank*.058+min(.14,s.bites*.012);
 pad(145,158,45+rank*2);
 const x=145,y=152+round(sin(t*2))-round(22*size);
 const blink=t%5.6>5.46,body=s.shell?'#9bc951':leaf;
 if(s.wings)for(let d of [-1,1]){
  oval(x+d*31,y-7,14,13,ink);oval(x+d*31,y-7,13,12,'#ffdd96');
  oval(x+d*34,y-5,6,8,'#ff937f')
 }
 g=bodyCtx;g.clearRect(0,0,96,98);g.save();g.translate(48,49);
 if(s.glow){oval(0,-39,23,4,gold);oval(0,-39,20,3,'#f69e91')}
 oval(0,1,34,25,ink);oval(0,1,32,23,'#739c33');oval(0,-2,31,20,body);
 oval(0,6,27,15,body);
 oval(0,12,21,11,white);box(-9,22,18,1,'#e6c486');
 for(const d of [-1,1]){
  oval(d*18,-17,11,12,ink);oval(d*18,-17,9,10,body);
  if(!blink){disc(d*18,-17,8,white);box(d*18-2,-21,5,9,ink);box(d*18-2,-21,2,2,'#fff')}
  else box(d*18-6,-17,12,2,ink);
  oval(d*26,17,10,7,ink);oval(d*26,17,8,5,body);
  box(d*22-3,-2,6,2,'#f4a379');
  stroke(d*10,13,d*11,22,ink,2);stroke(d*17,12,d*16,22,ink,2);
  oval(d*14,22,7,4,ink);oval(d*14,22,6,3,body);
  for(let i=-2;i<=2;i+=4)box(d*14+i,23,1,3,ink)
 }
 box(-7,-4,15,2,ink);
 if(s.peak>=10){
  for(let i=0;i<12;i++){let h=round(4+abs(i-3)*.2+3*cos(i*1.16));box(i-6,-26-h,2,h+5,ink);box(i-6,-25-h,1,h+3,gold)}
  box(-6,-23,12,2,'#f49927');box(-1,-26,2,2,pink)
 }
 g.restore();g=ctx;
 const w=round(48*size),h=round(49*size);
 g.drawImage(sprite,x-w,y-h,w*2,h*2);
 if(tongue&&t<tongue.end){
  let p=sin((tongue.end-t)/.32*Math.PI);
  const tx=x+(tongue.x-x)*p,ty=y-3+(tongue.y-y+3)*p;
  oval(x,y-3,9,4,ink);stroke(x,y-3,tx,ty,ink,4);stroke(x+1,y-2,tx+1,ty+1,'#fa6686',2);dot(tx+1,ty+1,3,pink)
 }
}
function drawPond(s,t,targets,tongue){
 backdrop(s.peak>=100000,s.sun);ctx.drawImage(bg,0,0);
 for(let i=0;i<48;i++)box((i*71+sin(t+i)*4)%384,118+(i*13)%96,5+4*cos(i+t),1,'#ffdebe66');
 if(s.rain>0)for(let i=0;i<80;i++)stroke(i*73%384,(i*13+t*97)%214,i*73%384-2,(i*13+t*97)%214+5,'#caeeff88');
 colony(s,t);frog(s,t,tongue);
 for(const o of targets)if(o.draw)bug(o.kind,o.x,o.y,t)
}
