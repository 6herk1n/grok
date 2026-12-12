/* ================= Build DJ2 (2026-12-12, Claude): AO-style one- and two-handed weapons, dual wield =================
   1. Every weapon is one-handed (1H) or two-handed (2H), like AO. 2H: Rifle, Scattergun, Bow, Hand Cannon, Focus Rod, Flux Emitter
      and Twin Pistols (already a pair, kept as is). 1H: Pistol, Blade, Strikers, Weave Deck (and any later type not listed in OH.twoH).
   2. A 2H weapon fills both hands: equipping one sends whatever is in the Left Hand to your bag (if the bag is full it stays on
      but does nothing). Old saves with a 2H weapon and an off-hand piece keep both on; the off-hand piece is simply inactive
      (its stats are left out of statsFor) until you switch to a 1H weapon. An off-hand piece can't be equipped over a 2H weapon.
   3. Two new trainable skills, AO's Multi Ranged ('mranged') and Multi Melee ('mmelee'). With a 1H weapon in the Right Hand you can
      put a second 1H weapon of the same kind (Pistol with Pistol; Blade or Strikers with Blade or Strikers) in the Left Hand, if
      your Multi skill reaches ohReq(it) = 50% of the skill cap at the weapon's level. Training costs 1 for Runner, Shade, Mender and
      Exactor (for their weapon kind), 2 for professions that use a 1H weapon of that kind well, 3 otherwise.
   4. The off-hand weapon attacks on its own timer while you auto-attack (its own type speed x your attack speed), for 20% of a
      basic hit with that weapon, rising to 40% as the Multi skill is trained (skTr-style: share above the untrained baseline).
      No special attacks from the off-hand. Its stat bonuses count at half strength (OH.bonK); its damage value does not replace the main weapon's.
      Shown in the Skills summary and the Character compare (S.dps includes it). Companions with an off-hand weapon hit harder too.
   5. Left Hand slot (Character → Weap): empty and usable → tap it to pick the best off-hand weapon in your bag (Equip then puts it
      in the Left Hand); with a 2H weapon it shows 🔒. Bag 1H weapons get an "Equip Left Hand" button. Taking the Right Hand weapon
      off moves the off-hand weapon into the Right Hand. A second weapon mesh is drawn in the left hand.
   An off-hand weapon is stored as P.eq.lhand with it.ohw=1 and it.slot='lhand' (so isEquipped/unequip work); it.slot goes back to
   'weapon' when it leaves the hand. Nothing new is saved apart from that flag and the trained points in P.sb. Exports `ohExports`. */
const OH={twoH:{rifle:1,shotgun:1,bow:1,cannon:1,rod:1,emitter:1,smg:1},fam:{pistol:'mranged',blade:'mmelee',fist:'mmelee'},
  k0:0.2,k1:0.2,req:0.5,bonK:0.5,want:null,next:0};
const ohIsW=it=>!!(it&&it.kind==='gear'&&!isImp(it)&&it.wt&&(it.slot==='weapon'||it.ohw));
const is2H=it=>ohIsW(it)&&!!OH.twoH[it.wt];
const ohSkill=it=>(it&&OH.fam[it.wt])||null;
const ohWep=c=>{const x=c&&c.eq&&c.eq.lhand;return x&&x.ohw?x:null;};
const ohBlocked=c=>is2H(((c||P).eq||{}).weapon);
const ohReq=it=>Math.round(OH.req*(5*Math.max(1,it.lvl||1)+20));
const handsTxt=it=>!ohIsW(it)?'':is2H(it)?'🤲 Two-handed':ohSkill(it)?'✋ One-handed (Left Hand with '+STATN[ohSkill(it)]+')':'✋ One-handed';
// skills
for(const s of ['mranged','mmelee'])if(!SKILLS.includes(s))SKILLS.push(s);
Object.assign(STATN,{mranged:'Multi Ranged',mmelee:'Multi Melee'});Object.assign(SHORT,{mranged:'MRAN',mmelee:'MMEL'});
Object.assign(STATDESC,{mranged:'Dual wield guns: lets a second one-handed Pistol go in your Left Hand, and makes its shots hit harder.',
  mmelee:'Dual wield melee: lets a second one-handed Blade or Strikers go in your Left Hand, and makes its strikes hit harder.'});
