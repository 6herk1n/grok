/* ========== Build FJ: map search (2026-12-15, Claude) ==========
   A 🔍 Find button on the world map. Type a quest, giver, dungeon, camp, boss, hub or creature and tap a result:
   the map flies there, marks it and sets your waypoint. With nothing typed it lists the quests you can take now, nearest first. */
const MFD={open:false,f:'all',q:'',hi:null,L:[]};
const MFD_F=[['all','All'],['quest','❗ Quests'],['dun','🚪 Dungeons'],['place','📍 Places'],['camp','⛺ Camps'],['boss','💀 Bosses'],['npc','👤 People']];
(function(){if(document.getElementById('mfdcss'))return;const st=document.createElement('style');st.id='mfdcss';
  st.textContent=`#mfdBox{position:absolute;left:calc(10px + var(--sl));top:calc(66px + var(--st));width:min(420px,calc(100vw - 20px - var(--sl) - var(--sr)));max-height:calc(100% - 130px - var(--st) - var(--sb));display:flex;flex-direction:column;background:rgba(18,14,11,.94);border:1px solid #5a4632;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.6);z-index:2;touch-action:auto}
#mfdBox.hidden{display:none}#msIn{margin:10px 10px 6px;padding:10px 12px;font-size:16px;border-radius:9px;border:1px solid #6a5440;background:#0c0907;color:#fff2dc;outline:none}
#msF{display:flex;gap:6px;flex-wrap:wrap;padding:0 10px 8px}#msF b{font-size:12px;font-weight:800;padding:6px 9px;border-radius:14px;background:#2a2018;color:#d8c8b0;cursor:pointer;user-select:none}#msF b.on{background:#ffd25a;color:#1b0d05}
#msL{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 6px 8px}#msL .r{display:flex;gap:10px;align-items:center;padding:9px 8px;border-radius:9px;cursor:pointer}#msL .r:active,#msL .r:hover{background:#2a2018}
#msL .i{font-size:18px;width:24px;text-align:center;flex:none}#msL .t{flex:1;min-width:0}#msL .n{font-weight:800;font-size:14px;color:#fff2dc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#msL .s{font-size:12px;color:#b8a890;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#msL .d{font-size:12px;font-weight:800;color:#59c8ff;flex:none;text-align:right}#msL .h{font-size:12px;color:#b8a890;padding:6px 8px;font-weight:700}`;document.head.appendChild(st);})();
const mfdBtn=(()=>{const b=document.createElement('button');b.className='sbtn alt';b.id='mapFind';b.textContent='🔍 Find';const bar=mapUI.querySelector('.mapbar');bar.insertBefore(b,$('#mapClear'));return b;})();
const mfdBox=(()=>{const d=document.createElement('div');d.id='mfdBox';d.className='hidden';
  d.innerHTML='<input id="msIn" type="search" placeholder="Quest, dungeon, camp, boss, hub, creature…" autocomplete="off" autocorrect="off" spellcheck="false"><div id="msF">'+MFD_F.map(f=>'<b data-f="'+f[0]+'">'+f[1]+'</b>').join('')+'</div><div id="msL"></div>';
  mapUI.appendChild(d);return d;})();
