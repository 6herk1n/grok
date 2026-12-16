/* ================= Build FM (2026-12-16, Claude): 📈 Stat Finder + "How to get it" in the Item Database =================
   - Planner › 📈 Stat Finder: pick any stat. It shows what you have now, everything you own that raises it (buffs you can cast,
     consumables, better gear and implants in your pack or bank: bxBridges) and every special item you could get for it (Item
     Database rows for your profession), sorted by how much it adds over what you wear in that slot. The Gap Helper links here
     for each skill an item is short of.
   - Item Database rows (and Stat Finder rows) open a "How to get it" card when tapped: the source spelled out step by step
     (dungeon and level, boss and region, quest and giver, the Armoury price at your level, recipe and materials), with buttons
     to show it on the map (sets your waypoint) or open the Armoury / Upgrades / Symbiants screen. */
const SF={stat:'',hi:0,n:25,open:''};
/* ---------- "How to get it" ---------- */
// where on the map a Database row comes from: {x,z,label} or null
function idbSpot(r){const gate=typeof RX_GATE!=='undefined'?RX_GATE:null;
  if(r.key.startsWith('u:')){const u=UNIQUES[r.key.slice(2)];const d=u&&u.d||'';
    if(typeof d==='string'&&d.startsWith('dyna_')){const Y=DYNAS[d.slice(5)];return Y&&Y.x!=null?{x:Y.x,z:Y.z,label:Y.name}:null;}
    const D=dunDef(d);if(!D||!D.door)return null;if(Math.abs(D.door.x)<=HALF&&Math.abs(D.door.z)<=HALF)return {x:D.door.x,z:D.door.z,label:D.name};
    return gate?{x:gate.x,z:gate.z,label:'the Reach gate ('+D.name+' is inside the Umbral Reach)'}:null;}
  if(r.key.startsWith('q:')){const d=idbQuests(r)[0];const G=d&&GV[d.g];if(!G)return null;if(G.virt)return gate?{x:gate.x,z:gate.z,label:'the Reach gate ('+G.name+' is in the Reach)'}:null;return {x:G.x,z:G.z,label:G.name};}
  if(r.key.startsWith('sa:'))return gate?{x:gate.x,z:gate.z,label:'the Reach gate (Outzones)'}:null;
  return null;}
function idbQuests(r){const id=r.key.slice(2),L=[];for(const d of (typeof AOQ!=='undefined'?AOQ:[])){const R=d.rew||{};if([].concat(R.qi||[]).includes(id)||(R.qiP&&Object.values(R.qiP).includes(id)))L.push(d);}return L.sort((a,b)=>a.lv-b.lv);}
function idbGiverAt(G){if(!G)return '';if(G.virt)return (RXZ[G.rx]?RXZ[G.rx].name:'the Umbral Reach')+' '+(G.spot==='garden'?'Garden':'Sanctuary');
  if(inTown(G))return "Halden's Rest";let b=null,bd=1e9;for(const o of OUTPOSTS){const d=Math.hypot(o.x-G.x,o.z-G.z);if(d<bd){bd=d;b=o;}}return b?(bd<60?b.name:'near '+b.name):'';}