Object.assign(TRICKLE,{mranged:{agi:.6,int:.4},mmelee:{agi:.6,str:.4}});
{const C1={mranged:['runner','mender','exact'],mmelee:['shade']};
  for(const k in PROFS){const pr=PROFS[k];const aff=wtAff(k);
    for(const s of ['mranged','mmelee']){const own=Object.keys(OH.fam).filter(w=>OH.fam[w]===s);pr.cost[s]=C1[s].includes(k)?1:own.some(w=>aff.includes(w))?2:3;}}}
try{for(const [c,sk] of [['melee','mmelee'],['ranged','mranged']]){const g=IPC.find(x=>x[0]===c);if(g&&!g[2].includes(sk))g[2].splice(1,0,sk);}}catch(e){}
try{const g=SK_GROUPS.find(x=>x[0]==='Weapons & Weaves');if(g&&!g[1].includes('mranged')){const i=g[1].indexOf('ranged');g[1].splice(i<0?g[1].length:i+1,0,'mmelee','mranged');}}catch(e){}
function ohTr(s,c){const E=s&&s.E||{},sk=ohSkill(ohWep(c));if(!sk)return 0;const L=Math.max(1,(s&&s.syncLv)||c.level||1);return clamp(((E[sk]||0)/(5*L+20)-0.2)/0.8,0,1);}
// stats: off-hand damage never replaces the main weapon's; a blocked Left Hand counts for nothing
{const _sf=statsFor;statsFor=function(c){const lh=c&&c.eq&&c.eq.lhand;if(!lh)return _sf.apply(this,arguments);
  const blk=ohBlocked(c),o=ohWep(c);if(!blk&&!o)return _sf.apply(this,arguments);
  c.eq.lhand=blk?null:Object.assign({},o,{dmg:0,bonus:(o.bonus||[]).map(b=>({s:b.s,v:Math.round(b.v*OH.bonK)}))});let s;try{s=_sf.apply(this,arguments);}finally{c.eq.lhand=lh;}
  if(s){s.ohBlk=blk?1:0;if(!blk&&o&&WTYPES[o.wt]){try{const pr=PROFS[c.prof],mult=(pr&&pr.basic&&pr.basic.mult)||1;const tr=ohTr(s,c);
    s.ohK=Math.round((OH.k0+OH.k1*tr)*100)/100;s.ohDmg=Math.round((o.dmg||0)*(WTYPES[o.wt].aff.includes(c.prof)?1:0.8));
    s.ohT=Math.round(aspdBaseT(c,o.wt)*(1-(s.aspd||0)/100)*100)/100;s.ohDps=Math.round(s.ohDmg*mult*s.ohK/Math.max(0.2,s.ohT));s.dps=(s.dps||0)+s.ohDps;}catch(e){}}}
  return s;};}
// can this bag weapon go in the Left Hand? returns '' or the reason
function ohWhy(it){if(!ohIsW(it))return 'Only weapons go in the Left Hand as a second weapon';if(is2H(it))return 'A two-handed '+WTYPES[it.wt].n+' can\'t go in the Left Hand';
  const sk=ohSkill(it);if(!sk)return 'A '+WTYPES[it.wt].n+' can\'t be dual-wielded';const r=P.eq.weapon;
  if(!r)return 'Equip a weapon in your Right Hand first';if(is2H(r))return 'Your '+WTYPES[r.wt].n+' is two-handed: switch to a one-handed weapon first';
  if(ohSkill(r)!==sk)return 'Dual wield needs two of a kind: '+(sk==='mranged'?'Pistol with Pistol':'Blade or Strikers with Blade or Strikers');
  const need=ohReq(it);if(eff(sk)<need)return 'Need '+(need-Math.floor(eff(sk)))+' more '+STATN[sk]+' ('+need+') to wield this in your Left Hand';
  if(P.morph)return 'Can\'t swap weapons while morphed';return '';}