const mfdDir=(x,z)=>{const b=Math.atan2(x-P.pos.x,-(z-P.pos.z));return ['N','NE','E','SE','S','SW','W','NW'][((Math.round(b/(Math.PI/4))%8)+8)%8];};
function mfdVis(x,z){const k=exIdx(x,z);return k>=0&&!!EXP[k];}
// every findable thing in the open world: {k:kind,i:icon,n:name,s:subtitle,x,z,hay,pri}
function mfdIndex(){const L=[],add=(k,i,n,s,x,z,extra,pri)=>{if(x==null||z==null||!isFinite(x)||!isFinite(z))return;L.push({k,i,n,s,x,z,hay:(n+' '+s+' '+(extra||'')).toLowerCase(),pri:pri||0});};
  const gate=typeof RX_GATE!=='undefined'?RX_GATE:null;
  // quests you can take, quests to hand in, and where your accepted quests point
  try{const by={};for(const d of SQ){if(!qAvail(d))continue;(by[d.g]=by[d.g]||[]).push(d);}
    for(const g in by){const G=GV[g];if(!G)continue;const zn=G.virt?(RXZ[G.rx]?RXZ[G.rx].name:'the Umbral Reach'):'';
      for(const d of by[g]){const lv=d.lv?'Lv '+d.lv+' · ':'';
        if(G.virt){if(gate){add('quest','❗',d.t,lv+G.name+' · '+zn+' '+(G.spot==='garden'?'Garden':'Sanctuary')+' (via the Reach gate)',gate.x,gate.z,G.name+' reach '+zn,2);L[L.length-1].lv=d.lv||0;}}
        else add('quest','❗',d.t,lv+'from '+G.name,G.x,G.z,G.name,2);if(L.length)L[L.length-1].lv=d.lv||0;}}
    for(const q of P.quests||[]){let t=null,o='';try{t=qTarget(q);o=objText(q)||'';}catch(e){}if(!t)continue;
      add('quest',q.stage==='return'?'✅':'📋',q.title||'Quest',(q.stage==='return'?'Hand in · ':'In progress · ')+String(o).replace(/<[^>]+>/g,''),t.x,t.z,t.label||'',3);}}catch(e){console.warn('mfd quests',e);}
  try{for(const g of GIVERS){if(g.virt)continue;const st=giverState(g);if(st==='none')continue;add('npc',st==='return'?'✅':st==='offer'?'❗':'💬',g.name,st==='return'?'Quest to hand in':st==='offer'?'Has quests for you':'Quest giver',g.x,g.z,'giver quest',1);}}catch(e){}
  // places
  add('place','🏠',"Halden's Rest",'Home town · bank, vendors, quest givers',0,0,'town haldens rest home',1);
  for(const o of OUTPOSTS){const open=!GATES[o.id]||gateOpen(o.id);add('place',open?'🏕':'🔒',o.name,(open?'Hub':'Locked hub')+(o.lv?' · Lv '+[].concat(o.lv).join('–'):''),o.x,o.z,'hub outpost');}
  try{for(const n of CONDUIT){if(n.id==='town')continue;add('place','🌀',n.name,'Conduit node · fast travel',n.x,n.z,'conduit node travel');}}catch(e){}
  try{for(const b of BANKS){if(bankOpenAt(b))add('place','🏦',b.name||'Bank','Bank terminal',b.x,b.z,'bank');}}catch(e){}
  try{for(const s of TSITES){const o=TW[s.id]&&TW[s.id].owner;add('place','🗼',s.name,'Tower site'+(s.lv?' · Lv '+s.lv:'')+(o?' · held by '+FACTIONS[o].name:''),s.x,s.z,'tower field');}}catch(e){}
  try{BIOMES.forEach((b,i)=>{let x,z;if(i===0){x=-120;z=150;}else if(b.mapAt){[x,z]=b.mapAt;}else{const a=b.a*Math.PI/3;x=Math.cos(a)*335;z=Math.sin(a)*335;}
    if(mfdVis(x,z))add('place','🗺',b.name,'Region · Lv '+b.lv[0]+'–'+b.lv[1]+(b.sub?' · '+b.sub:''),x,z,'region zone');});}catch(e){}
  if(gate){add('place','🌑','The Umbral Reach','Gate to the Reach · every zone and Sanctuary',gate.x,gate.z,'reach shadow umbral gate '+Object.values(RXZ).map(Z=>Z.name).join(' '),1);
    for(const Z of Object.values(RXZ))add('place','🌑',Z.name,'Umbral Reach zone · Lv '+Z.lv[0]+'–'+Z.lv[1]+' · enter at the Reach gate',gate.x,gate.z,'reach umbral');}
  // dungeons and raids
  // Reach dungeons have no door in Kessra: they point at the Reach gate (Legion breaches open from their own beacons)
  for(const k in DUNGEONS){const d=DUNGEONS[k];if(!d.door||/^breach/.test(k))continue;const lv=d.lvl?' · Lv '+d.lvl[0]+'–'+d.lvl[1]:'';
    if(Math.abs(d.door.x)<=HALF&&Math.abs(d.door.z)<=HALF)add('dun','🚪',d.name,'Dungeon'+lv,d.door.x,d.door.z,'dungeon instance '+k);
    else if(gate)add('dun','🚪',d.name,'Umbral Reach dungeon'+lv+' · enter at the Reach gate',gate.x,gate.z,'dungeon instance reach '+k);}
  try{for(const k in RAIDS){const d=RAIDS[k];if(!d.door||!mfdVis(d.door.x,d.door.z))continue;add('dun','⚔',d.name,'Raid'+(d.lv?' · Lv '+[].concat(d.lv).join('–'):''),d.door.x,d.door.z,'raid');}}catch(e){}
  // camps (search by the creatures in them too) and bosses you've seen
  const en=t=>ETYPES[t]&&ETYPES[t].name||t;
  for(const c of CAMPS){if(!campOpen(c)||!mfdVis(c.x,c.z))continue;const mix=[...new Set(c.mix||[])].map(en);add('camp','⛺',c.name,'Camp · Lv '+c.lv[0]+'–'+c.lv[1]+(mix.length?' · '+mix.join(', '):''),c.x,c.z,'camp mobs '+(c.mix||[]).join(' '));}
  try{for(const k of P.dynaSeen||[]){const D=DYNAS[k];if(!D)continue;const up=dyUp(k);add('boss','💀',D.name,'Boss · Lv '+D.lv+(D.sub?' · '+D.sub:'')+(up?' · UP':' · down'),D.x,D.z,'dyna boss named '+(D.t||''));}}catch(e){}
  // people standing in the world (vendors, trainers, quartermasters)
  try{const seen=new Set(L.map(r=>r.n));for(const n of NPCS){if(!n||!n.name||seen.has(n.name)||n.x==null)continue;if(Math.abs(n.x)>HALF||Math.abs(n.z)>HALF)continue;add('npc','👤',n.name,n.title||n.role||'In the world',n.x,n.z,n.k||'');seen.add(n.name);}}catch(e){}
  return L;}
