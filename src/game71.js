/* ================= Build DE (2026-12-01, Claude): THE UMBRAL REACH, the Lv 150-220 expansion (modelled on AO's Shadowlands, own names) =================
   A second realm reached through gates: the Umbral Gate in Halden's Rest (Lv 150+, to the Threshold) and the Worldrim portal (game70, Lv 195+, to the
   Penumbral Wood). Six zones, each an open instanced area (a `DUN` with `DUN.reach`, built by `rxBuild`: a heightfield terrain mesh `d.hAt`,
   props, edge walls) holding:
     - a Sanctuary (safe hub, open to all): quartermaster (normal stock + Umbral gear for Umbral Marks), bank, contract board, zone portals and the
       way home. Dying in the Reach revives you at the Sanctuary.
     - a Garden (your allegiance's hub, behind a barrier until you hold the zone's Garden Key): a Spirit trader and a blessing shrine.
     - about 100 camps (`rxSites`; streamed round the player by rxStream): plain camps, roaming pairs, five strongholds at named landmarks, Legion landing
       camps (AXP) and camps led by an Elder; three waystones (`way`, travel + revive points); a zone map (M, `openReachMap`, game119);
       plus a Keyguardian (drops the zone's Garden Key + Umbral Sigil, respawns every 5 min), two dynas
       (named bosses with mechanics, 10-15 min) and the door of the zone's dungeon (an instanced DUNGEONS entry; leaving it brings you back here).
   Zones (AO analogue): The Threshold 150-160 (Nascence), the Lumen Fields 160-175 (Elysium), the Ashen Deep 175-190 (Scheol), the Tidewracks
   185-200 (Adonis), the Penumbral Wood 195-210 (Penumbra; its dungeon is the key-gated Hidden Sanctum), the Pyre of Ends 205-220 (Inferno).
   Progression: MAXLVL 220 (game2); kill XP (not quest XP) in the Reach and its dungeons is doubled (`RX_XPK`); past Lv 200 XP (Umbral knowledge) only comes from
   the Reach, anywhere else it goes into research. Tier 12 "Umbral" at 205.
   Systems (character state `P.reach` v1 via a futureFields wrapper, `rxFields`):
     - Allegiance (`al`: 'light' Lightbound / 'hollow' Hollowsworn), chosen with the Arbiter at the Threshold Sanctuary; it picks your Garden blessing and
       the Spirit traders' stock lean.
     - Spirits (`spirits`, AO's spirit slots): kind 'spirit' items for eight slots (`SPIRIT_SLOTS`), dropped by Reach enemies and sold in Gardens; equipped
       spirits count as extra implants inside statsFor (wrapper passes a copy with them added to `imps`).
     - Umbral Marks (`marks`): from kills (chance), Keyguardians, dynas, contracts and dungeon bosses; spent on Umbral gear at the Sanctuaries.
     - Garden Keys (`keys`) and Umbral Sigils (`sig`): all six sigils let the Familiar-shaper in the Pyre Garden teach the Umbral Familiar
       (`umbralfam` Weave, kind 'familiar': AO's Shadowbreed).
     - Umbral perks (`up`): one point per level past 200, five perks of four ranks (`RX_PERKS`).
     - Contracts (`task`): one at a time from a Sanctuary board.
   Panel `openReach(tab)` (⋯ menu `#bReach`, key Y): Overview / Spirits / Umbral perks / Contracts / Umbral gear (at a Sanctuary). Exports `reachExports`. */
const RX_VER=1,RX_XPK=2,RX_SIZE=1400,RX_H=RX_SIZE/2,RX_CELL=5,RX_CH=40,RX_N=RX_SIZE/RX_CELL;
const SPIRIT_SLOTS=['head','eyes','chest','arms','wrists','hands','legs','feet'];
const SPIRIT_N={head:'Head',eyes:'Eye',chest:'Heart',arms:'Arm',wrists:'Wrist',hands:'Hand',legs:'Thigh',feet:'Foot'};
const SPIRIT_POOL={head:['int','psy','weave','en'],eyes:['sen','crit','weave','wpn'],chest:['sta','hp','body','dr'],arms:['str','wpn','power','hp'],wrists:['agi','crit','aspd','wpn'],
  hands:['agi','wpn','weave','power'],legs:['sta','agi','hp','run'],feet:['agi','run','evade','sta']};
const RX_AL={light:{n:'Lightbound',ic:'☀️',col:'#ffe08a',hex:0xffe08a,d:'Keepers of the old light. Garden blessing: +8% max health, +3% damage reduction.',bless:L=>({hp:Math.round((80+15*(L-1))*0.08),dr:3}),lean:['hp','body','sta','dr','treat','en']},
  hollow:{n:'Hollowsworn',ic:'🌑',col:'#c08aff',hex:0xb46aff,d:'Those who drank from the dark. Garden blessing: +6% power, +2% crit.',bless:()=>({power:6,crit:2}),lean:['power','crit','wpn','weave','str','int']}};
const RX_PERKS={vig:{n:'Umbral Vigour',ic:'❤️',d:r=>'+'+(3*r)+'% max health'},edge:{n:'Umbral Edge',ic:'⚔️',d:r=>'+'+(3*r)+'% power'},ward:{n:'Umbral Ward',ic:'🛡️',d:r=>'+'+(1.5*r)+'% damage reduction'},
  focus:{n:'Umbral Focus',ic:'🎯',d:r=>'+'+(1.5*r)+'% crit'},flow:{n:'Umbral Flow',ic:'🔋',d:r=>'+'+(5*r)+'% energy regen'}};
