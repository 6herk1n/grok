/* ================= Build DG (2026-12-01, Claude): LEGION LEVELS (AO's alien levels, own names) =================
   A second progression bar for fighting the Hollow Legion (game46 invasions are the alien invasions):
   - Legion levels 0-30 (`P.leg` v1 via a futureFields wrapper, `legFields`). Legion XP comes from Hollow Legion kills: invaders (`e.inv`), their
     Generals, and the Breachships. Need per level `legNeed(n)` (`LEG_AXP`); each level opens at a character level (`LEG_GATE`, `legCap`), the 30th at 200.
     Rank titles every 3 levels (`LEG_RANKS`), shown in the Legion panel and the level-up banner.
   - Legion perks (`LEG_PERKS`): one point per Legion level, six perks of five ranks: armour %, power (+bonus vs the Legion), health %, attack speed,
     damage reduction, and Salvage (+Legion XP and cores). Applied by a statsFor wrapper (and a dmgEnemy wrapper for the anti-Legion bonus).
   - Legion cores (`cores`, a currency): invaders 20% 1 core, Generals 5, Breachship bosses 8. Spent at the Breach Forge (Legion panel) on Hollowplate,
     the Legion's own armour: five slots, four marks (I at Legion 5, II 12, III 20, IV 28) built at your level as Ascendant with +AC (all types),
     a mark bonus and the Hollowplate set bonus (2/4/5 pieces).
   - Breachships (AO's alien sectors): beating an invasion General drops a Breach Key (`keys`). The Legion panel boards a Breachship with it: an instanced
     dungeon scaled to your level (three hulls: `breach1` Lv 30-99, `breach2` 100-159, `breach3` 160-220; rooms are built at the hull's base level and
     the run's mode lifts them to you). Leaving puts you back where you boarded.
   Invasions also reach the ten Lv 101-200 hubs now (`INV_SITES`, `INV_TYPES`). Panel `openLegion(tab)` (⋯ menu `#bLegion`). Exports `legExports`. */
const LEG_VER=1,LEG_MAX=30;
// Build FS: 30 levels on AO's alien-level footing: a steep AXP cost per level and a character level that opens each one (LEG_GATE)
const LEG_AXP=[1500,9000,22500,42000,67500,99000,136500,180000,229500,285000,346500,414000,487500,567000,697410,857814,1055112,1297787,1596278,1931497,2298481,2689223,3092606,3494645,3879056,4228171,4608707,5023490,5475604,5968409];
const LEG_GATE=[5,15,25,35,45,55,65,75,85,95,105,110,115,120,125,130,135,140,145,150,155,160,165,170,175,180,185,190,195,200];
const legNeed=n=>LEG_AXP[clamp(n|0,0,LEG_MAX-1)],legNeedOld=n=>Math.round(60*Math.pow(n+1,1.4));
const legCap=c=>{const l=(c||P).level||1;let n=0;while(n<LEG_MAX&&l>=LEG_GATE[n])n++;return n;};
const legKillXp=(lv,k)=>Math.round((k==='boss'?500:k==='gen'?250:20)*Math.max(5,lv||1));
const LEG_RANKS=['Unblooded','Picket','Skirmisher','Breacher','Hull-cutter','Voidguard','Shipbreaker','Legionbane','Starward','Warden of the Breach','Hollowbane'];
const legRank=n=>LEG_RANKS[Math.min(LEG_RANKS.length-1,Math.floor(n/3))];
const LEG_PERKS={plate:{n:'Xenoplate',ic:'🛡️',d:r=>'+'+(3*r)+'% armour'},fury:{n:'Breach Fury',ic:'⚔️',d:r=>'+'+(2*r)+'% power, +'+(4*r)+'% damage to the Legion'},
  hide:{n:'Hollow Hide',ic:'❤️',d:r=>'+'+(3*r)+'% max health'},clock:{n:'Overclock',ic:'⏩',d:r=>'+'+(2*r)+'% attack speed'},nullf:{n:'Null Field',ic:'🔰',d:r=>'+'+(1.5*r)+'% damage reduction'},
  salv:{n:'Salvager',ic:'🧲',d:r=>'+'+(10*r)+'% Legion XP and cores'}};
