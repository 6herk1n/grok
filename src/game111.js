/* ================= Build FI (2026-12-14, Claude): AO quest lines, part 3: the Hollow Legion, the Arid Rift and the Dreadloch camps =================
   AO's Alien Invasion quests become Hollow Legion quests (Kyr'Ozch = the Legion; alien playfields = Legion breachships, game46/game52;
   city raids = invasions): Uncle Bazzit's analyzer, basic fashion, sectors 10 / 7 / 13 / 28 / 35 / 42, and every alien daily mission.
   Legacy of the Xan's Arid Rift becomes a breachship chain at Rimgate; Lost Eden's Dreadloch camps are five faction camps per side near
   Rimgate (Victory Points and writs, like AO's 500 VP + 50 token merit). Quest-only rewards are QI items (game108). */
Object.assign(QI,{
  analyzer:['Legion Structural Analyzer','util1',4,['fab','ia','int']],
  bfPad:['Anti-Perspiring Padding','larm',2,['sta','hp']],bfTips:['Cybernetic Fingertips','hands',2,['agi','fab']],bfSoles:['Multi-Grip Soles','feet',2,['run','agi']],
  bfVest:['Thermostatic Vest','armor',3,['sta','hp','dr']],bfHair:['Hair-Care Contraption','head',2,['psy','sen']],bfAnti:['Antiseptic Protector','legs',2,['sta','treat']],
  datacore:['Decrypted Legion Data Core','hud2',5,['int','power','crit','en']],xanear:['Ear of the Xan','hud1',5,['sen','int','crit','power']],
  shifter:['Transmographic Shifter','util2',4,['run','evade','int']],rufus:["Rufus' Signal Beacon",'util3',4,['sen','en','hp']]});