function idbHow(r){const L=[],btn=[];const li=t=>L.push('<li>'+t+'</li>');
  const k=r.key;
  if(k.startsWith('u:')){const u=UNIQUES[k.slice(2)];const d=u&&u.d||'';
    if(typeof d==='string'&&d.startsWith('dyna_')){const Y=DYNAS[d.slice(5)];if(Y){li('Drops from the dyna boss <b>'+esc(Y.name)+'</b>'+(Y.sub?' ('+esc(Y.sub)+')':'')+', level '+Y.lv+'.');if(Y.region)li('Region: <b>'+esc(Y.region)+'</b>.');
      li('Its named item is a rare drop (dyna-only). After a kill the boss is down for 10–20 minutes; sometimes a placeholder'+(Y.ph?' (<b>'+esc(Y.ph)+'</b>)':'')+' spawns instead, and killing it brings the next roll in 1–3 minutes.');
      li((P.dynaSeen||[]).includes(d.slice(5))?'You have seen it: it shows on the map as a 💀.':'Once you have seen it, it shows on the map as a 💀.');}}
    else{const D=dunDef(d);if(D){const reach=!(Math.abs(D.door.x)<=HALF&&Math.abs(D.door.z)<=HALF);
      const uk=k.slice(2);let bk=null,t=null;for(const x in (D.loot||{})){const T=D.loot[x];if(T&&((T.items||[]).includes(uk)||T.relic===uk||T.disk===uk)){bk=x;t=T;break;}}
      const B=bk&&typeof BOSSES!=='undefined'&&BOSSES[bk];const bn=B&&ETYPES[B.etype]?ETYPES[B.etype].name:'';
      const kind=t&&t.relic===uk?'relic':t&&t.disk===uk?'disk':'item';
      li((bn?'Drops from <b>'+esc(bn)+'</b> in ':'Drops from a boss of ')+'<b>'+esc(D.name)+'</b>'+(D.raid?' (raid: bring a full team)':'')+
        (kind==='relic'?': the rare Relic, about '+Math.round((t.relicP||0.07)*100)+'% from the final boss.':kind==='disk'?': about '+Math.round((t.diskP||0.2)*100)+'% per kill.':': each boss drops at least one item from its own list'+(t&&t.items?' ('+t.items.length+' items)':'')+'.'));
      if(D.lvl)li('Dungeon level '+D.lvl[0]+'–'+D.lvl[1]+(D.minLvl?' · you can enter from level '+D.minLvl:'')+'.');
      if(reach)li('This dungeon is inside the <b>Umbral Reach</b>: go through the Reach gate in Halden\'s Rest, then find its entrance in the Reach zone.');
      if(kind==='item'&&!D.raid)li('Also: champions drop one of this dungeon\'s items 20% of the time, hidden caches 35%, and ordinary enemies inside now and then. Hard modes add extra boss drops.');
      if(u&&u.sig)li('Or buy it for <b>'+u.sig+' '+(typeof RAID_CUR!=='undefined'?RAID_CUR+' ':'')+'Sigils</b> from the raid entrance (raid bosses drop them).');}}}
  else if(k.startsWith('p:')){const R=typeof PIT!=='undefined'?PIT[+k.slice(2)]:null;if(R){const C=PIT_CUR[R.cur];
      li('Buy it from the <b>Profession Armoury</b>: ⋯ menu › 🎖 Profession Armoury.');
      li('Price at your level: <b>'+pitCost(R)+' '+esc(C.n)+'</b> (you have '+pitHave(R.cur)+').'+(R.cur==='vp'?' Victory Points come from Lost Eden and Dreadloch camps.':R.cur==='mk'?' Umbral Marks come from the Umbral Reach.':' Writs come from daily missions and contracts.'));
      li('Level '+R.lo+'–'+R.hi+' · for '+R.profs.map(p=>PROFS[p]?PROFS[p].name:p).join(' / ')+(R.f==='j3'?' · '+(/^Lightbound /.test(R.name)?'Lightbound':'Hollowsworn')+' allegiance only':'')+'.');
      li('Bosses and dyna bosses also have a 10% chance to drop an Armoury item for your profession near your level.');
      btn.push('<button class="sbtn" data-act="idbpit" data-n="'+esc(R.name)+'">🎖 Open the Armoury</button>');}}
  else if(k.startsWith('q:')){const Q=idbQuests(r);if(!Q.length)li('A quest reward.');
    for(const d of Q.slice(0,4)){const G=GV[d.g];const why=typeof aoqWhy==='function'&&!qAvail(d)&&!(P.qdone||{})[d.id]?aoqWhy(d):'';
      li('Quest <b>«'+esc(d.t)+'»</b> (level '+d.lv+') from <b>'+esc(G?G.name:d.g)+'</b>'+(G?', '+esc(idbGiverAt(G)):'')+'.'+((P.qdone||{})[d.id]?' ✔ You have done it'+(d.daily?' (daily: again tomorrow)':d.rep?' (repeatable)':'')+'.':why?' 🔒 '+esc(why)+'.':' ❗ You can take it now.')+(d.after&&SQD[d.after]?' Comes after «'+esc(SQD[d.after].t)+'».':''));}
    if(Q.length>4)li('…and '+(Q.length-4)+' more quests.');
    li('Quest items are not sold or dropped anywhere else.');}
  else if(k.startsWith('s:')||k.startsWith('sa:')){const alpha=k.startsWith('sa:');
    if(alpha){li('<b>Alpha symbiants</b> drop from kills in the <b>Outzones</b> (🌑 Reach › Outzones, level 205+); bosses drop them most often.');}
    else{li('Kill enemies of level 8+ for <b>pattern pieces</b> (Root, Thread, Crown, Heart); elites, rares and dungeon bosses drop them far more often.');
      li('Assemble the four pieces into a 🧩 pattern, take it to an <b>Echo Shrine</b> and summon that band\'s pocket boss.');
      li('Every 10-level band has its own pocket boss; the one for your level is named on the 📍 line above.');
      btn.push('<button class="sbtn" data-act="idbsym">🧩 Open Symbiants</button>');}}
  else{// tradeskills: the source line is "🛠 Tradeskills › … · step · step"
    const parts=r.where.split(' · ');li(esc(parts[0].replace(/^🛠 /,''))+(parts[1]?': <b>'+esc(parts[1])+'</b>':''));for(const p of parts.slice(2))li(esc(p));
    const U=typeof UPR!=='undefined'?UPR.find(x=>r.where.includes('Upgrades · '+x.n)):null;if(U)btn.push('<button class="sbtn" data-act="idbup" data-r="'+esc(U.id)+'">🧪 Open Upgrades</button>');}
  const sp=idbSpot(r);if(sp)btn.unshift('<button class="sbtn" data-act="idbmap" data-k="'+esc(r.key)+'">🗺 Show on map</button>');
  return '<div class="idbhow"><div class="h">📍 How to get it</div><ul>'+L.join('')+'</ul>'+(btn.length?'<div class="b">'+btn.join('')+'</div>':'')+'</div>';}