const RX_PK=Object.keys(RX_PERKS),RX_PMAX=4;
/* ---------- zone data ---------- */
const E_=(k,name,rig,c,o)=>Object.assign({k,name,rig,c},o);
const RX_ZONES=[
  {id:'threshold',name:'The Threshold',sub:'Where the world thins: grey grass under a black sun',lv:[150,160],el:'rad',seed:11,
    pal:{g1:0x3a3a48,g2:0x56566a,rock:0x2a2a36,fog:0x1a1a26,bg:0x0e0e18,hemi:[0xb0a8ff,0x1a1a26],acc:0xb46aff,acc2:0xe0c8ff},
    hf:{amp:10,freq:0.008,ridge:0.3},props:[['spire',0x2a2a36,0x3a3a4a,140],['crystal',0xb46aff,0xe0c8ff,120],['rock',0x3a3a48,0x4a4a5a,160],['float',0x2a2a36,0x3a3a4a,50]],
    en:[E_('wanderingshade','Wandering Shade','hum',[0x2a2a36,0x16161e,0xb46aff,0x6a6a7a],{ai:'kite',hp:62,dmg:12,ranged:true,desc:'A lost soul that keeps its distance and throws void'}),
      E_('voidcrawler','Void Crawler','skitter',[0x2a2236,0x16121e,0xb46aff],{ai:'blink',hp:82,dmg:13,desc:'Skitters through the thin places to strike from behind'}),
      E_('hollowbrute','Hollow Brute','golem',[0x2a2a36,0x16161e,0xb46aff],{ai:'charge',hp:178,dmg:20,desc:'Winds up, then charges'}),
      E_('nullpriest','Null Priest','hum',[0x22222e,0x101018,0xb46aff,0x5a5a6a],{ai:'heal',hp:60,dmg:8,ranged:true,desc:'Heals the most wounded enemy nearby. Kill it first'})],
    keyg:{k:'gatewraith',name:'The Gate-Wraith',rig:'boss',c:[0x2a2236,0x16121e,0xb46aff,0xe0c8ff],hp:1700,dmg:22,mech:[['blinkslam','Wraith Step'],['pools','Void Rain'],['adds','Shades','wanderingshade']]},
    dynas:[{k:'thresholdking',name:'The Threshold King',rig:'mauler',c:[0x2a2a36,0x16161e,0xb46aff,0xe0c8ff],hp:1900,dmg:23,mech:[['nova','Black Sun'],['adds','Crawlers','voidcrawler'],['enrage','Thinning']]},
      {k:'paleherald',name:'The Pale Herald',rig:'hum',c:[0x56566a,0x2a2a36,0xe0c8ff,0xb46aff],hp:1750,dmg:22,mech:[['cross','Pale Lines'],['pools','Ashen Hail'],['enrage','Last Word']]}],
    dun:{id:'umbravault',name:'The Umbral Vault',sub:'A sealed vault beneath the Threshold Sanctuary',desc:'The first door of the Reach. Its two wardens decide who may go deeper.',tex:'basalt',
      bosses:[{k:'vaultwarden',name:'Vault-Warden Sereth',rig:'boss',c:[0x2a2a36,0x16161e,0xb46aff,0xe0c8ff],hp:1700,dmg:22,mech:[['blinkslam','Seal Step'],['pools','Void Seals'],['adds','Null Priests','nullpriest']]},
        {k:'umbraheart',name:'The Umbral Heart',rig:'golem',c:[0x22222e,0x101018,0xb46aff,0xe0c8ff],hp:1980,dmg:23,mech:[['nova','Heartbeat'],['cross','Vein Lines'],['adds','Hollow Brutes','hollowbrute'],['enrage','Arrhythmia']]}]}},
  {id:'lumen',name:'The Lumen Fields',sub:'Endless fields of pale light-grass under drifting islands',lv:[160,175],el:'energy',seed:23,
    pal:{g1:0x6a6a4a,g2:0x8a8a5a,rock:0x4a4a3a,fog:0x3a3a2a,bg:0x2a2a1e,hemi:[0xfff0b0,0x3a3a2a],acc:0xffe08a,acc2:0xfff8d8},
    hf:{amp:14,freq:0.006,ridge:0.1},props:[['reed',0xa8a070,0xd8d0a0,260],['crystal',0xffe08a,0xfff8d8,120],['float',0x6a6a4a,0x8a8a5a,70],['spire',0x8a8a6a,0xb0b090,60]],
    en:[E_('lumenwisp','Lumen Wisp','skitter',[0x8a8a5a,0x4a4a2a,0xffe08a],{ai:'blink',hp:84,dmg:14,desc:'A spark of living light that blinks behind you'}),
      E_('lightsower','Light-Sower','hum',[0x6a6a4a,0x3a3a2a,0xffe08a,0x9a9a7a],{ai:'kite',hp:64,dmg:12,ranged:true,desc:'Keeps its distance and sows burning light'}),
      E_('fieldcolossus','Field Colossus','golem',[0x8a8a6a,0x4a4a3a,0xffe08a],{ai:'charge',hp:182,dmg:21,desc:'Winds up, then charges through the grass'}),
      E_('dawnwarden','Dawnwarden','heavy',[0x8a8a6a,0x4a4a3a,0xffe08a],{ai:'ward',hp:114,dmg:9,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    keyg:{k:'lumenkeeper',name:'The Lumen Keeper',rig:'boss',c:[0x8a8a5a,0x4a4a2a,0xffe08a,0xfff8d8],hp:1760,dmg:22,mech:[['blinkslam','Sun Step'],['pools','Light Rain'],['adds','Wisps','lumenwisp']]},
    dynas:[{k:'skyreaver',name:'The Sky Reaver',rig:'mauler',c:[0x6a6a4a,0x3a3a2a,0xffe08a,0xfff8d8],hp:1960,dmg:24,mech:[['cross','Sky Lines'],['slam','Reaver Dive'],['enrage','Storm Light']]},
      {k:'grasswitch',name:'Old Grass-Witch Ama',rig:'hum',c:[0x6a6a4a,0x3a3a2a,0xffe08a,0x9a9a7a],hp:1800,dmg:23,mech:[['pools','Seed Rain'],['adds','Sowers','lightsower'],['enrage','Harvest']]}],
    dun:{id:'lumentemple',name:'The Lumen Temple',sub:'A temple of light on the largest floating island',desc:'Pilgrims of the Reach once climbed here to be judged by the light.',tex:'flag',
      bosses:[{k:'lightjudge',name:'The Light-Judge',rig:'boss',c:[0x8a8a6a,0x4a4a3a,0xffe08a,0xfff8d8],hp:1760,dmg:23,mech:[['blinkslam','Verdict'],['pools','Sentence'],['adds','Dawnwardens','dawnwarden']]},
        {k:'radiantseraph',name:'The Radiant Seraph',rig:'hum',c:[0xb0b090,0x6a6a4a,0xfff8d8,0xffe08a],hp:2040,dmg:24,mech:[['nova','Radiance'],['cross','Wings of Light'],['adds','Wisps','lumenwisp'],['enrage','Zenith']]}]}},
  {id:'ashen',name:'The Ashen Deep',sub:'A canyon of red ash where the old dead burn and do not end',lv:[175,190],el:'fire',seed:37,
    pal:{g1:0x4a2a22,g2:0x6a3a2a,rock:0x2a1612,fog:0x2a1410,bg:0x1a0a08,hemi:[0xff9a6a,0x2a1410],acc:0xff5a2a,acc2:0xffb040},
    hf:{amp:18,freq:0.007,ridge:0.6},props:[['spire',0x2a1612,0x4a2a22,170],['crystal',0xff5a2a,0xffb040,140],['rock',0x3a2420,0x4a2a22,150],['ruin',0x3a2a26,0x4a3a32,60]],
    en:[E_('ashsoul','Ash Soul','hum',[0x4a2a22,0x2a1612,0xff5a2a,0x8a6a5a],{ai:'kite',hp:66,dmg:13,ranged:true,desc:'A burning soul that keeps its distance and spits cinders'}),
      E_('cinderfiend','Cinder Fiend','hound',[0x5a2a1a,0x2a1208,0xff5a2a,0xffb040],{ai:'blink',hp:86,dmg:15,desc:'Bursts out of the ash to strike from behind'}),
      E_('pyrebrute','Pyre Brute','mauler',[0x4a2a22,0x2a1612,0xff5a2a],{ai:'split',split:'pyreling',hp:184,dmg:22,desc:'Bursts into two Pyrelings when it dies'}),
      E_('pyreling','Pyreling','skitter',[0x5a2a1a,0x2a1208,0xff5a2a],{hp:44,dmg:10,small:true}),
      E_('ashbinder','Ashbinder','hum',[0x3a2420,0x1a0a08,0xff5a2a,0x6a4a3a],{ai:'chill',hp:68,dmg:13,ranged:true,desc:'Every hit binds you in ash; four stacks pin you in place'})],
    keyg:{k:'ashwarden',name:'The Ash Warden',rig:'boss',c:[0x4a2a22,0x2a1612,0xff5a2a,0xffb040],hp:1820,dmg:23,mech:[['blinkslam','Ash Leap'],['pools','Cinder Rain'],['adds','Ash Souls','ashsoul']]},
    dynas:[{k:'canyonmaw',name:'The Canyon Maw',rig:'mauler',c:[0x3a2420,0x1a0a08,0xff5a2a,0xffb040],hp:2020,dmg:25,mech:[['nova','Furnace Breath'],['adds','Fiends','cinderfiend'],['enrage','Inferno']]},
      {k:'burningabbot',name:'The Burning Abbot',rig:'hum',c:[0x4a2a22,0x2a1612,0xff5a2a,0x8a6a5a],hp:1860,dmg:24,mech:[['cross','Pyre Lines'],['pools','Ash Psalm'],['enrage','Last Rite']]}],
    dun:{id:'ashencrypt',name:'The Ashen Crypt',sub:'The burning tombs at the bottom of the Deep',desc:'The dead of the Reach are laid here, and they do not rest.',tex:'basalt',
      bosses:[{k:'cryptlord',name:'Crypt-Lord Vesh',rig:'boss',c:[0x3a2420,0x1a0a08,0xff5a2a,0xffb040],hp:1820,dmg:24,mech:[['blinkslam','Grave Step'],['pools','Burning Graves'],['adds','Ashbinders','ashbinder']]},
        {k:'pyresaint',name:'The Pyre Saint',rig:'golem',c:[0x4a2a22,0x2a1612,0xff5a2a,0xffb040],hp:2100,dmg:25,mech:[['nova','Holy Fire'],['cross','Flame Lines'],['adds','Pyre Brutes','pyrebrute'],['enrage','Martyrdom']]}]}},
  {id:'tidewrack',name:'The Tidewracks',sub:'A drowned coast of wrecked ships and cold black water',lv:[185,200],el:'cold',seed:41,
    pal:{g1:0x2a3a4a,g2:0x3a4e5e,rock:0x1a2632,fog:0x16222e,bg:0x0a121a,hemi:[0x9ad8ff,0x16222e],acc:0x7ad8ff,acc2:0xd0f4ff},
    hf:{amp:9,freq:0.009,ridge:0.0,water:true},props:[['ruin',0x3a3226,0x4a4234,90],['rock',0x2a3440,0x3a4450,150],['shard',0x7ad8ff,0xd0f4ff,110],['reed',0x2a4a4a,0x3a5a5a,180]],
    en:[E_('drownedsailor','Drowned Sailor','hum',[0x2a3a4a,0x16222e,0x7ad8ff,0x6a7a8a],{ai:'kite',hp:66,dmg:13,ranged:true,desc:'Keeps its distance and throws freezing brine'}),
      E_('wrackcrab','Wrack Crab','skitter',[0x3a4e5e,0x1a2632,0x7ad8ff],{ai:'blink',hp:88,dmg:15,desc:'Skitters out of the surf to strike from behind'}),
      E_('tidegolem','Tide Golem','golem',[0x2a3a4a,0x16222e,0x7ad8ff],{ai:'charge',hp:188,dmg:22,desc:'Winds up, then charges through the shallows'}),
      E_('frostsiren','Frost Siren','hum',[0x3a4e5e,0x1a2632,0x7ad8ff,0x8a9aaa],{ai:'chill',hp:68,dmg:13,ranged:true,desc:'Every song chills you; four stacks freeze you in place'})],
    keyg:{k:'wreckcaptain',name:'The Wreck-Captain',rig:'boss',c:[0x2a3a4a,0x16222e,0x7ad8ff,0xd0f4ff],hp:1880,dmg:24,mech:[['blinkslam','Boarding Leap'],['pools','Frozen Spray'],['adds','Sailors','drownedsailor']]},
    dynas:[{k:'deepleviathan',name:'The Deep Leviathan',rig:'mauler',c:[0x1a2632,0x0a121a,0x7ad8ff,0xd0f4ff],hp:2080,dmg:26,mech:[['cross','Tidal Lines'],['slam','Crushing Depth'],['enrage','Undertow']]},
      {k:'sirenqueen',name:'The Siren Queen',rig:'hum',c:[0x3a4e5e,0x1a2632,0x7ad8ff,0x8a9aaa],hp:1920,dmg:25,mech:[['pools','Hailsong'],['adds','Sirens','frostsiren'],['enrage','Last Song']]}],
    dun:{id:'wreckhold',name:'The Sunken Hold',sub:'The hold of the greatest wreck on the coast',desc:'A ship the size of a town broke here. Something still steers it.',tex:'panel',
      bosses:[{k:'holdmaster',name:'Holdmaster Krane',rig:'boss',c:[0x2a3a4a,0x16222e,0x7ad8ff,0xd0f4ff],hp:1880,dmg:25,mech:[['blinkslam','Anchor Drop'],['pools','Ice Ballast'],['adds','Wrack Crabs','wrackcrab']]},
        {k:'drownedtitan',name:'The Drowned Titan',rig:'golem',c:[0x1a2632,0x0a121a,0x7ad8ff,0xd0f4ff],hp:2160,dmg:26,mech:[['nova','Riptide'],['cross','Ice Lines'],['adds','Tide Golems','tidegolem'],['enrage','Flood']]}]}},
  {id:'penumbra',name:'The Penumbral Wood',sub:'A forest in permanent dusk where the trees whisper your name',lv:[195,210],el:'poison',seed:53,
    pal:{g1:0x1e2e22,g2:0x2e4232,rock:0x16201a,fog:0x101a14,bg:0x080e0a,hemi:[0x9affc8,0x101a14],acc:0x5aff9a,acc2:0xc8ffe0},
    hf:{amp:12,freq:0.01,ridge:0.2},props:[['trunk',0x1a1612,0x2a221a,200],['canopy',0x1e3a26,0x2e4a32,160],['crystal',0x5aff9a,0xc8ffe0,100],['reed',0x2e4232,0x3e5242,200]],
    en:[E_('duskstalker','Dusk Stalker','hound',[0x1e2e22,0x0e1610,0x5aff9a,0xc8ffe0],{ai:'blink',hp:90,dmg:16,desc:'Hunts from the dusk and strikes from behind'}),
      E_('whisperer','Whisperer','hum',[0x1e2e22,0x0e1610,0x5aff9a,0x5a6a5a],{ai:'heal',hp:64,dmg:9,ranged:true,desc:'Heals the most wounded enemy nearby. Kill it first'}),
      E_('blightoak','Blight Oak','golem',[0x2a221a,0x16100c,0x5aff9a],{ai:'charge',hp:192,dmg:23,desc:'Winds up, then charges through the trees'}),
      E_('venomcaller','Venomcaller','hum',[0x2e4232,0x16201a,0x5aff9a,0x6a7a6a],{ai:'kite',hp:68,dmg:14,ranged:true,desc:'Keeps its distance and drops venom circles'})],
    keyg:{k:'woodwarden',name:'The Wood-Warden',rig:'boss',c:[0x1e2e22,0x0e1610,0x5aff9a,0xc8ffe0],hp:1940,dmg:25,mech:[['blinkslam','Root Step'],['pools','Spore Rain'],['adds','Whisperers','whisperer']]},
    dynas:[{k:'eldertreant',name:'The Elder Rot',rig:'golem',c:[0x2a221a,0x16100c,0x5aff9a,0xc8ffe0],hp:2140,dmg:27,mech:[['nova','Rot Bloom'],['adds','Oaks','blightoak'],['enrage','Deadwood']]},
      {k:'duskmother',name:'The Dusk Mother',rig:'mauler',c:[0x1e2e22,0x0e1610,0x5aff9a,0xc8ffe0],hp:1980,dmg:26,mech:[['cross','Thorn Lines'],['pools','Night Spores'],['enrage','Nightfall']]}],
    dun:{id:'hiddensanctum',name:'The Hidden Sanctum',sub:'The Reach\'s inner sanctum, sealed behind five Garden Keys',desc:'Only one who holds the keys of the first five Gardens may enter. What the Gardens guard is here.',tex:'flag',keys:5,
      bosses:[{k:'sanctumkeeper',name:'The Sanctum Keeper',rig:'boss',c:[0x1e2e22,0x0e1610,0x5aff9a,0xffe08a],hp:1940,dmg:26,mech:[['blinkslam','Keeper\'s Step'],['pools','Judgement'],['adds','Stalkers','duskstalker']]},
        {k:'firstshadow',name:'The First Shadow',rig:'hum',c:[0x0e1610,0x050805,0x5aff9a,0xb46aff],hp:2220,dmg:27,mech:[['nova','Eclipse'],['cross','Shadow Lines'],['adds','Venomcallers','venomcaller'],['enrage','Unmaking']]}]}},
  {id:'pyre',name:'The Pyre of Ends',sub:'The last land: a burning plain where the Reach ends in fire',lv:[205,220],el:'rad',seed:67,
    pal:{g1:0x3a1a2a,g2:0x5a2a3a,rock:0x1e0e16,fog:0x1e0a14,bg:0x12040a,hemi:[0xff7ab4,0x1e0a14],acc:0xff3a8a,acc2:0xffb0d8},
    hf:{amp:20,freq:0.007,ridge:0.7},props:[['spire',0x1e0e16,0x3a1a2a,180],['crystal',0xff3a8a,0xffb0d8,150],['rock',0x2a141e,0x3a1a2a,150],['float',0x2a141e,0x3a1a2a,60]],
    en:[E_('endbringer','Endbringer','hum',[0x3a1a2a,0x1e0e16,0xff3a8a,0x8a6a7a],{ai:'kite',hp:70,dmg:15,ranged:true,desc:'Keeps its distance and calls down the last fire'}),
      E_('voidhunter','Void Hunter','hound',[0x2a141e,0x12040a,0xff3a8a,0xffb0d8],{ai:'blink',hp:92,dmg:17,desc:'Strikes from behind out of the burning dark'}),
      E_('pyrecolossus','Pyre Colossus','golem',[0x3a1a2a,0x1e0e16,0xff3a8a],{ai:'charge',hp:196,dmg:24,desc:'Winds up, then charges across the burning plain'}),
      E_('endwarden','End-Warden','heavy',[0x3a1a2a,0x1e0e16,0xff3a8a],{ai:'ward',hp:120,dmg:10,ranged:true,desc:'Shields nearby allies in Ember Wards (-60% damage taken). Kill it first'})],
    keyg:{k:'pyrekeeper',name:'The Pyre Keeper',rig:'boss',c:[0x3a1a2a,0x1e0e16,0xff3a8a,0xffb0d8],hp:2000,dmg:26,mech:[['blinkslam','End Step'],['pools','Last Fire'],['adds','Endbringers','endbringer']]},
    dynas:[{k:'worldeater',name:'The World-Eater',rig:'mauler',c:[0x2a141e,0x12040a,0xff3a8a,0xffb0d8],hp:2200,dmg:28,mech:[['nova','Consume'],['adds','Hunters','voidhunter'],['enrage','Hunger']]},
      {k:'ashqueen',name:'The Queen of Ends',rig:'boss',c:[0x5a2a3a,0x3a1a2a,0xffb0d8,0xff3a8a],hp:2040,dmg:27,mech:[['cross','Ending Lines'],['pools','Pyre Rain'],['enrage','The End']]}],
    dun:{id:'pyrecitadel',name:'The Pyre Citadel',sub:'The fortress at the very end of the Reach',desc:'Beyond it there is nothing. Its lords mean to keep it that way.',tex:'basalt',
      bosses:[{k:'citadellord',name:'Citadel-Lord Morrow',rig:'boss',c:[0x3a1a2a,0x1e0e16,0xff3a8a,0xffb0d8],hp:2000,dmg:27,mech:[['blinkslam','Final Step'],['pools','Burning Ends'],['adds','End-Wardens','endwarden']]},
        {k:'lastflame',name:'The Last Flame',rig:'golem',c:[0x5a2a3a,0x3a1a2a,0xff3a8a,0xffb0d8],hp:2300,dmg:28,mech:[['nova','Last Light'],['cross','End Lines'],['adds','Pyre Colossi','pyrecolossus'],['enrage','Extinction']]}]}}];
const RXZ=Object.fromEntries(RX_ZONES.map((z,i)=>(z.i=i,[z.id,z])));
// fixed layout (same for every zone; mirrored per zone by its seed): sanctuary south, garden north-west, keyguardian east, dynas, dungeon door north
// Build FS: zones are 1400 m across (were 560) with ~100 camps instead of 8. `camps` are the eight that every zone has; rxSites adds the rest.
const RX_LAY={sanct:{x:0,z:500},entry:{x:0,z:504},garden:{x:-425,z:-350},keyg:{x:462,z:-100},dyna:[{x:-487,z:237},{x:325,z:-475}],door:{x:50,z:-580},
  way:[{x:-180,z:330},{x:250,z:40},{x:-130,z:-420}],
  marks:[{x:-40,z:180},{x:390,z:400},{x:-330,z:60},{x:60,z:-90},{x:-560,z:-560}],
  camps:[[-300,350],[275,350],[-525,-25],[500,225],[-150,-150],[175,-275],[-275,-550],[525,-500]]};
// the five named places of each zone (a landmark with a stronghold camp round it), in `marks` order
const RX_MARKS={threshold:['The Leaning Stones','Lastlight Rise','The Thin Places','The Unlit Circle','Farshore Drop'],lumen:['The Gleaning','Sunward Steps','The Tall Grass','Noonstone','The Shorn Hill'],
  ashen:['The Cinder Stair','Old Kiln','The Red Cut','Emberfall','The Unquiet Rows'],tidewrack:['Keelbreak','The Salt Ribs','Drowner\'s Shelf','The Black Shallows','Anchor Graves'],
  penumbra:['The Hush Ring','Crookroot','Moth Hollow','The Listening Tree','Nightmoss'],pyre:['The Final Mile','Brandmarch','The Glass Scar','Ruin of Ends','The Burning Edge']};
const RXS={};
/* camps of a zone, the same every visit: {x,z,n,pat (roaming pair), leg (Legion landing), el (leads with an Elder), mk (landmark index)} */
function rxSites(Z){if(RXS[Z.id])return RXS[Z.id];const L=RX_LAY,R=rng32(Z.seed*7919+5),rr=(a,b)=>a+R()*(b-a),out=[],lim=RX_H-75;
  const keep=[[L.sanct,95],[L.garden,75],[L.keyg,62],[L.door,58],[MAW_GATE,Z.id==='pyre'?55:0]].concat(L.dyna.map(q=>[q,62]),L.way.map(q=>[q,55]),L.marks.map(q=>[q,80])).map(([q,k])=>[q.x,q.z,k]);
  L.camps.forEach(([x,z],i)=>out.push({x,z,n:5+(i%3)}));L.marks.forEach((q,i)=>out.push({x:q.x,z:q.z,n:9,mk:i,el:1}));
  const add=(n,gap,f)=>{let t=0,k=0;while(k<n&&t++<n*60){const x=Math.round(rr(-lim,lim)),z=Math.round(rr(-lim,lim));if(keep.some(q=>Math.hypot(x-q[0],z-q[1])<q[2])||out.some(c=>Math.hypot(x-c.x,z-c.z)<gap))continue;out.push(f(x,z,k++));}};
  add(62,88,(x,z,k)=>({x,z,n:4+Math.floor(R()*4),el:k%6===5?1:0,leg:k%13===4?1:0}));add(30,50,(x,z)=>({x,z,n:2,pat:1}));
  return RXS[Z.id]=out;}
/* ---------- registries: enemies, bosses, the six zone dungeons (with uniques) ---------- */
const RX_MK={cross:(n)=>({t:'cross',name:n,every:12,first:6,len:7,gap:3.4,r:2.1,delay:1.6,mult:2.6,desc:'Strikes burst out in four lines from it (a + then an x). Stand in the gaps.'}),
  slam:(n)=>({t:'slam',name:n,every:14,first:10,r:6,delay:1.6,mult:2.5,desc:'Telegraphed 6m slam around it. Get out.'}),
  blinkslam:(n)=>({t:'blinkslam',name:n,every:11,first:6,r:5.5,delay:1.5,mult:2.6,desc:'It appears right next to you and slams a 5.5m circle. Get out.'}),
  pools:(n)=>({t:'pools',name:n,every:11,first:5,r:3.8,delay:1.8,mult:2.3,count:3,desc:'Three circles fall on and around you. Move out.'}),
  nova:(n)=>({t:'nova',name:n,every:20,first:14,safe:6,r:26,delay:2.6,mult:2.8,desc:'Everything around it burns except a 6m ring at its feet. Run IN.'}),
  enrage:(n)=>({t:'enrage',name:n,at:0.2,dmg:1.55,cd:0.7,spd:1.2,desc:'Below 20% it enrages: harder, faster hits.'})};
function rxRegBoss(Z,bo,L,i){ETYPES[bo.k]={name:bo.name,dt:Z.el,hp:Math.round(bo.hp),dmg:bo.dmg,atkCd:i?2.0:1.9,range:i?4.8:4.2,speed:i?4.6:5.0,aggro:20,xp:20+Z.i,ranged:false,hitR:i?1.6:1.0,h:i?2.6:1.9,build:xnBuild(bo),scale:i?2.2:1.9};
  BOSSES[bo.k]={etype:bo.k,lvl:L,intro:'',mech:bo.mech.map(([t,n,a])=>t==='adds'?{t:'adds',name:n,at:i?[0.6]:[0.5],etype:a,n:2,lvl:L-1,desc:'Two '+ETYPES[a].name+'s join the fight.'}:RX_MK[t](n))};}
const RX_PRE=['Threshold','Lumen','Ashen','Tidewrack','Penumbral','Pyre'];
(function rxRegistries(){const WT=['pistol','blade','rifle','shotgun','smg','rod','bow','emitter'],WN=['Sidearm','Edge','Longrifle','Scattergun','Twins','Rod','Bow','Emitter'];
  const TPL={pistol:'ember_pistol',blade:'anvil_cleaver',rifle:'forge_rifle',shotgun:'forge_scatter',smg:'forge_twins',rod:'sovereign_rod',bow:'rift_bow',emitter:'heart_emitter'};
  const sc=(o,k)=>{const r={};for(const s in o)r[s]=Math.round(o[s]*k);return r;};
  for(const Z of RX_ZONES){const k=1+0.045*(16+Z.i);
    for(const e of Z.en){const ranged=!!e.ranged,big=e.ai==='charge'||e.ai==='split';
      const base={name:e.name,hi:true,xr:'rx_'+Z.id,dt:e.dt||Z.el,hp:Math.round(e.hp*k*2),dmg:Math.round(e.dmg*k),atkCd:ranged?2.0:big?2.3:1.25,range:ranged?18:big?3.3:2.3,
        speed:ranged?4.8:big?4.5:6.4,aggro:ranged?20:16,xp:e.small?0.6:(big?2.6:2.2)+0.1*Z.i,ranged,hitR:big?1.4:e.small?0.7:0.8,h:big?2.6:ranged?1.9:1.2,build:xnBuild(e),scale:e.small?0.62:big?0.9:0.84};
      if(e.ai)base.ai=e.ai;if(e.desc)base.desc=e.desc;if(e.split)base.split={t:e.split,n:2};if(e.ai==='charge')base.slow={mul:0.7,dur:2.5,name:'Staggered'};ETYPES[e.k]=base;}
    rxRegBoss(Z,Z.keyg,Z.lv[0]+3,0);Z.dynas.forEach((b,i)=>rxRegBoss(Z,b,Math.round((Z.lv[0]+Z.lv[1])/2)+2*i,1));
    const D=Z.dun,dl=Math.min(MAXLVL-4,Z.lv[0]+4);D.bosses.forEach((b,i)=>rxRegBoss(Z,b,i?dl+4:dl+1,i));
    const en=Z.en.filter(e=>!e.small).map(e=>e.k);const pk=(a,lv)=>a.map(i=>[en[i%en.length],lv]);
    DUNGEONS[D.id]={id:D.id,name:D.name,sub:D.sub,lvl:[dl,dl+4],minLvl:dl,cap:dl+4,rec:dl+2,door:{x:1e6,z:1e6},accent:Z.pal.acc,desc:D.desc,reach:Z.id,keys:D.keys||0,
      pal:{floor:Z.pal.rock,floor2:Z.pal.g1,wall:Z.pal.g2,trim:Z.pal.rock,glow:[Z.pal.acc,Z.pal.acc2],fog:Z.pal.fog,hemi:[0xe0e0f0,Z.pal.rock,0.7],plight:Z.pal.acc},
      rooms:[{w:20,d:18,entry:true},{w:24,d:22,packs:[pk([0,0,1],dl)]},{w:26,d:24,packs:[pk([2,3],dl),pk([1,0],dl+1)]},{w:30,d:28,boss:D.bosses[0].k},
        {w:26,d:24,packs:[pk([2,1,3],dl+2)]},{w:26,d:24,packs:[pk([0,2,3,1],dl+3)]},{w:44,d:40,boss:D.bosses[1].k,final:true}],
      loot:{},modes:{solo:{hp:1,dmg:1,lvl:0},group:{hp:2.6,dmg:1.3,lvl:1,size:[2,6]}}};
    const ids={w:[],set:[]};const p='rx'+Z.i+'_';
    WT.forEach((wt,i)=>{const T=UNIQUES[TPL[wt]];const L=dl+1+(i>=5?2:1);const id=p+wt;UNIQUES[id]={d:D.id,name:RX_PRE[Z.i]+' '+WN[i],slot:'weapon',wt,lvl:L,bonus:sc(T.bonus,L/42)};if(T.dmgM)UNIQUES[id].dmgM=(T.dmgM||1)*1.05;ids.w.push(id);});
    const ST=['hf_helm','hf_plate','hf_gauntlets','hf_greaves'],SL=['head','armor','hands','legs'],SN=['Crown','Mantle','Grasp','Greaves'];
    ST.forEach((t,i)=>{const T=UNIQUES[t];const L=dl+2+(i%2);const id=p+'set'+i;UNIQUES[id]={d:D.id,name:RX_PRE[Z.i]+' Umbral '+SN[i],slot:SL[i],fam:T.fam,lvl:L,set:'rx'+Z.id+'set',bonus:sc(T.bonus,L/42)};ids.set.push(id);});
    UNIQUES[p+'heart']={d:D.id,name:'Heart of '+D.bosses[1].name.replace(/^The /,''),kind:'imp',slot:'chest',ql:(dl+4)*5,relic:true,bonus:sc(UNIQUES.ember_heart.bonus,(dl+4)/44)};
    SETS['rx'+Z.id+'set']={name:RX_PRE[Z.i]+' Umbral',pieces:ids.set,bonus:{2:sc(SETS.forgeborn.bonus[2],(dl+2)/42),4:sc(SETS.forgeborn.bonus[4],(dl+2)/42)}};
    DUNGEONS[D.id].loot[D.bosses[0].k]={items:[ids.w[1],ids.w[0],ids.set[0],ids.set[2]]};
    DUNGEONS[D.id].loot[D.bosses[1].k]={items:ids.w.concat(ids.set),extraP:0.4,relic:p+'heart',relicP:0.08};DUNGEONS[D.id].loot.trashP=0.04;
    SOLO_BK[D.id]=({lumentemple:0.3,pyrecitadel:0.25})[D.id]||0.2;SOLO_BD[D.id]=2.2;}
  (function looks(){const DIM=[[30,24],[40,32],[38,34],[38,30],[36,34],[40,32],[38,30],[48,44]],LAY=['hall','cavern','nave','cavern','arena','chasm','nave','arena'],COR=['gate','corr','bridge','corr','vents','corr','gate'];
    for(const Z of RX_ZONES){const D=Z.dun,id=D.id,P0=Z.pal;const L=[];LAY.forEach((s,i)=>{const a={s,w:DIM[i][0],d:DIM[i][1]};if(i===2){a.n='Inner Hall';a.pk=1;}else{a.o=i<2?i:i-1;a.nm=['Umbral Gate','Shadowed Hall','','Long Dark','The First Warden','The Rift','Last Hall','The Heart'][i];}
        if(i===1)a.wing={side:-1,kind:'loot',w:16,d:14};if(i===3){a.bal=1;a.wing={side:-1,kind:'secret',w:14,d:12};}if(i===4)a.sc=true;if(i===5)a.wing={side:1,kind:'elite',w:16,d:14};
        L.push(a);if(i<COR.length)L.push({c:COR[i],len:COR[i]==='bridge'?18:12});});
      DLAY[id]=L;DTHEME[id]={tex:D.tex,texS:0.2,wallH:9,floor:P0.rock,floor2:P0.g1,wall:P0.g2,trim:P0.rock,acc:P0.acc,glow:[P0.acc,P0.acc2,P0.acc],crack:P0.acc,crackK:1.0,
        fog:P0.fog,fogN:30,fogF:118,hemi:[0xe8e4f0,P0.rock,0.82],dir:0.42,light:[P0.acc,P0.acc2,P0.acc],pit:P0.acc,water:P0.acc,lava:Z.el==='fire',
        part:{col:P0.acc2,size:0.18,vy:0.4,drift:0.32,add:true},shaft:P0.acc2,sky:[P0.bg,P0.acc],name:D.sub};}})();
  // keyed dungeon: the Hidden Sanctum needs the first five Garden Keys
  const _dec=dunEntryCheck;dunEntryCheck=function(id){const D=DUNGEONS[id];if(D&&D.keys){const R=rxi(),n=RX_ZONES.slice(0,D.keys).filter(z=>R.keys[z.id]).length;
      if(n<D.keys)return {ok:false,why:'keys',msg:'Sealed: you need the Garden Keys of '+RX_ZONES.slice(0,D.keys).map(z=>z.name).join(', ')+' ('+n+'/'+D.keys+')'};}return _dec.apply(this,arguments);};})();
/* ---------- the Umbral Familiar (AO Shadowbreed): learned from the Familiar-shaper with all six sigils ---------- */
WEAVES.umbralfam={id:'umbralfam',line:'umbralfam',tier:1,prof:'any',lvl:150,name:'Call the Umbral Familiar',icon:'🐈‍⬛',kind:'familiar',cost:40,cd:300,dur:45,k:0.6,range:0,needTarget:false,fam:'pet',simSkip:1,rare:1,excl:'reach',
  desc:'Calls your Umbral Familiar for 45s: it strikes your target every 1.2s for 60% of your basic hit (Umbral damage that ignores resistance). Recharge 5 min.',req:[]};
const RXF={on:null};
KIND.familiar=(t,a)=>{if(RXF.on){RXF.on.until=T+a.dur;return;}const g=new THREE.Group();part(g,geoIco,MB(0xb46aff),0,0,0,0.45,0.45,0.45);part(g,geoIco,MB(0x2a0a3a),0,0,0,0.7,0.7,0.7).material=new THREE.MeshBasicMaterial({color:0x5a2a8a,transparent:true,opacity:0.35});
  scene.add(g);RXF.on={g,until:T+a.dur,next:T+0.6,k:a.k};ringFx(P.pos.x,P.pos.z,0xb46aff,3,0.8);SFX.heal();floatText(tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z),'Familiar','info');};
function rxFamTick(dt){const F=RXF.on;if(!F)return;if(T>=F.until||P.dead){scene.remove(F.g);RXF.on=null;return;}const a=T*2.2;F.g.position.set(P.pos.x+Math.cos(a)*1.6,P.pos.y+2.2+Math.sin(T*3)*0.2,P.pos.z+Math.sin(a)*1.6);
  if(T>=F.next){F.next=T+1.2;const e=validTarget();if(e&&!e.dead&&dist2D(e.pos,P.pos)<30){const o=DA.out;DA.out=null;PR_ST.inProc=1;try{dmgEnemy(e,F.k*(basicAb().mult||1));}finally{DA.out=o;PR_ST.inProc=0;}if(!SIMP)fireProj(F.g.position.clone(),e,0xb46aff,30,()=>{});}}}
/* ---------- character state ---------- */
function normRx(o){o=o&&typeof o==='object'?o:{};const keys={},sig={},up={},way={};for(const z of RX_ZONES){if(o.way&&o.way[z.id])way[z.id]=o.way[z.id]&7;if(o.keys&&o.keys[z.id])keys[z.id]=1;if(o.sig&&o.sig[z.id])sig[z.id]=1;}
  for(const k of RX_PK)up[k]=clamp((o.up&&o.up[k])|0,0,RX_PMAX);const sp={};for(const s of SPIRIT_SLOTS){const it=o.spirits&&o.spirits[s];if(it&&it.kind==='spirit')sp[s]=it;}
  const t=o.task&&RXZ[o.task.z]&&ETYPES[o.task.t]?{z:o.task.z,t:o.task.t,n:Math.max(1,o.task.n|0),have:Math.max(0,o.task.have|0),xp:Math.max(0,+o.task.xp||0),m:Math.max(0,o.task.m|0)}:null;
  return {v:RX_VER,al:RX_AL[o.al]?o.al:null,marks:Math.max(0,o.marks|0),keys,sig,up,spirits:sp,task:t,fam:!!o.fam,at:o.at&&RXZ[o.at.z]?{z:o.at.z,x:+o.at.x||0,z2:+o.at.z2||0}:null,kills:Math.max(0,o.kills|0),way};}
function rxFields(s){return {reach:normRx(s.reach)};}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),rxFields(s||{}));};}
function rxi(c){c=c||P;if(!c.reach||c.reach.v!==RX_VER)c.reach=normRx(c.reach);return c.reach;}
const inReach=()=>!!(DUN&&(DUN.reach||(DUN.D&&DUN.D.reach)));
/* ---------- spirits: extra implant-like slots ---------- */
function genSpirit(lvl,slot,r){slot=slot&&SPIRIT_SLOTS.includes(slot)?slot:pick(SPIRIT_SLOTS);if(r==null)r=rollRarity(8);r=clamp(r,0,3);const rk=rRank(r);
  const pool=SPIRIT_POOL[slot].slice().sort(()=>Math.random()-0.5),n=[2,2,3,3][r];const it={id:uid(),kind:'spirit',slot,lvl,r,bonus:[],name:pick(['Whispering','Pale','Hollow','Bright','Restless','Old','Burning','Drowned'])+' '+SPIRIT_N[slot]+' Spirit'};
  for(let i=0;i<n;i++){const s=pool[i%pool.length];const v=s==='aspd'?Math.max(1,Math.round(2+lvl/60)):s==='dr'?Math.max(1,Math.round(1+lvl/80)):s==='crit'||s==='power'?Math.max(1,Math.round((2+Math.floor(lvl/8))*0.6)):Math.round(bonusVal(s,lvl,1)*0.55);
    it.bonus.push({s,v:Math.max(1,Math.round(v*(1+0.12*rk)))});}it.req=[{s:'level',v:Math.max(1,lvl-8)}];it.value=Math.round((30+lvl*6)*(1+0.3*rk));return it;}
{const _sf=statsFor;statsFor=function(c){const R=c&&c.reach&&c.reach.spirits;if(!R||!Object.keys(R).length)return rxPerkStats(c,_sf.apply(this,arguments));
  const imps=Object.assign({},c.imps||{});for(const s in R)imps['sp_'+s]=R[s];const c2=Object.assign({},c,{imps});return rxPerkStats(c,_sf.call(this,c2));};}