const LEG_PK=Object.keys(LEG_PERKS),LEG_PMAX=5;
const LEG_MARKS=[{n:'I',leg:5,k:1},{n:'II',leg:12,k:1.35},{n:'III',leg:20,k:1.75},{n:'IV',leg:28,k:2.2}];
const LEG_COST={head:12,armor:20,hands:10,legs:16,feet:10};
function normLeg(o){o=o&&typeof o==='object'?o:{};const up={};for(const k of LEG_PK)up[k]=clamp((o.up&&o.up[k])|0,0,LEG_PMAX);
  const lv0=clamp(o.lv|0,0,LEG_MAX);let xp0=Math.max(0,o.xp|0);if(!o.ax)xp0=Math.min(legNeed(lv0)-1,Math.round(xp0/legNeedOld(lv0)*legNeed(lv0)));// ax: xp is on the AXP scale
  return {v:LEG_VER,ax:1,lv:lv0,xp:xp0,up,cores:Math.max(0,o.cores|0),keys:Math.max(0,o.keys|0),runs:Math.max(0,o.runs|0),kills:Math.max(0,o.kills|0)};}
function legFields(s){return {leg:normLeg(s.leg)};}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),legFields(s||{}));};}
function legi(c){c=c||P;if(!c.leg||c.leg.v!==LEG_VER)c.leg=normLeg(c.leg);return c.leg;}
const legPts=()=>legi().lv,legUsed=()=>LEG_PK.reduce((a,k)=>a+(legi().up[k]|0),0);
function legGain(n,why){const L=legi();n=Math.round(n*(1+0.1*(L.up.salv|0)));if(!(n>0))return;const cap=legCap();if(L.lv>=cap){L.xp=Math.min(L.xp+n,legNeed(L.lv)-1);return;}
  L.xp+=n;if(!SIMP)floatText(tmpV.set(P.pos.x,P.pos.y+3.1,P.pos.z),'+'+n.toLocaleString()+' AXP','xp');
  while(L.lv<cap&&L.xp>=legNeed(L.lv)){L.xp-=legNeed(L.lv);L.lv++;banner('👾 LEGION LEVEL '+L.lv,legRank(L.lv)+' · a Legion perk point');log('👾 <b>Legion level '+L.lv+'</b> ('+legRank(L.lv)+'). Spend the point in the 👾 Legion panel.');SFX.level();}
  if(L.lv>=cap)L.xp=Math.min(L.xp,legNeed(L.lv)-1);}
function legCores(n){if(!(n>0))return;const L=legi();n=Math.max(1,Math.round(n*(1+0.1*(L.up.salv|0))));L.cores+=n;if(!SIMP)floatText(tmpV.set(P.pos.x,P.pos.y+2.8,P.pos.z),'+'+n+' ⬢','xp');}
const isLegion=e=>!!e&&(e.inv||e.legion||(DUN&&DUN.D&&DUN.D.breach));
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_ke.apply(this,arguments);try{if(e&&!was&&e.dead&&isLegion(e)&&!SIMST){const L=legi();L.kills++;
  const gen=e.inv&&e.elite,boss=!!e.boss;legGain(legKillXp(e.lv,boss?'boss':gen?'gen':''));
  if(boss){legCores(8);dropLoot(e.pos.x,e.pos.z,genItem(e.lv,'gear',ASC));const mk=LEG_MARKS.reduce((a,M_,i)=>L.lv>=M_.leg?i:a,-1);if(mk>=0&&Math.random()<0.25)dropLoot(e.pos.x+1,e.pos.z,hollowItem(pick(ASLOTS),mk));}else if(gen){legCores(5);L.keys++;toast('🔑 Breach Key (Legion panel → Breachship)');}else if(Math.random()<0.2)legCores(1);}}catch(x){}return r;};}
