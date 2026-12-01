/* ================= Build DF (2026-12-01, Claude): THE MAW, the Lv 220 raid of the Umbral Reach (modelled on AO's Pandemonium, own names) =================
   A RAIDS entry (game14 engine: team of 6 = you + roster companions, empty seats filled by contract mercenaries, weekly lockout of 2 runs, Raid Sigils
   per boss) whose gate stands in the Pyre of Ends (game71 zone, `rxObjs` k 'rxraid', added by an `rxBuild` wrapper). Entering from the zone leaves it
   first (`enterRaid` wrapper sets `RX.back`), and leaving the raid brings you back to the gate (game71's exitDungeon wrapper, `RAIDS.maw.reach`).
   Four bosses: The Gate of Teeth (a tank check), The Weeping Choir (adds), The Bone Tide (lines and a run-in nova) and The Hunger Below (everything, then
   an enrage). Loot is Sunforged rarity (raid-only top tier): a weapon per weapon type, a 5-piece set per armour family, a relic heart; first kill of
   The Hunger Below gives the title "the Unconsumed". Tuning: `RAID_K.maw` from team sims. Exports `mawExports`. */
const MAW_GATE={x:-200,z:-150};
const MAW_FAM={heavy:{set:'hungerplate',name:'Hungerplate',pieces:['Hungerplate Helm','Hungerplate Cuirass','Hungerplate Gauntlets','Hungerplate Greaves','Hungerplate Sabatons']},
  medium:{set:'maweater',name:'Maw-Eater',pieces:['Maw-Eater Mask','Maw-Eater Harness','Maw-Eater Grips','Maw-Eater Leggings','Maw-Eater Treads']},
  light:{set:'voidsilk',name:'Voidsilk',pieces:['Voidsilk Circlet','Voidsilk Robe','Voidsilk Wraps','Voidsilk Legwraps','Voidsilk Slippers']}};