function rxPerkStats(c,s){const U=c&&c.reach&&c.reach.up;if(!U)return s;const r=k=>U[k]|0;if(r('vig'))s.maxHp=Math.round(s.maxHp*(1+0.03*r('vig')));if(r('edge'))s.power=(s.power||0)+3*r('edge');
  if(r('ward'))s.dr=Math.min(60,(s.dr||0)+1.5*r('ward'));if(r('focus'))s.crit=(s.crit||0)+1.5*r('focus');return s;}
{const _er=enRegenC;enRegenC=function(){const v=_er.apply(this,arguments);const U=P.reach&&P.reach.up;return U&&U.flow?v*(1+0.05*U.flow):v;};}
const rxPerkPts=()=>Math.max(0,P.level-200),rxPerkUsed=()=>RX_PK.reduce((a,k)=>a+(rxi().up[k]|0),0);
function spiritEquip(id){const i=P.inv.findIndex(x=>x.id===id);if(i<0)return false;const it=P.inv[i];if(it.kind!=='spirit')return false;if(P.level<(it.lvl||1)-8){warn('Requires level '+(it.lvl-8));return false;}
  const R=rxi();P.inv.splice(i,1);if(R.spirits[it.slot])P.inv.push(R.spirits[it.slot]);R.spirits[it.slot]=it;calcStats();save();toast('👻 '+it.name+' bound');return true;}
