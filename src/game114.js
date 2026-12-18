/* ================= Build FL (2026-12-15, Claude): 📚 Item Database in the Loadout Planner =================
   An Auno-style browser for the special items: special drops and tradeskill-only items, never random loot.
   - Planner › 📚 Item Database lists every dungeon / raid unique, dyna-boss drop, symbiant (pocket bosses, Alpha from Outzones),
     Profession Armoury item, quest-only item and tradeskill-only item (Sempervyre, Veilcloth, Ancient bracers, Blades of
     Dawn / Dusk, Legion armour, Jeweller rings and pendants).
   - Search by name or source, pick a stat to see who buffs it and by how much (sorted best first), filter by slot,
     source, owned / missing, and your profession.
   - Items you have on any character, in a bag or in the bank show normally (✓ and where); the rest are greyed out.
   - Every row says where the item comes from; tap a row for the full item text.
   - New packs can add their own items with idbReg(()=>[{key,grp,make,where,lv,profs}]). */
const IDB={q:'',stat:'',slot:'',src:'',own:'all',mine:1,n:60,open:'',cache:null,ck:''};
const IDB_GRP={dun:'🏰 Dungeons',raid:'⚔️ Raids',dyna:'👑 Dyna bosses',pit:'🎖 Profession Armoury',quest:'📜 Quests',sym:'🧩 Symbiants',trade:'🛠 Tradeskills'};
const IDB_KEYF=[];// extra ownership keys: it=>key|null
const IDB_SRC=[];
function idbReg(fn){IDB_SRC.push(fn);IDB.cache=null;}
// --- sources ---
idbReg(()=>{const out=[];
  for(const key in UNIQUES){const u=UNIQUES[key];if(!u||!u.name)continue;const d=u.d||'';let grp='dun',where='';
    if(typeof d==='string'&&d.startsWith('dyna_')&&DYNAS[d.slice(5)]){const Y=DYNAS[d.slice(5)];grp='dyna';where='👑 '+Y.name+' · dyna boss'+(Y.region?' · '+Y.region:'')+' · Lv '+Y.lv;}
    else{const D=dunDef(d);if(D&&D.raid){grp='raid';where='⚔️ '+D.name+' (raid) · '+dunRange(d);}else if(D)where='🏰 '+D.name+' · '+dunRange(d);else where='🏰 '+d;}
    out.push({key:'u:'+key,grp,where,lv:u.kind==='imp'?Math.round((u.ql||10)/5):u.lvl||1,make:()=>makeUnique(key,0)});}
  return out;});
idbReg(()=>{if(typeof PIT==='undefined')return [];return PIT.map(r=>({key:'p:'+r.i,grp:'pit',profs:r.profs,lv:r.lo,
  where:'🎖 Profession Armoury (⋯ menu) · '+(PIT_CUR[r.cur].n.startsWith(PIT_CUR[r.cur].ic)?'':PIT_CUR[r.cur].ic+' ')+PIT_CUR[r.cur].n+' · Lv '+r.lo+'–'+r.hi+(r.f==='j3'?' · '+(/^Lightbound /.test(r.name)?'Lightbound':'Hollowsworn')+' only':''),
  make:()=>pitMake(r,clamp(P.level,r.lo,r.hi))}));});
idbReg(()=>{if(typeof QI==='undefined')return [];const by={};
  for(const d of (typeof AOQ!=='undefined'?AOQ:[])){const R=d.rew||{};const add=(id,prof)=>{(by[id]=by[id]||[]).push({d,prof});};
    [].concat(R.qi||[]).forEach(id=>add(id,null));if(R.qiP)for(const p in R.qiP)add(R.qiP[p],p);}
  const out=[];for(const id in QI){const qs=by[id]||[];const d=qs.length?qs.slice().sort((a,b)=>a.d.lv-b.d.lv)[0].d:null;
    const profs=qs.length&&qs.every(x=>x.prof)?[...new Set(qs.map(x=>x.prof))]:null;
    const g=d&&GV[d.g];const where=d?'📜 Quest «'+d.t+'»'+(g?' · '+g.name:'')+' · Lv '+d.lv+(qs.length>1?' (+'+(qs.length-1)+' more)':''):'📜 Quest reward';
    const L=d?clamp(Math.max(d.lv,Math.min(P.level,d.lv+3)),1,MAXLVL):clamp(P.level,1,MAXLVL);
    out.push({key:'q:'+id,grp:'quest',profs,lv:d?d.lv:1,where,make:()=>qiMake(id,L,d?d.t:'')});}
  return out;});