function idbGoMap(r){const sp=idbSpot(r);if(!sp)return;closePanel();setTimeout(()=>{if(DUN){setUwp(sp.x,sp.z);toast('📍 Waypoint set to '+sp.label+' (leave first to see the map)');return;}
  openMap();MAP.cx=sp.x;MAP.cz=sp.z;MAP.ppm=Math.max(MAP.ppm,2.2);mapClampView();setUwp(sp.x,sp.z);if(typeof MFD!=='undefined')MFD.hi={x:sp.x,z:sp.z,t:performance.now()};drawMap();toast('📍 '+sp.label);},30);}
// the Database's tapped row gets the card above its item text
{const _ir=idbRow;idbRow=function(r){const h=_ir.apply(this,arguments);if(IDB.open!==r.key)return h;try{return h.replace('<div class="det">',idbHow(r)+'<div class="det">');}catch(e){return h;}};}
/* ---------- 📈 Stat Finder ---------- */
function sfStats(){const s=new Set(SKILLS.concat(ATTRS));try{for(const r of idbAll())for(const k in r.stats)if(k!=='dmg'&&k!=='armor')s.add(k);}catch(e){}return [...s].filter(k=>STATN[k]).sort((a,b)=>idbChipN(a).localeCompare(idbChipN(b)));}
// what you wear in that item's slot gives for the stat (so a find shows what it adds, not just its number)
function sfWorn(it,s){const cur=it.kind==='imp'?P.imps[it.slot]:it.kind==='gear'?P.eq[it.slot]:null;return cur?((cur.bonus||[]).filter(b=>b.s===s).reduce((a,b)=>a+b.v,0)):0;}
function sfCands(s){const own=idbOwned();const L=[];for(const r of idbAll()){const v=r.stats[s];if(!v)continue;if(r.profs&&!r.profs.includes(P.prof))continue;if(!SF.hi&&r.lv>P.level)continue;
    const g=v-sfWorn(r.it,s);if(g<=0)continue;L.push({r,v,g,own:idbOwnAt(r,own)});}
  return L.sort((a,b)=>b.g-a.g||a.r.lv-b.r.lv);}
