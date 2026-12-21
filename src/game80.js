/* ================= Build DN (2026-12-04, Claude): 🧰 TOOLS, the AO fan tools built into the game =================
   Dan's reference: ao-universe.com's tool downloads. Eight tools, each switched on/off in ☰ Menu → 🧰 Tools (per device,
   localStorage TOOLS_KEY, never part of a save or EXP_KEYS). Opened from the ⋯ menu (#bTools, hidden when all are off).
   - 🔎 Item Finder (AO Item Assistant): every item on every roster character (pack, worn, implants, parts bag), the bank
     (items, parts, Disc Library). Search box + category chips + "Duplicates only". Read-only. ifCollect / ifFilter.
   - 🎯 Mission Search (Clicksaver): rerolls the 🎲 board (same cost as the board's reroll, or ✦ writs) until an offer matches
     the chosen mission types / item reward, up to a roll limit. msSearch / msMatch. The reward pref is the terminal's mprefs().pref.
   - 📊 Damage Meter (AODamageMeter): fights end after DM_IDLE s with no damage. Hits are credited by context: useAbility
     sets DMX.src (Auto-attack or the Weave name) and later/fireProj carry it to delayed hits; no context = over time / procs.
     Pets and team via allyHit. Optional live DPS readout on the HUD (#dmxHud, off by default). Not recorded in sims (SIMST).
   - ⏱ Session Log (Tiny Dump): XP (measured from level/xp before and after gainXp, so every bonus and the research split count),
     kills, research, Legion XP, deaths, net credits, per hour. Reset by startGame.
   - 🧬 Implant Planner (Skill Emulator + Implant Helper + Nano Nanny): pick a QL and up to 4 stats; for every implant slot it plans
     Keystone/Lattice/Filament clusters (game8 cluBonus), checks install (impReq) and build (iaReq) against your skills, finds the
     clusters in your parts bag or bank, and compares with what is installed.
   - 📀 Missing Weaves (Missing Nano Programs): per profession, discs waiting in the bank/pack, Weaves you can already use but
     have not found, and what you still lack skill for.
   - 📈 Level Calculator (SXC): XP to the next levels and to a target, with time and kills at your session rate.
   - 👾 Legion Guide (Alien Database): invasion sites and who attacks at each level, Legion ranks and perks, Breachships.
   Exports `tlExports`. */
const TOOLS_KEY='dustreach_tools_v1',DM_IDLE=8;
const TL=[
  {k:'items',ic:'🔎',n:'Item Finder',ao:'Item Assistant',d:'Search every item on all your characters, the bank and the Disc Library.'},
  {k:'missions',ic:'🎯',n:'Mission Search',ao:'Clicksaver',d:'Rerolls the mission board until a mission you want comes up.'},
  {k:'meter',ic:'📊',n:'Damage Meter',ao:'AODamageMeter',d:'Damage per second, damage by Weave, damage taken and healing for each fight.'},
  {k:'session',ic:'⏱',n:'Session Log',ao:'Tiny Dump',d:'XP, kills, research and credits this session, per hour.'},
  {k:'implants',ic:'🧬',n:'Implant Planner',ao:'Implant Helper + Nano Nanny',d:'Plans the clusters for every implant slot and checks you can build and install them.'},
  {k:'weaves',ic:'📀',n:'Missing Weaves',ao:'Missing Nano Programs',d:'Which Weaves you can already use but have not found, and where they come from.'},
  {k:'level',ic:'📈',n:'Level Calculator',ao:'SXC',d:'XP to your next levels, and how long it will take at your current pace.'},
  {k:'legion',ic:'👾',n:'Legion Guide',ao:'Alien Database',d:'Invasion sites, who attacks at each level, Legion ranks and Breachships.'}];
function tlLoad(){let o=null;try{o=JSON.parse(localStorage.getItem(TOOLS_KEY)||'null');}catch(e){}o=o&&typeof o==='object'?o:{};const on={};
  for(const t of TL)on[t.k]=!(o.on&&o.on[t.k]===false);
  const ms=o.ms&&typeof o.ms==='object'?o.ms:{};
  return {on,hud:!!o.hud,tab:TL.some(t=>t.k===o.tab)?o.tab:'items',ms:{types:Array.isArray(ms.types)?ms.types.filter(x=>typeof x==='string').slice(0,8):[],item:ms.item!==false,rolls:[5,10,25,50].includes(ms.rolls)?ms.rolls:10,writs:!!ms.writs}};}
const TOOLS=tlLoad();
function tlSave(){try{localStorage.setItem(TOOLS_KEY,JSON.stringify(TOOLS));}catch(e){}}
const tlOn=k=>!!TOOLS.on[k];
function tlSet(k,v){if(k==='hud')TOOLS.hud=!!v;else if(k in TOOLS.on)TOOLS.on[k]=!!v;tlSave();tlBtnSync();dmHudTick();}
function tlBtnSync(){const b=document.getElementById('bTools');if(b)b.style.display=TL.some(t=>tlOn(t.k))?'':'none';}
const tlNum=n=>Math.round(n).toLocaleString('en-GB');
const tlK=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(1)+'k':tlNum(n);
const tlDur=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+'h '+String(m).padStart(2,'0')+'m':m+':'+String(x).padStart(2,'0');};
const tlTry=(f,d)=>{try{return f();}catch(e){return d;}};

/* ---------- the Tools window ---------- */
function openTools(tab){const on=TL.filter(t=>tlOn(t.k));if(!on.length){warn('All tools are switched off: turn them on in ☰ Menu → 🧰 Tools');return;}
  if(tab&&on.some(t=>t.k===tab))TOOLS.tab=tab;if(!on.some(t=>t.k===TOOLS.tab))TOOLS.tab=on[0].k;tlSave();
  const T0=TL.find(t=>t.k===TOOLS.tab);const keep=panelOpen==='tools'&&TLX.last===TOOLS.tab?pbody.scrollTop:0;TLX.last=TOOLS.tab;
  const tabs=`<div class="tabs tltabs">${on.map(t=>`<button data-act="tltab" data-t="${t.k}" class="${t.k===TOOLS.tab?'on':''}">${t.ic} ${t.n}</button>`).join('')}</div>`;
  let body='';try{body=({items:ifHtml,missions:msHtml,meter:dmHtml,session:sesHtml,implants:iplHtml,weaves:mwHtml,level:lcHtml,legion:lgHtml})[TOOLS.tab]();}catch(e){body='<div class="down">This tool hit an error: '+esc(String(e).slice(0,160))+'</div>';}
  openPanel('🧰 TOOLS · '+T0.n.toUpperCase(),tabs+`<div class="tlnote">${T0.d} <span style="opacity:.6">(AO: ${T0.ao})</span></div>`+body,'tools');pbody.scrollTop=keep;
  if(TOOLS.tab==='items')ifFilter();}
const TLX={last:null};