// symbiants: every line x implant slot, previewed at the pocket boss of your band (Alpha versions from Outzones at 205+)
const idbSymKey=it=>it&&it.kind==='imp'&&it.sym?(it.alpha?'sa:':'s:')+it.sym+'|'+it.slot:null;IDB_KEYF.push(idbSymKey);
idbReg(()=>{if(typeof SYM_LINES==='undefined')return [];const pb=POCKETS.filter(b=>b.lv<=Math.max(P.level,POCKETS[0].lv)).pop()||POCKETS[0];const out=[];
  for(const line in SYM_LINES)for(const sl of IMPSLOTS){
    out.push({key:'s:'+line+'|'+sl,grp:'sym',lv:pb.lv,where:'🧩 Pocket bosses (⋯ › 🧩 Symbiants): pattern pieces from kills, summon at an Echo Shrine · shown at '+pb.n+' Lv '+pb.lv+' (every 10-level band has one)',
      make:()=>{const it=symGive(pb.lv,line,sl);it.name=it.name.replace(/^QL \d+ /,'');return it;}});
    if(typeof genAlpha==='function')out.push({key:'sa:'+line+'|'+sl,grp:'sym',lv:205,where:'🌐 Outzones (🌑 Reach › Outzones, Lv 205+): Alpha symbiants drop from Outzone kills, bosses most often',
      make:()=>{const it=symGive(Math.max(205,P.level),line,sl);it.r=typeof ASC!=='undefined'?ASC:it.r;it.alpha=1;it.bonus=it.bonus.map(b=>({s:b.s,v:Math.max(1,Math.round(b.v*1.35))}));it.name='Alpha '+it.name.replace(/^QL \d+ /,'');return it;}});}
  return out;});
// tradeskill-only items, made in a sandbox (the recipes push into P.inv, so it is swapped out and restored)
function idbSandbox(fn){const inv=P.inv,u={...UPC},a=typeof AIC!=='undefined'?{...AIC}:null,j=typeof JWC!=='undefined'?{...JWC,s:JWC.s.slice()}:null;P.inv=[];
  try{fn();return P.inv.filter(x=>x&&x.name);}catch(e){console.warn('idb craft',e);return [];}finally{P.inv=inv;Object.assign(UPC,u);if(a)Object.assign(AIC,a);if(j)Object.assign(JWC,j);}}
const idbJwKey=it=>it&&it.kind!=='imp'&&/^Jeweller's /.test(it.name||'')&&Array.isArray(it.bonus)?'j:'+it.slot+'|'+it.bonus.map(b=>b.s).sort().join(','):null;IDB_KEYF.push(idbJwKey);
function idbUpWhere(id,extra){const r=UPR.find(x=>x.id===id);if(!r)return '🛠 Tradeskills';let m=[];try{m=(typeof r.mats==='function'?r.mats():r.mats)||[];}catch(e){}
  const sk=r.sk==='ia'?'Implant Assembly':r.sk?'Fabrication':'';
  return '🛠 Tradeskills › 🧪 Upgrades · '+r.n+(m.length?' · '+m.map(([mt,n])=>n+'× '+(MATS[mt]?MATS[mt].n:mt)).join(', '):'')+(r.marks?' + Umbral Marks':'')+(sk?' · '+sk:'')+(r.lv?' · Lv '+r.lv+'+':'')+(extra||'');}