function spiritUnequip(slot){const R=rxi();const it=R.spirits[slot];if(!it)return false;delete R.spirits[slot];if(!invAdd(it)){R.spirits[slot]=it;warn('Your pack is full');return false;}calcStats();save();return true;}
{const _eq=equip;equip=function(id){const it=P.inv.find(x=>x.id===id);if(it&&it.kind==='spirit')return spiritEquip(id);return _eq.apply(this,arguments);};}
{const _ic=icoOf;icoOf=function(it){if(it&&it.kind==='spirit')return '👻';return _ic.apply(this,arguments);};}
{const _it=itemType;itemType=function(it){if(it&&it.kind==='spirit')return '👻 Spirit · '+SPIRIT_N[it.slot];return _it.apply(this,arguments);};}
{const _sk=sellableKind;sellableKind=function(it){return (!!it&&it.kind==='spirit')||_sk.apply(this,arguments);};}
{const _il=itemLines;itemLines=function(it){if(it&&it.kind==='spirit'){const L=it.bonus.map(fmtBonus);L.push('Bind it in the 🌑 Umbral Reach panel (Spirits tab) · needs level '+Math.max(1,(it.lvl||1)-8));return L;}
  const L=_il.apply(this,arguments);if(it&&it.umbral)L.splice(1,0,'🌑 Umbral gear: +15% base '+(it.dmg?'damage':'armour'));return L;};}
/* ---------- Umbral gear (Umbral Marks) ---------- */
function umbralItem(slot,lvl){const it=slot==='weapon'?genItem(lvl,'weapon',ASC,{wt:PROF_WT[P.prof]}):genItem(lvl,slot,ASC,{fam:PROF_FAM[P.prof]});it.umbral=1;
  if(it.dmg)it.dmg=Math.round(it.dmg*1.15);if(it.armor)it.armor=Math.round(it.armor*1.15);it.name='Umbral '+it.name.replace(/^Umbral /,'');it.bonus.push({s:pick(['power','crit','hp']),v:bonusVal('crit',lvl,1)});it.value=Math.round(it.value*1.5);return it;}
const RX_GEAR=[['weapon',60],['head',40],['armor',50],['hands',35],['legs',45],['feet',35]];
function rxMarks(n,why){if(!(n>0))return;const R=rxi();R.marks+=n;floatText(tmpV.set(P.pos.x,P.pos.y+2.9,P.pos.z),'+'+n+' ◐','xp');if(why)log('◐ <b>+'+n+' Umbral Marks</b> ('+esc(why)+') · '+R.marks+' held.');}
/* ---------- XP: doubled in the Reach; past Lv 200 only Reach XP counts (elsewhere it goes into research) ---------- */
{const _gx=gainXp;gainXp=function(n){if(!(n>0)||P.xpLock)return _gx.apply(this,arguments);const inR=inReach();
  if(!inR&&P.level>=200){if(typeof rschAdd==='function'&&!rschDone())rschAdd(n);else if(!RXF.told){RXF.told=1;toast('🌑 Past level 200 only the Umbral Reach teaches you more');}return;}
  return _gx.call(this,inR&&XPSRC.kill?Math.round(n*RX_XPK):n);/* Build FS: kills only (quests and contracts used to be doubled too) */};}
/* ---------- the realm: building a zone ---------- */
const RX={cx:0,bt:{},told:{},acc:0};
function rxPads(Z){const L=RX_LAY,p=[[L.sanct.x,L.sanct.z,44],[L.garden.x,L.garden.z,34],[L.keyg.x,L.keyg.z,18],[L.door.x,L.door.z,16]];L.dyna.forEach(q=>p.push([q.x,q.z,18]));L.way.forEach(q=>p.push([q.x,q.z,16]));for(const c of rxSites(Z))if(!c.pat)p.push([c.x,c.z,c.mk!=null?26:13]);return p;}
function rxGrid(Z){const N=RX_N+1,H=new Float32Array(N*N),s=Z.seed,f=Z.hf.freq,A=Z.hf.amp,pads=rxPads(Z);
  const base=(x,z)=>{const n=fbm(x*f+s*13.1,z*f+s*7.7),r=1-Math.abs(2*fbm(x*f*1.7+s*3.3,z*f*1.7+s*5.1)-1);let h=A*(n-0.5)*2+Z.hf.ridge*r*r*A*1.2+(fbm(x*0.05+s,z*0.05-s)-0.5)*2;
    if(Z.hf.water){const w=smooth(0.55,0.62,fbm(x*0.012+s*9,z*0.012+s*2));h=h+(-3-h)*w;}const d=Math.max(Math.abs(x),Math.abs(z));if(d>RX_H-46)h+=smooth(RX_H-46,RX_H-6,d)*34*(0.6+0.4*fbm(x*0.03,z*0.03));return h;};
  const ph=pads.map(([x,z,r])=>[x,z,r,base(x,z)]);// each pad only touches the grid cells near it
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-RX_H+i*RX_CELL,z=-RX_H+j*RX_CELL;H[j*N+i]=base(x,z);}
  for(const [px,pz,r,hh] of ph)for(let j=Math.max(0,Math.floor((pz-r+RX_H)/RX_CELL));j<=Math.min(N-1,Math.ceil((pz+r+RX_H)/RX_CELL));j++)for(let i=Math.max(0,Math.floor((px-r+RX_H)/RX_CELL));i<=Math.min(N-1,Math.ceil((px+r+RX_H)/RX_CELL));i++){
    const dd=Math.hypot(-RX_H+i*RX_CELL-px,-RX_H+j*RX_CELL-pz);if(dd<r)H[j*N+i]+=(hh-H[j*N+i])*smooth(r,r*0.55,dd);}
  const hAt=(x,z)=>{const gx=clamp((x+RX_H)/RX_CELL,0,RX_N-0.0001),gz=clamp((z+RX_H)/RX_CELL,0,RX_N-0.0001),ix=Math.floor(gx),iz=Math.floor(gz),fx=gx-ix,fz=gz-iz;
    const a=H[iz*N+ix],b=H[(iz+1)*N+ix],c=H[(iz+1)*N+ix+1],e=H[iz*N+ix+1];return fx+fz<=1?a+(e-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(e-c)*(1-fz);};
  return {H,N,hAt};}
// terrain and props are cut into RX_CH-cell chunks (`d.rxChunks`) so rxTick can hide what is past the fog
function rxTerrain(d,Z,G,grid){const {H,N}=grid,pos=new Float32Array(N*N*3),col=new Float32Array(N*N*3),nor=new Float32Array(N*N*3);const c1=new THREE.Color(Z.pal.g1),c2=new THREE.Color(Z.pal.g2),cr=new THREE.Color(Z.pal.rock),c=new THREE.Color();
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-RX_H+i*RX_CELL,z=-RX_H+j*RX_CELL,h=H[k];pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;
    const sl=Math.abs((H[j*N+Math.min(N-1,i+1)]-H[j*N+Math.max(0,i-1)]))+Math.abs((H[Math.min(N-1,j+1)*N+i]-H[Math.max(0,j-1)*N+i]));
    c.copy(c1).lerp(c2,fbm(x*0.02+Z.seed,z*0.02)).lerp(cr,clamp(sl/9,0,1));const v=0.9+0.2*fbm(x*0.15,z*0.15);col[k*3]=c.r*v;col[k*3+1]=c.g*v;col[k*3+2]=c.b*v;}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3,nx=H[j*N+Math.max(0,i-1)]-H[j*N+Math.min(N-1,i+1)],nz=H[Math.max(0,j-1)*N+i]-H[Math.min(N-1,j+1)*N+i],l=Math.hypot(nx,2*RX_CELL,nz);nor[k]=nx/l;nor[k+1]=2*RX_CELL/l;nor[k+2]=nz/l;}
  const tm=new THREE.MeshLambertMaterial({vertexColors:true});tm.userData.rx=1;d.rxChunks=[];
  for(let cj=0;cj<N-1;cj+=RX_CH)for(let ci=0;ci<N-1;ci+=RX_CH){const w=Math.min(RX_CH,N-1-ci)+1,h=Math.min(RX_CH,N-1-cj)+1,p=new Float32Array(w*h*3),c2=new Float32Array(w*h*3),n2=new Float32Array(w*h*3),idx=[];
    for(let j=0;j<h;j++){const s0=((cj+j)*N+ci)*3,e0=s0+w*3,t0=j*w*3;p.set(pos.subarray(s0,e0),t0);c2.set(col.subarray(s0,e0),t0);n2.set(nor.subarray(s0,e0),t0);}
    for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,d2=a+w,e=d2+1;idx.push(a,d2,b,b,d2,e);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c2,3));g.setAttribute('normal',new THREE.BufferAttribute(n2,3));g.setIndex(idx);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,tm);G.add(m);rxChunk(d,m,-RX_H+(ci+RX_CH/2)*RX_CELL,-RX_H+(cj+RX_CH/2)*RX_CELL);}
  if(Z.hf.water){const w=new THREE.Mesh(new THREE.PlaneGeometry(RX_SIZE,RX_SIZE),new THREE.MeshLambertMaterial({color:Z.pal.acc,transparent:true,opacity:0.32,depthWrite:false}));w.rotation.x=-Math.PI/2;w.position.y=-1.2;G.add(w);}}