// perks
{const _sf=statsFor;statsFor=function(c){const s=_sf.apply(this,arguments);const U=c&&c.leg&&c.leg.up;if(!U)return s;const r=k=>U[k]|0;
  if(r('plate')){s.armor=Math.round(s.armor*(1+0.03*r('plate')));if(s.ac)for(const t in s.ac)s.ac[t]=Math.round(s.ac[t]*(1+0.03*r('plate')));}
  if(r('fury'))s.power=(s.power||0)+2*r('fury');if(r('hide'))s.maxHp=Math.round(s.maxHp*(1+0.03*r('hide')));if(r('nullf'))s.dr=Math.min(60,(s.dr||0)+1.5*r('nullf'));
  if(r('clock')&&s.atkT){s.aspd=(s.aspd||0)+2*r('clock');s.atkT=Math.round(s.atkT/(1+0.02*r('clock'))*100)/100;}return s;};}
{const _de=dmgEnemy;dmgEnemy=function(e,mult,silent){const f=P.leg&&P.leg.up&&P.leg.up.fury;if(f&&isLegion(e))mult*=1+0.04*f;return _de.call(this,e,mult,silent);};}
/* ---------- Hollowplate (the Breach Forge) ---------- */
function hollowItem(slot,mk){const M_=LEG_MARKS[mk];const it=genItem(P.level,slot,ASC,{fam:PROF_FAM[P.prof]});it.hollow=mk+1;it.set='hollowplate';
  it.name='Hollowplate '+SLOTN[slot]+' '+M_.n;it.bonus.push({s:'ac_all',v:Math.round((4+P.level*3.5)*0.3*M_.k)});it.bonus.push({s:pick(['power','hp','crit']),v:Math.round(bonusVal('crit',P.level,1)*M_.k)});
  it.value=Math.round(it.value*1.4);return it;}