/* ---------- ☰ Menu → 🧰 Tools: the on/off switches ---------- */
{const _gm=gfxMenuHtml;gfxMenuHtml=function(){return _gm.apply(this,arguments)+`<div class="h4" style="margin-top:14px">🧰 Tools <small style="text-transform:none;opacity:.7">AO fan tools, built in (this device)</small></div>
  <div class="tlsets">${TL.map(t=>`<div class="tlset"><span class="tli">${t.ic}</span><span class="tlt"><b>${t.n}</b><small>${t.d}</small></span><button class="sbtn ${tlOn(t.k)?'':'alt'}" data-act="tltog" data-k="${t.k}">${tlOn(t.k)?'On':'Off'}</button></div>`).join('')}
  <div class="tlset"><span class="tli">⚡</span><span class="tlt"><b>Live DPS on the HUD</b><small>A small damage-per-second readout during fights (needs the Damage Meter).</small></span><button class="sbtn ${TOOLS.hud?'':'alt'}" data-act="tltog" data-k="hud">${TOOLS.hud?'On':'Off'}</button></div></div>
  ${TL.some(t=>tlOn(t.k))?'<button class="sbtn alt" data-act="tlopen" style="margin-top:6px">🧰 Open Tools</button>':''}`;};}

/* ================= 🔎 Item Finder ================= */
const IFX={q:'',cat:'all',dup:false};
const IF_CATS=[['all','All'],['weapon','🔫 Weapons'],['armour','🦺 Armour'],['implant','🧠 Implants'],['disc','📀 Weave discs'],['part','🧰 Parts'],['social','👕 Social']];
function ifCat(it){return it.kind==='imp'?'implant':it.kind==='disk'?'disc':it.kind==='cloth'?'social':it.slot==='weapon'?'weapon':'armour';}
function ifCollect(){const rows=[];
  const addIt=(it,loc)=>{if(!it||!it.name)return;const r=RAR[it.r]||RAR[0];const ty=tlTry(()=>itemType(it),'');const lines=tlTry(()=>itemLines(it),[]);
    rows.push({ic:tlTry(()=>icoOf(it),'📦'),nm:it.name,col:r.c,ty,sub:(it.kind==='imp'?'QL '+it.ql:it.kind==='disk'?'tier level '+(it.lvl||1):'QL '+(it.lvl||1)*5)+' · '+r.n+(stackN(it)>1?' · ×'+stackN(it):''),loc,cat:ifCat(it),key:ifCat(it)+'|'+it.name.toLowerCase(),
      s:(it.name+' '+ty+' '+lines.join(' ')+' '+loc).toLowerCase()});};
  const addBag=(o,loc)=>{if(!o)return;const nm=tlTry(()=>bagName(o),'Part');rows.push({ic:tlTry(()=>bagIco(o),'🧰'),nm,col:o.kind==='clu'&&CTIER[o.tier]?CTIER[o.tier].col:'#f3e6d3',ty:o.kind==='clu'?'Implant cluster':o.kind==='blank'?'Basic Implant':o.kind==='pat'?'Pattern':'Material',sub:'QL '+o.ql+' · ×'+o.n,loc,cat:'part',key:'part|'+nm.toLowerCase()+'|'+o.ql,s:(nm+' '+loc+' part').toLowerCase()});};
  const addChar=(c,me)=>{const who=esc(c.name);(c.inv||[]).forEach(it=>addIt(it,'🎒 '+who+' · pack'));Object.values(c.eq||{}).forEach(it=>addIt(it,'🧍 '+who+' · worn'));
    Object.values(c.imps||{}).forEach(it=>addIt(it,'💉 '+who+' · installed'));(c.bag||[]).forEach(o=>addBag(o,'🧰 '+who+' · parts'));};
  if(typeof P!=='undefined'&&P&&P.name)addChar(P,true);
  for(const c of (roster.chars||[]))if(c&&c.id!==activeId)addChar(c,false);
  const B=tlTry(()=>loadBank(),null);
  if(B){const tn=it=>{const t=B.tabs.find(x=>x.id===it.bt);return t?esc(t.n):'Unsorted';};B.items.forEach(it=>addIt(it,'🏦 Bank · '+tn(it)));(B.bag||[]).forEach(o=>addBag(o,'🏦 Bank · parts'));
    for(const wid in (B.disc||{})){const w=WEAVES[wid],n=B.disc[wid]|0;if(!w||n<=0)continue;rows.push({ic:'📀',nm:w.name+' disc',col:'#5ff2ff',ty:profName(w.prof)+' Weave',sub:'level '+diskLvlReq(w)+'+ · ×'+n,loc:'📚 Disc Library',cat:'disc',key:'disc|'+w.name.toLowerCase()+' disc',s:(w.name+' disc weave '+profName(w.prof)+' library').toLowerCase()});}}
  // Build FQ: banks are per character - search the alts' banks too
  if(typeof bankOthers==='function')for(const {c,B:O} of bankOthers()){const who=esc(c.name||'?');O.items.forEach(it=>addIt(it,'🏦 '+who+'\'s bank'));(O.bag||[]).forEach(o=>addBag(o,'🏦 '+who+'\'s bank · parts'));
    for(const wid in (O.disc||{})){const w=WEAVES[wid],n=O.disc[wid]|0;if(!w||n<=0)continue;rows.push({ic:'📀',nm:w.name+' disc',col:'#5ff2ff',ty:profName(w.prof)+' Weave',sub:'level '+diskLvlReq(w)+'+ · ×'+n,loc:'📚 '+who+'\'s Disc Library',cat:'disc',key:'disc|'+w.name.toLowerCase()+' disc',s:(w.name+' disc weave '+profName(w.prof)+' library '+who).toLowerCase()});}}
  rows.sort((a,b)=>a.nm.localeCompare(b.nm));return rows;}
function ifHtml(){const rows=ifCollect();IFX.rows=rows;const B=tlTry(()=>loadBank(),{items:[]});
  const packs=[P].concat((roster.chars||[]).filter(c=>c&&c.id!==activeId)).map(c=>`<span>${esc(c.name)} <b>${(c.inv||[]).length}/24</b></span>`).join('');
  return `<div class="tlsum">${packs}<span>🏦 Bank <b>${B.items.length}/${typeof BANK_CAP!=='undefined'?BANK_CAP:400}</b></span></div>
  <input id="ifQ" class="tlq" type="search" placeholder="Search names, stats, characters… e.g. rifle, treatment, Rook" value="${esc(IFX.q)}" autocomplete="off">
  <div class="chips">${IF_CATS.map(([k,n])=>`<button class="chip${IFX.cat===k?' on':''}" data-act="ifcat" data-c="${k}">${n}</button>`).join('')}<button class="chip${IFX.dup?' on':''}" data-act="ifdup">♊ Duplicates only</button></div>
  <div class="tlcount" id="ifN"></div><div id="ifList">${rows.map((r,i)=>`<div class="ifr" data-i="${i}"><span class="ico" style="color:${r.col};border:1px solid ${r.col}">${r.ic}</span><span class="ifm"><div class="nm" style="color:${r.col}">${esc(r.nm)}</div><div class="st">${esc(r.ty)} · ${esc(r.sub)}</div></span><span class="ifl">${r.loc}</span></div>`).join('')}</div>`;}