function sfRow(c){const r=c.r,it=r.it,R=RAR[it.r]||RAR[0],op=SF.open===r.key;let ty='';try{ty=itemType(it);}catch(e){}
  return `<div class="idbr${c.own?'':' miss'}${op?' op':''}" data-act="sfrow" data-k="${esc(r.key)}"><div class="nm" style="color:${R.c}">${(()=>{try{return icoOf(it);}catch(e){return '📦';}})()} ${esc(it.name)} <b class="up" style="float:right">+${c.g}${c.g!==c.v?' <span style="opacity:.6;font-weight:400">(+'+c.v+' item)</span>':''}</b></div>
    <div class="sub">${esc(ty)} · Lv ${r.lv}</div><div class="wh">📍 ${esc(r.where)}</div>${c.own?`<div class="idbown">✓ You have one: ${esc(c.own)}</div>`:''}${op?idbHow(r):''}</div>`;}
function sfHtml(){const st=sfStats();if(!SF.stat||!STATN[SF.stat])SF.stat=st.includes('weave')?'weave':st[0];const s=SF.stat;
  const sel=`<select data-sf="stat">${st.map(k=>`<option value="${esc(k)}"${k===s?' selected':''}>📈 ${esc(idbChipN(k))}</option>`).join('')}</select>`;
  let h=`<div class="bxrow">${sel}<select data-sf="hi"><option value="0"${SF.hi?'':' selected'}>Up to my level</option><option value="1"${SF.hi?' selected':''}>Include higher levels</option></select></div>`;
  let cur='';try{cur=(typeof eff==='function'&&(SKILLS.includes(s)||ATTRS.includes(s)))?'You have <b>'+eff(s)+'</b> '+esc(idbChipN(s))+' now.':'';}catch(e){}
  h+=`<div class="stats" style="opacity:.85">${cur} Everything that raises <b>${esc(idbChipN(s))}</b>: what you own first, then special items you could get, by how much each adds over what you wear in that slot.</div>`;
  const br=bxBridges(s);
  h+='<div class="h4" style="margin-top:8px">✅ You own</div>'+(br.length?br.map(b=>`<div class="bxrow"><span style="flex:1;font-size:13px">${b.k==='buff'?'✨':b.k==='cons'?'🧪':b.k==='imp'?'🧠':'🔫'} ${esc(b.n)}</span><b class="${b.ok===false?'down':'up'}">+${b.v}</b></div>`).join(''):'<div style="opacity:.7;font-size:13px">Nothing in your pack, bank, Weaves or consumables raises it beyond what you have on.</div>');
  const C=sfCands(s);
  h+=`<div class="h4" style="margin-top:10px">🎯 You could get (${C.length})</div><div class="stats" style="opacity:.75">Special drops, Armoury, quest and tradeskill items for your profession. Tap one for how to get it.</div><div id="sfList">`+
    C.slice(0,SF.n).map(sfRow).join('')+(C.length>SF.n?`<button class="sbtn" data-act="sfmore" style="margin:6px 0">Show ${Math.min(25,C.length-SF.n)} more</button>`:'')+(C.length?'':'<div style="opacity:.7;font-size:13px">No special item for your profession beats what you wear for this stat'+(SF.hi?'':' at your level; try “Include higher levels”')+'.</div>')+'</div>';
  return h;}