[ ['rg_andrine','rimgate',40,'soc','Andrine Richard','Field medic, the arid rift'],['rg_julia','rimgate',290,'ind','Julia DeSilva','Has been everywhere'] ].forEach(([id,hub,a,c,name,role])=>aoGiverW({id,hub,a,c,name,role,d:3}));
const LG=['legiontrooper','legiondrone'];
const BC=['breachcommander_breach1','breachcommander_breach2','breachcommander_breach3'],HC=['hivecore_breach1','hivecore_breach2','hivecore_breach3'];
aoqAdd([
 // ===== Uncle Bazzit (the structural analyzer) =====
 AQ('baz1','rt_bazzit','An Unknown Device',121,'"Look at this. Looks like something that could modify its head, eh? Show it to Divenchy, he knows people."',[Tk('rt_divenchy','"Bazzit\'s toy? Take it to Sirocco. And write down the frequency he wants."'),Tk('wc_sirocco','"Tune it to the Legion\'s band. First, tag their officer for me."'),Hu('Legion Officer','legiontrooper',hubAt('whitecrown',110,140)),Tk('wc_sirocco','"Frequency set. Back to the old man."')],{x:0.6,c:2}),
 AQ('baz2','rt_bazzit','The Analyzer',123,'"Now it needs to taste Legion flesh. Three bio samples, then a breachship core."',[Lt(LG,'Legion bio sample',3,0.4),Sl(HC,1,'a Hive Core'),Tk('rt_bazzit','"There. It analyzes. Don\'t lose it."')],{x:0.8,c:2.4,qi:'analyzer'},{after:'ao_baz1'}),
 // ===== basic fashion (Master Divenchy) =====
 AQ('bf1','rt_divenchy','Basic Fashion: Padding',20,'"Light bio mesh comes off the Legion. Bring two pieces."',[Lt(LG,'Light bio mesh',2,0.4)],{x:0.3,c:1.4,qi:'bfPad'}),
 AQ('bf2','rt_divenchy','Basic Fashion: Fingertips',22,'"Heavy mesh this time, and a sensitive touch: Frostward Sentinels have it."',[Lt(LG,'Heavy bio mesh',2,0.4),Lt('sentinel','Sensor filament',1,0.4)],{x:0.35,c:1.5,qi:'bfTips'},{after:'ao_bf1'}),
 AQ('bf3','rt_divenchy','Basic Fashion: Soles',24,'"Multi-grip soles need burrower hide."',[Lt(LG,'Light bio mesh',2,0.4),Lt('burrower','Burrower hide',2,0.4)],{x:0.35,c:1.5,qi:'bfSoles'},{after:'ao_bf2'}),
 AQ('bf4','rt_divenchy','Basic Fashion: the Vest',28,'"A thermostatic vest. The heat-pattern analyzer is in a breachship."',[Lt(LG,'Heavy bio mesh',3,0.4),Sl(BC,1,'a Breach Commander (the analyzer)')],{x:0.5,c:1.8,qi:'bfVest'},{after:'ao_bf3'}),
 AQ('bf5','rt_divenchy','Basic Fashion: Hair Care',30,'"Don\'t laugh. Mesh and a Fen Witch\'s hair."',[Lt(LG,'Heavy bio mesh',2,0.4),Lt('fenwitch','Witch hair',1,0.4)],{x:0.4,c:1.6,qi:'bfHair'},{after:'ao_bf4'}),
 AQ('bf6','rt_divenchy','Basic Fashion: Antiseptic Protector',32,'"Last piece. Mesh and spores from the fen."',[Lt(LG,'Heavy bio mesh',2,0.4),Lt('sporecaller','Antiseptic spores',2,0.4)],{x:0.4,c:1.6,qi:'bfAnti'},{after:'ao_bf5'}),
 // ===== sector 10 (breachship, Lv 100-150) =====
 AQ('s10a','eb_unicorn','Sector 10: Medics',100,'"Five of their medics. They keep the rest alive."',[Ki('legiondrone',5)],{x:0.35,c:1.6,writs:1},{rep:true,mx:150}),
 AQ('s10b','eb_unicorn','Sector 10: Communication Officers',100,'"Five troopers carrying their relays."',[Ki('legiontrooper',5)],{x:0.35,c:1.6,writs:1},{rep:true,mx:150}),
 AQ('s10c','eb_unicorn','Sector 10: Leaders',102,'"Their commander on the ship."',[Sl('breachcommander_breach2',1,'the Breach Commander')],{x:0.45,c:1.8,writs:2},{rep:true,mx:150}),
 AQ('s10d','eb_unicorn','Sector 10: Larva DNA',101,'"Five DNA samples. Cage the larvae, don\'t squash them."',[Lt('legiondrone','Larva DNA',5,0.5)],{x:0.35,c:1.6,writs:1},{rep:true,mx:150}),
 AQ('s10e','eb_unicorn','Sector 10: Immature Vectors',103,'"Twenty of the young ones. No timer, no excuses."',[Ki(LG,20)],{x:0.5,c:2,writs:2},{rep:true,mx:150}),
 // ===== sector 7 (Lv 150-200) =====
 AQ('s7a','bl_legion','Commander Rufus is Missing',151,'"Our commander went into the breachship and didn\'t come out. Find what\'s holding him."',[Vd('breach3'),Sl('breachcommander_breach3',1,'the Breach Commander')],{x:0.6,c:2.2,qi:'rufus'},{mx:200}),
 AQ('s7b','bl_legion','The Distress Beacon',152,'"Their beacon calls more ships. The Hive Core powers it."',[Sl('hivecore_breach3',1,'the Hive Core (the beacon)')],{x:0.6,c:2.2,writs:2},{rep:true,mx:200}),
 AQ('s7c','bl_legion','Thirty Aliens',151,'"Kill thirty Legion. Anywhere, any kind."',[Ki(LG,30)],{x:0.6,c:2.2,writs:2},{rep:true,mx:200}),
 AQ('s7d','bl_legion','The Missing Power Core',153,'"A trooper carries our power core. Get it back."',[Lt('legiontrooper','Unicorn power core',1,0.25)],{x:0.5,c:2,writs:2},{rep:true,mx:200}),
 // ===== sectors 13 / 28 / 35 and 42 (Lv 180-220) =====
 AQ('s13','cr_admin','Sector 13: No Legion Base',181,'"They\'re building a base. Break the next landing, then the core that would anchor it."',[Iv(1),Sl('hivecore_breach3',1,'the Hive Core')],{x:0.8,c:2.6,writs:3}),
 AQ('s28','cr_admin','Sector 28: The Rookie Hunter',182,'"A rookie says he found their boss. Keep him alive while he leads you there."',[Es('Rookie Legion Hunter',hubAt('craterwatch',30,120,true),hubAt('craterwatch',140,160,true),{t:'legiontrooper',n:3}),Hu('Embalmer Cha-Khaz','legiontrooper',hubAt('craterwatch',150,165))],{x:0.9,c:2.8,writs:3}),
 AQ('s35','cr_admin',"Sector 35: The Field Engineer",183,'"Our engineer is calling a ship down. Hold the towers until it lands."',[Df("Field engineer's beacon",hubAt('craterwatch',110,260),5,LG,3)],{x:0.9,c:2.8,writs:3}),
 AQ('s42','cr_admin','Sector 42',190,'"You have all three data cores. Decrypt them and the hardest ship opens. Bring a raid."',[Sl('breachcommander_breach3',1,'the Breach Commander'),Sl('hivecore_breach3',1,'the Hive Core'),Iv(1)],{x:1.3,c:4,qi:'datacore'},{need:()=>['s13','s28','s35'].every(k=>(P.qdone||{})['ao_'+k])}),
 // ===== Legion dailies (Legion Response Handler, Halden's Rest) =====
 AQ('a_peace','hr_legion','We Come in Peace',25,'"Larvae from a crashed ship. Ten, before they spread."',[Ki('legiondrone',10,hubAt('hoarlight',120,300))],{x:0.25,c:1.4,writs:1},{daily:true,mx:49}),
 AQ('a_seeds','hr_legion','Seedy Growth',5,'"Three alien seeds from the plants near Glassreach."',[F('Alien seed',hubAt('glassreach',70,60),3)],{x:0.2,c:1.2,writs:1},{daily:true}),
 AQ('a_tox','hr_legion','High Toxicity',5,'"Samples from the strange plants near Cinderwell."',[F('Plant sample',hubAt('cinderwell',70,150),3)],{x:0.2,c:1.2,writs:1},{daily:true}),
 AQ('a_goo','hr_legion','Green Sticky Goo',8,'"Three goo mines. Disarm, don\'t step."',[Sc('Goo mine',[hubAt('glassreach',60,200),hubAt('glassreach',70,230),hubAt('glassreach',65,260)])],{x:0.2,c:1.2,writs:1},{daily:true}),
 AQ('a_spaced','hr_legion','Spaced Out',30,'"Someone claims he was abducted. Then the ships came back. Beat them off."',[Iv(1)],{x:0.4,c:1.8,writs:2},{daily:true}),
 AQ('a_bomb','hr_legion','Place the Bomb',30,'"Board a breachship and take out its commander."',[Sl(BC,1,'a Breach Commander')],{x:0.4,c:1.8,writs:2},{daily:true}),
 AQ('a_salvage','hr_legion','Salvage Mission',30,'"A burning breachship. Salvage its core."',[Sl(HC,1,'a Hive Core')],{x:0.4,c:1.8,writs:2},{daily:true}),
 AQ('a_cocoon','hr_legion','Terminate the Cocoons',30,'"Ten cocoon-drones. They breed the rest."',[Ki('legiondrone',10)],{x:0.3,c:1.6,writs:1},{daily:true}),
 AQ('a_pieces','hr_legion','And You Will Leave in Pieces',75,'"The crashed ship keeps pouring larvae. Kill the core."',[Sl('hivecore_breach1',1,'the Hive Core')],{x:0.4,c:1.8,writs:2},{daily:true,mx:99}),
 AQ('a_bugs','hr_legion','Bugs',75,'"Twenty-five of the little ones before they hatch. Ten minutes."',[Ki(LG,25,null,{time:600})],{x:0.4,c:1.8,writs:2},{daily:true,mx:100}),
 AQ('a_s10','hr_legion','Go to Sector 10',100,'"Into the breachship. Bring a sample back."',[Vd('breach2'),Lt(LG,'Test tube sample',1,0.5)],{x:0.4,c:1.8,writs:2},{daily:true,mx:125}),
 AQ('a_s07','hr_legion','Go to Sector 7',151,'"The big breachship. A sample from inside."',[Vd('breach3'),Lt(LG,'Test tube sample',1,0.5)],{x:0.4,c:2,writs:2},{daily:true,mx:200}),
 AQ('a_distress','hr_legion','Distress Call',150,'"A citizen is under attack. Hold until they give up."',[Df("Citizen's hut",hubAt('bellwater',90,110),3,LG,3)],{x:0.45,c:2,writs:2},{daily:true,mx:200}),
 AQ('a_emerg','hr_legion','Emergency Call',200,'"Get the client out alive."',[Es('Panicking citizen',hubAt('rimgate',70,200,true),hubAt('rimgate',15,220,true),{t:'legiontrooper',n:3})],{x:0.45,c:2.2,writs:2},{daily:true}),
 AQ('a_ammo','hr_legion','Finding the Ammunition',200,'"The supply ship came down hard. Recover the explosive ammunition."',[F('Explosive ammunition',hubAt('rimgate',110,260),1,{t:'legiontrooper',n:4})],{x:0.4,c:2.2,writs:2},{daily:true}),
 AQ('a_pods','hr_legion','Alien Pods',200,'"Two pods. Wear them down, then call the strike."',[Hu('Alien pod','legiondrone',hubAt('rimgate',120,300)),Hu('Alien pod','legiondrone',hubAt('rimgate',130,330))],{x:0.5,c:2.4,writs:3},{daily:true}),
 // ===== the Arid Rift (Legacy of the Xan) =====
 AQ('rift0','rg_ness','Making a Racket',201,'"A client wants a device that lures the Legion away. I can build it, if you bring the parts."',[Lt(LG,'Shifter coil',3,0.4),F('Dimension lens',hubAt('rimgate',120,20),1,{t:'legiontrooper',n:3})],{x:0.6,c:2.4,qi:'shifter'}),
 AQ('rift1','rg_ness','Into the Arid Rift',202,'"The rift is full of them. Fifteen troopers to get in, five relic shards to understand it."',[Vd('breach3'),Ki('legiontrooper',15),Lt(LG,'Xan relic shard',5,0.4)],{x:0.9,c:2.6},{after:'ao_rift0'}),
 AQ('rift2','rg_ness','The Rift Masters',204,'"Their commander and their core. Then the next wave they send."',[Sl('breachcommander_breach3',1,'the Breach Commander'),Sl('hivecore_breach3',1,'the Hive Core'),Iv(2)],{x:1.3,c:3.5,qi:'xanear',title:'Rift-walker'},{after:'ao_rift1'}),
 AQ('andrine','rg_andrine','Field Medicine',201,'"Standard med-kits fail in the rift. Reach spirit-tech works. Ask Nesse why, I don\'t know."',[Tk('rg_ness','"The rift is tied to the Source. Reach tech remembers it."'),Tk('rg_andrine','"So that\'s it. Thank you."')],{x:0.25,c:1.4}),
 AQ('julia','rg_julia','Stories from the Canyons',201,'"I\'ve been everywhere the Legion went. Ask Nesse what the rift is. Then ask the Legion handler at home."',[Tk('rg_ness','"Full of aliens. That\'s all anyone knows."'),Tk('hr_legion','"Julia? She talks a lot. She\'s right, though."')],{x:0.3,c:1.5}),
 // ===== the Dreadloch camps (Lost Eden): five per side =====
 ...[['dlA1','Brigadier Kruxe','clanblade'],['dlA2','Warlord Hessa','enforcer'],['dlA3','Flamekeeper Dorn','clanblade'],['dlA4','Captain Ashwen','enforcer'],['dlA5','The Panther Lord','clanblade']].map(([id,n,t],i)=>
   AQ(id,'rg_cordel','Dreadloch Camp: '+n,196,'"The Clans train special forces at five camps. This one belongs to '+n+'. Five of the guard, then the commander."',[Ki(t,5,hubAt('rimgate',130,i*72)),Hu(n,t,hubAt('rimgate',140,i*72+8))],{x:0.9,c:3,vp:500,writs:5},{fac:['combine','neutral'],daily:true})),
 ...[['dlC1','Recon Commander 912','warden'],['dlC2','Major Vell','sentry'],['dlC3','Colonel Rask','warden'],['dlC4','Mech-Sergeant Orin','sentry'],['dlC5','General Toll','warden']].map(([id,n,t],i)=>
   AQ(id,'rg_hawk','Dreadloch Camp: '+n,196,'"The Combine runs five heavy assault camps. '+n+' commands this one. Five of the guard, then the commander."',[Ki(t,5,hubAt('rimgate',130,36+i*72)),Hu(n,t,hubAt('rimgate',140,36+i*72+8))],{x:0.9,c:3,vp:500,writs:5},{fac:['ashborn','neutral'],daily:true}))
]);
function aoLgExports(){return {};}