function ifFilter(){const L=document.getElementById('ifList');if(!L||!IFX.rows)return 0;const q=IFX.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const cnt={};if(IFX.dup)for(const r of IFX.rows)cnt[r.key]=(cnt[r.key]||0)+1;let n=0;
  L.querySelectorAll('.ifr').forEach(el=>{const r=IFX.rows[+el.dataset.i];const ok=r&&(IFX.cat==='all'||r.cat===IFX.cat)&&q.every(w=>r.s.includes(w))&&(!IFX.dup||cnt[r.key]>1);el.style.display=ok?'':'none';if(ok)n++;});
  const N=document.getElementById('ifN');if(N)N.textContent=n?n+' item'+(n===1?'':'s')+(IFX.dup?' (same item in more than one place, or more than one copy)':''):'Nothing matches.';return n;}
pbody.addEventListener('input',e=>{if(e.target&&e.target.id==='ifQ'&&panelOpen==='tools'){IFX.q=e.target.value;ifFilter();}});

/* ================= 🎯 Mission Search ================= */
const MSX={last:null};
function msMatch(o){const M=TOOLS.ms;return !!o&&(!M.types.length||M.types.includes(o.type))&&(!M.item||!!rmReward(o,rmLv()).item);}
function msSearch(){const r=rmTick();rmFill();const M=TOOLS.ms,cost=rmRerollCost();let rolls=0,spent=0,wr=0,why='';
  while(!r.offers.some(msMatch)){if(rolls>=M.rolls){why='limit';break;}
    if(M.writs&&r.writs>0){r.writs--;wr++;}else if(P.credits>=cost){P.credits-=cost;spent+=cost;}else{why='money';break;}
    r.offers=[];rmFill();rolls++;}
  const found=r.offers.some(msMatch);MSX.last={found,rolls,spent,wr,why};save();
  if(found){SFX.quest();toast('🎯 Found a match'+(rolls?' after '+rolls+' reroll'+(rolls===1?'':'s'):' already on the board'));}else SFX.err();return MSX.last;}
function msHtml(){const r=rmTick();rmFill();const M=TOOLS.ms,cost=rmRerollCost(),eLv=rmLv(),mp=mprefs();
  const types=Object.keys(RM_TYPES).filter(rmTypeOk);
  const offers=r.offers.map(o=>{const R=rmReward(o,eLv),ok=msMatch(o);return `<div class="mis rmo${ok?' tlhit':''}"><b>${ok?'🎯 ':''}${esc(rmTitle(o))}</b><p>${esc(rmDesc(o,eLv))}</p>
    <div>Reward: <b>${R.cr}¢</b> · <b>${R.xp} XP</b> · <b>${R.writs} ✦</b>${R.item?' · <b class="up">'+(R.pref&&R.pref!=='any'?MPREF[R.pref].replace(/^\S+ /,'').toLowerCase()+' (likely)':'gear or implant')+'</b>':''}</div>
    <button class="sbtn${ok?'':' alt'}" data-act="msacc" data-o="${esc(o.oid)}" style="margin-top:6px">Accept</button></div>`;}).join('');
  const L=MSX.last;const res=L?`<div class="${L.found?'up':'down'}" style="margin:6px 0">${L.found?'✔ Match found':'✖ No match'}${L.rolls?' · '+L.rolls+' reroll'+(L.rolls===1?'':'s'):''}${L.spent?' · '+tlNum(L.spent)+'¢':''}${L.wr?' · '+L.wr+' ✦':''}${L.why==='money'?' · <b>ran out of credits</b>':L.why==='limit'?' · reached your limit of '+M.rolls:''}</div>`:'';
  return `<div class="h4">Mission types <small style="opacity:.7;text-transform:none">(none picked = any)</small></div><div class="chips">${types.map(t=>`<button class="chip${M.types.includes(t)?' on':''}" data-act="mstype" data-t="${t}">${RM_TYPES[t].ic} ${RM_TYPES[t].n}</button>`).join('')}</div>
  <div class="h4">Reward</div><div class="chips"><button class="chip${M.item?' on':''}" data-act="msitem">🎁 Must include an item</button>${Object.keys(MPREF).map(k=>`<button class="chip${mp.pref===k?' on':''}" data-act="mspref" data-p="${k}">${MPREF[k]}</button>`).join('')}</div>
  <div class="h4">Search up to</div><div class="chips">${[5,10,25,50].map(n=>`<button class="chip${M.rolls===n?' on':''}" data-act="msrolls" data-n="${n}">${n} rerolls · ≤${tlK(n*cost)}¢</button>`).join('')}<button class="chip${M.writs?' on':''}" data-act="mswrits">✦ Use writs first (${r.writs})</button></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><button class="sbtn" data-act="msgo" id="msGo">🎯 Search</button><button class="sbtn alt" data-act="msboard">🎲 Open the mission board</button><span style="opacity:.75;font-size:12px">Each reroll costs ${cost}¢ (or 1 ✦). You have ${tlNum(P.credits)}¢. Difficulty: ${MDIFF[mp.diff|0]?esc(MDIFF[mp.diff|0].n||''):''}</span></div>${res}
  <div class="h4">On the board now</div>${offers}`;}

