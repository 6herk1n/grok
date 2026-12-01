/* ================= Build DI (2026-12-01, Claude): THE ORG CITY (AO's org cities, solo: the org is your roster) =================
   Found an org (name + colour) and build its city: an instanced plaza (`DUN.org`, `orgEnter`, flat like the apartment) reached from the ⋯ menu
   (`#bOrg`) or the city gate in Halden's Rest (`ORG_GATE`). Account-wide state in localStorage `dustreach_org_v1` (`orgLoad`/`orgSave`; in EXP_KEYS
   and EXP_OPT, game20), shared by every character on the roster.
   Buildings (`ORG_B`, tiers 0-5, built for credits by whoever you play; each needs the City Controller at that tier):
   - City Controller: the city's level; unlocks the other buildings' tiers.
   - Advantage Hall (AO city advantages): pick as many advantages as its tier (`ORG_ADV`: XP, power, health, run speed, credits from kills, research,
     energy regen, armour). Visiting the city (or the hall) gives the City Blessing buff (`orgbless`, 2 h) with them; XP/credits/research use wrappers.
   - Supply Depot: once a day per character, free Med-stims (more per tier).
   - Transit Pad (AO whompahs): travel from the city to any Conduit node you know.
   - Defence Grid (AO alien city raids): call the Hollow Legion on your city (cooldown `ORG_RAID_CD`); three waves at your level plus a Legion General;
     turrets (one per tier) shoot attackers. A win pays credits, Legion XP (they count as Legion kills), cores and a Breach Key.
   The city grows visibly: each building's model gets taller and brighter with its tier; banners in the org colour. Exports `orgExports`. */
const ORG_KEY='dustreach_org_v1',ORG_VER=1,ORG_RAID_CD=20*60*1000;
const ORG_GATE={x:6,z:24};const ORG_MEM={o:null};// in-memory copy (the source of truth this session; localStorage is written through)
const ORG_COLS=[['Ember',0xff8a3a],['Teal',0x3affd8],['Violet',0xb46aff],['Gold',0xffd25a],['Crimson',0xff4a5a],['Ice',0x8ae8ff]];
const ORG_B={ctrl:{n:'City Controller',ic:'🏛️',d:'The heart of the city. Its tier caps every other building.',cost:[0,3000,15000,50000,150000,400000],pos:[0,-14]},
  hall:{n:'Advantage Hall',ic:'✨',d:'City advantages: one per tier, given as the City Blessing (2 h) when you visit.',cost:[0,2000,8000,30000,90000,250000],pos:[-16,-4]},
  depot:{n:'Supply Depot',ic:'📦',d:'Free Med-stims once a day per character (2 + tier).',cost:[0,1500,6000,20000,60000,160000],pos:[16,-4]},
  pad:{n:'Transit Pad',ic:'🌀',d:'Travel from the city to any Conduit node you know.',cost:[0,2500,0,0,0,0],max:1,pos:[-14,12]},
  def:{n:'Defence Grid',ic:'🗼',d:'Call a Hollow Legion raid on the city. One turret per tier fights with you.',cost:[0,2500,10000,35000,100000,260000],pos:[14,12]}};
const ORG_ADV={xp:{n:'Scholars',ic:'📘',d:'+6% XP'},power:{n:'Armoury',ic:'⚔️',d:'+3% power'},hp:{n:'Infirmary',ic:'❤️',d:'+5% max health'},run:{n:'Couriers',ic:'🏃',d:'+20 Run Speed'},
  cred:{n:'Treasury',ic:'💰',d:'+10% credits from kills'},rsch:{n:'Archive',ic:'🔬',d:'+10% research gain'},regen:{n:'Wellspring',ic:'🔋',d:'+10% energy regen'},ac:{n:'Bastion',ic:'🛡️',d:'+4% armour'}};