function ohEquip(id){const it=P.inv.find(x=>x.id===id);if(!it)return false;const why=ohWhy(it);if(why){warn(why);return false;}
  it.slot='lhand';it.ohw=1;let ok=false;try{ok=_ohBaseEq(id);}catch(e){ok=false;}
  if(!ok||!P.eq.lhand||P.eq.lhand.id!==it.id){it.slot='weapon';delete it.ohw;return false;}
  OH.next=0;toast('✋ '+it.name+' in your Left Hand: '+Math.round(S.ohK*100)+'% hits on its own timer');return true;}
function ohStrip(it){if(it&&it.ohw){it.slot='weapon';delete it.ohw;}return it;}
function ohSweep(){for(const it of P.inv)if(it&&it.ohw)ohStrip(it);}
function ohToBag(why){const lh=P.eq.lhand;if(!lh)return;if(P.inv.length>=24){if(why)toast('🔒 '+lh.name+' stays on but does nothing while '+why+' (bag full)');return;}
  P.eq.lhand=null;P.inv.push(ohStrip(lh));if(why)toast('↩ '+lh.name+' moved to your bag: '+why);}
let _ohBaseEq=null;
{const _eq=equip;_ohBaseEq=function(){return _eq.apply(this,arguments);};
  equip=function(id){const it=P.inv.find(x=>x.id===id);if(!it)return _eq.apply(this,arguments);
    if(OH.want&&OH.want===id){OH.want=null;return ohEquip(id);}OH.want=null;
    if(it.ohw)ohStrip(it);
    if(it.kind==='gear'&&!isImp(it)&&it.slot==='lhand'&&ohBlocked()){warn('🔒 Your '+WTYPES[P.eq.weapon.wt].n+' is two-handed: switch to a one-handed weapon to use the Left Hand');return false;}
    const ok=_eq.apply(this,arguments);ohSweep();
    if(ok&&it.slot==='weapon'){const lh=P.eq.lhand;
      if(lh&&is2H(it))ohToBag('a two-handed '+WTYPES[it.wt].n+' needs both hands');
      else if(lh&&lh.ohw&&ohSkill(lh)!==ohSkill(it))ohToBag('dual wield needs two of a kind');
      calcStats();refreshGearVisual();save();}
    return ok;};}
{const _ue=unequip;unequip=function(id){const it=findItem(id);const wasR=!!(it&&P.eq.weapon&&P.eq.weapon.id===it.id);const r=_ue.apply(this,arguments);
  if(it&&it.ohw&&!isEquipped(it))ohStrip(it);
  if(wasR&&!P.eq.weapon&&ohWep(P)){const o=P.eq.lhand;P.eq.lhand=null;ohStrip(o);P.eq.weapon=o;calcStats();refreshGearVisual();save();toast('✋ '+o.name+' moved to your Right Hand');}
  return r;};}