/* ================= 📊 Damage Meter ================= */
const DMX={cur:null,list:[],sel:0,src:null,lc:false};
const dmLive=()=>tlOn('meter')&&!(typeof SIMST!=='undefined'&&SIMST)&&!(typeof SIMP!=='undefined'&&SIMP);
function dmClose(){const F=DMX.cur;DMX.cur=null;if(F&&(F.tot>0||F.taken>0)){DMX.list.unshift(F);if(DMX.list.length>10)DMX.list.length=10;DMX.sel=0;}}
function dmFight(){if(DMX.cur&&T-DMX.cur.last>DM_IDLE)dmClose();if(!DMX.cur)DMX.cur={t0:T,last:T,src:{},tot:0,taken:0,heal:0,kills:0,big:null,where:tlTry(()=>DUN?DUN.D.name:'',''),foe:''};DMX.cur.last=T;return DMX.cur;}
function dmAdd(src,v,crit,foe){if(!(v>0))return;const F=dmFight();const s=F.src[src]||(F.src[src]={v:0,h:0,c:0,max:0});s.v+=v;s.h++;if(crit)s.c++;if(v>s.max)s.max=v;F.tot+=v;
  if(!F.big||v>F.big.v)F.big={v,src};if(foe&&!F.foe)F.foe=foe;}
{const _ua=useAbility;useAbility=function(idx){const prev=DMX.src;DMX.src=tlTry(()=>idx<0?'Auto-attack':(abDef(barIds()[idx])||{}).name||'Weave','Weave');try{return _ua.apply(this,arguments);}finally{DMX.src=prev;}};}
{const _l=later;later=function(dt,fn){const s=DMX.src;if(!s||typeof fn!=='function')return _l.apply(this,arguments);return _l.call(this,dt,function(){const p=DMX.src;DMX.src=s;try{return fn.apply(this,arguments);}finally{DMX.src=p;}});};}
{const _fp=fireProj;fireProj=function(from,to,color,speed,onHit){const s=DMX.src;if(!s||typeof onHit!=='function')return _fp.apply(this,arguments);
  return _fp.call(this,from,to,color,speed,function(){const p=DMX.src;DMX.src=s;try{return onHit.apply(this,arguments);}finally{DMX.src=p;}});};}
{const _rd=rollDmg;rollDmg=function(){const r=_rd.apply(this,arguments);if(r&&r.crit)DMX.lc=true;return r;};}
{const _de=dmgEnemy;dmgEnemy=function(e){if(!e||e.dead||!dmLive())return _de.apply(this,arguments);const h0=e.hp;DMX.lc=false;const r=_de.apply(this,arguments);
  const v=Math.round(h0-Math.max(0,e.hp));if(v>0)dmAdd(DMX.src||(e.dot?'Damage over time':'Procs & other'),v,DMX.lc,e.T&&e.T.name||e.name);return r;};}
{const _ah=allyHit;allyHit=function(e,v,a){if(!e||e.dead||!dmLive())return _ah.apply(this,arguments);const h0=e.hp;const r=_ah.apply(this,arguments);const d=Math.round(h0-Math.max(0,e.hp));
  if(d>0){const pet=a&&(a===P.pet||(P.pets||[]).includes(a));dmAdd((pet?'🐾 ':'👥 ')+(a&&a.name||(pet?'Pet':'Team')),d,arguments[3],e.T&&e.T.name);}return r;};}
{const _dp=dmgPlayer;dmgPlayer=function(){if(!dmLive()||P.dead)return _dp.apply(this,arguments);const h0=P.hp;const r=_dp.apply(this,arguments);const d=Math.round(h0-Math.max(0,P.hp));if(d>0)dmFight().taken+=d;return r;};}
{const _hp=healPlayer;healPlayer=function(){if(!dmLive()||!DMX.cur)return _hp.apply(this,arguments);const h0=P.hp;const r=_hp.apply(this,arguments);const d=Math.round(P.hp-h0);if(d>0&&T-DMX.cur.last<=DM_IDLE)DMX.cur.heal+=d;return r;};}
function dmShown(){if(DMX.cur&&T-DMX.cur.last>DM_IDLE)dmClose();return DMX.cur||DMX.list[DMX.sel]||null;}
function dmHtml(){const F=dmShown();const hud=`<button class="chip${TOOLS.hud?' on':''}" data-act="tltog" data-k="hud" data-back="1">⚡ Live DPS on HUD</button>`;
  if(!F)return `<div class="stats">No fights recorded yet this session. Attack something and come back.</div><div class="chips">${hud}</div>`;
  const dur=Math.max(1,F.last-F.t0),live=F===DMX.cur;const src=Object.entries(F.src).sort((a,b)=>b[1].v-a[1].v);
  const rows=src.map(([n,s])=>{const pc=F.tot?s.v/F.tot*100:0;return `<tr><td><div class="dmbar" style="width:${pc.toFixed(1)}%"></div><span>${esc(n)}</span></td><td>${tlNum(s.v)}</td><td>${pc.toFixed(0)}%</td><td>${s.h}</td><td>${s.h?Math.round(s.c/s.h*100):0}%</td><td>${tlNum(s.max)}</td></tr>`;}).join('');
  const list=DMX.list.map((f,i)=>`<button class="chip${!live&&i===DMX.sel?' on':''}" data-act="dmsel" data-i="${i}">${tlDur(f.last-f.t0)} · ${tlK(f.tot/Math.max(1,f.last-f.t0))} DPS${f.foe?' · '+esc(f.foe):''}</button>`).join('');
  return `<div class="tlsum"><span>${live?'🔴 Fighting now':'Last fight'}${F.where?' · '+esc(F.where):''}</span><span>⏱ <b>${tlDur(dur)}</b></span><span>⚔ <b>${tlNum(F.tot)}</b> damage</span><span>📊 <b>${tlNum(F.tot/dur)}</b> DPS</span>
  <span>🩸 taken <b>${tlNum(F.taken)}</b> (${tlNum(F.taken/dur)}/s)</span><span>💚 healed <b>${tlNum(F.heal)}</b></span><span>💀 kills <b>${F.kills}</b></span>${F.big?`<span>💥 biggest <b>${tlNum(F.big.v)}</b> (${esc(F.big.src)})</span>`:''}</div>
  <table class="dmt"><tr><th>Source</th><th>Damage</th><th>%</th><th>Hits</th><th>Crit</th><th>Best</th></tr>${rows||'<tr><td colspan="6" style="opacity:.6">No damage dealt</td></tr>'}</table>
  <div class="h4">Fights this session (newest first)</div><div class="chips">${list||'<span style="opacity:.6">None finished yet</span>'}</div>
  <div class="chips" style="margin-top:6px">${hud}<button class="chip" data-act="dmreset">🗑 Clear fights</button><button class="chip" data-act="tltab" data-t="meter">↻ Refresh</button></div>`;}
// live readout
const dmxHud=(()=>{const d=document.createElement('div');d.id='dmxHud';d.className='hidden';const h=document.getElementById('hud');(h||document.body).appendChild(d);return d;})();
function dmHudTick(){const F=DMX.cur&&T-DMX.cur.last<=DM_IDLE?DMX.cur:null;const show=TOOLS.hud&&tlOn('meter')&&state==='play'&&!!F;dmxHud.classList.toggle('hidden',!show);
  if(show){const dur=Math.max(1,F.last-F.t0);dmxHud.textContent='📊 '+tlNum(F.tot/dur)+' DPS · '+tlK(F.tot)+' · '+tlDur(T-F.t0);}}
setInterval(()=>{try{dmHudTick();}catch(e){}},500);