function orgLoad(){let o=null;if(ORG_MEM.o)o=JSON.parse(JSON.stringify(ORG_MEM.o));else try{o=JSON.parse(localStorage.getItem(ORG_KEY)||'null');}catch(e){}o=o&&typeof o==='object'?o:{};const t={};for(const k in ORG_B)t[k]=clamp((o.t&&o.t[k])|0,0,ORG_B[k].max||5);
  return {v:ORG_VER,name:typeof o.name==='string'?o.name.slice(0,24):'',col:clamp(o.col|0,0,ORG_COLS.length-1),t,adv:Array.isArray(o.adv)?o.adv.filter(a=>ORG_ADV[a]).slice(0,5):[],
    raid:+o.raid||0,won:Math.max(0,o.won|0),depot:o.depot&&typeof o.depot==='object'?o.depot:{},founded:+o.founded||0};}
function orgSave(o){ORG_MEM.o=JSON.parse(JSON.stringify(o));lsSet(ORG_KEY,JSON.stringify(o));}
const ORG={raid:null,acc:0};
const orgHas=k=>{const b=P.buffs&&P.buffs.find(x=>x.id==='orgbless');return !!(b&&b.adv&&b.adv.includes(k));};
function orgBless(){const o=orgLoad();if(!o.name||!o.adv.length)return;const m={};for(const a of o.adv){if(a==='power')m.power=3;if(a==='hp')m.hp=Math.round((80+15*(P.level-1))*0.05);if(a==='run')m.run=20;}
  addBuff('orgbless',o.name+' blessing','🏛️',7200,m);const b=P.buffs.find(x=>x.id==='orgbless');if(b)b.adv=o.adv.slice();}
{const _sf=statsFor;statsFor=function(c){const s=_sf.apply(this,arguments);const b=c&&c.buffs&&c.buffs.find(x=>x.id==='orgbless');if(b&&b.adv&&b.adv.includes('ac')){s.armor=Math.round(s.armor*1.04);if(s.ac)for(const t in s.ac)s.ac[t]=Math.round(s.ac[t]*1.04);}return s;};}
{const _gx=gainXp;gainXp=function(n){return _gx.call(this,n>0&&orgHas('xp')?Math.round(n*1.06):n);};}
{const _ra=rschAdd;rschAdd=function(n){return _ra.call(this,n>0&&orgHas('rsch')?Math.round(n*1.1):n);};}
{const _er=enRegenC;enRegenC=function(){const v=_er.apply(this,arguments);return orgHas('regen')?v*1.1:v;};}
{const _ke=killEnemy;killEnemy=function(e){const c0=P.credits,was=e&&e.dead;const r=_ke.apply(this,arguments);if(e&&!was&&e.dead&&orgHas('cred')&&P.credits>c0)P.credits+=Math.round((P.credits-c0)*0.1);return r;};}
/* ---------- the city instance ---------- */
function orgEnter(){const o=orgLoad();if(!o.name){openOrg();return false;}if(DUN||P.dead)return false;if(inCombat()){warn('You can\'t go to the city in combat');return false;}
  closePanel();if(P.mount)dismount();cancelCast();P.target=null;P.autoAtk=false;for(const p of projs)scene.remove(p.m);projs.length=0;for(const r of rings)scene.remove(r.m);rings.length=0;clearFx();
  const hidden=[];const keep=new Set([PM.g,pShadow]);for(const a of allies){keep.add(a.R.g);keep.add(a.shadow);}for(const ob of scene.children)if(ob.visible&&!keep.has(ob)){ob.visible=false;hidden.push(ob);}
  const d=DUN={id:'org',org:true,D:{id:'org',name:o.name+' City',sub:'Your org city',cap:9999,lvl:[1,MAXLVL],rooms:[],loot:{}},mode:{},party:[],ret:{x:P.pos.x,z:P.pos.z},hidden,
    worldEnemies:enemies.splice(0),worldLoots:loots.splice(0),saved:{c:circles.splice(0),b:boxes.splice(0),o:camOcc.splice(0)},fog0:scene.fog,bg0:scene.background,group:new THREE.Group(),
    rects:[[-30,-30,60,60]],portals:[],bosses:[],tele:[],cleared:false,t0:T,boxesAdd:[],orgObjs:[]};
  FLAT=true;scene.add(d.group);orgBuild(d,o);scene.fog=new THREE.Fog(0x2a2a36,40,140);scene.background=new THREE.Color(0x3a4458);
  d.entry={x:0,z:22};P.pos.set(0,0,22);P.rotY=Math.PI;camS.yaw=0;camS.cur=null;for(const a of allies){a.pos.set(1.6,0,22.6);a.target=null;}
  orgBless();banner('🏛️ '+o.name.toUpperCase(),'Your org city · City Controller tier '+o.t.ctrl);SFX.quest();save();return true;}
