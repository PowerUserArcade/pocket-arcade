const supportURL="https://www.paypal.com/ncp/payment/PLB-YV7WBJZ5KZJJ";
// Game rules and progress
const games=[
 ['Ember Express','Stoke the engine and cross the hills.','#ffa265','Cross 1,600 km to reach Sunset Station. The train burns coal as it moves.'],
 ['Mosslight Inn','Welcome strange guests after dark.','#68e1aa','Keep the inn open for four nights. Every third guest, supper costs 2 food and the rooms earn 2 coins. Keep every supply above zero.'],
 ['Orbit Orchard','Grow a garden among the stars.','#c1a2ff','Fill four seed vaults. Trees bear fruit in batches. Plant more trees or speed up their cycles. Harvest ripe fruit to start the next crop.'],
 ['Tidekeeper','Guide lost ships through the fog.','#76ccff','Guide the fleet through four tides. Every third call, the lamp burns 2 oil and a supply boat delivers 2 timber. Keep all three reserves above zero.'],
 ['Honey Circuit','Turn a tiny hive into a honey factory.','#ffda69','Ship four orders of honey. Bees collect nectar, then presses turn 3 drops into a jar. Balance the two jobs.'],
 ['Dragon Post','Deliver secrets across the kingdom.','#ff9ec3','Run four mail routes. Every third letter, flying costs 2 stamina and the crown pays 2 stamps. Keep all three reserves above zero.']
];
const routes=[
 [[60,210,620,1600],['Copper Hill','Cinder Falls','High Pass','Sunset Station'],['The first climb is gentle. Shovel coal to start rolling. Use the brake to save up for upgrades.','The crew found a second gear. Switch to Express for more speed at a higher coal cost.','The bridge is open. Every shovel now brings in twice as much coal.','One last stretch. The station lights are already on.']],
 null,
 [[12,45,165,840],['Sprout','Grove','Canopy','New moon'],['A lone tree wakes up. Tap to harvest ripe fruit or help the next crop grow.','The night side is warm enough for a second crop. Choose a growing season.','A graft takes hold. Every harvest now yields twice as much fruit.','The last vault will seed a world of its own.']],
 null,
 [[10,45,170,960],['First batch','Village fair','Market day','Winter pantry'],['Gather nectar. The first press runs by itself.','The swarm learned a new dance. Change its focus to collect or bottle faster.','Twin spouts fill two jars per press cycle.','The big order is in. Winter is a few jars away.']]
];
const endings=[
 ['Last train to daylight','The last passenger steps onto the platform. Behind you, every little station on the line lights up in turn.'],
 [['An inn for everyone','Guests carve their names under the tables. A dozen little chairs appear next to the hearth.'],['Room for one more','There is a knock at sunrise. You put the kettle back on.']],
 ['Spring in orbit','A hundred seedlings drift down to the bare moon. Years later, its first apple falls upward.'],
 [['A harbor of stars','One by one, the ships answer your light. The whole bay shines like a second sky.'],['Safe water','The fog lifts. On the last boat, a child waves a little mirror at the tower.']],
 ['The longest summer','The hive falls silent for winter. In every home, a spoonful of June waits under a lid.'],
 [['A kingdom in ink','Old enemies start writing to one another. Your next delivery is a sack of wedding invitations.'],['Signed and sealed','You fall asleep on a pile of mail. In the morning, a thank-you card is tucked under your wing.']]
];
const stats=[null,['Food','Coins','Warmth'],null,['Oil','Timber','Trust'],null,['Stamina','Stamps','Honor']];
const goals=['Distance','Guests','Fruit grown','Calls','Jars filled','Letters'];
function fresh(id){
 return {id,step:0,stock:0,bank:0,levels:[0,0,0],mode:0,brake:false,cycle:0,stats:[6,5,6],history:[],response:'',done:0,last:Date.now(),taps:0};
}
function stage(s){return s.id%2?Math.floor(s.step/3):routes[s.id][0].filter(t=>s.step>=t).length}
function target(s){return s.id%2?12:routes[s.id][0][3]}
function finish(s){if(s.step>=target(s)){s.step=target(s);s.done=1}}
const num=x=>Math.floor(x+1e-7).toLocaleString('en-US');
function gearData(s){
 const [a,b,c]=s.levels, tier=stage(s);
 const names=[
  [['Shovel','+2 coal per tap'],['Coal tender','+2 coal per second'],['Engine','+3 km/s in Cruise']],
  null,
  [['Plant a tree','+1 fruit per crop'],['Solar mirror','Shorter growing cycles'],['Picker bot','Harvests automatically']],
  null,
  [['Field bee','+2 nectar per second'],['Wax press','+1 cycle per second'],['Flower patch','+3 nectar per tap']]
 ][s.id];
 return names.map(([label,hint],i)=>({label,hint,cost:Math.ceil(([6,9,15][i])*Math.pow([1.78,1.85,2.1][i],s.levels[i])),max:s.id===2&&i===2?1:9}))
}
function factory(s){
 const [a,b,c]=s.levels, boost=stage(s)>=2?2:1;
 if(s.id===0){
  const speed=(4+c*3)*(s.mode?2:1), burn=(2+c)*(s.mode?3:1);
  return {tap:(4+a*2)*boost,speed,burn,supply:b*2,main:'Shovel coal',unit:'coal',raw:'Coal',money:'coal',modes:['Cruise','Express'],help:'Express doubles speed and triples fuel use.',
   readout:[['Coal',num(s.stock)],['Supply',b*2+'/s'],['Burn',(s.brake?0:burn)+'/s'],['Speed', (s.brake?0:s.stock>0.01?speed:Math.floor(speed*Math.min(1,b*2/burn)))+' km/s']]};
 }
 if(s.id===2){
  const yieldSize=(a+1)*boost*(s.mode?3:1),delay=4*Math.pow(.8,b)*(s.mode?2:1);
  return {tap:1,delay,yieldSize,main:s.stock?'Harvest fruit':'Tend tree',unit:'fruit',money:'fruit',modes:['Sun','Moon'],help:'Moon triples fruit per crop and doubles grow time. Switching restarts growth.',
   readout:[['Fruit',num(s.bank)],['On trees',num(s.stock)],['Crop',yieldSize+' fruit'],['Next crop',s.stock?'Ready':(delay*(1-s.cycle)).toFixed(1)+'s']]};
 }
 const supply=a*2*(s.mode?1:2),rate=(1+b)*(s.mode?2:1);
 return {tap:6+c*3,rate,supply,boost,main:'Gather nectar',unit:'nectar',money:'jars',modes:['Gather','Bottle'],help:'Double either nectar from bees or press speed.',
  readout:[['Jars',num(s.bank)],['Nectar',num(s.stock)],['Bees',supply+'/s'],['Presses',rate*boost+' jars/s']]};
}
function grow(s,dt){
 if(s.stock)return;
 const f=factory(s);s.cycle+=dt/f.delay;
 if(s.cycle>=1){s.cycle=0;s.stock=f.yieldSize;if(s.levels[2])harvest(s)}
}
function harvest(s){s.bank+=s.stock;s.step+=s.stock;s.stock=0;finish(s)}
function act(s){
 if(s.done)return;
 s.taps++;
 if(s.id===2){if(s.stock)harvest(s);else grow(s,1)}
 else s.stock+=factory(s).tap;
}
function budget(s){return s.id===0?s.stock:s.bank}
function buy(s,i){
 const g=gearData(s)[i];if(!g||s.done||budget(s)<g.cost||s.levels[i]>=g.max)return;
 if(s.id===0)s.stock-=g.cost;else s.bank-=g.cost;
 s.levels[i]++;
 if(s.id===2&&i===2)harvest(s);
}
function changeMode(s,i){
 if(stage(s)<1||s.done||s.mode===i)return;
 if(s.id===2)s.cycle=0;
 s.mode=i;
}
function tick(s,dt){
 if(s.id%2||s.done||dt<=0)return;
 const f=factory(s);
 if(s.id===0){
  s.stock+=f.supply*dt;if(s.brake)return;let travel=Math.min(dt,s.stock/f.burn);
  s.stock=Math.max(0,s.stock-travel*f.burn);s.step+=travel*f.speed;
 }else if(s.id===2)grow(s,dt);
 else{
  s.stock+=dt*f.supply;s.cycle=Math.min(s.cycle+dt*f.rate,Math.floor(s.stock/3)+.999);
  let n=Math.floor(s.cycle);s.cycle-=n;s.stock-=n*3;s.step+=n*f.boost;s.bank+=n*f.boost;
 }
 finish(s);
}
function advance(s,now){
 let dt=Math.min(1800,(now-s.last)/1000);s.last=now;
 if(s.done||s.id%2)return;
 while(dt>0&&!s.done){let d=Math.min(.2,dt);tick(s,d);dt-=d}
}
function meet(s){
 return questions(s);
}
function decide(s,choice){
 if(s.done||s.response||![0,1].includes(choice))return;
 const [name,q,...options]=meet(s),[answer,changes,reply]=options[choice];
 s.history.push(choice);s.step++;
 const night=s.step%3===0;
 s.stats=s.stats.map((v,i)=>v+changes[i]+(night?[-2,2,0][i]:0));
 s.response={name,answer,reply,changes,night};
 if(s.stats.some(n=>n<=0))s.done=-1;
 else finish(s)
}
function ending(s){
 if(s.done===-1){
  const lost=stats[s.id][s.stats.findIndex(n=>n<=0)];
  return [lost+' ran out',({Food:'The guests pack their bags in search of supper.',Coins:'The miller takes back the keys.',Warmth:'The last guest slips away into the cold.',Oil:'The flame flickers out and the fleet turns back.',Timber:'A wave tears the steps from the tower.',Trust:'The boats stop answering your signals.',Stamina:'You land in a haystack for a very long nap.',Stamps:'The mailbags stay on the platform.',Honor:'The crown sends a pigeon to collect your badge.'})[lost]]
 }
 return s.id%2?endings[s.id][Math.min(...s.stats)>=4?0:1]:endings[s.id]
}