/* ================= ⏱ Session Log ================= */
let SESX=null;
function sesReset(){SESX={t0:Date.now(),xp:0,lvls:0,kills:0,rs:0,leg:0,deaths:0,cr0:typeof P!=='undefined'&&P?P.credits|0:0,lv0:typeof P!=='undefined'&&P?P.level|0:1};return SESX;}
sesReset();
function xpBetween(L0,x0,L1,x1){if(L1===L0)return x1-x0;if(L1<L0)return 0;let s=xpTo(L0)-x0;for(let l=L0+1;l<L1;l++)s+=xpTo(l);return s+x1;}
const sesOk=()=>!(typeof SIMST!=='undefined'&&SIMST)&&!(typeof SIMP!=='undefined'&&SIMP)&&typeof state!=='undefined'&&state==='play';
{const _gx=gainXp;gainXp=function(){const L0=P.level,x0=P.xp;const r=_gx.apply(this,arguments);if(sesOk()){const d=xpBetween(L0,x0,P.level,P.xp);if(d>0)SESX.xp+=d;if(P.level>L0)SESX.lvls+=P.level-L0;}return r;};}
{const _ke=killEnemy;killEnemy=function(e){const was=!!(e&&e.dead);const r=_ke.apply(this,arguments);if(e&&!was&&e.dead){if(sesOk())SESX.kills++;if(DMX.cur&&dmLive()&&T-DMX.cur.last<=DM_IDLE)DMX.cur.kills++;}return r;};}
{const _ra=rschAdd;rschAdd=function(){const r=_ra.apply(this,arguments);if(r>0&&sesOk())SESX.rs+=r;return r;};}
{const _lg=legGain;legGain=function(){const L=legi(),l0=L.lv,x0=L.xp;const r=_lg.apply(this,arguments);if(sesOk()){let d=0;if(L.lv===l0)d=L.xp-x0;else{d=legNeed(l0)-x0;for(let l=l0+1;l<L.lv;l++)d+=legNeed(l);d+=L.xp;}if(d>0)SESX.leg+=d;}return r;};}
{const _pd=playerDie;playerDie=function(){if(sesOk())SESX.deaths++;return _pd.apply(this,arguments);};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);sesReset();DMX.cur=null;DMX.list=[];MSX.last=null;tlBtnSync();return r;};}
const sesHours=()=>Math.max(1/60,(Date.now()-SESX.t0)/3600e3);
function sesRate(){const h=(Date.now()-SESX.t0)/3600e3;return h>=1/30&&SESX.xp>0?SESX.xp/h:0;}
function sesHtml(){const S0=SESX,h=sesHours(),ph=v=>tlK(v/h)+'/h';const cr=(P.credits|0)-S0.cr0;
  const row=(ic,n,v,x)=>`<tr><td>${ic} ${n}</td><td><b>${v}</b></td><td style="opacity:.75">${x||''}</td></tr>`;
  return `<div class="stats">Since ${new Date(S0.t0).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})} on ${esc(P.name)} · played <b>${tlDur((Date.now()-S0.t0)/1000)}</b></div>
  <table class="dmt">${row('✨','XP gained',tlNum(S0.xp),ph(S0.xp))}${row('⬆','Levels',S0.lvls,'Lv '+S0.lv0+' → '+P.level)}${row('💀','Kills',tlNum(S0.kills),ph(S0.kills))}
  ${row('🎯','XP per kill',S0.kills?tlNum(S0.xp/S0.kills):'-','')}${row('🔬','Research XP',tlNum(S0.rs),ph(S0.rs))}${row('👾','Legion XP',tlNum(S0.leg),ph(S0.leg))}
  ${row('¢','Credits (net, in pack)',(cr>=0?'+':'')+tlNum(cr),ph(Math.max(0,cr)))}${row('☠','Deaths',S0.deaths,'')}</table>
  <div class="chips" style="margin-top:8px"><button class="chip" data-act="sesreset">↺ Start a new session</button><button class="chip" data-act="tltab" data-t="session">↻ Refresh</button></div>
  <div class="stats" style="opacity:.75;margin-top:6px">Counts only this character, from when you loaded it. Kills include anything that died in a fight you were in.</div>`;}

/* ================= 📈 Level Calculator ================= */
const LCX={t:0};
function lcCap(){return Math.min(MAXLVL,tlTry(()=>bandCapOf(P),MAXLVL));}
function lcToLevel(t){const L=P.level;if(t<=L)return 0;return xpBetween(L,P.xp,t,0);}
function lcEta(xp){const r=sesRate();return r>0?xp/r*3600:0;}
function lcHtml(){const L=P.level,cap=lcCap(),need=xpTo(L),left=Math.max(0,need-P.xp),r=sesRate(),xpk=SESX.kills?SESX.xp/SESX.kills:0;
  if(!LCX.t||LCX.t<=L)LCX.t=Math.min(cap,L+5);const t=Math.min(LCX.t,MAXLVL);
  const rows=[];for(let l=L+1;l<=Math.min(MAXLVL,L+10);l++){const x=lcToLevel(l);rows.push(`<tr${l>cap?' style="opacity:.45"':''}><td>Lv ${l}${l>cap?' 🔒':''}</td><td>${tlNum(x)}</td><td>${r?tlDur(lcEta(x)):'-'}</td><td>${xpk?tlNum(Math.ceil(x/xpk)):'-'}</td></tr>`);}
  const rs=tlTry(()=>rschi().pct|0,0);const tx=lcToLevel(t);
  return `<div class="tlsum"><span>Level <b>${L}</b>${L>=MAXLVL?' (max)':''}</span><span>XP <b>${tlNum(P.xp)}</b> / ${tlNum(need)} (${(P.xp/need*100).toFixed(1)}%)</span><span>To next level <b>${tlNum(left)}</b></span>
    <span>Your pace <b>${r?tlK(r)+' XP/h':'play a few minutes'}</b></span>${xpk?`<span>≈ <b>${tlNum(xpk)}</b> XP a kill</span>`:''}</div>
  ${cap<MAXLVL&&cap<=L+10?`<div class="stats" style="margin-top:6px">🔒 Lv ${cap} is as far as you can go for now (${cap===L?'you are there: ':''}finish the requirement shown on your XP bar to go higher).</div>`:''}
  ${rs?`<div class="stats" style="margin-top:6px">🔬 ${rs}% of your XP goes to research, so levels come slower. The times below already include that.</div>`:''}
  <table class="dmt" style="margin-top:8px"><tr><th>Level</th><th>XP needed</th><th>Time</th><th>Kills</th></tr>${rows.join('')}</table>
  <div class="h4">Target level</div><div class="chips">${[1,5,10,25,50].map(d=>`<button class="chip${t===Math.min(MAXLVL,L+d)?' on':''}" data-act="lct" data-l="${Math.min(MAXLVL,L+d)}">+${d}</button>`).join('')}<button class="chip${t===cap?' on':''}" data-act="lct" data-l="${cap}">Cap (${cap})</button></div>
  ${t>L?`<div class="mis"><b>Lv ${L} → ${t}</b>: <b>${tlNum(tx)}</b> XP${r?' · about <b>'+tlDur(lcEta(tx))+'</b> at your pace':''}${xpk?' · about <b>'+tlNum(Math.ceil(tx/xpk))+'</b> kills':''}</div>`:''}`;}