function orgBuild(d,o){const G=d.group,col=ORG_COLS[o.col][1];const mt=M(0x6a6a72),dk=M(0x3a3a42),gl=MB(col);
  part(G,geoBox,M(0x8a8a90),0,-0.25,0,64,0.5,64);for(let i=-24;i<=24;i+=8){part(G,geoBox,M(0x7a7a80),i,0.004,0,0.2,0.01,60);part(G,geoBox,M(0x7a7a80),0,0.004,i,60,0.01,0.2);}
  const wall=(x,z,sx,sz)=>{part(G,geoBox,dk,x,1.5,z,sx,3,sz);d.boxesAdd.push({x0:x-sx/2,x1:x+sx/2,z0:z-sz/2,z1:z+sz/2,y0:0,y1:3});};wall(0,-31,64,2);wall(-31,0,2,64);wall(31,0,2,64);wall(-18,31,28,2);wall(18,31,28,2);
  for(const [x,z] of [[-30,-30],[30,-30],[-30,30],[30,30],[-6,31],[6,31]]){part(G,geoBox,dk,x,3,z,2.4,6,2.4);part(G,geoBox,gl,x,6.4,z,1.2,0.6,1.2);part(G,geoBox,gl,x+0.8,4.2,z,0.06,2.2,1.2);}
  for(const k in ORG_B){const B=ORG_B[k],t=o.t[k],[x,z]=B.pos;const h=t?3+t*2.2:1;const g=new THREE.Group();g.position.set(x,0,z);
    if(t){part(g,geoBox,mt,0,h/2,0,7,h,6);part(g,geoBox,dk,0,h+0.4,0,7.6,0.8,6.6);for(let i=0;i<t;i++)part(g,geoBox,gl,-3.55,1+i*1.8,0,0.06,0.9,2.6);part(g,geoIco,gl,0,h+1.6,0,0.7,0.7,0.7);
      d.boxesAdd.push({x0:x-3.5,x1:x+3.5,z0:z-3,z1:z+3,y0:0,y1:h});}
    else{part(g,geoBox,M(0x5a5a60),0,0.3,0,7,0.6,6);for(const [a,b] of [[-3,-2.5],[3,-2.5],[-3,2.5],[3,2.5]])part(g,geoBox,dk,a,1.2,b,0.3,2.4,0.3);}
    G.add(g);const ix=x+(x<0?5:x>0?-5:0),iz=z+(k==='ctrl'?5:0);d.orgObjs.push({k:'orgb',b:k,x:ix,z:iz,label:B.ic+' '+B.n+(t?' (tier '+t+')':' (not built)')});}
  if(o.t.def)for(let i=0;i<o.t.def;i++){const a=i/5*6.283,x=Math.cos(a)*22,z=Math.sin(a)*22;part(G,new THREE.CylinderGeometry(0.6,0.9,4,8),dk,x,2,z,1,1,1);part(G,geoIco,gl,x,4.4,z,0.6,0.6,0.6);}
  addPortal(d,0,27,'Leave the city');boxes.push(...d.boxesAdd);
  G.add(new THREE.HemisphereLight(0xfff0e0,0x404048,0.95));const dl=new THREE.DirectionalLight(0xffffff,0.5);dl.position.set(20,40,10);G.add(dl);d.plight=new THREE.PointLight(col,0.8,26,1.6);G.add(d.plight);}
{const _di=dunInteract;dunInteract=function(p){const d=DUN;if(d&&d.org){for(const q of d.orgObjs)if(Math.hypot(p.x-q.x,p.z-q.z)<3.6)return {k:'orgb',b:q.b,label:q.label};
  for(const q of d.portals)if(Math.hypot(p.x-q.x,p.z-q.z)<3.4)return {k:'dexit',label:'🌀 Leave the city'};return lootInteract(p);}return _di.apply(this,arguments);};}
{const _s2=stage2Do;stage2Do=function(n){if(n&&n.k==='orgb'){openOrg(n.b);return true;}if(n&&n.k==='orggate'){orgEnter();return true;}return _s2.apply(this,arguments);};}
{const _si=stage2Interact;stage2Interact=function(p){if(!DUN&&Math.hypot(p.x-ORG_GATE.x,p.z-ORG_GATE.z)<4){const o=orgLoad();return {k:'orggate',label:'🏛️ '+(o.name?o.name+' City':'Found an org city')};}return _si.apply(this,arguments);};}
const ORG_GATEM=(function(){const p=ORG_GATE,y=heightAt(p.x,p.z);const g=new THREE.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(-p.x,-p.z);
  part(g,geoBox,M(0x5a5a62),-2.2,2.4,0,0.8,4.8,0.8);part(g,geoBox,M(0x5a5a62),2.2,2.4,0,0.8,4.8,0.8);part(g,geoBox,M(0x6a6a72),0,5,0,5.2,0.7,1);
  const s=part(g,geoBox,MB(0xffd25a),0,4.2,0.1,3.4,0.6,0.08);scene.add(g);boxes.push({x0:p.x-2.8,x1:p.x+2.8,z0:p.z-0.6,z1:p.z+0.6,y0:y,y1:y+5.5});return {g,s};})();