function rxChunk(d,m,x,z){d.rxChunks.push({m,x,z});}
const rxChunkVis=d=>{for(const c of d.rxChunks||[])c.m.visible=Math.hypot(c.x-P.pos.x,c.z-P.pos.z)<400;};
function rxProps(d,Z,G,hAt){const R=rng32(Z.seed*977+3),rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)],o=new THREE.Object3D(),col=new THREE.Color(),pads=rxPads(Z);
  const tag=m=>{m.userData.rx=1;return m;},lam=()=>tag(new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true})),bas=()=>tag(new THREE.MeshBasicMaterial({color:0xffffff}));
  const gOct=new THREE.OctahedronGeometry(1,0),gDod=new THREE.DodecahedronGeometry(1,0),gTrunk=new THREE.CylinderGeometry(0.16,0.26,1,6);
  const spots=n=>{const out=[];let t=0;while(out.length<n&&t<n*20){t++;const x=rr(-RX_H+30,RX_H-30),z=rr(-RX_H+30,RX_H-30);if(pads.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r+6))continue;out.push([x,z]);}return out;};
  const CW=RX_CH*RX_CELL,emit=(geo,mat,all)=>{const by={};for(const it of all){const k=Math.floor((it.x+RX_H)/CW)+'|'+Math.floor((it.z+RX_H)/CW);(by[k]=by[k]||[]).push(it);}for(const k in by){const [a,b]=k.split('|');rxChunk(d,emit1(geo,mat,by[k]),-RX_H+(+a+0.5)*CW,-RX_H+(+b+0.5)*CW);}};
  const emit1=(geo,mat,items)=>{const im=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((it,i)=>{o.position.set(it.x,it.y,it.z);o.rotation.set(it.rx||0,it.ry||0,it.rz||0);o.scale.set(it.sx,it.sy,it.sz);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.setHex(it.c));if(it.cr)circles.push({x:it.x,z:it.z,r:it.cr});});G.add(im);return im;};
  for(const [k,c1,c2,n] of Z.props){const S=spots(Math.round(n*5));
    if(k==='spire')emit(geoCone,lam(),S.map(([x,z])=>{const h=rr(4,18),w=rr(0.6,1.8);return {x,y:hAt(x,z)-0.3,z,sx:w,sy:h,sz:w,rx:rr(-0.2,0.2),rz:rr(-0.2,0.2),c:pk([c1,c2]),cr:h>8?w*0.7:0};}));
    else if(k==='crystal')emit(gOct,bas(),S.map(([x,z])=>{const s=rr(0.35,1.4);return {x,y:hAt(x,z)+s*0.8,z,sx:s*0.6,sy:s*1.7,sz:s*0.6,rx:rr(-0.4,0.4),rz:rr(-0.4,0.4),c:pk([c1,c2])};}));
    else if(k==='rock')emit(gDod,lam(),S.map(([x,z])=>{const s=rr(0.6,2.8);return {x,y:hAt(x,z)+s*0.25,z,sx:s*1.3,sy:s*0.6,sz:s,ry:rr(0,6),c:pk([c1,c2]),cr:s>1.9?s*0.8:0};}));
    else if(k==='float')emit(gDod,lam(),S.map(([x,z])=>{const s=rr(1.5,5);return {x,y:hAt(x,z)+rr(10,28),z,sx:s,sy:s*0.7,sz:s,rx:rr(0,3),ry:rr(0,3),c:pk([c1,c2])};}));
    else if(k==='reed')emit(geoCone,lam(),S.map(([x,z])=>{const h=rr(0.6,1.8);return {x,y:hAt(x,z)+h/2,z,sx:0.22,sy:h,sz:0.22,rx:rr(-0.25,0.25),c:pk([c1,c2])};}));
    else if(k==='ruin')emit(geoBox,lam(),S.map(([x,z])=>{const h=rr(2,9),w=rr(1.5,4);return {x,y:hAt(x,z)+h/2-0.5,z,sx:w,sy:h,sz:w*rr(0.3,0.8),ry:rr(0,6),rz:rr(-0.1,0.1),c:pk([c1,c2]),cr:w*0.6};}));
    else if(k==='shard')emit(gOct,bas(),S.map(([x,z])=>{const s=rr(0.2,0.6);return {x,y:hAt(x,z)+rr(0.4,2.2),z,sx:s,sy:s*1.4,sz:s,ry:rr(0,6),c:pk([c1,c2])};}));
    else if(k==='trunk')emit(gTrunk,lam(),S.map(([x,z])=>{const h=rr(6,15);return {x,y:hAt(x,z)+h/2,z,sx:rr(1.6,3),sy:h,sz:rr(1.6,3),rz:rr(-0.12,0.12),ry:rr(0,6),c:pk([c1,c2]),cr:0.7};}));
    else if(k==='canopy')emit(gDod,lam(),S.map(([x,z])=>{const s=rr(3,6);return {x,y:hAt(x,z)+rr(8,13),z,sx:s,sy:s*0.6,sz:s,ry:rr(0,6),c:pk([c1,c2])};}));}}
function rxNpc(d,G,x,z,cols,k,label,face){const Q=buildHumanoid(cols[0],cols[1],cols[2],0x8a7a6a,{npc:1});Q.g.position.set(x,d.hAt(x,z),z);Q.g.rotation.y=Math.atan2((face?face.x:0)-x,(face?face.z:0)-z);G.add(Q.g);circles.push({x,z,r:0.6});d.rxObjs.push({k,x,z,label});return Q;}
function rxStone(d,G,x,z,col,k,label,extra){const g=new THREE.Group();g.position.set(x,d.hAt(x,z),z);part(g,geoBox,M(0x1a1a22),-1.6,1.8,0,0.5,3.6,0.5);part(g,geoBox,M(0x1a1a22),1.6,1.8,0,0.5,3.6,0.5);part(g,geoBox,M(0x1a1a22),0,3.7,0,3.7,0.4,0.6);
  const sw=part(g,new THREE.TorusGeometry(1.25,0.1,4,20),MB(col),0,1.9,0,1,1,1);const pl=part(g,new THREE.CircleGeometry(1.2,20),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}),0,1.9,0,1,1,1);
  G.add(g);d.rxObjs.push(Object.assign({k,x,z,label,sw,pl},extra||{}));}
// a tall landmark for each named place, seen from a long way off; its stronghold camp stands round the foot
function rxMarksBuild(d,Z,G){const P0=Z.pal,rk=M(P0.rock),g2=M(P0.g2),gl=MB(P0.acc),g3=MB(P0.acc2);RX_LAY.marks.forEach((q,i)=>{const g=new THREE.Group();g.position.set(q.x,d.hAt(q.x,q.z)-0.4,q.z);
    if(i===0){for(let k=0;k<7;k++){const a=k/7*6.283,o=part(g,geoBox,rk,Math.cos(a)*5.5,6+k%3,Math.sin(a)*5.5,1.6,13+2*(k%3),1.1);o.rotation.set(Math.sin(a)*0.13,-a,-Math.cos(a)*0.13);}part(g,geoIco,gl,0,9,0,1.5,1.5,1.5);}
    else if(i===1){for(let k=0;k<6;k++)part(g,geoBox,k%2?g2:rk,0,1.6+k*3.1,0,11-k*1.7,3.2,11-k*1.7);part(g,geoIco,gl,0,21.5,0,1.6,2.4,1.6);}
    else if(i===2){const o=part(g,new THREE.TorusGeometry(10,1.5,6,22,Math.PI*1.5),rk,0,9,0,1,1,1);o.rotation.z=-0.55;const c=part(g,new THREE.TorusGeometry(10,0.35,4,22,Math.PI*1.5),gl,0,9,1.3,1,1,1);c.rotation.z=-0.55;}
    else if(i===3){for(const [x,z,h,w] of [[0,0,26,3.6],[3.4,1.4,15,2.2],[-3,2.2,18,2.4],[0.8,-3.6,12,2]]){const o=part(g,new THREE.OctahedronGeometry(1,0),x?g3:gl,x,h*0.42,z,w,h*0.55,w);o.rotation.set(z*0.03,x,-x*0.03);}}
    else{part(g,geoCone,rk,0,15,0,5.2,30,5.2);for(let k=0;k<3;k++){const o=part(g,new THREE.TorusGeometry(5.2-k*1.3,0.3,4,24),gl,0,7+k*7,0,1,1,1);o.rotation.x=Math.PI/2+0.15*(k-1);}}
    G.add(g);circles.push({x:q.x,z:q.z,r:i===2?1.5:5.8});});}