const MAW_WPN={rifle:'Last Breath',shotgun:'Teethbreaker',pistol:'Final Mercy',blade:'Hungersunder',smg:'Twin Appetites',bow:'Gutstring',rod:'Sceptre of the Pit',emitter:'Maw-Heart Emitter',fist:'Fangs of the Deep',cannon:'Devourer'};
const MAW_K=2.25;// the Sunless (Lv 100) bonuses x2.25 = the Lv 220 top tier
(function mawReg(){
  const bos=[{k:'mawgate',name:'The Gate of Teeth',rig:'golem',c:[0x3a1a2a,0x12040a,0xff3a8a,0xffb0d8],hp:2400,dmg:30,sc:2.6,mech:[['slam','Closing Jaws'],['blinkslam','Bite'],['enrage','Starving']]},
    {k:'weepchoir',name:'The Weeping Choir',rig:'boss',c:[0x5a2a3a,0x2a0a1a,0xffb0d8,0xff3a8a],hp:2300,dmg:28,sc:2.3,mech:[['pools','Tears of Ash'],['adds','The Choir Answers','endbringer'],['enrage','Last Hymn']]},
    {k:'bonetide',name:'The Bone Tide',rig:'mauler',c:[0x8a7a6a,0x3a2a2a,0xff3a8a,0xffe0e0],hp:2500,dmg:30,sc:2.6,mech:[['cross','Rib Lines'],['nova','The Tide Turns'],['adds','Hunters','voidhunter'],['enrage','Flood of Bone']]},
    {k:'hunger',name:'The Hunger Below',rig:'mauler',c:[0x12040a,0x050002,0xff3a8a,0xb46aff],hp:3000,dmg:32,sc:3.2,n:12,mech:[['nova','Devour'],['cross','Teeth of the World'],['pools','Bile Rain'],['adds','The Hungry','pyrecolossus'],['enrage','Endless Appetite']]}];
  bos.forEach((bo,i)=>{const L=218+(i===3?2:i>1?1:0);ETYPES[bo.k]={name:bo.name,dt:'rad',hp:bo.hp,dmg:bo.dmg,atkCd:1.9,range:5,speed:4.6,aggro:22,xp:30+5*i,ranged:false,hitR:1.8,h:2.8,build:xnBuild(Object.assign({big:1},bo)),scale:bo.sc};
    BOSSES[bo.k]={etype:bo.k,lvl:L,intro:['Its jaws close every few seconds: only a tank should stand in front of it!','Kill the Endbringers it calls, and keep out of the ash.','Stand in the gaps of the rib lines; when the tide turns, run IN.','It eats everything. Keep moving, kill the Hungry, and save your cooldowns for the end.'][i],
      mech:bo.mech.map(([t,n,a])=>t==='adds'?{t:'adds',name:n,at:[0.7,0.4],etype:a,n:3,lvl:L-2,desc:'The '+ETYPES[a].name+'s join the fight.'}:RX_MK[t](n))};});
  const pk=(a,lv)=>a.map(k=>[k,lv]);
  const ids={w:[],set:{}};
  for(const wt in MAW_WPN){if(!WTYPES[wt])continue;const src=SUN_WPN[wt];const id='maw_'+wt;const b={};for(const s in src[1])b[s]=Math.round(src[1][s]*MAW_K);UNIQUES[id]={d:'maw',name:MAW_WPN[wt],slot:'weapon',wt,lvl:220,dmgM:1.2,rar:SUNR,bonus:b};ids.w.push(id);}
  for(const fam in MAW_FAM){const F=MAW_FAM[fam],S=SUN_FAM[fam];const pcs=[];SUN_SLOTS.forEach((sl,i)=>{const id='maw_'+F.set+i,b={};for(const s in S.b[i])b[s]=Math.round(S.b[i][s]*MAW_K);UNIQUES[id]={d:'maw',name:F.pieces[i],slot:sl,fam,lvl:220,set:F.set,rar:SUNR,bonus:b};pcs.push(id);});
    const SB=SETS[S.set]?SETS[S.set].bonus:{2:{power:6},4:{crit:4}};const sc=o=>{const r={};for(const s in o)r[s]=Math.round(o[s]*MAW_K);return r;};SETS[F.set]={name:F.name,pieces:pcs,bonus:Object.fromEntries(Object.entries(SB).map(([n,o])=>[n,sc(o)]))};ids.set[fam]=pcs;}
  UNIQUES.maw_heart={d:'maw',name:'Heart of the Hunger',kind:'imp',slot:'chest',ql:1100,relic:true,rar:SUNR,bonus:Object.fromEntries(Object.entries(UNIQUES.ember_heart.bonus).map(([s,v])=>[s,Math.round(v*220/48*1.2)]))};
  const allSet=Object.values(ids.set).flat();
  RAIDS.maw={id:'maw',raid:true,name:'The Maw',sub:'The pit at the heart of the Pyre of Ends',lvl:[218,220],minLvl:218,cap:MAXLVL,rec:220,gate:null,reach:'pyre',door:{x:1e6,z:1e6},accent:0xff3a8a,team:{size:6},
    lockout:{runs:2,period:'week'},tokens:{mawgate:3,weepchoir:3,bonetide:4,hunger:6},
    desc:'Under the Pyre of Ends the Reach opens like a mouth. Whatever made the Reach is still down there, and it is hungry. Bring a full team.',
    pal:{floor:0x2a141e,floor2:0x1e0e16,wall:0x3a1a2a,trim:0x12040a,glow:[0xff3a8a,0xffb0d8],fog:0x12040a,hemi:[0xff9ad0,0x12040a,0.66],plight:0xff3a8a},
    rooms:[{w:24,d:20,entry:true},{w:32,d:26,packs:[pk(['endbringer','voidhunter','voidhunter','endwarden'],218),pk(['pyrecolossus','endbringer','voidhunter'],218)]},{w:38,d:34,boss:'mawgate'},
      {w:32,d:26,packs:[pk(['endwarden','endbringer','endbringer','voidhunter'],219),pk(['pyrecolossus','pyrecolossus','endwarden'],219)]},{w:38,d:34,boss:'weepchoir'},
      {w:32,d:26,packs:[pk(['voidhunter','voidhunter','voidhunter','endbringer','endwarden'],219)]},{w:40,d:36,boss:'bonetide'},
      {w:32,d:26,packs:[pk(['pyrecolossus','endwarden','endbringer','voidhunter','endbringer'],220)]},{w:48,d:44,boss:'hunger',final:true}],
    loot:{mawgate:{items:ids.w.slice(0,4).concat(allSet.filter((_,i)=>i%5===0)),extraP:0.3},weepchoir:{items:ids.w.slice(3,7).concat(allSet.filter((_,i)=>i%5===1||i%5===2)),extraP:0.3},
      bonetide:{items:ids.w.slice(6).concat(allSet.filter((_,i)=>i%5===3)),extraP:0.35},hunger:{items:ids.w.concat(allSet),extraP:0.5,relic:'maw_heart',relicP:0.1},trashP:0.03},
    modes:{team:{hp:2.6,dmg:1.15,lvl:0,size:[6,6]}}};
  DLAY.maw=[{s:'hall',w:30,d:24,o:0,nm:'The Lip'},{c:'gate',len:12},{s:'cavern',w:40,d:32,o:1,nm:'The Gullet'},{c:'corr',len:12},{s:'arena',w:40,d:36,o:2,nm:'The Gate of Teeth',sc:true},{c:'bridge',len:18},
    {s:'cavern',w:38,d:30,o:3,nm:'Weeping Hollow'},{c:'vents',len:14},{s:'nave',w:40,d:36,o:4,nm:'The Choir Pit',sc:true},{c:'corr',len:12},{s:'chasm',w:40,d:32,o:5,nm:'The Bone Shelf'},{c:'bridge',len:18},
    {s:'arena',w:42,d:38,o:6,nm:'The Tide',sc:true},{c:'gate',len:12},{s:'cavern',w:40,d:32,o:7,nm:'The Last Gut'},{c:'corr',len:12},{s:'arena',w:50,d:46,o:8,nm:'The Hunger Below',sc:true}];
  DTHEME.maw={tex:'basalt',texS:0.2,wallH:11,floor:0x2a141e,floor2:0x1e0e16,wall:0x3a1a2a,trim:0x12040a,acc:0xff3a8a,glow:[0xff3a8a,0xffb0d8,0xff3a8a],crack:0xff3a8a,crackK:1.2,
    fog:0x12040a,fogN:26,fogF:110,hemi:[0xffd0e8,0x12040a,0.8],dir:0.38,light:[0xff3a8a,0xffb0d8,0xff3a8a],pit:0xff3a8a,water:0xff3a8a,lava:true,part:{col:0xffb0d8,size:0.2,vy:0.5,drift:0.3,add:true},shaft:0xffb0d8,sky:[0x12040a,0xff3a8a],name:'A living pit of teeth and bone'};
  RAID_K.maw=[0.6,2.2];Object.assign(RAID_BOSS_K,{mawgate:1.9,weepchoir:1.6,bonetide:1.4,hunger:1.0});})();