idbReg(()=>{if(typeof UPR==='undefined')return [];const out=[];const has=id=>UPR.some(x=>x.id===id);const run=id=>UPR.find(x=>x.id===id).apply;
  const add=(key,where,lv,make)=>out.push({key,grp:'trade',where,lv,make});
  if(has('veil1'))for(const sl of UP_VEIL)for(let t=1;t<=3;t++)add('n:veilcloth '+(SLOTN[sl]||sl).toLowerCase()+' (t'+t+')',idbUpWhere(t===1?'veil1':'veilup',t>1?' (from Tier '+(t-1)+')':''),150,
    ()=>idbSandbox(()=>{UPC.slot=sl;run('veil1')();const it=P.inv[0];for(let k=1;k<t;k++)run('veilup')(it);})[0]);
  if(has('bracer'))for(const b in UP_BRACER)add('n:'+UP_BRACER[b].n.toLowerCase(),idbUpWhere('bracer',' · Ancient Devices drop from Reach dungeon bosses'),150,()=>idbSandbox(()=>{UPC.bracer=b;run('bracer')();})[0]);
  for(const id of ['dawn','dusk'])if(has(id))add('n:blade of '+id,idbUpWhere(id,id==='dawn'?' · Sunshards from the Reach':' · Duskshards from the Reach'),150,()=>idbSandbox(()=>run(id)())[0]);
  if(has('alienarm'))for(const ty in AI_TYPES)for(const sl of UP_VEIL)add('n:'+(AI_TYPES[ty].n+' legion '+(SLOTN[sl]||sl)).toLowerCase(),idbUpWhere('alienarm',' · Legion Bio-Material from Legion enemies, read with a Structural Analyzer'),30,
    ()=>idbSandbox(()=>{AIC.type=ty;UPC.slot=sl;run('alienarm')();})[0]);
  if(has('jewel'))for(const sl of ['rfinger','neck'])for(let i=0;i<JW_STATS.length;i++)for(let k=i+1;k<JW_STATS.length;k++){const st=[JW_STATS[i],JW_STATS[k]];
    add('j:'+sl+'|'+st.slice().sort().join(','),idbUpWhere('jewel',' · you pick the two stats'),10,()=>idbSandbox(()=>{JWC.slot=sl;JWC.s=st.slice();run('jewel')();})[0]);}
  if(typeof PER_WPN!=='undefined'&&typeof perWeapon==='function')for(const k in PER_WPN){const q=clamp(P.level*5,250,1000);
    add('n:'+PER_WPN[k].n.toLowerCase(),'🛠 Tradeskills › Sempervyre (4 steps, Fabrication + Breaking & Entry) · Sheets and Rivets from wild enemies Lv 50+, Echo Apparatus from dungeon bosses Lv 50+, frames from terminal contracts · QL from the frame',50,()=>perWeapon(k,q));
    if(has('rebuild'))add('n:rebuilt '+PER_WPN[k].n.toLowerCase(),idbUpWhere('rebuild',' · on a finished '+PER_WPN[k].n+' · Rebuild Core and Stabiliser Flux from the Reach'),220,()=>{const it=perWeapon(k,q);run('rebuild')(it);return it;});}
  return out;});
// --- catalogue (built once per level / profession, items made for preview only) ---
function idbAll(){const ck=P.level+'|'+P.prof;if(IDB.cache&&IDB.ck===ck)return IDB.cache;const rows=[];
  for(const fn of IDB_SRC){let L=[];try{L=fn()||[];}catch(e){console.warn('idb source',e);}
    for(const r of L){let it=null;try{it=r.make();}catch(e){}if(!it||!it.name)continue;r.it=it;r.name=it.name;
      r.stats={};(it.bonus||[]).forEach(b=>{r.stats[b.s]=(r.stats[b.s]||0)+b.v;});if(it.dmg)r.stats.dmg=it.dmg;if(it.armor)r.stats.armor=it.armor;
      r.sk=it.kind==='imp'?'imp':it.kind==='disk'?'disk':it.slot||'other';r.s=(it.name+' '+r.where).toLowerCase();rows.push(r);}}
  IDB.cache=rows;IDB.ck=ck;return rows;}
const idbKeyOf=it=>it.uniq?'u:'+it.uniq:it.pit!=null?'p:'+it.pit:it.qi?'q:'+it.qi:null;
function idbOwned(){const m={};const add=(it,loc)=>{if(!it||typeof it!=='object')return;const k=idbKeyOf(it);if(k&&!m[k])m[k]=loc;for(const f of IDB_KEYF){let x=null;try{x=f(it);}catch(e){}if(x&&!m[x])m[x]=loc;}const n='n:'+String(it.name||'').replace(/ \(Veteran\)/,'').toLowerCase();if(!m[n])m[n]=loc;
    if(Array.isArray(it.items))it.items.forEach(x=>add(x,loc+' › '+(it.name||'bag')));};
  const ch=(c,who)=>{(c.inv||[]).forEach(it=>add(it,'🎒 '+who));Object.values(c.eq||{}).forEach(it=>add(it,'🧍 '+who+' (worn)'));Object.values(c.imps||{}).forEach(it=>add(it,'💉 '+who+' (installed)'));};
  if(P&&P.name)ch(P,P.name);try{for(const c of (roster.chars||[]))if(c&&c.id!==activeId)ch(c,c.name||'?');}catch(e){}
  try{const B=loadBank();(B.items||[]).forEach(it=>add(it,'🏦 Bank'));}catch(e){}
  try{if(typeof bankOthers==='function')for(const {c,B} of bankOthers())B.items.forEach(it=>add(it,'🏦 '+(c.name||'?')+'\'s bank'));}catch(e){}return m;}