function rxBuild(d,Z){const G=d.group,L=RX_LAY,P0=Z.pal;const grid=rxGrid(Z);d.hAt=grid.hAt;d.rxObjs=[];rxTerrain(d,Z,G,grid);rxProps(d,Z,G,grid.hAt);rxMarksBuild(d,Z,G);
  const W=RX_H-8;for(const b of [{x0:-RX_H,x1:-W,z0:-RX_H,z1:RX_H},{x0:W,x1:RX_H,z0:-RX_H,z1:RX_H},{x0:-RX_H,x1:RX_H,z0:-RX_H,z1:-W},{x0:-RX_H,x1:RX_H,z0:W,z1:RX_H}])d.boxesAdd.push(Object.assign({y0:-50,y1:80},b));
  // the black sun and a ring of distant spires
  const sun=new THREE.Mesh(new THREE.SphereGeometry(27,24,16),new THREE.MeshBasicMaterial({color:P0.acc,fog:false}));G.add(sun);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:P0.bg,fog:false}));G.add(halo);d.rxSky=[[sun,-150,130,-400],[halo,-144,129,-386]];
  // Sanctuary: a ring of glowing pillars, quartermaster, banker, contract board, the way home and the zone links
  const s=L.sanct,mt=M(P0.rock),gl=MB(P0.acc2);for(let i=0;i<10;i++){const a=i/10*6.283,x=s.x+Math.cos(a)*17,z=s.z+Math.sin(a)*17;const y=d.hAt(x,z);const g=new THREE.Group();g.position.set(x,y,z);part(g,geoBox,mt,0,3,0,1.2,6,1.2);part(g,geoIco,gl,0,6.6,0,0.5,0.5,0.5);G.add(g);circles.push({x,z,r:0.9});}
  const ring=new THREE.Mesh(new THREE.RingGeometry(5,5.6,40),new THREE.MeshBasicMaterial({color:P0.acc,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(s.x,d.hAt(s.x,s.z)+0.05,s.z);G.add(ring);
  const nc=[P0.rock,P0.g2,P0.acc];rxNpc(d,G,s.x+7,s.z-5,nc,'rxvend','🛒 Sanctuary quartermaster',s);rxNpc(d,G,s.x-7,s.z-5,nc,'rxbank','🏦 Bank',s);
  {const t={x:s.x,z:s.z-9};const g=new THREE.Group();g.position.set(t.x,d.hAt(t.x,t.z),t.z);part(g,geoBox,M(0x2b3742),0,1.0,0,1.8,2,0.5);part(g,geoBox,MB(P0.acc),0,1.5,0.26,1.4,0.9,0.05);G.add(g);d.boxesAdd.push({x0:t.x-0.9,x1:t.x+0.9,z0:t.z-0.3,z1:t.z+0.3,y0:-50,y1:80});d.rxObjs.push({k:'rxboard',x:t.x,z:t.z+0.8,label:'📜 Reach contracts'});}
  if(Z.i===0)rxNpc(d,G,s.x-10,s.z+3,[0x3a3a48,0xffe08a,0xb46aff],'rxarb','⚖️ The Arbiter (allegiance)',s);
  addPortal(d,s.x,s.z+13,'Leave the Umbral Reach');
  const prev=RX_ZONES[Z.i-1],next=RX_ZONES[Z.i+1];if(prev)rxStone(d,G,s.x-13,s.z+7,prev.pal.acc,'rxlink','🌀 '+prev.name+' (Lv '+prev.lv[0]+'+)',{to:prev.id});
  if(next)rxStone(d,G,s.x+13,s.z+7,next.pal.acc,'rxlink','🌀 '+next.name+' (Lv '+next.lv[0]+'+)',{to:next.id});
  // Garden: glowing trees around a shrine; its trader, shrine (and in the Pyre the Familiar-shaper) need the zone's Garden Key
  const gd=L.garden;for(let i=0;i<9;i++){const a=i/9*6.283,x=gd.x+Math.cos(a)*15,z=gd.z+Math.sin(a)*15,y=d.hAt(x,z);const g=new THREE.Group();g.position.set(x,y,z);part(g,new THREE.CylinderGeometry(0.2,0.35,1,6),M(0x2a2a22),0,2.5,0,1,5,1);part(g,geoIco,MB(i%2?P0.acc:P0.acc2),0,5.6,0,1.6,1.4,1.6);G.add(g);circles.push({x,z,r:0.6});}
  const dome=new THREE.Mesh(new THREE.SphereGeometry(13,24,12,0,6.283,0,Math.PI/2),new THREE.MeshBasicMaterial({color:P0.acc,transparent:true,opacity:0.12,side:THREE.DoubleSide,depthWrite:false}));dome.position.set(gd.x,d.hAt(gd.x,gd.z)-0.5,gd.z);G.add(dome);d.rxDome=dome;
  rxNpc(d,G,gd.x+4,gd.z,[P0.g2,P0.acc,P0.acc2],'rxspirit','👻 Spirit trader',gd);
  {const x=gd.x-4,z=gd.z;const g=new THREE.Group();g.position.set(x,d.hAt(x,z),z);part(g,geoBox,mt,0,0.6,0,1.6,1.2,1.6);part(g,geoIco,gl,0,1.8,0,0.7,0.7,0.7);G.add(g);circles.push({x,z,r:1});d.rxObjs.push({k:'rxbless',x,z,label:'✨ Garden blessing'});}
  if(Z.id==='pyre')rxNpc(d,G,gd.x,gd.z-5,[0x2a0a3a,0xb46aff,0xe0c8ff],'rxfam','🐈‍⬛ Familiar-shaper',gd);
  // dungeon door
  {const p=L.door;const g=new THREE.Group();g.position.set(p.x,d.hAt(p.x,p.z),p.z);part(g,geoBox,mt,-3,3,0,1.2,6,1.2);part(g,geoBox,mt,3,3,0,1.2,6,1.2);part(g,geoBox,mt,0,6.4,0,7.4,0.9,1.3);
    part(g,new THREE.PlaneGeometry(4.8,5.6),new THREE.MeshBasicMaterial({color:P0.acc,transparent:true,opacity:0.4,side:THREE.DoubleSide,depthWrite:false}),0,2.8,0,1,1,1);G.add(g);
    d.rxObjs.push({k:'rxdoor',x:p.x,z:p.z+1.5,label:'🚪 '+Z.dun.name+(Z.dun.keys?' (needs 5 Garden Keys)':''),id:Z.dun.id});}
  // waystones: step up to one to wake it, then travel between the ones you have woken
  L.way.forEach((q,i)=>rxStone(d,G,q.x,q.z,P0.acc2,'rxway','🗿 Waystone '+(i+1)+' · travel',{i}));
  boxes.push(...d.boxesAdd);
  G.add(new THREE.HemisphereLight(P0.hemi[0],P0.hemi[1],0.85));const dl=new THREE.DirectionalLight(0xffffff,0.45);dl.position.set(-60,120,-80);G.add(dl);
  d.plight=new THREE.PointLight(P0.acc,0.9,26,1.6);G.add(d.plight);rxGardenDome(d,Z);}
function rxGardenDome(d,Z){if(d.rxDome)d.rxDome.visible=!rxi().keys[Z.id];}
/* ---------- entering / leaving ---------- */
const RX_GATE={x:-6,z:24};// the Umbral Gate in Halden's Rest
function rxCanEnter(Z){return P.level<Z.lv[0]?Z.name+" opens at level "+Z.lv[0]:"";}
function rxEnter(zid,at){const Z=RXZ[zid];if(!Z)return false;const why=rxCanEnter(Z);if(why){warn(why);return false;}
  let ret=null;if(DUN&&DUN.reach){ret=DUN.ret;exitDungeon(true);}else if(DUN){warn('Leave this instance first');return false;}
  closePanel();if(P.mount)dismount();cancelCast();P.target=null;P.autoAtk=false;for(const p of projs)scene.remove(p.m);projs.length=0;for(const r of rings)scene.remove(r.m);rings.length=0;clearFx();
  const hidden=[];const keep=new Set([PM.g,pShadow]);for(const a of allies){keep.add(a.R.g);keep.add(a.shadow);}if(RXF.on)keep.add(RXF.on.g);for(const o of scene.children)if(o.visible&&!keep.has(o)){o.visible=false;hidden.push(o);}
  const d=DUN={id:'reach',reach:Z.id,D:{id:'rx_'+Z.id,name:Z.name,sub:'The Umbral Reach',cap:9999,lvl:Z.lv,rooms:[],loot:{}},mode:{},party:[],ret:ret||{x:P.pos.x,z:P.pos.z},hidden,
    worldEnemies:enemies.splice(0),worldLoots:loots.splice(0),saved:{c:circles.splice(0),b:boxes.splice(0),o:camOcc.splice(0)},fog0:scene.fog,bg0:scene.background,group:new THREE.Group(),
    rects:[[-RX_H+8,-RX_H+8,RX_SIZE-16,RX_SIZE-16]],portals:[],bosses:[],tele:[],cleared:false,t0:T,boxesAdd:[],rxCamps:[]};
  FLAT=true;scene.add(d.group);rxBuild(d,Z);scene.fog=new THREE.Fog(Z.pal.fog,40,230);scene.background=new THREE.Color(Z.pal.bg);
  const e0=RX_LAY.entry;d.entry={x:e0.x,z:e0.z};const p=at&&Math.abs(at.x)<RX_H-12&&Math.abs(at.z)<RX_H-12?at:e0;P.pos.set(p.x,d.hAt(p.x,p.z),p.z);P.rotY=Math.PI;camS.yaw=0;camS.cur=null;
  for(const a of allies){a.pos.set(p.x+1.6,d.hAt(p.x+1.6,p.z+0.6),p.z+0.6);a.target=null;}
  rxSpawnAll(d,Z);rxChunkVis(d);const R=rxi();R.at={z:Z.id,x:p.x,z2:p.z};
  banner('🌑 '+Z.name.toUpperCase(),Z.sub+' · Lv '+Z.lv[0]+'-'+Z.lv[1]+' · kill XP ×'+RX_XPK);
  if(!RX.told[Z.id]){RX.told[Z.id]=1;log('🌑 <b>'+esc(Z.name)+'</b>: the Sanctuary is safe (bank, quartermaster, contracts). '+(R.keys[Z.id]?'You hold this zone\'s Garden Key.':'The Garden (north-west) opens with this zone\'s Garden Key: the Keyguardian in the east carries it.')+' Dynas roam the west and north-east; the zone\'s dungeon is in the far north. Three waystones shorten the walk once you wake them, vehicles work here, and M opens the zone map.');}
  SFX.quest();save();return true;}
function rxLeave(){if(!DUN||!DUN.reach)return;if(P.mount)dismount();rxi().at=null;exitDungeon();}
{const _ex=exitDungeon;exitDungeon=function(silent){const d=DUN;const wasReach=d&&d.reach;const back=!wasReach&&d&&d.D&&d.D.reach&&RX.back;
  if(wasReach){for(const c of d.rxCamps||[])c.mobs=[];try{d.group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose();if(o.isSprite&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.rx)o.material.dispose();});}catch(e){}if(RXF.on&&!silent){}if(!silent&&!RX.moving)rxi().at=null;}
  const r=_ex.apply(this,arguments);if(!DUN&&(Math.abs(P.pos.x)>HALF||Math.abs(P.pos.z)>HALF))P.pos.set(RX_GATE.x,heightAt(RX_GATE.x,RX_GATE.z+4),RX_GATE.z+4);if(back&&!silent){const b=RX.back;RX.back=null;setTimeout(()=>{if(!DUN)rxEnter(b.z,{x:b.x,z:b.zz});},30);}else if(!wasReach&&!back)RX.back=null;return r;};}
// a zone dungeon is entered from its door inside the realm; leaving it brings you back to the door
{const _en=enterDungeon;enterDungeon=function(id,o){const D=DUNGEONS[id];if(D&&D.reach&&DUN&&DUN.reach){const door=RX_LAY.door;const zid=DUN.reach;
    const ck=dunEntryCheck(id,teamActive()?teamSnaps():null);if(!ck.ok&&!ck.story){warn(ck.msg||'You can\'t enter');return false;}
    RX.moving=1;const ret=DUN.ret;exitDungeon(true);RX.moving=0;P.pos.set(ret.x,heightAt(ret.x,ret.z),ret.z);RX.back={z:zid,x:door.x,zz:door.z+4};
    const ok=_en.apply(this,arguments);if(!ok){const b=RX.back;RX.back=null;rxEnter(b.z,{x:b.x,z:b.zz});}return ok;}
  return _en.apply(this,arguments);};}
/* ---------- camps, Keyguardian, dynas ---------- */
const RX_BK=0.32,RX_RESP=40;
function rxLvAt(Z,x,z){const f=clamp((RX_LAY.sanct.z-z)/(RX_SIZE*0.85),0,1);return Math.round(Z.lv[0]+(Z.lv[1]-Z.lv[0])*f);}
// Camps stream in and out around the player (RX_NEAR / RX_FAR), so a zone can hold ~500 enemies with only the nearby ones alive.
// A camp you leave half cleared keeps its count and its respawn timer.
const RX_NEAR=200,RX_FAR=265;
function rxSpawnAll(d,Z){const mix=Z.en.filter(e=>!e.small).map(e=>e.k);
  rxSites(Z).forEach((s,i)=>d.rxCamps.push({x:s.x,z:s.z,lv:rxLvAt(Z,s.x,s.z),n:s.n,live:s.n,on:0,pat:s.pat,leg:s.leg,el:s.el,mk:s.mk,mobs:[],resp:0,
    mix:s.leg?['legiontrooper','legiondrone','legiontrooper']:[mix[i%mix.length],mix[(i+1)%mix.length],mix[(i+2)%mix.length]]}));
  rxStream(d);rxBossSpawn(d,Z,Z.keyg,RX_LAY.keyg,'keyg');Z.dynas.forEach((b,i)=>rxBossSpawn(d,Z,b,RX_LAY.dyna[i],'dyna'));}
const rxAlive=c=>c.mobs.filter(e=>!e.dead&&enemies.includes(e));
// the HD model lists only let go of a removed rig after 30 s; with camps streaming, drop living ones straight away
function rxClearCamp(c){for(const e of c.mobs)if(enemies.includes(e)){const R=e.R,live=!e.dead;removeEnemy(e);if(live)for(const L of [HD_NPCS,HDY.cr.pend]){const i=L?L.indexOf(R):-1;if(i>=0)L.splice(i,1);}}c.mobs=[];}
function rxFillCamp(d,c,n){rxClearCamp(c);const N=n==null?c.n:n,full=N>=c.n,r0=c.mk!=null?9:3,r1=c.mk!=null?14:7;
  for(let i=0;i<N;i++){const a=i/N*6.283,x=c.x+Math.cos(a)*rand(r0,r1),z=c.z+Math.sin(a)*rand(r0,r1);const lead=c.el&&full&&i===0;const e=spawnDunMob(c.mix[i%c.mix.length],x,z,c.lv+(lead?1:randi(-1,0)));e.mode={};e.leash=c.pat?48:34;e.rxCamp=c;if(c.pat)e.wr=26;if(c.leg)e.legion=true;
    if(lead){e.elite=true;e.maxHp=e.hp=Math.round(e.maxHp*3);e.dmg*=1.3;e.T.name='Elder '+e.T.name;e.T.xp=(e.T.xp||1)*3.5;e.R.g.scale.multiplyScalar(1.3);}c.mobs.push(e);}
  c.resp=0;c.live=N;c.on=1;}
function rxStream(d){for(const c of d.rxCamps){const q=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);
    if(!c.on){if(q>RX_NEAR)continue;if(c.resp&&T>=c.resp){c.resp=0;c.live=c.n;}rxFillCamp2(d,c);}
    else if(q>RX_FAR){const L=rxAlive(c);if(L.some(e=>e.state==='chase'))continue;c.live=L.length;if(c.live<c.n&&!c.resp)c.resp=T+RX_RESP;rxClearCamp(c);c.on=0;}}}
function rxFillCamp2(d,c){const r=c.resp;rxFillCamp(d,c,c.live);c.resp=r;}
function rxBossSpawn(d,Z,bo,p,kind){const k=bo.k;if(T<(RX.bt[Z.id+k]||0))return null;const B=BOSSES[k];const e=spawnDunMob(B.etype,p.x,p.z,B.lvl,{boss:k});
  e.maxHp=e.hp=Math.round(e.maxHp*RX_BK*(kind==='keyg'?(k==='wreckcaptain'||k==='pyrekeeper'?0.35:0.55):1.3));e.dmg*=kind==='keyg'?1.15:1.8;
  e.boss={key:k,def:B,room:{cz:p.z,cx:p.x,w:36,d:36},final:false,engaged:false,done:{},next:{},enraged:false,baseT:e.T,baseDmg:e.dmg};e.leash=36;e.wr=0;e.rxKind=kind;e.rxZone=Z.id;d.bosses.push(e);return e;}
{const _bt=bossTick;bossTick=function(e){if(DUN&&DUN.reach&&e.boss&&e.boss.room){RX.cx=e.boss.room.cx||0;try{return _bt.apply(this,arguments);}finally{RX.cx=0;}}return _bt.apply(this,arguments);};}
{const _sm=spawnDunMob;spawnDunMob=function(t,x,z,lv,o){if(RX.cx)x+=RX.cx;return _sm.call(this,t,x,z,lv,o);};}
// waking waystones, and the name of a place as you walk into it
const rxWay=(z,i)=>!!((rxi().way[z]|0)&(1<<i));
function rxPlaces(d,Z){const R=rxi();RX_LAY.way.forEach((q,i)=>{if(!rxWay(Z.id,i)&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<14){R.way[Z.id]=(R.way[Z.id]|0)|(1<<i);SFX.quest();toast('🗿 Waystone '+(i+1)+' woken: travel to it from any waystone or the 🌑 Reach map (M)');save();}});
  const k=RX_LAY.marks.findIndex(q=>Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<48);if(k!==d.rxMk){d.rxMk=k;if(k>=0)banner(RX_MARKS[Z.id][k].toUpperCase(),Z.name+' · stronghold');}}