SETS.hollowplate={name:'Hollowplate',pieces:[],bonus:{2:{ac_all:60,power:4},4:{ac_all:140,power:8,hp:400},5:{dr:4,crit:4}}};
{const _il=itemLines;itemLines=function(it){const L=_il.apply(this,arguments);if(it&&it.hollow)L.splice(1,0,'👾 Hollowplate mark '+LEG_MARKS[it.hollow-1].n+' (Legion armour)');return L;};}
/* ---------- Breachships ---------- */
const LEG_HULLS=[{id:'breach1',lo:30,hi:99,types:['enforcer','sentry','stalker','warder']},{id:'breach2',lo:100,hi:159,types:['slagcrusher','glassmaw','ironstag','icebulwark']},{id:'breach3',lo:160,hi:220,types:['basaltbrute','spireback','meteorbrute','aurorastalker']}];
const LEG_BACK={p:null};
(function legReg(){const MK=RX_MK;
  const B=[{k:'breachcommander',name:'Breach Commander',rig:'boss',c:[0x2a2236,0x120e1a,0xb46bff,0x5affe0],hp:1900,dmg:24,mech:[['blinkslam','Boarding Strike'],['pools','Plasma Rain'],['adds','Boarders','legiontrooper']]},
    {k:'hivecore',name:'The Hive Core',rig:'golem',c:[0x1e1828,0x0e0a14,0xb46bff,0x5affe0],hp:2200,dmg:25,mech:[['nova','Core Purge'],['cross','Containment Lines'],['adds','Drones','legiondrone'],['enrage','Self-Destruct']]}];
  ETYPES.legiontrooper={name:'Legion Trooper',hi:true,dt:'energy',hp:120,dmg:16,atkCd:1.25,range:2.3,speed:6.4,aggro:18,xp:2.4,ranged:false,hitR:0.8,h:1.2,build:xnBuild({rig:'heavy',c:[0x2a2236,0x120e1a,0xb46bff]}),scale:0.86,desc:'Hollow Legion shock trooper'};
  ETYPES.legiondrone={name:'Legion Drone',hi:true,dt:'energy',hp:90,dmg:13,atkCd:2.0,range:18,speed:4.8,aggro:20,xp:2.2,ranged:true,ai:'kite',hitR:0.7,h:1.9,build:xnBuild({rig:'skitter',c:[0x2a2236,0x120e1a,0x5affe0]}),scale:0.8,desc:'Keeps its distance and fires plasma'};
  for(const H of LEG_HULLS){const L0=H.lo;B.forEach((bo,i)=>{const k=bo.k+'_'+H.id;ETYPES[k]=Object.assign({},{name:bo.name,dt:'energy',hp:bo.hp,dmg:bo.dmg,atkCd:i?2.0:1.9,range:i?4.8:4.2,speed:i?4.6:5.0,aggro:20,xp:20,ranged:false,hitR:i?1.6:1.0,h:i?2.6:1.9,build:xnBuild(bo),scale:i?2.2:1.9});
      BOSSES[k]={etype:k,lvl:L0+(i?3:1),intro:i?'When the Core purges, run IN to it!':'He boards you. Keep moving!',mech:bo.mech.map(([t,n,a])=>t==='adds'?{t:'adds',name:n,at:i?[0.6]:[0.5],etype:a,n:2,lvl:L0,desc:'Two '+ETYPES[a].name+'s join the fight.'}:MK[t](n))};});
    const ty=H.types.filter(t=>ETYPES[t]).concat(['legiontrooper','legiondrone']);const pk=(a,lv)=>a.map(i=>[ty[i%ty.length],lv]);
    DUNGEONS[H.id]={id:H.id,name:'Hollow Legion Breachship',sub:'A boarded Legion dropship, scaled to you',lvl:[H.lo,H.hi],minLvl:H.lo,cap:H.hi,rec:H.lo,door:{x:1e6,z:1e6},accent:0xb46bff,breach:true,
      desc:'A Breach Key opens the hatch of a grounded Hollow Legion ship. Fight through the hull to its Hive Core. Every kill counts toward your Legion level.',
      pal:{floor:0x1e1828,floor2:0x2a2236,wall:0x2a2236,trim:0x120e1a,glow:[0xb46bff,0x5affe0],fog:0x0e0a14,hemi:[0xd0c0ff,0x120e1a,0.7],plight:0xb46bff},
      rooms:[{w:20,d:18,entry:true},{w:24,d:22,packs:[pk([4,4,0],L0)]},{w:26,d:24,packs:[pk([1,5],L0),pk([4,2],L0)]},{w:30,d:28,boss:'breachcommander_'+H.id},
        {w:26,d:24,packs:[pk([2,4,5],L0+1)]},{w:26,d:24,packs:[pk([3,4,5,0],L0+2)]},{w:44,d:40,boss:'hivecore_'+H.id,final:true}],
      loot:{trashP:0},modes:{solo:{hp:1,dmg:1,lvl:0},group:{hp:2.6,dmg:1.3,lvl:1,size:[2,6]}}};
    SOLO_BK[H.id]=0.28;SOLO_BD[H.id]=1.6;
    DLAY[H.id]=[{s:'hall',w:30,d:24,o:0,nm:'Boarding Ramp'},{c:'gate',len:12},{s:'machine',w:40,d:32,o:1,nm:'Troop Bay',wing:{side:-1,kind:'loot',w:16,d:14}},{c:'lasers',len:12},
      {s:'machine',w:38,d:34,n:'Drone Racks',pk:1},{c:'corr',len:12},{s:'arena',w:36,d:34,o:2,nm:'The Bridge',sc:true},{c:'vents',len:14},{s:'machine',w:40,d:32,o:3,nm:'Reactor Ring'},{c:'lasers',len:12},
      {s:'machine',w:38,d:30,o:4,nm:'Core Access'},{c:'gate',len:12},{s:'arena',w:48,d:44,o:5,nm:'The Hive Core',sc:true}];
    DTHEME[H.id]={tex:'panel',texS:0.2,wallH:9,floor:0x1e1828,floor2:0x2a2236,wall:0x2a2236,trim:0x120e1a,acc:0xb46bff,glow:[0xb46bff,0x5affe0,0xb46bff],crack:0xb46bff,crackK:1.0,
      fog:0x0e0a14,fogN:30,fogF:110,hemi:[0xd0c0ff,0x120e1a,0.8],dir:0.4,light:[0xb46bff,0x5affe0,0xb46bff],pit:0xb46bff,water:0x5affe0,lava:false,part:{col:0x5affe0,size:0.16,vy:0.3,drift:0.3,add:true},shaft:0x5affe0,sky:[0x0e0a14,0xb46bff],name:'Legion ship hull, violet plasma light'};}})();
