/* ================= Build EW (2026-12-14, Claude): more AO tradeskill lines (🧪 Upgrades tab in 🛠 Tradeskills) =================
   AO analogues, own names:
   - Rebuilt Sempervyre (AO Rebuilt Perennium): a Sempervyre weapon + Rebuild Core + Stabiliser Flux -> QL 300 Rebuilt version.
   - Weapon rails (AO crude / -000 / Mantis upgrades): three upgrade stages on any weapon, +6% damage and a bonus each.
   - Veilcloth armour (AO Jobe armour tiers): Reach armour crafted at Tier 1, upgraded to Tier 2 and 3 with Veil Thread + Marks.
   - Ancient bracers (AO Ancient Combat/Medical/Technical bracers): wrist pieces from Ancient Devices (Reach dungeon bosses).
   - Blades of Dawn and Dusk (AO Sword of Dawn/Dusk): a melee blade from two Sunshards or two Duskshards + an Emberheart Core.
   - Ofab requisitions (AO Ofab gear + Victory Points): bought in the ✦ Writ exchange a few levels below you, then raised to
     your level here for ✦ writs (the same item keeps its name, stats regenerate at the new level).
   New parts (🧰 parts bag): Rebuild Core / Stabiliser Flux / Veil Thread / Ancient Device / Sunshard / Duskshard, all from the Reach. */
Object.assign(MATS,{reb_core:{n:'Rebuild Core',ic:'🔶'},reb_flux:{n:'Stabiliser Flux',ic:'🧪'},veilthr:{n:'Veil Thread',ic:'🧵'},
  anc_dev:{n:'Ancient Device',ic:'🏺'},sunshard:{n:'Sunshard',ic:'🌞'},duskshard:{n:'Duskshard',ic:'🌘'}});
const UP_RAIL=['','Crude Rail','Refined Rail','Masterwork Rail'],UP_RAILB=['','crit','power','aspd'];
const UP_BRACER={combat:{n:'Ancient Combat Bracer',bon:L=>[['power',3+Math.round(L/30)],['wpn',6+L],['crit',2]]},medical:{n:'Ancient Medical Bracer',bon:L=>[['treat',6+L],['faid',4+L*0.8],['hp',Math.round(10+L*2)]]},
  technical:{n:'Ancient Technical Bracer',bon:L=>[['fab',6+L],['ia',6+L],['bne',4+L*0.6]]}};
const UP_VEIL=['head','armor','hands','legs','feet'];
// regenerate a gear item's stats at level L, keeping its identity
function upRegen(it,L,rIdx){const g=genItem(L,it.slot==='weapon'?'weapon':it.slot,rIdx==null?it.r:rIdx,it.slot==='weapon'?{wt:it.wt}:{fam:it.fam});
  it.lvl=L;it.r=g.r;if(g.dmg)it.dmg=g.dmg;if(g.armor)it.armor=g.armor;it.req=g.req;it.bonus=g.bonus;it.value=g.value;if(it.ql)it.ql=L*5;return it;}