// the off-hand attack
function ohTick(){try{if(state!=='play'||P.dead||!P.autoAtk||!S||!S.ohDmg||P.mount||P.cast||P.sneak||morphBasic())return;
  const o=ohWep(P);if(!o||ohBlocked())return;const t=validTarget();if(!t||t.dead)return;
  if(OH.next<T-3){OH.next=T+S.ohT*0.5;return;}if(T<OH.next)return;const W=WTYPES[o.wt];if(!W||dist2D(t.pos,P.pos)>W.rng+t.hitR)return;
  OH.next=T+S.ohT;const pr=PROFS[P.prof];const m=((pr.basic&&pr.basic.mult)||1)*S.ohK*S.ohDmg/Math.max(1,S.dmg);P.lastCombat=T;
  if(W.melee){faceTarget(t);P.atkAnim=0.35;dmgEnemy(t,m);if(!SIMP)ringFx(t.pos.x,t.pos.z,0xd8e0e8,1.0,0.2);return;}
  if(SIMP){dmgEnemy(t,m);return;}faceTarget(t);const a=P.rotY-Math.PI/2;
  const from=new V3(P.pos.x+Math.sin(P.rotY)*0.5+Math.sin(a)*0.3,P.pos.y+1.3,P.pos.z+Math.cos(P.rotY)*0.5+Math.cos(a)*0.3);
  fireProj(from,t,W.proj||0xffe08a,38,()=>dmgEnemy(t,m));SFX.shoot();}catch(e){}}
{const _up=updPlayer;updPlayer=function(dt){const r=_up.apply(this,arguments);ohTick();return r;};}
// left-hand weapon mesh
{const _rg=refreshGearVisual;refreshGearVisual=function(){const r=_rg.apply(this,arguments);try{const o=ohWep(P);if(!PM||!PM.foreL||!o||ohBlocked())return r;
  const W=WTYPES[o.wt],ms=(W&&W.mesh)||{l:0.34,w:0.11,c:0x3a4a4a},leg=o.r>=4;const g=new THREE.Group();g.position.y=0.33;PM.foreL.add(g);PM.gear.push(g);
  const m=part(g,geoBox,(ms.glow||leg)?MB(leg?RAR[o.r].h:ms.c):M(ms.c),0,-0.7,0.08+ms.l*0.32,ms.w,ms.w*1.15,ms.l);
  if(W&&W.melee)m.scale.set(0.05,0.16,ms.l);if(o.wt==='fist'){m.scale.set(0.15,0.15,0.17);m.position.set(0,-0.74,0.03);}}catch(e){}return r;};}
// companions: an off-hand weapon adds its share to their hits
{const _sp=spawnPartyMember;spawnPartyMember=function(snap){const a=_sp.apply(this,arguments);try{const o=snap&&snap.eq&&snap.eq.lhand,w=snap.eq.weapon;
  if(a&&o&&o.ohw&&w&&!is2H(w)&&w.dmg){const st=snap.stats||{},sk=ohSkill(o),L=Math.max(1,snap.level||1);const tr=clamp((((st.E||{})[sk]||0)/(5*L+20)-0.2)/0.8,0,1);
    const k=(OH.k0+OH.k1*tr)*(o.dmg||0)/w.dmg*(aspdBaseT(snap,w.wt)/Math.max(0.2,aspdBaseT(snap,o.wt)));a.dmg*=1+clamp(k,0,1);a.ohK=k;}}catch(e){}return a;};}
// item text
{const _io=icoOf;icoOf=function(it){return it&&it.ohw&&WTYPES[it.wt]?WTYPES[it.wt].ic:_io.apply(this,arguments);};}
{const _it=itemType;itemType=function(it){return it&&it.ohw&&WTYPES[it.wt]?WTYPES[it.wt].n+' · Left Hand (off-hand weapon)':_it.apply(this,arguments);};}
{const _il=itemLines;itemLines=function(it){const L=_il.apply(this,arguments);try{if(ohIsW(it)){L.splice(1,0,handsTxt(it)+(ohSkill(it)?' · off-hand needs '+ohReq(it)+' '+STATN[ohSkill(it)]:''));
  if(it.ohw&&S&&S.ohT)L.splice(2,0,'⏱ '+S.ohT.toFixed(2)+'s per off-hand attack at '+Math.round((S.ohK||0)*100)+'% damage');}
  else if(it&&it.slot==='lhand'&&ohBlocked())L.splice(1,0,'🔒 Inactive: your two-handed weapon needs both hands');}catch(e){}return L;};}
// inventory: Equip Left Hand button, Left Hand slot
{const _cd=invcDetail;invcDetail=function(sel,base){let h=_cd.apply(this,arguments);try{if(sel&&!isEquipped(sel)&&ohIsW(sel)&&ohSkill(sel)){const why=ohWhy(sel);
  const b=`<button class="sbtn${why?' locked':''}" data-act="ohweq" title="${esc(why||'Wield it in your Left Hand')}">✋ Equip Left Hand</button>`;
  h=h.replace('<div class="btns">','<div class="btns">'+b);if(OH.want===sel.id)h=h.replace('>Equip</button>','>Equip (Left Hand)</button>');}}catch(e){}return h;};}