/* ================= 🧬 Implant Planner ================= */
const IPLX={ql:0,pri:[]};
function iplMaxQl(){return clamp(Math.floor((eff('treat')-5)/1.4),1,IMPQL_MAX());}
function iplOwn(t,s,mq){const out=[];const scan=(L,w)=>{for(const o of (L||[]))if(o&&o.kind==='clu'&&o.tier===t&&o.s===s&&o.ql>=mq)out.push({w,ql:o.ql,n:o.n});};scan(bag(),'🧰');scan(tlTry(()=>loadBank().bag,[]),'🏦');return out.sort((a,b)=>a.ql-b.ql);}
function iplPlan(){const q=IPLX.ql||iplMaxQl(),pri=IPLX.pri;return IMPSLOTS.map(slot=>{const D=IMPDEF[slot];const cand=pri.filter(s=>D.pool.includes(s)&&CLUSTATS.includes(s));
  const clu=cand.slice(0,3).map((s,i)=>{const t=CTIERS[i],mq=Math.ceil(q*CTIER[t].minq);return {t,s,v:cluBonus(s,q,t),mq,own:iplOwn(t,s,mq)};});
  const cur=P.imps[slot];const curV=s=>cur?(cur.bonus||[]).filter(b=>b.s===s).reduce((a,b)=>a+b.v,0):0;
  return {slot,D,q,clu,req:impReq(q,slot),ia:iaReq(q),cur,gain:clu.reduce((a,c)=>a+c.v-curV(c.s),0),curV};});}