const rxSafe=d=>{const c=[Object.assign({n:'Sanctuary'},RX_LAY.entry)];RX_LAY.way.forEach((q,i)=>{if(rxWay(d.reach,i))c.push({n:'Waystone '+(i+1),x:q.x,z:q.z+4});});return c.sort((a,b)=>Math.hypot(P.pos.x-a.x,P.pos.z-a.z)-Math.hypot(P.pos.x-b.x,P.pos.z-b.z))[0];};
function rxWarp(i){const d=DUN;if(!d||!d.reach)return false;if(inCombat()){warn('Not while fighting');return false;}const q=i<0?RX_LAY.entry:rxWay(d.reach,i)?{x:RX_LAY.way[i].x,z:RX_LAY.way[i].z+4}:null;if(!q)return false;
  if(P.mount)dismount();P.target=null;P.autoAtk=false;P.pos.set(q.x,d.hAt(q.x,q.z),q.z);for(const a of allies){a.pos.set(q.x+1.6,d.hAt(q.x+1.6,q.z+0.6),q.z+0.6);a.target=null;}camS.cur=null;rxStream(d);rxChunkVis(d);ringFx(q.x,q.z,RXZ[d.reach].pal.acc,4,0.8);SFX.quest();save();return true;}
function rxTick(dt){const d=DUN;if(!d||!d.reach)return;rxFamTick(dt);for(const q of d.rxSky||[])q[0].position.set(P.pos.x+q[1],q[2],P.pos.z+q[3]);RX.acc+=dt;for(const q of d.rxObjs)if(q.sw)q.sw.rotation.z+=dt*1.2;if(RX.acc<1)return;RX.acc=0;const Z=RXZ[d.reach];
  rxStream(d);rxChunkVis(d);rxPlaces(d,Z);
  for(const c of d.rxCamps){if(!c.on)continue;const live=rxAlive(c);if(live.length<c.n&&!c.resp)c.resp=T+RX_RESP;
    if(c.resp&&T>=c.resp&&Math.hypot(P.pos.x-c.x,P.pos.z-c.z)>45&&!live.some(e=>e.state==='chase'))rxFillCamp(d,c);}
  for(const [bo,p,kind] of [[Z.keyg,RX_LAY.keyg,'keyg'],...Z.dynas.map((b,i)=>[b,RX_LAY.dyna[i],'dyna'])]){const alive=d.bosses.some(e=>e.boss&&e.boss.key===bo.k&&!e.dead&&enemies.includes(e));
    if(!alive&&T>=(RX.bt[Z.id+bo.k]||0)&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)>50){d.bosses=d.bosses.filter(e=>!(e.boss&&e.boss.key===bo.k));rxBossSpawn(d,Z,bo,p,kind);}}
  const R=rxi();R.at={z:Z.id,x:Math.round(P.pos.x),z2:Math.round(P.pos.z)};}
{const _ud=updDungeon;updDungeon=function(dt){const r=_ud.apply(this,arguments);try{rxTick(dt);}catch(e){console.warn('rxTick',e);}return r;};}
// kills: marks, spirits, keys/sigils, contracts
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_ke.apply(this,arguments);if(e&&!was&&e.dead&&inReach()&&!SIMST)try{rxOnKill(e);}catch(x){console.warn('rxOnKill',x);}return r;};}
function rxOnKill(e){const R=rxi();R.kills++;const zid=(DUN&&DUN.reach)||(DUN&&DUN.D&&DUN.D.reach);const Z=RXZ[zid];if(!Z)return;
  if(e.rxKind){const k=e.boss.key;RX.bt[Z.id+k]=T+(e.rxKind==='keyg'?300:rand(600,900));
    if(e.rxKind==='keyg'){if(!R.keys[Z.id]){R.keys[Z.id]=1;banner('🗝️ GARDEN KEY',Z.name+': the Garden is open to you');log('🗝️ <b>'+esc(Z.name)+' Garden Key</b>: the Garden\'s Spirit trader and blessing are yours now.');rxGardenDome(DUN,Z);}
      if(!R.sig[Z.id]){R.sig[Z.id]=1;toast('🔮 Umbral Sigil: '+Z.name+' ('+Object.keys(R.sig).length+'/6)');}rxMarks(8,'Keyguardian');}
    else{rxMarks(15,'dyna');const it=umbralItem(pick(['weapon','head','armor','hands','legs','feet']),e.lv);dropLoot(e.pos.x,e.pos.z,it);if(Math.random()<0.5)dropLoot(e.pos.x+1,e.pos.z,genSpirit(e.lv,null,3));}}
  else if(e.boss&&DUN&&DUN.D&&DUN.D.reach){rxMarks(e.boss.final?20:10,'dungeon boss');}
  else{if(Math.random()<0.12)rxMarks(1);if(Math.random()<0.035)dropLoot(e.pos.x,e.pos.z,genSpirit(e.lv,null,null));}
  const t=R.task;if(t&&t.z===Z.id&&(e.type===t.t||(e.T&&e.T.name===ETYPES[t.t].name))){t.have=Math.min(t.n,t.have+1);if(t.have===t.n)toast('📜 Contract done: return to a Sanctuary board');}}
// death in the Reach: revive at the Sanctuary (camps and bosses keep their state)
{const _dr=dunRespawn;dunRespawn=function(){const d=DUN;if(!d||!d.reach)return _dr.apply(this,arguments);clearTele();
  for(const e of d.bosses)if(!e.dead){e.hp=e.maxHp;e.state='idle';resetBoss(e);e.pos.set(e.home.x,d.hAt(e.home.x,e.home.z),e.home.z);}for(const e of enemies.slice())if(e.addOf)removeEnemy(e);
  P.dead=false;P.hp=S.maxHp;P.en=S.maxEn;const sf=rxSafe(d);P.pos.set(sf.x,d.hAt(sf.x,sf.z),sf.z);P.target=null;P.autoAtk=false;$('#death').classList.add('hidden');ringFx(sf.x,sf.z,0x6dff8a,4,1);SFX.heal();banner(sf.n.toUpperCase(),'Revived at the nearest safe place in '+RXZ[d.reach].name);save();};}
/* ---------- interactions inside a zone ---------- */
{const _di=dunInteract;dunInteract=function(p){const d=DUN;if(d&&d.reach){for(const q of d.rxObjs)if(Math.hypot(p.x-q.x,p.z-q.z)<(q.k==='rxlink'?3.2:3.0))return {k:q.k,label:q.label,o:q};
    for(const q of d.portals)if(Math.hypot(p.x-q.x,p.z-q.z)<3.4)return {k:'rxhome',label:'🌀 Leave the Umbral Reach'};return lootInteract(p);}return _di.apply(this,arguments);};}
function rxDo(n){const Z=DUN&&DUN.reach?RXZ[DUN.reach]:null;const R=rxi();
  switch(n.k){case 'rxhome':rxLeave();return true;
    case 'rxway':openReachMap();return true;
    case 'rxlink':{const T2=RXZ[n.o.to];if(P.level<T2.lv[0]){warn(T2.name+' opens at level '+T2.lv[0]);return true;}rxEnter(T2.id);return true;}
    case 'rxvend':vendTab='buy';VEND.ctx='rx_'+Z.id;openVendor();return true;
    case 'rxbank':openBank();return true;
    case 'rxboard':openReach('task');return true;
    case 'rxarb':openReach('al');return true;
    case 'rxdoor':openDoor(n.o.id);return true;
    case 'rxspirit':if(!R.keys[Z.id]){warn('The Garden\'s barrier holds: you need the '+Z.name+' Garden Key (the Keyguardian in the east)');return true;}vendTab='buy';VEND.ctx='rxg_'+Z.id;openVendor();return true;
    case 'rxbless':{if(!R.keys[Z.id]){warn('The Garden\'s barrier holds: you need the '+Z.name+' Garden Key');return true;}if(!R.al){warn('Choose an allegiance first (the Arbiter at the Threshold Sanctuary)');return true;}
      const A=RX_AL[R.al];addBuff('rxbless',A.n+' blessing',A.ic,1800,A.bless(P.level));ringFx(P.pos.x,P.pos.z,A.hex,4,1);banner(A.ic+' '+A.n.toUpperCase()+' BLESSING','30 minutes');return true;}
    case 'rxfam':{if(!R.keys[Z.id]){warn('The Garden\'s barrier holds: you need the '+Z.name+' Garden Key');return true;}const n6=Object.keys(R.sig).length;
      if(P.known.includes('umbralfam')){toast('🐈‍⬛ Your Familiar already answers you');return true;}
      if(n6<RX_ZONES.length){warn('The Familiar-shaper needs all six Umbral Sigils (you have '+n6+'). Each zone\'s Keyguardian carries one.');return true;}
      P.known.push('umbralfam');R.fam=true;banner('🐈‍⬛ UMBRAL FAMILIAR','Call the Umbral Familiar is in your Weave Book');log('🐈‍⬛ The Familiar-shaper binds an <b>Umbral Familiar</b> to you. Put <b>Call the Umbral Familiar</b> on your bar from the 📖 Weave Book.');save();return true;}}
  return false;}
{const _s2=stage2Do;stage2Do=function(n){if(n&&n.k&&n.k.startsWith('rx')&&rxDo(n))return true;return _s2.apply(this,arguments);};}
// the Umbral Gate in Halden's Rest and the Worldrim portal (game70)
{const _si=stage2Interact;stage2Interact=function(p){if(!DUN){if(Math.hypot(p.x-RX_GATE.x,p.z-RX_GATE.z)<4)return {k:'rxgate',label:'🌑 The Umbral Gate · the Umbral Reach (Lv 150+)'};
    if(typeof XN_PORTAL!=='undefined'&&Math.hypot(p.x-XN_PORTAL.x,p.z-XN_PORTAL.z)<6)return {k:'rxrim',label:'🌌 The Rim Gate · the Penumbral Wood (Lv 195+)'};}return _si.apply(this,arguments);};}
{const _s2b=stage2Do;stage2Do=function(n){if(n&&n.k==='rxgate'){const R=rxi();rxEnter(R.at&&RXZ[R.at.z]&&P.level>=RXZ[R.at.z].lv[0]?R.at.z:'threshold');return true;}if(n&&n.k==='rxrim'){rxEnter('penumbra');return true;}return _s2b.apply(this,arguments);};}
const RX_GATEM=(function(){const p=RX_GATE,y=heightAt(p.x,p.z);const g=new THREE.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(-p.x,-p.z);
  part(g,geoBox,M(0x1a1a22),-2.4,2.6,0,0.8,5.2,0.8);part(g,geoBox,M(0x1a1a22),2.4,2.6,0,0.8,5.2,0.8);part(g,geoBox,M(0x22222e),0,5.4,0,5.6,0.7,1);
  const ring=part(g,new THREE.TorusGeometry(1.9,0.14,6,26),MB(0xb46aff),0,2.6,0,1,1,1);const veil=part(g,new THREE.CircleGeometry(1.8,24),new THREE.MeshBasicMaterial({color:0x1a0a2a,transparent:true,opacity:0.85,side:THREE.DoubleSide}),0,2.6,0,1,1,1);
  scene.add(g);boxes.push({x0:p.x-3,x1:p.x+3,z0:p.z-0.6,z1:p.z+0.6,y0:y,y1:y+6});return {g,ring,veil};})();
{const _ub=updBanks;updBanks=function(dt){const r=_ub.apply(this,arguments);try{if(!DUN){RX_GATEM.ring.rotation.z+=dt*0.6;RX_GATEM.veil.material.opacity=0.7+0.15*Math.sin(T*2);}rxFamTick(dt);}catch(e){}return r;};}
/* ---------- vendors: Sanctuary quartermasters, Garden spirit traders ---------- */
RX_ZONES.forEach(Z=>{const far={x:1e6,z:1e6};
  HUBS.push({id:'rx_'+Z.id,o:far,vend:far,term:far,vn:Z.name+' Quartermaster',tn:'',title:Z.name.toUpperCase()+' QUARTERMASTER',stock(list,L){const lv=Math.max(L,Z.lv[0]);
    list.push(genItem(lv,'weapon',ASC,{wt:pick(wtAff(P.prof))}),genItem(lv,pick(ASLOTS),ASC,{fam:PROF_FAM[P.prof]}),genImplant(Math.min(IMPQL_MAX(),lv*5),null,3),genSpirit(lv,null,2),genSpirit(lv,null,1));}});
  HUBS.push({id:'rxg_'+Z.id,o:far,vend:far,term:far,vn:'Spirit trader',tn:'',title:Z.name.toUpperCase()+' GARDEN · SPIRITS',stock(list,L){const lv=Math.max(L,Z.lv[0]),R=rxi(),lean=R.al?RX_AL[R.al].lean:null;
    for(let i=0;i<6;i++){const sp=genSpirit(lv+1,SPIRIT_SLOTS[(i+Z.i)%8],i<2?3:2);if(lean&&sp.bonus.length){sp.bonus[0].s=pick(lean.filter(s=>s!=='dr'||true));sp.bonus[0].v=Math.max(sp.bonus[0].v,Math.round(bonusVal(sp.bonus[0].s,lv,1)*0.6));}list.push(sp);}}});});