const idbOwnAt=(r,m)=>m[r.key]||m['n:'+r.name.toLowerCase()]||'';
const idbStatN=s=>s==='dmg'?'Damage':s==='armor'?'Armour':(STATN[s]||s);
const idbPct=s=>/^% /.test(STATN[s]||'');
const idbChipN=s=>idbPct(s)?STATN[s].slice(2):idbStatN(s);
function idbSlotN(k){if(k==='imp')return '💉 Implants';if(k==='disk')return '📀 Weave Disks';if(SLOTN[k])return (typeof SLOTICON!=='undefined'&&SLOTICON[k]?SLOTICON[k]+' ':'')+SLOTN[k];if(typeof XSL!=='undefined'&&XSL[k])return XSL[k].ic+' '+XSL[k].n;return k;}
function idbList(){const all=idbAll(),own=idbOwned(),q=IDB.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let L=all.filter(r=>(!IDB.src||r.grp===IDB.src)&&(!IDB.slot||r.sk===IDB.slot)&&(!IDB.stat||r.stats[IDB.stat])&&(!IDB.mine||!r.profs||r.profs.includes(P.prof))&&q.every(w=>r.s.includes(w)));
  L.forEach(r=>{r.own=idbOwnAt(r,own);});
  if(IDB.own==='have')L=L.filter(r=>r.own);else if(IDB.own==='miss')L=L.filter(r=>!r.own);
  if(IDB.stat)L.sort((a,b)=>b.stats[IDB.stat]-a.stats[IDB.stat]||a.lv-b.lv);else L.sort((a,b)=>a.lv-b.lv||a.name.localeCompare(b.name));
  return L;}
function idbStyle(){if(document.getElementById('idbcss'))return;const s=document.createElement('style');s.id='idbcss';s.textContent=`
.idbf{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.idbf input,.idbf select{background:#1a1410;color:#f3e6d3;border:1px solid #5a4630;border-radius:6px;padding:5px 7px;font-size:13px;min-width:0}
.idbf input{flex:1 1 160px}.idbr{border:1px solid #3a2e22;border-radius:8px;padding:6px 8px;margin:4px 0;cursor:pointer;background:#140f0b}
.idbr.miss{opacity:.45}.idbr.miss:hover,.idbr.op{opacity:1}.idbr .nm{font-weight:600}.idbr .sub{font-size:12px;opacity:.8}.idbr .wh{font-size:12px;color:#ffd28a;margin-top:2px}
.idbc{display:inline-block;font-size:11px;padding:1px 6px;margin:2px 3px 0 0;border-radius:10px;background:#2a2018}.idbc.hi{background:#7a5a1a;color:#fff;font-weight:700}
.idbr .det{font-size:12px;opacity:.9;margin-top:4px;line-height:1.45;border-top:1px dashed #3a2e22;padding-top:4px}.idbown{font-size:12px;color:#9affc8}`;document.head.appendChild(s);}
function idbRow(r){const it=r.it,R=RAR[it.r]||RAR[0],op=IDB.open===r.key;let ty='';try{ty=itemType(it);}catch(e){}
  const st=Object.keys(r.stats).filter(s=>s!=='dmg'&&s!=='armor').map(s=>`<span class="idbc${s===IDB.stat?' hi':''}">${esc(idbChipN(s))} +${r.stats[s]}${idbPct(s)?'%':''}</span>`).join('')+
    (r.stats.dmg?`<span class="idbc${IDB.stat==='dmg'?' hi':''}">Dmg ${r.stats.dmg}</span>`:'')+(r.stats.armor?`<span class="idbc${IDB.stat==='armor'?' hi':''}">Armour ${r.stats.armor}</span>`:'');
  const pro=r.profs?' · '+(r.profs.includes(P.prof)?'🎖 ':'⛔ ')+r.profs.map(p=>PROFS[p]?PROFS[p].name:p).join(' / '):'';
  let det='';if(op){let lines=[];try{lines=itemLines(it);}catch(e){}det=`<div class="det">${lines.map(esc).join('<br>')}<br><i>Preview stats at ${it.kind==='imp'?'QL '+it.ql:'QL '+(it.lvl||1)*5}; the one you get can differ a little with level.</i></div>`;}
  return `<div class="idbr${r.own?'':' miss'}${op?' op':''}" data-act="idbrow" data-k="${esc(r.key)}"><div class="nm" style="color:${R.c}">${(()=>{try{return icoOf(it);}catch(e){return '📦';}})()} ${esc(it.name)}</div>
    <div class="sub">${esc(ty)} · Lv ${r.lv}${pro}</div><div>${st}</div><div class="wh">📍 ${esc(r.where)}</div>${r.own?`<div class="idbown">✓ You have one: ${esc(r.own)}</div>`:''}${det}</div>`;}
