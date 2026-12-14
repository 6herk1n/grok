/* ================= Build EY (2026-12-14, Claude): Legacy of Xan: Outzones, Alpha symbiants, Xan belts, Orbital Suite =================
   - Outzones (AO LoX outzones, level 205+ instanced playfields): from 🌑 Reach › 🌐 Outzones (Lv 205+, Specialisation II) you
     can enter any Reach zone as its Outzone: the zone's camps scale to Lv 205-220 while you are there. Outzone kills drop
     Alpha symbiants and Xan Belt Components.
   - Alpha symbiants (AO LoX Alpha symbiants): an Alpha version of a symbiant line, Ascendant, about 35% stronger, QL 300 at 220.
   - Xan Triple Belt (AO Xan belt upgrades): 🛠 Tradeskills › 🧪 Upgrades turns a Matrix Belt + 3 Xan Belt Components into a
     Xan Triple Belt (every chip socket, +60% matrix).
   - Orbital Suite (AO LoX orbital apartments): a fourth apartment tier at level 205. */
Object.assign(MATS,{xanpart:{n:'Xan Belt Component',ic:'🔗'}});
APT_TIERS.push({n:'Orbital Suite',cr:150000,wr:60,lvl:205,troph:18,d:'A suite on the Combine orbital ring (AO Legacy of Xan orbital apartments): +4 trophy plaques.'});
const OZ={pending:null,zone:null,lv0:null};
const ozLv=Z=>[Math.max(205,Math.min(215,Z.lv[0]+25)),220];
function ozCan(){if(P.level<205)return 'Outzones open at level 205';if((rxs().spec|0)<2)return 'Outzones need Specialisation II';return null;}
function ozRestore(){if(!OZ.zone)return;const Z=RXZ[OZ.zone];if(Z&&OZ.lv0)Z.lv=OZ.lv0;OZ.zone=null;OZ.lv0=null;}
const ozActive=()=>!!(OZ.zone&&DUN&&DUN.reach===OZ.zone);
{const _re=rxEnter;rxEnter=function(zid,at){ozRestore();if(OZ.pending!==zid){OZ.pending=null;return _re.apply(this,arguments);}OZ.pending=null;
  const Z=RXZ[zid];if(!Z)return false;const why=ozCan();if(why){warn(why);return false;}OZ.lv0=Z.lv;Z.lv=ozLv(Z);OZ.zone=zid;
  const r=_re.apply(this,arguments);if(!r){ozRestore();return r;}banner('🌐 OUTZONE · '+Z.name.toUpperCase(),'Lv '+Z.lv[0]+'-220 · Alpha symbiants and Xan Belt Components drop here');return r;};}
{const _up=updProfK;updProfK=function(dt){const r=_up.apply(this,arguments);try{if(OZ.zone&&!(DUN&&DUN.reach===OZ.zone))ozRestore();}catch(e){}return r;};}
function genAlpha(lv,slot){const it=symGive(Math.min(MAXLVL,lv),symLineFor(P.prof),slot);it.r=ASC;it.alpha=1;it.bonus=it.bonus.map(b=>({s:b.s,v:Math.max(1,Math.round(b.v*1.35))}));
  it.name=it.name.replace(' Symbiant',' Alpha Symbiant');it.value=Math.round(it.value*1.6);return it;}
function ozOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard||!ozActive())return;const lv=e.lv||210;
  if(Math.random()<((e.boss||e.rxKind)?0.3:0.02)){const it=genAlpha(lv);dropLoot(e.pos.x,e.pos.z,it);log('🧬 An <b>Alpha symbiant</b> dropped');}
  if(Math.random()<((e.boss||e.rxKind)?0.6:0.05)){bagAdd({kind:'mat',mt:'xanpart',ql:clamp(lv*5,1,IMPQL_MAX())},1);log('🔗 <b>Xan Belt Component</b> · 🛠 Tradeskills › 🧪 Upgrades');}}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{ozOnKill(e);}catch(x){}};}
UPR.push({id:'xanbelt',n:'Xan Triple Belt',ic:'🔗',d:'Turn a Matrix Belt into a Xan Triple Belt: every chip socket open and +60% matrix (AO Xan belt upgrades). Chips stay in it.',
  tgt:it=>it.kind==='belt'&&!it.xan,mats:[['xanpart',3]],sk:'fab',req:it=>fabReq(itemQL(it)),
  apply:it=>{it.xan=1;it.sockets=DL_SOCK_MAX;for(const b of it.bonus)if(b.s==='mx')b.v=Math.round(b.v*1.6);it.name=it.name.replace('Matrix Belt','Xan Triple Belt');return it.name;}});
function ozHtml(){const why=ozCan();let h=`<div class="stats">Outzones are the Reach turned up: enter any zone as its Outzone and its camps fight at level 205-220. Outzone kills drop <b>Alpha symbiants</b> (35% stronger than normal symbiants) and <b>Xan Belt Components</b> (🧪 Upgrades › Xan Triple Belt).${why?'<br><b>'+esc(why)+'</b>':''}</div>`;
  const here=DUN&&DUN.reach?RXZ[DUN.reach]:null;const atS=here&&Math.hypot(P.pos.x-RX_LAY.sanct.x,P.pos.z-RX_LAY.sanct.z)<22;
  if(!atS)h+='<div class="stats">Open the Outzone from any Reach Sanctuary.</div>';
  for(const z of RX_ZONES)h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>🌐 <b>${esc(z.name)} Outzone</b> <small>Lv ${ozLv(OZ.zone===z.id&&OZ.lv0?{lv:OZ.lv0}:z)[0]}-220</small></div>${atS&&!why?`<button class="sbtn" data-act="ozgo" data-z="${z.id}">Enter</button>`:''}</div>`;
  return h;}
{const _or=openReach;openReach=function(tab){if(tab)RXP.tab=tab;const t=RXP.tab;_or.apply(this,arguments);const tb=pbody.querySelector('.tabs');
  if(tb)tb.insertAdjacentHTML('beforeend',`<button data-act="rxtab" data-t="oz" class="${t==='oz'?'on':''}">🌐 Outzones</button>`);if(t==='oz')pbody.insertAdjacentHTML('beforeend',ozHtml());};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='ozgo'){const z=b.dataset.z;OZ.pending=z;rxEnter(z);return true;}return _s3(a,b);};}
function ozExports(){return {OZ,ozLv,ozCan,genAlpha,ozOnKill,ozHtml};}