/* ---------- contracts (one at a time) ---------- */
function rxOffers(Z){const L=Math.max(P.level,Z.lv[0]);const mix=Z.en.filter(e=>!e.small);return mix.slice(0,3).map((e,i)=>{const n=[8,12,16][i];return {z:Z.id,t:e.k,n,have:0,xp:Math.round(xpRw(Math.min(P.level,MAXLVL-1))*(0.05+0.02*i)),m:[6,10,14][i]};});}
function rxTaskTurnIn(){const R=rxi(),t=R.task;if(!t||t.have<t.n)return false;R.task=null;gainXp(t.xp);rxMarks(t.m,'contract');P.credits+=Math.round(40+P.level*3);SFX.quest();toast('📜 Contract complete');save();return true;}
/* ---------- panel ---------- */
const RXP={tab:'ov'};
function openReach(tab){if(tab)RXP.tab=tab;const R=rxi(),t=RXP.tab,Z=DUN&&DUN.reach?RXZ[DUN.reach]:null;const atS=Z&&Math.hypot(P.pos.x-RX_LAY.sanct.x,P.pos.z-RX_LAY.sanct.z)<22;
  const tabs=[['ov','🌑 Overview'],['sp','👻 Spirits'],['up','🌟 Umbral perks'],['task','📜 Contracts'],['gear','◐ Umbral gear'],['al','⚖️ Allegiance']];
  let h=`<div class="tabs" style="flex-wrap:wrap">${tabs.map(([k,n])=>`<button data-act="rxtab" data-t="${k}" class="${t===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(t==='ov'){h+=`<div class="stats"><b>The Umbral Reach</b> · Lv 150-220 · kill XP ×${RX_XPK} in the Reach. Past level 200 only the Reach teaches you more (elsewhere your XP goes into research). Enter through the 🌑 Umbral Gate in Halden's Rest (Lv 150+) or the 🌌 Rim Gate at the Worldrim (Lv 195+).<br>
      ◐ <b>${R.marks}</b> Umbral Marks · Allegiance: <b>${R.al?RX_AL[R.al].ic+' '+RX_AL[R.al].n:'none yet'}</b> · Sigils ${Object.keys(R.sig).length}/6${R.fam?' · 🐈‍⬛ Familiar bound':''}</div>`;
    for(const z of RX_ZONES)h+=`<div class="item" style="display:block;cursor:default${Z&&Z.id===z.id?';border-color:#b46aff':''}"><b>${esc(z.name)}</b> <small style="opacity:.75">Lv ${z.lv[0]}-${z.lv[1]} · ${DT[z.el].ic} ${DT[z.el].n}</small><br><small>${esc(z.sub)} · Garden Key ${R.keys[z.id]?'🗝️':'—'} · Sigil ${R.sig[z.id]?'🔮':'—'} · dungeon: ${esc(z.dun.name)}</small></div>`;}
  else if(t==='sp'){h+=`<div class="stats">Spirits bind to eight places of the body, apart from your implants. They drop from the Reach's enemies and dynas, and Garden Spirit traders sell them.</div><div class="h4">Bound</div>`;
    for(const s of SPIRIT_SLOTS){const it=R.spirits[s];h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>👻 <b>${SPIRIT_N[s]}</b>: ${it?esc(it.name)+' <small style="opacity:.8">'+it.bonus.map(fmtBonus).join(', ')+'</small>':'<small style="opacity:.6">empty</small>'}</div>${it?`<button class="sbtn alt" data-act="rxspun" data-s="${s}">Unbind</button>`:''}</div>`;}
    const pack=P.inv.filter(x=>x.kind==='spirit');h+=`<div class="h4" style="margin-top:8px">In your pack</div>`+(pack.length?pack.map(it=>`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>👻 ${esc(it.name)} <small style="opacity:.8">L${it.lvl} · ${it.bonus.map(fmtBonus).join(', ')}</small></div><button class="sbtn" data-act="rxspeq" data-id="${it.id}">Bind</button></div>`).join(''):'<div class="stats" style="opacity:.7">No spirits in your pack.</div>');}
  else if(t==='up'){const pts=rxPerkPts(),used=rxPerkUsed();h+=`<div class="stats">One Umbral perk point per level past 200: <b>${pts-used}</b> free of ${pts}.</div>`;
    for(const k of RX_PK){const p=RX_PERKS[k],r=R.up[k]|0;h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${p.ic} <b>${p.n}</b> <small>rank ${r}/${RX_PMAX} · ${r?p.d(r):'—'}${r<RX_PMAX?' → '+p.d(r+1):''}</small></div>${r<RX_PMAX&&used<pts?`<button class="sbtn" data-act="rxup" data-k="${k}">+1</button>`:''}</div>`;}
    if(used)h+=`<button class="sbtn alt" data-act="rxupreset" style="margin-top:6px">Reset Umbral perks</button>`;}
  else if(t==='task'){const tk=R.task;if(tk){const E=ETYPES[tk.t];h+=`<div class="stats">📜 <b>Current contract</b>: ${tk.have}/${tk.n} ${esc(E.name)} in ${esc(RXZ[tk.z].name)} · reward ${tk.xp.toLocaleString()} XP, ${tk.m} ◐.</div>`+(tk.have>=tk.n&&atS?`<button class="sbtn" data-act="rxtaskdone">Hand in</button>`:'')+`<button class="sbtn alt" data-act="rxtaskdrop" style="margin-left:6px">Drop it</button>`;}
    else if(!Z||!atS)h+='<div class="stats">Contract boards stand in every Sanctuary of the Reach.</div>';
    else{h+='<div class="stats">Pick one contract (one at a time).</div>';rxOffers(Z).forEach((o,i)=>{h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>Kill <b>${o.n} ${esc(ETYPES[o.t].name)}</b><br><small>${o.xp.toLocaleString()} XP · ${o.m} ◐ · credits</small></div><button class="sbtn" data-act="rxtake" data-i="${i}">Take</button></div>`;});}}
  else if(t==='gear'){if(!atS)h+='<div class="stats">Umbral gear is sold for ◐ Umbral Marks by Sanctuary quartermasters in the Reach.</div>';
    else{const L=Math.max(P.level,Z.lv[0]);h+=`<div class="stats">Ascendant gear at level ${L} with +15% base damage/armour and an extra bonus. You hold <b>${R.marks}</b> ◐.</div>`+RX_GEAR.map(([s,c])=>`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${SLOTICON[s]} <b>Umbral ${SLOTN[s]}</b> <small>(${s==='weapon'?WTYPES[PROF_WT[P.prof]].n:AFAM[PROF_FAM[P.prof]].n+' armour'})</small></div><button class="sbtn${R.marks<c?' locked':''}" data-act="rxbuy" data-s="${s}">${c} ◐</button></div>`).join('');}}
  else if(t==='al'){h+='<div class="stats">Your allegiance picks your Garden blessing and leans what Garden spirit traders sell. '+(Z&&Z.i===0&&atS?'The Arbiter will bind you now.':'Speak to the Arbiter in the Threshold Sanctuary to choose or change it'+(R.al?' (changing costs 25 ◐)':'')+'.')+'</div>';
    for(const k in RX_AL){const A=RX_AL[k];h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default${R.al===k?';border-color:'+A.col:''}"><div>${A.ic} <b style="color:${A.col}">${A.n}</b><br><small>${esc(A.d)}</small></div>${R.al===k?'<span class="chip on" style="min-height:0">Yours</span>':Z&&Z.i===0&&atS?`<button class="sbtn" data-act="rxal" data-k="${k}">${R.al?'Switch (25 ◐)':'Swear'}</button>`:''}</div>`;}}
  openPanel('🌑 THE UMBRAL REACH',h,'reach');}
{const _sa=stage3Act;stage3Act=function(a,b){const D=b.dataset,R=rxi();
  if(a==='rxtab'){openReach(D.t);return true;}
  if(a==='rxspeq'){spiritEquip(D.id);openReach('sp');return true;}if(a==='rxspun'){spiritUnequip(D.s);openReach('sp');return true;}
  if(a==='rxup'){if(rxPerkUsed()<rxPerkPts()&&(R.up[D.k]|0)<RX_PMAX){R.up[D.k]=(R.up[D.k]|0)+1;calcStats();save();}openReach('up');return true;}
  if(a==='rxupreset'){for(const k of RX_PK)R.up[k]=0;calcStats();save();openReach('up');return true;}
  if(a==='rxtake'){const Z=DUN&&DUN.reach?RXZ[DUN.reach]:null;if(Z&&!R.task){R.task=rxOffers(Z)[+D.i|0];save();}openReach('task');return true;}
  if(a==='rxtaskdone'){rxTaskTurnIn();openReach('task');return true;}if(a==='rxtaskdrop'){R.task=null;save();openReach('task');return true;}
  if(a==='rxbuy'){const g=RX_GEAR.find(x=>x[0]===D.s),Z=DUN&&DUN.reach?RXZ[DUN.reach]:null;if(g&&Z&&R.marks>=g[1]){const it=umbralItem(g[0],Math.max(P.level,Z.lv[0]));if(invAdd(it)){R.marks-=g[1];SFX.coin();toast('◐ '+it.name);save();}else warn('Your pack is full');}else if(g)warn('Not enough Umbral Marks');openReach('gear');return true;}
  if(a==='rxal'){if(!RX_AL[D.k])return true;if(R.al&&R.al!==D.k){if(R.marks<25){warn('Switching costs 25 ◐');return true;}R.marks-=25;}R.al=D.k;P.buffs=P.buffs.filter(x=>x.id!=='rxbless');calcStats();save();banner(RX_AL[D.k].ic+' '+RX_AL[D.k].n.toUpperCase(),'Your allegiance in the Umbral Reach');openReach('al');return true;}
  return _sa.apply(this,arguments);};}
try{btn('#bReach',()=>openReach());}catch(e){}
document.addEventListener('keydown',e=>{if(e.code==='KeyY'&&state==='play'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){if(panelOpen==='reach')closePanel();else openReach();}});
/* ---------- coming back to the zone you logged out in ---------- */
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{const R=rxi(),a=R.at;if(a&&RXZ[a.z]&&P.level>=RXZ[a.z].lv[0]&&!SIMST&&!SIMP)setTimeout(()=>{if(!DUN&&state==='play')rxEnter(a.z,{x:a.x,z:a.z2});},400);}catch(e){}return r;};}
// minimap markers for the zone's services and bosses

function reachExports(){return {RX_ZONES,RXZ,RX_LAY,RX,RXF,RX_AL,RX_PERKS,SPIRIT_SLOTS,rxi,rxEnter,rxLeave,rxDo,rxTick,rxOnKill,genSpirit,spiritEquip,spiritUnequip,umbralItem,openReach,rxOffers,rxTaskTurnIn,rxMarks,inReach,RX_GATE,rxPerkPts,rxSites,rxStream,rxWarp,RX_MARKS,rxSafe,rxAlive,RX_SIZE,simTeamEnter,get roster(){return roster;}};}
// Weave ranks for Lv 201-220: the lines Build M/DD extended get two more ranks (208 / 218)
(function rxWeaves(){const pc=v=>Math.round(v*100)+'%';const tops={};for(const w of Object.values(WEAVES)){if(!w.xn)continue;const t=tops[w.line];if(!t||w.tier>t.tier)tops[w.line]=w;}
  for(const line in tops){let prev=tops[line];const first=Object.values(WEAVES).filter(w=>w.line===line&&!w.excl).sort((a,b)=>a.tier-b.tier)[0]||prev;const root=first.name.replace(/\s+[IVXL]+$/,'');
    [208,218].forEach(lv=>{const w=Object.assign({},prev);delete w.req;w.tier=prev.tier+1;w.id=line+w.tier;if(WEAVES[w.id])w.id=line+'_r'+w.tier;w.lvl=lv;w.name=root+' '+XM_ROMAN(w.tier);w.xn=1;w.rx=1;
      let d=prev.desc||'';const rep=(k,f)=>{if(w[k]==null||typeof w[k]!=='number')return;const o=w[k];w[k]=f(o);d=d.split(pc(o)).join(pc(w[k]));};
      rep('mult',v=>Math.round(v*1.2*100)/100);rep('pct',v=>Math.min(0.95,Math.round((v+0.03)*100)/100));rep('heal',v=>Math.min(0.6,Math.round((v+0.02)*100)/100));
      if(w.cost)w.cost=Math.round(w.cost*1.12);w.desc=d;w.req=wreq(w.prof,w.lvl);WEAVES[w.id]=w;prev=w;});}})();
Object.assign(XM_TFX,{12:{c:'#b46aff',h:0xb46aff,f:[330,440,554,659,880,1108,1318,1760,2217]}});
(function(){const st=document.createElement('style');st.textContent='#tierFx.t12 .tfx-ring{border-color:#b46aff;box-shadow:0 0 70px #b46aff,0 0 140px #1a0a2a,inset 0 0 44px #e0c8ff}#tierFx.t12 .tfx-k{color:#e0c8ff;text-shadow:0 0 34px #b46aff,0 3px 6px #000}';document.head.appendChild(st);})();
{const _tu=tierUp;tierUp=function(t,lv){const el=$('#tierFx');if(el)el.classList.remove('t12');return _tu.apply(this,arguments);};}
// tracker line inside a zone: allegiance, marks, Garden Key, contract
{const _dt=dunTrack;dunTrack=function(){const d=DUN;if(!d||!d.reach)return _dt.apply(this,arguments);const Z=RXZ[d.reach],R=rxi(),t=R.task;
  return `<b>🌑 ${esc(Z.name)}</b> · Lv ${Z.lv[0]}-${Z.lv[1]}<br>◐ ${R.marks} · Garden Key ${R.keys[Z.id]?'🗝️':'—'}${t?' · 📜 '+t.have+'/'+t.n+' '+esc(ETYPES[t.t].name):''}`;};}
// balance-sim hook: enter a team dungeon with a given party (sets TEAM_ENTERING like enterTeamDungeon); dev only
function simTeamEnter(id,party){const td=TEAMD[id];if(!td)return false;const modeObj={hp:1.5+0.45*party.length,dmg:1.25,lvl:td.lvl,size:[td.minTeam,TEAM_COMP+1],team:true,tkey:id};
  const _tc=teamDunCheck;teamDunCheck=()=>({ok:true,lv:td.content,counted:[]});TEAM_ENTERING=id;try{return enterDungeon(id,{party,modeObj});}finally{TEAM_ENTERING=null;teamDunCheck=_tc;}}
