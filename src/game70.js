/* ================= Build DD (2026-12-01, Claude): LEVEL CAP 200 · ten regions in a second outer shell (Lv 101-200) =================
   The world grew 2400 -> 3200 m (game1 XN): a second outer shell (max(|x|,|z|) ~1225-1520) split into ten 36-degree sectors, one region per
   10-level band, running on from the far end of the Riftscar:
     101 Ashfall Steppe (Emberline Post) · 111 Glasswater Mire (Tidelock) · 121 Ironwood Expanse (Rootiron Station) · 131 Frostveil Crown (Whitecrown Hold)
     141 Shardlight Basin (Prismwatch) · 151 The Drowned Choirs (Bellwater Rest) · 161 Embervault Wastes (Cinderkeep) · 171 The Hollow Spires (Galespire)
     181 Starfall Desolation (Craterwatch) · 191 The Worldrim (Rimgate Bastion, and the expansion portal)
   Every band follows Build M's recipe: four or five enemy types (`XNBD()[b].en`, code-built from the shared rigs by `xnBuild`), two bosses, a solo
   dungeon, six camps, props, a hub (quartermaster, contract terminal, bank, Save Point, Conduit), a 4-piece set, a weapon per weapon type, an ocular,
   a relic heart and an exclusive Weave. Each band also has an element (`el`): its enemies deal and resist that damage type (Build DA).
   Team gates: TD_BANDS 100-200 (only 100/150/200 lock levelling since Build FN) (the Riftscar dungeon at 100, then each band's dungeon in team mode). Weave ranks to 200 (the two lines Build M
   extended get five more ranks each), absorb/damage-shield ranks to 200, Tier 8-11 perks, Tiers 8-11 (game2), a dyna per band (game17 data),
   pocket bosses 110-200 (game45 data). Enemy health past 100 (`eHpK`) is extended from the level sims so time-to-kill stays flat.
   Registries are built inside hoisted functions (game5 calls expansionData() -> expansionDataN() before this file runs). Exports `capNExports`. */
function xnBuild(s){return function(){const c=s.c,g2=c[2];let R;
  if(s.rig==='hound'){R=buildHound(c[0],c[1],g2,{lean:0.85,ears:0.3,tail:0.85});for(let i=0;i<3;i++)part(R.g,geoCone,MB(i%2?c[3]||g2:g2),(i-1)*0.2,1.0,-0.2-i*0.15,0.08,0.45,0.08);}
  else if(s.rig==='hum'){R=buildHumanoid(c[0],c[1],g2,c[3]||0x8a7a6a,{robe:c[1],hood:c[0]});xmSpikes(R.g,s.n||4,2.2,0.3,[g2,c[3]||g2],0.06);}
  else if(s.rig==='heavy'){R=buildHumanoid(c[0],c[1],g2,c[3]||0x7a6a62,{heavy:1,bulk:1.1,helm:c[1]});part(R.g,geoBox,M(c[1]),0,1.25,0.3,0.9,1.3,0.1);part(R.g,geoBox,MB(g2),0,1.35,0.36,0.5,0.5,0.05);}
  else if(s.rig==='boss'){R=buildHumanoid(c[0],g2,c[3]||g2,0x8a7a6a,{heavy:1,bulk:1.14,helm:c[1],robe:c[1]});const h=part(R.g,new THREE.TorusGeometry(0.55,0.06,4,20),MB(g2),0,2.45,-0.15,1,1,1);xmSpikes(R.g,6,2.35,0.42,[g2,c[3]||g2],0.1);}
  else if(s.rig==='golem'){R=buildGolem(c[0],c[1],g2);for(let i=0;i<4;i++)part(R.g,geoCone,MB(i%2?c[3]||g2:g2),(i-1.5)*0.4,2.8,-0.3,0.16,0.9,0.16);}
  else if(s.rig==='mauler'){R=buildMauler();retint(R.g,c[0],0.8,g2);xmSpikes(R.g,s.n||6,2.5,0.6,[g2,c[3]||g2],0.14);if(s.big)part(R.g,geoIco,MB(g2),0,2.0,1.2,0.45,0.45,0.45);}
  else if(s.rig==='grub'){R=buildGrub(c[0],c[1],g2);for(let i=1;i<5;i++){const S=R.segs[i];if(S)R.det.push(part(S.sg,cq().spike,MB(i%2?g2:c[3]||g2),0,S.r*0.85,0,0.07,0.34,0.07));}}
  else {R=buildSkitter();retint(R.g,c[0],0.8,g2);part(R.g,geoIco,MB(g2),0,1.0,-0.2,0.3,0.35,0.3);}
  return R;};}