function openStatFinder(){idbStyle();BXS.tab='help';openPlanner('help');BXS.tab='stat';
  const tabs=pbody.querySelector('.tabs');if(!tabs)return;while(tabs.nextSibling)tabs.nextSibling.remove();
  tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==='stat'));tabs.insertAdjacentHTML('afterend','<div id="sfBody">'+sfHtml()+'</div>');sfBind();}
function sfBind(){for(const el of pbody.querySelectorAll('select[data-sf]'))el.addEventListener('change',()=>{SF[el.dataset.sf]=el.dataset.sf==='hi'?+el.value:el.value;SF.n=25;SF.open='';sfRefresh();});}
function sfRefresh(){const b=document.getElementById('sfBody');if(b){b.innerHTML=sfHtml();sfBind();}}
{const _op=openPlanner;openPlanner=function(tab){if(tab==='stat'||(!tab&&BXS.tab==='stat')){openStatFinder();return;}const r=_op.apply(this,arguments);
  try{const tabs=pbody.querySelector('.tabs');if(tabs&&!tabs.querySelector('[data-t="stat"]')){const g=tabs.querySelector('[data-t="gap"]');const h='<button data-act="bxtab" data-t="stat">📈 Stat Finder</button>';if(g)g.insertAdjacentHTML('afterend',h);else tabs.insertAdjacentHTML('beforeend',h);}
    // Gap Helper: a shortcut per skill the chosen item is short of
    if(BXS.tab==='gap'){const T=bxTargets();const cur=T.find(x=>x.id===BXS.gap)||T[0];const miss=cur?cur.req.filter(q=>q.v>eff(q.s)):[];
      if(miss.length)pbody.insertAdjacentHTML('beforeend','<div class="bxrow" style="margin-top:8px"><span style="font-size:13px;opacity:.85">📈 More ways to raise:</span>'+miss.map(q=>`<button class="sbtn alt" data-act="sfgo" data-s="${esc(q.s)}">${esc(STATN[q.s]||q.s)}</button>`).join('')+'</div>');}}catch(e){}return r;};}
{const _sa=stage3Act;stage3Act=function(a,b){const D=(b&&b.dataset)||{};
  if(a==='sfrow'){SF.open=SF.open===D.k?'':D.k;sfRefresh();return true;}
  if(a==='sfmore'){SF.n+=25;sfRefresh();return true;}
  if(a==='sfgo'){SF.stat=D.s;SF.n=25;SF.open='';openPlanner('stat');return true;}
  if(a==='idbmap'){const r=idbAll().find(x=>x.key===D.k);if(r)idbGoMap(r);return true;}
  if(a==='idbpit'){closePanel();PITC.q=D.n||'';PITC.fam='all';PITC.n=60;setTimeout(()=>openPIT(),30);return true;}
  if(a==='idbup'){closePanel();UPC.rec=D.r;UPC.tgt=null;setTimeout(()=>openCraft('up'),30);return true;}
  if(a==='idbsym'){closePanel();setTimeout(()=>openSym('pat'),30);return true;}
  return _sa.apply(this,arguments);};}
(function(){if(document.getElementById('sfcss'))return;const s=document.createElement('style');s.id='sfcss';
  s.textContent='.idbr .wh{white-space:normal;overflow-wrap:anywhere}.idbhow{margin-top:6px;padding:6px 8px;border-radius:8px;background:#1d160f;border:1px solid #5a4630;cursor:default}.idbhow .h{font-weight:800;font-size:13px;color:#ffd28a}'+
    '.idbhow ul{margin:4px 0 2px 18px;padding:0;font-size:13px;line-height:1.45}.idbhow li{margin:2px 0}.idbhow .b{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.idbhow .b .sbtn{margin:0}';document.head.appendChild(s);})();
function sfExports(){return {SF,sfCands,sfHtml,openStatFinder,idbHow,idbSpot,idbGoMap};}
