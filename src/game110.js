/* ================= Build FH (2026-12-14, Claude): AO quest lines, part 2: Kessra (AO's Rubi-Ka quests, own names) =================
   Every guide in ao-universe's classic quest section, as DR quests at the hub whose region matches the AO quest's level:
     start-up quests (Combine = Omni, Ashborn = Clan, Unaligned = Neutral), Leona, the Mollas, William Robert, Living Cyber Armour, the Combine
     tailor, Oru on Kessra (AO's Rubi-Ka Ergo: the same first passage ring), the shoulderpad robots, the five Rings of Tir (Brock), the Biomare
     foremen, the Bronto Burger crowd (botanist, Kessra Tours, Winstead, Bridges), the Reck dailies, Jack Leg-Chopper's rings (one per
     profession), the Glintrunner grid quests (AO's Fixer grid), the Sentinel commanders (Fielding, Hoover, Fredrickson, Smug) and the Combine
     general (Freewheeler), the Combine medic's battle armour, the faction raids into enemy cities (AO PvP quests, here against faction soldiers),
     escaped prisoners and Soulbound, Peacekeeper Constad, the Serpentine armour, the Arbiter's weekly missions (AO's ICC missions), and every
     Rubi-Ka daily mission (the Freelancers' Agency in Halden's Rest sends you to the right region for your level).
   Positions: gNear(giver) for things near a giver, hubAt(hub) (game108) for anywhere else. Quest-only rewards are QI items (game108). */
Object.assign(QI,{
  stC_helm:['Combine Training Helmet','head',2,['sta','hp']],stC_pack:['Combine Assault Pack','back',2,['str','sta']],
  stA_sat:['Clanforged Field Satchel','back',2,['agi','sta']],stA_band:['Free Clans Armband','larm',2,['agi','crit']],
  stN_belt:["Wanderer's Belt Pack",'util3',2,['en','int']],stN_torch:['Floating Torch','util2',2,['sen','run']],
  cyBody:['Living Cyber Plate','armor',3,['sta','body','hp']],cyBoots:['Living Cyber Boots','feet',3,['run','agi','sta']],cyGloves:['Living Cyber Gloves','hands',3,['agi','str','crit']],
  alvinpad:["Alvin's Combine Pauldron",'rshoulder',3,['str','sta','hp']],dodgapad:["Dodga's Clan Pauldron",'lshoulder',3,['agi','sen','crit']],
  tir1:["Watcher's Ring of the Clans",'rfinger',1,['hp','sta']],tir2:["Sergeant's Ring of the Clans",'rfinger',2,['hp','sta','str']],
  tir3:["Captain's Ring of the Clans",'rfinger',3,['hp','sta','str','agi']],tir4:["Commander's Ring of the Clans",'rfinger',3,['hp','sta','str','agi','crit']],
  tir5:["High Commander's Ring of the Clans",'rfinger',4,['hp','sta','str','agi','crit','power']],
  ampcollar:['Amplifier Collar','neck',4,['int','psy','en','power']],winstead:["Winstead's Tactical Uplink",'hud3',4,['en','psy','weave','int']],
  sentinelhelm:['Sentinel Helm','head',4,['sta','hp','dr']],freewheel:["Freewheel's Field Command Kit",'util1',4,['str','sta','wpn']],
  soulcrystal:['Awakened Soul Crystal','neck',5,['psy','power','hp','en']],constad:["Peacekeeper's Seal",'neck',5,['hp','dr','crit','power']],
  gridkey:['Glint-Grid Keychip','hud3',4,['run','agi','int']],gridkey2:['Glint-Grid Team Relay','hud2',4,['run','int','crit']],
  medplate:['Combine Med-Battle Plate','armor',4,['treat','psy','hp']],medhelm:['Combine Med-Battle Helm','head',4,['treat','int','en']],
  serpHead:['Serpentine Stalker Helm','head',3,['agi','evade','sen']],serpArm:['Serpentine Stalker Sleeve','rarm',3,['agi','evade','run']],
  serpLegs:['Serpentine Stalker Legwear','legs',3,['agi','evade','sta']],serpHands:['Serpentine Stalker Gloves','hands',4,['agi','crit','evade']],
  serpPad:['Serpentine Stalker Shoulderplate','rshoulder',4,['agi','evade','dr']],drone:['Arbiter Surveillance Drone','util2',3,['sen','run','evade']],
  lumbar:['Lumen-Bar of the Shuttle Isle','util3',1,['sen','en']]});
// Jack Leg-Chopper's rings: one per profession
const JACKR={vanguard:'Band of Hound Molars',weaver:'Ringlet of Lynx Whiskers',mender:'Ring of the Heron Spine',flux:'Ring of Eel Scales',runner:'Curl of Stoat Whiskers',
  wright:'Ring of Gear-Beetle Shell',wild:'Ring of the Kestrel Talon',binder:'Ring of the Moth Wing',mind:'Ring of Owl Feathers',harm:'Ring of the Lion Mane',
  exact:'Ring of Jackdaw Feathers',fist:'Ring of the Tiger Claw',shade:'Ring of the Viper Fang',siege:'Ring of the Boar Tusk'};
const JACKS={vanguard:['str','sta','hp'],weaver:['agi','sen','crit'],mender:['treat','psy','en'],flux:['int','psy','power'],runner:['agi','run','evade'],wright:['int','fab','en'],
  wild:['agi','sen','hp'],binder:['psy','int','en'],mind:['int','psy','crit'],harm:['str','sta','dr'],exact:['int','sen','crit'],fist:['str','agi','crit'],shade:['agi','crit','power'],siege:['str','sta','hp']};