// the gate in the Pyre of Ends
{const _rb=rxBuild;rxBuild=function(d,Z){const r=_rb.apply(this,arguments);if(Z.id==='pyre'){const p=MAW_GATE,G=d.group;const g=new THREE.Group();g.position.set(p.x,d.hAt(p.x,p.z),p.z);
    for(let i=0;i<7;i++){const a=i/7*Math.PI;part(g,geoCone,MB(i%2?0xff3a8a:0xffb0d8),Math.cos(a)*5,4,Math.sin(a)*1.2,0.6,8,0.6).rotation.z=-(a-Math.PI/2)*0.6;}
    const pit=part(g,new THREE.CircleGeometry(4.5,28),new THREE.MeshBasicMaterial({color:0x12040a,side:THREE.DoubleSide}),0,0.08,0,1,1,1);pit.rotation.x=-Math.PI/2;
    const ring=part(g,new THREE.TorusGeometry(4.6,0.18,6,30),MB(0xff3a8a),0,0.12,0,1,1,1);ring.rotation.x=Math.PI/2;G.add(g);
    d.rxObjs.push({k:'rxraid',x:p.x,z:p.z+6,label:'🦷 The Maw · raid (Lv 218+, team of 6)'});}return r;};}
{const _do=rxDo;rxDo=function(n){if(n&&n.k==='rxraid'){openRaid('maw');return true;}return _do.apply(this,arguments);};}
{const _er=enterRaid;enterRaid=function(id,ids){const R=RAIDS[id];if(R&&R.reach&&DUN&&DUN.reach){const zid=DUN.reach;RX.moving=1;const ret=DUN.ret;exitDungeon(true);RX.moving=0;P.pos.set(ret.x,heightAt(ret.x,ret.z),ret.z);
    RX.back={z:zid,x:MAW_GATE.x,zz:MAW_GATE.z+8};const ok=_er.apply(this,arguments);if(!ok){const b=RX.back;RX.back=null;rxEnter(b.z,{x:b.x,z:b.zz});}return ok;}return _er.apply(this,arguments);};}
A_('dun','maw1','The Unconsumed','Defeat The Hunger Below in The Maw',50,()=>(P.raidClears&&P.raidClears.maw)|0,1,{title:'the Unconsumed'});
// balance-sim hook: enter The Maw with given roster ids (dev only)
function simRaidEnter(id,ids){return enterRaid(id,ids);}
function mawExports(){return {MAW_GATE,MAW_FAM,MAW_WPN,simRaidEnter};}