const UPR=[
  {id:'rebuild',n:'Rebuild a Sempervyre weapon',ic:'🔶',d:'QL 300 Rebuilt version: level 220, 10% more damage than the original line, one more bonus (AO Rebuilt Perennium).',
    tgt:it=>it.per&&!it.reb,mats:[['reb_core',1],['reb_flux',1]],sk:'fab',req:()=>fabReq(1100),
    apply:it=>{const k=PER_WPN[it.per].k*1.1;upRegen(it,220,3);it.dmg=Math.round(it.dmg*k);it.reb=1;it.ql=1100;it.name='Rebuilt '+PER_WPN[it.per].n;
      for(const [s,v] of PER_WPN[it.per].bon)it.bonus.push({s,v:v+2});it.bonus.push({s:'power',v:6});return it.name;}},
  {id:'rail',n:'Weapon rail upgrade',ic:'🔩',d:'Three stages on any weapon (Crude → Refined → Masterwork): +6% damage each, plus crit, power, then attack speed.',
    tgt:it=>it.kind==='gear'&&it.slot==='weapon'&&(it.rail|0)<3,mats:it=>[[['scrap',2]],[['scrap',2],['circuit',2]],[['circuit',2],['core',1]]][(it&&it.rail)|0],sk:'fab',req:it=>fabReq(itemQL(it))+10*((it.rail|0)+1),q80:true,
    apply:it=>{const s=(it.rail|0)+1;it.rail=s;it.dmg=Math.round(it.dmg*1.06)+1;const b=UP_RAILB[s],v=b==='aspd'?3:b==='crit'?2:3;const x=it.bonus.find(q=>q.s===b);if(x)x.v+=v;else it.bonus.push({s:b,v});return UP_RAIL[s]+' on '+it.name;}},
  {id:'veil1',n:'Veilcloth armour · Tier 1',ic:'🧵',d:'A piece of Reach armour (pick the slot below) at your level, Rare. Upgrade it to Tier 2 and 3 (AO Jobe armour).',
    make:true,lv:150,mats:[['veilthr',4],['ore',3]],marks:40,sk:'fab',req:()=>fabReq(P.level*5)-80,
    apply:()=>{const s=UPC.slot;const it=genItem(P.level,s,2,{fam:PROF_FAM[P.prof]});it.veil=1;it.name='Veilcloth '+SLOTN[s]+' (T1)';it.bonus.push({s:'nres',v:Math.round(5+P.level*0.3)});P.inv.push(it);return it.name;}},
  {id:'veilup',n:'Veilcloth armour · upgrade tier',ic:'🧵',d:'Tier 1 → 2 → 3: regenerates the piece at your level one rarity higher, keeping its Veilcloth bonus.',
    tgt:it=>it.veil&&it.veil<3,mats:it=>[['veilthr',it&&it.veil===2?10:6]],marks:it=>it&&it.veil===2?160:80,sk:'fab',req:it=>fabReq(P.level*5)-40+(it&&it.veil===2?60:0),
    apply:it=>{const t=it.veil+1,nr=it.bonus.find(b=>b.s==='nres');upRegen(it,P.level,Math.min(3,(it.r|0)+1));it.veil=t;it.bonus.push({s:'nres',v:Math.round((nr?nr.v:5)*1.4)});if(t===3)it.bonus.push({s:'dr',v:2});it.name='Veilcloth '+SLOTN[it.slot]+' (T'+t+')';return it.name;}},
  {id:'bracer',n:'Ancient bracer',ic:'🏺',d:'A wrist piece from an Ancient Device: Combat (weapon skill, power, crit), Medical (Treatment, First Aid, health) or Technical (tradeskills). Pick the kind below.',
    make:true,lv:150,mats:[['anc_dev',1],['circuit',2]],sk:'fab',req:()=>fabReq(P.level*5)-60,
    apply:()=>{const B=UP_BRACER[UPC.bracer];const it=genX(P.level,'rwrist',3);it.name=B.n;it.anc=UPC.bracer;it.bonus=B.bon(P.level).map(([s,v])=>({s,v:Math.round(v)}));P.inv.push(it);return it.name;}},
  {id:'dawn',n:'Blade of Dawn',ic:'🌞',d:'Epic blade at your level with +power and healing on hit feel: +health and +crit (AO Sword of Dawn).',
    make:true,lv:150,mats:[['sunshard',2],['core',1]],sk:'fab',req:()=>fabReq(P.level*5)-40,
    apply:()=>{const it=genItem(P.level,'weapon',3,{wt:'blade'});it.dmg=Math.round(it.dmg*1.2);it.name='Blade of Dawn';it.bonus.push({s:'hp',v:Math.round(20+P.level*2)},{s:'crit',v:4});P.inv.push(it);return it.name;}},
  {id:'dusk',n:'Blade of Dusk',ic:'🌘',d:'Epic blade at your level with +power and +crit (AO Sword of Dusk).',
    make:true,lv:150,mats:[['duskshard',2],['core',1]],sk:'fab',req:()=>fabReq(P.level*5)-40,
    apply:()=>{const it=genItem(P.level,'weapon',3,{wt:'blade'});it.dmg=Math.round(it.dmg*1.22);it.name='Blade of Dusk';it.bonus.push({s:'power',v:6},{s:'crit',v:5});P.inv.push(it);return it.name;}},
  {id:'ofab',n:'Raise an Ofab requisition',ic:'🎖️',d:'Raise an Ofab item (bought in the ✦ Writ exchange) to your level. Costs ✦ writs: 2 per level gained.',
    tgt:it=>it.ofab&&it.lvl<P.level,mats:[],writs:it=>it?2*(P.level-it.lvl):0,sk:null,
    apply:it=>{upRegen(it,P.level);return it.name+' → level '+P.level;}}];