function iplHtml(){if(!IPLX.ql)IPLX.ql=iplMaxQl();const q=IPLX.ql,plan=iplPlan(),pri=IPLX.pri;
  const chips=CLUSTATS.map(s=>{const i=pri.indexOf(s);return `<button class="chip${i>=0?' on':''}" data-act="iplstat" data-s="${s}">${i>=0?(i+1)+'· ':''}${STATN[s]}</button>`;}).join('');
  const rq=(ok,t)=>`<span class="rq ${ok?'ok':'no'}">${t}</span>`;
  const slots=plan.map(p=>{const D=p.D;if(!p.clu.length)return `<div class="iplr dim"><span class="ico">${D.ic}</span><span><b>${D.n}</b> <small>(${esc(tlTry(()=>IMPL[p.slot],p.slot)||p.slot)})</small><div class="st">None of your stats fit. Fits: ${D.pool.filter(s=>CLUSTATS.includes(s)).map(s=>STATN[s]).join(', ')}</div></span></div>`;
    const ia=eff('ia'),ch=iaChance(ia,p.ia);
    return `<div class="iplr"><span class="ico">${D.ic}</span><span style="flex:1;min-width:0"><b>${D.n}</b> <small style="opacity:.7">(${esc(tlTry(()=>IMPL[p.slot],p.slot)||p.slot)})</small>
      <div class="iplc">${p.clu.map(c=>`<span style="color:${CTIER[c.t].col}">${CTIER[c.t].ic} ${CTIER[c.t].n}: <b>+${c.v} ${STATN[c.s]}</b> <small>QL ${c.mq}+ ${c.own.length?'· '+c.own.map(o=>o.w+' QL '+o.ql+(o.n>1?' ×'+o.n:'')).slice(0,2).join(', '):c.t==='major'?'· <span class="down">drops only</span>':'· <span class="down">none (trader has low QL)</span>'}</small></span>`).join('')}</div>
      <div class="rqs">${p.req.map(r=>rq(eff(r.s)>=r.v,SHORT[r.s]+' '+r.v)).join('')}${rq(ch>=100,'IMA '+p.ia+(ch>0&&ch<100?' ('+ch+'%)':''))}</div>
      <div class="st">${p.cur?'Installed: '+esc(p.cur.name)+' · '+(p.cur.bonus||[]).map(fmtBonus).join(', '):'Nothing installed'} · <b class="${p.gain>=0?'up':'down'}">${p.gain>=0?'+':''}${p.gain}</b> to your picks</div></span></div>`;}).join('');
  const tot=pri.map(s=>{const pl=plan.reduce((a,p)=>a+(p.clu.find(c=>c.s===s)||{v:0}).v,0),cu=plan.reduce((a,p)=>a+p.curV(s),0);return `<span>${STATN[s]} <b>${cu} → ${pl}</b></span>`;}).join('');
  return `<div class="h4">1 · Implant QL</div><div class="chips">${[-50,-5,5,50].map(d=>`<button class="chip" data-act="iplq" data-d="${d}">${d>0?'+':''}${d/5}</button>`).join('')}<span class="chip on">QL ${q}</span><button class="chip" data-act="iplq" data-d="max">Highest you can install (${iplMaxQl()})</button></div>
  <div class="h4">2 · Stats you want, most important first <small style="opacity:.7;text-transform:none">(up to 4)</small></div><div class="chips">${chips}</div>
  ${pri.length?`<div class="tlsum" style="margin-top:6px"><span>From implants now → with this plan:</span>${tot}</div><div class="h4">3 · Your plan, slot by slot</div>${slots}
  <div class="stats" style="opacity:.8;margin-top:6px">Build them in 🛠 Tradeskills → 🧬 Implants. Each stat goes in once per implant: the first stat that fits gets the Keystone (×1.5), then Lattice (×1), then Filament (×0.6). Install needs Treatment and the slot's attribute; IMA is Implant Assembly to build it (% = gamble). 🧰 = your parts bag, 🏦 = bank.</div>`:'<div class="stats">Pick at least one stat.</div>'}`;}

/* ================= 📀 Missing Weaves ================= */
const MWX={prof:null};
function mwKnown(pk){if(pk===P.prof)return P.known;const c=(roster.chars||[]).find(x=>x&&x.prof===pk&&x.id!==activeId);return c?c.known||[]:null;}
function mwList(pk){pk=pk||P.prof;const known=mwKnown(pk),me=pk===P.prof;const B=tlTry(()=>loadBank(),{items:[],disc:{}});
  const bankN=wid=>((B.disc||{})[wid]|0)+B.items.filter(x=>x&&x.kind==='disk'&&x.wid===wid).length;const packN=wid=>me?P.inv.filter(x=>isDisk(x)&&x.wid===wid).length:0;
  return Object.values(WEAVES).filter(w=>w&&!w.starter&&(w.prof===pk||w.prof==='any')).map(w=>{const kn=known?known.includes(w.id):false;const short=me?(w.req||[]).filter(r=>eff(r.s)<r.v).map(r=>({s:r.s,n:r.v-eff(r.s)})):[];
    const lvOk=!me||P.level>=diskLvlReq(w);const st=kn?'known':(bankN(w.id)||packN(w.id))?'disc':!me?'other':short.length||!lvOk?'locked':'ready';
    return {w,st,bank:bankN(w.id),pack:packN(w.id),short,lvOk};}).sort((a,b)=>a.w.lvl-b.w.lvl);}
function mwSrc(w){return w.excl?tlTry(()=>dunName(w.excl),w.excl)+' only':w.rare?'Ultra-rare drop':'Drops from level '+diskLvlReq(w)+'+ enemies, traders and mission rewards';}
function mwHtml(){const pk=MWX.prof&&PROFS[MWX.prof]?MWX.prof:P.prof;const L=mwList(pk),me=pk===P.prof,known=mwKnown(pk);
  const have=new Set([P.prof].concat((roster.chars||[]).map(c=>c&&c.prof)));
  const row=x=>{const w=x.w;return `<div class="slot"><span class="ico">${w.icon}</span><span style="flex:1;min-width:0"><div class="nm">${esc(w.name)} <span style="opacity:.6;font-size:11px">· level ${diskLvlReq(w)}+${w.prof==='any'?' · generic':''}</span>
    ${x.bank?` <span class="tag bankd" style="background:#ffd34a;color:#2a1a00">📦 ${x.bank} in bank</span>`:''}${x.pack?` <span class="tag bankd" style="background:#6dff8a;color:#062a10">📀 in your pack</span>`:''}</div>
    <div class="st">${esc(w.desc)}</div><div class="st" style="opacity:.7">${esc(mwSrc(w))}</div>
    <div class="rqs">${(w.req||[]).map(r=>{const sh=x.short.find(y=>y.s===r.s);return `<span class="rq ${!me?'':sh?'no':'ok'}">${SHORT[r.s]} ${r.v}${sh?' · need +'+sh.n:''}</span>`;}).join('')}${me&&!x.lvOk?'<span class="rq no">Level '+diskLvlReq(w)+'</span>':''}</div></span></div>`;};
  const grp=(st,t,note)=>{const G=L.filter(x=>x.st===st);return G.length?`<div class="h4">${t} (${G.length})</div>${note?`<div class="stats" style="opacity:.8">${note}</div>`:''}${G.map(row).join('')}`:'';};
  const kn=L.filter(x=>x.st==='known');
  return `<div class="chips">${Object.keys(PROFS).map(k=>`<button class="chip${k===pk?' on':''}" data-act="mwprof" data-p="${k}">${have.has(k)?'● ':''}${esc(PROFS[k].name)}</button>`).join('')}</div>
  <div class="tlsum"><span>${esc(PROFS[pk].name)}: <b>${kn.length}</b> of <b>${L.length}</b> Weaves known${known?'':' (no character of this profession yet)'}</span></div>
  ${me?grp('disc','📦 Disc already in the bank or your pack','Collect it from the bank (Disc Library) and learn it in the 📖 Weave Book.')+grp('ready','✅ You can use these now: go and find the disc')+grp('locked','🔒 Not yet: you need more skill or level'):''}
  ${!me?grp('disc','📦 Disc already in the bank')+grp('other','Weaves')+(known?'':''):''}
  ${kn.length?`<div class="h4">✔ Known (${kn.length})</div><div class="stats">${kn.map(x=>x.w.icon+' '+esc(x.w.name)).join(' · ')}</div>`:''}`;}

/* ================= 👾 Legion Guide ================= */
const LGX={tab:'inv'};
function lgHtml(){const tabs=`<div class="chips">${[['inv','🛸 Invasions'],['leg','👾 Legion levels'],['ship','🚀 Breachships']].map(([k,n])=>`<button class="chip${LGX.tab===k?' on':''}" data-act="lgtab" data-t="${k}">${n}</button>`).join('')}<button class="chip" data-act="lgopen">Open the Legion panel</button></div>`;
  return tabs+(LGX.tab==='leg'?lgLegHtml():LGX.tab==='ship'?lgShipHtml():lgInvHtml());}
function lgInvHtml(){const E=INV.ev,L=P.level|0,now=Date.now();const s=invi();
  const st=E?`<b class="down">⚠ ${esc(E.name||'An outpost')} is under attack</b> (Lv ${E.lv}, ${E.phase==='inbound'?'dropship inbound':'wave '+(E.wave||1)})`:INV.next?(INV.next>now?'Next invasion in about <b>'+Math.max(1,Math.round((INV.next-now)/60e3))+' min</b>':'An invasion is due any moment'):'The first invasion comes 8 to 15 minutes into a session';
  const sites=Object.entries(INV_SITES).sort((a,b)=>a[1]-b[1]).map(([id,lv])=>{const b=BANKS.find(k=>k.id===id);const open=b?tlTry(()=>bankOpenAt(b),false):false;const fit=lv<=L+3&&lv>=L-14;
    return `<tr style="${open?'':'opacity:.5'}"><td>${b?esc(b.name):esc(id)}${fit&&open?' ⭐':''}</td><td>${lv}</td><td>${invTypes(Math.max(lv,Math.min(L,lv+8))).map(k=>ETYPES[k]?esc(ETYPES[k].name):k).join(', ')}</td><td>${open?'✔':'🔒'}</td></tr>`;}).join('');
  return `<div class="tlsum"><span>${st}</span><span>Defended <b>${s.won|0}</b> of <b>${s.seen|0}</b></span></div>
  <div class="mis"><b>How invasions work</b><p>Every 20 to 35 minutes of play, a Hollow Legion dropship attacks an outpost you have unlocked, picked near your level (⭐ below). A banner, a log line and a pulsing ⚠ on the minimap tell you where. Get within 90 m: three waves of invaders (3, 4, then 5), then the Legion General, an elite. Invaders are your level, kept within the site's range (site level −2 to +8).</p>
  <p>Kill the General for credits, XP, 3 ✦ writs, a Rare or better item, a 40% chance of a symbiant pattern piece, Legion XP and a Breach Key. The attack is called off 12 minutes after it is announced, or 90 s after you leave once it has started. Never inside dungeons, your apartment or the Vigil Stair.</p>
  <p>Generals you may meet: ${INV_GENERALS.map(esc).join(', ')}.</p></div>
  <table class="dmt"><tr><th>Outpost</th><th>Lv</th><th>Invaders (at your level)</th><th>Open</th></tr>${sites}</table>`;}
function lgLegHtml(){const G=legi(),cap=legCap(),need=legNeed(G.lv);
  const ranks=LEG_RANKS.map((r,i)=>`<span class="${Math.floor(G.lv/3)===i?'on':''}">${i*3}: <b>${esc(r)}</b></span>`).join('');
  const perks=LEG_PK.map(k=>{const p=LEG_PERKS[k],r=G.up[k]|0;return `<tr><td>${p.ic} ${esc(p.n)}</td><td>${r}/${LEG_PMAX}</td><td>${esc(p.d(Math.max(1,r)))}${r?'':' at rank 1'}</td></tr>`;}).join('');
  return `<div class="tlsum"><span>Legion level <b>${G.lv}</b> / ${cap} <small>(cap at your character level; the 30th opens at 200)</small></span><span>${esc(legRank(G.lv))}</span><span>XP <b>${tlNum(G.xp)}</b> / ${tlNum(need)}</span><span>🔩 cores <b>${G.cores}</b></span><span>🗝 keys <b>${G.keys}</b></span></div>
  <div class="mis"><b>Legion XP</b><p>Only Hollow Legion kills give it (AXP): invaders, their Generals, Breachship crews and the Legion landing camps in the Umbral Reach. Each Legion level gives a perk point. A new rank title every 3 levels.</p></div>
  <div class="h4">Ranks</div><div class="tlranks">${ranks}</div>
  <div class="h4">Perks (one point a Legion level)</div><table class="dmt">${perks}</table>
  <div class="h4">Hollowplate (Breach Forge, paid in cores)</div><div class="stats">${LEG_MARKS.map(m=>`Mark ${m.n} at Legion ${m.leg}`).join(' · ')}. Pieces: ${Object.entries(LEG_COST).map(([k,c])=>esc(SLOTN[k]||k)+' '+c+' cores').join(', ')}.</div>`;}
function lgShipHtml(){const G=legi();return `<div class="mis"><b>Breachships</b><p>Beating an invasion's General drops a 🗝 Breach Key. Use it from the Legion panel to board a Breachship: an instanced dungeon scaled to your level, full of Legion crew.</p>
  <p>Hulls: <b>Breachship I</b> Lv 30 to 99 · <b>Breachship II</b> Lv 100 to 159 · <b>Breachship III</b> Lv 160 to 220. Breachship bosses drop 8 cores.</p>
  <p>You have <b>${G.keys}</b> key${G.keys===1?'':'s'} and have boarded <b>${G.runs|0}</b> time${(G.runs|0)===1?'':'s'}. Legion kills so far: <b>${tlNum(G.kills|0)}</b>.</p></div>`;}

/* ---------- actions ---------- */
{const _s3=stage3Act;stage3Act=function(a,b){const D=b.dataset||{};
  if(a==='tltab'){openTools(D.t);return true;}
  if(a==='tlopen'){openTools();return true;}
  if(a==='tltog'){const k=D.k;tlSet(k,!(k==='hud'?TOOLS.hud:tlOn(k)));if(D.back&&panelOpen==='tools')openTools();else if(panelOpen==='tools')openTools();else openMenu();return true;}
  if(a==='ifcat'){IFX.cat=D.c;openTools('items');return true;}
  if(a==='ifdup'){IFX.dup=!IFX.dup;openTools('items');return true;}
  if(a==='mstype'){const L=TOOLS.ms.types,i=L.indexOf(D.t);if(i>=0)L.splice(i,1);else L.push(D.t);tlSave();openTools('missions');return true;}
  if(a==='msitem'){TOOLS.ms.item=!TOOLS.ms.item;tlSave();openTools('missions');return true;}
  if(a==='mspref'){mprefs().pref=D.p;save();openTools('missions');return true;}
  if(a==='msrolls'){TOOLS.ms.rolls=+D.n||10;tlSave();openTools('missions');return true;}
  if(a==='mswrits'){TOOLS.ms.writs=!TOOLS.ms.writs;tlSave();openTools('missions');return true;}
  if(a==='msgo'){msSearch();openTools('missions');return true;}
  if(a==='msboard'){RM._rem=true;RM.tab='board';openTerminal();return true;}
  if(a==='msacc'){if(rmAccept(D.o)){closePanel();}else openTools('missions');return true;}
  if(a==='dmsel'){dmShown();DMX.sel=clamp(+D.i|0,0,Math.max(0,DMX.list.length-1));if(DMX.cur)dmClose();openTools('meter');return true;}
  if(a==='dmreset'){DMX.cur=null;DMX.list=[];DMX.sel=0;openTools('meter');return true;}
  if(a==='sesreset'){sesReset();openTools('session');return true;}
  if(a==='lct'){LCX.t=clamp(+D.l|0,1,MAXLVL);openTools('level');return true;}
  if(a==='iplq'){IPLX.ql=D.d==='max'?iplMaxQl():clamp((IPLX.ql||iplMaxQl())+(+D.d|0),1,IMPQL_MAX());openTools('implants');return true;}
  if(a==='iplstat'){const L=IPLX.pri,i=L.indexOf(D.s);if(i>=0)L.splice(i,1);else if(L.length<4)L.push(D.s);else warn('Pick up to 4 stats');openTools('implants');return true;}
  if(a==='mwprof'){MWX.prof=D.p;openTools('weaves');return true;}
  if(a==='lgtab'){LGX.tab=D.t;openTools('legion');return true;}
  if(a==='lgopen'){openLegion();return true;}
  return _s3(a,b);};}
try{btn('#bTools',()=>openTools());}catch(e){}
tlBtnSync();

(function(){if(document.getElementById('tlcss'))return;const st=document.createElement('style');st.id='tlcss';st.textContent=`
.tltabs{flex-wrap:wrap}.tltabs button{font-size:12px}
.tlnote{font-size:12px;opacity:.8;margin:2px 0 8px}
.tlsets{display:flex;flex-direction:column;gap:6px}.tlset{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.04);border-radius:10px;padding:6px 8px}
.tlset .tli{font-size:20px;width:26px;text-align:center}.tlset .tlt{flex:1;min-width:0}.tlset .tlt small{display:block;opacity:.7;font-size:11px}.tlset .sbtn{min-width:64px;padding:6px 10px}
.tlsum{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;background:rgba(95,242,255,.06);border:1px solid rgba(95,242,255,.18);border-radius:10px;padding:8px 10px;margin:4px 0 8px}
.tlq{width:100%;box-sizing:border-box;font-size:16px;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:inherit;margin-bottom:8px}
.tlcount{font-size:12px;opacity:.75;margin:4px 0}
.ifr{display:flex;align-items:center;gap:10px;padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.06)}.ifr .ico{flex:none}.ifm{flex:1;min-width:0}.ifm .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ifl{flex:none;font-size:12px;opacity:.85;text-align:right;max-width:42%}
.tlhit{border-color:#6dff8a!important;box-shadow:0 0 0 1px #6dff8a inset}
.dmt{width:100%;border-collapse:collapse;font-size:13px}.dmt th{text-align:left;font-size:11px;opacity:.7;font-weight:600;padding:4px}.dmt td{padding:5px 4px;border-top:1px solid rgba(255,255,255,.06);position:relative}
.dmt td:first-child{min-width:110px}.dmbar{position:absolute;left:0;top:3px;bottom:3px;background:rgba(95,242,255,.16);border-radius:4px;z-index:0}.dmt td span{position:relative;z-index:1}
#dmxHud{position:absolute;left:50%;transform:translateX(-50%);top:calc(56px + var(--st));background:rgba(8,12,18,.72);border:1px solid rgba(95,242,255,.35);border-radius:10px;padding:4px 10px;font-size:13px;font-weight:600;pointer-events:none;white-space:nowrap;z-index:5}
#dmxHud.hidden{display:none}
.iplr{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid rgba(255,255,255,.06)}.iplr.dim{opacity:.5}.iplc{display:flex;flex-direction:column;gap:2px;font-size:13px;margin:3px 0}
.tlranks{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px}.tlranks .on{color:#ffc85a}
@media (max-width:760px){.ifl{max-width:38%;font-size:11px}.dmt{font-size:12px}}
`;document.head.appendChild(st);})();
function tlExports(){return {TL,TOOLS,TOOLS_KEY,tlOn,tlSet,openTools,IFX,ifCollect,ifFilter,MSX,msMatch,msSearch,DMX,dmAdd,dmClose,dmShown,get SESX(){return SESX;},sesReset,xpBetween,LCX,lcToLevel,lcEta,IPLX,iplPlan,iplMaxQl,MWX,mwList,LGX,get enemies(){return enemies;}};}