function idbListHtml(){const L=idbList(),n=L.filter(r=>r.own).length;
  return `<div class="stats" style="opacity:.8">${L.length} item${L.length===1?'':'s'} · ${n} owned${IDB.stat?' · sorted by '+esc(idbChipN(IDB.stat)):''}</div>`+
    L.slice(0,IDB.n).map(idbRow).join('')+(L.length>IDB.n?`<button class="sbtn" data-act="idbmore" style="margin:6px 0">Show ${Math.min(60,L.length-IDB.n)} more</button>`:'');}
function idbHtml(){const all=idbAll();const stats=new Set(),slots=new Set();all.forEach(r=>{Object.keys(r.stats).forEach(s=>stats.add(s));slots.add(r.sk);});
  const sel=(k,opts,v)=>`<select data-idb="${k}">${opts.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  const so=[...stats].sort((a,b)=>idbChipN(a).localeCompare(idbChipN(b)));
  return `<div class="stats" style="opacity:.85">Special drops and tradeskill-only items: dungeon and raid uniques, dyna-boss drops, symbiants, the Profession Armoury, quest rewards and tradeskill items. Greyed out = not on any of your characters, bags or bank.</div>
  <div class="idbf"><input id="idbq" type="search" placeholder="🔎 Search name or source" value="${esc(IDB.q)}">
  ${sel('stat',[['','📈 Any stat']].concat(so.map(s=>[s,'📈 '+idbChipN(s)])),IDB.stat)}
  ${sel('slot',[['','🧩 Any slot']].concat([...slots].map(s=>[s,idbSlotN(s)]).sort((a,b)=>a[1].localeCompare(b[1]))),IDB.slot)}
  ${sel('src',[['','📍 Any source']].concat(Object.keys(IDB_GRP).map(k=>[k,IDB_GRP[k]])),IDB.src)}
  ${sel('own',[['all','✓ Owned and missing'],['have','✓ Owned only'],['miss','◌ Missing only']],IDB.own)}
  ${sel('mine',[['1','🎖 My profession'],['0','👥 All professions']],IDB.mine?'1':'0')}</div><div id="idbList">${idbListHtml()}</div>`;}
function idbRefresh(){const el=document.getElementById('idbList');if(el)el.innerHTML=idbListHtml();}
function openItemDb(){idbStyle();BXS.tab='help';openPlanner('help');BXS.tab='db';
  const tabs=pbody.querySelector('.tabs');if(!tabs)return;while(tabs.nextSibling)tabs.nextSibling.remove();
  tabs.querySelectorAll('button').forEach(b=>b.classList.remove('on'));const b=tabs.querySelector('[data-t="db"]');if(b)b.classList.add('on');
  tabs.insertAdjacentHTML('afterend',idbHtml());
  const q=document.getElementById('idbq');if(q)q.addEventListener('input',()=>{IDB.q=q.value;IDB.n=60;idbRefresh();});
  for(const s of pbody.querySelectorAll('select[data-idb]'))s.addEventListener('change',()=>{const k=s.dataset.idb;IDB[k]=k==='mine'?+s.value:s.value;IDB.n=60;idbRefresh();});}
{const _op=openPlanner;openPlanner=function(tab){if(tab==='db'||(!tab&&BXS.tab==='db')){openItemDb();return;}const r=_op.apply(this,arguments);
  try{const tabs=pbody.querySelector('.tabs');if(tabs&&!tabs.querySelector('[data-t="db"]'))tabs.insertAdjacentHTML('beforeend','<button data-act="bxtab" data-t="db">📚 Item Database</button>');}catch(e){}return r;};}
{const _sa=stage3Act;stage3Act=function(a,b){const D=(b&&b.dataset)||{};
  if(a==='idbrow'){IDB.open=IDB.open===D.k?'':D.k;idbRefresh();return true;}
  if(a==='idbmore'){IDB.n+=60;idbRefresh();return true;}
  return _sa.apply(this,arguments);};}
function idbExports(){return {IDB,IDB_SRC,IDB_KEYF,idbReg,idbAll,idbList,idbOwned,openItemDb};}