/* ---------- city raids (the Hollow Legion attacks your city) ---------- */
function orgRaidStart(){const o=orgLoad(),d=DUN;if(!d||!d.org)return false;if(!o.t.def){warn('Build the Defence Grid first');return false;}if(ORG.raid){warn('A raid is already on');return false;}
  const left=o.raid+ORG_RAID_CD-Date.now();if(left>0){warn('The Legion regroups: '+Math.ceil(left/60000)+' min');return false;}o.raid=Date.now();orgSave(o);
  ORG.raid={wave:0,t:T+3,live:[],gen:null,lv:Math.max(10,P.level)};closePanel();banner('⚠ CITY RAID','The Hollow Legion is landing in '+o.name+' City');SFX.boom();return true;}
function orgRaidSpawn(n,elite){const R=ORG.raid;const ty=invTypes(R.lv).concat(['legiontrooper','legiondrone']).filter(t=>ETYPES[t]);const out=[];
  for(let i=0;i<n;i++){const a=rand(0,6.283),x=Math.cos(a)*24,z=Math.sin(a)*24;const e=elite?makeElite('legiontrooper',x,z,R.lv,'👑 Legion Warlord',0x3a2a5a,{hp:7,dmg:1.4,scale:1.9,glow:0xb46bff,xp:6}):makeEnemy(pick(ty),x,z,R.lv,true);
    e.legion=true;e.dun=true;e.leash=80;e.state='chase';e.nextAtk=T+1;ringFx(x,z,0xb46bff,2.4,0.5);out.push(e);}return out;}