// quests far below your level go to the end of the list (still there, just not first)
const mfdLow=r=>r.lv&&P.level-r.lv>25?1:0;
function mfdFind(){const q=MFD.q.trim().toLowerCase(),toks=q.split(/\s+/).filter(Boolean),f=MFD.f;let L=MFD.L.filter(r=>f==='all'||r.k===f);
  for(const r of L)r.dist=Math.hypot(r.x-P.pos.x,r.z-P.pos.z);
  if(!toks.length){if(f==='all')L=L.filter(r=>r.k==='quest');return {h:f==='all'?(L.length?'Quests you can take or hand in · your level first, then nearest':'No quests open to you right now'):'',L:L.sort((a,b)=>b.pri-a.pri||mfdLow(a)-mfdLow(b)||a.dist-b.dist)};}
  L=L.filter(r=>toks.every(t=>r.hay.includes(t)));for(const r of L){const n=r.n.toLowerCase();r.sc=n.startsWith(q)?3:n.includes(q)?2:toks.every(t=>n.includes(t))?1:0;}
  return {h:L.length?'':'Nothing matches «'+MFD.q+'»',L:L.sort((a,b)=>b.sc-a.sc||b.pri-a.pri||a.dist-b.dist)};}
function mfdRender(){const R=mfdFind(),el=$('#msL'),M=R.L.slice(0,80);
  el.innerHTML=(R.h?'<div class="h">'+esc(R.h)+'</div>':'')+M.map((r,i)=>'<div class="r" data-i="'+i+'"><span class="i">'+r.i+'</span><span class="t"><div class="n">'+esc(r.n)+'</div><div class="s">'+esc(r.s)+'</div></span><span class="d">'+(r.dist<30?'here':(r.dist>=1000?(r.dist/1000).toFixed(1)+' km':Math.round(r.dist)+' m')+' '+mfdDir(r.x,r.z))+'</span></div>').join('')+(R.L.length>80?'<div class="h">+'+(R.L.length-80)+' more · type to narrow it down</div>':'');
  el._M=M;MFD.R=(MFD.q.trim()||MFD.f!=='all')?R.L:null;MAP.dirty=true;for(const b of mfdBox.querySelectorAll('#msF b'))b.classList.toggle('on',b.dataset.f===MFD.f);}
