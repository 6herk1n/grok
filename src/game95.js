/* ================= Build ES (2026-12-14, Claude): Pharmacy & twinking tools (AO Pharmacy tradeskills) =================
   AO players twinked into higher-QL gear with Treatment Laboratories/Libraries, First-Aid kits, special stims and kits and
   tradeskill helpers (coffee machines, lock picks, tutoring devices). DR versions, all made with ⚗️ Distilling or 🔨 Forging:
   - First-Aid Kit (sold + crafted): instant heal that works in combat, 20 s recharge, scaled by First Aid.
   - Treatment Kit, Lockbreaker Kit, Tradeskill Coffee: timed buffs to Treatment / Breaking & Entry + Trap Disarm /
     Fabrication + Implant Assembly + Breaking & Entry (for installing higher implants and crafting Sempervyre weapons).
   - Treatment Library, Precision Toolkit, Lockpick of Eight: Utils-slot tools (game79 util1/util3) with big skill bonuses.
   Recipes join QREC (src start / vendor / drop like the rest), so learning, ranks and the craft bar work unchanged. */
Object.assign(CONSUM,{
  fakit:{name:'First-Aid Kit',icon:'🩹',dur:1,mods:L=>({}),price:L=>20+L*3,desc:'Heals 30-70% of your health at once, even in combat (more with First Aid). 20 s recharge.'},
  treatkit:{name:'Treatment Kit',icon:'🩺',dur:600,craftOnly:true,mods:L=>({treat:15+L*4,faid:10+L*2}),price:L=>0,desc:'Big +Treatment and +First Aid for 10 min (install higher implants)'},
  lockkit:{name:'Lockbreaker Kit',icon:'🗝️',dur:600,craftOnly:true,mods:L=>({bne:15+L*4,trapd:10+L*3}),price:L=>0,desc:'+Breaking & Entry and +Trap Disarm for 10 min'},
  coffee:{name:'Tradeskill Coffee',icon:'☕',dur:1800,craftOnly:true,mods:L=>({fab:10+L*3,ia:10+L*3,bne:6+L*2}),price:L=>0,desc:'+Fabrication, +Implant Assembly and +Breaking & Entry for 30 min'}});
const PH_TOOLS={
  tlib:{n:'Treatment Library',slot:'util1',ic:'📚',bon:L=>[['treat',8+L*2.2],['faid',4+L]],d:'Utils 1 tool: +Treatment and +First Aid'},
  ptk:{n:'Precision Toolkit',slot:'util1',ic:'🧰',bon:L=>[['fab',8+L*2.2],['ia',6+L*1.6]],d:'Utils 1 tool: +Fabrication and +Implant Assembly'},
  lp8:{n:'Lockpick of Eight',slot:'util3',ic:'🗝️',bon:L=>[['bne',8+L*2.2],['trapd',4+L]],d:'Utils 3 tool: +Breaking & Entry and +Trap Disarm'}};
const PH_REC=[
  {id:'d_fak',ts:'distill',n:'First-Aid Kits',ic:'🩹',rk:8,mats:[['bloom',2],['scrap',1]],out:{c:'fakit',n:3},src:'start'},
  {id:'d_treat',ts:'distill',n:'Treatment Kit',ic:'🩺',rk:35,mats:[['bloom',3],['shard',1]],out:{c:'treatkit',n:2},src:'vendor'},
  {id:'d_lock',ts:'distill',n:'Lockbreaker Kit',ic:'🗝️',rk:45,mats:[['bloom',2],['circuit',2]],out:{c:'lockkit',n:2},src:'vendor'},
  {id:'d_coffee',ts:'distill',n:'Tradeskill Coffee',ic:'☕',rk:55,mats:[['bloom',3],['core',1]],out:{c:'coffee',n:2},src:'drop'},
  {id:'f_tlib',ts:'forge',n:'Treatment Library',ic:'📚',rk:30,mats:[['ore',3],['circuit',2],['shard',1]],out:{tool:'tlib'},src:'vendor'},
  {id:'f_ptk',ts:'forge',n:'Precision Toolkit',ic:'🧰',rk:45,mats:[['ore',4],['circuit',2],['shard',1]],out:{tool:'ptk'},src:'vendor'},
  {id:'f_lp8',ts:'forge',n:'Lockpick of Eight',ic:'🗝️',rk:50,mats:[['ore',3],['circuit',3]],out:{tool:'lp8'},src:'vendor'}];
for(const r of PH_REC){if(!QREC.some(x=>x.id===r.id))QREC.push(r);if(r.src==='start'&&!QSTART.includes(r.id))QSTART.push(r.id);}
function phTool(k,L){const D=PH_TOOLS[k];L=Math.max(1,L|0);const it=genX(L,D.slot,2);it.name=D.n;it.phtool=k;it.crafted=P.name;
  it.bonus=D.bon(L).map(([s,v])=>({s,v:Math.round(v)}));return it;}
{const _qc=qCraft;qCraft=function(id,roll){const r=qRec(id);if(!r||!r.out||!r.out.tool)return _qc.apply(this,arguments);
  const c=qCheck(id);if(!c.ok){warn(c.known?'Requirements not met':'You have not learned this recipe');return null;}
  if(P.inv.length>=24){warn('Your pack is full');return null;}
  for(const [mt,n] of r.mats)qTake(mt,n,1);const it=phTool(r.out.tool,P.level);P.inv.push(it);
  qc().n++;qSkillUp(r.ts,c.req,roll);SFX.loot();toast(r.ic+' '+r.n+': '+it.name);log(r.ic+' Crafted <b>'+esc(it.name)+'</b> · '+it.bonus.map(fmtBonus).join(', '));save();return it;};}
// First-Aid Kit: instant heal instead of a buff
{const _uc=useConsum;useConsum=function(k){if(k!=='fakit')return _uc.apply(this,arguments);
  if(!(P.consum.fakit>0)){warn('You have none');return;}if(P.dead)return;P.scd=P.scd||{};
  if((P.scd.fakit||0)>T){warn('First-Aid Kit recharging ('+Math.ceil(P.scd.fakit-T)+'s)');return;}
  if(P.hp>=S.maxHp-0.5){warn('Already at full health');return;}
  P.consum.fakit--;P.scd.fakit=T+20;const sk=typeof skR==='function'?Math.min(1,skR('faid')):0.5;healPlayer(S.maxHp*(0.3+0.4*sk));SFX.heal();save();};}
function phExports(){return {PH_TOOLS,PH_REC,phTool};}