function legHull(){return LEG_HULLS.find(H=>P.level>=H.lo&&P.level<=H.hi)||null;}
function legBoard(){const L=legi(),H=legHull();if(!H){warn('Breachships open at level 30');return false;}if(L.keys<1){warn('You need a Breach Key: beat a Hollow Legion General in an invasion');return false;}
  if(DUN){warn('Leave this instance first');return false;}const back={x:P.pos.x,z:P.pos.z};
  const ok=enterDungeon(H.id,{modeObj:{hp:1,dmg:1,lvl:P.level-H.lo,size:[1,6]},party:teamActive()?teamSnaps():[]});if(!ok)return false;L.keys--;L.runs++;LEG_BACK.p=back;closePanel();
  banner('👾 BREACHSHIP','A Legion hull scaled to level '+P.level);save();return true;}
{const _ex=exitDungeon;exitDungeon=function(silent){const d=DUN;const br=d&&d.D&&d.D.breach;const r=_ex.apply(this,arguments);if(br&&LEG_BACK.p){const b=LEG_BACK.p;LEG_BACK.p=null;P.pos.set(b.x,heightAt(b.x,b.z),b.z);}return r;};}
/* ---------- invasions reach the Lv 101-200 hubs ---------- */
XN.regions.forEach((R,b)=>{INV_SITES[R.hub]=104+10*b;});INV_TYPES.push([100,['slagcrusher','glassmaw','ironstag']],[130,['icebulwark','geodebrute','bloatbell']],[160,['basaltbrute','spireback','meteorbrute']],[190,['meteorbrute','edgebreaker','aurorastalker']]);
/* ---------- panel ---------- */
const LGP={tab:'ov'};
function openLegion(tab){if(tab)LGP.tab=tab;const L=legi(),t=LGP.tab,cap=legCap();
  let h=`<div class="tabs">${[['ov','👾 Legion'],['perk','⭐ Legion perks'],['forge','⬢ Breach Forge']].map(([k,n])=>`<button data-act="lgtab" data-t="${k}" class="${t===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(t==='ov'){const need=legNeed(L.lv),f=L.lv>=LEG_MAX?1:Math.min(1,L.xp/need);
    h+=`<div class="stats"><b>Legion level ${L.lv}</b> · ${esc(legRank(L.lv))} · cap at your level: ${cap}${L.lv>=cap&&cap<LEG_MAX?' (character level '+LEG_GATE[cap]+' opens the next)':''}<br>
      Hollow Legion kills give alien XP (AXP): invaders, their Generals (+ a 🔑 Breach Key), Breachships and the Legion landing camps in the Umbral Reach. ⬢ <b>${L.cores}</b> Legion cores · 🔑 <b>${L.keys}</b> Breach Keys · ${L.kills} Legion kills · ${L.runs} Breachships</div>
      <div class="bar" style="height:10px;margin:6px 0;background:rgba(255,255,255,.08);border-radius:5px;overflow:hidden"><div style="height:100%;width:${Math.round(f*100)}%;background:#b46bff"></div></div><small>${L.lv>=LEG_MAX?'Max Legion level':L.xp.toLocaleString()+' / '+need.toLocaleString()+' AXP'}</small>`;
    const H=legHull();h+=`<div class="h4" style="margin-top:10px">Breachship</div><div class="stats">${H?'A hull scaled to your level ('+H.lo+'-'+H.hi+' band). Uses one Breach Key.':'Breachships open at level 30.'}</div>`+(H?`<button class="sbtn${L.keys<1?' locked':''}" data-act="lgboard">🚀 Board a Breachship (🔑 ${L.keys})</button>`:'');}
  else if(t==='perk'){const used=legUsed();h+=`<div class="stats">One Legion perk point per Legion level: <b>${L.lv-used}</b> free of ${L.lv}.</div>`;
    for(const k of LEG_PK){const p=LEG_PERKS[k],r=L.up[k]|0;h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${p.ic} <b>${p.n}</b> <small>rank ${r}/${LEG_PMAX} · ${r?p.d(r):'—'}${r<LEG_PMAX?' → '+p.d(r+1):''}</small></div>${r<LEG_PMAX&&used<L.lv?`<button class="sbtn" data-act="lgup" data-k="${k}">+1</button>`:''}</div>`;}
    if(used)h+=`<button class="sbtn alt" data-act="lgreset" style="margin-top:6px">Reset Legion perks</button>`;}
  else{const mk=LEG_MARKS.reduce((a,M_,i)=>L.lv>=M_.leg?i:a,-1);h+=`<div class="stats">Hollowplate: Legion armour built at your level (Ascendant, +AC against every damage type, Hollowplate set bonus at 2/4/5 pieces). ${mk>=0?'You can forge mark <b>'+LEG_MARKS[mk].n+'</b>.':'Mark I needs Legion level 5.'} ⬢ <b>${L.cores}</b> cores.</div>`;
    if(mk>=0)h+=ASLOTS.map(s=>`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${SLOTICON[s]} <b>Hollowplate ${SLOTN[s]} ${LEG_MARKS[mk].n}</b></div><button class="sbtn${L.cores<LEG_COST[s]?' locked':''}" data-act="lgforge" data-s="${s}" data-m="${mk}">${LEG_COST[s]} ⬢</button></div>`).join('');
    h+='<div class="stats" style="opacity:.75;margin-top:6px">Marks: '+LEG_MARKS.map(M_=>M_.n+' at Legion '+M_.leg).join(' · ')+'</div>';}
  openPanel('👾 THE HOLLOW LEGION',h,'legion');}
{const _sa=stage3Act;stage3Act=function(a,b){const D=b.dataset,L=legi();
  if(a==='lgtab'){openLegion(D.t);return true;}if(a==='lgboard'){legBoard();return true;}
  if(a==='lgup'){if(legUsed()<L.lv&&(L.up[D.k]|0)<LEG_PMAX){L.up[D.k]=(L.up[D.k]|0)+1;calcStats();save();}openLegion('perk');return true;}
  if(a==='lgreset'){for(const k of LEG_PK)L.up[k]=0;calcStats();save();openLegion('perk');return true;}
  if(a==='lgforge'){const s=D.s,mk=+D.m|0,c=LEG_COST[s];if(c&&L.cores>=c&&L.lv>=LEG_MARKS[mk].leg){const it=hollowItem(s,mk);if(invAdd(it)){L.cores-=c;SFX.coin();toast('⬢ '+it.name);save();}else warn('Your pack is full');}else warn('Not enough Legion cores');openLegion('forge');return true;}
  return _sa.apply(this,arguments);};}
try{btn('#bLegion',()=>openLegion());}catch(e){}
function legExports(){return {LEG_PERKS,LEG_MARKS,LEG_HULLS,legi,legGain,legCores,legNeed,legCap,LEG_AXP,LEG_GATE,legKillXp,legRank,legBoard,openLegion,hollowItem,isLegion};}