function orgRaidTick(dt){const R=ORG.raid,d=DUN;if(!R)return;if(!d||!d.org){ORG.raid=null;return;}const o=orgLoad();
  R.live=R.live.filter(e=>!e.dead&&enemies.includes(e));
  if(!R.live.length&&T>=R.t){if(R.wave<3){R.wave++;R.live=orgRaidSpawn(2+R.wave+Math.min(3,o.t.def),false);toast('⚠ Wave '+R.wave+'/3');R.t=T+4;}
    else if(!R.gen){R.gen=orgRaidSpawn(1,true)[0];R.live=[R.gen];banner('👑 LEGION WARLORD','Defeat it to break the raid');}
    else{const c=Math.round(200+P.level*20*(1+0.2*o.t.def));P.credits+=c;const L=legi();L.keys++;legCores(6+o.t.def*2);o.won++;orgSave(o);banner('🏛️ CITY HELD','+'+c+'¢ · +1 Breach Key · Legion cores');log('🏛️ <b>'+esc(o.name)+' City</b> beat a Legion raid (+'+c+'¢, a Breach Key, cores). Raids won: '+o.won+'.');SFX.quest();ORG.raid=null;save();return;}}
  ORG.acc+=dt;if(ORG.acc>=1){ORG.acc=0;const turrets=o.t.def;if(turrets)for(let i=0;i<turrets;i++){const a=i/5*6.283,tx=Math.cos(a)*22,tz=Math.sin(a)*22;
      const e=R.live.filter(x=>!x.dead).sort((p,q)=>Math.hypot(p.pos.x-tx,p.pos.z-tz)-Math.hypot(q.pos.x-tx,q.pos.z-tz))[0];if(e&&Math.hypot(e.pos.x-tx,e.pos.z-tz)<30){
        e.hp-=Math.round(e.maxHp*(e.elite?0.006:0.03));e.hitT=0.15;if(!SIMP)fireProj(new V3(tx,4.4,tz),e,ORG_COLS[o.col][1],40,()=>{});if(e.hp<=0)killEnemy(e);else if(e.state!=='chase')aggro(e);}}}}
{const _ud=updDungeon;updDungeon=function(dt){const r=_ud.apply(this,arguments);try{if(DUN&&DUN.org)orgRaidTick(dt);}catch(e){console.warn('orgRaid',e);}return r;};}
{const _ex=exitDungeon;exitDungeon=function(silent){const was=DUN&&DUN.org;if(was&&ORG.raid){for(const e of ORG.raid.live)if(enemies.includes(e))removeEnemy(e);ORG.raid=null;}return _ex.apply(this,arguments);};}
/* ---------- panel ---------- */
function openOrg(tab){const o=orgLoad();
  if(!o.name){openPanel('🏛️ FOUND AN ORG',`<div class="stats">An org is shared by every character on your roster. Name it to found its city, then build it up with credits.</div>
    <div style="margin:8px 0"><input id="orgName" maxlength="24" placeholder="Org name" style="width:100%;padding:8px;font-size:16px"></div><div class="tabs" style="flex-wrap:wrap">${ORG_COLS.map(([n,c],i)=>`<button data-act="orgcol" data-i="${i}" style="color:#${c.toString(16).padStart(6,'0')}">● ${n}</button>`).join('')}</div>
    <button class="sbtn" data-act="orgfound" style="margin-top:8px">Found the org</button>`,'org');ORG.pickCol=0;return;}
  const inC=DUN&&DUN.org;let h=`<div class="stats"><b style="color:#${ORG_COLS[o.col][1].toString(16).padStart(6,'0')}">${esc(o.name)}</b> · City Controller tier ${o.t.ctrl} · raids won ${o.won} · ${P.credits.toLocaleString()}¢ on ${esc(P.name)}${inC?'':' · <button class="sbtn" data-act="orggo">Go to the city</button>'}</div>`;
  for(const k in ORG_B){const B=ORG_B[k],t=o.t[k],mx=B.max||5,next=t+1;const cap=k==='ctrl'?5:o.t.ctrl;const cost=next<=mx?B.cost[next]:0;const can=next<=mx&&(k==='ctrl'||next<=cap);
    h+=`<div class="item" style="display:block;cursor:default${tab===k?';border-color:#ffd25a':''}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div>${B.ic} <b>${B.n}</b> <small>tier ${t}/${mx}</small><br><small style="opacity:.8">${B.d}</small></div>
      ${next<=mx?(can?`<button class="sbtn${P.credits<cost?' locked':''}" data-act="orgup" data-k="${k}">${t?'Upgrade':'Build'} · ${cost.toLocaleString()}¢</button>`:`<small style="opacity:.6">needs Controller ${next}</small>`):'<span class="chip on" style="min-height:0">Max</span>'}</div>`;
    if(k==='hall'&&t)h+=`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${Object.entries(ORG_ADV).map(([a,A])=>`<button class="sbtn${o.adv.includes(a)?'':' alt'}" data-act="orgadv" data-a="${a}" title="${A.d}">${A.ic} ${A.n} · ${A.d}</button>`).join('')}</div><small style="opacity:.75">${o.adv.length}/${t} advantages chosen</small>`;
    if(k==='depot'&&t&&inC)h+=`<button class="sbtn" data-act="orgdepot" style="margin-top:6px">Collect today's supplies (${2+t} Med-stims)</button>`;
    if(k==='pad'&&t&&inC)h+=`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${knownNodes().map(id=>{const n=nodeById(id);return n?`<button class="sbtn alt" data-act="orgtp" data-id="${id}">🌀 ${esc(n.name)}</button>`:'';}).join('')}</div>`;
    if(k==='def'&&t&&inC){const left=Math.max(0,o.raid+ORG_RAID_CD-Date.now());h+=`<button class="sbtn${left?' locked':''}" data-act="orgraid" style="margin-top:6px">⚠ Call a Legion raid${left?' (in '+Math.ceil(left/60000)+' min)':''}</button>`;}
    h+='</div>';}
  openPanel('🏛️ '+o.name.toUpperCase(),h,'org');}
{const _sa=stage3Act;stage3Act=function(a,b){const D=b.dataset;
  if(a==='orgcol'){ORG.pickCol=+D.i|0;pbody.querySelectorAll('[data-act="orgcol"]').forEach(x=>x.classList.toggle('on',x===b));return true;}
  if(a==='orgfound'){const el=document.getElementById('orgName');const n=(el&&el.value||'').replace(/\s+/g,' ').trim().slice(0,24);if(n.length<2){warn('Pick a name of 2-24 characters');return true;}
    const o=orgLoad();o.name=n;o.col=ORG.pickCol|0;o.founded=Date.now();o.t.ctrl=Math.max(1,o.t.ctrl);orgSave(o);banner('🏛️ '+n.toUpperCase(),'Your org is founded');openOrg();return true;}
  if(a==='orggo'){orgEnter();return true;}
  if(a==='orgup'){const o=orgLoad(),k=D.k,B=ORG_B[k],next=o.t[k]+1;if(!B||next>(B.max||5)||(k!=='ctrl'&&next>o.t.ctrl))return true;const c=B.cost[next];if(P.credits<c){warn('Not enough credits');return true;}
    P.credits-=c;o.t[k]=next;if(k==='hall'&&o.adv.length>next)o.adv=o.adv.slice(0,next);orgSave(o);SFX.coin();toast(B.ic+' '+B.n+' tier '+next);save();if(DUN&&DUN.org){const r=DUN.ret;exitDungeon(true);P.pos.set(r.x,heightAt(r.x,r.z),r.z);orgEnter();}openOrg(k);return true;}
  if(a==='orgadv'){const o=orgLoad();const i=o.adv.indexOf(D.a);if(i>=0)o.adv.splice(i,1);else if(o.adv.length<o.t.hall)o.adv.push(D.a);else{warn('The Advantage Hall holds '+o.t.hall+' at its tier');return true;}orgSave(o);if(DUN&&DUN.org)orgBless();openOrg('hall');return true;}
  if(a==='orgdepot'){const o=orgLoad(),day=new Date().toISOString().slice(0,10),id=activeId||P.name;if(o.depot[id]===day){warn('Already collected today');return true;}o.depot[id]=day;orgSave(o);P.stims+=2+o.t.depot;toast('📦 +'+(2+o.t.depot)+' Med-stims');save();openOrg('depot');return true;}
  if(a==='orgtp'){const n=nodeById(D.id);if(n&&DUN&&DUN.org){exitDungeon(true);P.pos.set(n.x+2,heightAt(n.x+2,n.z+2),n.z+2);banner('🌀 '+n.name.toUpperCase(),'Transit from your city');save();}return true;}
  if(a==='orgraid'){orgRaidStart();return true;}
  return _sa.apply(this,arguments);};}
try{btn('#bOrg',()=>{const o=orgLoad();if(o.name&&!DUN)openOrg();else openOrg();});}catch(e){}
function orgExports(){return {ORG,ORG_B,ORG_ADV,ORG_GATE,orgLoad,orgSave,orgEnter,orgBless,openOrg,orgRaidStart,orgHas};}
{const _dt=dunTrack;dunTrack=function(){const d=DUN;if(!d||!d.org)return _dt.apply(this,arguments);const o=orgLoad(),R=ORG.raid;
  return `<b>🏛️ ${esc(o.name)} City</b> · Controller ${o.t.ctrl}<br>${R?'⚠ Legion raid · wave '+R.wave+'/3'+(R.gen?' · Warlord':''):'Buildings: walk up to one · ⋯ › 🏛️ Org City'}`;};}