const UPC={rec:'rebuild',tgt:null,slot:'armor',bracer:'combat'};
const upMats=(r,it)=>typeof r.mats==='function'?r.mats(it):r.mats;
function upCheck(){const r=UPR.find(x=>x.id===UPC.rec)||UPR[0];const out={r,lines:[],ok:true,use:[]};const line=(ok,t)=>{out.lines.push([ok,t]);if(!ok)out.ok=false;};let it=null;
  if(r.tgt){it=findItem(UPC.tgt);if(!it||!r.tgt(it)){out.ok=false;out.pick=true;return out;}out.it=it;}
  if(r.lv)line(P.level>=r.lv,'Level '+r.lv+' (you are '+P.level+')');
  const minq=r.q80&&it?Math.round(itemQL(it)*0.8):1;
  for(const [mt,n] of upMats(r,it)){const h=bag().filter(o=>o.kind==='mat'&&o.mt===mt&&o.ql>=minq).reduce((a,o)=>a+o.n,0);out.use.push([mt,n,minq]);line(h>=n,n+'× '+MATS[mt].ic+' '+MATS[mt].n+(minq>1?' QL '+minq+'+':'')+' <span style="opacity:.75">(you have '+h+')</span>');}
  const mk=typeof r.marks==='function'?r.marks(it):r.marks;if(mk){out.marks=mk;line(rxi().marks>=mk,mk+' ◐ Umbral Marks (you hold '+rxi().marks+')');}
  const wr=r.writs?r.writs(it):0;if(wr){out.writs=wr;line(rmi().writs>=wr,wr+' ✦ writs (you hold '+rmi().writs+')');}
  if(r.sk){const R=Math.max(1,r.req(it)),h=eff(r.sk);line(h>=R,'Fabrication '+R+' <span style="opacity:.75">(you have '+h+')</span>'+(h<R?' · <b>need '+(R-h)+' more</b>':''));}
  if(r.make)line(P.inv.length<24,'Free pack slot');
  return out;}
function upDo(){const c=upCheck();if(!c.ok){warn(c.pick?'Pick an item first':'Requirements not met');return false;}
  for(const [mt,n,minq] of c.use)rmMatTake(mt,minq,n);if(c.marks)rxi().marks-=c.marks;if(c.writs)rmi().writs-=c.writs;
  const msg=c.r.apply(c.it);calcStats();SFX.loot();toast('🧪 '+msg);log('🧪 Upgrades: <b>'+esc(msg)+'</b>');save();return true;}
function upHtml(){const c=upCheck(),r=c.r;
  const left=UPR.map(x=>`<button class="item${x.id===r.id?' sel':''}" data-act="uprec" data-r="${x.id}"><span class="ico">${x.ic}</span><span><div class="nm">${esc(x.n)}</div></span></button>`).join('')+
    `<div class="stats" style="opacity:.8;margin-top:6px">Rebuild Cores and Ancient Devices drop from Reach dungeon bosses and dynas; Stabiliser Flux, Veil Thread, Sunshards and Duskshards from Reach enemies.</div>`;
  let right=`<div class="mis"><b>${r.ic} ${esc(r.n)}</b><p>${esc(r.d)}</p>`;
  if(r.tgt){const L=[...Object.values(P.eq).filter(Boolean),...P.inv].filter(r.tgt);right+=`<div class="h4">Choose an item</div>`+(L.map(it=>itemRow(it,`<span class="pr" style="color:#cfcfcf">QL ${itemQL(it)}${isEquipped(it)?' · worn':''}</span>`,it.id===UPC.tgt,'uptgt')).join('')||'<div style="opacity:.6">No suitable items.</div>');}
  if(r.id==='veil1')right+=`<div class="h4">Slot</div><div class="chips">${UP_VEIL.map(s=>`<button class="chip${s===UPC.slot?' on':''}" data-act="upslot" data-s="${s}">${SLOTN[s]}</button>`).join('')}</div>`;
  if(r.id==='bracer')right+=`<div class="h4">Kind</div><div class="chips">${Object.keys(UP_BRACER).map(k=>`<button class="chip${k===UPC.bracer?' on':''}" data-act="upbr" data-k="${k}">${UP_BRACER[k].n.replace('Ancient ','').replace(' Bracer','')}</button>`).join('')}</div>`;
  if(!c.pick)right+=`<div class="h4" style="margin-top:8px">Requirements</div>${c.lines.map(l=>rqLine(l[0],l[1])).join('')}<button class="sbtn${c.ok?'':' locked'}" data-act="updo" style="margin-top:8px">${c.ok?'Make':'Requirements not met'}</button>`;
  return `<div class="cols"><div><div class="h4">Upgrades</div>${left}</div><div>${right}</div></div>`;}
{const _oc=openCraft;openCraft=function(tab){if(tab)CR.tab=tab;if(CR.tab!=='up'){_oc.apply(this,arguments);const t=pbody.querySelector('.ctabs');if(t&&!t.querySelector('[data-t="up"]'))upTabBtn(t,false);return;}
  CR.tab='bag';_oc();CR.tab='up';CR.lastTab='up';const t=pbody.querySelector('.ctabs');if(t){t.querySelectorAll('button').forEach(b=>b.classList.remove('on'));const ex=t.querySelector('[data-t="up"]');if(ex)ex.classList.add('on');else upTabBtn(t,true);
    while(t.nextSibling)t.nextSibling.remove();t.insertAdjacentHTML('afterend',upHtml());}};}