// Each return visit reads a specific earlier decision. 0 means the first reply.
const stories={
1:[
 ['Pip the mole','I dug into your pantry by mistake. Could my family stay for supper?',['Set two more plates',[-2,0,3],'Six muddy paws carefully set the table.'],['Charge for the hole',[0,2,-1],'Pip pays you in very old coins.']],
 ['Clover the cook','A wheel of cheese fell off a wagon. I can buy it before it rolls away.',['Catch it',[4,-2,0],'It takes three mice and a rolling pin.'],['Let it roll',[0,1,-1],'The wagon driver tips you for pointing downhill.']],
 ['Mayor Thistle','Can I hire the whole common room for a very private speech?',['Take the booking',[0,4,-3],'The speech lasts an hour. Only his hat applauds.'],['Keep it open',[-1,0,2],'Someone starts a fiddle tune in the corner.']],
 h=>h[0]===0?['Pip the mole','We found winter carrots under the floor. Want to open a root cellar?',['Dig deeper',[5,-1,0],'The floorboards smell like spring.'],['Make a burrow',[0,0,3],'Your smallest guests finally have a room.']]:
 ['Pip the mole','I patched the hole. Will you buy a basket of roots for the kitchen?',['Buy the roots',[4,-3,1],'Pip throws in a tiny beet.'],['Ask for rent',[0,2,-2],'The tunnel goes very quiet.']],
 ['Juniper the moth','Those lanterns keep me awake. Could you shade them with silk?',['Buy silk',[0,-2,3],'Warm shadows dance over the beds.'],['Serve night tea',[-1,2,0],'Nobody sleeps. Everybody orders seconds.']],
 ['The bread ghost','I can haunt your oven. My loaves are excellent, but they scream.',['Hire the ghost',[5,0,-2],'At dawn the sourdough sings soprano.'],['Try quiet soup',[2,-2,1],'Every spoon returns empty.']],
 h=>h[2]===0?['Mayor Thistle','I need an audience this time. Free pudding for everyone?',['Serve pudding',[-3,4,1],'A second hat joins the applause.'],['End the speeches',[0,-1,3],'Conversation returns to the common room.']]:
 ['Fiddle twins','Remember that tune? We can play for our beds.',['Give them the loft',[-1,3,2],'Dancers spill out onto the grass.'],['Rent the loft',[0,4,-1],'A tired merchant pays in advance.']],
 ['Nell the newt','My eggs need the stove all night. Can breakfast wait?',['Keep them warm',[-2,0,4],'By dawn you have eleven new regulars.'],['Cook breakfast',[3,1,-2],'Nell makes a nest in the laundry.']],
 ['Cricket merchant','Three sacks of barley for three coins. I will even carry them in.',['Buy the sacks',[6,-3,0],'The pantry door barely closes.'],['Sell some soup',[-2,3,0],'The merchant buys enough for the road.']],
 h=>h[5]===0?['The bread ghost','My rolls want to go on tour. Will you sponsor them?',['Fund the tour',[-1,-2,5],'A standing ovation at the village fair.'],['Keep baking',[4,1,-2],'By midnight the cupboards are humming.']]:
 ['Clover the cook','A traveler wants the soup recipe. Should I sell it?',['Sell a copy',[0,4,-1],'Another inn puts soup on the menu.'],['Swap for beans',[4,0,1],'A handful grows into a whole basket.']],
 ['A sleepy giant','I can pay double if you let me sleep across the stairs.',['Take the coins',[0,4,-2],'Everybody learns to step over a giant.'],['Make a hay bed',[0,-2,3],'A soft snore shakes loose the dust.']],
 ['The last traveler','Sunrise already. Is there time for one last feast?',['Open the pantry',[-3,1,4],'The tables stretch out into the woods.'],['Pack road lunches',[2,-2,1],'Everyone leaves with a warm little parcel.']]
],
3:[
 ['Skipper Wren','Three small boats are following my wake. Can you hold a double beam?',['Light both lamps',[-2,0,3],'Three bells answer from the dark.'],['Send a raft',[0,-2,1],'A single lantern bobs out to meet them.']],
 ['The chandlery','I can trade two planks for a full barrel of lamp oil.',['Make the trade',[5,-2,0],'The wick catches with a soft hiss.'],['Keep the wood',[0,1,-1],'The chandler sails on.']],
 ['Harbor master','The navy wants the north channel cleared. Can the fishing boats wait?',['Clear the channel',[1,3,-3],'A brass flag shines through the fog.'],['Guide the fishers',[-1,0,2],'The first catch is yours.']],
 h=>h[0]===0?['Skipper Wren','The three boats brought gifts. What does the tower need?',['Take oil',[4,0,0],'Four tins arrive tied with ribbon.'],['Take planks',[0,4,0],'The stair rail finally sits straight.']]:
 ['Raft keeper','Your raft is caught on the reef. Can we salvage the hull?',['Tow it home',[-1,4,1],'You find an old compass in the hull.'],['Mark the reef',[1,-1,2],'A red buoy points to safe water.']],
 ['The bell diver','I found a bronze bell. Build a tower for it and we could signal in thick fog.',['Build the frame',[2,-3,2],'A deep note rolls over the water.'],['Sell the bell',[4,1,-2],'The foundry pays in oil.']],
 ['A seal pup','A slick of oil floats near the pier. The pup is trapped.',['Build a barrier',[1,-3,3],'The pup dives back under the pier.'],['Skim the oil',[4,0,-2],'The pup swims away on its own.']],
 h=>h[2]===0?['Navy signaler','Our fleet is returning. Can we cut the light for a secret landing?',['Go dark',[4,0,-3],'Boots march up a silent beach.'],['Keep watch',[-1,0,3],'The fleet waits offshore.']]:
 ['The night fishers','We pulled a wreck from the shallows. Should we split the timber?',['Split the haul',[0,3,1],'A new pier takes shape below you.'],['Trade for fuel',[4,0,-1],'A lantern swings up the cliff.']],
 ['A floating hotel','We need a private signal for our party. May we borrow the red lens?',['Lend the lens',[2,3,-3],'The cliffs glow like cherries.'],['Warn the coast',[-1,0,2],'The hotel moves out of the channel.']],
 ['Dock carpenter','The old jetty is loose. I can dismantle it or turn it into a beacon.',['Salvage boards',[1,4,-2],'The tide takes the last nail.'],['Raise a beacon',[3,-3,2],'The tiny light saves a long detour.']],
 h=>h[4]===0?['The bell diver','The fog is back. Ring our bell to bring the convoy in?',['Ring the bell',[3,-1,3],'All nine captains know the sound.'],['Flash a signal',[-2,3,1],'Nine white flags rise in answer.']]:
 ['The bell diver','We need a horn to replace the bell. Can you spare timber?',['Make a horn',[4,-3,2],'It sounds just like a sleepy whale.'],['Use the lamps',[-2,0,2],'The clouds blush gold.']],
 ['Cliff keeper','The upper gallery is unsafe. Can I close it until dawn?',['Close it',[3,0,-2],'You save the remaining fuel.'],['Brace the deck',[0,-3,3],'The lookout spots one last ship.']],
 ['The homebound fleet','One final crossing. Will you burn the reserve or send out a pilot?',['Burn bright',[-3,1,4],'For a moment the bay looks like noon.'],['Send a pilot',[2,-4,2],'A rowboat leads the fleet home.']]
],
5:[
 ['A little knight','My apology is three weeks late. Can you fly it straight to the ogre?',['Fly it now',[-2,0,3],'The ogre signs with a giant thumbprint.'],['Take the toll road',[0,3,-1],'A toll collector stamps it twice.']],
 ['Postmaster Plum','You look tired. Trade stamps for a pocketful of hot coals?',['Eat the coals',[5,-3,0],'A puff of cinnamon smoke escapes your nose.'],['Work overtime',[-1,4,0],'A stack of letters shrinks by half.']],
 ['The mirror queen','A rumor is loose in the palace. Please deliver my denial before the news.',['Take her gold',[0,4,-3],'The newspapers arrive mysteriously late.'],['Carry both',[-2,0,3],'The kingdom reads both sides over tea.']],
 h=>h[0]===0?['A gentle ogre','The knight and I are friends again. May I carry your bags?',['Share the load',[5,0,1],'The ogre takes one enormous step.'],['Offer a job',[3,-2,3],'A very large mail cap is ordered.']]:
 ['The toll keeper','Your letter is still here. Pay for the final mile?',['Pay the toll',[1,-3,3],'The ogre reads the note twice.'],['Fly it yourself',[-2,2,1],'You return with a shiny button.']],
 ['A cloud shepherd','My flock is blocking the pass. Can you blow them west?',['Blow hard',[-2,2,3],'The clouds bunch into a woolly sunset.'],['Nap on a cloud',[4,0,-2],'A small storm sleeps beside you.']],
 ['Stamp collector','I need a rare stamp. Would you peel one off a royal envelope?',['Make the swap',[2,5,-4],'The bare corner looks awfully bright.'],['Offer your own',[2,-2,2],'He frames it over the fireplace.']],
 h=>h[2]===0?['The mirror queen','Another favor. Lose this envelope in the volcano?',['Drop it in',[4,3,-4],'Green smoke curls into a question mark.'],['Return it sealed',[1,-2,4],'The royal clerk nods with relief.']]:
 ['Palace reporter','The queen is holding a public debate. Carry the invitations?',['Take the route',[-2,4,2],'Even the statues show up.'],['Train some pigeons',[3,-3,1],'Six tiny uniforms arrive by lunch.']],
 ['A mountain witch','I brew a potion that takes the ache out of your wings. Interested?',['Buy a flask',[6,-3,0],'For once, flying feels like falling up.'],['Deliver her ads',[-1,4,-1],'Glitter sticks to every envelope.']],
 ['Lost parcel','A box marked FRAGILE has started to hatch. What now?',['Keep it warm',[-2,0,4],'A tiny cousin pokes out a nose.'],['Send it express',[3,-3,1],'The box chirps all the way home.']],
 h=>h[5]===0?['Royal inspector','This envelope has a bare corner. Care to explain?',['Tell the truth',[1,-4,4],'You pay a fine in very small stamps.'],['Blame the wind',[2,0,-3],'The wind refuses to help you home.']]:
 ['Stamp collector','Your stamp won first prize! Will you sign a hundred more?',['Sign them all',[-2,5,0],'Your claw aches, but the crowd cheers.'],['Sign one for free',[2,0,2],'A hatchling hugs the envelope.']],
 ['Window baker','The ovens are cold. One little flame for a bag of dragon buns?',['Light the oven',[4,0,1],'The bag is warm against your scales.'],['Rent the oven',[1,4,-2],'You charge by the loaf.']],
 ['The last letter','This one is addressed to you. It says “Come home.” Will you fly tonight?',['Fly by moonlight',[-3,1,4],'A row of porch lights leads you home.'],['Book a sky ferry',[2,-4,1],'The captain lets you sleep in the crow’s nest.']]
]};