const ohFits=()=>P.inv.filter(it=>ohIsW(it)&&ohSkill(it));
{const _wc=wearCell;wearCell=function(tab,sl){if(tab!=='weap'||sl!=='lhand')return _wc.apply(this,arguments);
  const blk=ohBlocked();if(P.eq.lhand){const h=_wc.apply(this,arguments);return blk?h.replace('class="ivt','class="ivt ohblk').replace('</button>','<span class="ohlk">🔒</span></button>'):h;}
  if(blk)return `<button class="ivt empty ohblk" data-act="ohslot" title="Two-handed weapon: both hands are busy"><span class="ii">🤲</span><span class="il">Left Hand</span><span class="ohlk">🔒</span></button>`;
  const n=ohFits().filter(it=>!ohWhy(it)).length;
  return `<button class="ivt empty${n?' impfit':''}" data-act="ohslot" title="${esc(n?'Tap to pick a weapon for your Left Hand':'Left Hand: an off-hand piece, or a second one-handed weapon')}"><span class="ii">🛡️</span><span class="il">Left Hand</span>${n?'<span class="impn">'+n+'</span>':''}</button>`;};}
function ohSlotTap(){if(ohBlocked()){warn('🔒 Your '+WTYPES[P.eq.weapon.wt].n+' is two-handed. Equip a one-handed weapon (Pistol, Blade, Strikers) to use the Left Hand.');return;}
  const L=ohFits().filter(it=>!ohWhy(it)).sort((a,b)=>(b.dmg||0)-(a.dmg||0));
  if(!L.length){const any=ohFits();const lh=P.inv.filter(it=>it.kind==='gear'&&it.slot==='lhand').length;
    warn(any.length?ohWhy(any.sort((a,b)=>(a.lvl||0)-(b.lvl||0))[0]):lh?'No second weapon fits: pick an off-hand piece from your bag':'Nothing for your Left Hand in your bag');return;}
  OH.want=L[0].id;invSel=L[0].id;openInventory();toast((L.length>1?L.length+' weapons fit: best one selected':'Selected')+' · Equip puts it in your Left Hand');}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='ohslot'){ohSlotTap();return true;}
  if(a==='ohweq'){const it=findItem(invSel);if(it&&ohEquip(it.id))openInventory();return true;}
  if(a==='sel'&&OH.want&&b.dataset.id!==OH.want)OH.want=null;return _s3(a,b);};}
{const _oi=openInventory;openInventory=function(){try{ohSweep();}catch(e){}return _oi.apply(this,arguments);};}
// Skills summary line
{const _sh=statsHtml;statsHtml=function(){const h=_sh.apply(this,arguments);try{const o=ohWep(P);
  if(o&&S.ohDmg&&!S.ohBlk)return h+`<div class="stats" style="margin-top:6px">✋ Off-hand ${esc(WTYPES[o.wt].n)}: <b>${S.ohT.toFixed(2)}s</b> per attack at <b>${Math.round(S.ohK*100)}%</b> damage (${STATN[ohSkill(o)]}: 20% untrained, up to 40%) · about <b>${S.ohDps}</b> damage/sec</div>`;
  const w=P.eq.weapon;if(w&&is2H(w)&&P.eq.lhand)return h+'<div class="stats" style="margin-top:6px">🔒 Left Hand inactive: your '+esc(WTYPES[w.wt].n)+' is two-handed.</div>';}catch(e){}return h;};}
(function(){const st=document.createElement('style');st.id='ohcss';st.textContent='.ivt.ohblk{opacity:.55;position:relative}.ivt .ohlk{position:absolute;top:2px;right:3px;font-size:11px}';document.head.appendChild(st);})();
function ohExports(){return {OH,is2H,ohSkill,ohWep,ohBlocked,ohReq,ohWhy,ohEquip,ohSlotTap,ohTick,ohFits};}
