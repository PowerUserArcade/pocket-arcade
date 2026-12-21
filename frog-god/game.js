const $=q=>document.querySelector(q),dialog=$('dialog'), KEY='pocket.frog-god.v1', WIN='pocket-arcade-v1.clear10';
const stages=[
 [1,'First witness','The first ant told the others.'],
 [10,'Local deity','A bridge! Ants now bring offerings.'],
 [100,'Pond guardian','A farm! Bees visit the pond.'],
 [1000,'Living god','Fireflies gather in the village.'],
 [10000,'Divine emperor','Temples double the flow of faith.'],
 [100000,'Ancient one','Even the sky belongs to the colony.'],
 [1000000,'Cosmic frog','You are big enough to eat the sun.']
];
const fmt=v=>v>=1e6?(v/1e6).toFixed(2)+'M':v>=1e4?(floor(v/100)/10)+'k':floor(v).toLocaleString('en-US');
const fresh=(life=0)=>({life,bites:0,flies:0,path:'',faith:0,n:0,peak:0,bees:0,lights:0,spiders:0,
 rain:0,bless:0,choir:0,runner:0,rebuild:0,away:Date.now(),offering:4,attack:32,spider:0,sun:false,log:[]});
let s=fresh(),canSave=true,muted=true;
try{
 const old=JSON.parse(localStorage.getItem(KEY));
 if(old&&Number.isFinite(old.n)&&Array.isArray(old.log))s={...s,...old};
 muted=localStorage.getItem(KEY+'.audio')!=='yes'
}catch{canSave=false}
function save(){
 s.away=Date.now();
 try{
  localStorage.setItem(KEY,JSON.stringify(s));
  if(s.sun)localStorage.setItem(WIN,'1')
 }catch{canSave=false}
}
let ac;
function beep(f=440){
 if(muted||!window.AudioContext)return;
 try{
  ac??=new AudioContext();ac.resume();
  const o=ac.createOscillator(),v=ac.createGain();
  o.type='triangle';o.frequency.setValueAtTime(f,ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(f*1.6,ac.currentTime+.12);
  v.gain.value=.09;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.26);
  o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+.27)
 }catch{}
}
const stage=()=>stages.filter(([n])=>s.peak>=n).length-1;
const visitor=()=>s.bites>=3&&!s.path;
let time=0,tongue,until=0,saying='',hint='',hintUntil=0,puffUntil=0,aim='',lastSave=0;
function say(text,seconds=3.5){
 saying=text;until=time+seconds
}
function notice(text,seconds=4){hint=text;hintUntil=time+seconds}
function historyLine(text){s.log.unshift(text);s.log.length=min(24,s.log.length)}
function puff(o,text){
 const el=$('#spark');el.textContent=text;el.hidden=false;
 el.style.left=screenX(max(88,min(295,o.x)))+'%';el.style.top=max(20,(o.y-12)/2.16)+'%';puffUntil=time+1.2
}
function grow(by,quiet=false){
 const before=stage();
 s.n=max(1,min(1e6,s.n+by));s.peak=max(s.peak,floor(s.n));
 const now=stage();
 if(now>before){
  for(let j=before+1;j<=now;j++)historyLine(stages[j][1]+' · '+stages[j][2]);
  if(!quiet){say(stages[now][2],5);beep(660)}
 }
}
function rate(){
 return (.55+.36*sqrt(s.n))*(s.path==='tribute'?1.45:1)*(s.peak>=1e4?2:1)*(s.choir>0?3:1)*(s.glow?2:1)*(1+.25*s.life)
}
function birthRate(){
 return (.14+s.n*.004)*(s.path==='mercy'?1.6:1)*(s.rain>0?4:1)*(s.bless>0?2:1)*(s.wings?1.4:1)*(1+.25*s.life)
}
// Offline growth uses the same rules as the live pond. No attacks while the tab sleeps.
function advance(dt,idle=false){
 if(!s.path||s.sun)return;
 s.faith=min(1e9,s.faith+dt*rate());
 const previous=floor(s.n);
 grow(dt*birthRate(),idle);
 for(const k of ['bless','rain','choir','rebuild','runner','offering'])s[k]=max(0,s[k]-dt);
 if(s.peak>=10&&!s.offering&&!s.runner){
  s.offering=10;
  s.faith+=max(2,rate()*3);
  if(!idle&&time>until&&time>hintUntil)say('A gift for you!',2)
 }
 if(idle||s.peak<10||s.n>=1e6)return;
 if(s.spider>0){
  s.spider=max(0,s.spider-dt);
  if(!s.spider){
   const lost=s.shell?0:floor(s.n*.1);
   grow(-lost);s.attack=32;
   say(lost?'It took '+fmt(lost)+' of us!':'Our shell held!');
   historyLine(lost?'The spider took '+fmt(lost)+' followers.':'Your shell protected the colony.')
  }
 }else{
  s.attack-=dt;
  if(s.attack<=0){s.spider=12;say('A spider! Help!');beep(125)}
 }
 if(previous<1e6&&s.n>=1e6)s.spider=0
}
function wake(){
 const elapsed=min(1800,(Date.now()-s.away)/1000);
 if(elapsed<2||!s.path||s.sun)return;
 const n=floor(s.n),faith=floor(s.faith);
 for(let i=0;i<elapsed;i++)advance(min(1,elapsed-i),true);
 notice('While away · +'+fmt(s.n-n)+' followers · +'+fmt(s.faith-faith)+' faith',7);
 save()
}
wake();
const small=matchMedia('(max-width:700px)');
const screenX=x=>50+(x/384-.5)*(small.matches?131.687:100);
const slots=[[109,75],[216,56],[115,56],[201,75],[84,106],[173,67]];
function actors(){
 let a=[];
 function add(kind,label,x,y,r=14,draw=true){
  a.push({kind,label,x:round(x),y:round(y),r,draw})
 }
 const drift=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1;
 if(visitor()){add('ant','Eat the ant',229,148,17);return a}
 if(s.sun)return a;
 if(s.peak>=1e6){add('sun','Eat the sun',219,87,31,false);return a}
 const [x,y]=slots[s.flies%slots.length];
 add('fly','Eat fly',x+sin(time*1.8)*5*drift,y+cos(time*2)*3*drift,16);
 if(!s.path)return a;
 if(s.peak>=10){
  if(!s.runner)add('offering','Eat the offering bearer',209,151,14);
  add('berry','Eat berry',266,128,14);
  if(!s.rebuild)add('idol','Eat the shrine',323,111,13,false)
 }
 if(s.spider)add('spider','Eat spider',282-s.spider*2,69+sin(time*3)*3,16);
 if(s.peak>=100)add('bee','Eat bee',66+sin(time)*6*drift,61+sin(time*2)*3*drift);
 if(s.peak>=1000)add('light','Eat firefly',312+cos(time)*4*drift,50+sin(time*3)*3*drift);
 return a
}
function pledge(path){
 s.path=path;s.faith=path==='mercy'?2:9;
 grow(path==='mercy'?4:2,true);
 const peace=path==='mercy';
 const line=peace?'He spared us!':'He demands sacrifices!';
 say(line,6);historyLine(line+' '+(peace?'New ants arrive 60% faster.':'Offerings earn 45% more faith.'));
 notice(peace?'Mercy · 60% faster growth. Catch flies to attract more ants.':'Sacrifice · 45% more faith. Each fly draws worshippers.',8);
 beep(peace?540:160)
}
function bite(o){
 tongue={x:o.x,y:o.y,end:time+.32};
 beep(205);s.bites++
}
function eat(o){
 const k=o.kind;
 if(aim){cast(o);return}
 if(k==='ant'){bite(o);pledge('tribute');return}
 if(k==='sun'){
  bite(o);s.sun=true;historyLine('The frog ate the sun. The pond became a constellation.');
  say('He ate the SUN!',8);notice('A million witnesses. The last light is yours.',7);save();return
 }
 if(k==='offering'||k==='idol'){
  const idol=k==='idol',loss=min(floor(s.n)-1,max(1,floor(s.n*(idol?.25:.08))));
  panel('eat',idol?'Eat your own shrine?':'Eat the messenger?',
   `<p>Lose ${fmt(loss)} followers and gain ${fmt(rate()*(idol?40:10))} faith. ${idol?'The ants will have to rebuild.':'The rest will send another volunteer.'}</p>
   <button class="danger" data-act="devour" data-kind="${k}">Eat</button>`);
  return
 }
 bite(o);
 const n=floor(s.n),faith=floor(s.faith);
 if(k==='fly'){
  s.flies++;
  if(!s.path){if(visitor())say('Please spare me!',60);return}
  grow(max(1,s.n*.035));s.faith+=max(1,rate()*1.3)
 }
 if(k==='berry'){s.faith+=rate()*2.5;grow(max(1,s.n*.012))}
 if(k==='bee'){
  grow(s.n*.022);s.bees++;
  if(s.bees===5&&!s.wings){s.wings=true;historyLine('Honey wings · 40% faster growth.');say('He has wings!')}
  notice(s.wings?'Honey wings · 40% faster growth.':'Bees eaten · '+s.bees+' / 5 to grow wings.')
 }
 if(k==='light'){
  s.faith+=rate()*4;s.lights++;
  if(s.lights===5&&!s.glow){s.glow=true;historyLine('Firefly halo · doubled faith.');say('A halo!')}
  notice(s.glow?'Firefly halo · double faith.':'Fireflies · '+s.lights+' / 5 for a halo.')
 }
 if(k==='spider'){
  s.spider=0;s.attack=32;s.spiders++;
  grow(s.n*.22);s.faith+=rate()*8;historyLine('The frog ate a spider. The colony grew by 22%.');
  if(s.spiders===3){s.shell=true;historyLine('Shell · spider attacks can no longer kill ants.')}
  say(s.shell?'Nothing can hurt us!':'Our protector!');
  notice(s.shell?'Your shell prevents losses to spiders.':'Spiders · '+s.spiders+' / 3 for a protective shell.')
 }
 if(s.path)puff(o,(floor(s.n)>n?'+'+fmt(s.n-n)+(floor(s.n)-n===1?' ant':' ants'):'')+(floor(s.faith)>faith?'  +'+fmt(s.faith-faith)+' faith':''))
}
function devour(k){
 const o=actors().find(o=>o.kind===k);
 if(!o)return;
 bite(o);const idol=k==='idol';
 s.faith+=rate()*(idol?40:10);
 grow(-max(1,floor(s.n*(idol?.25:.08))));
 if(idol)s.rebuild=18;else s.runner=8;
 say(idol?'No more statues!':'Send another volunteer!');
 historyLine(idol?'The frog ate its own shrine. A quarter of the faithful fled.':'The messenger became the offering.')
}
const powers=[
 ['Croak',5,'Triple faith for 10 seconds.'],
 ['Rain',20,'Grow four times faster for 20 seconds.'],
 ['Bless',30,'Bless an ant to double growth for 30 seconds.'],
 ['Multiply',50,'Double the colony or copy a creature’s reward.'],
 ['Lightning',75,'Strike a spider to call in twice as many ants.'],
 ['Resurrect',100,'Restore your peak population and gain 25% more.'],
 ['Evolve',250,'Grow wings, a shell or a halo instantly.'],
 ['Flood',500,'Triple the colony. Wash away half your remaining faith.']
];
function cost(i){return i===3||i===7?max(powers[i][1],floor(sqrt(s.peak)*(i===3?9:13))):powers[i][1]}
function unlocked(i){return s.peak>=[1,10,10,10,100,100,1000,10000][i]}
function available(i){
 return unlocked(i)&&s.faith>=cost(i)&&!(i===0&&s.choir||i===1&&s.rain||i===2&&s.bless||i===4&&!s.spider||i===6&&s.glow&&s.shell&&s.wings)
}
function miracle(i){
 if(!available(i))return;
 if(i===2||i===3){if(s.runner){notice('Another messenger is on the way.');return}aim=i;say(i===2?'Bless me!':'Two of me?',30);return}
 s.faith-=cost(i);
 if(i===0){s.choir=10;say('The oracle speaks!')}
 if(i===1){s.rain=20;say('The fields are drinking!')}
 if(i===4){s.spider=0;s.attack=32;grow(s.n);say('The sky saved us!')}
 if(i===5)grow(s.peak*1.25-s.n);
 if(i===6){
  const which=['wings','shell','glow'].find(k=>!s[k]);s[which]=true;
  say({wings:'He can fly!',shell:'An armored god!',glow:'A halo!'}[which])
 }
 if(i===7){s.faith*=.5;grow(s.n*2);s.rain=20}
 notice(powers[i][0]+' · '+powers[i][2]);historyLine(powers[i][0]+' · '+powers[i][2]);beep(510)
}
function cast(o){
 const i=aim;
 if(i===2&&o.kind!=='offering'){say('Bless the ant by the bridge!');return}
 if(i===3&&['idol','sun'].includes(o.kind)){say('Choose a living thing!');return}
 aim='';s.faith-=cost(i);
 if(i===2){s.bless=30;say('I am chosen!');notice('The blessed ant doubles growth for 30 seconds.')}
 else if(o.kind==='offering'){grow(s.n);say('There are two of us!');notice('The entire colony doubled.')}
 else{
  s.faith+=rate()*(o.kind==='spider'?32:15);
  grow(s.n*(o.kind==='spider'?.44:.1));say('A double harvest!')
 }
 historyLine(powers[i][0]+' · '+o.label.slice(4));beep(622)
}
const btn=(id,label,cls='')=>`<button data-act="${id}" class="${cls}">${label}</button>`;
function panel(id,title,inside,close='Back to pond'){
 $('#paper').innerHTML=`<h2 id="title">${title}</h2>${inside}${btn('close',close)}`;
 dialog.dataset.panel=id;if(!dialog.open)dialog.showModal()
}
function menu(){
 panel('pause','Pond paused',`<p>Tap a creature to eat it. Spare your first visitor to earn trust, or let another ant witness its fate. Followers gather faith even when you leave.</p>
 <p>Press Space to croak, or use Tab and Enter to choose a target. Right-click a creature to inspect it.</p>
 <small>${canSave?'Saved in this browser · Up to 30 minutes of idle growth.':'Storage unavailable · This run lasts until you close this page.'}</small>
 <div class="group">${btn('audio',muted?'Sound off':'Sound on')}${btn('restart','Restart')}${s.path?btn('log','Pond history'):''}</div>`,'Resume')
}
function ledger(){
 panel('log',stages[stage()][1],`<p>${fmt(s.n)} followers · ${fmt(s.faith)} faith<br>${rate().toFixed(1)} faith/s · ${birthRate().toFixed(1)} followers/s</p>
 <p>${s.path==='mercy'?'Mercy · 60% faster growth':'Sacrifice · 45% more faith'}${s.life?' · Life '+(s.life+1)+' (+'+s.life*25+'%)':''}</p>
 <p>${[s.wings?'Wings · 40% faster growth':'Bees '+s.bees+'/5',s.shell?'Shell · spider protection':'Spiders '+s.spiders+'/3',s.glow?'Halo · double faith':'Fireflies '+s.lights+'/5'].join('<br>')}</p>
 <ul>${s.log.slice(0,7).map(t=>'<li>'+t+'</li>').join('')}</ul>`)
}
function spells(){
 panel('powers','Miracles',`<p>${fmt(s.faith)} faith · ${rate().toFixed(1)} per second</p>`+
 powers.map(([name,price,desc],i)=>unlocked(i)?`<button class="power" data-act="miracle" data-i="${i}" ${available(i)?'':'disabled'}>${name}<b>${fmt(cost(i))} faith</b><small>${desc}</small></button>`:'').join('')+
 '<small>The pond pauses here. More miracles unlock as the colony grows.</small>')
}
function inspect(o){
 const labels={ant:'Your first witness. Its fate shapes the colony.',fly:'Eat flies to attract followers.',bee:'Eat five bees to grow wings.',light:'Five fireflies give you a halo.',offering:'A devoted messenger. Multiply this ant to double the entire colony.',idol:'A little stone statue. The ants would hate to see you eat it.',berry:'A sweet offering worth a few seconds of faith.',spider:'A predator. Eat it before it reaches the ants.',sun:'A final meal for the cosmic frog.'};
 panel('inspect',o.label.slice(4),'<p>'+labels[o.kind]+'</p>')
}
function act(action,el){
 if(dialog.open)dialog.close();
 if(action!=='eat')puffUntil=0;
 switch(action){
  case 'pause':menu();break;
  case 'log':ledger();break;
  case 'powers':spells();break;
  case 'miracle':miracle(+el.dataset.i);break;
  case 'devour':devour(el.dataset.kind);break;
  case 'restart':panel('reset','Restart Frog God?','<p>Erase this pond and its rebirth bonuses. Your arcade trophy and other games are safe.</p>'+btn('reset','Start over','danger'),'Cancel');break;
  case 'reset':s=fresh();until=hintUntil=0;aim='';break;
  case 'audio':muted=!muted;try{localStorage.setItem(KEY+'.audio',muted?'no':'yes')}catch{}beep();menu();break;
  case 'spare':pledge('mercy');break;
  case 'cancel':aim='';until=0;break;
  case 'croak':if(available(0))miracle(0);else notice('Croak costs 5 faith.');break;
  case 'rebirth':panel('rebirth','The last light','<p>A million ants watched you swallow the sun. One egg remains in the dark. Hatch it to return to the pond with a permanent 25% bonus to growth and faith.</p>'+btn('egg','Hatch the egg','primary'));break;
  case 'egg':s=fresh(s.life+1);until=0;hintUntil=0;historyLine('A new frog rose from the old pond.');break;
  case 'eat':{
   const o=actors().find(o=>o.kind===el.dataset.kind);if(o)eat(o);break
  }
 }
 save();render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 act(b.id==='ledger'?'log':b.id||b.dataset.act,b)
});
$('#targets').addEventListener('contextmenu',e=>{
 const o=actors().find(o=>o.kind===e.target.dataset.kind);
 if(o){e.preventDefault();inspect(o)}
});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.repeat)return;
 if(e.key==='Escape')act(aim?'cancel':'pause');
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&s.path&&!s.sun&&!aim&&!s.choir){e.preventDefault();act('croak')}
});
function txt(sel,v){const el=$(sel);if(el.textContent!==v)el.textContent=v}
function controls(){
 let goal,h,html='';
 if(!s.path){
  goal=visitor()?'A witness approaches':'Catch three flies · '+s.bites+' / 3';
  h=visitor()?'Eat the ant or let it tell the others.':s.life?'An old shrine remembers you. Tap a fly.':'Tap the fly to flick out your tongue.';
  if(visitor())html=btn('eat','Eat','danger').replace('data-act','data-kind="ant" data-act')+btn('spare','Spare','primary')
 }else if(s.sun){
  goal='Cosmic frog · Pond cleared';h='The whole sky fits in your belly.';html=btn('rebirth','Reincarnate','primary')
 }else if(s.peak>=1e6){
  goal='Cosmic frog';h='One last bite. Tap the sun.';aim=''
 }else if(aim){
  goal=powers[aim][0]+' · Choose a target';h=aim===2?'Tap the ant carrying a berry.':'Tap the messenger to double the colony, or copy a creature’s reward.';html=btn('cancel','Cancel')
 }else{
  const lvl=stage(),next=stages[lvl+1];
  goal=stages[lvl][1]+' · '+fmt(s.n)+' / '+fmt(next[0])+' followers';
  const live=[s.choir&&'Croak ×3 · '+Math.ceil(s.choir)+'s',s.rain&&'Rain ×4 · '+Math.ceil(s.rain)+'s',s.bless&&'Blessing ×2 · '+Math.ceil(s.bless)+'s'].filter(Boolean);
  h=s.spider?'Eat the spider! It reaches the ants in '+Math.ceil(s.spider)+'s.':time<hintUntil?hint:live.length?live.join('   '):[
   'Catch flies. At 10 followers the ants build a bridge.',
   'Tap berries for faith. Try Multiply on the ant carrying one.',
   'Eat five bees to grow wings. The farm brings them here.',
   'Five fireflies give you a halo that doubles faith.',
   'Temples double faith. A flood can triple your following.',
   'At a million followers, even the sun is edible.'
  ][lvl];
  html=btn('croak',s.choir?'Croak · '+Math.ceil(s.choir)+'s':'Croak · 5',available(0)?'primary':'').replace('<button',available(0)?'<button':'<button disabled');
  if(lvl>=1)html+=btn('powers','Miracles')
 }
 txt('#goal',goal);txt('#hint',h);
 const actions=$('#actions');
 if(actions.dataset.html!==html){actions.innerHTML=html;actions.dataset.html=html}
 actions.hidden=!html;
 $('#hud').hidden=!s.path;
 if(s.path){txt('#faith',fmt(s.faith));txt('#flock',fmt(s.n)+' faithful')}
 const bubble=$('#bubble');
 bubble.hidden=time>=until&&!visitor();
 if(!bubble.hidden)txt('#bubble',visitor()?'Please spare me!':saying);
 const el=$('#spark');el.hidden=time>=puffUntil;
 if(!el.hidden){el.style.translate='0 '+round((puffUntil-time-1.2)*22)+'px';el.style.opacity=min(1,(puffUntil-time)*2)}
}
const targetEls=new Map();
function render(){
 const targets=actors();
 for(const [k,el] of targetEls)if(!targets.some(o=>o.kind===k)){el.remove();targetEls.delete(k)}
 for(const o of targets){
  let b=targetEls.get(o.kind);
  if(!b){
   b=document.createElement('button');b.dataset.kind=o.kind;b.dataset.act='eat';$('#targets').append(b);targetEls.set(o.kind,b)
  }
  const label=aim?powers[aim][0]+' '+o.label.slice(4):o.label;
  if(b.title!==label){b.title=label;b.setAttribute('aria-label',label)}
  b.style.left=screenX(o.x)+'%';b.style.top=o.y/2.16+'%';b.style.width=o.r*2/3.84*(small.matches?1.31687:1)+'%';b.style.height=o.r*2/2.16+'%'
 }
 controls();drawPond(s,time,targets,tongue)
}
let last=performance.now();
function frame(now){
 if(now-last>=1000/30){
  const dt=min(1,(now-last)/1000);last=now;
  if(!dialog.open&&!document.hidden){
   time+=dt;advance(dt);
   if(time-lastSave>=3){save();lastSave=time}
   render()
  }
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)save();else{if(!dialog.open)wake();last=performance.now();render()}
});
window.addEventListener('pagehide',save);
window.addEventListener('resize',render);
render();requestAnimationFrame(frame);