// Vary the position of generous and cautious replies. Callbacks use the original choice order.
const flip={1:'101111110001',3:'100100011010',5:'010010001001'};
function questions(s){
 const key=flip[s.id];
 const event=stories[s.id][s.step];
 const [name,prompt,a,b]=typeof event==='function'?event(s.history.map((v,i)=>v^Number(key[i]))):event;
 return key[s.step]==='1'?[name,prompt,b,a]:[name,prompt,a,b];
}

// All artwork lives on a 200 by 96 pixel grid.
function scene(canvas, id, phase=0) {
 const c=canvas.getContext('2d');
 canvas.width=200;canvas.height=96;
 let seed=823+id*239;
 const rnd=n=>Math.floor((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296*n);
 const pick=a=>a[rnd(a.length)], ink='#231935', cream='#ffefb4', gold='#ffc650', white='#fff9df';
 function b(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),Math.round(w),Math.round(h))}
 function dot(x,y,k){b(x,y,1,1,k)}
 function oval(x,y,w,h,k){
  for(let i=-h;i<=h;i++){let dx=Math.round(w*Math.sqrt(1-i*i/(h+.25)**2));b(x-dx,y+i,2*dx+1,1,k)}
 }
 function line(x,y,u,v,k,s=1){let n=Math.max(1,Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)b(x+(u-x)*i/n,y+(v-y)*i/n,s,s,k)}
 function tri(x,y,w,h,k){for(let i=0;i<h;i++){let d=Math.floor(i*w/h);b(x-d,y+i,d*2+1,1,k)}}
 function sky(...cols){let g=c.createLinearGradient(0,0,0,96);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));b(0,0,200,96,g)}
 function light(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');b(x-r,y-r,r*2,r*2,g)}
 function star(x,y,k=white,r=2){b(x-r,y,2*r+1,1,k);b(x,y-r,1,2*r+1,k)}
 function stars(n,h){for(let i=0;i<n;i++){let x=rnd(200),y=rnd(h);if(i%10===0)star(x,y,white,1+rnd(2));else dot(x,y,pick([white,'#ffdca4','#ffa4c3','#ffffff77']))}}
 function clouds(n,h,k,edge){
  for(let i=0;i<n;i++){let x=rnd(240)-20,y=rnd(h)+4,w=rnd(26)+8;
   for(let u=0;u<5;u++){let a=x+rnd(w),r=2+rnd(7);oval(a,y,r+2,r,edge);oval(a,y+2,r+3,r,k)}
   b(x-7,y+2,w+17,3,k);b(x-13,y+6,w+8,1,k)
  }
 }
 function ridge(base,amp,k,s=0){let a=rnd(10);for(let x=0;x<200;x++){let y=base+amp*(Math.sin(x/16+a)*.58+Math.sin(x/6+a)*.24+Math.cos(x/30)*.55)+rnd(3);
 b(x,y,1,105-y,k);if(s&&rnd(6)===0)tri(x,y-rnd(s),2,s+4,k)}}
 function pine(x,y,h,k){b(x-1,y-h,2,h,k);for(let i=0;i<4;i++)tri(x,y-h+Math.floor(h*i*.17),Math.ceil(h*(i+2)*.05),Math.ceil(h*.43),k)}
 function gear(x,y,r){oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#e97947');oval(x,y,r-1,r-1,'#54243e');for(let i=0;i<8;i++)line(x,y,Math.round(x+Math.sin(i*.785)*r),Math.round(y+Math.cos(i*.785)*r),'#ba4742');oval(x,y,3,3,ink);oval(x,y,2,2,gold)}
 function windowPane(x,y,w,h){b(x-2,y-2,w+4,h+4,ink);b(x,y,w,h,'#ff9537');b(x,y+2,w,h-2,cream);b(x+(w>>1),y,1,h,'#a64230');b(x,y+(h>>1),w,1,'#a64230');light(x+w/2,y+h/2,w*1.3,'#ffac3966')}
 function leaf(x,y,w,h,shade,fill,lit){oval(x,y,w,h,shade);oval(x-1,y-2,w-1,h-1,fill);b(x-2,y-h-1,3,2,lit)}
 function bush(x,y,w,h,pal){for(let i=0;i<55;i++){let a=x+rnd(w),v=y+rnd(h);oval(a,v,3+rnd(6),3+rnd(4),pal[0]);for(let j=0;j<5;j++)b(a+rnd(9)-5,v-rnd(5),2+rnd(4),2,pick(pal))}}
 function letter(x,y){b(x-1,y-1,22,15,ink);b(x,y,20,13,'#ffcf8f');b(x,y,20,10,white);line(x,y+1,x+10,y+8,'#c57b52');line(x+19,y+1,x+10,y+8,'#c57b52');oval(x+10,y+8,3,3,'#9f2642');oval(x+10,y+7,2,2,'#fa484b')}
 if(id===6){
  sky('#382369','#ad528a','#ff995c','#ffe9a1');stars(52,44);
  clouds(6,43,'#db6376','#ffac69');ridge(67,9,'#884273',5);ridge(79,8,'#47285a',11);
  for(let x=0;x<200;x+=12){let y=65+rnd(16);b(x,y,12,25,'#432143');windowPane(x+2,y+3,6,7)}
  b(0,88,200,8,ink);b(0,87,200,1,gold);
  for(let x of [19,176]){b(x,0,6,92,ink);b(x+1,14,1,73,'#9d4a51');b(x-3,78,12,10,ink);line(x,36,x<100?58:138,4,ink,4)}
  for(let x=0;x<200;x+=24){line(x,0,x+12,12,ink,2);line(x+12,12,x+24,0,ink,2)}
  b(0,10,200,5,ink);b(0,15,200,1,'#fe8a59');
  for(let x of [42,158]){b(x,13,1,27,ink);windowPane(x-3,40,7,12);light(x,46,17,'#ffbd42aa')}
  b(96,0,8,30,ink);oval(100,49,30,30,ink);oval(100,48,28,28,'#b85648');oval(100,47,27,27,gold);
  oval(100,47,25,25,ink);oval(100,47,23,23,'#ffce72');oval(100,49,21,20,cream);
  for(let j=0;j<12;j++){let t=j*Math.PI/6;line(99+18*Math.cos(t),46+18*Math.sin(t),99+21*Math.cos(t),46+21*Math.sin(t),ink,2)}
  line(99,46,109,36,ink,3);line(99,46,85,39,ink,2);line(100,47,103,65,'#d54c36');oval(100,47,3,3,ink);oval(100,47,1,1,gold);star(80,29,white,3)
 }
 if(id===7){
  sky('#285996','#56c4c9','#feeb93');clouds(9,19,'#5186b7','#9bd9e9');ridge(51,16,'#468993',6);ridge(62,11,'#1a6865',10);
  for(let i=0;i<115;i++){let x=rnd(200),y=rnd(62);line(x,y,x-2,y+5,'#d1ffff88')}
  b(0,63,200,33,'#71dfe2');
  for(let j=0;j<70;j++)b(rnd(200),63+rnd(33),rnd(17),1,pick([white,'#48b7c4','#acffff']));
  for(let x of [7,18,34,168,183,197])pine(x,79,21+rnd(37),'#123e50');
  ridge(89,6,'#143b48',4);oval(100,84,41,10,'#1b5651');oval(100,81,32,6,'#51ad4a');oval(100,79,24,4,'#c3e967');
  light(100,56,44,'#e7ff9688');
  line(98,77,98,53,'#164444',5);line(98,75,98,50,'#a5eb60',2);
  for(let d of [-1,1]){let h=d===1?40:50;for(let j=0;j<=25;j++){let v=Math.round(9*Math.sin(j*Math.PI/25));let y=h+16-j*.8;b(100+d*j,y-v,2,v*2+3,'#185444');b(100+d*j,y-v,2,v+1,'#beef4f');b(100+d*j,y+1,2,v,'#4ec558')}}
  for(let j=0;j<14;j++)b(100-j*.49,14+j,j+1,2,white);
  oval(100,28,7,7,white);oval(100,28,5,5,'#28c9e7');b(97,25,2,4,white);star(134,35,white);star(66,48,white)
 }
 if(id===8){
  sky('#191637','#472871','#e66a82','#ffb252');stars(86,52);oval(148,25,14,14,'#ffaf85');oval(143,21,13,13,'#502d76');
  for(let x=0;x<204;x+=9){let y=48+rnd(23);b(x,y,9,40,'#231c45');for(let v=y+3;v<80;v+=5)if(rnd(3))b(x+2,v,3,2,gold)}
  b(0,80,200,16,ink);b(0,80,200,2,'#894261');
  line(121,35,77,5,ink,3);line(121,35,77,5,white);oval(77,5,2,2,cream);
  for(let x of [66,122])b(x,80,13,8,ink);
  b(54,34,92,49,ink);b(57,31,86,53,ink);b(57,35,86,44,'#c14144');b(59,33,82,39,'#ff864f');b(61,34,78,2,cream);
  b(61,40,78,35,'#742c41');b(64,42,35,31,ink);
  for(let y=44;y<72;y+=4)b(65,y,33,2,'#c65e49');
  b(103,43,33,13,gold);b(104,45,31,8,cream);
  for(let x=106;x<135;x+=3)b(x,45,1,x%2?3:5,ink);
  b(125,43,2,13,'#e43d39');light(119,48,24,'#ffbe4366');
  for(let x of [111,129]){oval(x,66,7,7,ink);oval(x,65,5,5,'#f58a45');line(x,65,x+2,61,white,2)}
  for(let d of [-1,1])for(let r of [9,15,21])for(let y=-r*.65;y<=r*.65;y++)b((d<0?45:153)+d*Math.sqrt(r*r-y*y),46+y,2,2,'#ffb682')
 }
 if(id===0){
  sky('#e45353','#ff9549','#ffdd76','#f06c49');
  clouds(10,36,'#ffb052','#ffda79');oval(153,34,21,21,'#fff291');light(153,34,38,'#ffef7b99');
  for(let i=0;i<20;i++)b(rnd(200),30+rnd(20),rnd(23)+2,1,'#ffca5e');
  ridge(55,12,'#db624c');ridge(62,9,'#994156',6);ridge(77,10,'#603054',9);
  for(let x=-4;x<205;x+=6)pine(x,86,10+rnd(24),'#422443');
  for(let x=-6;x<215;x+=37){line(x,82,x+27,97,ink,3);line(x+27,82,x,97,ink,3);b(x,82,5,16,ink)}
  b(0,80,200,5,ink);for(let x=0;x<200;x+=7)b(x,80,4,1,'#ab5553');
  // Evening mail train
  for(let i=0;i<21;i++){let x=132-i*6,y=36-Math.floor(Math.sqrt(i)*7)+rnd(6),r=3+Math.floor(i/2)+rnd(4);
   oval(x,y,r+3,r,'#d77457');oval(x,y-3,r+2,r,'#f79960');oval(x-2,y-5,r+4,r-1,'#ffcf80');oval(x-3,y-7,r+1,r-2,'#fff0b8')}
  for(let i=0;i<13;i++)oval(15+rnd(89),6+rnd(11),7+rnd(6),3+rnd(5),'#ffdd93');for(let i=0;i<55;i++)b(12+rnd(110),9+rnd(21),2,1,'#ffdf8e');
  b(0,46,59,25,ink);b(0,48,54,18,'#923046');b(0,63,54,2,gold);b(0,45,56,2,ink);
  for(let x=0;x<50;x+=13){windowPane(x,51,9,8);gear(x+1,75,4)}
  b(60,35,35,37,ink);b(63,38,29,28,'#d53838');b(64,39,27,2,'#ff7a3c');b(55,31,44,6,ink);b(59,29,36,3,'#61273d');b(60,29,35,1,'#ffba5c');
  windowPane(68,44,15,13);b(70,60,13,3,'#8f2335');b(72,60,9,1,gold);
  b(96,43,48,24,ink);oval(143,55,8,11,ink);b(96,45,46,18,'#73253d');b(96,46,46,11,'#c02c35');b(96,47,46,4,'#fa5532');b(96,47,46,1,gold);
  for(let x of [98,114,134]){b(x,44,5,21,ink);b(x+1,45,2,17,'#c46237');b(x+1,46,2,8,gold)}
  for(let x of [104,121]){oval(x+2,40,4,4,ink);b(x-2,40,9,4,ink);b(x,38,4,2,'#c7723e')}
  b(126,32,12,13,ink);b(123,29,18,7,ink);b(124,30,16,2,'#fd8b3b');b(129,37,3,6,'#753341');
  b(58,65,96,7,ink);b(58,66,96,2,'#f95932');gear(73,71,8);gear(97,71,8);gear(120,71,8);gear(140,74,5);
  line(73,72,120,72,'#d58963',2);line(149,69,161,78,ink,3);b(148,77,16,3,ink);
  oval(149,53,5,5,ink);oval(150,53,3,3,white);light(151,53,12,'#ffcf32dd');
  for(let x of [4,12,188,199])pine(x,98,27+rnd(24),ink);
  for(let i=0;i<32;i++)dot(60+rnd(85),16+rnd(17),cream)
 }
 if(id===1){
  sky('#154353','#3bc6a0','#fcdb68');ridge(67,12,'#318b76',24);
  for(let i=0;i<24;i++){let x=rnd(200),w=rnd(5)+2;b(x,0,w,88,'#206265');line(x,45,x+pick([-22,22]),17,'#206265',3)}
  for(let x of [7,33,169,189]){b(x-8,0,14,85,'#133349');b(x+2,0,4,81,'#24505b');line(x,39,x+pick([-32,32]),5,'#153b4b',7);for(let v=0;v<3;v++)line(x,44,x-19+v*13,83,'#153b4b',5)}
  const leaves=['#10454a','#146052','#26825d','#51ad63'];bush(0,1,200,9,leaves);bush(0,64,200,16,leaves);
  b(0,80,200,16,'#164451');oval(100,83,58,10,'#42845b');oval(103,85,37,7,'#a8af63');
  for(let i=0;i<25;i++)b(73+rnd(56),81+rnd(13),2+rnd(7),1,'#e4bd62');
  // A mushroom with a furnished stem
  b(66,46,68,36,ink);b(69,47,62,32,'#a05b42');b(72,54,56,22,'#df914b');
  for(let x of [70,88,110,127])b(x,52,4,28,'#713b35');
  oval(101,67,10,12,ink);b(91,66,21,15,ink);oval(101,67,7,9,'#ffaf38');b(94,67,15,13,cream);b(100,57,2,23,'#974737');b(93,66,16,2,'#974737');
  windowPane(76,61,8,10);windowPane(116,61,8,10);
  b(116,19,10,20,ink);b(118,18,7,17,'#8b4340');b(115,17,12,4,'#56323d');
  oval(100,48,44,11,ink);oval(100,47,43,9,'#f78543');oval(100,48,36,6,'#ffcf64');
  for(let i=0;i<34;i++){let w=5+Math.round(Math.sqrt(i)*5)+Math.floor(i/3);
   b(100-w,15+i,w*2,3,ink);b(102-w,15+i,w*2-4,1,i<16?'#ff7741':i<27?'#f24a33':'#a92e38');b(102-w,15+i,w/3,1,'#ffab4a')}
  for(let [x,y,r] of [[98,22,6],[83,31,6],[109,34,8],[126,40,4],[72,42,4],[99,45,3]])oval(x,y,r,Math.ceil(r*.68),'#ffe8a0');
  oval(99,39,9,9,ink);oval(99,39,7,7,gold);windowPane(95,35,9,9);
  for(let x of [19,50,146,178]){let y=x===50||x===146?57:31;b(x,0,1,y,ink);b(x-4,y-2,9,12,ink);b(x-2,y,5,8,gold);b(x-1,y+2,3,5,white);light(x,y+4,16,'#ffc441aa')}
  light(101,70,23,'#ffbe3a77');
  for(let x of [0,144]){bush(x,83,58,14,['#0e2e3d','#104149','#185552','#277254']);bush(x,0,53,18,leaves)}
  for(let x of [28,39,149,163,174]){let y=78+rnd(13);b(x,y,3,6,cream);oval(x+1,y,5,3,'#f44d39');b(x,y-2,2,2,white)}
  for(let i=0;i<29;i++){let x=pick([rnd(60),142+rnd(58)]),y=rnd(80)+9;dot(x,y,cream);light(x,y,4,'#fffb61aa')}
 }
 if(id===2){
  sky('#16154a','#5335a1','#d365ce','#ffac83');stars(120,70);
  function ring(side){for(let i=0;i<400;i++){let t=i/399*Math.PI+side*Math.PI;
   for(let j=0;j<6;j++){let a=Math.cos(t)*(60+j),v=Math.sin(t)*(9+j);b(88+a,39+v-a*.29,2,2,[cream,'#ffad86','#eb72ab','#ad4fa4','#ffffff00','#ffc583'][j])}}}
  ring(1);light(88,39,49,'#f676ee88');oval(88,39,33,33,'#ffc18b');
  let colors=['#ffba84','#ff956f','#ff885f','#ff6981','#f95080','#d8388e','#9d2f95','#6d288e'];
  for(let y=-32;y<=32;y++)for(let x=-32;x<=32;x++)if(x*x+y*y<1058){
   let f=y+x*.27-Math.sin(x*.16+y*.06)*1.6;dot(88+x,39+y,colors[Math.min(7,Math.max(0,Math.floor((f+32)/9)+(Math.abs(f%13)<2?-1:0)+(y-x>27?1:0)))])}
  ring(0);oval(167,17,8,8,'#ad61e1');oval(169,15,6,6,'#fface5');line(154,21,178,13,cream);
  ridge(82,9,'#672986');ridge(91,11,'#26154f');
  for(let i=0;i<140;i++)b(rnd(200),87+rnd(9),1+rnd(5),1,pick(['#462071','#a84fa7','#190f34']));
  // Tiny gardener with a mirrored visor
  b(136,60,23,22,ink);b(138,62,19,15,'#908bdd');b(134,65,9,17,ink);
  for(let x of [133,146]){b(x,76,11,11,ink);b(x+2,76,7,8,'#dfd5ff');b(x,83,9,2,'#8581cb')}
  b(132,59,22,19,ink);b(134,60,18,16,white);b(135,73,17,3,'#a499e5');b(139,66,8,5,ink);b(141,67,3,2,'#ff6379');
  oval(142,51,17,14,ink);oval(142,51,15,12,'#a099f3');oval(140,49,13,11,white);oval(138,51,13,9,ink);oval(138,51,10,7,'#2c245e');oval(136,48,8,4,'#486ed5');b(131,46,5,2,white);b(138,48,2,2,white);b(151,48,6,7,'#c8b5ff');
  line(125,68,132,69,ink,5);b(124,68,8,3,white);b(121,65,2,19,'#55ce88');
  leaf(116,64,6,3,'#12978c','#71ed80',cream);leaf(125,61,4,4,'#12978c','#96ff75',cream);
  for(let x of [16,45,63,188]){let y=69+rnd(18);b(x,y,2,20,'#6a49bc');oval(x,y,4,4,'#ff7289');b(x-2,y-2,3,2,cream);leaf(x+4,y+7,4,2,'#0f7c90','#48e1be',white)}
 }
 if(id===3){
  sky('#11123f','#1d4583','#4ca5c0','#f1aa9d');stars(99,57);oval(44,25,14,14,'#ffecac');oval(50,21,13,13,'#1a3066');
  for(let i=0;i<25;i++)b(rnd(200),43+rnd(18),rnd(23),2,'#669cc4');
  ridge(67,6,'#344573');b(0,65,200,31,'#1162a0');
  for(let i=0;i<510;i++){let x=rnd(200),y=65+rnd(32);b(x,y,2+rnd(10),1,Math.abs(x-43)<rnd(19)?pick([cream,'#83eaea']):pick(['#133c82','#349ecc','#102f63','#2874ab']))}
  for(let y=0;y<37;y++)b(0,18+y,129,1,'rgba(255,237,141,'+(0.06+Math.sin(y/37*3.14)*.26)+')');
  for(let x=0;x<131;x++){let h=18-Math.floor(x*.126);b(x,17,1,19-h,'#17326b');b(x,37+h,1,18-h,'#3875a3')}
  for(let i=0;i<34;i++){let x=80+rnd(101),y=Math.round(73+Math.abs(131-x)*.4)+rnd(7);oval(x,y,12,9,'#1e1d48');b(x-5,y-9,10,2,'#4660a0')}
  for(let i=0;i<43;i++){let w=8+Math.floor(i/9);b(131-w,36+i,w*2+1,1,ink);b(133-w,36+i,w*2-3,1,i%22<11?'#fff1ba':'#fb534e');b(134,36+i,w-4,1,i%22<11?'#b4aac7':'#a7284e');}
  for(let y of [43,57,69]){b(128,y,5,7,ink);b(129,y+1,2,4,gold)}
  b(117,34,29,4,ink);b(121,20,21,15,ink);b(123,22,17,11,gold);b(124,24,15,7,cream);b(130,21,2,13,ink);tri(131,11,15,11,ink);tri(131,13,11,7,'#e34244');b(130,6,2,7,ink);star(131,6,gold,1);light(125,28,21,'#ffdd6977');
  b(149,65,21,17,ink);tri(159,55,15,12,ink);tri(159,57,11,9,'#db3d42');windowPane(155,69,8,7);
  b(71,68,2,6,ink);b(61,74,21,2,ink);b(64,76,15,2,ink);tri(68,61,4,11,cream);
  for(let i=0;i<25;i++){let x=rnd(200),y=90+rnd(7);oval(x,y,9,3,'#0c214a');b(x-4,y-3,9,1,'#48b3c4')}
 }
 if(id===4){
  sky('#ff9929','#ffda5c','#fff3ac');clouds(9,39,'#ffdf70','#fff2af');
  for(let x=0;x<201;x+=27)for(let y=-16;y<82;y+=30){let m=y+(x/27%2)*15;if(rnd(4)===0)continue;
   for(let i=0;i<6;i++){let p=j=>[x+Math.round(Math.sin((j+.5)*1.047)*16),m+Math.round(Math.cos((j+.5)*1.047)*16)];line(...p(i),...p(i+1),'#fff5ad88',2)}}
  ridge(75,11,'#e6aa38');ridge(84,13,'#9aaa3f');bush(0,89,200,11,['#506633','#677f38','#adb739']);
  function flower(x,y,r,k){b(x,y,3,28,'#578039');for(let i=0;i<7;i++)oval(x+Math.round(Math.sin(i*.898)*r),y+Math.round(Math.cos(i*.898)*r),r-1,r-1,k);oval(x,y,r,r,'#d97520');oval(x,y-1,r-1,r-1,gold)}
  for(let x=0;x<200;x+=12)flower(x,80+rnd(14),2+rnd(3),pick([white,'#ff8c4c',cream]));
  flower(25,77,10,white);flower(165,79,9,'#ff7755');flower(190,90,12,white);flower(48,91,9,'#ff9448');
  let y=49+phase;
  for(let [x,dy,w,h] of [[89,-23,11,16],[111,-23,10,14]]){oval(x,y+dy,w+2,h+2,ink);oval(x,y+dy,w,h,'#91dae4');oval(x,y+dy-3,w-2,h-4,white)}
  line(62,y,78,y-5,ink,4);line(62,y,78,y+3,ink,4);for(let x of [88,101,115])oval(x,y+20,4,6,ink);
  oval(102,y,32,23,ink);oval(102,y,29,20,'#ffb323');oval(102,y-3,28,17,'#ffdc38');
  for(let i=-20;i<=20;i++){let w=Math.floor(Math.sqrt(415-i*i)*1.39);for(let x=-w;x<=w;x++)if((x+Math.floor(i*i/60)+44)%16<8&&x<2)b(x+102,y+i,1,1,'#422134')}
  oval(118,y,20,20,ink);oval(118,y,18,18,'#ffae22');oval(118,y-3,17,15,'#ffe14a');
  for(let x of [114,129]){oval(x,y,2,4,ink);dot(x,y-2,white);b(x-3,y+5,6,3,'#ff8551');line(x-2,y-17,x+(x<120?-5:4),y-25,ink,2);oval(x+(x<120?-5:4),y-25,2,2,ink)}
  b(120,y+5,4,1,ink);dot(119,y+4,ink);dot(124,y+4,ink);b(108,y-13,7,2,cream);
  for(let x of [34,54,147,171])star(x,19+rnd(35),white,3)
 }
 if(id===5){
  sky('#7753b9','#fc99ac','#ffd1a7');clouds(14,66,'#f593ab','#ffd3ac');ridge(76,10,'#be68a2');ridge(83,8,'#824997');
  for(let x of [8,24,38,54,139,152,170,189]){let y=35+rnd(36);b(x-6,y,13,70,'#603687');b(x-5,y,6,70,'#aa68a5');tri(x,y-19,10,21,'#562e83');b(x,y-25,1,10,ink);b(x+1,y-25,9,3,'#ffe2ae');for(let i=0;i<3;i++)b(x-3,y+6+i*10,2,4,gold)}
  for(let i=0;i<15;i++)star(rnd(200),5+rnd(40),cream,1);
  for(let x=-4;x<201;x+=19){b(x,83,15,10,ink);b(x+1,84,13,8,'#ab69a0');b(x+1,84,13,2,'#ffbc98')}
  b(0,91,200,6,ink);b(0,92,200,3,'#ab69a0');
  // A dragon courier
  let dark='#14304b',green='#37bf92',mint='#83fabe',shade='#18848a';
  for(let i=0;i<30;i++){let x=115+i,y=79+Math.floor(Math.sin(i/8)*6)-Math.floor(i*.4);oval(x,y,6,6,dark);oval(x,y,4,4,green)}
  for(let x of [63,131]){let d=x<100?1:-1;for(let i=0;i<27;i++){let h=10+Math.round(13*Math.abs(Math.sin(i/5)));b(x+i*d,38+i,1,h+3,dark);b(x+i*d,42+i,1,h-3,'#eb7550');b(x+i*d,40+i,1,4,mint)}}
  oval(101,71,22,21,dark);oval(101,71,20,19,green);oval(100,74,14,16,cream);
  for(let x of [81,119]){oval(x,87,10,6,dark);oval(x,86,8,5,green);b(x-4,88,2,3,cream);b(x+1,88,2,3,cream)}
  for(let x of [82,116]){let d=x<100?1:-1;for(let i=0;i<19;i++){b(x+d*Math.floor(i/3)-Math.floor(i/3),11+i,3+2*Math.floor(i/3),1,dark);if(i>3)b(x+d*Math.floor(i/3)-Math.floor(i/3)+2,11+i,2*Math.floor(i/3)-1,1,gold)}
   line(x,39,x-d*13,29,dark,7);line(x,39,x-d*12,30,mint,4)}
  for(let x of [93,100,107]){tri(x,12+Math.abs(100-x),7,15,dark);tri(x,16+Math.abs(100-x),5,12,'#fd7a49')}
  oval(100,42,25,23,dark);oval(100,42,23,21,shade);oval(100,39,22,18,green);oval(100,33,18,11,mint);oval(100,37,19,11,green);
  for(let x of [86,111]){oval(x,40,5,7,dark);oval(x+1,38,2,2,white);b(x-4,48,8,3,'#fa8277')}
  oval(98,53,15,9,dark);oval(98,52,14,8,mint);b(91,49,3,3,dark);b(102,49,3,3,dark);b(94,56,8,1,dark);
  letter(90,65);for(let x of [87,112]){oval(x,70,5,5,dark);oval(x,69,4,4,green)}
  for(let x of [36,169]){let y=x===36?28:14;letter(x,y);b(x-8,y+5,5,1,white);b(x-13,y+8,10,1,white)}
 }
}


// 24 px speaking portraits, indexed by visitor so return visits keep the same face.
function portrait(el,name){
 const c=el.getContext('2d');
 const h=[...name].reduce((n,ch)=>(n*23+ch.charCodeAt(0))%104729,1);
 const ink='#24192e',white='#fff3bc',hair=['#522944','#ef8047','#472938','#9760b9','#8e504d','#518d85'][h%6];
 const tone=['#e99b62','#965044','#ffd094','#c47a46','#f1ad73'][h%5];
 const hat=['#d63f60','#45829c','#578948','#795aaf','#ca6845'][h%5];
 function b(x,y,w,a,k){c.fillStyle=k;c.fillRect(x,y,w,a)}
 function disc(x,y,r,k){for(let i=-r;i<=r;i++){let w=Math.round(Math.sqrt(r*r-i*i));b(x-w,y+i,w*2+1,1,k)}}
 b(0,0,24,24,'#171429');disc(12,14,11,'#3c355a');
 const animal=/mole|ogre|newt|seal|pup|Cricket|moth|ghost|parcel|giant/i.test(name);
 let skin=animal?(/mole/i.test(name)?'#ac6950':/seal|ghost|moth/i.test(name)?'#d1e3fa':'#7fc98a'):tone;
 if(/Clover|cook|baker/i.test(name))skin='#ffca86';
 disc(12,24,9,ink);disc(12,24,8,hat);disc(12,12,9,ink);disc(12,12,8,animal?skin:hair);
 b(5,11,14,6,skin);b(7,17,10,2,skin);b(9,19,6,1,skin);
 for(let x of [8,15]){b(x,12,2,3,ink);b(x,12,1,1,white);b(x-1,15,3,1,'#e78072')}
 b(11,17,3,1,ink);
 if(animal){
  if(/mole|seal/i.test(name)){disc(12,16,2,white);b(11,15,3,2,ink);b(12,16,1,2,ink)}
  if(/ogre|giant/i.test(name)){b(2,11,3,3,skin);b(19,11,3,3,skin);b(9,16,1,3,white);b(15,16,1,3,white)}
  if(/mole/i.test(name)){b(5,5,14,5,hat);b(3,8,18,2,'#c85238');disc(12,7,3,ink);disc(12,7,2,white)}
  if(/moth|newt|Cricket/i.test(name))for(let x of [7,16]){b(x,2,1,6,skin);disc(x,3,2,white)}
  if(/ghost/i.test(name)){b(10,16,4,3,ink);b(7,4,9,3,'#ce7642');b(5,5,13,3,'#ffbb76')}
 }else if(/Plum|mayor|queen|master|inspector/i.test(name)){
  b(5,6,15,4,'#ee9d45');for(let x of [5,11,17])b(x,3,3,5,'#ffda61');b(11,6,3,3,'#f85178')
 }else if(/knight|diver/i.test(name)){
  disc(12,11,9,'#9396b2');b(8,3,8,2,white);b(4,10,17,6,ink);for(let x=6;x<20;x+=3)b(x,10,1,6,'#9297b7')
 }else if(/cook|baker/i.test(name)){
  for(let x of [7,12,17])disc(x,5,4,white);b(5,7,15,3,'#ffe6b6')
 }else if(/witch/i.test(name)){
  for(let y=0;y<9;y++)b(12-y,y,2*y+2,1,'#863f9f');b(1,8,22,3,'#472b68');b(11,7,3,3,white)
 }else{
  b(5,6,15,4,hat);b(8,4,9,2,hat);b(3,9,18,2,ink);b(11,6,3,3,white);
  if(h%3===0){b(6,17,4,3,hair);b(15,17,4,3,hair);b(8,19,9,3,hair)}
 }
}

// Browser interface, local saves and sound
const $=q=>document.querySelector(q);
const main=$('main'), box=$('dialog');
const icons={
 heart:'M2 4h6v2h4V4h6v2h2v7h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V6h2Z',
 muted:'M0 8h4V6h2V4h2V2h3v18H8v-2H6v-2H4v-2H0ZM14 7h2v2h2V7h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2Z',
 sound:'M0 8h4V6h2V4h2V2h3v18H8v-2H6v-2H4v-2H0ZM13 7h2v8h-2ZM16 4h2v3h2v8h-2v3h-2v-3h2V7h-2Z',
 grid:'M1 2h8v8H1ZM12 2h8v8h-8ZM1 13h8v8H1ZM12 13h8v8h-8Z',
 up:'M0 15h5v5H0ZM8 10h5v10H8ZM16 4h5v16h-5Z',
 fork:'M2 2h11v2h3v2h2v2h-2v2H2ZM8 0h3v22H8ZM5 12h15v7H5v-2H2v-3h3Z',
 cup:'M4 1h13v2h4v7h-2v2h-4v2h-3v3h4v3H5v-3h4v-3H6v-2H2v-2H0V3h4ZM2 5v4h2V5Zm15 0v4h2V5Z',
 play:'M4 2h3v2h3v2h3v2h3v2h3v3h-3v2h-3v2h-3v2H7v2H4Z',
 save:'M1 1h16v2h2v2h2v16H1ZM5 3v6h11V3h-2v4h-3V3ZM5 13v6h12v-6Z',
 back:'M8 2h4v3h-2v2H8v2h13v4H8v2h2v2h2v3H8v-2H6v-2H4v-2H2v-2H0v-2h2V8h2V6h2V4h2Z',
 reset:'M5 1h12v2h2v2h2v11h-2v2h-2v2H5v-2H3v-2H1v-5h3v4h2v2h10v-2h2V6h-2V4H7v2h3v3H1V0h3v3h1Z'
};
function icon(n){return `<svg viewBox="0 0 21 22" aria-hidden="true"><path fill-rule="evenodd" d="${icons[n]}"/></svg>`}
let active=null,category=0,session={},cleared=[],persistent=true,sound=false,ac;
const key='pocket-arcade-v1.';
try{sound=localStorage.getItem(key+'sound')==='true';
 for(let i=0;i<6;i++){cleared[i]=localStorage.getItem(key+'clear'+i)==='1';
 let s=JSON.parse(localStorage.getItem(key+i));
 if(!s||s.id!==i||!Number.isFinite(s.step)||s.step<0||s.step>target(s)||!Number.isFinite(s.last))continue;
 if(i%2){
  if(!Array.isArray(s.history)||s.history.length>12)continue;
  const restored=fresh(i);
  for(const choice of s.history){restored.response='';decide(restored,choice)}
  if(!s.response)restored.response='';
  session[i]=restored;
 }else if(Array.isArray(s.levels)&&s.levels.length===3&&s.levels.every(x=>Number.isInteger(x)&&x>=0&&x<=9)
 &&[s.stock,s.bank,s.cycle].every(x=>Number.isFinite(x)&&x>=0)&&[0,1].includes(s.mode)&&[0,1].includes(s.done))session[i]=s}
}catch{persistent=false}
function write(name,value){try{localStorage.setItem(key+name,value)}catch{persistent=false}}
function save(){
 if(!active)return;
 write(active.id,JSON.stringify(active));
 if(active.done===1){cleared[active.id]=true;write('clear'+active.id,'1')}
}
function status(){
 $('#saved').innerHTML=icon('save')+(persistent?'Saves on this device':'Session only · storage unavailable');
}
function beep(notes=[440],duration=.08){
 if(!sound||!window.AudioContext)return;
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
 notes.forEach((hz,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*duration;
 o.type='square';o.frequency.value=hz;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+duration)})}catch{}
}
function audioButton(){
 const b=$('.mute');b.innerHTML=icon(sound?'sound':'muted');b.setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');b.title=b.ariaLabel
}
$('.mute').onclick=()=>{sound=!sound;write('sound',String(sound));audioButton();beep([440,659])};
$('.donate').innerHTML=icon('heart')+'Donate';
audioButton();
function art(i){return `<div class="art"><canvas data-art="${i}" width="200" height="96" aria-hidden="true"></canvas>${Array.from({length:10},(_,j)=>`<i class="dust" style="left:${(9+j*37)%100}%;top:${25+j*7}%;width:${j%3+1}px;height:${j%3+1}px;animation-delay:-${j*.68}s"></i>`).join('')}</div>`}
function paint(){document.querySelectorAll('canvas[data-art]').forEach(el=>scene(el,+el.dataset.art))}
const library=games.concat([
 ['Last Departure','Fuse railcars and collect impossible fares.','#ffaf75'],
 ['Rain Account','Grow a forest that makes its own rain.','#75e7ca'],
 ['Dead Air Office','Guide stranded callers through a flood.','#ff94b6']
]);
const tag=i=>`<span class="tag">${icon(i<6&&i%2?'fork':'up')}${i>=6?'Text · Incremental':i%2?'Choices':'Incremental'}</span>`;
const textHome='https://poweruserarcade.github.io/';
const sharedSaves=['poweruserarcade.github.io','localhost','127.0.0.1',''].includes(location.hostname);
function readTextSaves(){
 if(!sharedSaves)return;
 try{
  for(let i=6;i<library.length;i++){
   const k='poweruser.text.'+slug(i)+'.v1';
   cleared[i]=localStorage.getItem(k+'.complete')==='1';
   const data=JSON.parse(localStorage.getItem(k));
   session[i]=data?{done:data.ending?1:0}:null;
  }
 }catch{persistent=false}
}
function backpackCard(){
 let progress;
 try{
  const s=JSON.parse(localStorage.getItem('magic-backpack-dungeon-v6'));
  cleared[9]=s?.phase==='won'||localStorage.getItem(key+'clear9')==='1';
  if(s)progress=cleared[9]?'Cleared':'Resume'
 }catch{persistent=false}
 return `<a class="card backpack" href="./magic-backpack-assistant/" style="--tone:#ffcb79">
 <div class="art"><img src="./magic-backpack-assistant/camp.png" alt="" width="480" height="270"></div>
 ${progress?'<span class="badge">'+progress+'</span>':''}
 <div class="body"><div class="cardfoot"><div><span class="tag">${icon('grid')}Dungeon crawler</span><strong>Magic Backpack Assistant</strong></div><span class="play">${icon('play')}</span></div>
 <p>You pack. Pip explores. Fit enchanted bags together and fuse loot to help Pip survive 12 rooms.</p></div></a>`
}
function frogCard(){
 let progress;
 try{
  const state=JSON.parse(localStorage.getItem('pocket.frog-god.v1'));
  cleared[10]=!!state?.sun||localStorage.getItem(key+'clear10')==='1';
  if(state)progress=cleared[10]?'Cleared':'Resume'
 }catch{persistent=false}
 return `<a class="card frog" href="./frog-god/" style="--tone:#c5ed75">
 <div class="art"><img src="./frog-god/pond.png" alt="" width="384" height="216"></div>
 ${progress?'<span class="badge">'+progress+'</span>':''}
 <div class="body"><div class="cardfoot"><div><span class="tag">${icon('up')}Incremental</span><strong>Frog God</strong></div><span class="play">${icon('play')}</span></div>
 <p>Eat flies. Inspire an ant religion. Get big enough to swallow the sun.</p></div></a>`
}
function gallery(){
 readTextSaves();
 const pages=['All games','Incremental','Choices'];
 const featured=backpackCard(),frog=frogCard();
 document.title='Pocket Arcade by PowerUser';
 main.innerHTML=`<div class="bar"><div class="tabs" role="group" aria-label="Filter games">${pages.map((x,i)=>`<button data-do="filter" data-i="${i}" aria-pressed="${category===i}">${icon(['grid','up','fork'][i])}${x}</button>`).join('')}</div><div class="counter">${icon('cup')}${sharedSaves?cleared.filter(Boolean).length+' / 11 cleared':'11 games'}</div></div>
 <section class="grid" aria-label="Games">${category?'':featured}${category===2?'':frog}${library.map(([title,desc,color],i)=>{
  if(category&&category!==(i>=6?1:1+i%2))return '';
  const s=session[i];
  return `<a class="card" style="--tone:${color}" href="${i>=6?textHome+slug(i)+'/':'#'+slug(i)}">
   ${art(i)}${s?`<span class="badge">${cleared[i]?icon('cup'):''}${s.done===1?'Cleared':s.done?'Try again':'Resume'}</span>`:''}
   <div class="body"><div class="cardfoot"><div>${tag(i)}<strong>${title}</strong></div><span class="play">${icon('play')}</span></div><p>${desc}</p></div>
  </a>`
 }).join('')}</section>`;paint();status()
}
function slug(id){return library[id][0].toLowerCase().replaceAll(' ','-')}
function route(){
 if(box.open)box.close();
 if(active)save();
 active=null;
 const id=games.findIndex((g,i)=>slug(i)===location.hash.slice(1));
 if(id===-1){gallery();if(location.hash==='#support')support()}else{
 active=session[id]??=fresh(id);advance(active,Date.now());save();game();beep([392,523])}
 window.scrollTo(0,0)
}
function game(){
 const s=active,i=s.id,[title,desc,color,guide]=games[i],n=Math.min(3,stage(s)),story=i%2;
 document.title=title+' · Pocket Arcade';
 main.innerHTML=`<nav><a class="plain" href="#">${icon('back')} All games</a><button class="plain" data-do="restart">${icon('reset')} Restart</button></nav>
 <section class="game" style="--tone:${color}"><article class="plate">${art(i)}<div class="inside">${tag(i)}<h1>${title}</h1><p>${guide}</p>
 ${story?'':`<div class="tag section">${n+1} / 4 &nbsp; ${routes[i][1][n]}</div><p class="note">${s.done?'All four milestones reached.':routes[i][2][n]}</p>`}
 </div></article>
 <article class="plate inside"><div class="spread"><strong>${goals[i]}</strong><span class="bigNum"></span></div><div class="track"><div></div></div><div id="panel"></div></article></section>`;
 paint();status();progress();
 if(story)visitor();
 else if(s.done)result();
 else factoryPanel()
}
function progress(){
 const s=active,i=s.id;
 $('.bigNum').textContent=`${num(s.step)} / ${num(target(s))}${i===0?' km':''}`;
 $('.track div').style.width=100*s.step/target(s)+'%';
}
function result(){
 const s=active,[title,desc]=ending(s);
 $('#panel').innerHTML=`<div class="end" aria-live="polite"><div class="tag section">${s.done===1?icon('cup')+' Game cleared':'Journey ended'}</div>
 <h2>${title}</h2><p>${desc}</p><a href="#${slug((s.id+1)%6)}" class="btn">${icon('play')} Play ${games[(s.id+1)%6][0]}</a><button class="plain" data-do="again">Play again</button><button class="plain" data-do="support">${icon('heart')} Donate to the arcade</button></div>`
}
function effects(a){return `<span class="effects">${a.map((v,i)=>v?`<span class="${v>0?'gain':'loss'}">${v>0?'+':''}${v} ${stats[active.id][i]}</span>`:'').join('')}</span>`}
function visitor(){
 const s=active,i=s.id,r=s.response;
 progress();
 if(!r&&s.done)return result();
 const turn=Math.min(12,s.step+(r?0:1));
 let content;
 if(r){
  content=`<div class="tag">${r.answer}</div><div class="speaker"><canvas width="24" height="24" aria-hidden="true"></canvas><h2>${r.name}</h2></div><p>${r.reply}</p>${effects(r.changes)}${r.night?`<p class="note">${({1:'Supper and room fees',3:'Lamp and supply boat',5:'Flight and wages'})[i]}</p>${effects([-2,2,0])}`:''}<button data-do="next" class="btn">${s.done?'See ending':'Continue'} ${icon('play')}</button>`
 }else{
  const [name,question,...choices]=meet(s);
  content=`<div class="tag">${({1:'Night',3:'Tide',5:'Route'})[i]} ${Math.ceil(turn/3)} of 4</div><div class="speaker"><canvas width="24" height="24" aria-hidden="true"></canvas><h2>${name}</h2></div><p>${question}</p>
  ${turn%3===0?`<small>After this turn</small>${effects([-2,2,0])}`:''}
  ${choices.map(([label,a],index)=>`<button class="action choice" data-do="choose" data-i="${index}">${label}${effects(a)}</button>`).join('')}`
 }
 $('#panel').innerHTML=`<div class="readings three">${s.stats.map((v,j)=>`<div>${stats[i][j]}<b class="${v<3?'low':''}">${v}</b></div>`).join('')}</div><div class="story" aria-live="polite">${content}</div>`;
 portrait($(".speaker canvas"),r?r.name:meet(s)[0]);
}
function factoryPanel(){
 const s=active,f=factory(s);
 $('#panel').innerHTML=`<div class="readings">${f.readout.map(([label])=>`<div>${label}<b></b></div>`).join('')}</div>
 <button class="action" data-do="act"></button>
 ${s.id===0?`<button class="plain" data-do="brake">${s.brake?'Release brake':'Apply brake'}</button>`:''}
 ${stage(s)?`<div class="modes">${f.modes.map((m,i)=>`<button aria-pressed="${i===s.mode}" data-do="mode" data-i="${i}">${m}</button>`).join('')}</div><p class="note">${f.help}</p>`:''}
 <div class="spread section"><span class="tag">Upgrades</span><span id="next"></span></div>
 ${gearData(s).map(({label,hint,cost,max},i)=>`<button class="upgrade" data-do="buy" data-i="${i}"><span><strong>${label} · ${s.levels[i]}</strong><small>${hint}</small></span><b>${max===s.levels[i]?'Max':num(cost)+' '+f.money}</b></button>`).join('')}`;
 refresh()
}
function refresh(){
 const s=active,f=factory(s);
 progress();
 document.querySelectorAll('.readings b').forEach((el,i)=>{el.textContent=f.readout[i][1]});
 $('.action').innerHTML=f.main+' <small>'+(s.id===2?(s.stock?'+'+s.stock+' fruit':'+1s'):'+'+f.tap+' '+f.unit)+'</small>';
 $('#next').textContent='Next at '+num(routes[s.id][0][stage(s)]);
 const items=gearData(s);document.querySelectorAll('.upgrade').forEach((btn,i)=>btn.disabled=budget(s)<items[i].cost||s.levels[i]===items[i].max);
}
function dialog(title,body,extra='',close='Back to game'){
 box.innerHTML=`<h2 id="dialog-title">${title}</h2><p>${body}</p>${extra}<button class="plain" data-do="close">${close}</button>`;
 box.showModal()
}
function support(){
 const url=supportURL;
 dialog('Support Pocket Arcade',url?'All eleven games are free. Choose a one-time tip of $3, $5 or $10 USD on PayPal. PayPal may ask for a shipping address even though nothing will be shipped.':'Thank you for playing! Donations are not open yet. All eleven games are free.',
 url?`<a class="btn" href="${url}" target="_blank" rel="noopener noreferrer">${icon('heart')} Continue to PayPal</a>`:'',active?'Back to game':'Back to arcade')
}
function restart(){
 if(box.open)box.close();
 const id=active.id;active=session[id]=fresh(id);save();game();window.scrollTo(0,0)
}
function update(before){
 if(stage(active)!==before||active.done){
  game();beep(active.done?[392,523,659,784]:[523,659,784],.11);
 }else refresh()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const action=b.dataset.do,i=Number(b.dataset.i),s=active;beep([330+Math.random()*55],.05);
 if(action==='filter'){category=i;gallery();$('.tabs button[aria-pressed=true]').focus({preventScroll:true});return}
 if(action==='support')return support();
 if(action==='close')return box.close();
 if(!s)return;
 if(action==='restart')return dialog('Restart this game?','Your current run will be lost. Cleared games and other saves stay on this device.','<button class="btn" data-do="again">Restart</button>','Cancel');
 if(action==='again')return restart();
 if(s.id%2){
  if(action==='choose')decide(s,i);
  if(action==='next')s.response='';
  visitor();save();if(s.done&&!s.response)beep(s.done===1?[392,523,659,784]:[330,247,196],.12);return;
 }
 const before=stage(s);
 advance(s,Date.now());
 if(s.done){update(before);save();return}
 if(action==='act'){
  const g=factory(s);const gain=s.id===2?(s.stock?'+'+s.stock+' fruit':'+1s'):'+'+g.tap+' '+g.unit;
  act(s);
  const rect=b.getBoundingClientRect(),bubble=document.createElement('b');
  bubble.className='pop';bubble.textContent=gain;bubble.style.left=(rect.left+rect.width*.65)+'px';bubble.style.top=rect.top+'px';
  document.body.append(bubble);setTimeout(()=>bubble.remove(),590)
 }
 if(action==='buy'){buy(s,i);beep([523,784]);}
 if(action==='brake')s.brake=!s.brake;
 if(action==='mode')changeMode(s,i);
 if(action!=='act'&&!s.done)factoryPanel();
 update(before);save()
});
let lastSave=0;
setInterval(()=>{
 if(!active||active.done||active.id%2||document.hidden)return;
 const before=stage(active),now=Date.now();advance(active,now);update(before);
 if(now-lastSave>=2000||active.done){lastSave=now;save()}
},200);
window.addEventListener('pagehide',save);
box.addEventListener('close',()=>{
 if(!box.open&&location.hash==='#support')history.replaceState(null,'',location.pathname+location.search)
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!active)gallery()});
window.addEventListener('storage',e=>{if(!active&&e.key?.startsWith('poweruser.text.')&&e.key.endsWith('.complete'))gallery()});
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
for(let j=0;j<155;j++){let el=document.createElement('i');if(j%10===0)el.className='big';let size=1+j%2;el.style.cssText=`top:${Math.random()*99}%;left:${Math.random()*99}%;width:${size}px;height:${size}px;opacity:${.13+Math.random()*.37}`;$('.stars').append(el)}
route();