for(const p in JACKR)QI['jack_'+p]=[JACKR[p],'lfinger',4,JACKS[p]];
/* ---------- givers ---------- */
[ // [id, hub, angle, colour, name, role] (hub 'town' uses the at field below)
 ['hr_agency','town',0,'fac',"Freelancers' Agency Handler","Halden's Rest: daily missions"],['hr_senior','town',0,'fac',"Senior Agency Handler","Halden's Rest: elite dailies"],
 ['hr_legion','town',0,'leg','Legion Response Handler',"Halden's Rest: Legion dailies"],['hr_arbiter','town',0,'soc','Arbiter Vinzenz Palm',"Halden's Rest: weekly missions"],
 ['hr_aleks','town',0,'ind','Aleksei Torvan','Unaligned guide'],['hr_mira','town',0,'fac','Mira Galloway','Combine recruiter'],['hr_annie','town',0,'ind','Annie Kingsley','Free Clans recruiter'],
 ['hr_mixer','town',0,'ind','Good Time Party Mixer','Knows about living armour'],['hr_leona','town',0,'ind','Leona','A little girl'],['hr_robb','town',0,'ind','William Robb','Thirsty'],
 ['hr_tailor','town',0,'fac','Combine Tailor','Special issue clothing'],['hr_toof','town',0,'ind','Toof the Short','Serpentine armour'],['hr_cru','town',0,'fac','Iratius Kaisar','Implant recompiler jobs'],
 ['cw_pietro','cinderwell',200,'ind','Pietro Mollan','Unhappily married'],['gr_gianna','glassreach',160,'ind','Gianna Mollan','Waiting for her husband'],
 ['cw_oru','cinderwell',300,'oru','Oru, on Kessra','The Passage-Warden, far from the Reach'],['fw_brock','farwatch',30,'fac','High Commander Brock','Free Clans officer'],
 ['fw_gerard','farwatch',200,'ind','Herbalist Gerard','Brews antidotes'],['fw_brandon','farwatch',120,'soc','Brandon Thorn','Shuttle Isle survivor'],
 ['hl_alvin','hoarlight',40,'fac','Alvin Odel','Combine robotics'],['hl_dodga','hoarlight',220,'fac','Dodga Demer','Free Clans robotics'],
 ['sw_lincoln','sunderwatch',30,'soc','Dr. Herc Lincoln','Combine research'],['sw_starr','sunderwatch',150,'ind','Ace Starr','Free Clans informant'],['sw_osmos','sunderwatch',260,'soc','Linda Osmos','Efficiency expert'],
 ['bw_winstead','briarwatch',20,'fac','Corporal Ashley Winstead','Bronto Burger regular'],['bw_bridges','briarwatch',90,'soc','Engineer Heath Bridges','Weapon upgrades'],
 ['bw_tuscany','briarwatch',160,'ind','Botanist Tuscany Dev','Desert plants'],['bw_killian','briarwatch',230,'ind','Killian Sweeney','Kessra Tours'],
 ['ll_sovic','lastlight',30,'fac','Sergeant Major Sovic','Combine outpost, the Riftscar'],['ll_tettle','lastlight',150,'fac','Field Commander Tettle','Free Clans outpost, the Riftscar'],
 ['ll_observer','lastlight',260,'ind','An Observer','Watching the Riftscar'],
 ['eb_unicorn','emberline',60,'leg','Legion Duty Sergeant','Breachship watch, Lv 100-150'],['eb_ofoz','emberline',200,'ind','Ofoz','Spiky hair, sells secrets'],
 ['rt_fielding','rootiron',40,'fac','High Commander Fielding','Free Clans weapons research'],['rt_hoover','rootiron',140,'fac','High Commander Hoover','Free Clans weapons research'],
 ['rt_bazzit','rootiron',250,'ind','Uncle Bazzit','Tinkerer'],['rt_divenchy','rootiron',320,'ind','Master Divenchy','Basic fashion'],
 ['wc_kendra','whitecrown',60,'ind','Kendra Kuzio',"Jack Leg-Chopper's victims"],['wc_sirocco','whitecrown',200,'ind','Sirocco','Grid hacker'],
 ['bl_neal','bellwater',40,'fac','Antonio Neal','Combine special operations'],['bl_eleanor','bellwater',160,'fac','Eleanor Kiamar','Free Clans special operations'],
 ['bl_legion','bellwater',270,'leg','Legion Outpost Commander','Breachship watch, Lv 150-200'],
 ['cr_warden','craterwatch',40,'fac','Warden Ystan','Escaped prisoners'],['cr_admin','craterwatch',200,'leg','Legion Security Administrator','Legion sectors'],
 ['rg_constad','rimgate',20,'fac','Peacekeeper Constad','Investigating the Dust Brigade'],['rg_fontaine','rimgate',80,'soc','Priest Fontaine','Reads souls'],
 ['rg_ness','rimgate',140,'soc','Dr. Torgrim Nesse','The arid rift'],['rg_cordel','rimgate',200,'fac','Sergeant Jas Cordel','Combine: the Dreadloch camps'],
 ['rg_hawk','rimgate',260,'fac','Captain Kante Hawk','Free Clans: the Dreadloch camps'],['rg_freewheel','rimgate',320,'fac','General Freewheel','Combine weapons research'],
 ['rg_fred','rimgate',350,'fac','High Commander Fredrickson','A family vendetta'],['rg_smug','rimgate',110,'fac','Supply Master Smug','Sentinel supplies'],
 ['rg_stevens','rimgate',230,'soc','Dr. Henrik Stevens','Combine field medic']
].forEach(([id,hub,a,c,name,role],i)=>{const o={id,name,role,c};if(hub==='town'){const k=i;o.at=[[-14,-6],[-14,-11],[14,-9],[16,4],[-17,2],[-12,20],[4,-17],[-4,-17],[10,-15],[-6,20],[17,-3],[-18,-2],[8,19]][k%13];}else{o.hub=hub;o.a=a;o.d=3;}aoGiverW(o);});
/* ---------- quests ---------- */
const QF_C=['combine'],QF_A=['ashborn'],QF_CN=['combine','neutral'],QF_AN=['ashborn','neutral'],QF_NN=['neutral'];
aoqAdd([
 // ===== start-up quests =====
 AQ('stN1','hr_aleks','A Comminutor for Ina',1,'"New out here? Take this comminutor to Mirra at Cinderwell. She\'ll show you how things work."',[Dl('oren','Basic bio-comminutor'),Tk('marta','"A delivery from Aleksei? Good, the caravans need hands."'),Dl('hr_aleks','Signed delivery slip')],{x:0.3,c:1,qi:'stN_belt'},{fac:QF_NN}),
 AQ('stN2','hr_aleks','Eggs and a Warm Meal',3,'"Five skitter eggs for the cook, then a hot meal to old Tabb before it cools."',[Lt('skitter','Skitter egg',5,0.5,gNear('hr_aleks',70,60)),Dl('tabb','Hot meal',{time:240})],{x:0.35,c:1.2,qi:'stN_torch'},{fac:QF_NN,after:'ao_stN1'}),
 AQ('stC1','hr_mira','A Recipe for the Chef',1,'"Combine recruits run errands first. Recipe to Marta, a meal to Oren, a transceiver to the Cinderwell post."',[Dl('marta','Sausage recipe'),Dl('oren','Hot meal'),Dl('hr_mira','Radio transceiver receipt')],{x:0.3,c:1,qi:'stC_helm'},{fac:QF_C}),
 AQ('stC2','hr_mira','Whiskey for the Lieutenant',3,'"The lieutenant at Glassreach likes his whiskey. Bring him a bottle and he\'ll kit you out."',[F('Bottle of vintage whiskey',gNear('hr_mira',60,200),1),Dl('ilka','Bottle of vintage whiskey')],{x:0.35,c:1.2,qi:'stC_pack'},{fac:QF_C,after:'ao_stC1'}),
 AQ('stA1','hr_annie','Running for the Council',1,'"The Clans\' council wants its sanitation study. Take it to Wellkeeper Amsa and listen to what she says."',[Dl('amsa','Sanitation study'),Tk('teo','"The council? Tell them the Combine are watching the wells."')],{x:0.3,c:1,qi:'stA_sat'},{fac:QF_A}),
 AQ('stA2','hr_annie','Grunt Dog-Tags',4,'"Ten dog-tags off Combine sentries. Then you\'re one of us."',[Lt('sentry','Grunt dog-tag',10,0.5,gNear('hr_annie',120,300))],{x:0.4,c:1.3,qi:'stA_band'},{fac:QF_A,after:'ao_stA1'}),
 AQ('isle','fw_brandon','Shuttle Isle Lessons',11,'"I teach new arrivals to see before they shoot. Find four kinds of beast for me, then kill one of each."',[Ex([[...gNear('fw_brandon',50,20),'Glint Stalker tracks'],[...gNear('fw_brandon',55,110),'Shardcaller song-stone'],[...gNear('fw_brandon',60,200),'Crag Brute wallow'],[...gNear('fw_brandon',50,290),'Choir Tender nest']]),Ki(['stalker','shardcaller','brute','tender'],4,gNear('fw_brandon',70,180))],{x:0.35,c:1.2,qi:'lumbar'}),
 // ===== small quests =====
 AQ('leona','hr_leona',"Leona's Doll",2,'"Rotten Pete took my doll! He\'s out by the old wagons. Please get it back."',[Hu('Rotten Pete','raider',gNear('hr_leona',80,140))],{x:0.3,c:1,item:true}),
 AQ('molla1','gr_gianna',"Gianna's Husband",3,'"My Pietro went to Cinderwell and never came back. If you see him, tell him... no. Just find him."',[Tk('cw_pietro','"Gianna sent you? No? Then take this ring back to her. We\'re done."'),Dl('gr_gianna',"Pietro's wedding ring")],{x:0.3,c:1.2,item:true}),
 AQ('molla2','cw_pietro','Divorce Papers',3,'"Give these to my wife. Bring back the ring as proof."',[Dl('gr_gianna',"Pietro's envelope"),Dl('cw_pietro',"Gianna's wedding ring")],{x:0.3,c:1.1}),
 AQ('robb','hr_robb','Beer With Substance',2,'"I need a skitter tail and a can of the strong stuff. Don\'t ask."',[Lt('skitter','Undamaged skitter tail',1,0.4,gNear('hr_robb',70,30)),F('Can of strong beer',gNear('hr_robb',30,250),1)],{x:0.25,c:1,item:true}),
 AQ('cyBody','hr_mixer','Living Armour: the Plate',5,'"Bjorn makes living armour from pure carbon. You need an extractor and some carbon-rich ore."',[F('Personal ore extractor',hubAt('cinderwell',40,60),1,{t:'raider',n:2}),Sc('Carbon-rich ore',[hubAt('glassreach',45,200)]),Tk('ilka','"Pure carbon. Lovely. Here, it\'s yours."')],{x:0.4,c:1.3,qi:'cyBody'}),
 AQ('cyBoots','hr_mixer','Living Armour: the Boots',6,'"Boots grow from a seedling of living metal. Raiders stole the crate."',[F('Living metal seedling',hubAt('cinderwell',70,300),1,{t:'raider',n:3}),Dl('hr_mixer','Living metal seedling')],{x:0.4,c:1.3,qi:'cyBoots'},{after:'ao_cyBody'}),
 AQ('cyGloves','hr_mixer','Living Armour: the Gloves',8,'"Gloves need a pattern from the old vault. Go read it."',[Sc('Vault pattern terminal',[hubAt('glassreach',60,20),hubAt('glassreach',70,100)]),Dl('hr_mixer','Glove pattern')],{x:0.45,c:1.4,qi:'cyGloves'},{after:'ao_cyBoots'}),
 AQ('tailor','hr_tailor','Special Issue Clothing',4,'"Bring me an undamaged hide and I\'ll cut you something special. Combine staff only."',[Lt('mauler','Undamaged hide',1,0.35,gNear('hr_tailor',90,100))],{x:0.3,c:1.2,item:true},{fac:QF_C,rep:true}),
 AQ('oruRK','cw_oru','The Insipid Trial',5,'"The Reach is far, but I am everywhere it touches. Bring me four things from the mine: a circuit board, a power supply, a wire spool and a sealed core."',[Lt('miner','Circuit board',1,0.4),Lt('miner','Small power supply',1,0.4),Lt('vskitter','Wire spool',1,0.4),Sl('foreman',1,'Foreman Grusk (a sealed core)')],{x:0.5,c:1.4,qi:'ring1',pass:'threshold'}),
 AQ('gerard','fw_gerard','Daring Syndrome Cure',30,'"The Legion leaves a toxin in its victims. Bring a sample, then the restorative herb, and pay for the rest."',[Lt(['legiontrooper','legiondrone'],'Legion toxin sample',1,0.3),Lt('stalker','Restorative herb',2,0.5,gNear('fw_gerard',70,60),{time:36000})],{x:0.5,c:1.5}),
 // ===== shoulderpads (AO Alvin / Dodga) =====
 AQ('padC','hl_alvin','Robot Parts for the Combine',25,'"Eight robot parts, each from a different machine. Robots keep good secrets."',[Lt('sentinel','Biotech scrap',2,0.35),Lt('sentry','Notum scrap',2,0.35),Lt('custodian','CPU bundle',1,0.5),Lt('ixo','Lamp relay',1,0.5),Lt('shardling','Pulsing nano crystal',2,0.35)],{x:0.6,c:1.6,qi:'alvinpad'},{fac:QF_CN}),
 AQ('padA','hl_dodga','Robot Parts for the Clans',25,'"The Clans want to know what the Combine robots carry. Eight parts."',[Lt('sentinel','Biotech scrap',2,0.35),Lt('enforcer','Mother-circuit array',2,0.35),Lt('custodian','CPU bundle',1,0.5),Lt('ixo','Lamp relay',1,0.5),Lt('shardling','Pulsing nano crystal',2,0.35)],{x:0.6,c:1.6,qi:'dodgapad'},{fac:QF_AN}),
 // ===== the five Rings of Tir (Brock, Free Clans) =====
 AQ('tir1','fw_brock',"Watcher's Ring",11,'"Nice ring, isn\'t it? Ten fresh Combine dog-tags and you get one too."',[Lt('sentry','Fresh dog-tag',10,0.5,hubAt('farwatch',110,200))],{x:0.4,c:1.3,qi:'tir1'},{fac:QF_A}),
 AQ('tir2','fw_brock',"Sergeant's Ring",30,'"Rookie tags now. Ten."',[Lt('warden','Rookie dog-tag',10,0.5,hubAt('hoarlight',110,60))],{x:0.5,c:1.5,qi:'tir2'},{fac:QF_A,after:'ao_tir1'}),
 AQ('tir3','fw_brock',"Captain's Ring",60,'"Veterans. Ten tags."',[Lt('warden','Veteran dog-tag',10,0.5,hubAt('briarwatch',120,200))],{x:0.6,c:1.8,qi:'tir3'},{fac:QF_A,after:'ao_tir2'}),
 AQ('tir4','fw_brock',"Commander's Ring",100,'"Officers. Ten tags, and they fight back."',[Lt('warden','Officer dog-tag',10,0.5,hubAt('emberline',120,100))],{x:0.7,c:2,qi:'tir4'},{fac:QF_A,after:'ao_tir3'}),
 AQ('tir5','fw_brock',"High Commander's Ring",150,'"Their elite. Ten tags. Then you\'re my equal."',[Lt('warden','Elite dog-tag',10,0.5,hubAt('bellwater',120,300))],{x:0.9,c:2.4,qi:'tir5'},{fac:QF_A,after:'ao_tir4'}),
 // ===== Biomare foremen (AO Biomare quests) =====
 AQ('bioC','sw_lincoln','The Informant',41,'"We have someone inside. Deliver this periodical to Linda Osmos and come back."',[Dl('sw_osmos','Systems monthly'),Tk('sw_lincoln','"Good. Now we need tissue."')],{x:0.35,c:1.2},{fac:QF_CN}),
 AQ('bioA','sw_starr','The Investigation',41,'"Take this report to Linda Osmos. She owes us."',[Dl('sw_osmos','Investigation report'),Tk('sw_starr','"She\'ll talk. Now the samples."')],{x:0.35,c:1.2},{fac:QF_AN}),
 AQ('bio2','sw_osmos','Three Tissue Samples',42,'"Cardiac, pulmonary, liver. The things in the forge carry them."',[Lt('cinderwraith','Cardiac tissue',1,0.4),Lt('ashcaster','Pulmonary tissue',1,0.4),Lt('shardgolem','Liver tissue',1,0.4)],{x:0.45,c:1.4},{need:()=>!!((P.qdone||{}).ao_bioC||(P.qdone||{}).ao_bioA)}),
 AQ('bio3','sw_osmos','Security Clearance',44,'"Beta and gamma clearance cards. The Anvil-King keeps one."',[Lt('warder','Beta clearance card',1,0.4),Sl('anvilking',1,'Anvil-King Morrow (gamma clearance)')],{x:0.55,c:1.6},{after:'ao_bio2'}),
 AQ('bio4','sw_osmos','The Foreman',46,'"End the Ember Sovereign and the facility is ours. You\'ll get the collar."',[Sl('sovereign',1)],{x:0.8,c:2,qi:'ampcollar'},{after:'ao_bio3'}),
 // ===== the Bronto Burger crowd =====
 AQ('tusc1','bw_tuscany','Desert Orchids',61,'"Three orchids, three colours, scattered across the wilds."',[F('Desert orchid',hubAt('briarwatch',90,60),3)],{x:0.4,c:1.5}),
 AQ('tusc2','bw_tuscany','Three Specimens',62,'"Three plants that grow nowhere else. Sample them, carefully."',[Sc('Rare plant',[hubAt('patina',80,120),hubAt('patina',90,240),hubAt('briarwatch',100,300)])],{x:0.45,c:1.6},{after:'ao_tusc1'}),
 AQ('tours','bw_killian','Kessra Tours',60,'"Ten historic sites, one ticket. There\'s an info disc at each."',[Ex([[...hubAt('cinderwell',20,0),'Cinderwell Post'],[...hubAt('glassreach',20,0),'Glassreach Camp'],[...hubAt('farwatch',20,0),'Farwatch Station'],[...hubAt('hoarlight',20,0),'Hoarlight Hold'],[...hubAt('lanternmoor',20,0),'Lanternmoor Station'],[...hubAt('sunderwatch',20,0),'Sunderwatch'],[...hubAt('patina',20,0),'Patina Cross'],[...hubAt('briarwatch',20,0),'Briarwatch'],[...hubAt('galehold',20,0),'Galehold'],[...hubAt('sunhollow',20,0),'Sunhollow Rest']])],{x:0.9,c:3,item:true}),
 AQ('win1','bw_winstead',"Winstead's Training: the Woods",60,'"Ten hackers, ten crackers, ten black hats. They camp in the thorns."',[Ki('briarworm',10,hubAt('briarwatch',90,30)),Ki('thornseer',10,hubAt('briarwatch',90,130)),Ki('barbcaster',10,hubAt('briarwatch',90,230))],{x:0.6,c:2}),
 AQ('win2','bw_winstead',"Winstead's Training: the Plateau",80,'"Ten of each up on the storm plateau, in order. Bring the trophies."',[Ki('galehound',10,hubAt('galehold',90,60)),Ki('tempestadept',10,hubAt('galehold',90,180)),Ki('thunderhulk',10,hubAt('galehold',90,300))],{x:0.7,c:2.2},{after:'ao_win1'}),
 AQ('win3','bw_winstead',"Winstead's Final Test",95,'"Seven of each in the Riftscar, then their wrecker. Then the uplink is yours."',[Ki('voidhound',7,hubAt('lastlight',90,40)),Ki('riftseer',7,hubAt('lastlight',90,140)),Ki('nullwarden',7,hubAt('lastlight',90,240)),Hu('The Rift-Wrecker','scarbehemoth',hubAt('lastlight',110,320))],{x:1,c:3,qi:'winstead'},{after:'ao_win2'}),
 AQ('brid1','bw_bridges','Robot Parts for Bridges',62,'"A processor, tail flaps and coolant. Machines carry them."',[Lt('gearpriest','Processor chip',1,0.3),Lt('coilhound','Tail flap',1,0.3),Lt('oxidebrute','Liquid coolant',1,0.3)],{x:0.45,c:1.6}),
 AQ('brid2','bw_bridges','Test the Guardbot',64,'"Switch my guardbot on. It will attack you. That\'s the test."',[Hu('Prototype Guardbot','oxidebrute',gNear('bw_bridges',70,250)),Tk('bw_bridges','"Too aggressive? Noted. Thank you."')],{x:0.5,c:1.8},{after:'ao_brid1'}),
 AQ('brid3','bw_bridges','Infested Facility',64,'"Six grafters in my west facility. You pick an upgrade after."',[Ki('bloomhulk',6,hubAt('briarwatch',90,280))],{x:0.35,c:1.4,item:true},{after:'ao_brid2',rep:true}),
 AQ('brid4','bw_bridges','The Second Site',66,'"Six grinders at my other site."',[Ki('thornling',6,hubAt('briarwatch',100,80))],{x:0.35,c:1.4,item:true},{after:'ao_brid3',rep:true}),
 // ===== the Reck dailies (Riftscar outposts) =====
 AQ('reck1','ll_sovic','Reclaiming the Supplies',91,'"Three stalkers in stealth on the supply road."',[Ki('voidhound',3,hubAt('lastlight',80,20))],{x:0.25,c:1.4,writs:1},{fac:QF_CN,daily:true,mx:170}),
 AQ('reck2','ll_sovic','The Mutant Warchief',94,'"Their warchief camps in the hideout."',[Hu('Mutant Warchief','scarbehemoth',hubAt('lastlight',110,80))],{x:0.35,c:1.6,writs:1},{fac:QF_CN,daily:true,mx:170}),
 AQ('reck3','ll_tettle','Clawing Through the Crates',91,'"Crates with our supplies, scattered and guarded."',[F('Supply crate',hubAt('lastlight',90,200),3,{t:'riftseer',n:3})],{x:0.25,c:1.4,writs:1},{fac:QF_AN,daily:true,mx:170}),
 AQ('reck4','ll_tettle','Putting Down Wardog',94,'"Their war-hound. Put it down."',[Hu('Wardog','voidhound',hubAt('lastlight',110,240))],{x:0.35,c:1.6,writs:1},{fac:QF_AN,daily:true,mx:170}),
 AQ('reck5','ll_sovic','Drawing Notum from the Sand',92,'"Three notum wells to tap. Don\'t stand still too long."',[Sc('Notum well',[hubAt('lastlight',70,100),hubAt('lastlight',80,130),hubAt('lastlight',75,160)])],{x:0.25,c:1.4,writs:1},{daily:true,mx:170}),
 AQ('reck6','ll_observer','What the Observer Saw',95,'"I watch. You act. Hold that relay while the Riftscar throws everything at it."',[Df('Watch relay',hubAt('lastlight',90,300),3,['voidling','voidhound'],2)],{x:0.35,c:1.6,writs:1},{daily:true,mx:170}),
 AQ('reck7','ll_tettle','Defending the Factory',96,'"The Combine want the factory. Hold it."',[Df('Factory gate',hubAt('lastlight',100,330),3,['warden','sentry'],2)],{x:0.35,c:1.6,writs:2,vp:10},{fac:QF_AN,daily:true,mx:170}),
 AQ('reck8','ll_sovic','Assaulting the Factory',96,'"The Clans hold the factory. Take it back."',[Df('Factory gate',hubAt('lastlight',100,330),3,['clanblade','enforcer'],2)],{x:0.35,c:1.6,writs:2,vp:10},{fac:QF_CN,daily:true,mx:170}),
 // ===== the Glintrunner grid (AO's Fixer grid quests) =====
 AQ('grid1','eb_ofoz','Hacking the Grid Stream',101,'"Twenty-five thousand credits and I talk. Three of my friends have parts of the code. You run, I wait."',[Tk('wc_sirocco','"Ofoz sent you. Fine. Next is the girl in Bellwater."'),Tk('bl_eleanor','"The code? Ask the Warden at Craterwatch."'),Tk('cr_warden','"Last piece. Tell Ofoz he owes me."'),Tk('eb_ofoz','"You actually did it. Here\'s your keychip."')],{x:0.6,c:2,qi:'gridkey',title:'Grid-Runner'},{prof:['runner']}),
 AQ('grid2','wc_sirocco','The Team Grid',105,'"For the team version I need three cyborg hackers to sign the crystal. You\'ll have to find them first."',[Hu('Cyborg Grid-Jumper','barkseer',hubAt('rootiron',110,40)),Hu('Cyborg Grid-Hacker','treewarden',hubAt('rootiron',120,160)),Hu('Cyborg Fixer','rustboar',hubAt('rootiron',110,280))],{x:0.9,c:2.5,qi:'gridkey2'},{prof:['runner'],after:'ao_grid1'}),
 // ===== Sentinel commanders and the Combine general =====
 AQ('field','rt_fielding','Parts for the Towers (Fielding)',121,'"Twelve weapons off Combine guards. We build the first upgraded tower, not them."',[Lt('warden','Combine plasma burner',12,0.4,hubAt('rootiron',110,90))],{x:0.6,c:2,writs:5,vp:50},{fac:QF_AN}),
 AQ('hoover','rt_hoover','Parts for the Towers (Hoover)',121,'"Twelve of their rain-guns. Same device, different weapon."',[Lt('sentry','Combine rain-gun',12,0.4,hubAt('rootiron',110,210))],{x:0.6,c:2,writs:5,vp:50},{fac:QF_AN}),
 AQ('freewh','rg_freewheel','Twelve Clan Weapons',191,'"Twelve weapons off Sentinel guards in their base. For the Combine."',[Lt('clanblade','Sentinel boosted rifle',12,0.4,hubAt('rimgate',110,60))],{x:0.7,c:2.2,writs:6,vp:60,qi:'freewheel'},{fac:QF_CN}),
 AQ('fred','rg_fred','A Head on a Platter',195,'"General Kaehl murdered my sister. Bring me his head. Nine hours."',[Hu('General Kaehl','warden',hubAt('rimgate',120,180),{time:32400}),Dl('rg_fred',"General Kaehl's head")],{x:0.9,c:3,writs:8},{fac:QF_AN}),
 AQ('smug','rg_smug','The Book of Fencers',196,'"Their supply master Eel keeps a log book. I want it."',[Hu('Supply Master Eel','warden',hubAt('rimgate',120,240))],{x:0.9,c:3,qi:'sentinelhelm'},{fac:QF_AN}),
 AQ('medbat1','rg_stevens','Med-Battle Plate',190,'"Bring me a Combine armour piece and the instruction disk I need, and I\'ll give you better armour. Medics only."',[Lt('clanblade','Field armour piece',1,0.35,hubAt('rimgate',100,300)),Sl('rimsovereign',1,'The Rim Sovereign (an instruction disk)')],{x:0.8,c:2.5,qi:'medplate'},{fac:QF_C,prof:['mender']}),
 AQ('medbat2','rg_stevens','Med-Battle Helm',192,'"Another piece, another disk."',[Lt('enforcer','Field helmet',1,0.35,hubAt('rimgate',100,330)),Sl('worldserpent',1,'The World Serpent (an instruction disk)')],{x:0.8,c:2.5,qi:'medhelm'},{fac:QF_C,prof:['mender'],after:'ao_medbat1'}),
 // ===== raids on enemy cities (AO PvP quests) =====
 AQ('pvpA1','bl_eleanor','Into Combine Streets',150,'"Five Combine special forces on their platform. Then their courier and his briefcase."',[Ki('warden',5,hubAt('bellwater',100,40)),Hu('Combine Courier','sentry',hubAt('bellwater',120,80))],{x:0.6,c:2.4,writs:4,vp:30},{fac:QF_A,daily:true}),
 AQ('pvpC1','bl_neal','Into Clan Territory',150,'"Five militant clansmen on the plateau. Then their agitator."',[Ki('clanblade',5,hubAt('bellwater',100,200)),Hu('Agitator Scarpe','enforcer',hubAt('bellwater',120,240))],{x:0.6,c:2.4,writs:4,vp:30},{fac:QF_C,daily:true}),
 // ===== escaped prisoners and Soulbound =====
 ...[['pr1','The Deadly Prisoner','starhound'],['pr2','The Diseased Prisoner','voidseer'],['pr3','The Explosive Prisoner','meteorbrute'],['pr4','The Spiritual Prisoner','starwarden'],['pr5','The Temporal Prisoner','edgebreaker'],['pr6','The Umbral Prisoner','surgecaster']].map(([id,n,t],i)=>
   AQ(id,'cr_warden',n,181+i*2,'"'+n.replace('The ','')+' broke out. He won\'t come quietly. Bring me his soul stone."',[Hu(n,t,hubAt(i<4?'craterwatch':'rimgate',120,i*60))],{x:0.6,c:2.4},{daily:true})),
 AQ('soul','rg_fontaine','Soulbound',195,'"Six soul stones from six prisoners. Bind them and they wake."',[Tk('rg_fontaine','"Yes. All six. Let me wake them."')],{x:1,c:6,qi:'soulcrystal'},{need:()=>['pr1','pr2','pr3','pr4','pr5','pr6'].every(k=>(P.qdone||{})['ao_'+k])}),
 // ===== Peacekeeper Constad (AO Dust Brigade chain) =====
 AQ('const1','rg_constad','New Brigade Activity',198,'"Talk to Priest Fontaine. Then cure his colleague, the hard way. One hour."',[Tk('rg_fontaine','"Atalas is lost. Free him. My friends will do the rest."'),Hu('Priest Atalas','rimeseer',hubAt('rimgate',110,20),{time:3600}),Tk('rg_fontaine','"Two outsiders helped the Brigade. Find them."')],{x:0.8,c:3}),
 AQ('const2','rg_constad','The Outside Helpers',199,'"One talks money, one talks violence. Make the big one talk, then find their relay tower."',[Hu('Jon Solare','edgebreaker',hubAt('rimgate',110,100)),Df('Brigade relay tower',hubAt('rimgate',100,140),4,['edgeling','aurorastalker'],3,{time:1800})],{x:1,c:3.5},{after:'ao_const1'}),
 AQ('const3','rg_constad','The Brigade General',200,'"The tower named their general. Finish it."',[Hd('edgewarden'),Sl('rimsovereign',1,'The Rim Sovereign'),Tk('rg_constad','"The Brigade is broken. You have my seal."')],{x:1.2,c:4,qi:'constad'},{after:'ao_const2'}),
 // ===== Serpentine armour (one piece per band) =====
 AQ('serp1','hr_toof','Serpentine: the Helm',8,'"Clear the vault\'s warden and I\'ll make you a helm. Only while you\'re young."',[Sl('ixo',1)],{x:0.5,c:1.5,qi:'serpHead'},{mx:25}),
 AQ('serp2','hr_toof','Serpentine: the Sleeve',24,'"The Hush Queen. A sleeve for her."',[Sl('ysra',1)],{x:0.6,c:1.7,qi:'serpArm'},{mx:50}),
 AQ('serp3','hr_toof','Serpentine: the Legwear',44,'"The Ember Sovereign."',[Sl('sovereign',1)],{x:0.7,c:1.9,qi:'serpLegs'},{mx:75}),
 AQ('serp4','hr_toof','Serpentine: the Gloves',74,'"The Storm Engine."',[Sl('stormengine',1)],{x:0.8,c:2.1,qi:'serpHands'},{mx:125}),
 AQ('serp5','hr_toof','Serpentine: the Shoulderplate',124,'"The Heartwood Titan. Last piece."',[Sl('heartwoodtitan',1)],{x:0.9,c:2.4,qi:'serpPad'},{mx:180}),
 // ===== Jack Leg-Chopper's rings (one per profession) =====
 ...Object.keys(JACKR).map(p=>AQ('jack_'+p,'wc_kendra',JACKR[p],131,'"Jack Leg-Chopper took something from every one of us. His clones still carry it. Bring back what was taken from your kind."',[Hu('Jack Leg-Chopper clone','icebulwark',hubAt('whitecrown',120,Object.keys(JACKR).indexOf(p)*25))],{x:0.7,c:2.4,qi:'jack_'+p},{prof:[p]})),
 // ===== Arbiter's weekly missions (AO ICC missions) =====
 AQ('icc1','hr_arbiter','Arbiter: Legion Invasion',30,'"Beat back an invasion, clear a breachship command and its core."',[Iv(1),Sl(['breachcommander_breach1','breachcommander_breach2','breachcommander_breach3'],1,'a Breach Commander'),Sl(['hivecore_breach1','hivecore_breach2','hivecore_breach3'],1,'a Hive Core')],{x:0.8,c:3,qi:'drone',writs:6},{daily:true}),
 AQ('icc2','hr_arbiter','Arbiter: Dust It Off',9,'"The Bastion\'s three. All of them."',[Sl('slagwarden',1),Sl('emberqueen',1),Sl('colossus',1)],{x:0.8,c:3,writs:5},{daily:true,mx:60}),
 AQ('icc3','hr_arbiter','Arbiter: Arena Practice',10,'"Win a duel. Any duel. The Arbiter likes to see it."',[Ar(1)],{x:0.3,c:1.2,writs:2},{daily:true}),
 // ===== CRU jobs =====
 AQ('cru','hr_cru','A Squad Leader',20,'"One of their squad leaders has been tracked down. Leave no witnesses. Bring his token."',[Hu('Enemy squad leader','warden',hubAt('hoarlight',120,150))],{x:0.4,c:2,writs:2},{daily:true}),
 // ===== Rubi-Ka daily missions (Freelancers' Agency) =====
 AQ('d_plasma','hr_agency','Blood Plasma',1,'"Three monster parts for the plasma unit."',[Lt(['skitter','spitter'],'Monster parts',3,0.6,gNear('hr_agency',60,30))],{x:0.2,c:1,writs:1},{daily:true,mx:24}),
 AQ('d_infest','hr_agency','Infestation',2,'"Burrowers under Cinderwell. Lure them up and kill five."',[Ki('vskitter',5,hubAt('cinderwell',50,90))],{x:0.2,c:1,writs:1},{daily:true,mx:25}),
 AQ('d_recycle','hr_agency','Wasteland Recycling',3,'"Scrap off the raiders. Four pieces."',[Lt('raider','Wasteland scrap',4,0.5,hubAt('cinderwell',70,220))],{x:0.2,c:1,writs:1},{daily:true,mx:24}),
 AQ('d_subway','hr_senior','Elite: the Hollowvein',4,'"Elite job. Six miners and their foreman."',[Ki('miner',6),Sl('foreman',1)],{x:0.35,c:1.4,writs:2},{daily:true,mx:25}),
 AQ('d_cyborg','hr_agency','Cyborg Infiltration',25,'"Walk their command centre in costume. Three checkpoints."',[Ex([[...hubAt('hoarlight',90,30),'Checkpoint one'],[...hubAt('hoarlight',100,70),'Checkpoint two'],[...hubAt('hoarlight',95,110),'Checkpoint three']])],{x:0.25,c:1.2,writs:1},{daily:true,mx:50}),
 AQ('d_grid','hr_agency','The Grid',25,'"Routine check on three stations."',[Ex([[...hubAt('farwatch',8,0),'Farwatch terminal'],[...hubAt('hoarlight',8,0),'Hoarlight terminal'],[...hubAt('lanternmoor',8,0),'Lanternmoor terminal']])],{x:0.25,c:1.2,writs:1},{daily:true,mx:50}),
 AQ('d_temple','hr_senior','Elite: the Stillvault',25,'"Three of each in the Stillvault, and the Queen."',[Ki('burrower',3),Ki('frostcaller',3),Ki('sentinel',3),Sl('ysra',1)],{x:0.4,c:1.6,writs:2},{daily:true,mx:60}),
 AQ('d_graffC','hr_agency','Bliss Graffiti',50,'"Deface three clan banners. Quickly."',[Sc('Clan banner',[hubAt('patina',60,20),hubAt('patina',70,50),hubAt('patina',65,80)],{time:600})],{x:0.25,c:1.4,writs:1},{fac:QF_C,daily:true,mx:75}),
 AQ('d_graffA','hr_agency',"Foreman's Graffiti",50,'"Two Combine billboards and their obelisk."',[Sc('Combine billboard',[hubAt('briarwatch',60,200),hubAt('briarwatch',70,230),hubAt('briarwatch',65,260)],{time:600})],{x:0.25,c:1.4,writs:1},{fac:QF_A,daily:true,mx:100}),
 AQ('d_jewel','hr_agency','Jewelry',50,'"Five raw jewels, cut clean."',[Lt(['coilhound','patinamancer','oxidebrute'],'Raw jewel',5,0.4,hubAt('patina',80,140))],{x:0.25,c:1.4,writs:1},{daily:true,mx:74}),
 AQ('d_distress','hr_agency','Distress Signal',50,'"A transport is stuck. Hold until help comes."',[Df('Stranded transport',hubAt('patina',90,300),3,['coilhound','gearpriest'],2)],{x:0.3,c:1.4,writs:1},{daily:true,mx:75}),
 AQ('d_infprep','hr_agency','Infiltration Preparation',50,'"Three genuine parts for the costumes."',[Lt('gearpriest','Augmented wrist',1,0.4),Lt('oxidebrute','Corroded chest plate',1,0.4),Lt('patinamancer','Signet',1,0.4)],{x:0.3,c:1.4,writs:1},{daily:true,mx:90}),
 AQ('d_biomare','hr_senior','Elite: the Oxide Vault',50,'"Three of each, and the Colossus."',[Ki('coilhound',3),Ki('patinamancer',3),Ki('oxidebrute',3),Sl('oxidecolossus',1)],{x:0.45,c:1.8,writs:2},{daily:true,mx:100}),
 AQ('d_hunt','hr_agency','The Hunt',50,'"Any dyna near your level. Bring proof."',[Dy(1)],{x:0.3,c:1.6,writs:2},{daily:true,mx:175}),
 AQ('d_crash','hr_agency','Crash Site',79,'"A crashed ship on the plateau. Clear six squatters."',[Ki(['galehound','tempestadept'],6,hubAt('galehold',90,60))],{x:0.3,c:1.5,writs:1},{daily:true,mx:99}),
 AQ('d_shadows','hr_agency','Embrace the Shadows',79,'"Glowing loot the shades hoard. Get it back."',[F('Glowing loot',hubAt('sunhollow',90,40),2,{t:'bonecrawler',n:3})],{x:0.3,c:1.5,writs:1},{daily:true,mx:99}),
 AQ('d_intrusion','hr_agency','System Intrusion',79,'"Upload the virus to their mainframe."',[Sc('Mainframe',[hubAt('sunhollow',110,150)],{time:900})],{x:0.3,c:1.5,writs:1},{daily:true,mx:99}),
 AQ('d_pirate','hr_agency','Pirate Paradise',79,'"Five data pirates. Give them a taste of their own."',[Ki('sunpriest',5,hubAt('sunhollow',90,260))],{x:0.3,c:1.5,writs:1},{daily:true,mx:100}),
 AQ('d_scavA','hr_agency','Scavenger: the Plateau',79,'"Three pieces of gadgetry the cyborgs won\'t return."',[F('Missing gadgetry',hubAt('galehold',100,200),3,{t:'thunderhulk',n:2})],{x:0.3,c:1.5,writs:1},{daily:true,mx:100}),
 AQ('d_crypt','hr_senior','Elite: the Ossuary of Suns',80,'"The Bone Cantor and Solmaw."',[Sl('bonecantor',1),Sl('solmaw',1)],{x:0.5,c:2,writs:2},{daily:true,mx:110}),
 AQ('d_graffA2','hr_agency','2HO Graffiti',100,'"Three Combine landmarks."',[Sc('Combine landmark',[hubAt('emberline',60,40),hubAt('emberline',70,70),hubAt('emberline',65,100)],{time:600})],{x:0.25,c:1.5,writs:1},{fac:QF_A,daily:true,mx:125}),
 AQ('d_foggy','hr_agency','One Foggy Hill',100,'"Kill the dark ones before they kill the sprout."',[Df('Enigma sprout',hubAt('tidelock',90,60),3,['mirespawn','venomlancer'],2)],{x:0.3,c:1.6,writs:1},{daily:true,mx:130}),
 AQ('d_breakthrough','hr_agency','Scientific Breakthrough',100,'"Carry the hostile program to Rootiron before it eats you."',[Dl('rt_bazzit','Agency NCU analyzer',{time:900})],{x:0.3,c:1.6,writs:1},{daily:true,mx:149}),
 AQ('d_extract','hr_agency','Extraction',100,'"A turncoat wants out. Walk him to safety."',[Es('Turncoat officer',hubAt('rootiron',80,40,true),hubAt('rootiron',20,60,true),{t:'barkseer',n:2})],{x:0.35,c:1.7,writs:1},{daily:true,mx:175}),
 AQ('d_smug','hr_senior','Elite: the Heartwood Hollow',100,'"Five of each, and the Rootking."',[Ki('ironstag',5),Ki('barkseer',5),Sl('rootking',1)],{x:0.5,c:2,writs:2},{daily:true,mx:199}),
 AQ('d_software','hr_agency','Experimental Software',100,'"Deliver this program before it burns out."',[Dl('cr_warden','Experimental software',{time:1500})],{x:0.35,c:1.8,writs:1},{daily:true}),
 AQ('d_cargo','hr_agency','Illegal Cargo',125,'"Crates deep in the Crown country."',[F('Smuggled crate',hubAt('whitecrown',90,100),4,{t:'hoarbinder',n:3})],{x:0.3,c:1.7,writs:1},{daily:true,mx:149}),
 AQ('d_graffC2','hr_agency','Sentinels Graffiti',125,'"Three clan signs at their outpost."',[Sc('Clan sign',[hubAt('whitecrown',60,220),hubAt('whitecrown',70,250),hubAt('whitecrown',65,280)],{time:600})],{x:0.25,c:1.6,writs:1},{fac:QF_C,daily:true,mx:149}),
 AQ('d_rats','hr_agency','Rats!',125,'"Fifteen minutes. Twenty-five of the little ones."',[Ki(['mirespawn','bellgrub','edgeling','rustling'],25,null,{time:900})],{x:0.35,c:1.8,writs:1},{daily:true}),
 AQ('d_sanctum','hr_arbiter','Arbiter: Darkest Sanctum',125,'"Something keeps killing my peacekeepers. Find it."',[Hu('The Sanctum Stalker','prismstalker',hubAt('prismwatch',120,60))],{x:0.5,c:2,writs:2},{daily:true,mx:200}),
 AQ('d_eaves','hr_agency','Eavesdropping',150,'"Their head of security is a double agent. Prove it."',[Hu('Ed Burton','drownedcantor',hubAt('bellwater',110,120))],{x:0.35,c:2,writs:1},{daily:true,mx:175}),
 AQ('d_courier','hr_agency','Mnemonic Courier',150,'"Return this analyzer to its maker in Rimgate. Three hours."',[Dl('rg_ness','Agency NCU analyzer',{time:10800})],{x:0.35,c:2,writs:1},{daily:true}),
 AQ('d_bioware','hr_agency','Black Market Bioware',175,'"Three human parts from their cyborg camp."',[Lt('flamecaller','Harvested body part',3,0.4,hubAt('cinderkeep',100,80))],{x:0.35,c:2,writs:1},{daily:true,mx:200}),
 AQ('d_hideout','hr_agency','Criminal Hideout',175,'"Five criminals on the hideout roofs."',[Ki(['bonecaller','howler'],5,hubAt('galespire',100,140))],{x:0.35,c:2,writs:1},{daily:true,mx:200}),
 AQ('d_intercept','hr_agency','Interception',175,'"A Combine courier is running for the grid. Stop him."',[Hu('Combine courier','starhound',hubAt('craterwatch',110,30))],{x:0.35,c:2,writs:2},{fac:QF_A,daily:true,mx:199}),
 AQ('d_cup','hr_agency','The Cup',175,'"Hand out leaflets in every bar on Kessra. Every one."',[Ex([[...hubAt('farwatch',6,180),'Farwatch bar'],[...hubAt('sunderwatch',6,180),'Sunderwatch bar'],[...hubAt('galehold',6,180),'Galehold bar'],[...hubAt('tidelock',6,180),'Tidelock bar'],[...hubAt('cinderkeep',6,180),'Cinderkeep bar'],[...hubAt('rimgate',6,180),'Rimgate bar']])],{x:0.5,c:2.4,writs:2},{daily:true,mx:199}),
 AQ('d_green','hr_agency','One Green Hill',175,'"Step on the hill. They come. Hold."',[Df('Shiny hill',hubAt('craterwatch',100,150),4,['starhound','voidseer'],2)],{x:0.4,c:2.2,writs:1},{daily:true,mx:200}),
 AQ('d_enigma','hr_agency','Enigma Dogs',175,'"Walk the dog to its trainer. It has opinions."',[Es('Enigma hound',hubAt('galespire',60,200,true),hubAt('galespire',15,220,true),{t:'galeharrier',n:2})],{x:0.35,c:2,writs:1},{daily:true}),
 AQ('d_shop','hr_agency','Basic Shop-Lifter',200,'"Hack four medical terminals. Don\'t get caught."',[Sc('Medical terminal',[hubAt('rimgate',30,40),hubAt('rimgate',35,110),hubAt('rimgate',30,190),hubAt('rimgate',35,260)],{time:900})],{x:0.35,c:2.2,writs:2},{daily:true}),
 AQ('d_graffC3','hr_agency','Four Holes Graffiti',200,'"Three clan landmarks at the edge of the world."',[Sc('Clan landmark',[hubAt('rimgate',70,300),hubAt('rimgate',80,320),hubAt('rimgate',75,340)],{time:600})],{x:0.3,c:2,writs:2},{fac:QF_C,daily:true}),
 AQ('d_scavW','hr_agency','Scavenger: the Worldrim',200,'"Three pieces of gadgetry near their barracks."',[F('Missing gadgetry',hubAt('rimgate',110,80),3,{t:'edgebreaker',n:2})],{x:0.35,c:2.2,writs:2},{daily:true}),
 AQ('d_scoop','hr_agency','Scooplet Outbreak',200,'"Lure them up with the decoy and kill ten."',[Ki('edgeling',10,hubAt('rimgate',100,140))],{x:0.35,c:2.2,writs:2},{daily:true}),
 AQ('d_carbon','hr_agency','Collecting Carbon',1,'"Carbon-rich rocks. Any quality."',[F('Carbon-rich rock',gNear('hr_agency',90,250),3)],{x:0.2,c:1,writs:1},{daily:true,mx:40}),
 AQ('d_pages','hr_agency','Famous Last Words',1,'"An author lost her manuscript around Halden\'s Rest. Six pages."',[F('Manuscript page',gNear('hr_agency',45,120),6)],{x:0.2,c:1,writs:1},{daily:true}),
 AQ('d_towers','hr_agency','Reclaiming the Land',30,'"Tag five tower fields. No fighting required. Probably."',[Ex([[...hubAt('farwatch',140,90),'Tower field'],[...hubAt('hoarlight',140,180),'Tower field'],[...hubAt('lanternmoor',140,270),'Tower field'],[...hubAt('sunderwatch',140,0),'Tower field'],[...hubAt('patina',140,120),'Tower field']])],{x:0.4,c:2,writs:2,vp:20},{daily:true}),
 AQ('d_comp','hr_agency','Killing the Competition',30,'"Three rogue miners selling stolen notum. Faction soldiers protect them."',[Ki(['warden','clanblade','sentry','enforcer'],3,hubAt('lanternmoor',110,200))],{x:0.3,c:1.8,writs:1,vp:10},{daily:true})
]);
function aoKsExports(){return {JACKR};}