function mfdGo(r){if(!r)return;MFD.hi={x:r.x,z:r.z,t:performance.now()};MAP.cx=r.x;MAP.cz=r.z;MAP.ppm=Math.max(MAP.ppm,2.2);mapClampView();
  if(r.dist>=5)setUwp(r.x,r.z);mfdShow(false);drawMap();}
function mfdShow(on){MFD.open=on;if(!on)MFD.R=null;else lyShow(false);MAP.dirty=true;mfdBox.classList.toggle('hidden',!on);mfdBtn.classList.toggle('alt',!on);if(on){MFD.L=mfdIndex();mfdRender();const i=$('#msIn');if(!('ontouchstart' in window))setTimeout(()=>i.focus(),30);}else $('#msIn').blur();}
mfdBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();SFX.ui();mfdShow(!MFD.open);});
$('#msIn').addEventListener('input',e=>{MFD.q=e.target.value;mfdRender();});
$('#msIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const M=$('#msL')._M;if(M&&M.length)mfdGo(M[0]);}else if(e.key==='Escape')mfdShow(false);});
mfdBox.addEventListener('pointerdown',e=>e.stopPropagation());
mfdBox.addEventListener('click',e=>{const f=e.target.closest('#msF b');if(f){MFD.f=f.dataset.f;SFX.ui();mfdRender();return;}const r=e.target.closest('#msL .r');if(r){SFX.ui();mfdGo($('#msL')._M[+r.dataset.i]);}});
// the found spot pulses on the map for a few seconds
{const _dm=drawMap;drawMap=function(){const r=_dm.apply(this,arguments);try{const h=MFD.hi;if(h&&MAP.open){const a=(performance.now()-h.t)/1000;if(a>6)MFD.hi=null;else{const c=mctx2,q=mapW2S(h.x,h.z),p=(a*1.6)%1;
    c.strokeStyle='rgba(255,210,90,'+(1-p).toFixed(2)+')';c.lineWidth=4;c.beginPath();c.arc(q[0],q[1],12+p*34,0,7);c.stroke();c.strokeStyle='#ffd25a';c.lineWidth=3;c.beginPath();c.arc(q[0],q[1],14,0,7);c.stroke();MAP.dirty=true;}}}catch(e){}return r;};}
{const _mh=mapHide;mapHide=function(){mfdShow(false);return _mh.apply(this,arguments);};}
// every match of the current search lights up on the map, so you can see them all at once
{const _dm=drawMap;drawMap=function(){const r=_dm.apply(this,arguments);try{const R=MFD.open&&MFD.R;if(R&&MAP.open){const c=mctx2,seen=new Set();c.textAlign='center';c.textBaseline='middle';
    for(const m of R.slice(0,300)){const k=Math.round(m.x)+','+Math.round(m.z);const q=mapW2S(m.x,m.z);if(q[0]<-20||q[1]<-20||q[0]>innerWidth+20||q[1]>innerHeight+20)continue;
      if(!seen.has(k)){seen.add(k);c.fillStyle='rgba(255,210,90,.18)';c.strokeStyle='#ffd25a';c.lineWidth=2.5;c.beginPath();c.arc(q[0],q[1],15,0,7);c.fill();c.stroke();
        if(MAP.ppm>1.4||R.length<=12){c.font='bold 12px sans-serif';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.85)';c.fillStyle='#ffe8a0';c.strokeText(m.i+' '+m.n,q[0],q[1]+26);c.fillText(m.i+' '+m.n,q[0],q[1]+26);}}}}}catch(e){}return r;};}
/* ---- Show: switch map layers on and off (remembered on this device) ---- */
const MFD_LY_KEY='dustreach_mapfilter_v1';
const MFD_LY=[['quest','❗ Quests'],['dun','🚪 Dungeons & raids'],['camp','⛺ Camps'],['boss','💀 Bosses'],['hub','🏕 Hubs'],['conduit','🌀 Conduits'],['bank','🏦 Banks'],['tower','🗼 Towers'],['zone','🚩 Faction zones'],['region','🗺 Region names']];
try{const o=JSON.parse(localStorage.getItem(MFD_LY_KEY)||'{}');for(const [k] of MFD_LY)if(o&&o[k])MAPLY[k]=true;}catch(e){}
function lySave(){const o={};for(const [k] of MFD_LY)if(MAPLY[k])o[k]=1;lsSet(MFD_LY_KEY,JSON.stringify(o));}
const lyBtn=(()=>{const b=document.createElement('button');b.className='sbtn alt';b.id='mapShow';b.textContent='🎛 Show';mapUI.querySelector('.mapbar').insertBefore(b,$('#mapClear'));return b;})();
const lyBox=(()=>{const d=document.createElement('div');d.id='mfdLy';d.className='hidden';mapUI.appendChild(d);return d;})();
function lyRender(){const n=MFD_LY.filter(([k])=>MAPLY[k]).length;lyBox.innerHTML='<div class="h">Show on the map'+(n?' · '+n+' hidden':'')+'</div><div class="g">'+MFD_LY.map(([k,t])=>'<b data-k="'+k+'" class="'+(MAPLY[k]?'':'on')+'">'+t+'</b>').join('')+'</div><div class="g"><b data-k="*all" class="x">Show all</b><b data-k="*quest" class="x">Only quests</b><b data-k="*dun" class="x">Only dungeons</b><b data-k="*camp" class="x">Only camps</b></div>';
  lyBtn.textContent='🎛 Show'+(n?' ('+(MFD_LY.length-n)+')':'');lyBtn.classList.toggle('alt',!lyBox.classList.contains('hidden')?false:true);}
function lyShow(on){lyBox.classList.toggle('hidden',!on);if(on&&MFD.open)mfdShow(false);lyRender();}
function lySet(k){if(k==='*all'){for(const [x] of MFD_LY)delete MAPLY[x];}else if(k[0]==='*'){const only=k.slice(1);for(const [x] of MFD_LY){if(x===only)delete MAPLY[x];else MAPLY[x]=true;}}else if(MAPLY[k])delete MAPLY[k];else MAPLY[k]=true;lySave();lyRender();drawMap();}
lyBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();SFX.ui();lyShow(lyBox.classList.contains('hidden'));});
lyBox.addEventListener('pointerdown',e=>e.stopPropagation());
lyBox.addEventListener('click',e=>{const b=e.target.closest('b[data-k]');if(b){SFX.ui();lySet(b.dataset.k);}});
{const _mh=mapHide;mapHide=function(){lyShow(false);return _mh.apply(this,arguments);};}
lyRender();
(function(){const st=document.createElement('style');st.id='mfdlycss';st.textContent=`#mfdLy{position:absolute;left:calc(10px + var(--sl));top:calc(66px + var(--st));width:min(420px,calc(100vw - 20px - var(--sl) - var(--sr)));background:rgba(18,14,11,.94);border:1px solid #5a4632;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.6);z-index:2;padding:8px 10px 10px;touch-action:auto}
#mfdLy.hidden{display:none}#mfdLy .h{font-size:12px;color:#b8a890;font-weight:700;padding:2px 2px 8px}#mfdLy .g{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
#mfdLy b{font-size:13px;font-weight:800;padding:8px 11px;border-radius:16px;background:#2a2018;color:#8a7a68;cursor:pointer;user-select:none;text-decoration:line-through}#mfdLy b.on{background:#3a5a46;color:#e8ffe8;text-decoration:none}
#mfdLy b.x{background:#2a2018;color:#ffd25a;text-decoration:none;font-size:12px}`;document.head.appendChild(st);})();
function mfdExports(){return {MFD,mfdIndex,mfdFind,mfdShow,mfdGo,mfdRender,MAPLY,lySet,lyShow};}