function XNBD(){if(XNBD.c)return XNBD.c;const E=(k,name,rig,c,o)=>Object.assign({k,name,rig,c},o);const C=XNBD.c=[
  {rid:'ashfall',el:'fire',acc:0xff8a3a,acc2:0xffd27a,col:[0x5e5854,0x34302c],
    en:[E('ashprowler','Ash Prowler','hound',[0x5a524e,0x2a2422,0xff8a3a,0xffd27a],{ai:'blink',hp:78,dmg:12,desc:'An ember-eyed hound that blinks through the ash fall'}),
      E('cinderhierophant','Cinder Hierophant','hum',[0x4a3a34,0x2a1e1a,0xff8a3a,0x9a7a6a],{ai:'kite',hp:58,dmg:11,ranged:true,desc:'Keeps its distance and calls down burning cinders'}),
      E('slagcrusher','Slag Crusher','golem',[0x5a504a,0x2a2220,0xff6a1a],{ai:'charge',hp:170,dmg:19,desc:'Winds up, then charges through the ash'}),
      E('emberwarden','Ember Warden','heavy',[0x6a5e58,0x3a302c,0xff8a3a],{ai:'ward',hp:104,dmg:8,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    boss:[{k:'ashmarshal',name:'Ash-Marshal Kesra',b:xnBuild({rig:'boss',c:[0x4a3a34,0x2a1e1a,0xff8a3a,0xffd27a]}),hp:1620,dmg:20,sc:1.8,intro:'She leaps through the ash to you. Keep moving!',
        mech:[['blinkslam','Ember Leap'],['pools','Ashfall'],['adds','Prowler Pack','ashprowler']]},
      {k:'pyrewyrm',name:'The Pyre Wyrm',b:xnBuild({rig:'mauler',c:[0x4a2a22,0x2a1612,0xff6a1a,0xffd27a],n:8,big:1}),hp:1900,dmg:21,sc:2.05,intro:'When it breathes, run IN to the cool ring at its feet!',
        mech:[['nova','Pyre Breath'],['cross','Fire Lines'],['adds','Hierophants','cinderhierophant'],['enrage','White Heat']]}],
    dun:{id:'ashkeep',name:'Ashkeep Bastion',sub:'A burnt-out Combine fortress under the Ashfall Steppe',desc:'The last Combine fort of the Steppe burned for a hundred years and is still warm. Ash-Marshal Kesra holds its walls, and the Pyre Wyrm sleeps in the furnace below.',
      tex:'panel',lay:['hall','machine','forge','machine','arena','shaft','machine','arena'],cor:['gate','corr','vents','plates','corr','gate','corr'],
      rooms:['Burnt Gate','Muster Hall','The Cinder Forge','Signal Gallery','The Marshal\'s Yard','Ash Shaft','Furnace Stair','The Pyre Furnace'],
      floor:0x4a4440,wall:0x5a5048,trim:0x2a2220,fog:0x2e2420,sky:[0x2a1a14,0xff8a3a],water:0x8a3a1a,name2:'Scorched fortress halls, ember light'},
    set:['Ashmarshal',['Ashmarshal Helm','Ashmarshal Cuirass','Ashmarshal Gauntlets','Ashmarshal Greaves']],
    w:['Emberline Sidearm',"Kesra's Brand",'Steppe Longrifle','Ashstorm Scattergun','Twin Embers','Rod of Cinders','Ashwind Bow','Pyre-Heart Emitter'],lens:'Ashsight Lens',relic:'Heart of the Pyre Wyrm',
    xw:{id:'ashtempest',name:'Ash Tempest',icon:'🌋',color:0xff8a3a,txt:'a whirl of burning ash'},
    props:[['trunk',0x2a2422,0x4a3e38,'dead trees'],['rock',0x5a5450,0x6a625e,'ash boulders'],['crystal',0xff8a3a,0xffd27a,'embers'],['ruin',0x4a4440,0x6a5e58,'fort ruins']]},
  {rid:'glassmire',el:'chem',acc:0x3affd8,acc2:0x9affe0,col:[0x3e6a66,0x22403e],
    en:[E('glassmaw','Glassmaw','grub',[0x3e6a66,0x1e3a36,0x3affd8,0x9affe0],{ai:'burrow',hp:80,dmg:13,desc:'Acid-jawed: burrows under the glass flats and bursts up beneath you'}),
      E('brinesinger','Brine Singer','hum',[0x2e5a56,0x1e3a36,0x3affd8,0x8a9a8a],{ai:'heal',hp:58,dmg:8,ranged:true,desc:'Heals the most wounded enemy nearby. Kill it first'}),
      E('mirebloat','Mire Bloat','mauler',[0x3e5a3e,0x223a22,0x9aff6a],{ai:'split',split:'mirespawn',hp:165,dmg:19,dt:'poison',desc:'Bursts into two Mirespawn when it dies'}),
      E('mirespawn','Mirespawn','skitter',[0x4a6a4a,0x223a22,0x9aff6a],{hp:40,dmg:9,small:true,dt:'poison'}),
      E('venomlancer','Venom Lancer','hum',[0x3e5a4a,0x1e3a2a,0x9aff6a,0x8a9a7a],{ai:'chill',hp:62,dmg:12,ranged:true,dt:'poison',desc:'Every hit snares you in venom; four stacks pin you in place'})],
    boss:[{k:'tidemother',name:'The Tidemother',b:xnBuild({rig:'boss',c:[0x2e5a56,0x1e3a36,0x3affd8,0x9affe0]}),hp:1660,dmg:20,sc:1.85,intro:'Acid Tide falls on you. Keep moving, and kill her Brine Singers first!',
        mech:[['pools','Acid Tide'],['adds','Brine Choir','brinesinger'],['blinkslam','Undertow'],['enrage','Riptide']]},
      {k:'glassleviathan',name:'The Glass Leviathan',b:xnBuild({rig:'mauler',c:[0x3e6a66,0x1e3a36,0x3affd8,0x9affe0],n:8,big:1}),hp:1940,dmg:21,sc:2.1,intro:'Acid lines burst out from it. Stand in the gaps!',
        mech:[['cross','Shatter Lines'],['slam','Leviathan Maw'],['adds','Glassmaw Brood','glassmaw'],['enrage','Breach']]}],
    dun:{id:'sunkenlock',name:'The Sunken Lock',sub:'A flooded Combine sea-lock under the Glasswater Mire',desc:'The great lock that once held back the glass sea now lets it in. The Tidemother sings in its pump halls, and the Glass Leviathan circles the flooded basin at the bottom.',
      tex:'panel',lay:['hall','flooded','machine','flooded','arena','machine','flooded','arena'],cor:['gate','vents','corr','bridge','corr','plates','corr'],
      rooms:['Lock Gate','Spillway','Pump Hall','Brine Tanks','The Choir Basin','Valve Gallery','Floodway','The Leviathan Pool'],
      floor:0x3a504c,wall:0x4a625e,trim:0x1e3a36,fog:0x1e3a38,sky:[0x123430,0x3affd8],water:0x2a8a7a,name2:'Flooded sea-lock, teal glass light'},
    set:['Tidebound',['Tidebound Mask','Tidebound Coat','Tidebound Grips','Tidebound Waders']],
    w:['Brine Pistol','Tidecutter','Mire Longrifle','Floodgate Scattergun','Twin Tides','Rod of the Lock','Glasswater Bow','Acid-Heart Emitter'],lens:'Tideglass Lens',relic:'Heart of the Leviathan',
    xw:{id:'acidsurge',name:'Acid Surge',icon:'🧪',color:0x3affd8,txt:'a wave of acid glass'},
    props:[['shard',0x3affd8,0x9affe0,'glass shards'],['rock',0x3e6a66,0x5a8a86,'glass slabs'],['reed',0x2e5a46,0x4a7a5a,'reeds'],['crystal',0x3affd8,0x9affe0,'glow buds']]},
  {rid:'ironwood',el:'melee',acc:0xd8b060,acc2:0xffe08a,col:[0x5a5048,0x34302c],
    en:[E('ironstag','Iron Stag','hound',[0x6a5a48,0x3a3028,0xd8b060,0xffe08a],{ai:'charge',hp:150,dmg:18,desc:'Lowers its iron antlers, then charges between the trunks'}),
      E('barkseer','Barkseer','hum',[0x5a4a3a,0x34281e,0xd8b060,0x8a7a6a],{ai:'heal',hp:56,dmg:7,ranged:true,dt:'poison',desc:'Heals the most wounded enemy nearby with sap. Kill it first'}),
      E('rustboar','Rustboar','mauler',[0x6a4a32,0x3a2a1a,0xd8b060],{ai:'split',split:'rustling',hp:160,dmg:18,desc:'Bursts into two Rustlings when it dies'}),
      E('rustling','Rustling','skitter',[0x6a4a32,0x3a2a1a,0xd8b060],{hp:40,dmg:9,small:true}),
      E('treewarden','Treewarden','golem',[0x4a4038,0x2a241e,0xd8b060],{ai:'ward',hp:110,dmg:9,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    boss:[{k:'rootking',name:'Ossic the Rootking',b:xnBuild({rig:'boss',c:[0x5a4a3a,0x34281e,0xd8b060,0xffe08a]}),hp:1700,dmg:21,sc:1.9,intro:'He steps through the roots to you. Watch your back!',
        mech:[['blinkslam','Root Step'],['pools','Iron Seed Fall'],['adds','Stag Herd','ironstag']]},
      {k:'heartwoodtitan',name:'The Heartwood Titan',b:xnBuild({rig:'golem',c:[0x4a3a2a,0x2a1e14,0xd8b060,0xffe08a]}),hp:1980,dmg:22,sc:2.15,intro:'When it roots, run IN to the clearing at its feet!',
        mech:[['nova','Rootquake'],['cross','Splinter Lines'],['adds','Treewardens','treewarden'],['enrage','Heartrot']]}],
    dun:{id:'heartwood',name:'The Heartwood Hollow',sub:'A hollow under the oldest iron tree of the Expanse',desc:'Under the biggest tree in the Ironwood the roots open into halls. Ossic the Rootking keeps the hollow, and the Heartwood Titan is the tree\'s own heart, walking.',
      tex:'rock',lay:['hall','cavern','garden','cavern','arena','chasm','garden','arena'],cor:['corr','bridge','gate','plates','corr','vents','corr'],
      rooms:['Root Gate','Sap Galleries','Iron Grove','Rings of the Tree','The Rootking\'s Hall','The Hollow Drop','Seed Vault','The Heartwood'],
      floor:0x4a3e34,wall:0x5a4a3e,trim:0x2a1e14,fog:0x2a2218,sky:[0x2a2014,0xd8b060],water:0x6a5a2a,name2:'Root-woven halls, amber sap light'},
    set:['Ironbark',['Ironbark Helm','Ironbark Hauberk','Ironbark Gauntlets','Ironbark Greaves']],
    w:['Rootiron Pistol',"Ossic's Axe",'Expanse Longrifle','Splinter Scattergun','Twin Thorns','Rod of Rings','Heartwood Bow','Sap-Heart Emitter'],lens:'Grainsight Lens',relic:'Heart of the Titan',
    xw:{id:'ironsplinter',name:'Iron Splinter',icon:'🪵',color:0xd8b060,txt:'a storm of iron splinters'},
    props:[['trunk',0x4a3e34,0x6a5a48,'iron trunks'],['canopy',0x6a4a32,0x8a6a42,'rust canopies'],['rock',0x5a5048,0x6a6058,'stones'],['crystal',0xd8b060,0xffe08a,'sap lamps']]},
  {rid:'frostcrown',el:'cold',acc:0x8ae8ff,acc2:0xeaffff,col:[0xb8c8d8,0x7a8ea2],
    en:[E('rimewolf','Rime Wolf','hound',[0xd8e4ee,0x8a9eb2,0x8ae8ff,0xeaffff],{ai:'blink',hp:80,dmg:13,desc:'A frost-furred wolf that blinks across the ice'}),
      E('glaciermagus','Glacier Magus','hum',[0xa8bccc,0x6a7e92,0x8ae8ff,0xc8d4e0],{ai:'kite',hp:60,dmg:11,ranged:true,desc:'Keeps its distance and drops ice circles'}),
      E('icebulwark','Ice Bulwark','golem',[0xc8d8e8,0x7a8ea2,0x8ae8ff],{ai:'charge',hp:175,dmg:19,desc:'Winds up, then charges across the glacier'}),
      E('hoarbinder','Hoarbinder','hum',[0x8aa0b4,0x5a6e82,0x8ae8ff,0xb8c8d8],{ai:'chill',hp:64,dmg:12,ranged:true,desc:'Every hit chills you; four stacks freeze you in place'})],
    boss:[{k:'crownwarden',name:'The Crown Warden',b:xnBuild({rig:'boss',c:[0xc8d8e8,0x7a8ea2,0x8ae8ff,0xeaffff]}),hp:1720,dmg:21,sc:1.9,intro:'Frost circles fall on you. Keep moving!',
        mech:[['pools','Hailfall'],['adds','Glacier Magi','glaciermagus'],['blinkslam','Frost Step'],['enrage','Deep Winter']]},
      {k:'whitewyrm',name:'The White Wyrm',b:xnBuild({rig:'mauler',c:[0xd8e4ee,0x8a9eb2,0x8ae8ff,0xeaffff],n:8,big:1}),hp:2000,dmg:22,sc:2.15,intro:'When it breathes frost, run IN to its feet!',
        mech:[['nova','Frost Breath'],['cross','Icicle Lines'],['adds','Rime Pack','rimewolf'],['enrage','Avalanche']]}],
    dun:{id:'crownvault',name:'The Crown Vault',sub:'A frozen Combine observatory on the roof of the world',desc:'The observatory that watched the sky from the Crown froze with its crew inside. The Crown Warden still guards the dome, and the White Wyrm nests in the ice under it.',
      tex:'ice',lay:['hall','cavern','shaft','nave','arena','chasm','cavern','arena'],cor:['gate','bridge','corr','vents','bridge','corr','gate'],
      rooms:['Frozen Gate','Ice Galleries','The Long Shaft','Star Nave','The Warden\'s Dome','The Crevasse','Wyrm Tunnels','The White Nest'],
      floor:0xa8bccc,wall:0xc8d8e8,trim:0x5a6e82,fog:0x8a9eb2,sky:[0x3a5a7a,0x8ae8ff],water:0x5aa8d8,name2:'Frozen observatory, blue ice glow'},
    set:['Whitecrown',['Whitecrown Circlet','Whitecrown Mantle','Whitecrown Mitts','Whitecrown Boots']],
    w:['Frostbite Pistol','Wardenblade','Crown Longrifle','Hailstorm Scattergun','Twin Icicles','Rod of the Dome','Whitewind Bow','Rime-Heart Emitter'],lens:'Hoarsight Lens',relic:'Heart of the White Wyrm',
    xw:{id:'whiteout',name:'Whiteout',icon:'❄️',color:0x8ae8ff,txt:'a blinding blizzard'},
    props:[['spire',0xc8d8e8,0xeaf4fa,'ice spires'],['rock',0x9aaec2,0xb8c8d8,'frozen boulders'],['crystal',0x8ae8ff,0xeaffff,'ice crystals'],['shard',0xc8e8ff,0xeaffff,'icicles']]},
  {rid:'shardlight',el:'rad',acc:0xff7af0,acc2:0xffc8f8,col:[0x4a4a6a,0x2a2a44],
    en:[E('prismstalker','Prism Stalker','hound',[0x5a4a7a,0x2a2244,0xff7af0,0xffc8f8],{ai:'blink',hp:80,dmg:13,desc:'Bends the light around itself and strikes from behind'}),
      E('shardseer','Shardseer','hum',[0x4a3a6a,0x2a2244,0xff7af0,0x8a7a9a],{ai:'kite',hp:60,dmg:11,ranged:true,desc:'Keeps its distance and drops crystal circles'}),
      E('geodebrute','Geode Brute','golem',[0x5a5a7a,0x2a2a44,0xff7af0],{ai:'charge',hp:175,dmg:20,desc:'Winds up, then charges across the basin'}),
      E('lightwarden','Lightwarden','heavy',[0x6a5a8a,0x3a2a54,0xff7af0],{ai:'ward',hp:110,dmg:9,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    boss:[{k:'prismqueen',name:'Queen Ysolde of the Prism',b:xnBuild({rig:'boss',c:[0x5a4a7a,0x2a2244,0xff7af0,0xffc8f8]}),hp:1740,dmg:21,sc:1.9,intro:'She steps through the light to you. Watch your back!',
        mech:[['blinkslam','Refraction Step'],['pools','Shard Rain'],['adds','Shardseers','shardseer']]},
      {k:'radiantmonolith',name:'The Radiant Monolith',b:xnBuild({rig:'golem',c:[0x4a4a6a,0x2a2a44,0xff7af0,0xffc8f8]}),hp:2020,dmg:22,sc:2.2,intro:'When it flares, run IN to the shadow at its feet!',
        mech:[['nova','Flare'],['cross','Beam Lines'],['adds','Lightwardens','lightwarden'],['enrage','Overcharge']]}],
    dun:{id:'prismdeep',name:'The Prism Deep',sub:'A crystal mine at the bottom of the Shardlight crater',desc:'The Combine mined the crater for light-crystal until the crystal started mining them. Queen Ysolde rules the galleries, and the Radiant Monolith is the vein itself.',
      tex:'rock',lay:['hall','cavern','shaft','cavern','arena','chasm','cavern','arena'],cor:['gate','corr','lasers','bridge','corr','vents','corr'],
      rooms:['Mine Gate','Crystal Galleries','The Drop','Refraction Halls','The Queen\'s Facet','Shard Chasm','Light Vein','The Monolith'],
      floor:0x3a3a54,wall:0x4a4a6a,trim:0x2a2244,fog:0x2a2238,sky:[0x2a1438,0xff7af0],water:0x8a3aa8,name2:'Crystal galleries, magenta light'},
    set:['Prismward',['Prismward Visor','Prismward Shell','Prismward Grips','Prismward Treads']],
    w:['Facet Pistol',"Ysolde's Edge",'Basin Longrifle','Prism Scattergun','Twin Facets','Rod of Light','Shardlight Bow','Prism-Heart Emitter'],lens:'Prismsight Lens',relic:'Heart of the Monolith',
    xw:{id:'prismbreak',name:'Prism Break',icon:'💎',color:0xff7af0,txt:'a burst of splintered light'},
    props:[['crystal',0xff7af0,0xffc8f8,'crystals'],['spire',0x6a5a8a,0x8a7aaa,'crystal spires'],['rock',0x4a4a6a,0x5a5a7a,'basin stones'],['shard',0xff9af4,0xffc8f8,'glints']]},
  {rid:'drowned',el:'poison',acc:0x9affc8,acc2:0xe0fff0,col:[0x3a5a5a,0x203a3a],
    en:[E('drownedcantor','Drowned Cantor','hum',[0x3a5a54,0x203a36,0x9affc8,0x7a8a82],{ai:'heal',hp:60,dmg:8,ranged:true,desc:'Heals the most wounded enemy nearby. Kill it first'}),
      E('bellgrub','Bellgrub','grub',[0x4a6a5a,0x22403a,0x9affc8],{ai:'burrow',hp:84,dmg:13,desc:'Burrows through the silt and bursts up beneath you'}),
      E('bloatbell','Bloatbell','mauler',[0x3a5a4a,0x203a2a,0x9affc8],{ai:'split',split:'silthatch',hp:168,dmg:19,desc:'Bursts into two Silthatches when it dies'}),
      E('silthatch','Silthatch','skitter',[0x4a6a5a,0x22403a,0x9affc8],{hp:42,dmg:9,small:true}),
      E('tidewraith','Tidewraith','hum',[0x2a4a44,0x102a26,0x9affc8,0x6a7a72],{ai:'chill',hp:64,dmg:12,ranged:true,desc:'Every hit drags you down; four stacks pin you in place'})],
    boss:[{k:'bellmother',name:'The Bell-Mother',b:xnBuild({rig:'boss',c:[0x3a5a54,0x203a36,0x9affc8,0xe0fff0]}),hp:1760,dmg:21,sc:1.9,intro:'Blight circles fall on you. Keep moving, and kill her Cantors first!',
        mech:[['pools','Blight Toll'],['adds','Drowned Choir','drownedcantor'],['blinkslam','Undertow'],['enrage','Last Toll']]},
      {k:'sunkenhymn',name:'The Sunken Hymn',b:xnBuild({rig:'mauler',c:[0x2a4a44,0x102a26,0x9affc8,0xe0fff0],n:8,big:1}),hp:2040,dmg:22,sc:2.2,intro:'Lines of poisoned water burst from it. Stand in the gaps!',
        mech:[['cross','Floodlines'],['slam','Drowning Maw'],['adds','Bellgrubs','bellgrub'],['enrage','Crescendo']]}],
    dun:{id:'bellcathedral',name:'The Bell Cathedral',sub:'A drowned cathedral at the heart of the Drowned Choirs',desc:'Its bells still ring under the flood. The Bell-Mother leads the drowned choir, and the Sunken Hymn is the song itself, given a body.',
      tex:'flag',lay:['hall','nave','flooded','nave','arena','flooded','nave','arena'],cor:['gate','corr','bridge','corr','vents','bridge','corr'],
      rooms:['Flooded Narthex','The Long Nave','Bell Cistern','Choir Loft','The Mother\'s Chancel','Drowned Crypt','The Belfry Stair','The Sunken Choir'],
      floor:0x3a4a44,wall:0x4a5a54,trim:0x203a36,fog:0x1e3430,sky:[0x123028,0x9affc8],water:0x2a7a5a,name2:'Drowned cathedral, green bell-light'},
    set:['Bellwarden',['Bellwarden Hood','Bellwarden Robe','Bellwarden Wraps','Bellwarden Sandals']],
    w:['Toll Pistol','Choirblade','Flood Longrifle','Bell Scattergun','Twin Tolls','Rod of Hymns','Drowned Bow','Hymn-Heart Emitter'],lens:'Floodsight Lens',relic:'Heart of the Sunken Hymn',
    xw:{id:'blighttoll',name:'Blight Toll',icon:'🔔',color:0x9affc8,txt:'a poisoned bell-wave'},
    props:[['ruin',0x4a5a54,0x6a7a74,'bell towers'],['reed',0x2e5a46,0x4a7a5a,'drowned reeds'],['rock',0x3a5a5a,0x4a6a6a,'silt stones'],['crystal',0x9affc8,0xe0fff0,'bell-lights']]},
  {rid:'emberwaste',el:'fire',acc:0xff4a1a,acc2:0xffb040,col:[0x4a2a22,0x2a1612],
    en:[E('magmahound','Magma Hound','hound',[0x5a2a1a,0x2a1208,0xff4a1a,0xffb040],{ai:'blink',hp:82,dmg:14,desc:'A molten hound that bursts out of the fire channels'}),
      E('flamecaller','Flamecaller','hum',[0x5a2a1a,0x2a1208,0xff4a1a,0x9a6a5a],{ai:'kite',hp:60,dmg:12,ranged:true,desc:'Keeps its distance and drops fire circles'}),
      E('basaltbrute','Basalt Brute','golem',[0x3a2a26,0x1a1210,0xff4a1a],{ai:'charge',hp:180,dmg:20,desc:'Winds up, then charges across the basalt'}),
      E('cinderbinder','Cinderbinder','heavy',[0x4a2a22,0x2a1612,0xff4a1a],{ai:'ward',hp:112,dmg:9,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    boss:[{k:'vaultlord',name:'Vault-Lord Agramon',b:xnBuild({rig:'boss',c:[0x5a2a1a,0x2a1208,0xff4a1a,0xffb040]}),hp:1780,dmg:22,sc:1.95,intro:'He leaps through the fire to you. Keep moving!',
        mech:[['blinkslam','Magma Leap'],['pools','Fire Rain'],['adds','Magma Hounds','magmahound']]},
      {k:'emberdrake',name:'The Ember Drake',b:xnBuild({rig:'mauler',c:[0x4a2a22,0x2a1612,0xff4a1a,0xffb040],n:8,big:1}),hp:2060,dmg:23,sc:2.2,intro:'When it roars, run IN to the cool ring at its feet!',
        mech:[['nova','Inferno Roar'],['cross','Magma Lines'],['adds','Flamecallers','flamecaller'],['enrage','Eruption']]}],
    dun:{id:'embervault',name:'The Embervault',sub:'A Combine geothermal vault under the Embervault Wastes',desc:'The vault that drew power from the fire rivers now drowns in them. Vault-Lord Agramon rules its forges, and the Ember Drake swims the magma at the bottom.',
      tex:'basalt',lay:['hall','forge','machine','forge','arena','shaft','forge','arena'],cor:['gate','vents','corr','bridge','corr','vents','corr'],
      rooms:['Vault Gate','Fire Channel','Turbine Hall','The Slag Forge','The Vault-Lord\'s Throne','Magma Shaft','Drake Tunnels','The Ember Pool'],
      floor:0x3a2a26,wall:0x4a322a,trim:0x1a1210,fog:0x2a1410,sky:[0x2a0e08,0xff4a1a],water:0xff4a1a,name2:'Basalt forge halls, rivers of fire'},
    set:['Embervault',['Embervault Helm','Embervault Plate','Embervault Fists','Embervault Sabatons']],
    w:['Magma Pistol',"Agramon's Cleaver",'Waste Longrifle','Eruption Scattergun','Twin Flames','Rod of Magma','Fireline Bow','Magma-Heart Emitter'],lens:'Fireglass Lens',relic:'Heart of the Ember Drake',
    xw:{id:'magmaburst',name:'Magma Burst',icon:'🔥',color:0xff4a1a,txt:'a fountain of magma'},
    props:[['rock',0x2a1a16,0x3a2620,'basalt'],['spire',0x3a2a26,0x4a3630,'basalt columns'],['crystal',0xff4a1a,0xffb040,'fire vents'],['shard',0xff6a2a,0xffb040,'embers']]},
  {rid:'spires',el:'melee',acc:0xffe08a,acc2:0xfff4d0,col:[0xa89a7a,0x6a5e4a],
    en:[E('galeharrier','Gale Harrier','skitter',[0xb8a888,0x6a5e4a,0xffe08a],{ai:'blink',hp:80,dmg:13,dt:'energy',desc:'Rides the gale to strike from behind'}),
      E('bonecaller','Bonecaller','hum',[0xc8b898,0x8a7a60,0xffe08a,0xb8a888],{ai:'heal',hp:58,dmg:8,ranged:true,dt:'rad',desc:'Heals the most wounded enemy nearby. Kill it first'}),
      E('spireback','Spireback','mauler',[0xb8a888,0x6a5e4a,0xffe08a],{ai:'charge',hp:178,dmg:20,desc:'Lowers its horned back, then charges'}),
      E('howler','Howler','hound',[0xd8c8a8,0x8a7a60,0xffe08a,0xfff4d0],{ai:'chill',hp:66,dmg:12,dt:'energy',desc:'Every howl staggers you; four stacks pin you in place'})],
    boss:[{k:'spirekeeper',name:'The Spirekeeper',b:xnBuild({rig:'boss',c:[0xc8b898,0x8a7a60,0xffe08a,0xfff4d0]}),hp:1800,dmg:22,sc:1.95,intro:'Bone circles fall on you. Keep moving, and kill his Bonecallers first!',
        mech:[['pools','Bonefall'],['adds','Bonecallers','bonecaller'],['blinkslam','Gale Step'],['enrage','Howling Gale']]},
      {k:'hollowcolossus',name:'The Hollow Colossus',b:xnBuild({rig:'golem',c:[0xd8c8a8,0x8a7a60,0xffe08a,0xfff4d0]}),hp:2080,dmg:23,sc:2.25,intro:'Lines of wind burst from it. Stand in the gaps!',
        mech:[['cross','Gale Lines'],['slam','Colossus Stamp'],['adds','Spirebacks','spireback'],['enrage','Shatterwind']]}],
    dun:{id:'hollowspire',name:'The Hollow Spire',sub:'The tallest of the bone towers, hollowed into a fortress',desc:'Wind howls through every room of the tallest spire. The Spirekeeper guards its stair, and the Hollow Colossus sleeps at the top, where the wind is born.',
      tex:'flag',lay:['hall','shaft','nave','shaft','arena','outdoor','nave','arena'],cor:['gate','corr','bridge','corr','bridge','gate','corr'],
      rooms:['Spire Gate','The Wind Stair','Bone Nave','The Hollow Shaft','The Keeper\'s Landing','The Open Ledge','Gale Chapel','The Crown of Winds'],
      floor:0x8a7a60,wall:0xa89a7a,trim:0x5a4e3a,fog:0x8a7a60,sky:[0x6a5a40,0xffe08a],water:0x8a8a6a,name2:'Bone tower halls, pale wind-light'},
    set:['Galebone',['Galebone Mask','Galebone Vest','Galebone Gloves','Galebone Striders']],
    w:['Gale Pistol','Bonereaver','Spire Longrifle','Gust Scattergun','Twin Gales','Rod of Winds','Howling Bow','Wind-Heart Emitter'],lens:'Galesight Lens',relic:'Heart of the Colossus',
    xw:{id:'shatterwind',name:'Shatterwind',icon:'🌪️',color:0xffe08a,txt:'a cutting whirlwind'},
    props:[['spire',0xd8c8a8,0xeee6d0,'bone spires'],['arch',0xc8b898,0xe0d4b8,'rib arches'],['rock',0xa89a7a,0xb8aa8a,'wind stones'],['reed',0xc8b070,0xd8c890,'dry grass']]},
  {rid:'starfall',el:'rad',acc:0x9a8aff,acc2:0xd8d0ff,col:[0x2e2e3e,0x16161e],
    en:[E('starhound','Starhound','hound',[0x3a3a4e,0x16161e,0x9a8aff,0xd8d0ff],{ai:'blink',hp:84,dmg:14,desc:'A star-iron hound that blinks between the craters'}),
      E('voidseer','Voidseer','hum',[0x2e2e3e,0x16161e,0x9a8aff,0x6a6a7a],{ai:'kite',hp:62,dmg:12,ranged:true,desc:'Keeps its distance and calls down star circles'}),
      E('meteorbrute','Meteor Brute','golem',[0x3a3a4a,0x16161e,0x9a8aff],{ai:'charge',hp:182,dmg:21,desc:'Winds up, then charges across the craters'}),
      E('starwarden','Starwarden','heavy',[0x3a3a4e,0x1e1e2a,0x9a8aff],{ai:'ward',hp:114,dmg:9,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    boss:[{k:'fallenherald',name:'The Fallen Herald',b:xnBuild({rig:'boss',c:[0x3a3a4e,0x16161e,0x9a8aff,0xd8d0ff]}),hp:1820,dmg:22,sc:1.95,intro:'He falls from the sky to you. Watch your back!',
        mech:[['blinkslam','Starfall Step'],['pools','Meteor Shower'],['adds','Starhounds','starhound']]},
      {k:'craterheart',name:'The Crater Heart',b:xnBuild({rig:'golem',c:[0x2e2e3e,0x16161e,0x9a8aff,0xd8d0ff]}),hp:2100,dmg:23,sc:2.3,intro:'When it pulses, run IN to its feet!',
        mech:[['nova','Impact Pulse'],['cross','Star Lines'],['adds','Starwardens','starwarden'],['enrage','Supernova']]}],
    dun:{id:'craterdeep',name:'The Crater Deep',sub:'The impact crater of the great fall, and what landed in it',desc:'Something fell here and burrowed. The Fallen Herald guards the tunnels it made, and the Crater Heart still beats at the bottom.',
      tex:'basalt',lay:['hall','cavern','shaft','machine','arena','chasm','cavern','arena'],cor:['gate','corr','lasers','bridge','corr','vents','corr'],
      rooms:['Crater Rim','Impact Tunnels','The Drop','Star-Iron Works','The Herald\'s Hollow','The Deep Rift','Molten Core Path','The Crater Heart'],
      floor:0x2a2a36,wall:0x3a3a4a,trim:0x16161e,fog:0x1a1a28,sky:[0x14142a,0x9a8aff],water:0x5a4aa8,name2:'Star-iron tunnels, violet glow'},
    set:['Starforged',['Starforged Helm','Starforged Plate','Starforged Gauntlets','Starforged Greaves']],
    w:['Starfire Pistol',"Herald's Fall",'Crater Longrifle','Meteor Scattergun','Twin Stars','Rod of the Fall','Starfall Bow','Star-Heart Emitter'],lens:'Starsight Lens',relic:'Heart of the Crater',
    xw:{id:'starfallw',name:'Falling Star',icon:'☄️',color:0x9a8aff,txt:'a falling star'},
    props:[['rock',0x2a2a36,0x3a3a4a,'star-iron'],['spire',0x3a3a4e,0x4a4a5e,'impact shards'],['crystal',0x9a8aff,0xd8d0ff,'star glass'],['shard',0x8a7aff,0xd8d0ff,'stardust']]},
  {rid:'worldrim',el:'energy',acc:0x5affb0,acc2:0xb0fff0,col:[0x24303e,0x101820],
    en:[E('aurorastalker','Aurora Stalker','hound',[0x2a3a4a,0x101820,0x5affb0,0xb0fff0],{ai:'blink',hp:86,dmg:14,desc:'Rides the aurora down to strike from behind'}),
      E('rimeseer','Rimseer','hum',[0x24303e,0x101820,0x5affb0,0x6a7a8a],{ai:'heal',hp:62,dmg:8,ranged:true,desc:'Heals the most wounded enemy nearby. Kill it first'}),
      E('edgebreaker','Edgebreaker','mauler',[0x2a3a4a,0x101820,0x5affb0],{ai:'split',split:'edgeling',hp:176,dmg:21,desc:'Bursts into two Edgelings when it dies'}),
      E('edgeling','Edgeling','skitter',[0x2a3a4a,0x101820,0x5affb0],{hp:44,dmg:10,small:true}),
      E('surgecaster','Surgecaster','hum',[0x24303e,0x101820,0x5affb0,0x8a9aaa],{ai:'chill',hp:66,dmg:13,ranged:true,desc:'Every shock numbs you; four stacks pin you in place'})],
    boss:[{k:'rimsovereign',name:'The Rim Sovereign',b:xnBuild({rig:'boss',c:[0x2a3a4a,0x101820,0x5affb0,0xb0fff0]}),hp:1840,dmg:23,sc:2.0,intro:'Aurora circles fall on you. Keep moving, and kill the Rimseers first!',
        mech:[['pools','Aurora Fall'],['adds','Rimseers','rimeseer'],['blinkslam','Edge Step'],['enrage','Polar Storm']]},
      {k:'worldserpent',name:'The World Serpent',b:xnBuild({rig:'mauler',c:[0x24303e,0x101820,0x5affb0,0xb0fff0],n:10,big:1}),hp:2140,dmg:24,sc:2.35,intro:'Lines of light burst from it. Stand in the gaps!',
        mech:[['cross','Aurora Lines'],['slam','Serpent Coil'],['adds','Edgebreakers','edgebreaker'],['enrage','World\'s End']]}],
    dun:{id:'rimfortress',name:'The Rim Fortress',sub:'A Combine fortress carved into the cliffs at the edge of the world',desc:'The last fortress before the edge of the world watched for something beyond it. The Rim Sovereign still holds it, and the World Serpent coils in the cliffs below.',
      tex:'panel',lay:['hall','machine','outdoor','machine','arena','chasm','machine','arena'],cor:['gate','lasers','bridge','corr','bridge','vents','gate'],
      rooms:['Rim Gate','Watch Halls','The Cliff Walk','Signal Engine','The Sovereign\'s Hall','The Edge','Serpent Stair','The Serpent\'s Coil'],
      floor:0x24303e,wall:0x34404e,trim:0x101820,fog:0x14202a,sky:[0x0a1a2a,0x5affb0],water:0x2a8aaa,name2:'Cliff fortress, aurora light'},
    set:['Rimwatch',['Rimwatch Helm','Rimwatch Coat','Rimwatch Gauntlets','Rimwatch Boots']],
    w:['Aurora Pistol','Edgereaver','Rim Longrifle','Polar Scattergun','Twin Auroras','Rod of the Edge','Worldrim Bow','Aurora-Heart Emitter'],lens:'Aurorasight Lens',relic:'Heart of the World Serpent',
    xw:{id:'auroracrash',name:'Aurora Crash',icon:'🌌',color:0x5affb0,txt:'a crash of aurora light'},
    props:[['spire',0x24303e,0x34404e,'cliff stacks'],['rock',0x2a3440,0x3a4450,'rim stones'],['crystal',0x5affb0,0xb0fff0,'aurora shards'],['arch',0x34404e,0x44505e,'broken arches']]}];
  C.forEach((B,b)=>{B.b=b;B.lo=101+10*b;B.hi=110+10*b;});return C;}
/* ---------- registries (called from game33's expansionData before this file's top-level code runs) ---------- */
function expansionDataN(){const BAND=XNBD();const WT=['pistol','blade','rifle','shotgun','smg','rod','bow','emitter'];
  const TPL={pistol:'ember_pistol',blade:'anvil_cleaver',rifle:'forge_rifle',shotgun:'forge_scatter',smg:'forge_twins',rod:'sovereign_rod',bow:'rift_bow',emitter:'heart_emitter'};
  const sc=(o,k)=>{const r={};for(const s in o)r[s]=Math.round(o[s]*k);return r;};
  const MK={cross:(n)=>({t:'cross',name:n,every:12,first:6,len:7,gap:3.4,r:2.1,delay:1.6,mult:2.6,desc:'Strikes burst out in four lines from it (a + then an x). Stand in the gaps.'}),
    slam:(n)=>({t:'slam',name:n,every:14,first:10,r:6,delay:1.6,mult:2.5,desc:'Telegraphed 6m slam around it. Get out.'}),
    blinkslam:(n)=>({t:'blinkslam',name:n,every:11,first:6,r:5.5,delay:1.5,mult:2.6,desc:'It appears right next to you and slams a 5.5m circle. Get out.'}),
    pools:(n)=>({t:'pools',name:n,every:11,first:5,r:3.8,delay:1.8,mult:2.3,count:3,desc:'Three circles fall on and around you. Move out.'}),
    nova:(n)=>({t:'nova',name:n,every:20,first:14,safe:6,r:26,delay:2.6,mult:2.8,desc:'The whole hall burns except a 6m ring around it. Run IN.'}),
    enrage:(n)=>({t:'enrage',name:n,at:0.2,dmg:1.55,cd:0.7,spd:1.2,desc:'Below 20% it enrages: harder, faster hits.'})};
  for(const B of BAND){const dl=B.lo+3,D=B.dun,R=XN.regions[B.b],k=1+0.045*(B.b+5);
    for(const e of B.en){const ranged=!!e.ranged,big=e.ai==='charge'||e.ai==='split';
      const base={name:e.name,hi:true,xr:B.rid,dt:e.dt||B.el,hp:Math.round(e.hp*k),dmg:Math.round(e.dmg*k),atkCd:ranged?2.0:big?2.3:1.25,range:ranged?18:big?3.3:2.3,
        speed:ranged?4.8:big?4.5:6.4,aggro:ranged?20:16,xp:e.small?0.5:(big?2.4:2.0)+0.1*(B.b+5),ranged,hitR:big?1.4:e.small?0.7:0.8,
        h:big?2.6:ranged?1.9:1.2,build:xnBuild(e),scale:e.small?0.62:big?0.9:0.84};
      if(e.ai)base.ai=e.ai;if(e.desc)base.desc=e.desc;if(e.split)base.split={t:e.split,n:2};if(e.ai==='charge')base.slow={mul:0.7,dur:2.5,name:'Staggered'};ETYPES[e.k]=base;}
    B.boss.forEach((bo,i)=>{const L=i?dl+4:dl+1;ETYPES[bo.k]={name:bo.name,dt:B.el,hp:Math.round(bo.hp),dmg:bo.dmg,atkCd:i?2.0:1.9,range:i?4.8:4.2,speed:i?4.6:5.0,aggro:20,xp:i?20+B.b+5:15+B.b+5,ranged:false,hitR:i?1.6:1.0,h:i?2.6:1.9,build:bo.b,scale:bo.sc};
      BOSSES[bo.k]={etype:bo.k,lvl:L,intro:bo.intro,mech:bo.mech.map(([t,n,a])=>t==='adds'?{t:'adds',name:n,at:i?[0.6]:[0.5],etype:a,n:2,lvl:L-1,desc:'Two '+ETYPES[a].name+'s join the fight.'}:MK[t](n))};});
    const en=B.en.filter(e=>!e.small).map(e=>e.k);const pk=(a,lv)=>a.map(i=>[en[i%en.length],lv]);
    DUNGEONS[D.id]={id:D.id,name:D.name,sub:D.sub,lvl:[dl,dl+4],minLvl:dl,cap:dl+4,rec:dl+2,door:{x:R.door.x,z:R.door.z},accent:B.acc,desc:D.desc,xn:B.b,
      pal:{floor:D.floor,floor2:D.floor,wall:D.wall,trim:D.trim,glow:[B.acc,B.acc2],fog:D.fog,hemi:[0xe0e0f0,D.trim,0.7],plight:B.acc},
      rooms:[{w:20,d:18,entry:true},{w:24,d:22,packs:[pk([0,0,1],dl)]},{w:26,d:24,packs:[pk([2,3],dl),pk([1,0],dl+1)]},{w:30,d:28,boss:B.boss[0].k},
        {w:26,d:24,packs:[pk([2,1,3],dl+2)]},{w:26,d:24,packs:[pk([0,2,3,1],dl+3)]},{w:44,d:40,boss:B.boss[1].k,final:true}],
      loot:{},modes:{solo:{hp:1,dmg:1,lvl:0},group:{hp:2.6,dmg:1.3,lvl:1,size:[2,6]}}};
    const ids={w:[],set:[]};const p=D.id.slice(0,5)+'n_';
    WT.forEach((wt,i)=>{const T=UNIQUES[TPL[wt]];const L=dl+1+(i>=5?2:1);const id=p+wt;UNIQUES[id]={d:D.id,name:B.w[i],slot:'weapon',wt,lvl:L,bonus:sc(T.bonus,L/46)};if(T.dmgM)UNIQUES[id].dmgM=T.dmgM;ids.w.push(id);});
    const ST=['hf_helm','hf_plate','hf_gauntlets','hf_greaves'],SL=['head','armor','hands','legs'];
    ST.forEach((t,i)=>{const T=UNIQUES[t];const L=dl+2+(i%2);const id=p+'set'+i;UNIQUES[id]={d:D.id,name:B.set[1][i],slot:SL[i],fam:T.fam,lvl:L,set:B.rid+'set',bonus:sc(T.bonus,L/46)};ids.set.push(id);});
    UNIQUES[p+'lens']={d:D.id,name:B.lens,kind:'imp',slot:'eyes',ql:(dl+2)*5,bonus:sc(UNIQUES.forge_lens.bonus,(dl+2)/45)};
    UNIQUES[p+'heart']={d:D.id,name:B.relic,kind:'imp',slot:'chest',ql:(dl+4)*5,relic:true,bonus:sc(UNIQUES.ember_heart.bonus,(dl+4)/48)};
    UNIQUES[p+'disk']={d:D.id,kind:'disk',wid:B.xw.id};
    SETS[B.rid+'set']={name:B.set[0],pieces:ids.set,bonus:{2:sc(SETS.forgeborn.bonus[2],(dl+2)/46),4:sc(SETS.forgeborn.bonus[4],(dl+2)/46)}};
    DUNGEONS[D.id].loot[B.boss[0].k]={items:[ids.w[1],ids.w[0],ids.set[0],ids.set[2]]};
    DUNGEONS[D.id].loot[B.boss[1].k]={items:ids.w.concat(ids.set,[p+'lens']),extraP:0.35,relic:p+'heart',relicP:0.07,disk:p+'disk',diskP:0.2};DUNGEONS[D.id].loot.trashP=0.03;
    const sf=WEAVES.stillfrost;if(sf){const L=dl+2,X=B.xw,n=B.b+6;const m=Math.round((5.0*Math.pow(1.2,n))*10)/10,rad=12;
      WEAVES[X.id]=Object.assign({},sf,{id:X.id,line:X.id,lvl:L,excl:D.id,name:X.name,icon:X.icon,cost:Math.round(110*Math.pow(1.15,n)),mult:m,radius:rad,root:4,color:X.color,
        desc:'AoE: '+X.txt+' bursts from you, hitting every enemy within '+rad+'m for '+Math.round(m*100)+'% damage and rooting them for 4s.'});WEAVES[X.id].req=wreq('any',L);}}
  validateDungeons();}
/* ---------- hubs: quartermaster + contract terminal (bank / Save Point / Conduit come from OUTPOSTS + BANK_SPOTS) ---------- */
const XN_HUBS=[];
(function buildXnHubs(){const QM=['Quartermaster Rhea Ashby','Quartermaster Tolan Brine','Quartermaster Marek Root','Quartermaster Signe Hale','Quartermaster Cass Prism',
    'Quartermaster Edda Bell','Quartermaster Voss Cinder','Quartermaster Ilya Gale','Quartermaster Juno Crater','Quartermaster Arden Rim'];
  XN.regions.forEach((R,b)=>{const o=OUTPOSTS.find(q=>q.id===R.hub);if(!o)return;const B=XNBD()[b],col=R.pal;const y=heightAt(o.x,o.z);const g=new THREE.Group();g.position.set(o.x,y,o.z);
    const H={vend:{x:o.x+8,z:o.z+1},term:{x:o.x,z:o.z-8.5}};
    // signature beacon: a tall pylon with a ring and the band's glow
    part(g,geoBox,M(col[1]),-8,5,-7,1.7,10,1.7);part(g,geoBox,M(col[2]),-8,10.3,-7,3.0,0.4,0.6);part(g,geoBox,M(col[2]),-8,10.3,-7,0.6,0.4,3.0);
    const r=part(g,new THREE.TorusGeometry(1.5,0.12,4,18),MB(col[3]),-8,11.6,-7,1,1,1);r.rotation.x=Math.PI/2;part(g,geoIco,MB(col[3]),-8,11.6,-7,0.6,0.6,0.6);
    boxes.push({x0:o.x-8.9,x1:o.x-7.1,z0:o.z-7.9,z1:o.z-6.1,y0:y,y1:y+10.5});
    for(const [x,z] of [[-10,7],[10,-7],[7,10],[-7,-10],[11,5],[-3,11]]){part(g,geoBox,M(col[1]),x,1.3,z,0.25,2.6,0.25);part(g,geoIco,MB(col[3]),x,2.8,z,0.3,0.3,0.3);}
    const v=H.vend;part(g,geoBox,M(col[0]),v.x-o.x+1.4,1.0,v.z-o.z,0.9,2,3.2);part(g,geoBox,M(col[2]),v.x-o.x+1.4,2.2,v.z-o.z,1.6,0.25,3.8);part(g,geoBox,MB(col[3]),v.x-o.x+0.9,1.5,v.z-o.z,0.05,0.4,2);
    boxes.push({x0:v.x+0.9,x1:v.x+1.9,z0:v.z-1.6,z1:v.z+1.6,y0:y,y1:y+2.3});
    const t=H.term;part(g,geoBox,M(0x2b3742),t.x-o.x,1.0,t.z-o.z-0.3,1.8,2,0.5);part(g,geoBox,MB(col[3]),t.x-o.x,1.5,t.z-o.z-0.04,1.4,0.9,0.05);
    boxes.push({x0:t.x-0.9,x1:t.x+0.9,z0:t.z-0.55,z1:t.z-0.05,y0:y,y1:y+2});
    scene.add(g);const bm=makeBeam(col[3],44,0.6,0.25);bm.position.set(o.x-8,y,o.z-7);
    const Q=buildHumanoid(col[0],col[1],col[3],0x8a7a6a,{npc:1});Q.g.position.set(v.x,heightAt(v.x,v.z),v.z);Q.g.rotation.y=Math.atan2(o.x-v.x,o.z-v.z);scene.add(Q.g);circles.push({x:v.x,z:v.z,r:0.6});
    XHUBS.push(R.hub);XN_HUBS.push(R.hub);const min=R.lv[0],nm=R.hn.toUpperCase();
    HUBS.push({id:R.hub,o,vend:H.vend,term:H.term,vn:QM[b],tn:R.hn+' Contracts',title:nm+' QUARTERMASTER',
      stock(list,L){list.push(genItem(L+1,'weapon',3,{wt:pick(wtAff(P.prof))}),genItem(L+1,pick(ASLOTS),3,{fam:PROF_FAM[P.prof]}),genImplant(Math.min(IMPQL_MAX(),L*5),null,3));
        if(L>=min)list.push(genItem(L,'weapon',ASC,{wt:pick(wtAff(P.prof))}),genItem(L,pick(ASLOTS),ASC,{fam:PROF_FAM[P.prof]}),genImplant(Math.min(IMPQL_MAX(),L*5-2),null,ASC));
        const ws=Object.values(WEAVES).filter(w=>w.lvl>=min&&w.lvl<=L+1&&(w.prof===P.prof||w.prof==='any')&&!w.excl&&!w.rare&&!w.starter&&(typeof wvVend!=='function'||wvVend(w)));if(ws.length){const dk=genDisk(pick(ws).id);if(dk)list.push(dk);}}});});})();
/* ---------- camps: six per region (offset in degrees from the sector start, distance on the square ring) ---------- */
const XN_CAMP=[[3,1345],[9,1455],[14,1300],[19,1480],[28,1330],[32,1445]];
const XN_CN=[['Cinderfield','The Burnt Fort','Ember Hollow','Greyrain Ridge','The Ash Steps','Last Pyre'],['Brine Flats','The Humming Pools','Glass Shallows','Saltglass Ridge','The Drowned Lock','Tealwater'],
  ['Rustcanopy','Ironroot Hollow','The Old Grove','Splinterfield','Sapwell','The Iron Ring'],['Frostfall','The White Steps','Glacier Mouth','Hoarfrost Ridge','The Ice Falls','Crownwatch'],
  ['Prism Flats','The Glint Pits','Facet Ridge','Lightwell','The Bent Road','Shardfall'],['Bellwater Shallows','The Sunken Nave','Silt Steps','Choir Isle','The Green Flood','Last Toll'],
  ['Magma Fields','The Fire Channels','Basalt Steps','Slagwell','The Burning Road','Cinder Gate'],['Howling Flats','The Bone Arches','Galespur','Windscar','The Pale Steps','Spire Shadow'],
  ['The Long Crater','Star-Iron Field','Impact Ridge','Violet Hollow','The Shard Rain','Fallen Gate'],['Aurora Field','The Cliff Path','Edgewind','Rimstone','The Last Ledge','World\'s End']];
(function xnCamps(){XNBD().forEach((B,b)=>{const mixes=B.en.filter(e=>!e.small).map(e=>e.k);
  XN_CAMP.forEach(([off,D],i)=>{const [x,z]=xnAt(b*XN.span+off,D);const L=xnLv(x,z);const m=[mixes[i%mixes.length],mixes[(i+1)%mixes.length],mixes[(i+2)%mixes.length]];if(i>=4)m.push(mixes[(i+3)%mixes.length]);
    const c={id:'xn_'+B.rid+i,name:XN_CN[b][i],x,z,lv:[clamp(L-1,B.lo,MAXLVL),clamp(L,B.lo,MAXLVL)],n:m.length>3?7:6,mix:m,biome:XNB+b,gate:undefined};initCamp(c);CAMPS.push(c);});});})();
/* ---------- props: instanced per bucket (game13 PROPB culling), four kinds per region ---------- */
(function xnProps(){const R=rng32(7741);const rr=(a,b)=>a+R()*(b-a);const pk=a=>a[Math.floor(R()*a.length)];const o=new THREE.Object3D(),col=new THREE.Color();const W=new Float32Array(NB);
  const near=(x,z,d)=>CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<d)||OUTPOSTS.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+12)||Object.values(DUNGEONS).some(q=>q.door&&Math.hypot(q.door.x-x,q.door.z-z)<16)||Math.hypot(XN.portal.x-x,XN.portal.z-z)<26;
  function spots(b,n,minW){const out=[];let tries=0;while(out.length<n&&tries<n*30){tries++;const [x,z]=xnAt(b*XN.span+rr(0.5,35.5),rr(XN.d0+10,HALF-70));biomeW(x,z,W);if(W[XNB+b]<minW||near(x,z,13))continue;out.push([x,z]);}return out;}
  function emit(type,geo,mat,items){const buckets={};for(const it of items){const bx=clamp(Math.floor((it.x+HALF)/PB_S),0,PB_N-1),bz=clamp(Math.floor((it.z+HALF)/PB_S),0,PB_N-1);(buckets[bx+','+bz]=buckets[bx+','+bz]||[]).push(it);}
    for(const k in buckets){const L=buckets[k];const im=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((it,i)=>{o.position.set(it.x,it.y,it.z);o.rotation.set(it.rx||0,it.ry||0,it.rz||0);o.scale.set(it.sx,it.sy,it.sz);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.setHex(it.c));if(it.cr)circles.push({x:it.x,z:it.z,r:it.cr});});
      im.frustumCulled=false;const [bx,bz]=k.split(',').map(Number);im.userData={x0:bx*PB_S-HALF,z0:bz*PB_S-HALF,type};scene.add(im);PROPB.push(im);}}
  const lam=e=>new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true,emissive:e||0});const bas=()=>new THREE.MeshBasicMaterial({color:0xffffff});
  const gOct=new THREE.OctahedronGeometry(1,0),gDod=new THREE.DodecahedronGeometry(1,0),gTrunk=new THREE.CylinderGeometry(0.16,0.26,1,6),gArc=new THREE.TorusGeometry(1,0.12,4,10,Math.PI);
  const Y=(x,z)=>heightAt(x,z);
  const KIND={
    trunk:(b,c1,c2)=>emit('xn_trunk'+b,gTrunk,lam(),spots(b,90,0.7).map(([x,z])=>{const h=rr(6,15);return {x,y:Y(x,z)+h/2,z,sx:rr(1.6,3),sy:h,sz:rr(1.6,3),rz:rr(-0.12,0.12),ry:rr(0,6),c:pk([c1,c2]),cr:0.7};})),
    canopy:(b,c1,c2)=>emit('xn_canopy'+b,gDod,lam(),spots(b,80,0.7).map(([x,z])=>{const s=rr(3,6);return {x,y:Y(x,z)+rr(8,13),z,sx:s,sy:s*0.6,sz:s,ry:rr(0,6),c:pk([c1,c2])};})),
    rock:(b,c1,c2)=>emit('xn_rock'+b,gDod,lam(),spots(b,180,0.6).map(([x,z])=>{const s=rr(0.6,2.8);return {x,y:Y(x,z)+s*0.25,z,sx:s*1.3,sy:s*0.6,sz:s,ry:rr(0,6),c:pk([c1,c2]),cr:s>1.9?s*0.8:0};})),
    crystal:(b,c1,c2)=>emit('xn_crys'+b,gOct,bas(),spots(b,110,0.65).map(([x,z])=>{const s=rr(0.35,1.3);return {x,y:Y(x,z)+s*0.8,z,sx:s*0.6,sy:s*1.7,sz:s*0.6,rx:rr(-0.4,0.4),rz:rr(-0.4,0.4),c:pk([c1,c2])};})),
    shard:(b,c1,c2)=>emit('xn_shard'+b,gOct,bas(),spots(b,90,0.65).map(([x,z])=>{const s=rr(0.2,0.6);return {x,y:Y(x,z)+rr(0.4,2.2),z,sx:s,sy:s*1.4,sz:s,ry:rr(0,6),c:pk([c1,c2])};})),
    spire:(b,c1,c2)=>emit('xn_spire'+b,geoCone,lam(),spots(b,150,0.7).map(([x,z])=>{const h=rr(4,18),w=rr(0.6,1.8);return {x,y:Y(x,z)-0.3,z,sx:w,sy:h,sz:w,rx:rr(-0.2,0.2),rz:rr(-0.2,0.2),c:pk([c1,c2]),cr:h>8?w*0.7:0};})),
    reed:(b,c1,c2)=>emit('xn_reed'+b,geoCone,lam(),spots(b,220,0.6).map(([x,z])=>{const h=rr(0.6,1.8);return {x,y:Y(x,z)+h/2,z,sx:0.22,sy:h,sz:0.22,rx:rr(-0.25,0.25),c:pk([c1,c2])};})),
    ruin:(b,c1,c2)=>emit('xn_ruin'+b,geoBox,lam(),spots(b,70,0.7).map(([x,z])=>{const h=rr(2,9),w=rr(1.5,4);return {x,y:Y(x,z)+h/2-0.5,z,sx:w,sy:h,sz:w*rr(0.3,0.8),ry:rr(0,6),rz:rr(-0.1,0.1),c:pk([c1,c2]),cr:w*0.6};})),
    arch:(b,c1,c2)=>emit('xn_arch'+b,gArc,lam(),spots(b,50,0.7).map(([x,z])=>{const s=rr(5,11);return {x,y:Y(x,z)-0.5,z,sx:s,sy:s*1.3,sz:s,ry:rr(0,6),c:pk([c1,c2])};}))};
  XNBD().forEach((B,b)=>{for(const [k,c1,c2] of B.props)if(KIND[k])KIND[k](b,c1,c2);});})();
/* ---------- the portal at the Worldrim (Lv 200): the way into the expansion (game71) ---------- */
const XN_PORTAL=(function(){const p=XN.portal,y=heightAt(p.x,p.z);const g=new THREE.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(-p.x,-p.z);
  part(g,geoBox,M(0x101820),-4.6,5.5,0,1.8,11,1.8);part(g,geoBox,M(0x101820),4.6,5.5,0,1.8,11,1.8);part(g,geoBox,M(0x24303e),0,11.4,0,11.2,1.4,2);
  const ring=part(g,new THREE.TorusGeometry(3.6,0.24,6,32),MB(0x5affb0),0,5.2,0,1,1,1);const veil=part(g,new THREE.CircleGeometry(3.4,28),new THREE.MeshBasicMaterial({color:0x123a3a,transparent:true,opacity:0.8,side:THREE.DoubleSide}),0,5.2,0,1,1,1);
  for(let i=0;i<8;i++){const a=i*0.785;part(g,geoBox,MB(0xb0fff0),Math.cos(a)*2.7,5.2+Math.sin(a)*2.7,0.1,0.18,0.9,0.08).rotation.z=a;}
  scene.add(g);boxes.push({x0:p.x-5.6,x1:p.x+5.6,z0:p.z-1.3,z1:p.z+1.3,y0:y,y1:y+12});const bm=makeBeam(0x5affb0,70,0.9,0.22);bm.position.set(p.x,y,p.z);
  return {x:p.x,z:p.z,g,ring,veil};})();
function updXnPortal(dt){if(DUN||!XN_PORTAL)return;XN_PORTAL.ring.rotation.z-=dt*0.5;XN_PORTAL.veil.material.opacity=0.65+0.2*Math.sin(T*1.7);}
{const _ub=updBanks;updBanks=function(dt){const r=_ub.apply(this,arguments);try{updXnPortal(dt);}catch(e){}return r;};}
/* ---------- dungeon looks (game24 DTHEME/DLAY) ---------- */
(function xnDunLooks(){const DIM=[[30,24],[40,32],[38,34],[38,30],[36,34],[40,32],[38,30],[48,44]];
  for(const B of XNBD()){const D=B.dun,id=D.id;const L=[];D.lay.forEach((s,i)=>{const a={s,w:DIM[i][0],d:DIM[i][1]};if(s==='flooded'||s==='forge')a.y=-3;
      if(i===2){a.n=D.rooms[i];a.pk=1;}else{a.o=i<2?i:i-1;a.nm=D.rooms[i];}
      if(i===1)a.wing={side:-1,kind:'loot',w:16,d:14};if(i===3){a.bal=1;a.wing={side:-1,kind:'secret',w:14,d:12};}if(i===4)a.sc=true;if(i===5)a.wing={side:1,kind:'elite',w:16,d:14};
      L.push(a);if(i<D.cor.length)L.push({c:D.cor[i],len:D.cor[i]==='bridge'?18:D.cor[i]==='vents'?14:12});});
    DLAY[id]=L;const g=B.acc,g2=B.acc2;
    DTHEME[id]={tex:D.tex,texS:0.2,wallH:9,floor:D.floor,floor2:D.floor,wall:D.wall,trim:D.trim,acc:g,glow:[g,g2,g],crack:g,crackK:1.0,
      fog:D.fog,fogN:30,fogF:118,hemi:[0xe8e4f0,D.trim,0.82],dir:0.42,light:[g,g2,g],pit:g,water:D.water,lava:B.el==='fire',
      part:{col:g2,size:0.18,vy:0.4,drift:0.32,add:true},shaft:g2,sky:D.sky,name:D.name2};}})();
/* ---------- contracts, mission guards and region names for Lv 101-200 ---------- */
const xnBandOf=lv=>clamp(Math.floor((Math.min(lv,200)-101)/10),0,9);
function xnSpot(lv){const L=clamp(lv,101,200),b=xnBandOf(L),f=(L-101-10*b)/10;
  for(let i=0;i<20;i++){const [x,z]=xnAt(b*XN.span+clamp(f*XN.span+rand(-2,4),1.5,XN.span-1.5),rand(XN.d0+50,HALF-110));if(!OUTPOSTS.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+14))return {x,z};}
  const R=XN.regions[b];return {x:R.hx*0.985,z:R.hz*0.985};}
{const _t=xrTypes;xrTypes=function(lv){if(lv>100)return XNBD()[xnBandOf(lv)].en.filter(e=>!e.small).map(e=>e.k);return _t.apply(this,arguments);};}
{const _s=xrSpot;xrSpot=function(lv){if(lv>100)return xnSpot(lv);return _s.apply(this,arguments);};}
{const _n=xrRegionName;xrRegionName=function(lv){if(lv>100)return BIOMES[XNB+xnBandOf(lv)].name;return _n.apply(this,arguments);};}
/* ---------- Weave ranks to 200: the two lines per profession that Build M extended get five more ranks each
   (line A at 104/124/144/164/184, line B at 114/134/154/174/194) ---------- */
const XN_WLV=[[104,124,144,164,184],[114,134,154,174,194]];
(function xnWeaves(){const pc=v=>Math.round(v*100)+'%';const tops={};
  for(const w of Object.values(WEAVES)){if(!w.xm)continue;const t=tops[w.line];if(!t||w.tier>t.tier)tops[w.line]=w;}
  for(const line in tops){const top=tops[line];const li=top.lvl>=100?1:0;let prev=top;const first=Object.values(WEAVES).filter(w=>w.line===line&&!w.excl).sort((a,b)=>a.tier-b.tier)[0]||top;const root=first.name.replace(/\s+[IVXL]+$/,'');
    XN_WLV[li].forEach(lv=>{const w=Object.assign({},prev);delete w.req;w.tier=prev.tier+1;w.id=line+w.tier;if(WEAVES[w.id])w.id=line+'_n'+w.tier;w.lvl=lv;w.name=root+' '+XM_ROMAN(w.tier);w.xn=1;
      let d=prev.desc||'';const rep=(k,f)=>{if(w[k]==null||typeof w[k]!=='number')return;const o=w[k];w[k]=f(o);d=d.split(pc(o)).join(pc(w[k]));};
      rep('mult',v=>Math.round(v*1.2*100)/100);rep('pct',v=>Math.min(0.95,Math.round((v+0.04)*100)/100));rep('heal',v=>Math.min(0.6,Math.round((v+0.03)*100)/100));rep('hot',v=>Math.round((v+0.01)*100)/100);
      if(w.kind==='petbuff'&&typeof w.dmg==='number'){const od=w.dmg,oh=w.hp;w.dmg=Math.round((od+0.3)*100)/100;w.hp=Math.round((oh+0.12)*100)/100;d=d.replace('+'+Math.round((od-1)*100)+'% bot damage','+'+Math.round((w.dmg-1)*100)+'% bot damage').replace(Math.round(oh*100)+'% more health',Math.round(w.hp*100)+'% more health');}
      if(w.radius){const o=w.radius;w.radius=Math.min(12,o+0.5);d=d.split(o+'m').join(w.radius+'m');}if(w.root)w.root=Math.min(8,Math.round((w.root+0.5)*10)/10);
      if(w.cost)w.cost=Math.round(w.cost*1.15);w.desc=d;w.req=wreq(w.prof,w.lvl);WEAVES[w.id]=w;prev=w;});}})();
// absorb and damage shields (game68) up to 200
(function xnShields(){const ABS=[112,130,148,166,184,200],DSL=[118,140,162,184,200];
  for(const [prof,al,ai,an,dl,di,dn] of SH_NAMES){if(!PROFS[prof])continue;const [pa,pd]=SH_POT[prof]||[1,1];
    const add=(line,icon,nm,lvs,i0,kind,f)=>lvs.forEach((L,j)=>{const i=i0+j,id='sh_'+line+(i+1);if(WEAVES[id])return;const w=Object.assign({id,line,tier:i+1,prof,lvl:L,name:nm[0]+' '+XM_ROMAN(i+1),icon,kind,fam:'self',simSkip:1,sh:1,range:0,needTarget:false},f(L,i));
      w.req=wreq(prof,L);WEAVES[id]=w;SH_IDS.push(id);});
    add(al,ai,an,ABS,SH_ABS_LV.length,'absorb',(L,i)=>{const v=shAbsV(L,i,pa);return {abs:v,dur:20,cd:24,cost:Math.round(14+L*0.9),color:0x7ad8ff,desc:`Absorb shield: soaks the next ${v} damage (after armour) for 20s. Recharge 24s.`};});
    add(dl,di,dn,DSL,SH_DS_LV.length,'dshield',(L,i)=>{const k=Math.round(pd*(0.22+0.05*i)*100)/100;return {dsk:k,dur:90,cd:20,cost:Math.round(16+L*0.8),color:0xffa040,desc:`Damage shield (90s): every enemy that hits you takes ${Math.round(k*100)}% of your basic hit back.`};});}})();
/* ---------- perks: Tier 8 / 9 / 10 perks on every line ----------
   T8 "<X> Ascendance" 5 ranks (Tier 8, 22 points in the line, Lv 125-145), T9 "<X> Transcendence" 5 ranks (Tier 9, 27 points, Lv 150-170),
   T10 "<X> Paragon" 1 rank (Tier 11, 32 points, Lv 200). */
(function xnPerks(){for(const line in PERK_LINES){const m=Object.values(PERKS).find(p=>p.line===line&&p.tier===4);if(!m)continue;const X=m.name.replace(/\s+Mastery$/,'');const base=m.id.replace(/^m_/,'');
  PERKS['t8_'+base]={id:'t8_'+base,line,tier:8,name:X+' Ascendance',icon:m.icon,ranks:5,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:8,need:22,rstep:5};
  PERKS['t9_'+base]={id:'t9_'+base,line,tier:9,name:X+' Transcendence',icon:m.icon,ranks:5,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:9,need:27,rstep:5};
  const k6=m.mods(6,null);const ex=k6.power==null?'power':k6.crit==null?'crit':'dr';const exv=ex==='power'?8:4;
  PERKS['t10_'+base]={id:'t10_'+base,line,tier:10,name:X+' Paragon',icon:'🌟',ranks:1,mods:(r,c)=>{const o=m.mods(8*r,c);o[ex]=(o[ex]||0)+exv*r;return o;},txt:m.txt+', +{'+ex+'}'+(ex==='dr'?'% damage reduction':ex==='power'?'% power':'% crit'),ab:null,tierReq:11,need:32,rstep:5};}})();
/* ---------- team gates 100-200: the Riftscar dungeon at 100, then each new band's dungeon in team mode (Build FN: only 100/150/200 lock levelling, see TD_GATED) ---------- */
(function xnTeam(){const REQ=[
    [{role:'tank',why:'The boss\'s heaviest blow must land on a tank'},{any:[{role:'healer'},{role:'support'}],why:'The pulse ticks the whole team down: bring a healer or a support'},{role:'pet',why:'Only a Dronewright\'s or a Riftbinder\'s construct can hold the seal while the team fights'}],'wright',['wright','binder']],
    REQ2=[[{role:'tank',why:'The boss\'s heaviest blow must land on a tank'},{role:'healer',why:'The pulse bleeds the whole team'},{any:[{prof:'runner'},{prof:'shade'},{prof:'fist'}],why:'Only a fast striker (Glintrunner, Veilblade or Ironpalm) can cut the seal in time'}],'runner',['runner','shade','fist']],
    REQ3=[[{any:[{prof:'vanguard'},{prof:'siege'},{prof:'harm'}],why:'Only heavy armour (Vanguard, Siegebreaker or Oathkeeper) survives the boss\'s brand'},{any:[{prof:'mender'},{prof:'harm'}],why:'The storm needs a Mender\'s or an Oathkeeper\'s team heals'},{any:[{role:'control'},{prof:'weaver'}],why:'The charged adds must be held: bring a Dreamshaper or an Infiltrator'}],'weaver',['weaver','mind']],
    REQ4=[[{role:'tank',why:'The boss\'s brand would burn anyone but a tank'},{any:[{role:'healer'},{role:'support'}],why:'The glare scorches the whole team: bring a healer or a support'},{any:[{prof:'flux'},{prof:'wild'},{prof:'siege'}],why:'Only raw power (Fluxwright, Wildshifter or Siegebreaker) can shatter the seal'}],'flux',['flux','wild','siege']];
  const R4=[REQ,REQ2,REQ3,REQ4];const scar=XMB()[4].dun;
  const list=[{id:scar.id,name:scar.name+': Riftfall',sub:'Team dungeon · the Riftscar torn wide open',E:100,boss:'the Seal-Breaker'}].concat(XNBD().slice(0,10).map((B,i)=>({id:B.dun.id,name:B.dun.name+': '+['Inferno','High Tide','Deep Roots','Long Night','Prism Storm','Death Knell','Firestorm','Gale Crown','Starstorm','Last Watch'][i],sub:'Team dungeon · '+B.dun.sub.toLowerCase(),E:110+10*i})));
  list.forEach((t,i)=>{if(TEAMD[t.id])return;const [req,prof,profs]=R4[i%4];const E=t.E;TD_BANDS.push(E);
    TEAMD[t.id]={key:t.id,band:TD_BANDS.length,name:t.name,sub:t.sub,content:E,minLvl:E-3,lvl:3,minTeam:E>=150?4:3,req,
      mech:{buster:{name:'Crushing Blow',every:11,first:6,mult:3.9+0.05*i},pulse:{name:'Searing Pulse',every:13,first:8,pct:0.27+0.005*i},adds:{name:'Reinforcements',at:[0.7,0.35],n:3},seal:{name:'The Seal',at:0.5,prof,profs,chan:5}}};});})();
/* ---------- Tier up moments for Tiers 8-11 ---------- */
Object.assign(XM_TFX,{8:{c:'#5affb0',h:0x5affb0,f:[523,659,784,1046,1318,1568,2093]},9:{c:'#ff7af0',h:0xff7af0,f:[440,554,659,880,1108,1318,1760,2217]},
  10:{c:'#8ae8ff',h:0x8ae8ff,f:[392,494,587,784,988,1175,1568,1976]},11:{c:'#ffffff',h:0xffffff,f:[392,523,659,784,1046,1318,1568,2093,2637]}});
(function(){const st=document.createElement('style');st.textContent=
  '#tierFx.t8 .tfx-ring{border-color:#5affb0;box-shadow:0 0 44px #5affb0,inset 0 0 30px #5affb0}#tierFx.t8 .tfx-k{color:#9affd0;text-shadow:0 0 30px rgba(90,255,176,.95),0 3px 6px #000}'+
  '#tierFx.t9 .tfx-ring{border-color:#ff7af0;box-shadow:0 0 44px #ff7af0,inset 0 0 30px #ff7af0}#tierFx.t9 .tfx-k{color:#ffb0f6;text-shadow:0 0 30px rgba(255,122,240,.95),0 3px 6px #000}'+
  '#tierFx.t10 .tfx-ring{border-color:#8ae8ff;box-shadow:0 0 50px #8ae8ff,inset 0 0 34px #8ae8ff}#tierFx.t10 .tfx-k{color:#d0f6ff;text-shadow:0 0 30px #8ae8ff,0 3px 6px #000}'+
  '#tierFx.t11 .tfx-ring{border-color:#fff;box-shadow:0 0 70px #fff,0 0 140px #5affb0,inset 0 0 44px #ffd25a}#tierFx.t11 .tfx-k{color:#fff;text-shadow:0 0 34px #ffd25a,0 0 70px #5affb0,0 3px 6px #000}';document.head.appendChild(st);})();
{const _tu=tierUp;tierUp=function(t,lv){const el=$('#tierFx');if(el)el.classList.remove('t8','t9','t10','t11');return _tu.apply(this,arguments);};}
// world map labels for the new regions (sector centres)
XN.regions.forEach((R,b)=>{BIOMES[XNB+b].mapAt=xnAt(b*XN.span+XN.span/2,1375);});
/* ---------- enemy health past Lv 100: keeps boss time-to-kill flat (calibrated from the level sims, see the handover) ---------- */
const XN_HPK=[[100,1],[110,1.25],[120,1.55],[130,1.9],[140,2.3],[150,2.75],[160,3.25],[170,3.8],[180,4.4],[190,5.05],[200,5.75],[220,7.3]];
function xnHpK(lv){if(lv<=100)return 1;let i=0;while(i<XN_HPK.length-2&&lv>XN_HPK[i+1][0])i++;const a=XN_HPK[i],b=XN_HPK[i+1];const f=(lv-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*f;}
{const _ek=eHpK;eHpK=function(lv){if(!(lv>100)||!balOn())return _ek.apply(this,arguments);return _ek(100)*xnHpK(lv);};}
function capNExports(){return {eHpK:l=>eHpK(l),XN,XNB,XNBD,xnLv,xnBand,xnAt,xnDeg,inXN,expansionDataN,xnBuild,XN_HUBS,XN_WLV,xnSpot,MAXLVL};}
// smoke-test library counts leave out the Lv 101-200 ranks
{const _c2=wv2Count,_c3=wv3Count;wv2Count=function(p){return _c2(p)-Object.values(WEAVES).filter(w=>w.prof===p&&w.xn&&!w.excl).length;};wv3Count=function(p){return _c3(p)-Object.values(WEAVES).filter(w=>w.prof===p&&w.xn&&!w.excl).length;};}
// solo boss tuning (game35 SOLO_BK health / SOLO_BD damage), from the Lv 101-200 boss sims (target ~30 s like the Lv 51-100 dungeons)
Object.assign(SOLO_BK,{ashkeep:0.214,sunkenlock:0.248,heartwood:0.205,crownvault:0.25,prismdeep:0.236,bellcathedral:0.246,embervault:0.208,hollowspire:0.23,craterdeep:0.277,rimfortress:0.21});
Object.assign(SOLO_BD,{ashkeep:2.2,sunkenlock:2.3,heartwood:2.8,crownvault:1.9,prismdeep:2.2,bellcathedral:2.2,embervault:2.3,hollowspire:1.9,craterdeep:2.6,rimfortress:1.5});
// team-gate tuning (game35 TEAM_BK / TEAM_BD) for the Lv 100-190 team dungeons, from team sims (lead + tank, healer, striker, controller; ~2-2.5 min like 80/90)
Object.assign(TEAM_BK,{riftvestibule:0.16,ashkeep:0.27,sunkenlock:0.22,heartwood:0.19,crownvault:0.33,prismdeep:0.37,bellcathedral:0.37,embervault:0.31,hollowspire:0.26,craterdeep:0.32});
Object.assign(TEAM_BD,{riftvestibule:0.7,ashkeep:0.75,sunkenlock:0.75,heartwood:0.7,crownvault:0.7,prismdeep:0.75,bellcathedral:0.75,embervault:0.75,hollowspire:0.75,craterdeep:0.75});