function upTabBtn(t,on){const h='<button data-act="ctab" data-t="up"'+(on?' class="on"':'')+'>🧪 Upgrades</button>';const rk=t.querySelector('.ctabr');if(rk)rk.insertAdjacentHTML('beforebegin',h);else t.insertAdjacentHTML('beforeend',h);}
{const _s3=stage3Act;stage3Act=function(a,b){const D=b.dataset;
  if(a==='uprec'){UPC.rec=D.r;UPC.tgt=null;openCraft('up');return true;}if(a==='uptgt'){UPC.tgt=D.id;openCraft('up');return true;}
  if(a==='upslot'){UPC.slot=D.s;openCraft('up');return true;}if(a==='upbr'){UPC.bracer=D.k;openCraft('up');return true;}
  if(a==='updo'){upDo();openCraft('up');return true;}return _s3(a,b);};}
// Reach drops
function upOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard||!(typeof rxsInReach==='function'&&rxsInReach()))return;const q=clamp(Math.round((e.lv||150)*5),1,IMPQL_MAX());const add=(mt,n)=>{bagAdd({kind:'mat',mt,ql:q},n||1);log(MATS[mt].ic+' <b>'+esc(MATS[mt].n)+'</b> · 🛠 Tradeskills › 🧪 Upgrades');};
  if(e.boss||e.rxKind){if(Math.random()<0.5)add('reb_core');if(Math.random()<0.4)add('anc_dev');if(Math.random()<0.5)add(Math.random()<0.5?'sunshard':'duskshard');}
  else{if(Math.random()<0.08)add('veilthr');if(Math.random()<0.03)add('reb_flux');if(Math.random()<0.02)add(Math.random()<0.5?'sunshard':'duskshard');}}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{upOnKill(e);}catch(x){}};}
// Ofab requisitions in the ✦ Writ exchange
RM_SHOP.push({id:'ofab',ic:'🎖️',n:'Ofab requisition',d:'A Rare Ofab weapon or armour piece 5 levels below you. Raise it to your level later in 🛠 Tradeskills › 🧪 Upgrades for ✦ writs (AO Ofab gear).',w:12});
{const _rb=rmBuy;rmBuy=function(id){if(id!=='ofab')return _rb.apply(this,arguments);const r=rmi();if(r.writs<12){warn('Need 12 ✦ writs');return false;}if(P.inv.length>=24){warn('Pack full');return false;}
  const L=Math.max(1,P.level-5),w=Math.random()<0.4;const it=genItem(L,w?'weapon':pick(ASLOTS),2,w?{wt:PROF_WT[P.prof]}:{fam:PROF_FAM[P.prof]});it.ofab=1;it.name='Ofab '+it.name;P.inv.push(it);r.writs-=12;SFX.loot();toast('🎖️ '+it.name);save();return true;};}
function upExports(){return {UPR,UPC,upCheck,upDo,upHtml,upRegen,upOnKill};}
